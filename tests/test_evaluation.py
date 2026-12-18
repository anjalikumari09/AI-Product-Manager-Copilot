"""Evaluation tests against the hand-labeled sample dataset and analytics conflicts."""

from __future__ import annotations

import csv
from pathlib import Path
from uuid import uuid4

from agents.feedback_agent import group_feature_requests
from agents.prd_agent import generate_prd
from agents.prioritization_agent import calculate_priority
from agents.sentiment_agent import analyze_sentiment
from agents.theme_agent import extract_themes
from ingestion.pipeline import upload_analytics_csv, upload_file

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def test_labeled_dataset_evaluation_and_vocal_customer_detection():
    fb_bytes = (DATA_DIR / "sample_feedback_labeled.csv").read_bytes()
    an_bytes = (DATA_DIR / "sample_analytics.csv").read_bytes()

    processed, stats = upload_file("sample_feedback_labeled.csv", fb_bytes)
    metrics = upload_analytics_csv(an_bytes)

    # 1 duplicate (cust_001) removed, 3 invalid spam/noise filtered
    assert stats["duplicates_removed"] == 1
    assert stats["invalid_filtered"] == 3
    assert stats["pii_redactions"] >= 2

    valid_records = [r for r in processed if r["is_valid"]]
    for r in valid_records:
        r["feedback_id"] = str(uuid4())

    analyzed = analyze_sentiment(valid_records)

    # Compare sentiment predictions against expected_sentiment from CSV
    with (DATA_DIR / "sample_feedback_labeled.csv").open(encoding="utf-8") as fh:
        expected_by_text = {row["feedback_text"]: row["expected_sentiment"] for row in csv.DictReader(fh)}

    matches = 0
    total = 0
    for rec in analyzed:
        exp = expected_by_text.get(rec["raw_text"])
        if exp in {"positive", "negative", "neutral"}:
            total += 1
            if rec["sentiment"] == exp:
                matches += 1
    accuracy = matches / max(1, total)
    assert accuracy >= 0.85, f"Sentiment accuracy too low: {accuracy:.2%}"

    # Extract themes and verify vocal-customer skew detection on UI & Dark Mode
    ws_id = "eval-ws"
    themes = extract_themes(ws_id, analyzed, metrics=metrics)
    themes_by_name = {t["theme_name"]: t for t in themes}
    assert "Login & Authentication" in themes_by_name
    assert "UI & Dark Mode" in themes_by_name
    dark_mode_theme = themes_by_name["UI & Dark Mode"]
    assert dark_mode_theme["mention_count"] == 5
    assert dark_mode_theme["unique_customer_count"] == 1
    assert dark_mode_theme["vocal_customer_warning"] is True

    # Aggregate features and run prioritization with analytics cross-check
    features = group_feature_requests(ws_id, analyzed, themes, metrics=metrics)
    fb_by_id = {r["feedback_id"]: r for r in analyzed}
    priorities = calculate_priority(ws_id, features, fb_by_id, metrics=metrics)

    prio_by_name = {p["feature_name"]: p for p in priorities}
    dark_prio = prio_by_name["Workspace Dark Mode Theme"]
    assert dark_prio["analytics_alignment"] == "conflict_say_vs_do"
    # Login/Billing should outrank single-customer Dark Mode despite 5 Dark Mode mentions
    assert priorities[0]["feature_name"] != "Workspace Dark Mode Theme"

    # Generate PRD for top feature and verify 100% evidence grounding
    top_feat = next(f for f in features if f["feature_id"] == priorities[0]["feature_id"])
    ev = [fb_by_id[fid] for fid in top_feat["supporting_feedback_ids"]]
    prd = generate_prd(ws_id, top_feat, priorities[0], ev, approved_by_pm=True)
    assert prd["quality_score"] >= 90.0
    valid_ids = {r["feedback_id"] for r in ev}
    for req in prd["requirements"]:
        assert all(fid in valid_ids for fid in req["supporting_feedback_ids"])

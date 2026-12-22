"""Tests for CSV, JSON, TXT, and Excel feedback ingestion loaders."""

from __future__ import annotations

import io
import json

import pandas as pd

from ingestion.pipeline import upload_file


def test_json_and_txt_ingestion():
    json_bytes = json.dumps(
        [
            {"customer_id": "u1", "text": "Dashboard loads slowly on Safari.", "source": "g2", "rating": 2},
            {"customer_id": "u2", "text": "Need CSV export for weekly leadership reports.", "source": "intercom"},
        ]
    ).encode("utf-8")
    recs, stats = upload_file("reviews.json", json_bytes)
    assert stats["valid_records"] == 2
    assert recs[0]["source"] == "g2"

    txt_bytes = b"- Users complain about frequent session timeouts.\n- Add Slack alerts for critical tickets.\n"
    txt_recs, txt_stats = upload_file("meeting_notes.txt", txt_bytes)
    assert txt_stats["valid_records"] == 2
    assert txt_recs[0]["record_type"] == "transcript"


def test_excel_ingestion():
    df = pd.DataFrame(
        [
            {"customer_id": "e1", "feedback_text": "Checkout failed with 502 error.", "source": "zendesk", "rating": 1},
            {"customer_id": "e2", "feedback_text": "Please add Jira two-way sync.", "source": "intercom", "rating": 3},
        ]
    )
    buf = io.BytesIO()
    df.to_excel(buf, index=False)
    recs, stats = upload_file("feedback.xlsx", buf.getvalue())
    assert stats["valid_records"] == 2
    assert recs[0]["cleaned_text"] == "Checkout failed with 502 error."

"""CSV and JSON ingestion loaders for feedback and analytics data."""

from __future__ import annotations

import csv
import io
import json
from typing import Dict, List


_FEEDBACK_TEXT_KEYS = ("feedback_text", "text", "review", "comment", "issue", "description", "body", "message")
_CUSTOMER_KEYS = ("customer_id", "user_id", "account_id", "customer", "author")
_SOURCE_KEYS = ("source", "channel", "origin")
_TYPE_KEYS = ("record_type", "type", "category")
_RATING_KEYS = ("rating", "score", "stars")
_SEVERITY_KEYS = ("severity", "priority")
_DATE_KEYS = ("created_at", "date", "timestamp")


def _pick(row: Dict, keys: tuple[str, ...], default=None):
    lowered = {str(k).strip().lower(): v for k, v in row.items()}
    for k in keys:
        if k in lowered and lowered[k] not in (None, ""):
            return lowered[k]
    return default


def normalize_feedback_rows(rows: List[Dict], default_source: str = "upload") -> List[Dict]:
    """Map flexible column names from uploaded files to canonical feedback dicts."""
    mapped: List[Dict] = []
    for row in rows:
        text = _pick(row, _FEEDBACK_TEXT_KEYS)
        if text is None:
            continue
        mapped.append(
            {
                "customer_id": _pick(row, _CUSTOMER_KEYS),
                "feedback_text": str(text),
                "source": str(_pick(row, _SOURCE_KEYS, default_source)),
                "record_type": str(_pick(row, _TYPE_KEYS, "feedback")),
                "rating": _pick(row, _RATING_KEYS),
                "severity": _pick(row, _SEVERITY_KEYS),
                "created_at": _pick(row, _DATE_KEYS),
            }
        )
    return mapped


def load_csv_feedback(content: bytes, default_source: str = "csv_upload") -> List[Dict]:
    """Parse CSV bytes into normalized feedback dicts."""
    text = content.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    return normalize_feedback_rows(list(reader), default_source=default_source)


def load_json_feedback(content: bytes, default_source: str = "json_upload") -> List[Dict]:
    """Parse JSON array or {'records': [...]} bytes into normalized feedback dicts."""
    payload = json.loads(content.decode("utf-8-sig", errors="replace"))
    if isinstance(payload, dict):
        rows = payload.get("records") or payload.get("feedback") or payload.get("data") or []
    elif isinstance(payload, list):
        rows = payload
    else:
        rows = []
    return normalize_feedback_rows([r for r in rows if isinstance(r, dict)], default_source=default_source)


def load_csv_analytics(content: bytes) -> List[Dict]:
    """Parse product analytics CSV bytes into canonical metric dicts."""
    text = content.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    metrics: List[Dict] = []
    for row in reader:
        lowered = {str(k).strip().lower(): v for k, v in row.items()}
        area = lowered.get("feature_area") or lowered.get("feature") or lowered.get("area")
        if not area:
            continue
        metrics.append(
            {
                "feature_area": str(area).strip(),
                "active_users": int(float(lowered.get("active_users") or 0)),
                "adoption_rate": float(lowered.get("adoption_rate") or 0.0),
                "funnel_dropoff_rate": float(lowered.get("funnel_dropoff_rate") or lowered.get("dropoff_rate") or 0.0),
                "retention_impact": float(lowered.get("retention_impact") or 0.0),
                "ticket_volume": int(float(lowered.get("ticket_volume") or 0)),
                "period_label": str(lowered.get("period_label") or "last_30_days").strip(),
            }
        )
    return metrics

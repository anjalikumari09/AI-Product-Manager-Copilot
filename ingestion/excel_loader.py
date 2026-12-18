"""Excel (.xlsx / .xls) ingestion loader."""

from __future__ import annotations

import io
from typing import Dict, List

import pandas as pd

from ingestion.csv_loader import normalize_feedback_rows


def load_excel_feedback(content: bytes, default_source: str = "excel_upload") -> List[Dict]:
    """Parse Excel bytes into normalized feedback dicts."""
    df = pd.read_excel(io.BytesIO(content))
    df = df.where(pd.notnull(df), None)
    return normalize_feedback_rows(df.to_dict(orient="records"), default_source=default_source)

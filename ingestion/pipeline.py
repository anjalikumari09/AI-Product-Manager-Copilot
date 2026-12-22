"""Unified file ingestion & preprocessing pipeline."""

from __future__ import annotations

from pathlib import Path
from typing import Dict, List, Tuple

from ingestion.csv_loader import load_csv_analytics, load_csv_feedback, load_json_feedback
from ingestion.excel_loader import load_excel_feedback
from ingestion.pdf_loader import load_docx_feedback, load_pdf_feedback, load_txt_feedback
from preprocessing.validation import preprocess_batch


SUPPORTED_FEEDBACK_EXTENSIONS = {".csv", ".json", ".xlsx", ".xls", ".pdf", ".docx", ".txt", ".md"}


def extract_feedback_from_bytes(filename: str, content: bytes) -> List[Dict]:
    """Route uploaded file bytes to the appropriate format loader."""
    ext = Path(filename).suffix.lower()
    if ext == ".csv":
        return load_csv_feedback(content, default_source=f"csv:{filename}")
    if ext == ".json":
        return load_json_feedback(content, default_source=f"json:{filename}")
    if ext in {".xlsx", ".xls"}:
        return load_excel_feedback(content, default_source=f"excel:{filename}")
    if ext == ".pdf":
        return load_pdf_feedback(content, default_source=f"pdf:{filename}")
    if ext == ".docx":
        return load_docx_feedback(content, default_source=f"docx:{filename}")
    if ext in {".txt", ".md"}:
        return load_txt_feedback(content, default_source=f"text:{filename}")
    raise ValueError(f"Unsupported feedback file format: '{ext}'")


def upload_file(filename: str, content: bytes) -> Tuple[List[Dict], Dict[str, int]]:
    """Extract raw feedback from file bytes and run cleaning/PII/dedup/validation."""
    raw_rows = extract_feedback_from_bytes(filename, content)
    return preprocess_batch(raw_rows)


def upload_analytics_csv(content: bytes) -> List[Dict]:
    """Parse product analytics metrics CSV."""
    return load_csv_analytics(content)

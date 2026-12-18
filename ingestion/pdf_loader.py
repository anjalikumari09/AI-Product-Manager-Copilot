"""PDF, DOCX, and plain-text / transcript ingestion loaders."""

from __future__ import annotations

import io
from typing import Dict, List


def _split_document_lines(raw_text: str, source: str, record_type: str = "transcript") -> List[Dict]:
    """Split unstructured document/transcript text into actionable feedback items."""
    lines = [ln.strip(" -*\t") for ln in raw_text.splitlines()]
    items = [ln for ln in lines if len(ln) >= 12]
    if not items and raw_text.strip():
        items = [raw_text.strip()]
    return [
        {
            "customer_id": None,
            "feedback_text": item,
            "source": source,
            "record_type": record_type,
        }
        for item in items
    ]


def load_pdf_feedback(content: bytes, default_source: str = "pdf_upload") -> List[Dict]:
    """Extract text from PDF bytes using pypdf and return feedback records."""
    from pypdf import PdfReader

    reader = PdfReader(io.BytesIO(content))
    extracted = "\n".join((page.extract_text() or "") for page in reader.pages)
    return _split_document_lines(extracted, source=default_source, record_type="document")


def load_docx_feedback(content: bytes, default_source: str = "docx_upload") -> List[Dict]:
    """Extract paragraphs from DOCX bytes using python-docx and return feedback records."""
    from docx import Document

    doc = Document(io.BytesIO(content))
    extracted = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
    return _split_document_lines(extracted, source=default_source, record_type="transcript")


def load_txt_feedback(content: bytes, default_source: str = "txt_upload") -> List[Dict]:
    """Parse plain text or meeting transcript lines into feedback records."""
    extracted = content.decode("utf-8-sig", errors="replace")
    return _split_document_lines(extracted, source=default_source, record_type="transcript")

"""Text cleaning and PII redaction utilities."""

from __future__ import annotations

import html
import re
from typing import Tuple

_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_PHONE_RE = re.compile(
    r"(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}(?!\w)"
)
_CARD_OR_SSN_RE = re.compile(r"\b(?:\d{3}-\d{2}-\d{4}|(?:\d{4}[-\s]?){3}\d{4})\b")
_IP_RE = re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")
_WHITESPACE_RE = re.compile(r"\s+")
_CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def redact_pii(text: str) -> Tuple[str, int]:
    """Redact common PII patterns (emails, phones, card/SSN numbers, IPs) from text."""
    redactions = 0
    for pattern, token in (
        (_EMAIL_RE, "[REDACTED_EMAIL]"),
        (_CARD_OR_SSN_RE, "[REDACTED_ID]"),
        (_PHONE_RE, "[REDACTED_PHONE]"),
        (_IP_RE, "[REDACTED_IP]"),
    ):
        text, count = pattern.subn(token, text)
        redactions += count
    return text, redactions


def clean_text(text: str) -> Tuple[str, int]:
    """Clean raw feedback text and redact PII while preserving meaning and case."""
    if not text:
        return "", 0
    cleaned = html.unescape(str(text))
    cleaned = _CTRL_RE.sub(" ", cleaned)
    cleaned, pii_count = redact_pii(cleaned)
    cleaned = _WHITESPACE_RE.sub(" ", cleaned).strip()
    return cleaned, pii_count

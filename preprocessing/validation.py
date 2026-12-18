"""Validation, spam filtering, and batch preprocessing orchestrator."""

from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

from preprocessing.cleaning import clean_text
from preprocessing.duplicates import deduplicate_records
from preprocessing.normalization import (
    detect_language,
    detect_sarcasm_cues,
    normalize_text,
    text_hash,
)

_URL_ONLY_RE = re.compile(r"^(?:https?://\S+|www\.\S+)$", re.I)
_SPAM_PHRASES = ("buy followers", "free crypto", "click here now", "casino bonus", "viagra")
_REPEATED_CHAR_RE = re.compile(r"^(.)\1{4,}$")


def validate_record(cleaned_text: str, normalized: str) -> Tuple[bool, Optional[str]]:
    """Detect invalid, empty, or spam feedback records."""
    if not cleaned_text or len(normalized) < 4:
        return False, "empty_or_too_short"
    if _URL_ONLY_RE.match(cleaned_text.strip()):
        return False, "url_only_spam"
    if _REPEATED_CHAR_RE.match(normalized.replace(" ", "")):
        return False, "gibberish_repeated_chars"
    lowered = cleaned_text.lower()
    if any(phrase in lowered for phrase in _SPAM_PHRASES):
        return False, "spam_keyword"
    if len(normalized.split()) == 1 and len(normalized) < 6 and normalized not in {"crash", "slow", "broken"}:
        return False, "insufficient_signal"
    return True, None


def _parse_rating(val) -> Optional[int]:
    if val is None or val == "":
        return None
    try:
        r = int(float(val))
        return r if 1 <= r <= 5 else None
    except (TypeError, ValueError):
        return None


def _parse_datetime(val) -> datetime:
    if isinstance(val, datetime):
        return val if val.tzinfo else val.replace(tzinfo=timezone.utc)
    if isinstance(val, str) and val.strip():
        text = val.strip().replace("Z", "+00:00")
        for fmt in (None, "%Y-%m-%d", "%Y-%m-%d %H:%M:%S"):
            try:
                if fmt is None:
                    dt = datetime.fromisoformat(text)
                else:
                    dt = datetime.strptime(text, fmt)
                return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
            except ValueError:
                continue
    return datetime.now(timezone.utc)


def preprocess_batch(raw_records: List[Dict]) -> Tuple[List[Dict], Dict[str, int]]:
    """
    Run cleaning, PII redaction, normalization, language/sarcasm tagging,
    spam validation, and customer-aware deduplication on a batch of records.
    """
    processed: List[Dict] = []
    stats = {
        "total_input": len(raw_records),
        "pii_redactions": 0,
        "invalid_filtered": 0,
        "duplicates_removed": 0,
        "valid_records": 0,
    }

    for row in raw_records:
        raw_text = str(row.get("feedback_text") or row.get("text") or "").strip()
        cleaned, pii_count = clean_text(raw_text)
        stats["pii_redactions"] += pii_count

        norm = normalize_text(cleaned)
        norm_hash = text_hash(norm)
        is_valid, rejection_reason = validate_record(cleaned, norm)
        if not is_valid:
            stats["invalid_filtered"] += 1

        rating = _parse_rating(row.get("rating"))
        customer_id = row.get("customer_id")
        if customer_id is not None:
            customer_id = str(customer_id).strip() or None

        processed.append(
            {
                "customer_id": customer_id,
                "raw_text": raw_text,
                "cleaned_text": cleaned,
                "normalized_hash": norm_hash,
                "source": str(row.get("source") or "upload").strip(),
                "record_type": str(row.get("record_type") or "feedback").strip(),
                "rating": rating,
                "severity": (str(row.get("severity")).strip() if row.get("severity") else None),
                "language": detect_language(cleaned),
                "is_sarcasm_suspected": detect_sarcasm_cues(cleaned, rating),
                "is_valid": is_valid,
                "rejection_reason": rejection_reason,
                "pii_redactions": pii_count,
                "created_at": _parse_datetime(row.get("created_at") or row.get("date")),
            }
        )

    deduped, dup_count = deduplicate_records(processed)
    stats["duplicates_removed"] = dup_count
    stats["valid_records"] = sum(1 for r in deduped if r["is_valid"])
    return deduped, stats

"""Customer-aware deduplication that preserves cross-customer corroboration."""

from __future__ import annotations

from typing import Dict, List, Tuple


def deduplicate_records(records: List[Dict]) -> Tuple[List[Dict], int]:
    """
    Deduplicate identical normalized feedback submitted by the SAME customer_id.

    Identical text from DIFFERENT customers is preserved because independent
    reports strengthen theme/feature evidence.
    """
    seen_same_customer: set[tuple[str, str]] = set()
    kept: List[Dict] = []
    removed = 0

    for rec in records:
        cid = rec.get("customer_id")
        norm_hash = rec["normalized_hash"]
        if cid:
            key = (str(cid).strip(), norm_hash)
            if key in seen_same_customer:
                removed += 1
                continue
            seen_same_customer.add(key)
        kept.append(rec)

    return kept, removed

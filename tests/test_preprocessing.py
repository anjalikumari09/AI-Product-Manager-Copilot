"""Unit tests for PII redaction, customer-aware deduplication, and spam/noise validation."""

from __future__ import annotations

from preprocessing.validation import preprocess_batch


def test_pii_redaction_and_cleaning():
    rows = [
        {
            "customer_id": "c1",
            "feedback_text": "  SSO fails! Contact alice@company.com or 555-867-5309 from 192.168.1.50.  ",
            "source": "zendesk",
            "rating": 1,
        }
    ]
    processed, stats = preprocess_batch(rows)
    assert len(processed) == 1
    cleaned = processed[0]["cleaned_text"]
    assert "alice@company.com" not in cleaned
    assert "555-867-5309" not in cleaned
    assert "192.168.1.50" not in cleaned
    assert "[REDACTED_EMAIL]" in cleaned
    assert "[REDACTED_PHONE]" in cleaned
    assert "[REDACTED_IP]" in cleaned
    assert stats["pii_redactions"] == 3


def test_deduplication_preserves_cross_customer_corroboration():
    rows = [
        {"customer_id": "c1", "feedback_text": "App is very slow when switching workspaces."},
        {"customer_id": "c1", "feedback_text": "APP IS VERY SLOW WHEN SWITCHING WORKSPACES!"},
        {"customer_id": "c2", "feedback_text": "App is very slow when switching workspaces."},
    ]
    processed, stats = preprocess_batch(rows)
    assert stats["duplicates_removed"] == 1
    assert len(processed) == 2
    assert {r["customer_id"] for r in processed} == {"c1", "c2"}


def test_spam_sarcasm_and_language_detection():
    rows = [
        {"customer_id": "s1", "feedback_text": "https://spam.example.com"},
        {"customer_id": "s2", "feedback_text": "aaaaa"},
        {"customer_id": "c3", "feedback_text": "Great job breaking login again!", "rating": 1},
        {"customer_id": "c4", "feedback_text": "Muy lento al cargar el panel principal, por favor ayuda."},
    ]
    processed, stats = preprocess_batch(rows)
    assert stats["invalid_filtered"] == 2
    by_cid = {r["customer_id"]: r for r in processed}
    assert by_cid["s1"]["is_valid"] is False
    assert by_cid["s2"]["is_valid"] is False
    assert by_cid["c3"]["is_valid"] is True
    assert by_cid["c3"]["is_sarcasm_suspected"] is True
    assert by_cid["c4"]["language"] == "es"

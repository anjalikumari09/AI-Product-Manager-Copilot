"""Text normalization, hashing, language tagging, and sarcasm cue detection."""

from __future__ import annotations

import hashlib
import re

_PUNCT_RE = re.compile(r"[^\w\s]", re.UNICODE)
_SPACE_RE = re.compile(r"\s+")

_SPANISH_HINTS = {"hola", "gracias", "no funciona", "muy lento", "ayuda", "por favor", "aplicación", "inicio"}
_FRENCH_HINTS = {"bonjour", "merci", "ne fonctionne", "très lent", "problème", "connexion"}
_GERMAN_HINTS = {"hallo", "danke", "funktioniert nicht", "sehr langsam", "anmeldung"}

_SARCASM_PATTERNS = (
    re.compile(r"\b(great|love|awesome|amazing|fantastic|brilliant)\s+(job|work)?\s*(breaking|crashing|losing|deleting|failing)\b", re.I),
    re.compile(r"\b(thanks\s+for\s+nothing|just\s+what\s+i\s+wanted|love\s+waiting\s+\d+\s*(min|minute|hour|sec))\b", re.I),
    re.compile(r"\byeah\s+right\b", re.I),
)


def normalize_text(text: str) -> str:
    """Normalize text for stable deduplication and keyword matching."""
    lowered = text.lower().strip()
    no_punct = _PUNCT_RE.sub(" ", lowered)
    return _SPACE_RE.sub(" ", no_punct).strip()


def text_hash(normalized: str) -> str:
    """Compute SHA-256 hash of normalized text."""
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def detect_language(text: str) -> str:
    """Lightweight heuristic language tagger (en, es, fr, de, non_latin)."""
    if not text:
        return "en"
    non_ascii_letters = sum(1 for ch in text if ord(ch) > 127 and ch.isalpha())
    if non_ascii_letters > max(4, len(text) * 0.25):
        # Check common accented Latin languages first
        lowered = text.lower()
        if any(tok in lowered for tok in _SPANISH_HINTS):
            return "es"
        if any(tok in lowered for tok in _FRENCH_HINTS):
            return "fr"
        if any(tok in lowered for tok in _GERMAN_HINTS):
            return "de"
        return "other"

    lowered = text.lower()
    if sum(1 for tok in _SPANISH_HINTS if tok in lowered) >= 2:
        return "es"
    if sum(1 for tok in _FRENCH_HINTS if tok in lowered) >= 2:
        return "fr"
    if sum(1 for tok in _GERMAN_HINTS if tok in lowered) >= 2:
        return "de"
    return "en"


def detect_sarcasm_cues(text: str, rating: int | None = None) -> bool:
    """Flag likely sarcastic feedback via phrasing patterns or positive words with 1-2 star rating."""
    if any(p.search(text) for p in _SARCASM_PATTERNS):
        return True
    if rating is not None and rating <= 2:
        positive_words = ("love ", "great ", "awesome ", "amazing ", "brilliant ", "perfect ")
        if any(w in text.lower() for w in positive_words):
            return True
    return False

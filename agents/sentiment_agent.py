"""Sentiment Agent: classifies feedback sentiment with sarcasm & rating awareness."""

from __future__ import annotations

import re
from typing import Dict, List

from agents.llm_client import generate_json

_NEGATIVE_WORDS = {
    "fail", "fails", "failed", "failing", "broken", "crash", "crashes", "crashed",
    "slow", "lento", "lent", "langsam", "lag", "lags", "stutter", "freeze", "freezes",
    "timeout", "bug", "error", "confusing", "frustrating", "hurts", "spammy", "late",
    "missing", "outdated", "unable", "cannot", "never", "worst", "bad", "terrible",
    "annoying", "drain", "hangs", "double-charged", "wrong", "cuts", "expires", "locking",
}
_POSITIVE_WORDS = {
    "love", "great", "awesome", "amazing", "clean", "intuitive", "fast", "helpful",
    "resolved", "saved", "good", "excellent", "easy", "smooth", "best",
}
_REQUEST_WORDS = {"please add", "need ", "would be awesome", "want ", "feature request", "let users", "provide "}
_WORD_RE = re.compile(r"[a-z0-9\-]+")


def analyze_single_sentiment(
    text: str,
    rating: int | None = None,
    is_sarcasm_suspected: bool = False,
    record_type: str = "feedback",
) -> Dict[str, object]:
    """Classify one feedback item as positive, negative, or neutral with a [-1, 1] score."""
    lowered = text.lower()
    if is_sarcasm_suspected:
        return {"sentiment": "negative", "sentiment_score": -0.75}

    tokens = _WORD_RE.findall(lowered)
    neg_hits = sum(1 for t in tokens if t in _NEGATIVE_WORDS)
    pos_hits = sum(1 for t in tokens if t in _POSITIVE_WORDS)

    if rating is not None:
        if rating <= 2 and neg_hits >= 0:
            score = max(-1.0, -0.45 - 0.12 * neg_hits)
            return {"sentiment": "negative", "sentiment_score": round(score, 3)}
        if rating >= 4 and neg_hits == 0:
            score = min(1.0, 0.55 + 0.1 * pos_hits)
            return {"sentiment": "positive", "sentiment_score": round(score, 3)}

    # Feature requests without strong frustration/praise are typically neutral asks
    if record_type == "feature_request" and neg_hits == 0 and pos_hits <= 1:
        return {"sentiment": "neutral", "sentiment_score": 0.0}
    if any(rw in lowered for rw in _REQUEST_WORDS) and neg_hits == 0 and pos_hits == 0:
        return {"sentiment": "neutral", "sentiment_score": 0.0}

    net = pos_hits - neg_hits
    if net < 0:
        return {"sentiment": "negative", "sentiment_score": round(max(-1.0, -0.35 + 0.15 * net), 3)}
    if net > 0 and neg_hits == 0:
        return {"sentiment": "positive", "sentiment_score": round(min(1.0, 0.35 + 0.15 * net), 3)}
    return {"sentiment": "neutral", "sentiment_score": 0.0}


def analyze_sentiment(records: List[Dict]) -> List[Dict]:
    """
    Analyze sentiment for a batch of preprocessed feedback records.
    Enriches via Gemini API when available, using deterministic scoring as baseline/fallback.
    """
    results: List[Dict] = []
    for rec in records:
        res = analyze_single_sentiment(
            text=rec.get("cleaned_text", ""),
            rating=rec.get("rating"),
            is_sarcasm_suspected=bool(rec.get("is_sarcasm_suspected", False)),
            record_type=rec.get("record_type", "feedback"),
        )
        results.append({**rec, **res})

    # Optional Gemini batch refinement when API key is configured
    if len(results) <= 100 and results:
        payload = [
            {
                "id": r.get("feedback_id", str(i)),
                "text": r["cleaned_text"],
                "rating": r.get("rating"),
            }
            for i, r in enumerate(results)
        ]
        llm_out = generate_json(
            prompt=(
                "Classify each item's sentiment as 'positive', 'negative', or 'neutral' "
                "and a float score in [-1.0, 1.0]. Watch for sarcasm and low ratings.\n"
                f"Items: {payload}\nReturn a JSON list of {{id, sentiment, sentiment_score}}."
            ),
            system_instruction="You are a precise sentiment analyst.",
        )
        if isinstance(llm_out, list):
            by_id = {str(item.get("id")): item for item in llm_out if isinstance(item, dict)}
            for i, r in enumerate(results):
                key = str(r.get("feedback_id", i))
                if key in by_id and by_id[key].get("sentiment") in {"positive", "negative", "neutral"}:
                    r["sentiment"] = by_id[key]["sentiment"]
                    try:
                        r["sentiment_score"] = float(by_id[key]["sentiment_score"])
                    except (TypeError, ValueError):
                        pass

    return results

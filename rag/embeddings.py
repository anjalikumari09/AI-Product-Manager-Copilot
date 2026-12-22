"""Embedding generation via Gemini Embedding API with deterministic local fallback."""

from __future__ import annotations

import hashlib
import math
import re
from typing import List

from config import settings

_TOKEN_RE = re.compile(r"[a-z0-9]+")
_LOCAL_DIM = 256


def _local_hash_embedding(text: str, dim: int = _LOCAL_DIM) -> List[float]:
    """Deterministic signed feature-hashing vector (unigrams + bigrams) for offline semantic search."""
    vec = [0.0] * dim
    tokens = _TOKEN_RE.findall(text.lower())
    if not tokens:
        return vec

    features = list(tokens)
    features.extend(f"{tokens[i]}_{tokens[i+1]}" for i in range(len(tokens) - 1))

    for feat in features:
        digest = hashlib.md5(feat.encode("utf-8")).digest()
        idx = int.from_bytes(digest[:4], "little") % dim
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        vec[idx] += sign

    norm = math.sqrt(sum(v * v for v in vec))
    if norm > 0:
        vec = [v / norm for v in vec]
    return vec


def embed_texts(texts: List[str]) -> List[List[float]]:
    """
    Generate embeddings for a list of texts.
    Uses Google Gemini Embedding API when GEMINI_API_KEY is configured,
    falling back gracefully to deterministic local embeddings.
    """
    if not texts:
        return []

    if settings.gemini_api_key:
        try:
            from google import genai

            client = genai.Client(api_key=settings.gemini_api_key)
            resp = client.models.embed_content(
                model=settings.gemini_embedding_model,
                contents=texts,
            )
            if hasattr(resp, "embeddings") and resp.embeddings:
                return [list(e.values) for e in resp.embeddings]
        except Exception:
            # Fall back to deterministic local embeddings if API is unreachable/unconfigured
            pass

    return [_local_hash_embedding(t) for t in texts]

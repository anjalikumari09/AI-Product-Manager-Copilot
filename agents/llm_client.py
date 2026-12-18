"""Shared LLM client helper using Google Gemini API with safe offline fallback."""

from __future__ import annotations

import json
from typing import Any, Optional

from config import settings


def generate_text(prompt: str, system_instruction: str = "") -> Optional[str]:
    """Generate text via Gemini API if GEMINI_API_KEY is configured, else return None."""
    if not settings.gemini_api_key:
        return None
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.gemini_api_key)
        cfg = types.GenerateContentConfig(
            system_instruction=system_instruction or None,
            temperature=0.2,
        )
        resp = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=cfg,
        )
        return resp.text.strip() if getattr(resp, "text", None) else None
    except Exception:
        return None


def generate_json(prompt: str, system_instruction: str = "") -> Optional[Any]:
    """Generate structured JSON via Gemini API if configured, else return None."""
    if not settings.gemini_api_key:
        return None
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.gemini_api_key)
        cfg = types.GenerateContentConfig(
            system_instruction=system_instruction or None,
            response_mime_type="application/json",
            temperature=0.1,
        )
        resp = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=cfg,
        )
        text = getattr(resp, "text", None)
        return json.loads(text) if text else None
    except Exception:
        return None

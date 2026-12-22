"""Document and feedback chunking preserving provenance metadata."""

from __future__ import annotations

from typing import Dict, List


def chunk_feedback_records(records: List[Dict], max_chars: int = 500) -> List[Dict]:
    """
    Convert feedback records into searchable chunks with workspace & feedback provenance.
    Short feedback items stay single-chunk; long transcripts are split cleanly on sentences/words.
    """
    chunks: List[Dict] = []
    for rec in records:
        text = (rec.get("cleaned_text") or "").strip()
        if not text:
            continue
        fb_id = rec["feedback_id"]
        ws_id = rec["workspace_id"]
        meta = {
            "feedback_id": fb_id,
            "workspace_id": ws_id,
            "customer_id": rec.get("customer_id") or "",
            "source": rec.get("source") or "upload",
            "sentiment": rec.get("sentiment") or "unknown",
        }
        if len(text) <= max_chars:
            chunks.append({"chunk_id": f"{fb_id}_0", "text": text, "metadata": meta})
            continue

        start = 0
        idx = 0
        while start < len(text):
            end = min(start + max_chars, len(text))
            if end < len(text):
                split_at = text.rfind(" ", start, end)
                if split_at > start + max_chars // 2:
                    end = split_at
            chunk_text = text[start:end].strip()
            if chunk_text:
                chunks.append({"chunk_id": f"{fb_id}_{idx}", "text": chunk_text, "metadata": meta})
                idx += 1
            start = end + 1 if end < len(text) else end
    return chunks

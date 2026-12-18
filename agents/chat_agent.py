"""Conversational Product Intelligence Agent combining RAG + exact SQL metrics."""

from __future__ import annotations

from collections import Counter
from typing import Dict, List

from agents.llm_client import generate_text
from rag.retrieval import retrieve_context


def answer_pm_question(
    workspace_id: str,
    question: str,
    feedback_records: List[Dict],
    themes: List[Dict],
    priorities: List[Dict],
    top_k: int = 6,
) -> Dict:
    """
    Answer a PM's question using BOTH exact structured database statistics
    (for counts/rankings) and vector RAG retrieval (for qualitative evidence & citations).
    """
    retrieved = retrieve_context(workspace_id, question, top_k=top_k)
    by_id = {r["feedback_id"]: r for r in feedback_records}

    sentiment_counts = Counter(r.get("sentiment") or "neutral" for r in feedback_records if r.get("is_valid", True))
    structured_stats = {
        "total_valid_feedback": sum(1 for r in feedback_records if r.get("is_valid", True)),
        "sentiment_breakdown": dict(sentiment_counts),
        "top_themes": [
            {
                "theme": t["theme_name"],
                "mentions": t["mention_count"],
                "unique_customers": t["unique_customer_count"],
                "vocal_customer_warning": t["vocal_customer_warning"],
            }
            for t in themes[:5]
        ],
        "top_priorities": [
            {
                "feature": p["feature_name"],
                "score": p["priority_score"],
                "status": p["status"],
            }
            for p in priorities[:5]
        ],
    }

    citations: List[Dict] = []
    seen_ids = set()
    for chunk in retrieved:
        fb_id = chunk.get("metadata", {}).get("feedback_id")
        if fb_id and fb_id in by_id and fb_id not in seen_ids:
            seen_ids.add(fb_id)
            rec = by_id[fb_id]
            citations.append(
                {
                    "feedback_id": fb_id,
                    "customer_id": rec.get("customer_id"),
                    "source": rec.get("source", "upload"),
                    "quote": rec["cleaned_text"],
                    "relevance_score": chunk.get("score", 0.0),
                }
            )

    llm_answer = generate_text(
        prompt=(
            f"PM Question: {question}\n\n"
            f"Exact Workspace Statistics (use these for counts/rankings): {structured_stats}\n\n"
            f"Retrieved Evidence Quotes (cite feedback_ids): {citations}\n\n"
            "Answer concisely and cite specific feedback_ids from the retrieved quotes."
        ),
        system_instruction="You are PrismPM, an evidence-grounded AI Product Manager assistant. Never invent counts or feedback IDs.",
    )

    if llm_answer:
        answer = llm_answer
    else:
        # Deterministic grounded synthesis when offline
        theme_summary = "; ".join(
            f"{t['theme']} ({t['unique_customers']} unique customers, {t['mentions']} mentions)"
            for t in structured_stats["top_themes"][:3]
        ) or "No themes extracted yet"
        prio_summary = "; ".join(
            f"{p['feature']} (score {p['score']})" for p in structured_stats["top_priorities"][:3]
        ) or "No prioritized features yet"

        evidence_lines = "\n".join(
            f"- [{c['feedback_id'][:8]}] ({c['source']}, customer={c['customer_id'] or 'anon'}): \"{c['quote']}\""
            for c in citations[:4]
        ) or "- No matching evidence snippets indexed yet."

        answer = (
            f"Based on {structured_stats['total_valid_feedback']} valid workspace records:\n"
            f"- **Top Themes (by unique customer reach):** {theme_summary}.\n"
            f"- **Top Ranked Opportunities:** {prio_summary}.\n\n"
            f"**Direct Evidence Citations:**\n{evidence_lines}"
        )

    return {
        "answer": answer,
        "citations": citations,
        "structured_stats_used": structured_stats,
    }

"""Roadmap Agent & Executive Summary generator."""

from __future__ import annotations

from typing import Dict, List
from uuid import uuid4


def build_roadmap(workspace_id: str, priorities: List[Dict]) -> List[Dict]:
    """
    Sequence features into Now / Next / Later horizons based on priority score,
    effort, and PM review status (rejected items are excluded).
    """
    active = [p for p in priorities if p.get("status") != "rejected"]
    active.sort(
        key=lambda p: (
            1 if p.get("status") == "approved" else 0,
            float(p.get("priority_score", 0.0)),
        ),
        reverse=True,
    )

    items: List[Dict] = []
    for idx, p in enumerate(active):
        effort = float(p.get("implementation_effort", 5.0))
        if idx < 2 or (p.get("status") == "approved" and effort <= 6.5):
            horizon = "Now (Weeks 1-2)"
            sprint = f"Sprint {idx + 1}"
        elif idx < 4:
            horizon = "Next (Weeks 3-6)"
            sprint = f"Sprint {idx + 1}"
        else:
            horizon = "Later (Weeks 7-12)"
            sprint = "Backlog / Q2"

        items.append(
            {
                "roadmap_item_id": str(uuid4()),
                "workspace_id": workspace_id,
                "feature_id": p["feature_id"],
                "feature_name": p["feature_name"],
                "horizon": horizon,
                "quarter_or_sprint": sprint,
                "priority_score": p["priority_score"],
                "estimated_effort": effort,
                "rationale": p["reasoning"],
                "dependencies": [],
                "status": "approved" if p.get("status") == "approved" else "proposed",
            }
        )
    return items


def generate_executive_summary(
    workspace_name: str,
    total_feedback: int,
    themes: List[Dict],
    priorities: List[Dict],
) -> str:
    """Create a concise, evidence-backed executive summary for leadership."""
    top_themes = themes[:3]
    top_priorities = [p for p in priorities if p.get("status") != "rejected"][:3]

    lines = [
        f"## Executive Summary — {workspace_name}",
        f"- **Feedback Analyzed:** {total_feedback} valid records.",
        "",
        "### Top Customer Pain Points",
    ]
    for t in top_themes:
        warn = " *(Vocal-customer concentration warning)*" if t.get("vocal_customer_warning") else ""
        lines.append(
            f"- **{t['theme_name']}**: {t['mention_count']} mentions across "
            f"**{t['unique_customer_count']} unique customers** (Sentiment: {t['dominant_sentiment']}){warn}"
        )

    lines.append("")
    lines.append("### Recommended Top Priorities")
    for rank, p in enumerate(top_priorities, start=1):
        lines.append(
            f"{rank}. **{p['feature_name']}** — Score `{p['priority_score']}` "
            f"(Impact {p['customer_impact']}/10, Value {p['business_value']}/10, Effort {p['implementation_effort']}/10) "
            f"[{p['status']}]"
        )
    return "\n".join(lines)

"""Theme Extraction Agent: clusters feedback into recurring themes with full traceability."""

from __future__ import annotations

from collections import Counter, defaultdict
from typing import Dict, List, Optional
from uuid import uuid4

from agents.llm_client import generate_json

THEME_TAXONOMY = [
    (
        "Login & Authentication",
        ("login", "sso", "2fa", "two-factor", "password", "okta", "saml", "faceid", "biometric", "session", "sign in", "403", "auth"),
    ),
    (
        "Performance & Speed",
        ("slow", "lento", "lent", "langsam", "lag", "freeze", "freezes", "crash", "crashes", "stutter", "hangs", "seconds", "timeout", "battery", "velocidad"),
    ),
    (
        "Export & Reporting",
        ("export", "pdf", "csv", "excel", "sheets", "powerpoint", "report", "reports", "executive summary", "utf-8"),
    ),
    (
        "Billing & Payments",
        ("billing", "payment", "checkout", "credit card", "stripe", "invoice", "vat", "tax", "pricing", "seat", "prorated", "renewal", "502", "double-charged"),
    ),
    (
        "Notifications & Alerts",
        ("notification", "notifications", "alert", "alerts", "digest", "mute", "push", "spammy", "emails"),
    ),
    (
        "UI & Dark Mode",
        ("dark mode", "background", "eyes", "theme"),
    ),
    (
        "Integrations & API",
        ("jira", "linear", "webhook", "slack", "zapier", "rest api", "github", "zendesk", "sync", "connector"),
    ),
    (
        "Onboarding & Usability",
        ("onboarding", "workspace", "intuitive", "tooltip", "tooltips", "support team", "interface", "import"),
    ),
]


def _classify_theme_label(text: str) -> str:
    lowered = text.lower()
    best_theme = "General Product Feedback"
    best_hits = 0
    for theme_name, keywords in THEME_TAXONOMY:
        hits = sum(1 for kw in keywords if kw in lowered)
        if hits > best_hits:
            best_hits = hits
            best_theme = theme_name
    return best_theme


def _compute_vocal_customer_flag(customer_ids: List[Optional[str]]) -> tuple[int, bool]:
    """Count unique customers and warn if one customer dominates >=40% of >=3 mentions."""
    identified = [c for c in customer_ids if c]
    if not identified:
        return len(customer_ids), False
    counts = Counter(identified)
    unique_count = len(counts)
    total = len(customer_ids)
    top_share = counts.most_common(1)[0][1] / max(1, total)
    warning = total >= 3 and (unique_count == 1 or top_share >= 0.45)
    return unique_count, warning


def _match_analytics_signal(theme_name: str, metrics: List[Dict]) -> Optional[str]:
    for m in metrics:
        area = m.get("feature_area", "").lower()
        if theme_name.lower() in area or area in theme_name.lower() or (
            any(w in area for w in theme_name.lower().split() if len(w) > 3)
        ):
            dropoff = float(m.get("funnel_dropoff_rate", 0.0))
            adoption = float(m.get("adoption_rate", 0.0))
            tickets = int(m.get("ticket_volume", 0))
            if dropoff >= 0.25 or tickets >= 200:
                return f"Aligned High Impact ({int(dropoff * 100)}% drop-off, {tickets} tickets)"
            if adoption < 0.15 and dropoff < 0.05:
                return f"Analytics Conflict: low adoption ({int(adoption * 100)}%) & low drop-off ({int(dropoff * 100)}%)"
            return f"Moderate Usage ({int(adoption * 100)}% adoption, {tickets} tickets)"
    return None


def extract_themes(
    workspace_id: str,
    records: List[Dict],
    metrics: Optional[List[Dict]] = None,
) -> List[Dict]:
    """Group valid feedback records into traceable themes with unique customer counts."""
    metrics = metrics or []
    grouped: Dict[str, List[Dict]] = defaultdict(list)

    for rec in records:
        if not rec.get("is_valid", True):
            continue
        label = _classify_theme_label(rec.get("cleaned_text", ""))
        grouped[label].append(rec)

    themes: List[Dict] = []
    for theme_name, items in grouped.items():
        cids = [i.get("customer_id") for i in items]
        unique_custs, vocal_warn = _compute_vocal_customer_flag(cids)
        sentiments = Counter(i.get("sentiment") or "neutral" for i in items)
        dominant_sentiment = sentiments.most_common(1)[0][0]
        scores = [float(i.get("sentiment_score") or 0.0) for i in items]
        avg_score = round(sum(scores) / max(1, len(scores)), 3)
        fb_ids = [i["feedback_id"] for i in items]
        quotes = [i["cleaned_text"] for i in items[:4]]
        analytics_sig = _match_analytics_signal(theme_name, metrics)

        summary = (
            f"{len(items)} reports from {unique_custs} unique customer(s); "
            f"dominant sentiment is {dominant_sentiment}."
        )
        if vocal_warn:
            summary += " Warning: concentrated heavily in one vocal customer."

        themes.append(
            {
                "theme_id": str(uuid4()),
                "workspace_id": workspace_id,
                "theme_name": theme_name,
                "summary": summary,
                "mention_count": len(items),
                "unique_customer_count": unique_custs,
                "vocal_customer_warning": vocal_warn,
                "dominant_sentiment": dominant_sentiment,
                "avg_sentiment_score": avg_score,
                "supporting_feedback_ids": fb_ids,
                "evidence_quotes": quotes,
                "analytics_signal": analytics_sig,
            }
        )

    # Optional Gemini summary polish when API key is configured
    if themes:
        llm_summaries = generate_json(
            prompt=(
                "Write concise 1-sentence executive summaries for each theme based strictly on its quotes. "
                f"Themes: {[{'theme': t['theme_name'], 'quotes': t['evidence_quotes']} for t in themes]}\n"
                "Return JSON list of {theme, summary}."
            ),
            system_instruction="You summarize customer feedback accurately without inventing facts.",
        )
        if isinstance(llm_summaries, list):
            by_name = {str(x.get("theme")): str(x.get("summary")) for x in llm_summaries if isinstance(x, dict)}
            for t in themes:
                if t["theme_name"] in by_name and by_name[t["theme_name"]]:
                    t["summary"] = by_name[t["theme_name"]]

    themes.sort(key=lambda x: (x["unique_customer_count"], x["mention_count"]), reverse=True)
    return themes

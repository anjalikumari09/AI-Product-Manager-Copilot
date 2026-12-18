"""Feature Aggregation Agent: groups differently worded requests into canonical features."""

from __future__ import annotations

from collections import defaultdict
from typing import Dict, List, Optional
from uuid import uuid4

from agents.theme_agent import _compute_vocal_customer_flag

FEATURE_CATALOG = [
    {
        "feature_name": "Reliable Enterprise SSO, 2FA & Session Stability",
        "theme": "Login & Authentication",
        "keywords": ("login", "sso", "2fa", "two-factor", "password", "okta", "saml", "faceid", "session", "sign in", "403"),
        "description": "Fix login timeouts, international 2FA SMS failures, Okta/SAML SSO redirects, and session persistence.",
    },
    {
        "feature_name": "Dashboard & Large-Dataset Performance Optimization",
        "theme": "Performance & Speed",
        "keywords": ("slow", "lento", "lag", "freeze", "crash", "stutter", "hangs", "timeout", "battery", "velocidad", "seconds"),
        "description": "Reduce dashboard load latency, fix mobile list scrolling crashes, and optimize large CSV uploads.",
    },
    {
        "feature_name": "Scheduled PDF/CSV & Executive Report Export",
        "theme": "Export & Reporting",
        "keywords": ("export", "pdf", "csv", "excel", "sheets", "powerpoint", "report", "utf-8"),
        "description": "Add reliable UTF-8 CSV/Excel/PDF exports for >5000 rows and scheduled executive summary emails.",
    },
    {
        "feature_name": "Checkout Resilience & Self-Serve Billing Portal",
        "theme": "Billing & Payments",
        "keywords": ("billing", "payment", "checkout", "credit card", "stripe", "invoice", "vat", "pricing", "seat", "renewal", "502"),
        "description": "Resolve 502 payment gateway errors, fix VAT invoice PDFs, and enable self-serve card/seat updates.",
    },
    {
        "feature_name": "Configurable Notification Digests & Thread Muting",
        "theme": "Notifications & Alerts",
        "keywords": ("notification", "alert", "digest", "mute", "push", "spammy", "emails"),
        "description": "Fix notification preference persistence, add Slack/daily digests, and allow muting noisy threads.",
    },
    {
        "feature_name": "Workspace Dark Mode Theme",
        "theme": "UI & Dark Mode",
        "keywords": ("dark mode", "background", "eyes"),
        "description": "Provide a user-selectable dark mode color palette across dashboard views.",
    },
    {
        "feature_name": "Two-Way Jira, Linear, GitHub & Slack Integrations",
        "theme": "Integrations & API",
        "keywords": ("jira", "linear", "webhook", "slack", "zapier", "rest api", "github", "zendesk", "sync"),
        "description": "Sync approved stories to Jira/Linear/GitHub and provide updated webhook signature documentation.",
    },
]


def _match_feature(text: str) -> Dict:
    lowered = text.lower()
    best = None
    best_hits = 0
    for item in FEATURE_CATALOG:
        hits = sum(1 for kw in item["keywords"] if kw in lowered)
        if hits > best_hits:
            best_hits = hits
            best = item
    return best


def group_feature_requests(
    workspace_id: str,
    records: List[Dict],
    themes: List[Dict],
    metrics: Optional[List[Dict]] = None,
) -> List[Dict]:
    """Aggregate similar complaints/requests into deduplicated feature opportunities."""
    metrics = metrics or []
    theme_by_name = {t["theme_name"]: t for t in themes}
    buckets: Dict[str, List[Dict]] = defaultdict(list)
    catalog_by_name = {f["feature_name"]: f for f in FEATURE_CATALOG}

    for rec in records:
        if not rec.get("is_valid", True):
            continue
        # Only aggregate negative pain points or explicit feature requests/transcripts
        if rec.get("sentiment") == "positive" and rec.get("record_type") == "feedback":
            continue
        match = _match_feature(rec.get("cleaned_text", ""))
        if match is not None:
            buckets[match["feature_name"]].append(rec)

    features: List[Dict] = []
    for fname, items in buckets.items():
        spec = catalog_by_name[fname]
        theme = theme_by_name.get(spec["theme"])
        cids = [i.get("customer_id") for i in items]
        unique_custs, vocal_warn = _compute_vocal_customer_flag(cids)

        conflict_note = None
        for m in metrics:
            area = m.get("feature_area", "").lower()
            if spec["theme"].lower() in area or area in spec["theme"].lower():
                adoption = float(m.get("adoption_rate", 0.0))
                dropoff = float(m.get("funnel_dropoff_rate", 0.0))
                if vocal_warn and adoption < 0.15:
                    conflict_note = (
                        f"Say-vs-Do Alert: {len(items)} requests from only {unique_custs} customer(s), "
                        f"while analytics shows {int(adoption * 100)}% adoption."
                    )
                elif dropoff >= 0.25:
                    conflict_note = f"Corroborated by analytics: {int(dropoff * 100)}% funnel drop-off."
                break

        features.append(
            {
                "feature_id": str(uuid4()),
                "workspace_id": workspace_id,
                "feature_name": fname,
                "description": spec["description"],
                "theme_id": theme["theme_id"] if theme else None,
                "request_count": len(items),
                "unique_customer_count": unique_custs,
                "vocal_customer_warning": vocal_warn,
                "supporting_feedback_ids": [i["feedback_id"] for i in items],
                "sample_requests": [i["cleaned_text"] for i in items[:3]],
                "analytics_conflict_note": conflict_note,
            }
        )

    features.sort(key=lambda x: (x["unique_customer_count"], x["request_count"]), reverse=True)
    return features

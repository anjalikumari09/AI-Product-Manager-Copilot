"""Prioritization Agent: transparent, configurable scoring with analytics cross-checking."""

from __future__ import annotations

from typing import Dict, List, Optional
from uuid import uuid4

from schemas.priority_schema import ScoringWeights

_EFFORT_ESTIMATES = {
    "Reliable Enterprise SSO, 2FA & Session Stability": 6.0,
    "Dashboard & Large-Dataset Performance Optimization": 7.0,
    "Scheduled PDF/CSV & Executive Report Export": 4.0,
    "Checkout Resilience & Self-Serve Billing Portal": 5.5,
    "Configurable Notification Digests & Thread Muting": 3.5,
    "Workspace Dark Mode Theme": 3.0,
    "Two-Way Jira, Linear, GitHub & Slack Integrations": 7.5,
}


def compute_score(
    customer_impact: float,
    business_value: float,
    unique_customer_count: int,
    max_unique_customers: int,
    implementation_effort: float,
    weights: ScoringWeights,
) -> float:
    """Compute weighted priority score using normalized reach + impact + value divided by effort."""
    normalized_reach = 10.0 * (unique_customer_count / max(1, max_unique_customers))
    numerator = (
        weights.impact_weight * customer_impact
        + weights.business_value_weight * business_value
        + weights.reach_weight * normalized_reach
    )
    denominator = max(0.5, weights.effort_weight * implementation_effort)
    return round((numerator / denominator) * 10.0, 2)


def _match_metric(feature_name: str, description: str, metrics: List[Dict]) -> Optional[Dict]:
    combined = f"{feature_name} {description}".lower()
    for m in metrics:
        area_tokens = [t for t in m.get("feature_area", "").lower().split() if len(t) > 3]
        if any(tok in combined for tok in area_tokens):
            return m
    return None


def calculate_priority(
    workspace_id: str,
    features: List[Dict],
    feedback_by_id: Dict[str, Dict],
    metrics: Optional[List[Dict]] = None,
    weights: Optional[ScoringWeights] = None,
) -> List[Dict]:
    """Rank feature opportunities with inspectable reasoning and analytics alignment."""
    metrics = metrics or []
    weights = weights or ScoringWeights()
    max_unique = max((f.get("unique_customer_count", 1) for f in features), default=1)

    priorities: List[Dict] = []
    for feat in features:
        fb_items = [feedback_by_id[fid] for fid in feat.get("supporting_feedback_ids", []) if fid in feedback_by_id]
        neg_count = sum(1 for item in fb_items if item.get("sentiment") == "negative")
        crit_count = sum(1 for item in fb_items if (item.get("severity") or "").lower() in {"critical", "high"})

        unique_custs = int(feat.get("unique_customer_count", 0))
        mention_count = int(feat.get("request_count", 0))
        vocal_warn = bool(feat.get("vocal_customer_warning", False))

        # Customer impact (1-10): driven by unique reach, negative sentiment ratio, and severity
        neg_ratio = neg_count / max(1, len(fb_items))
        impact = min(10.0, max(2.0, 3.0 + (unique_custs / max(1, max_unique)) * 4.0 + neg_ratio * 2.0 + min(1.5, crit_count * 0.3)))

        # Business value (1-10): boosted by analytics drop-off, retention impact, and revenue/auth sensitivity
        value = 5.0 + min(2.5, unique_custs * 0.3)
        analytics_alignment = "no_analytics_data"
        matched_metric = _match_metric(feat["feature_name"], feat.get("description", ""), metrics)
        analytics_note = "No matching product analytics data uploaded."

        if matched_metric is not None:
            dropoff = float(matched_metric.get("funnel_dropoff_rate", 0.0))
            adoption = float(matched_metric.get("adoption_rate", 0.0))
            ret_impact = float(matched_metric.get("retention_impact", 0.0))
            tickets = int(matched_metric.get("ticket_volume", 0))
            if dropoff >= 0.25 or ret_impact <= -0.10:
                value = min(10.0, value + 2.5)
                impact = min(10.0, impact + 1.0)
                analytics_alignment = "aligned_high_priority"
                analytics_note = (
                    f"Analytics aligns: {int(dropoff * 100)}% funnel drop-off, "
                    f"{ret_impact:+.2f} retention impact, {tickets} support tickets."
                )
            elif vocal_warn and adoption < 0.15:
                value = max(2.0, value - 2.0)
                impact = max(2.0, impact - 1.5)
                analytics_alignment = "conflict_say_vs_do"
                analytics_note = (
                    f"Conflict detected: high mentions from {unique_custs} vocal customer, "
                    f"but analytics shows only {int(adoption * 100)}% adoption & {int(dropoff * 100)}% drop-off."
                )
            else:
                analytics_alignment = "moderate_alignment"
                analytics_note = f"Analytics shows {int(adoption * 100)}% adoption and {tickets} tickets."

        effort = _EFFORT_ESTIMATES.get(feat["feature_name"], 5.0)
        score = compute_score(impact, value, unique_custs, max_unique, effort, weights)

        reasoning = (
            f"Reach: {unique_custs} unique customer(s) across {mention_count} mention(s)"
            f"{' [VOCAL CUSTOMER SKEW]' if vocal_warn else ''}. "
            f"Negative/High-severity signals: {neg_count}/{len(fb_items)} negative, {crit_count} high/critical. "
            f"{analytics_note} "
            f"Score={score} with Effort={effort}/10."
        )

        priorities.append(
            {
                "priority_id": str(uuid4()),
                "workspace_id": workspace_id,
                "feature_id": feat["feature_id"],
                "feature_name": feat["feature_name"],
                "customer_impact": round(impact, 2),
                "business_value": round(value, 2),
                "implementation_effort": round(effort, 2),
                "unique_customer_count": unique_custs,
                "mention_count": mention_count,
                "priority_score": score,
                "reasoning": reasoning,
                "analytics_alignment": analytics_alignment,
                "status": "pending_review",
                "pm_override_reason": None,
                "supporting_feedback_ids": list(feat.get("supporting_feedback_ids", [])),
            }
        )

    priorities.sort(key=lambda x: x["priority_score"], reverse=True)
    return priorities

"""Feature prioritization schemas with configurable weights and PM overrides."""

from __future__ import annotations

from typing import List, Optional
from pydantic import BaseModel, Field


class ScoringWeights(BaseModel):
    impact_weight: float = Field(default=0.40, ge=0.0, le=5.0)
    business_value_weight: float = Field(default=0.35, ge=0.0, le=5.0)
    reach_weight: float = Field(default=0.25, ge=0.0, le=5.0)
    effort_weight: float = Field(default=1.00, gt=0.0, le=5.0)


class FeaturePrioritySchema(BaseModel):
    priority_id: str
    workspace_id: str
    feature_id: str
    feature_name: str
    customer_impact: float = Field(..., ge=1.0, le=10.0)
    business_value: float = Field(..., ge=1.0, le=10.0)
    implementation_effort: float = Field(..., ge=1.0, le=10.0)
    unique_customer_count: int = 0
    mention_count: int = 0
    priority_score: float
    reasoning: str
    analytics_alignment: str = "no_analytics_data"
    status: str = "pending_review"  # pending_review | approved | rejected
    pm_override_reason: Optional[str] = None
    supporting_feedback_ids: List[str] = Field(default_factory=list)


class PriorityOverrideIn(BaseModel):
    customer_impact: Optional[float] = Field(default=None, ge=1.0, le=10.0)
    business_value: Optional[float] = Field(default=None, ge=1.0, le=10.0)
    implementation_effort: Optional[float] = Field(default=None, ge=1.0, le=10.0)
    status: Optional[str] = Field(default=None, pattern="^(pending_review|approved|rejected)$")
    pm_override_reason: str = Field(..., min_length=2, max_length=500)

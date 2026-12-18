"""Theme extraction and feature request aggregation schemas."""

from __future__ import annotations

from typing import List, Optional
from pydantic import BaseModel, Field


class ThemeSchema(BaseModel):
    theme_id: str
    workspace_id: str
    theme_name: str
    summary: str
    mention_count: int
    unique_customer_count: int
    vocal_customer_warning: bool = False
    dominant_sentiment: str
    avg_sentiment_score: float
    supporting_feedback_ids: List[str] = Field(default_factory=list)
    evidence_quotes: List[str] = Field(default_factory=list)
    analytics_signal: Optional[str] = None


class FeatureRequestSchema(BaseModel):
    feature_id: str
    workspace_id: str
    feature_name: str
    description: str
    theme_id: Optional[str] = None
    request_count: int
    unique_customer_count: int
    vocal_customer_warning: bool = False
    supporting_feedback_ids: List[str] = Field(default_factory=list)
    sample_requests: List[str] = Field(default_factory=list)
    analytics_conflict_note: Optional[str] = None

"""Feedback and product analytics Pydantic schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class FeedbackIn(BaseModel):
    customer_id: Optional[str] = None
    feedback_text: str = Field(..., min_length=1)
    source: str = Field(default="manual")
    record_type: str = Field(default="feedback")  # feedback | support_ticket | feature_request | transcript
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    severity: Optional[str] = None
    created_at: Optional[datetime] = None


class FeedbackSchema(BaseModel):
    feedback_id: str
    workspace_id: str
    customer_id: Optional[str] = None
    raw_text: str
    cleaned_text: str
    source: str
    record_type: str
    rating: Optional[int] = None
    severity: Optional[str] = None
    language: str = "en"
    sentiment: Optional[str] = None
    sentiment_score: Optional[float] = None
    is_sarcasm_suspected: bool = False
    is_valid: bool = True
    rejection_reason: Optional[str] = None
    pii_redactions: int = 0
    created_at: datetime


class AnalyticsMetricIn(BaseModel):
    feature_area: str = Field(..., min_length=1, max_length=120)
    active_users: int = Field(default=0, ge=0)
    adoption_rate: float = Field(default=0.0, ge=0.0, le=1.0)
    funnel_dropoff_rate: float = Field(default=0.0, ge=0.0, le=1.0)
    retention_impact: float = Field(default=0.0, ge=-1.0, le=1.0)
    ticket_volume: int = Field(default=0, ge=0)
    period_label: str = Field(default="last_30_days")


class AnalyticsMetricOut(AnalyticsMetricIn):
    metric_id: str
    workspace_id: str
    created_at: datetime

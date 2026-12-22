"""SQLAlchemy ORM models enforcing workspace isolation and evidence traceability."""

from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database.connection import Base


def _uuid() -> str:
    return str(uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    user_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

    workspaces: Mapped[list["Workspace"]] = relationship(back_populates="owner")


class Workspace(Base):
    __tablename__ = "workspaces"

    workspace_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str] = mapped_column(String(500), default="")
    owner_user_id: Mapped[str] = mapped_column(ForeignKey("users.user_id"), index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

    owner: Mapped["User"] = relationship(back_populates="workspaces")


class WorkspaceMember(Base):
    __tablename__ = "workspace_members"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.user_id"), index=True, nullable=False)
    role: Mapped[str] = mapped_column(String(32), default="editor")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class FeedbackRecord(Base):
    __tablename__ = "feedback_records"

    feedback_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    customer_id: Mapped[str | None] = mapped_column(String(120), index=True, nullable=True)
    raw_text: Mapped[str] = mapped_column(Text, nullable=False)
    cleaned_text: Mapped[str] = mapped_column(Text, nullable=False)
    normalized_hash: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    source: Mapped[str] = mapped_column(String(80), default="manual")
    record_type: Mapped[str] = mapped_column(String(40), default="feedback")
    rating: Mapped[int | None] = mapped_column(Integer, nullable=True)
    severity: Mapped[str | None] = mapped_column(String(32), nullable=True)
    language: Mapped[str] = mapped_column(String(16), default="en")
    sentiment: Mapped[str | None] = mapped_column(String(24), nullable=True)
    sentiment_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_sarcasm_suspected: Mapped[bool] = mapped_column(Boolean, default=False)
    is_valid: Mapped[bool] = mapped_column(Boolean, default=True)
    rejection_reason: Mapped[str | None] = mapped_column(String(120), nullable=True)
    pii_redactions: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class ProductMetric(Base):
    __tablename__ = "product_metrics"

    metric_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    feature_area: Mapped[str] = mapped_column(String(120), nullable=False)
    active_users: Mapped[int] = mapped_column(Integer, default=0)
    adoption_rate: Mapped[float] = mapped_column(Float, default=0.0)
    funnel_dropoff_rate: Mapped[float] = mapped_column(Float, default=0.0)
    retention_impact: Mapped[float] = mapped_column(Float, default=0.0)
    ticket_volume: Mapped[int] = mapped_column(Integer, default=0)
    period_label: Mapped[str] = mapped_column(String(64), default="last_30_days")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class ThemeRecord(Base):
    __tablename__ = "themes"

    theme_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    theme_name: Mapped[str] = mapped_column(String(160), nullable=False)
    summary: Mapped[str] = mapped_column(Text, default="")
    mention_count: Mapped[int] = mapped_column(Integer, default=0)
    unique_customer_count: Mapped[int] = mapped_column(Integer, default=0)
    vocal_customer_warning: Mapped[bool] = mapped_column(Boolean, default=False)
    dominant_sentiment: Mapped[str] = mapped_column(String(24), default="neutral")
    avg_sentiment_score: Mapped[float] = mapped_column(Float, default=0.0)
    supporting_feedback_ids: Mapped[list] = mapped_column(JSON, default=list)
    evidence_quotes: Mapped[list] = mapped_column(JSON, default=list)
    analytics_signal: Mapped[str | None] = mapped_column(String(120), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class FeatureRequestRecord(Base):
    __tablename__ = "feature_requests"

    feature_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    theme_id: Mapped[str | None] = mapped_column(ForeignKey("themes.theme_id"), nullable=True)
    feature_name: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    request_count: Mapped[int] = mapped_column(Integer, default=0)
    unique_customer_count: Mapped[int] = mapped_column(Integer, default=0)
    vocal_customer_warning: Mapped[bool] = mapped_column(Boolean, default=False)
    supporting_feedback_ids: Mapped[list] = mapped_column(JSON, default=list)
    sample_requests: Mapped[list] = mapped_column(JSON, default=list)
    analytics_conflict_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class PriorityRecord(Base):
    __tablename__ = "priorities"

    priority_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    feature_id: Mapped[str] = mapped_column(ForeignKey("feature_requests.feature_id"), index=True, nullable=False)
    feature_name: Mapped[str] = mapped_column(String(180), nullable=False)
    customer_impact: Mapped[float] = mapped_column(Float, default=5.0)
    business_value: Mapped[float] = mapped_column(Float, default=5.0)
    implementation_effort: Mapped[float] = mapped_column(Float, default=5.0)
    unique_customer_count: Mapped[int] = mapped_column(Integer, default=0)
    mention_count: Mapped[int] = mapped_column(Integer, default=0)
    priority_score: Mapped[float] = mapped_column(Float, default=0.0)
    reasoning: Mapped[str] = mapped_column(Text, default="")
    analytics_alignment: Mapped[str] = mapped_column(String(80), default="no_analytics_data")
    status: Mapped[str] = mapped_column(String(32), default="pending_review")
    pm_override_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    supporting_feedback_ids: Mapped[list] = mapped_column(JSON, default=list)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class PRDRecord(Base):
    __tablename__ = "prds"

    prd_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    feature_id: Mapped[str] = mapped_column(ForeignKey("feature_requests.feature_id"), index=True, nullable=False)
    feature_name: Mapped[str] = mapped_column(String(180), nullable=False)
    problem_statement: Mapped[str] = mapped_column(Text, nullable=False)
    target_users: Mapped[str] = mapped_column(Text, default="")
    goals: Mapped[list] = mapped_column(JSON, default=list)
    non_goals: Mapped[list] = mapped_column(JSON, default=list)
    requirements: Mapped[list] = mapped_column(JSON, default=list)
    success_metrics: Mapped[list] = mapped_column(JSON, default=list)
    risks_and_open_questions: Mapped[list] = mapped_column(JSON, default=list)
    evidence_feedback_ids: Mapped[list] = mapped_column(JSON, default=list)
    quality_score: Mapped[float] = mapped_column(Float, default=0.0)
    quality_notes: Mapped[list] = mapped_column(JSON, default=list)
    approved_by_pm: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class UserStoryRecord(Base):
    __tablename__ = "user_stories"

    story_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    prd_id: Mapped[str] = mapped_column(ForeignKey("prds.prd_id"), index=True, nullable=False)
    feature_id: Mapped[str] = mapped_column(ForeignKey("feature_requests.feature_id"), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    user_story: Mapped[str] = mapped_column(Text, nullable=False)
    acceptance_criteria: Mapped[list] = mapped_column(JSON, default=list)
    supporting_feedback_ids: Mapped[list] = mapped_column(JSON, default=list)


class RoadmapItemRecord(Base):
    __tablename__ = "roadmap_items"

    roadmap_item_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.workspace_id"), index=True, nullable=False)
    feature_id: Mapped[str] = mapped_column(ForeignKey("feature_requests.feature_id"), index=True, nullable=False)
    feature_name: Mapped[str] = mapped_column(String(180), nullable=False)
    horizon: Mapped[str] = mapped_column(String(64), nullable=False)
    quarter_or_sprint: Mapped[str] = mapped_column(String(64), nullable=False)
    priority_score: Mapped[float] = mapped_column(Float, default=0.0)
    estimated_effort: Mapped[float] = mapped_column(Float, default=5.0)
    rationale: Mapped[str] = mapped_column(Text, default="")
    dependencies: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(32), default="proposed")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    log_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    workspace_id: Mapped[str] = mapped_column(String(36), index=True, nullable=False)
    actor_user_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    action: Mapped[str] = mapped_column(String(120), nullable=False)
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)

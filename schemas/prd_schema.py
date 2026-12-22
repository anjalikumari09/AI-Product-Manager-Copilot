"""PRD, User Story, Roadmap, and Conversational Assistant schemas."""

from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class UserStorySchema(BaseModel):
    story_id: str
    feature_id: str
    title: str
    user_story: str
    acceptance_criteria: List[str] = Field(default_factory=list)
    supporting_feedback_ids: List[str] = Field(default_factory=list)


class PRDRequirementSchema(BaseModel):
    req_id: str
    title: str
    description: str
    priority: str = "Must Have"
    supporting_feedback_ids: List[str] = Field(default_factory=list)


class PRDSchema(BaseModel):
    prd_id: str
    workspace_id: str
    feature_id: str
    feature_name: str
    problem_statement: str
    target_users: str
    goals: List[str] = Field(default_factory=list)
    non_goals: List[str] = Field(default_factory=list)
    requirements: List[PRDRequirementSchema] = Field(default_factory=list)
    success_metrics: List[str] = Field(default_factory=list)
    risks_and_open_questions: List[str] = Field(default_factory=list)
    user_stories: List[UserStorySchema] = Field(default_factory=list)
    evidence_feedback_ids: List[str] = Field(default_factory=list)
    quality_score: float = 0.0
    quality_notes: List[str] = Field(default_factory=list)
    approved_by_pm: bool = False
    created_at: datetime


class RoadmapItemSchema(BaseModel):
    roadmap_item_id: str
    workspace_id: str
    feature_id: str
    feature_name: str
    horizon: str  # Now (Weeks 1-2) | Next (Weeks 3-6) | Later (Weeks 7-12)
    quarter_or_sprint: str
    priority_score: float
    estimated_effort: float
    rationale: str
    dependencies: List[str] = Field(default_factory=list)
    status: str = "proposed"


class RoadmapUpdateIn(BaseModel):
    horizon: Optional[str] = None
    quarter_or_sprint: Optional[str] = None
    status: Optional[str] = None


class ChatQueryIn(BaseModel):
    question: str = Field(..., min_length=2, max_length=1000)
    top_k: int = Field(default=6, ge=1, le=20)


class ChatCitation(BaseModel):
    feedback_id: str
    customer_id: Optional[str] = None
    source: str
    quote: str
    relevance_score: float


class ChatResponseOut(BaseModel):
    answer: str
    citations: List[ChatCitation] = Field(default_factory=list)
    structured_stats_used: dict = Field(default_factory=dict)

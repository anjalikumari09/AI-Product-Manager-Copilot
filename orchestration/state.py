"""Typed workflow state shared across orchestration nodes."""

from __future__ import annotations

from typing import Dict, List, Optional, TypedDict


class CopilotWorkflowState(TypedDict, total=False):
    workspace_id: str
    feedback_records: List[Dict]
    analytics_metrics: List[Dict]
    weights: Optional[Dict]
    themes: List[Dict]
    feature_requests: List[Dict]
    priorities: List[Dict]
    roadmap_items: List[Dict]
    human_review_required: bool
    errors: List[str]

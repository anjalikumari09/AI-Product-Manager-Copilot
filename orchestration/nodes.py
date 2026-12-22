"""Workflow node implementations for sentiment, themes, aggregation, prioritization, and roadmap."""

from __future__ import annotations

from agents.feedback_agent import group_feature_requests
from agents.prioritization_agent import calculate_priority
from agents.roadmap_agent import build_roadmap
from agents.sentiment_agent import analyze_sentiment
from agents.theme_agent import extract_themes
from orchestration.state import CopilotWorkflowState
from schemas.priority_schema import ScoringWeights


def sentiment_node(state: CopilotWorkflowState) -> CopilotWorkflowState:
    analyzed = analyze_sentiment(state.get("feedback_records", []))
    return {"feedback_records": analyzed}


def theme_node(state: CopilotWorkflowState) -> CopilotWorkflowState:
    themes = extract_themes(
        workspace_id=state["workspace_id"],
        records=state.get("feedback_records", []),
        metrics=state.get("analytics_metrics", []),
    )
    return {"themes": themes}


def aggregation_node(state: CopilotWorkflowState) -> CopilotWorkflowState:
    features = group_feature_requests(
        workspace_id=state["workspace_id"],
        records=state.get("feedback_records", []),
        themes=state.get("themes", []),
        metrics=state.get("analytics_metrics", []),
    )
    return {"feature_requests": features}


def prioritization_node(state: CopilotWorkflowState) -> CopilotWorkflowState:
    records_by_id = {r["feedback_id"]: r for r in state.get("feedback_records", [])}
    raw_weights = state.get("weights")
    weights = ScoringWeights(**raw_weights) if raw_weights else ScoringWeights()
    priorities = calculate_priority(
        workspace_id=state["workspace_id"],
        features=state.get("feature_requests", []),
        feedback_by_id=records_by_id,
        metrics=state.get("analytics_metrics", []),
        weights=weights,
    )
    return {
        "priorities": priorities,
        "human_review_required": True,
    }


def roadmap_node(state: CopilotWorkflowState) -> CopilotWorkflowState:
    roadmap = build_roadmap(
        workspace_id=state["workspace_id"],
        priorities=state.get("priorities", []),
    )
    return {"roadmap_items": roadmap}

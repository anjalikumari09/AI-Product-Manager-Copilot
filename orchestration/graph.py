"""LangGraph workflow builder and execution entrypoint."""

from __future__ import annotations

from orchestration.nodes import (
    aggregation_node,
    prioritization_node,
    roadmap_node,
    sentiment_node,
    theme_node,
)
from orchestration.state import CopilotWorkflowState


def build_workflow():
    """Compile a LangGraph StateGraph when langgraph is installed, else return None."""
    try:
        from langgraph.graph import END, START, StateGraph

        builder = StateGraph(CopilotWorkflowState)
        builder.add_node("sentiment", sentiment_node)
        builder.add_node("themes", theme_node)
        builder.add_node("aggregation", aggregation_node)
        builder.add_node("prioritization", prioritization_node)
        builder.add_node("roadmap", roadmap_node)

        builder.add_edge(START, "sentiment")
        builder.add_edge("sentiment", "themes")
        builder.add_edge("themes", "aggregation")
        builder.add_edge("aggregation", "prioritization")
        builder.add_edge("prioritization", "roadmap")
        builder.add_edge("roadmap", END)
        return builder.compile()
    except Exception:
        return None


def run_analysis_workflow(initial_state: CopilotWorkflowState) -> CopilotWorkflowState:
    """Execute the full Stage 1 -> Stage 2 analysis pipeline with LangGraph or direct fallback."""
    graph = build_workflow()
    if graph is not None:
        return graph.invoke(initial_state)

    state = dict(initial_state)
    for step in (sentiment_node, theme_node, aggregation_node, prioritization_node, roadmap_node):
        state.update(step(state))
    return state

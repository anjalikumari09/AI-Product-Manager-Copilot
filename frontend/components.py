"""Reusable Streamlit UI widgets and Plotly charts for the PM Copilot."""

from __future__ import annotations

import pandas as pd
import plotly.express as px
import streamlit as st


def render_sentiment_chart(feedback_rows: list[dict]) -> None:
    if not feedback_rows:
        st.info("No feedback records yet.")
        return
    df = pd.DataFrame(feedback_rows)
    counts = df["sentiment"].fillna("unanalyzed").value_counts().reset_index()
    counts.columns = ["Sentiment", "Count"]
    fig = px.pie(
        counts,
        names="Sentiment",
        values="Count",
        title="Sentiment Distribution",
        color="Sentiment",
        color_discrete_map={
            "positive": "#2ecc71",
            "neutral": "#95a5a6",
            "negative": "#e74c3c",
            "unanalyzed": "#bdc3c7",
        },
        hole=0.4,
    )
    st.plotly_chart(fig, use_container_width=True)


def render_themes_chart(themes: list[dict]) -> None:
    if not themes:
        st.info("Run analysis to extract themes.")
        return
    df = pd.DataFrame(themes)
    fig = px.bar(
        df,
        x="theme_name",
        y=["unique_customer_count", "mention_count"],
        barmode="group",
        title="Themes: Unique Customers vs. Total Mentions",
        labels={"value": "Count", "theme_name": "Theme", "variable": "Metric"},
    )
    st.plotly_chart(fig, use_container_width=True)


def render_priority_matrix(priorities: list[dict]) -> None:
    if not priorities:
        st.info("No prioritized opportunities yet.")
        return
    df = pd.DataFrame(priorities)
    fig = px.scatter(
        df,
        x="implementation_effort",
        y="customer_impact",
        size="unique_customer_count",
        color="status",
        hover_name="feature_name",
        hover_data=["priority_score", "business_value", "analytics_alignment"],
        title="Impact vs. Effort Prioritization Matrix",
        labels={"implementation_effort": "Implementation Effort (1-10)", "customer_impact": "Customer Impact (1-10)"},
    )
    st.plotly_chart(fig, use_container_width=True)


def render_roadmap_chart(roadmap_items: list[dict]) -> None:
    if not roadmap_items:
        st.info("No roadmap items yet.")
        return
    df = pd.DataFrame(roadmap_items)
    horizon_order = ["Now (Weeks 1-2)", "Next (Weeks 3-6)", "Later (Weeks 7-12)"]
    fig = px.bar(
        df,
        x="priority_score",
        y="feature_name",
        color="horizon",
        orientation="h",
        category_orders={"horizon": horizon_order},
        title="Proposed Product Roadmap by Horizon",
        labels={"priority_score": "Priority Score", "feature_name": "Feature"},
    )
    fig.update_layout(yaxis={"categoryorder": "total ascending"})
    st.plotly_chart(fig, use_container_width=True)

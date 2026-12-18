"""Dashboard views for Insights, Prioritization (Human-in-the-Loop), PRDs, Roadmap, and Chat."""

from __future__ import annotations

import pandas as pd
import streamlit as st

from frontend.components import (
    render_priority_matrix,
    render_roadmap_chart,
    render_sentiment_chart,
    render_themes_chart,
)


def render_insights_tab(api_get, api_post, workspace_id: str) -> None:
    st.subheader("1. Data Ingestion & Preprocessing")
    col1, col2 = st.columns(2)
    with col1:
        fb_file = st.file_uploader(
            "Upload Feedback / Tickets / Transcripts (CSV, XLSX, JSON, PDF, DOCX, TXT)",
            type=["csv", "xlsx", "xls", "json", "pdf", "docx", "txt", "md"],
            key="fb_uploader",
        )
        if fb_file and st.button("Ingest Feedback File", type="primary"):
            res = api_post("/upload", files={"file": (fb_file.name, fb_file.getvalue())}, workspace_id=workspace_id)
            if res:
                st.success(
                    f"Saved {res['saved_count']} records, indexed {res['indexed_chunks']} RAG chunks. "
                    f"Stats: {res['preprocessing_stats']}"
                )

    with col2:
        an_file = st.file_uploader("Upload Product Analytics CSV", type=["csv"], key="an_uploader")
        if an_file and st.button("Ingest Analytics CSV"):
            res = api_post("/analytics/upload", files={"file": (an_file.name, an_file.getvalue())}, workspace_id=workspace_id)
            if res:
                st.success(f"Saved {res['saved_count']} analytics metric rows.")

    if st.button("Run AI Analysis Pipeline (Sentiment -> Themes -> Features -> Priorities)", type="primary"):
        res = api_post("/analyze", json_body={}, workspace_id=workspace_id)
        if res:
            st.success(
                f"Analyzed {res['analyzed_feedback']} feedback items -> "
                f"{res['themes_count']} themes, {res['features_count']} features, {res['priorities_count']} priorities."
            )

    st.divider()
    feedback_rows = api_get("/feedback", workspace_id=workspace_id) or []
    themes = api_get("/themes", workspace_id=workspace_id) or []

    c1, c2 = st.columns(2)
    with c1:
        render_sentiment_chart(feedback_rows)
    with c2:
        render_themes_chart(themes)

    if themes:
        st.subheader("Extracted Themes with Evidence Traceability")
        fb_by_id = {f["feedback_id"]: f for f in feedback_rows}
        for t in themes:
            warn_badge = " ⚠️ VOCAL CUSTOMER SKEW" if t.get("vocal_customer_warning") else ""
            header = (
                f"{t['theme_name']} — {t['unique_customer_count']} unique customer(s), "
                f"{t['mention_count']} mention(s) | Sentiment: {t['dominant_sentiment']}{warn_badge}"
            )
            with st.expander(header):
                st.write(t["summary"])
                if t.get("analytics_signal"):
                    st.info(f"Product Analytics Signal: {t['analytics_signal']}")
                st.markdown("**Supporting Source Feedback:**")
                for fid in t.get("supporting_feedback_ids", [])[:8]:
                    rec = fb_by_id.get(fid)
                    if rec:
                        st.markdown(
                            f"- `{fid[:8]}` (**{rec['source']}**, customer=`{rec.get('customer_id') or 'anon'}`, "
                            f"lang=`{rec.get('language')}`): {rec['cleaned_text']}"
                        )


def render_prioritization_tab(api_get, api_post, api_patch, workspace_id: str) -> None:
    st.subheader("2. Configurable Prioritization & PM Human-in-the-Loop Review")
    with st.expander("Adjust Scoring Framework Weights"):
        wc1, wc2, wc3, wc4 = st.columns(4)
        w_imp = wc1.slider("Impact Weight", 0.0, 2.0, 0.40, 0.05)
        w_val = wc2.slider("Business Value Weight", 0.0, 2.0, 0.35, 0.05)
        w_rch = wc3.slider("Customer Reach Weight", 0.0, 2.0, 0.25, 0.05)
        w_eff = wc4.slider("Effort Divisor Weight", 0.2, 2.0, 1.00, 0.10)
        if st.button("Recalculate Priority Rankings"):
            api_post(
                "/prioritize",
                json_body={
                    "impact_weight": w_imp,
                    "business_value_weight": w_val,
                    "reach_weight": w_rch,
                    "effort_weight": w_eff,
                },
                workspace_id=workspace_id,
            )
            st.success("Priorities recalculated.")

    priorities = api_get("/priorities", workspace_id=workspace_id) or []
    if not priorities:
        st.info("Upload feedback and run analysis first.")
        return

    render_priority_matrix(priorities)
    df = pd.DataFrame(priorities)[
        [
            "feature_name",
            "priority_score",
            "unique_customer_count",
            "mention_count",
            "customer_impact",
            "business_value",
            "implementation_effort",
            "analytics_alignment",
            "status",
        ]
    ]
    st.dataframe(df, use_container_width=True)

    st.markdown("### Inspect Reasoning & Approve / Override")
    selected_name = st.selectbox("Select Feature to Review", [p["feature_name"] for p in priorities])
    selected = next(p for p in priorities if p["feature_name"] == selected_name)
    st.write(f"**AI Reasoning:** {selected['reasoning']}")

    c1, c2, c3, c4 = st.columns(4)
    new_imp = c1.number_input("Impact (1-10)", 1.0, 10.0, float(selected["customer_impact"]), 0.5)
    new_val = c2.number_input("Business Value (1-10)", 1.0, 10.0, float(selected["business_value"]), 0.5)
    new_eff = c3.number_input("Effort (1-10)", 1.0, 10.0, float(selected["implementation_effort"]), 0.5)
    new_status = c4.selectbox(
        "PM Decision",
        ["pending_review", "approved", "rejected"],
        index=["pending_review", "approved", "rejected"].index(selected["status"]),
    )
    reason = st.text_input("PM Override / Approval Rationale", value=selected.get("pm_override_reason") or "Reviewed evidence and analytics.")
    if st.button("Save PM Decision & Update Roadmap"):
        res = api_patch(
            f"/priorities/{selected['feature_id']}",
            json_body={
                "customer_impact": new_imp,
                "business_value": new_val,
                "implementation_effort": new_eff,
                "status": new_status,
                "pm_override_reason": reason,
            },
            workspace_id=workspace_id,
        )
        if res:
            st.success(f"Updated '{selected_name}' -> status={res['status']}, score={res['priority_score']}")


def render_prd_roadmap_tab(api_get, api_post, workspace_id: str) -> None:
    st.subheader("3. Evidence-Grounded PRD, User Stories & Roadmap")
    features = api_get("/features", workspace_id=workspace_id) or []
    if features:
        feat_map = {f["feature_name"]: f["feature_id"] for f in features}
        chosen = st.selectbox("Choose Feature for PRD Generation", list(feat_map.keys()))
        approve_prd = st.checkbox("Mark PRD as PM-approved on generation", value=False)
        if st.button("Generate PRD & User Stories", type="primary"):
            prd = api_post(
                "/generate-prd",
                json_body={"feature_id": feat_map[chosen], "approve_prd": approve_prd},
                workspace_id=workspace_id,
            )
            if prd:
                st.success(f"Generated PRD (Quality & Traceability Score: {prd['quality_score']}/100)")

    prds = api_get("/prds", workspace_id=workspace_id) or []
    for prd in prds:
        with st.expander(f"PRD: {prd['feature_name']} (Quality: {prd['quality_score']}/100)"):
            st.markdown(f"**Problem Statement:** {prd['problem_statement']}")
            st.markdown(f"**Target Users:** {prd['target_users']}")
            st.markdown("**Goals:**\n" + "\n".join(f"- {g}" for g in prd["goals"]))
            st.markdown("**Non-Goals:**\n" + "\n".join(f"- {ng}" for ng in prd["non_goals"]))
            st.markdown("**Requirements (with Source Feedback IDs):**")
            for req in prd["requirements"]:
                st.markdown(f"- **{req['req_id']} ({req['priority']}):** {req['description']} — *Evidence IDs: {req['supporting_feedback_ids']}*")
            st.markdown("**User Stories & Acceptance Criteria:**")
            for story in prd.get("user_stories", []):
                st.markdown(f"- **{story['title']}**: {story['user_story']}")
                for ac in story.get("acceptance_criteria", []):
                    st.markdown(f"  - {ac}")
            st.caption(f"Quality Notes: {'; '.join(prd.get('quality_notes', []))}")

    st.divider()
    roadmap = api_get("/roadmap", workspace_id=workspace_id) or []
    render_roadmap_chart(roadmap)
    exec_sum = api_get("/executive-summary", workspace_id=workspace_id)
    if exec_sum and exec_sum.get("markdown"):
        st.markdown(exec_sum["markdown"])


def render_chat_tab(api_post, workspace_id: str) -> None:
    st.subheader("4. Conversational Product Intelligence Assistant")
    st.caption("Ask questions across customer feedback & analytics. Answers combine exact database counts with RAG citations.")
    if "chat_history" not in st.session_state:
        st.session_state.chat_history = []

    question = st.text_input("Ask a question (e.g., 'What are the biggest login issues?' or 'Should we prioritize dark mode?')")
    if st.button("Ask Copilot") and question.strip():
        res = api_post("/chat", json_body={"question": question.strip(), "top_k": 6}, workspace_id=workspace_id)
        if res:
            st.session_state.chat_history.insert(0, {"q": question.strip(), "res": res})

    for entry in st.session_state.chat_history:
        st.markdown(f"**PM:** {entry['q']}")
        st.markdown(entry["res"]["answer"])
        if entry["res"].get("citations"):
            with st.expander("View Verified Source Citations"):
                for c in entry["res"]["citations"]:
                    st.markdown(f"- `{c['feedback_id']}` (score={c['relevance_score']}, source={c['source']}): \"{c['quote']}\"")
        st.divider()

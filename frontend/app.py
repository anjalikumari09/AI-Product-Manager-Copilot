"""Streamlit frontend entrypoint for AI Product Manager Copilot."""

from __future__ import annotations

import os
import httpx
import streamlit as st

from frontend.dashboard import (
    render_chat_tab,
    render_insights_tab,
    render_prd_roadmap_tab,
    render_prioritization_tab,
)

API_BASE = os.getenv("COPILOT_API_URL", "http://127.0.0.1:8000")

st.set_page_config(page_title="AI Product Manager Copilot", layout="wide")


def _headers() -> dict:
    token = st.session_state.get("token")
    return {"Authorization": f"Bearer {token}"} if token else {}


def api_get(path: str, workspace_id: str | None = None):
    params = {"workspace_id": workspace_id} if workspace_id else {}
    try:
        r = httpx.get(f"{API_BASE}{path}", headers=_headers(), params=params, timeout=30.0)
        if r.status_code >= 400:
            st.error(r.json().get("detail", r.text))
            return None
        return r.json()
    except Exception as exc:
        st.error(f"Backend connection error: {exc}")
        return None


def api_post(path: str, json_body: dict | None = None, files=None, workspace_id: str | None = None):
    params = {"workspace_id": workspace_id} if workspace_id else {}
    try:
        r = httpx.post(
            f"{API_BASE}{path}",
            headers=_headers(),
            params=params,
            json=json_body,
            files=files,
            timeout=60.0,
        )
        if r.status_code >= 400:
            st.error(r.json().get("detail", r.text))
            return None
        return r.json()
    except Exception as exc:
        st.error(f"Backend connection error: {exc}")
        return None


def api_patch(path: str, json_body: dict, workspace_id: str):
    try:
        r = httpx.patch(
            f"{API_BASE}{path}",
            headers=_headers(),
            params={"workspace_id": workspace_id},
            json=json_body,
            timeout=30.0,
        )
        if r.status_code >= 400:
            st.error(r.json().get("detail", r.text))
            return None
        return r.json()
    except Exception as exc:
        st.error(f"Backend connection error: {exc}")
        return None


def main() -> None:
    st.title("AI Product Manager Copilot")
    st.caption("Evidence-grounded customer discovery, configurable prioritization, PRDs & roadmaps.")

    if "token" not in st.session_state:
        tab_login, tab_reg = st.tabs(["Sign In", "Register"])
        with tab_login:
            email = st.text_input("Email", key="login_email")
            pw = st.text_input("Password", type="password", key="login_pw")
            if st.button("Sign In", type="primary"):
                res = api_post("/auth/login", json_body={"email": email, "password": pw})
                if res:
                    st.session_state["token"] = res["access_token"]
                    st.session_state["user"] = res["user"]
                    st.rerun()
        with tab_reg:
            name = st.text_input("Full Name", key="reg_name")
            email = st.text_input("Email", key="reg_email")
            pw = st.text_input("Password (min 6 chars)", type="password", key="reg_pw")
            if st.button("Create Account"):
                res = api_post("/auth/register", json_body={"name": name, "email": email, "password": pw})
                if res:
                    st.session_state["token"] = res["access_token"]
                    st.session_state["user"] = res["user"]
                    st.rerun()
        return

    with st.sidebar:
        user = st.session_state["user"]
        st.write(f"Signed in as **{user['name']}**")
        if st.button("Sign Out"):
            st.session_state.clear()
            st.rerun()

        st.divider()
        workspaces = api_get("/workspaces") or []
        ws_names = {w["workspace_name"]: w["workspace_id"] for w in workspaces}
        selected_ws_name = st.selectbox("Active Workspace", list(ws_names.keys())) if ws_names else None
        workspace_id = ws_names[selected_ws_name] if selected_ws_name else None

        with st.expander("Create New Workspace"):
            new_ws = st.text_input("Workspace Name")
            new_desc = st.text_input("Description")
            if st.button("Create Workspace") and new_ws.strip():
                created = api_post("/workspaces", json_body={"workspace_name": new_ws.strip(), "description": new_desc})
                if created:
                    st.rerun()

    if not workspace_id:
        st.warning("Create a workspace in the sidebar to begin.")
        return

    t1, t2, t3, t4 = st.tabs([
        "Insights & Themes",
        "Prioritization & Review",
        "PRDs & Roadmap",
        "AI Copilot Chat",
    ])
    with t1:
        render_insights_tab(api_get, api_post, workspace_id)
    with t2:
        render_prioritization_tab(api_get, api_post, api_patch, workspace_id)
    with t3:
        render_prd_roadmap_tab(api_get, api_post, workspace_id)
    with t4:
        render_chat_tab(api_post, workspace_id)


if __name__ == "__main__":
    main()

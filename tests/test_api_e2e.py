"""End-to-end FastAPI integration tests covering auth, workspace isolation, and full copilot workflow."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.main import app
from database.connection import Base, engine

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


def test_full_copilot_e2e_and_workspace_isolation():
    with TestClient(app) as client:
        # 1. Register two distinct users (PM A and PM B)
        reg_a = client.post(
            "/auth/register",
            json={"name": "Alice PM", "email": "alice@example.com", "password": "secret123"},
        )
        assert reg_a.status_code == 201
        token_a = reg_a.json()["access_token"]
        headers_a = {"Authorization": f"Bearer {token_a}"}

        reg_b = client.post(
            "/auth/register",
            json={"name": "Bob PM", "email": "bob@example.com", "password": "secret456"},
        )
        assert reg_b.status_code == 201
        token_b = reg_b.json()["access_token"]
        headers_b = {"Authorization": f"Bearer {token_b}"}

        # 2. Fetch PM A's default workspace
        ws_a = client.get("/workspaces", headers=headers_a).json()[0]["workspace_id"]

        # 3. Workspace isolation check: PM B must get 403 accessing PM A's workspace
        forbidden = client.get(f"/feedback?workspace_id={ws_a}", headers=headers_b)
        assert forbidden.status_code == 403

        # 4. Upload feedback CSV & analytics CSV into PM A's workspace
        fb_bytes = (DATA_DIR / "sample_feedback_labeled.csv").read_bytes()
        an_bytes = (DATA_DIR / "sample_analytics.csv").read_bytes()

        up_fb = client.post(
            f"/upload?workspace_id={ws_a}",
            headers=headers_a,
            files={"file": ("sample_feedback_labeled.csv", fb_bytes, "text/csv")},
        )
        assert up_fb.status_code == 200
        assert up_fb.json()["saved_count"] > 45
        assert up_fb.json()["indexed_chunks"] > 45

        up_an = client.post(
            f"/analytics/upload?workspace_id={ws_a}",
            headers=headers_a,
            files={"file": ("sample_analytics.csv", an_bytes, "text/csv")},
        )
        assert up_an.status_code == 200
        assert up_an.json()["saved_count"] == 8

        # 5. Run orchestrated analysis workflow
        analyze = client.post(f"/analyze?workspace_id={ws_a}", headers=headers_a)
        assert analyze.status_code == 200
        assert analyze.json()["themes_count"] >= 6
        assert analyze.json()["features_count"] >= 5

        # 6. Inspect priorities, recalculate with custom weights, and perform PM override
        prios = client.get(f"/priorities?workspace_id={ws_a}", headers=headers_a).json()
        assert len(prios) >= 5
        top_feature_id = prios[0]["feature_id"]
        dark_feat = next(p for p in prios if "Dark Mode" in p["feature_name"])

        recalc = client.post(
            f"/prioritize?workspace_id={ws_a}",
            headers=headers_a,
            json={"impact_weight": 0.6, "business_value_weight": 0.3, "reach_weight": 0.1, "effort_weight": 1.0},
        )
        assert recalc.status_code == 200

        # Reject Dark Mode (vocal single-customer skew) and verify PRD generation is blocked
        reject_resp = client.patch(
            f"/priorities/{dark_feat['feature_id']}?workspace_id={ws_a}",
            headers=headers_a,
            json={"status": "rejected", "pm_override_reason": "Single vocal customer, 4% analytics adoption"},
        )
        assert reject_resp.status_code == 200
        blocked_prd = client.post(
            f"/generate-prd?workspace_id={ws_a}",
            headers=headers_a,
            json={"feature_id": dark_feat["feature_id"], "approve_prd": False},
        )
        assert blocked_prd.status_code == 400

        # Approve top feature and generate grounded PRD
        approve_resp = client.patch(
            f"/priorities/{top_feature_id}?workspace_id={ws_a}",
            headers=headers_a,
            json={"status": "approved", "customer_impact": 9.5, "pm_override_reason": "Confirmed critical blocker"},
        )
        assert approve_resp.status_code == 200

        prd_resp = client.post(
            f"/generate-prd?workspace_id={ws_a}",
            headers=headers_a,
            json={"feature_id": top_feature_id, "approve_prd": True},
        )
        assert prd_resp.status_code == 200
        prd = prd_resp.json()
        assert prd["quality_score"] >= 90.0
        assert len(prd["evidence_feedback_ids"]) >= 1
        assert len(prd["user_stories"]) >= 1

        # 7. Roadmap & Executive Summary & Conversational RAG Chat
        roadmap = client.get(f"/roadmap?workspace_id={ws_a}", headers=headers_a).json()
        assert all(item["feature_id"] != dark_feat["feature_id"] for item in roadmap)

        exec_sum = client.get(f"/executive-summary?workspace_id={ws_a}", headers=headers_a).json()
        assert "Executive Summary" in exec_sum["markdown"]

        chat = client.post(
            f"/chat?workspace_id={ws_a}",
            headers=headers_a,
            json={"question": "What login and SSO issues are users reporting?", "top_k": 5},
        )
        assert chat.status_code == 200
        chat_data = chat.json()
        assert len(chat_data["citations"]) >= 1
        assert chat_data["structured_stats_used"]["total_valid_feedback"] > 45

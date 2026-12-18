"""PRD generation, User Stories, Roadmap, Executive Summary, and Conversational RAG routes."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from agents.chat_agent import answer_pm_question
from agents.prd_agent import generate_prd
from agents.roadmap_agent import generate_executive_summary
from backend.auth import get_current_user
from backend.workspace import require_workspace_access
from database import crud
from database.connection import get_db
from database.models import (
    FeatureRequestRecord,
    PRDRecord,
    RoadmapItemRecord,
    User,
    UserStoryRecord,
    Workspace,
)
from schemas.prd_schema import ChatQueryIn, RoadmapUpdateIn

router = APIRouter(tags=["Documents, Roadmap & Assistant"])


class GeneratePRDIn(BaseModel):
    feature_id: str
    approve_prd: bool = False


@router.post("/generate-prd")
def create_prd_endpoint(
    payload: GeneratePRDIn,
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    feat = db.scalar(
        select(FeatureRequestRecord).where(
            FeatureRequestRecord.workspace_id == workspace_id,
            FeatureRequestRecord.feature_id == payload.feature_id,
        )
    )
    if not feat:
        raise HTTPException(status_code=404, detail="Feature request not found in this workspace.")

    prio = crud.get_priority_by_feature(db, workspace_id, payload.feature_id)
    if prio and prio.status == "rejected":
        raise HTTPException(
            status_code=400,
            detail="Cannot generate PRD for a feature rejected by the PM. Update status first.",
        )

    evidence_orm = crud.get_feedback_by_ids(db, workspace_id, list(feat.supporting_feedback_ids or []))
    evidence_dicts = [
        {
            "feedback_id": r.feedback_id,
            "customer_id": r.customer_id,
            "source": r.source,
            "cleaned_text": r.cleaned_text,
        }
        for r in evidence_orm
    ]

    prd = generate_prd(
        workspace_id=workspace_id,
        feature={
            "feature_id": feat.feature_id,
            "feature_name": feat.feature_name,
            "description": feat.description,
            "request_count": feat.request_count,
            "unique_customer_count": feat.unique_customer_count,
        },
        priority={"reasoning": prio.reasoning, "priority_score": prio.priority_score} if prio else None,
        evidence_records=evidence_dicts,
        approved_by_pm=payload.approve_prd,
    )

    db.add(
        PRDRecord(
            prd_id=prd["prd_id"],
            workspace_id=workspace_id,
            feature_id=feat.feature_id,
            feature_name=prd["feature_name"],
            problem_statement=prd["problem_statement"],
            target_users=prd["target_users"],
            goals=prd["goals"],
            non_goals=prd["non_goals"],
            requirements=prd["requirements"],
            success_metrics=prd["success_metrics"],
            risks_and_open_questions=prd["risks_and_open_questions"],
            evidence_feedback_ids=prd["evidence_feedback_ids"],
            quality_score=prd["quality_score"],
            quality_notes=prd["quality_notes"],
            approved_by_pm=prd["approved_by_pm"],
            created_at=prd["created_at"],
        )
    )
    for st in prd["user_stories"]:
        db.add(
            UserStoryRecord(
                story_id=st["story_id"],
                workspace_id=workspace_id,
                prd_id=prd["prd_id"],
                feature_id=feat.feature_id,
                title=st["title"],
                user_story=st["user_story"],
                acceptance_criteria=st["acceptance_criteria"],
                supporting_feedback_ids=st["supporting_feedback_ids"],
            )
        )

    crud.log_action(
        db,
        workspace_id,
        "prd_generated",
        actor_user_id=current_user.user_id,
        details={"prd_id": prd["prd_id"], "feature_id": feat.feature_id, "quality_score": prd["quality_score"]},
    )
    db.commit()
    return prd


@router.get("/prds")
def list_prds(
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    prds = crud.get_prds(db, workspace_id)
    out = []
    for p in prds:
        stories = crud.get_user_stories_for_prd(db, workspace_id, p.prd_id)
        out.append(
            {
                "prd_id": p.prd_id,
                "workspace_id": p.workspace_id,
                "feature_id": p.feature_id,
                "feature_name": p.feature_name,
                "problem_statement": p.problem_statement,
                "target_users": p.target_users,
                "goals": p.goals,
                "non_goals": p.non_goals,
                "requirements": p.requirements,
                "success_metrics": p.success_metrics,
                "risks_and_open_questions": p.risks_and_open_questions,
                "evidence_feedback_ids": p.evidence_feedback_ids,
                "quality_score": p.quality_score,
                "quality_notes": p.quality_notes,
                "approved_by_pm": p.approved_by_pm,
                "created_at": p.created_at,
                "user_stories": [
                    {
                        "story_id": s.story_id,
                        "feature_id": s.feature_id,
                        "title": s.title,
                        "user_story": s.user_story,
                        "acceptance_criteria": s.acceptance_criteria,
                        "supporting_feedback_ids": s.supporting_feedback_ids,
                    }
                    for s in stories
                ],
            }
        )
    return out


@router.get("/roadmap")
def get_roadmap(
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    rows = crud.get_roadmap_items(db, workspace_id)
    return [
        {
            "roadmap_item_id": r.roadmap_item_id,
            "workspace_id": r.workspace_id,
            "feature_id": r.feature_id,
            "feature_name": r.feature_name,
            "horizon": r.horizon,
            "quarter_or_sprint": r.quarter_or_sprint,
            "priority_score": r.priority_score,
            "estimated_effort": r.estimated_effort,
            "rationale": r.rationale,
            "dependencies": r.dependencies,
            "status": r.status,
        }
        for r in rows
    ]


@router.patch("/roadmap/{roadmap_item_id}")
def update_roadmap_item(
    roadmap_item_id: str,
    payload: RoadmapUpdateIn,
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.scalar(
        select(RoadmapItemRecord).where(
            RoadmapItemRecord.workspace_id == workspace_id,
            RoadmapItemRecord.roadmap_item_id == roadmap_item_id,
        )
    )
    if not item:
        raise HTTPException(status_code=404, detail="Roadmap item not found.")
    if payload.horizon is not None:
        item.horizon = payload.horizon
    if payload.quarter_or_sprint is not None:
        item.quarter_or_sprint = payload.quarter_or_sprint
    if payload.status is not None:
        item.status = payload.status
    crud.log_action(db, workspace_id, "roadmap_updated", actor_user_id=current_user.user_id)
    db.commit()
    return {"roadmap_item_id": item.roadmap_item_id, "horizon": item.horizon, "status": item.status}


@router.post("/chat")
def chat_with_copilot(
    payload: ChatQueryIn,
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    fb_orm = crud.get_feedback(db, workspace_id, valid_only=True)
    fb_dicts = [
        {
            "feedback_id": r.feedback_id,
            "customer_id": r.customer_id,
            "source": r.source,
            "cleaned_text": r.cleaned_text,
            "sentiment": r.sentiment,
            "is_valid": r.is_valid,
        }
        for r in fb_orm
    ]
    themes = [
        {
            "theme_name": t.theme_name,
            "mention_count": t.mention_count,
            "unique_customer_count": t.unique_customer_count,
            "vocal_customer_warning": t.vocal_customer_warning,
        }
        for t in crud.get_themes(db, workspace_id)
    ]
    priorities = [
        {
            "feature_name": p.feature_name,
            "priority_score": p.priority_score,
            "status": p.status,
        }
        for p in crud.get_priorities(db, workspace_id)
    ]
    return answer_pm_question(
        workspace_id=workspace_id,
        question=payload.question,
        feedback_records=fb_dicts,
        themes=themes,
        priorities=priorities,
        top_k=payload.top_k,
    )


@router.get("/executive-summary")
def get_executive_summary(
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    ws = db.scalar(select(Workspace).where(Workspace.workspace_id == workspace_id))
    ws_name = ws.workspace_name if ws else workspace_id
    fb_count = len(crud.get_feedback(db, workspace_id, valid_only=True))
    themes = [
        {
            "theme_name": t.theme_name,
            "mention_count": t.mention_count,
            "unique_customer_count": t.unique_customer_count,
            "vocal_customer_warning": t.vocal_customer_warning,
            "dominant_sentiment": t.dominant_sentiment,
        }
        for t in crud.get_themes(db, workspace_id)
    ]
    priorities = [
        {
            "feature_name": p.feature_name,
            "priority_score": p.priority_score,
            "customer_impact": p.customer_impact,
            "business_value": p.business_value,
            "implementation_effort": p.implementation_effort,
            "status": p.status,
        }
        for p in crud.get_priorities(db, workspace_id)
    ]
    return {"markdown": generate_executive_summary(ws_name, fb_count, themes, priorities)}

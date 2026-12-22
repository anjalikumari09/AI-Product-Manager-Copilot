"""Feature request aggregation and PM-configurable prioritization routes."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from agents.prioritization_agent import calculate_priority, compute_score
from agents.roadmap_agent import build_roadmap
from backend.auth import get_current_user
from backend.workspace import require_workspace_access
from database import crud
from database.connection import get_db
from database.models import PriorityRecord, RoadmapItemRecord, User
from schemas.priority_schema import PriorityOverrideIn, ScoringWeights

router = APIRouter(tags=["Features & Prioritization"])


@router.get("/features")
def list_features(
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    rows = crud.get_feature_requests(db, workspace_id)
    return [
        {
            "feature_id": f.feature_id,
            "workspace_id": f.workspace_id,
            "theme_id": f.theme_id,
            "feature_name": f.feature_name,
            "description": f.description,
            "request_count": f.request_count,
            "unique_customer_count": f.unique_customer_count,
            "vocal_customer_warning": f.vocal_customer_warning,
            "supporting_feedback_ids": f.supporting_feedback_ids,
            "sample_requests": f.sample_requests,
            "analytics_conflict_note": f.analytics_conflict_note,
        }
        for f in rows
    ]


@router.get("/priorities")
def list_priorities(
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    rows = crud.get_priorities(db, workspace_id)
    return [
        {
            "priority_id": p.priority_id,
            "workspace_id": p.workspace_id,
            "feature_id": p.feature_id,
            "feature_name": p.feature_name,
            "customer_impact": p.customer_impact,
            "business_value": p.business_value,
            "implementation_effort": p.implementation_effort,
            "unique_customer_count": p.unique_customer_count,
            "mention_count": p.mention_count,
            "priority_score": p.priority_score,
            "reasoning": p.reasoning,
            "analytics_alignment": p.analytics_alignment,
            "status": p.status,
            "pm_override_reason": p.pm_override_reason,
            "supporting_feedback_ids": p.supporting_feedback_ids,
        }
        for p in rows
    ]


@router.post("/prioritize")
def recalculate_priorities(
    weights: ScoringWeights,
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    features_orm = crud.get_feature_requests(db, workspace_id)
    if not features_orm:
        raise HTTPException(status_code=400, detail="Run /analyze first to extract features.")

    feedback_orm = crud.get_feedback(db, workspace_id, valid_only=True)
    fb_by_id = {
        r.feedback_id: {
            "feedback_id": r.feedback_id,
            "sentiment": r.sentiment,
            "severity": r.severity,
            "cleaned_text": r.cleaned_text,
        }
        for r in feedback_orm
    }
    metrics = [
        {
            "feature_area": m.feature_area,
            "adoption_rate": m.adoption_rate,
            "funnel_dropoff_rate": m.funnel_dropoff_rate,
            "retention_impact": m.retention_impact,
            "ticket_volume": m.ticket_volume,
        }
        for m in crud.get_product_metrics(db, workspace_id)
    ]
    features = [
        {
            "feature_id": f.feature_id,
            "feature_name": f.feature_name,
            "description": f.description,
            "request_count": f.request_count,
            "unique_customer_count": f.unique_customer_count,
            "vocal_customer_warning": f.vocal_customer_warning,
            "supporting_feedback_ids": f.supporting_feedback_ids,
        }
        for f in features_orm
    ]

    recomputed = calculate_priority(workspace_id, features, fb_by_id, metrics=metrics, weights=weights)
    existing_by_feat = {p.feature_id: p for p in crud.get_priorities(db, workspace_id)}

    for p in recomputed:
        row = existing_by_feat.get(p["feature_id"])
        if row:
            # Preserve PM manual overrides if already edited
            if not row.pm_override_reason:
                row.customer_impact = p["customer_impact"]
                row.business_value = p["business_value"]
                row.implementation_effort = p["implementation_effort"]
            max_u = max((x["unique_customer_count"] for x in recomputed), default=1)
            row.priority_score = compute_score(
                row.customer_impact,
                row.business_value,
                row.unique_customer_count,
                max_u,
                row.implementation_effort,
                weights,
            )
            row.reasoning = p["reasoning"]
            row.updated_at = datetime.now(timezone.utc)
        else:
            db.add(PriorityRecord(**{k: v for k, v in p.items() if k != "pm_override_reason"}))

    crud.log_action(db, workspace_id, "priorities_recalculated", actor_user_id=current_user.user_id, details=weights.model_dump())
    db.commit()
    return list_priorities(workspace_id=workspace_id, db=db)


@router.patch("/priorities/{feature_id}")
def override_priority(
    feature_id: str,
    override: PriorityOverrideIn,
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = crud.get_priority_by_feature(db, workspace_id, feature_id)
    if not row:
        raise HTTPException(status_code=404, detail="Feature priority not found in workspace.")

    if override.customer_impact is not None:
        row.customer_impact = override.customer_impact
    if override.business_value is not None:
        row.business_value = override.business_value
    if override.implementation_effort is not None:
        row.implementation_effort = override.implementation_effort
    if override.status is not None:
        row.status = override.status
    row.pm_override_reason = override.pm_override_reason

    all_priorities = crud.get_priorities(db, workspace_id)
    max_u = max((p.unique_customer_count for p in all_priorities), default=1)
    row.priority_score = compute_score(
        row.customer_impact,
        row.business_value,
        row.unique_customer_count,
        max_u,
        row.implementation_effort,
        ScoringWeights(),
    )
    row.updated_at = datetime.now(timezone.utc)

    # Refresh roadmap when PM approves/rejects/overrides priorities
    db.query(RoadmapItemRecord).filter(RoadmapItemRecord.workspace_id == workspace_id).delete()
    prio_dicts = [
        {
            "feature_id": p.feature_id,
            "feature_name": p.feature_name,
            "priority_score": p.priority_score,
            "implementation_effort": p.implementation_effort,
            "reasoning": p.reasoning,
            "status": p.status,
        }
        for p in crud.get_priorities(db, workspace_id)
    ]
    for rm in build_roadmap(workspace_id, prio_dicts):
        db.add(RoadmapItemRecord(**rm))

    crud.log_action(
        db,
        workspace_id,
        "priority_pm_override",
        actor_user_id=current_user.user_id,
        details={"feature_id": feature_id, "reason": override.pm_override_reason, "status": row.status},
    )
    db.commit()
    return {
        "feature_id": row.feature_id,
        "priority_score": row.priority_score,
        "status": row.status,
        "pm_override_reason": row.pm_override_reason,
    }

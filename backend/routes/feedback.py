"""Feedback ingestion, analytics upload, analysis execution, and theme routes."""

from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from backend.auth import get_current_user
from backend.workspace import require_workspace_access
from database import crud
from database.connection import get_db
from database.models import (
    FeatureRequestRecord,
    PriorityRecord,
    RoadmapItemRecord,
    ThemeRecord,
    User,
)
from ingestion.pipeline import upload_analytics_csv, upload_file
from orchestration.graph import run_analysis_workflow
from preprocessing.validation import preprocess_batch
from rag.retrieval import create_embeddings
from schemas.feedback_schema import AnalyticsMetricIn, FeedbackIn
from schemas.priority_schema import ScoringWeights

router = APIRouter(tags=["Feedback & Analysis"])


def _feedback_to_dict(r) -> dict:
    return {
        "feedback_id": r.feedback_id,
        "workspace_id": r.workspace_id,
        "customer_id": r.customer_id,
        "raw_text": r.raw_text,
        "cleaned_text": r.cleaned_text,
        "source": r.source,
        "record_type": r.record_type,
        "rating": r.rating,
        "severity": r.severity,
        "language": r.language,
        "sentiment": r.sentiment,
        "sentiment_score": r.sentiment_score,
        "is_sarcasm_suspected": r.is_sarcasm_suspected,
        "is_valid": r.is_valid,
        "rejection_reason": r.rejection_reason,
        "pii_redactions": r.pii_redactions,
        "created_at": r.created_at,
    }


@router.post("/upload")
async def upload_feedback_file(
    file: UploadFile = File(...),
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content = await file.read()
    try:
        processed, stats = upload_file(file.filename or "upload.csv", content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse uploaded file: {exc}") from exc

    saved, skipped_db_dups = crud.save_feedback_records(db, workspace_id, processed)
    stats["duplicates_removed"] += skipped_db_dups

    valid_dicts = [_feedback_to_dict(r) for r in saved if r.is_valid]
    indexed_chunks = create_embeddings(workspace_id, valid_dicts)

    crud.log_action(
        db,
        workspace_id,
        "feedback_uploaded",
        actor_user_id=current_user.user_id,
        details={"filename": file.filename, "saved": len(saved), **stats},
    )
    db.commit()
    return {
        "saved_count": len(saved),
        "indexed_chunks": indexed_chunks,
        "preprocessing_stats": stats,
    }


@router.post("/feedback/manual")
def add_manual_feedback(
    payload: FeedbackIn,
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    processed, stats = preprocess_batch([payload.model_dump()])
    saved, skipped_db_dups = crud.save_feedback_records(db, workspace_id, processed)
    stats["duplicates_removed"] += skipped_db_dups
    valid_dicts = [_feedback_to_dict(r) for r in saved if r.is_valid]
    create_embeddings(workspace_id, valid_dicts)
    crud.log_action(db, workspace_id, "manual_feedback_added", actor_user_id=current_user.user_id)
    db.commit()
    return {"saved_count": len(saved), "records": valid_dicts, "stats": stats}


@router.get("/feedback")
def list_feedback(
    valid_only: bool = True,
    sentiment: Optional[str] = None,
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    rows = crud.get_feedback(db, workspace_id, valid_only=valid_only, sentiment=sentiment)
    return [_feedback_to_dict(r) for r in rows]


@router.post("/analytics/upload")
async def upload_analytics_file(
    file: UploadFile = File(...),
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content = await file.read()
    try:
        metrics = upload_analytics_csv(content)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse analytics CSV: {exc}") from exc
    saved = crud.save_product_metrics(db, workspace_id, metrics)
    crud.log_action(db, workspace_id, "analytics_uploaded", actor_user_id=current_user.user_id, details={"count": len(saved)})
    db.commit()
    return {"saved_count": len(saved)}


@router.post("/analytics")
def add_analytics_metric(
    payload: AnalyticsMetricIn,
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    saved = crud.save_product_metrics(db, workspace_id, [payload.model_dump()])
    crud.log_action(db, workspace_id, "analytics_metric_added", actor_user_id=current_user.user_id)
    db.commit()
    return {"metric_id": saved[0].metric_id}


@router.get("/analytics")
def list_analytics(
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    rows = crud.get_product_metrics(db, workspace_id)
    return [
        {
            "metric_id": r.metric_id,
            "workspace_id": r.workspace_id,
            "feature_area": r.feature_area,
            "active_users": r.active_users,
            "adoption_rate": r.adoption_rate,
            "funnel_dropoff_rate": r.funnel_dropoff_rate,
            "retention_impact": r.retention_impact,
            "ticket_volume": r.ticket_volume,
            "period_label": r.period_label,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.post("/analyze")
def run_workspace_analysis(
    weights: Optional[ScoringWeights] = None,
    workspace_id: str = Depends(require_workspace_access),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    feedback_orm = crud.get_feedback(db, workspace_id, valid_only=True)
    if not feedback_orm:
        raise HTTPException(status_code=400, detail="No valid feedback records in workspace to analyze.")

    metrics_orm = crud.get_product_metrics(db, workspace_id)
    metrics_dicts = [
        {
            "metric_id": m.metric_id,
            "feature_area": m.feature_area,
            "active_users": m.active_users,
            "adoption_rate": m.adoption_rate,
            "funnel_dropoff_rate": m.funnel_dropoff_rate,
            "retention_impact": m.retention_impact,
            "ticket_volume": m.ticket_volume,
        }
        for m in metrics_orm
    ]

    feedback_dicts = [_feedback_to_dict(r) for r in feedback_orm]
    result = run_analysis_workflow(
        {
            "workspace_id": workspace_id,
            "feedback_records": feedback_dicts,
            "analytics_metrics": metrics_dicts,
            "weights": weights.model_dump() if weights else None,
        }
    )

    # Persist sentiment back onto feedback records
    analyzed_by_id = {r["feedback_id"]: r for r in result.get("feedback_records", [])}
    for orm_rec in feedback_orm:
        upd = analyzed_by_id.get(orm_rec.feedback_id)
        if upd:
            orm_rec.sentiment = upd.get("sentiment")
            orm_rec.sentiment_score = upd.get("sentiment_score")

    # Replace derived analysis artifacts inside workspace
    crud.clear_analysis_artifacts(db, workspace_id)

    for t in result.get("themes", []):
        db.add(
            ThemeRecord(
                theme_id=t["theme_id"],
                workspace_id=workspace_id,
                theme_name=t["theme_name"],
                summary=t["summary"],
                mention_count=t["mention_count"],
                unique_customer_count=t["unique_customer_count"],
                vocal_customer_warning=t["vocal_customer_warning"],
                dominant_sentiment=t["dominant_sentiment"],
                avg_sentiment_score=t["avg_sentiment_score"],
                supporting_feedback_ids=t["supporting_feedback_ids"],
                evidence_quotes=t["evidence_quotes"],
                analytics_signal=t.get("analytics_signal"),
            )
        )

    for f in result.get("feature_requests", []):
        db.add(
            FeatureRequestRecord(
                feature_id=f["feature_id"],
                workspace_id=workspace_id,
                theme_id=f.get("theme_id"),
                feature_name=f["feature_name"],
                description=f["description"],
                request_count=f["request_count"],
                unique_customer_count=f["unique_customer_count"],
                vocal_customer_warning=f["vocal_customer_warning"],
                supporting_feedback_ids=f["supporting_feedback_ids"],
                sample_requests=f["sample_requests"],
                analytics_conflict_note=f.get("analytics_conflict_note"),
            )
        )

    for p in result.get("priorities", []):
        db.add(
            PriorityRecord(
                priority_id=p["priority_id"],
                workspace_id=workspace_id,
                feature_id=p["feature_id"],
                feature_name=p["feature_name"],
                customer_impact=p["customer_impact"],
                business_value=p["business_value"],
                implementation_effort=p["implementation_effort"],
                unique_customer_count=p["unique_customer_count"],
                mention_count=p["mention_count"],
                priority_score=p["priority_score"],
                reasoning=p["reasoning"],
                analytics_alignment=p["analytics_alignment"],
                status=p["status"],
                supporting_feedback_ids=p["supporting_feedback_ids"],
            )
        )

    for rm in result.get("roadmap_items", []):
        db.add(
            RoadmapItemRecord(
                roadmap_item_id=rm["roadmap_item_id"],
                workspace_id=workspace_id,
                feature_id=rm["feature_id"],
                feature_name=rm["feature_name"],
                horizon=rm["horizon"],
                quarter_or_sprint=rm["quarter_or_sprint"],
                priority_score=rm["priority_score"],
                estimated_effort=rm["estimated_effort"],
                rationale=rm["rationale"],
                dependencies=rm["dependencies"],
                status=rm["status"],
            )
        )

    # Refresh embeddings with sentiment metadata
    create_embeddings(workspace_id, result.get("feedback_records", []))
    crud.log_action(
        db,
        workspace_id,
        "analysis_completed",
        actor_user_id=current_user.user_id,
        details={
            "themes": len(result.get("themes", [])),
            "features": len(result.get("feature_requests", [])),
            "priorities": len(result.get("priorities", [])),
        },
    )
    db.commit()

    return {
        "analyzed_feedback": len(feedback_orm),
        "themes_count": len(result.get("themes", [])),
        "features_count": len(result.get("feature_requests", [])),
        "priorities_count": len(result.get("priorities", [])),
        "roadmap_count": len(result.get("roadmap_items", [])),
    }


@router.get("/themes")
def list_themes(
    workspace_id: str = Depends(require_workspace_access),
    db: Session = Depends(get_db),
):
    rows = crud.get_themes(db, workspace_id)
    return [
        {
            "theme_id": t.theme_id,
            "workspace_id": t.workspace_id,
            "theme_name": t.theme_name,
            "summary": t.summary,
            "mention_count": t.mention_count,
            "unique_customer_count": t.unique_customer_count,
            "vocal_customer_warning": t.vocal_customer_warning,
            "dominant_sentiment": t.dominant_sentiment,
            "avg_sentiment_score": t.avg_sentiment_score,
            "supporting_feedback_ids": t.supporting_feedback_ids,
            "evidence_quotes": t.evidence_quotes,
            "analytics_signal": t.analytics_signal,
        }
        for t in rows
    ]

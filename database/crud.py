"""Workspace-scoped CRUD operations ensuring strict multi-tenant data isolation."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Iterable, Optional

from sqlalchemy import select, delete
from sqlalchemy.orm import Session

from database.models import (
    AuditLog,
    FeatureRequestRecord,
    FeedbackRecord,
    PRDRecord,
    PriorityRecord,
    ProductMetric,
    RoadmapItemRecord,
    ThemeRecord,
    User,
    UserStoryRecord,
    Workspace,
    WorkspaceMember,
)


def log_action(
    db: Session,
    workspace_id: str,
    action: str,
    actor_user_id: Optional[str] = None,
    details: Optional[dict] = None,
) -> None:
    """Record an audit log entry for pipeline or PM actions."""
    db.add(
        AuditLog(
            workspace_id=workspace_id,
            actor_user_id=actor_user_id,
            action=action,
            details=details or {},
        )
    )


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.scalar(select(User).where(User.email == email.lower().strip()))


def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
    return db.scalar(select(User).where(User.user_id == user_id))


def create_user(db: Session, name: str, email: str, password_hash: str) -> User:
    user = User(name=name.strip(), email=email.lower().strip(), password_hash=password_hash)
    db.add(user)
    db.flush()
    return user


def create_workspace(
    db: Session,
    workspace_name: str,
    owner_user_id: str,
    description: str = "",
) -> Workspace:
    ws = Workspace(
        workspace_name=workspace_name.strip(),
        description=description.strip(),
        owner_user_id=owner_user_id,
    )
    db.add(ws)
    db.flush()
    db.add(WorkspaceMember(workspace_id=ws.workspace_id, user_id=owner_user_id, role="owner"))
    log_action(db, ws.workspace_id, "workspace_created", actor_user_id=owner_user_id)
    db.flush()
    return ws


def list_user_workspaces(db: Session, user_id: str) -> list[Workspace]:
    stmt = (
        select(Workspace)
        .join(WorkspaceMember, Workspace.workspace_id == WorkspaceMember.workspace_id)
        .where(WorkspaceMember.user_id == user_id)
        .order_by(Workspace.created_at.desc())
    )
    return list(db.scalars(stmt).all())


def user_has_workspace_access(db: Session, user_id: str, workspace_id: str) -> bool:
    member = db.scalar(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == user_id,
        )
    )
    return member is not None


def save_feedback_records(
    db: Session,
    workspace_id: str,
    records: Iterable[dict],
) -> tuple[list[FeedbackRecord], int]:
    """Persist feedback records, skipping same-customer exact duplicates within the workspace."""
    existing_keys = set(
        db.execute(
            select(FeedbackRecord.customer_id, FeedbackRecord.normalized_hash).where(
                FeedbackRecord.workspace_id == workspace_id
            )
        ).all()
    )
    saved: list[FeedbackRecord] = []
    skipped_duplicates = 0

    for item in records:
        customer_id = item.get("customer_id")
        norm_hash = item["normalized_hash"]
        # Only deduplicate when the SAME identified customer submits identical text;
        # identical text from different customers represents independent corroboration.
        if customer_id and (customer_id, norm_hash) in existing_keys:
            skipped_duplicates += 1
            continue
        if customer_id:
            existing_keys.add((customer_id, norm_hash))

        rec = FeedbackRecord(
            workspace_id=workspace_id,
            customer_id=customer_id,
            raw_text=item["raw_text"],
            cleaned_text=item["cleaned_text"],
            normalized_hash=norm_hash,
            source=item.get("source", "upload"),
            record_type=item.get("record_type", "feedback"),
            rating=item.get("rating"),
            severity=item.get("severity"),
            language=item.get("language", "en"),
            sentiment=item.get("sentiment"),
            sentiment_score=item.get("sentiment_score"),
            is_sarcasm_suspected=item.get("is_sarcasm_suspected", False),
            is_valid=item.get("is_valid", True),
            rejection_reason=item.get("rejection_reason"),
            pii_redactions=item.get("pii_redactions", 0),
            created_at=item.get("created_at") or datetime.now(timezone.utc),
        )
        db.add(rec)
        saved.append(rec)

    db.flush()
    return saved, skipped_duplicates


def get_feedback(
    db: Session,
    workspace_id: str,
    valid_only: bool = True,
    sentiment: Optional[str] = None,
) -> list[FeedbackRecord]:
    stmt = select(FeedbackRecord).where(FeedbackRecord.workspace_id == workspace_id)
    if valid_only:
        stmt = stmt.where(FeedbackRecord.is_valid.is_(True))
    if sentiment:
        stmt = stmt.where(FeedbackRecord.sentiment == sentiment)
    stmt = stmt.order_by(FeedbackRecord.created_at.desc())
    return list(db.scalars(stmt).all())


def get_feedback_by_ids(
    db: Session,
    workspace_id: str,
    feedback_ids: list[str],
) -> list[FeedbackRecord]:
    if not feedback_ids:
        return []
    stmt = select(FeedbackRecord).where(
        FeedbackRecord.workspace_id == workspace_id,
        FeedbackRecord.feedback_id.in_(feedback_ids),
    )
    return list(db.scalars(stmt).all())


def save_product_metrics(
    db: Session,
    workspace_id: str,
    metrics: Iterable[dict],
) -> list[ProductMetric]:
    saved: list[ProductMetric] = []
    for m in metrics:
        rec = ProductMetric(
            workspace_id=workspace_id,
            feature_area=m["feature_area"],
            active_users=int(m.get("active_users", 0)),
            adoption_rate=float(m.get("adoption_rate", 0.0)),
            funnel_dropoff_rate=float(m.get("funnel_dropoff_rate", 0.0)),
            retention_impact=float(m.get("retention_impact", 0.0)),
            ticket_volume=int(m.get("ticket_volume", 0)),
            period_label=m.get("period_label", "last_30_days"),
        )
        db.add(rec)
        saved.append(rec)
    db.flush()
    return saved


def get_product_metrics(db: Session, workspace_id: str) -> list[ProductMetric]:
    return list(
        db.scalars(
            select(ProductMetric).where(ProductMetric.workspace_id == workspace_id)
        ).all()
    )


def clear_analysis_artifacts(db: Session, workspace_id: str) -> None:
    """Clear derived analysis entities for a clean re-run inside a workspace."""
    db.execute(delete(RoadmapItemRecord).where(RoadmapItemRecord.workspace_id == workspace_id))
    db.execute(delete(UserStoryRecord).where(UserStoryRecord.workspace_id == workspace_id))
    db.execute(delete(PRDRecord).where(PRDRecord.workspace_id == workspace_id))
    db.execute(delete(PriorityRecord).where(PriorityRecord.workspace_id == workspace_id))
    db.execute(delete(FeatureRequestRecord).where(FeatureRequestRecord.workspace_id == workspace_id))
    db.execute(delete(ThemeRecord).where(ThemeRecord.workspace_id == workspace_id))
    db.flush()


def get_themes(db: Session, workspace_id: str) -> list[ThemeRecord]:
    return list(
        db.scalars(
            select(ThemeRecord)
            .where(ThemeRecord.workspace_id == workspace_id)
            .order_by(ThemeRecord.unique_customer_count.desc(), ThemeRecord.mention_count.desc())
        ).all()
    )


def get_feature_requests(db: Session, workspace_id: str) -> list[FeatureRequestRecord]:
    return list(
        db.scalars(
            select(FeatureRequestRecord)
            .where(FeatureRequestRecord.workspace_id == workspace_id)
            .order_by(
                FeatureRequestRecord.unique_customer_count.desc(),
                FeatureRequestRecord.request_count.desc(),
            )
        ).all()
    )


def get_priorities(db: Session, workspace_id: str) -> list[PriorityRecord]:
    return list(
        db.scalars(
            select(PriorityRecord)
            .where(PriorityRecord.workspace_id == workspace_id)
            .order_by(PriorityRecord.priority_score.desc())
        ).all()
    )


def get_priority_by_feature(
    db: Session, workspace_id: str, feature_id: str
) -> Optional[PriorityRecord]:
    return db.scalar(
        select(PriorityRecord).where(
            PriorityRecord.workspace_id == workspace_id,
            PriorityRecord.feature_id == feature_id,
        )
    )


def get_prds(db: Session, workspace_id: str) -> list[PRDRecord]:
    return list(
        db.scalars(
            select(PRDRecord)
            .where(PRDRecord.workspace_id == workspace_id)
            .order_by(PRDRecord.created_at.desc())
        ).all()
    )


def get_user_stories_for_prd(
    db: Session, workspace_id: str, prd_id: str
) -> list[UserStoryRecord]:
    return list(
        db.scalars(
            select(UserStoryRecord).where(
                UserStoryRecord.workspace_id == workspace_id,
                UserStoryRecord.prd_id == prd_id,
            )
        ).all()
    )


def get_roadmap_items(db: Session, workspace_id: str) -> list[RoadmapItemRecord]:
    return list(
        db.scalars(
            select(RoadmapItemRecord)
            .where(RoadmapItemRecord.workspace_id == workspace_id)
            .order_by(RoadmapItemRecord.priority_score.desc())
        ).all()
    )

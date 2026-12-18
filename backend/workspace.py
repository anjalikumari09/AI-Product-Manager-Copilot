"""Workspace access enforcement helpers."""

from typing import Optional
from fastapi import Depends, HTTPException, Header, Query, status
from sqlalchemy.orm import Session

from backend.auth import get_current_user
from database import crud
from database.connection import get_db
from database.models import User


def require_workspace_access(
    workspace_id: Optional[str] = Query(default=None),
    x_workspace_id: Optional[str] = Header(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> str:
    """Verify the authenticated user belongs to the requested workspace."""
    ws_id = workspace_id or x_workspace_id
    if not ws_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="workspace_id query parameter or X-Workspace-Id header is required.",
        )
    if not crud.user_has_workspace_access(db, current_user.user_id, ws_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this workspace.",
        )
    return ws_id

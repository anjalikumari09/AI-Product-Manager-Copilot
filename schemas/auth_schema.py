"""Authentication and workspace Pydantic schemas."""

from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=1, max_length=128)


class UserOut(BaseModel):
    user_id: str
    name: str
    email: str
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class WorkspaceCreate(BaseModel):
    workspace_name: str = Field(..., min_length=1, max_length=120)
    description: str = Field(default="", max_length=500)


class WorkspaceOut(BaseModel):
    workspace_id: str
    workspace_name: str
    description: str
    owner_user_id: str
    created_at: datetime

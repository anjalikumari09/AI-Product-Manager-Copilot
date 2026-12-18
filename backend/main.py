"""FastAPI application entrypoint with auth, workspace management, and copilot routers."""

from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy.orm import Session

from backend.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from backend.routes import documents, features, feedback
from database import crud
from database.connection import get_db, init_db
from database.models import User
from schemas.auth_schema import (
    TokenOut,
    UserCreate,
    UserLogin,
    UserOut,
    WorkspaceCreate,
    WorkspaceOut,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="AI Product Manager Copilot API",
    version="0.1.0",
    description="Evidence-grounded AI Product Manager Copilot with strict workspace isolation.",
    lifespan=lifespan,
)

app.include_router(feedback.router)
app.include_router(features.router)
app.include_router(documents.router)


@app.get("/")
def root():
    return {
        "app": "AI Product Manager Copilot API",
        "docs": "/docs",
        "health": "/health",
        "frontend_hint": "Run Streamlit UI on http://localhost:8501",
    }


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/auth/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if crud.get_user_by_email(db, payload.email):
        raise HTTPException(status_code=400, detail="Email is already registered.")
    user = crud.create_user(
        db,
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
    )
    # Create a default personal workspace for quick onboarding
    crud.create_workspace(
        db,
        workspace_name=f"{payload.name.split()[0]}'s Workspace",
        owner_user_id=user.user_id,
        description="Default product workspace",
    )
    db.commit()
    token = create_access_token(user.user_id, user.email)
    return TokenOut(
        access_token=token,
        user=UserOut(
            user_id=user.user_id,
            name=user.name,
            email=user.email,
            created_at=user.created_at,
        ),
    )


@app.post("/auth/login", response_model=TokenOut)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, payload.email)
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    token = create_access_token(user.user_id, user.email)
    return TokenOut(
        access_token=token,
        user=UserOut(
            user_id=user.user_id,
            name=user.name,
            email=user.email,
            created_at=user.created_at,
        ),
    )


@app.get("/workspaces", response_model=list[WorkspaceOut])
def list_workspaces(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = crud.list_user_workspaces(db, current_user.user_id)
    return [
        WorkspaceOut(
            workspace_id=w.workspace_id,
            workspace_name=w.workspace_name,
            description=w.description,
            owner_user_id=w.owner_user_id,
            created_at=w.created_at,
        )
        for w in rows
    ]


@app.post("/workspaces", response_model=WorkspaceOut, status_code=status.HTTP_201_CREATED)
def create_workspace(
    payload: WorkspaceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    w = crud.create_workspace(
        db,
        workspace_name=payload.workspace_name,
        owner_user_id=current_user.user_id,
        description=payload.description,
    )
    db.commit()
    return WorkspaceOut(
        workspace_id=w.workspace_id,
        workspace_name=w.workspace_name,
        description=w.description,
        owner_user_id=w.owner_user_id,
        created_at=w.created_at,
    )

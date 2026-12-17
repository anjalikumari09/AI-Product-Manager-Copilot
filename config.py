"""Centralized configuration for AI Product Manager Copilot."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
STORAGE_DIR = DATA_DIR / "uploads"
CHROMA_DIR = DATA_DIR / "chroma_db"


@dataclass(frozen=True)
class Settings:
    """Application settings loaded from environment variables with safe local defaults."""

    app_name: str = "AI Product Manager Copilot"
    database_url: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{(DATA_DIR / 'copilot.db').as_posix()}",
    )
    auth_secret: str = os.getenv("COPILOT_AUTH_SECRET", "dev-copilot-secret-change-in-prod")
    token_ttl_hours: int = int(os.getenv("TOKEN_TTL_HOURS", "24"))
    gemini_api_key: str | None = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    gemini_embedding_model: str = os.getenv("GEMINI_EMBEDDING_MODEL", "text-embedding-004")
    use_chromadb: bool = os.getenv("USE_CHROMADB", "false").lower() in {"1", "true", "yes"}
    chroma_persist_dir: Path = Path(os.getenv("CHROMA_PERSIST_DIR", str(CHROMA_DIR)))
    upload_dir: Path = Path(os.getenv("UPLOAD_DIR", str(STORAGE_DIR)))

    def ensure_dirs(self) -> None:
        """Create required local storage directories if they do not exist."""
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self.chroma_persist_dir.mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_dirs()

"""Pytest configuration ensuring tests run against an isolated temporary directory."""

from __future__ import annotations

import os
import tempfile
from pathlib import Path

_TEST_TMP = Path(tempfile.mkdtemp(prefix="pm_copilot_test_"))
os.environ["DATABASE_URL"] = f"sqlite:///{(_TEST_TMP / 'test_copilot.db').as_posix()}"
os.environ["CHROMA_PERSIST_DIR"] = str(_TEST_TMP / "chroma_db")
os.environ["UPLOAD_DIR"] = str(_TEST_TMP / "uploads")
os.environ["USE_CHROMADB"] = "false"

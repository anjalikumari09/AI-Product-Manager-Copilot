# AI Product Manager Copilot

An evidence-grounded AI Product Manager Copilot built around **traceability, human-in-the-loop control, and workspace isolation**.

## Key Capabilities
1. **Authentication & Workspace Isolation**: Multi-workspace support with JWT/hashed-password auth so each product/team keeps its feedback, analytics, priorities, and PRDs strictly isolated.
2. **Multi-Format Ingestion & PII-Safe Preprocessing**: Upload CSV, Excel, JSON, PDF, DOCX, or TXT feedback & product analytics. Automatically redacts PII (emails, phones, IDs), filters spam/invalid rows, detects language, and deduplicates *within* the same customer while preserving cross-customer frequency.
3. **Feedback Analysis, Themes & Feature Aggregation**: Classifies sentiment (including rating/sarcasm mismatch checks), extracts recurring themes, aggregates similar feature requests, and tracks **unique customer reach** vs. **total mentions** (flagging "loud single customer" skew).
4. **Analytics Cross-Checking & Configurable Prioritization**: Compares qualitative feedback against product analytics (usage, drop-off, retention) to highlight conflicts, computes configurable priority scores, and lets PMs override weights/scores and approve items before document generation.
5. **Grounded PRD, User Story & Roadmap Generation**: Generates structured PRDs, Given/When/Then acceptance criteria, and phased roadmaps where every requirement links back to real `feedback_id`s.
6. **Conversational Product Intelligence (RAG + Structured DB)**: Ask natural-language questions backed by semantic vector retrieval and exact database counts, with clickable feedback citations.

## Architecture
- **Frontend:** Streamlit + Plotly (`frontend/`)
- **Backend API:** FastAPI + Pydantic + SQLAlchemy (`backend/`)
- **Pipeline:** `ingestion/` -> `preprocessing/` -> `database/` (SQLite/PostgreSQL) & `rag/` (ChromaDB / local vector store) -> `agents/` & `orchestration/` (LangGraph-compatible workflow with Gemini API + deterministic offline fallback)
- **Design Docs:** See [`docs/DESIGN_DECISIONS.md`](docs/DESIGN_DECISIONS.md)

## Quick Start
```bash
# 1. Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate   # Windows

# 2. Install dependencies
pip install -r requirements.txt

# 3. Optional: configure Gemini API key (works offline with deterministic fallback if omitted)
set GEMINI_API_KEY=your_key_here

# 4. Run tests
pytest -v

# 5. Start FastAPI backend (Terminal 1)
uvicorn backend.main:app --reload --port 8000

# 6. Start Streamlit frontend (Terminal 2)
streamlit run frontend/app.py
```

<<<<<<< HEAD
# AI Product Manager Copilot — Frontend

A modern, zero-build, fully interactive SaaS frontend for **AI Product Manager Copilot**, designed around the **Forest Green (`#183D32`) + Sage Green (`#A8B9A0`)** palette.

## How to Run

No `npm install`, build step, or backend server is required.

1. Double-click `index.html` (or open it in Chrome, Edge, Firefox, or Safari).
2. All interactions, sample datasets, CSV parsing, PRD exports, and state persistence work locally in the browser using `localStorage`.

> Classic `<script>` tags are intentionally used so everything runs cleanly over both `file://` and `http://` with zero CORS issues.

## Included Modules

1. **Dashboard** — KPI overview, 2 clean interactive SVG charts (Feedback & Issue Trend + Sentiment Donut), Priority Summary, Latest Insights, Recent Activity, Uploaded Files, and Generated PRDs.
2. **Upload Feedback** — Drag-and-drop & file browse for `.csv`, `.xlsx`, `.pdf`, `.docx`, and `.txt`; Download Sample CSV (`review_id, product_name, review_text, rating, date`); live upload progress; real CSV/TXT preview; one-click import into Customer Insights.
3. **Customer Insights** — Summary KPIs, satisfaction score, search, sentiment & rating filters, customer review table, review details modal, flag to Human Review, and filtered CSV export.
4. **Theme Analysis** — Theme Extraction Agent interface with Cards/Table toggle, sentiment filter, sorting, and linked customer review quotes.
5. **Feature Discovery** — Feature Aggregation Agent with search, category filter, evidence modal, and full Add / Edit / Delete modals.
6. **Prioritization** — Weighted scoring matrix (Impact, Business Value, Effort), priority filtering, column sorting, inline score adjustment, CSV export, and Draft PRD handoff.
7. **Human Review** — Filter tabs, review progress bar, Approve / Reject / Edit / Change Priority / Add Comment actions, and confirmation banner.
8. **PRD Generator** — Complete 11-field validated form, live formatted executive PRD preview, AI section completion on Generate, Save to Documents, Download `.md`, Export PDF (print stylesheet), and Export DOCX-compatible `.doc`.
9. **Documents** — Unified library of uploaded datasets, reports, and saved PRDs with search, filters, preview, download, and delete.
10. **Settings** — Profile information, app preferences, theme selection (Forest & Sage default), notification toggles, and Reset Demo Data.

## Folder Structure

```text
aiproduct-frontend/
├── index.html          # Application shell
├── css/
│   ├── styles.css      # Design system, Forest & Sage tokens, layout & responsive rules
│   └── pages.css       # Page-specific layouts & print CSS for PDF export
├── js/
│   ├── icons.js        # Inline SVG icon library (offline-safe)
│   ├── data.js         # Realistic e-commerce feedback mock data & sample CSV
│   ├── store.js        # Frontend state management + localStorage persistence
│   ├── components.js   # Modals, toasts, badges, CSV parser, export helpers
│   ├── charts.js       # Interactive SVG trend & donut charts
│   ├── views-core.js   # Views 1–5
│   ├── views-ai.js     # Views 6–10
│   └── app.js          # Hash router, search, notifications & chrome wiring
└── README.md
=======
# PrismPM

PrismPM is an evidence-grounded AI Product Manager assistant built around **traceability, human-in-the-loop control, and workspace isolation**.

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
>>>>>>> 1e4f0c79744280ce44f6d0d109a458f4a631ecf4
```

# AI Product Manager Copilot — Architecture & Design Decisions

This document answers the seven foundational design questions from `AI_Product_Manager_Copilot_Project_Brief.md` (Section 6) and defines the Milestone 1–4 implementation architecture aligned with `AI_PM_Copilot_System_Design_Guide (1).pdf`.

---

## 1. Real Themes vs. One Vocal Customer
- **Decision:** Separate **mention volume** (`mention_count`) from **unique customer reach** (`unique_customer_count`) on every extracted theme and aggregated feature request.
- **Implementation:**
  - Every `FeedbackRecord` retains `customer_id`, `source`, `created_at`, and `workspace_id`.
  - When clustering feedback into themes or feature requests, we compute:
    - `mention_count`: total supporting feedback records
    - `unique_customer_count`: count of distinct non-null `customer_id`s (falling back to source-record identity when `customer_id` is absent, flagged as unverified reach)
    - `vocal_customer_warning`: boolean flag raised when a single `customer_id` accounts for >40% of a theme's mentions (with >=3 mentions).
  - Prioritization uses `unique_customer_count` (reach) rather than raw mention count so one loud customer cannot hijack the roadmap.

## 2. Evidence Traceability & Anti-Hallucination
- **Decision:** Zero ungrounded claims. Every insight, priority score, PRD requirement, user story, and conversational answer must reference real `feedback_id`s stored in the workspace database.
- **Implementation:**
  - **Structured DB for counts & rankings:** Exact counts, sentiment breakdowns, and rankings are computed deterministically from SQL tables, never estimated from top-$k$ RAG chunks.
  - **Foreign-key / ID provenance:** `Theme.supporting_feedback_ids`, `FeatureRequest.supporting_feedback_ids`, and `PRD.evidence_feedback_ids` store validated record IDs from the same `workspace_id`.
  - **PRD & Chat Citation Guard:** Before returning generated PRDs or RAG answers, a post-generation verifier validates that every cited `feedback_id` exists in the active workspace and injects direct evidence quotes.

## 3. Handling Conflicts Between Feedback and Product Analytics
- **Decision:** Store product analytics metrics (`ProductMetric`: feature/area name, active users, adoption rate, funnel drop-off, retention impact, ticket volume) alongside qualitative feedback and explicitly surface **Alignment vs. Conflict** signals.
- **Implementation:**
  - During prioritization and theme analysis, each theme/feature is matched against `ProductMetric` records in the same workspace.
  - The system computes an `analytics_signal`:
    - `aligned_high_priority`: high feedback demand AND high funnel drop-off / low retention / high ticket volume.
    - `conflict_say_vs_do`: high feature request volume, but existing related feature shows very low usage/adoption (PM alerted to validate whether users want a different workflow rather than building blindly).
    - `silent_pain`: low explicit feedback, but analytics shows severe funnel drop-off (surfaced as a hidden opportunity).
  - Both qualitative and quantitative signals are shown side-by-side so the PM makes the final call.

## 4. Theme & Sentiment Accuracy Ground Truth
- **Decision:** Maintain a hand-labeled evaluation dataset (`data/sample_feedback_labeled.csv` + `data/sample_analytics.csv`) containing realistic reviews, support tickets, feature requests, duplicates, spam, sarcasm, multilingual samples, and PII edge cases.
- **Implementation:**
  - Automated evaluation tests in `tests/test_evaluation.py` measure:
    - Preprocessing recall on PII redaction, duplicate detection, and noise filtering.
    - Sentiment classification accuracy against human labels.
    - Theme & feature clustering precision/recall and exact request count accuracy.
    - Traceability check (100% of output IDs resolve to real workspace records).

## 5. PM Disagreement & Human-in-the-Loop Prioritization
- **Decision:** Prioritization is transparent, configurable, and editable before any PRD or roadmap is finalized.
- **Implementation:**
  - Default scoring supports configurable weights:
    $$\text{Priority Score} = \frac{(w_{\text{impact}} \cdot \text{Customer Impact}) + (w_{\text{value}} \cdot \text{Business Value}) + (w_{\text{reach}} \cdot \text{Normalized Reach})}{w_{\text{effort}} \cdot \text{Implementation Effort}}$$
  - PMs can adjust framework weights (`w_impact`, `w_value`, `w_reach`, `w_effort`), override individual feature scores/efforts with a recorded `pm_override_reason`, and explicitly approve (`status = "approved"`) or reject items before triggering PRD or Roadmap generation.

## 6. Evaluating PRD Quality
- **Decision:** Combine structural completeness checks with evidence grounding checks rather than relying on subjective "sounds good" prose.
- **Implementation:**
  - Every PRD must contain: Problem Statement, Target Users, Goals & Success Metrics, Non-Goals, Functional Requirements (each linked to `feedback_id`s), User Stories (`As a... I want... So that...`), Acceptance Criteria (Given/When/Then), and Open Questions/Risks.
  - A `score_prd_quality()` evaluator checks structural completeness, specificity (references workspace feature/metrics), and citation coverage (% of requirements backed by real `feedback_id`s).

## 7. Duplicates, Spam, Sarcasm, Multilingual Text, and PII
- **PII Redaction:** Regex-based scrubbing before persistence/LLM calls replaces email addresses (`[REDACTED_EMAIL]`), phone numbers (`[REDACTED_PHONE]`), credit-card/SSN-like sequences (`[REDACTED_ID]`), and IP addresses (`[REDACTED_IP]`) while logging redaction counts.
- **Duplicates:** Deduplication keys on `(workspace_id, customer_id, normalized_text)` (or near-exact match for the same `customer_id`). Identical text from *different* `customer_id`s is **preserved** because two customers reporting the same bug is stronger evidence, not a duplicate!
- **Spam / Invalid Records:** Empty text, ultra-short noise (`< 4` chars after cleaning), URL-only spam, or gibberish is flagged (`is_valid = False`, `rejection_reason`) and excluded from theme counts while remaining auditable.
- **Multilingual & Sarcasm:** Lightweight script/language tagging marks non-English records (`language` field) and sentiment analysis accounts for contrast/sarcasm cues (e.g., `"great job breaking login again"`, positive words paired with 1-2 star ratings).

---

## Phased Delivery Scope
- **Core End-to-End Slice (Built First):** Auth + Workspace Isolation -> CSV/JSON/PDF/DOCX/TXT Ingestion + PII Cleaning -> SQLite/PostgreSQL Storage + Local/Chroma Vector Index -> Sentiment, Theme Extraction & Feature Aggregation -> Configurable Prioritization + PM Override -> Grounded PRD, User Stories & Roadmap -> Conversational RAG Assistant -> Streamlit Dashboard + FastAPI Backend + Pytest Suite.
- **LLM & Vector Store Strategy:** Native support for **Google Gemini API (`google-genai`)** + **ChromaDB** + **LangGraph** when configured via `GEMINI_API_KEY`, paired with a deterministic, zero-external-dependency local fallback engine (TF-IDF/cosine vector retrieval + rule/lexicon/clustering analyzers) so the entire application and test suite run cleanly offline and without secrets.

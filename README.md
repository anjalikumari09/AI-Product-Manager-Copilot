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
```

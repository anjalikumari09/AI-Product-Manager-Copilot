# Product Copilot — Full-Stack AI Product Manager Platform

Organized into two separate folders:

- **`backend/`** — Express REST API, SQLite (`sql.js`, saved to `backend/data/pm_copilot.db`), and Google Gemini (`gemini-2.5-flash`) with Demo Mode fallback.
- **`frontend/`** — React + TypeScript + Vite dashboard UI with React Router and Lucide icons.

## Folder Structure

```text
aiproductcopilot/
├── backend/
│   ├── index.ts        # Express API routes
│   ├── db.ts           # SQLite schema, seed data & queries
│   ├── llm.ts          # Gemini LLM & Demo Mode fallback
│   ├── parser.ts       # Feedback & analytics CSV/JSON/TXT parser
│   ├── sampleData.ts   # Initial workspace seed data
│   ├── types.ts        # Shared backend TypeScript types
│   ├── .env.example    # PORT & GEMINI_API_KEY template
│   └── package.json
└── frontend/
    ├── index.html
    ├── vite.config.ts  # Proxies /api to http://localhost:5000
    ├── package.json
    └── src/
        ├── App.tsx
        ├── index.css
        ├── context/AppContext.tsx
        ├── components/
        └── pages/
```

## How to Run

### 1. Run Backend (Terminal 1)
```powershell
cd backend
npm install
npm run dev
```
*(Optional)* Copy `backend\.env.example` to `backend\.env` and add `GEMINI_API_KEY` for live Gemini AI responses.

### 2. Run Frontend (Terminal 2)
```powershell
cd frontend
npm install
npm run dev
```

Or run from the root folder:
```powershell
npm run install:all
npm run backend
npm run frontend
```

Demo login: `alex.morgan@pmcopilot.ai` / `demo1234`

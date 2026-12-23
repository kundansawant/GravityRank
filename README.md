<p align="center">
  <img src="frontend/public/og-card.png" alt="GravityRank" width="100%" />
</p>

# GravityRank

Generative Engine Optimization (GEO) & AI search citability platform.

[Live Demo](https://gravityrank.pages.dev) · [Architecture](#architecture) · [Features](#features) · [Tech Stack](#tech-stack) · [Quickstart](#quickstart)

---

## Overview

GravityRank audits websites for **Generative Engine Optimization (GEO)**. As search transitions from traditional rank lists to generative AI synthesis, GravityRank evaluates how models like ChatGPT Search, Perplexity, Claude, and Google Gemini discover, interpret, and cite web content.

The platform crawls a target URL, checks AI crawler access rules, validates structured data, runs semantic citability checks, and outputs a diagnostic score with prioritized remediation steps.

## Features

- **AI Citability Scoring:** Evaluates information density, authority signals, and extractability for LLM synthesis.
- **AI Crawler Diagnostics:** Evaluates crawler access to the exact audited page using robots.txt user-agent groups and path precedence; restrictions on unrelated paths do not falsely mark public pages as blocked.
- **Schema & Structured Data Validation:** Audits JSON-LD markup (`Organization`, `SoftwareApplication`, `Article`, `FAQPage`, `LocalBusiness`) required by search agents.
- **Competitor Benchmarking:** Side-by-side comparative scoring against competitor domains.
- **PDF Report Generation:** Server-side generation of downloadable technical audit reports.
- **Authentication & Persistence:** Clerk-powered user authentication with Supabase PostgreSQL and service-role-only Row Level Security (RLS).
- **Durable Audit Jobs:** Audits run as persisted jobs (`audit_jobs` table) with a startup-recovering worker and a 1-hour result cache — deploys/restarts don't lose scans.
- **Honest Provenance:** Prompt-level GEO results are labelled `MEASURED` only when search-grounded provider responses and measured prompt records are present; legacy/unverified labels are shown as estimated. LLM simulations are labelled `ESTIMATED`.
- **Consistent Audit Scoring:** The report, dashboard, and history use one average of available PageSpeed, measured citability, and schema checks; unavailable PageSpeed is excluded rather than counted as zero.
- **Responsive Dashboard:** Authenticated navigation remains available on phones, with mobile audit history presented without horizontal table overflow.
- **Plan Entitlements:** One quota matrix (Free 4 audits/mo · Pro 10 audits + 15 AI fixes/mo · Agency unlimited) enforced transactionally in Postgres.

## Architecture

```mermaid
flowchart LR
    subgraph Client ["Client (Cloudflare Pages)"]
        UI["React + Vite SPA"]
        Auth["Clerk Auth"]
    end

    subgraph Service ["Backend API (Render)"]
        API["FastAPI"]
        Crawler["Crawler & HTML Parser"]
        Engine["GEO Scoring Engine"]
        Report["PDF Service"]
    end

    subgraph Storage ["Data & AI Services"]
        LLM["Groq / OpenRouter"]
        DB[("Supabase PostgreSQL")]
    end

    UI -->|"REST / Bearer Auth"| API
    Auth -->|"Session"| UI
    API -->|"Fetch & Parse"| Crawler
    Crawler -->|"Extracted Metadata"| Engine
    Engine -->|"Semantic Analysis"| LLM
    API -->|"Persist Audits"| DB
    API -->|"Export PDF"| Report
    Report -->|"Download Stream"| UI
```

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons |
| **Backend** | Python 3.10+, FastAPI, Uvicorn, HTTPX, Pydantic, BeautifulSoup4 |
| **AI Inference** | Groq (Llama 3 / Mixtral), OpenRouter |
| **Database & Auth** | Supabase (PostgreSQL with RLS), Clerk |
| **Payments** | Dodo Payments (Checkout Sessions + Standard Webhooks) |
| **Deployment** | Cloudflare Pages (Frontend), Render / Docker (Backend API) |

## Repository Layout

```
GravityRank/
├── backend/
│   ├── geo_seo_claude/       # Core GEO analysis modules & schema validators
│   ├── routers/              # API endpoints (audit, leads, payments, report)
│   ├── services/             # Core services (AI, SEO, Dodo, Supabase, security)
│   ├── tests/                # Backend unit & regression tests
│   ├── Dockerfile            # Container deployment specification
│   ├── main.py               # FastAPI application entrypoint
│   ├── requirements.txt      # Python dependencies
│   └── .env.example          # Backend environment template
├── frontend/
│   ├── public/               # Static assets & social card preview
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Application views (Dashboard, Scan, History, Pricing, Blog)
│   │   ├── App.tsx           # Route setup
│   │   └── main.tsx          # Application root
│   ├── package.json          # Node dependencies
│   └── vite.config.ts        # Vite build configuration
├── supabase/migrations/      # Ordered PostgreSQL migrations
├── supabase_schema.sql       # PostgreSQL database schema & RLS policies
├── docs/IMPLEMENTATION_STATUS.md   # Gap-by-gap fix log
├── .env.example              # Environment variable template
└── .gitignore                # Git ignore rules
```

## Quickstart

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
python -m unittest discover -s tests -v   # backend regression tests
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

The frontend will run at `http://localhost:5173` and proxy API calls to the backend on port `8000`.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
| :--- | :--- |
| `GROQ_API_KEY` | Groq API key for fast inference |
| `OPENROUTER_API_KEY` | OpenRouter API key for fallback LLMs |
| `PERPLEXITY_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY` | Optional: real search-grounded GEO measurement (without these, prompt intelligence is labelled ESTIMATED) |
| `BRAVE_SEARCH_API_KEY` / `TAVILY_API_KEY` / `EXA_API_KEY` | Optional: real brand-mention search (without one, mentions report `unavailable`) |
| `REDIS_URL` | Optional: shared cache/rate-limit store (jobs are durable in Supabase regardless) |
| `CLERK_SECRET_KEY` | Clerk backend secret key |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (backend only) |
| `DODO_PAYMENTS_API_KEY` | Dodo Payments API key (Dodo is the only payment provider) |
| `RESEND_API_KEY` | Transactional email API key |

### Frontend (`frontend/.env.local`)

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend API base URL (`http://localhost:8000` for local dev) |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk public key |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous public key |

## Production checklist

1. Apply `supabase/migrations/20261210_security_and_durable_jobs.sql` in the Supabase SQL editor (RLS lock-down, `user_entitlements`, `audit_jobs`, RPC).
2. Backfill `user_entitlements` from Clerk metadata for existing users.
3. Set the Render env vars above (provider keys enable MEASURED prompt data).

See `docs/IMPLEMENTATION_STATUS.md` for the full gap-fix log.

## License

This project is licensed under the [MIT License](backend/geo_seo_claude/LICENSE).
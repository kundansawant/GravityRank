<p align="center">
  <img src="frontend/public/showcase_landscape.png" alt="GravityRank" width="100%" />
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
- **AI Crawler Diagnostics:** Verifies whether `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, and `CCBot` are permitted in `robots.txt` and HTTP headers.
- **Schema & Structured Data Validation:** Audits JSON-LD markup (`Organization`, `SoftwareApplication`, `Article`, `FAQPage`, `LocalBusiness`) required by search agents.
- **Competitor Benchmarking:** Side-by-side comparative scoring against competitor domains.
- **PDF Report Generation:** Server-side generation of downloadable technical audit reports.
- **Authentication & Persistence:** Clerk-powered user authentication with Supabase PostgreSQL and Row Level Security (RLS).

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
| **Deployment** | Cloudflare Pages (Frontend), Render / Docker (Backend API) |

## Repository Layout

```
GravityRank/
├── backend/
│   ├── geo_seo_claude/       # Core GEO analysis modules & schema validators
│   ├── routers/              # API endpoints (audit, leads, payments, report)
│   ├── services/             # Core services (AI, SEO, Supabase, security)
│   ├── Dockerfile            # Container deployment specification
│   ├── main.py               # FastAPI application entrypoint
│   ├── requirements.txt      # Python dependencies
│   └── .env.example          # Backend environment template
├── frontend/
│   ├── public/               # Static assets & social card preview
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Application views (Dashboard, Scan, History, Pricing)
│   │   ├── App.tsx           # Route setup
│   │   └── main.tsx          # Application root
│   ├── package.json          # Node dependencies
│   └── vite.config.ts        # Vite build configuration
├── supabase_schema.sql       # PostgreSQL database schema & RLS policies
└── .env.example              # Frontend environment template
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
| `CLERK_SECRET_KEY` | Clerk backend secret key |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (backend only) |
| `DODO_PAYMENTS_API_KEY` | Payment provider API key |
| `RESEND_API_KEY` | Transactional email API key |

### Frontend (`frontend/.env.local`)

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend API base URL (`http://localhost:8000` for local dev) |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk public key |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous public key |

## License

This project is licensed under the [MIT License](backend/geo_seo_claude/LICENSE).

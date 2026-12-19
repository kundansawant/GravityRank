# GravityRank — Agent Context (READ FIRST)

This file is the canonical context for every AI agent working in this repo.
Keep it accurate. If you change architecture, quotas, providers, or env vars,
update this file and `README.md` in the same change.

## What this project is

GravityRank is a SaaS for **Generative Engine Optimization (GEO)** + technical SEO:
it audits a website for AI-search citability (ChatGPT, Perplexity, Claude, Gemini)
and traditional SEO, then generates prioritized fixes and PDF reports.

Live: frontend `https://gravityrank.pages.dev` (Cloudflare Pages),
backend on Render (`https://gravityrank-backend.onrender.com`).

## Repo layout (truth)

```
frontend/                  Vite + React 18 + TS SPA (the ONLY frontend)
  src/App.tsx              routes (public, auth, /dashboard/*)
  src/pages/               Home, Scan, Dashboard, History, Compare,
                           DashboardCompare, Pricing, Billing, Profile,
                           Blog, Privacy, Terms, Security, auth pages
  src/components/          AuditReport, DashboardLayout/Sidebar, StudioShell,
                           LeadCaptureModal, UpgradeModal, Navbar, Footer...
  src/lib/plans.ts         PLAN_LIMITS mirror (see entitlements below)
  src/lib/supabaseClient.ts, urlValidator.ts, analytics.ts, usePageMeta.ts
backend/
  main.py                  FastAPI app: Clerk JWT middleware, security headers,
                           CORS, startup durable-job worker
  routers/audit.py         POST /api/audit/full, GET /status/{id},
                           GET /entitlements, GET/DELETE /history
  routers/report.py        POST /api/report/pdf, POST /api/generate-fix
  routers/payments.py      Dodo Payments only (checkout + webhook)
  routers/leads.py         POST /api/leads
  services/entitlements.py PLAN LIMITS + DB-backed quotas (source of truth)
  services/job_store.py    durable jobs/cache/rate-limit (Supabase audit_jobs)
  services/billing.py      unified idempotent plan changes
  services/geo.py          rule-based GEO score + prompt intelligence
  services/geo_providers.py REAL search-grounded measurement adapters
  services/brand_mentions.py REAL brand-mention search (Brave/Tavily/Exa)
  services/ai.py           Groq -> OpenRouter LLM calls + fix suggestions
  services/seo.py          PageSpeed, keyword density, broken links
  services/security.py     SSRF guard (validate_target_url) — never bypass
  services/supabase_db.py  Supabase REST helpers (service-role key)
  services/auth.py         Clerk JWKS verification + metadata mirror
  services/dodo.py         Dodo checkout sessions
  services/email_service.py Resend/SMTP email
  geo_seo_claude/scripts/  fetch_page.py (crawler/parser), generate_pdf_report.py,
                           citability/brand/llmstxt scripts, schema templates
supabase_schema.sql        production schema (apply in Supabase SQL editor)
supabase/migrations/       dated migrations (apply in order)
gravityrank-podcast-reels-full-auto/  EXPERIMENTAL Reels pipeline (not in prod path)
docs/IMPLEMENTATION_STATUS.md         gap-by-gap fix log + remaining external steps
GEO_PROMPT_BENCHMARK_25.md            25-prompt benchmark protocol
project-brain/                          agent memory (update changelog when shipping)
```

Deleted 2026-12-10: legacy Next.js trees `frontend/app/` and `frontend/components/`
(dead code — no `next` dependency; the Vite app in `frontend/src/` is the only frontend).

## Commands

```bash
# Backend (Python 3.10+)
cd backend && python -m venv venv && venv\Scripts\activate   # Windows
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
python -m unittest discover -s tests -v        # backend tests (no network/keys needed)

# Frontend
cd frontend && npm install && npm run dev      # http://localhost:3000 (vite.config)
npm run build                                  # tsc && vite build
```

## Architecture / request flow

1. Browser (Clerk) → `Authorization: Bearer <Clerk JWT>` on API calls.
2. `main.py` middleware verifies JWT via cached Clerk JWKS, then loads the
   user's **entitlement** (Supabase `user_entitlements` if configured, else
   Clerk public-metadata mirror) into `request.state`.
3. `POST /api/audit/full` validates URLs (SSRF guard), checks competitor
   entitlement + rate limit, checks the 1-hour cache, **consumes audit quota
   transactionally**, creates a **durable job** (`audit_jobs` table via
   `services/job_store.py`), executes it, returns `{status:"processing", job_id}`.
4. Frontend polls `GET /api/audit/status/{job_id}` (ownership-enforced) until
   `completed`/`failed`. Jobs survive restarts: pending rows are claimed by the
   worker loop started in `main.py` (`DISABLE_JOB_WORKER=1` turns it off);
   stale `processing` rows (>10 min) are reset to `pending` on startup.
5. `perform_audit()` crawls in parallel (page, robots.txt, sitemap, PageSpeed),
   computes the rule-based GEO score, broken links, keyword density, brand
   mentions, prompt intelligence, and LLM fix suggestions. Results persist to
   Supabase `audits` (history) and the `audit_jobs.result` JSONB (cache).
6. PDF via `POST /api/report/pdf` (ReportLab). AI fixes via
   `POST /api/generate-fix` (Pro/Agency; quota consumed via entitlements).

With no Supabase configured the app still runs locally: jobs/cache/quotas fall
back to in-memory state + Clerk metadata. That fallback is **dev-only** —
production must have Supabase configured (see deployment checklist in
`docs/IMPLEMENTATION_STATUS.md`).

## Plans & quotas (single source of truth)

`backend/services/entitlements.py:PLAN_LIMITS`, mirrored in
`frontend/src/lib/plans.ts` (display/pre-check only — backend is authoritative):

| plan   | audits/mo | AI fixes/mo | competitor duel | rate/min | history visible |
|--------|-----------|-------------|-----------------|----------|-----------------|
| free   | 4         | 0           | no              | 1        | 3               |
| pro    | 10        | 15          | yes             | 10       | 50              |
| agency | unlimited | unlimited   | yes             | 30       | 50              |

Quota state lives in Supabase `user_entitlements`, mutated through the
row-locked `consume_usage(p_user_id, p_kind)` Postgres RPC (safe under
concurrency). Billing period = 30 days from `billing_reset_date`; counters
reset when the date passes. Clerk public metadata (`plan`, `audit_count`,
`fix_count`, `billing_reset_date`) is a display mirror only — never treat it
as authoritative when Supabase is configured.

## Billing (Dodo Payments only)

- **Canonical provider: Dodo Payments** (`services/dodo.py`,
  `POST /api/payments/dodo/create-checkout`, `GET /dodo/checkout-url`,
  `POST /dodo/webhook` with Standard-Webhooks HMAC verification).
- There is **no other payment provider** — Lemon Squeezy integration was
  removed entirely (2026-12-10). Do not re-add it.
- All plan changes funnel through `services/billing.apply_plan_change()`:
  idempotent by `(provider, webhook event id)` (unique index on
  `payment_events(provider, event_id)`), updates `user_entitlements`, logs the
  event. Admin activation: `POST /api/payments/activate-plan` (`X-Admin-Key`).

## Data & security model

- AuthN: Clerk. AuthZ: backend middleware + entitlement checks. Every
  user-owned query is scoped by the Clerk `user_id` (`sub`).
- Supabase RLS: **service-role only** for `audits`, `profiles`, `comparisons`,
  `payment_events`, `user_entitlements`, `audit_jobs`. Only `leads` allows
  public INSERT. The frontend must never read user tables directly with the
  anon key (the old permissive policies were removed 2026-12-10 — apply
  `supabase/migrations/20261210_security_and_durable_jobs.sql`).
- SSRF: `services/security.py:validate_target_url` on every user-supplied URL
  (incl. redirects, sitemap child URLs, broken-link checks). Never fetch a
  user URL without it. Blocks private/loopback/link-local/metadata IPs and
  re-resolves DNS.
- Prompt injection: fetched page text is wrapped in `<untrusted_data>` for
  LLMs (`services/ai.py`). Keep it that way.
- CORS: localhost + `*.pages.dev` + `gravityrank.com`. Security headers set in
  `main.py`. Rate limiting via SlowAPI limiter + per-plan audit rate limit.
- Secrets only in env vars (`.env.example` files list them all). Never commit
  `.env`. Service-role key is backend-only.

## GEO prompt intelligence — honesty rules (IMPORTANT)

`services/geo.py:run_geo_prompt_analysis` has three tiers; never blur them:

1. **MEASURED** — only when a search-grounded provider actually answered
   (`services/geo_providers.py`: Perplexity Sonar, OpenAI web search, Gemini
   grounding; set `PERPLEXITY_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY`).
   Citations/domains come from the provider response; sentiment is
   `UNAVAILABLE`, not invented.
2. **ESTIMATED** — LLM simulation via Groq/OpenRouter (`services/ai.py:query_llm`)
   when no provider key is set. Labelled ESTIMATED in every badge.
3. **ESTIMATED (heuristic)** — deterministic fallback when the LLM is down.

Never label simulated output MEASURED. The rule-based citability score itself
(`calculate_geo_score`: robots 30 + schema 25 + meta 20 + HTTPS 10 + H1 15) is
deterministic and measured from the fetched page. PDF reports only measured
components; unmeasured ones render "Not measured".

## Audit display contracts

- `services/audit_score.py:calculate_overall_audit_score` is the canonical persisted
  overall score: average available PageSpeed, rule-based citability, and schema
  presence (100 when structured data exists, otherwise 0). Unavailable PageSpeed
  is excluded; never substitute a default or count it as zero. Mirror this formula
  in `frontend/src/lib/auditScore.ts` for local history and display.
- `fetch_page.py:classify_ai_crawler_access` evaluates robots.txt rules against the
  exact audited URL. Apply the most-specific matching user-agent group and longest
  matching path; `Allow` wins a same-length tie. A rule for `/dashboard/` or `/api/`
  does not mean the public homepage is blocked. Unknown/error states must not render
  as an explicit block.
- Prompt GEO UI may label a whole section `MEASURED` only when every displayed
  prompt has `metric_type=MEASURED`, the backend supplies a non-empty
  `measured_providers` list, and the canonical provider provenance badge is measured.
  Legacy measured-looking labels without provider evidence are unverified and must
  render as estimated.
- Auth redirect query parameters must be constrained to same-origin internal paths.
  Preserve `redirect_url` when switching between sign-up and sign-in; protect the
  pending audit URL in session storage until a signed-in retry.

## Brand mentions

`services/brand_mentions.py` searches Brave (`BRAVE_SEARCH_API_KEY`), Tavily
(`TAVILY_API_KEY`), or Exa (`EXA_API_KEY`), dedupes by normalized URL, excludes
the target's own domain. Without a key it returns
`{status: "unavailable", reason: ...}` — an explicit state, never a fake
empty result. Wired through `geo_seo_claude/scripts/fetch_page.py:scan_brand_mentions`.

## LLM layer

`services/ai.py:query_llm` tries Groq models then OpenRouter models, JSON mode
where supported. `generate_fix_suggestions` returns `{critical, high, medium,
low}`; `generate_individual_fix` returns copy-pasteable fix markdown. Both have
heuristic fallbacks when no LLM key works.

## Environment variables

Backend (see `backend/.env.example`): `GROQ_API_KEY`, `OPENROUTER_API_KEY`,
`PERPLEXITY_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `BRAVE_SEARCH_API_KEY`,
`TAVILY_API_KEY`, `EXA_API_KEY`, `REDIS_URL`, `DISABLE_JOB_WORKER`,
`CLERK_SECRET_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `DODO_PAYMENTS_MODE`, `DODO_PRODUCT_ID_PRO`,
`DODO_PRODUCT_ID_AGENCY`, `DODO_PAYMENTS_API_KEY`, `DODO_PAYMENTS_WEBHOOK_SECRET`,
`ADMIN_SECRET_KEY`, `PAGESPEED_API_KEY`,
`RESEND_API_KEY` / SMTP vars, `FRONTEND_URL`.

Frontend (see `frontend/.env.example`): `VITE_API_URL`,
`VITE_CLERK_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`,
`VITE_GA_ID`, `VITE_SITE_URL`.

## Hard rules for agents

1. No mock/random audit data in production paths. Failures must surface as
   explicit error/unavailable states.
2. Never label simulated LLM output as MEASURED (see provenance rules above).
3. Plan/quota changes go in `entitlements.py` **and** `frontend/src/lib/plans.ts`
   **and** the `consume_usage` SQL function — all three, or none.
4. New user-owned tables: service-role-only RLS + backend access scoped by
   Clerk `user_id`. Never permissive `USING (true)` policies.
5. Dodo Payments is the only billing provider. Never add another one (incl.
   Lemon Squeezy, removed 2026-12-10) without an explicit owner decision.
6. Every user URL goes through `validate_target_url` before fetching.
7. Durable-first: new background work must persist its job record before
   executing (see `job_store.py`); in-memory-only state is dev fallback.
8. Run `python -m unittest discover -s backend/tests` and `npm run build`
   before declaring a change done.
9. Update this file + `README.md` + `project-brain/tasks/changelog.md` when
   behavior, quotas, env vars, or architecture change.
10. `gravityrank-podcast-reels-full-auto/` is experimental and NOT part of the
    deployed SaaS. Don't wire it into the backend without an explicit decision.

## Known remaining external steps (not code)

- Apply `supabase/migrations/20261210_security_and_durable_jobs.sql` to the
  production Supabase project (RLS lock-down, new tables, RPC).
- Set provider keys in Render env to enable measured GEO/brand features.
- Backfill `user_entitlements` from Clerk metadata for existing users.
- Full checklist: `docs/IMPLEMENTATION_STATUS.md`.

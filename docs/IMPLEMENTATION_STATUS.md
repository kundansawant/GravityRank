# Implementation Status — Gap Fixes (2026-12-10)

Gap-by-gap record of the fixes described in the project review. Canonical
architecture/context lives in `AGENTS.md` (repo root) — read that first.

| # | Gap | Fix | Key files |
|---|-----|-----|-----------|
| 1 | Brand mentions stubbed (`{"mentions": []}`) | Real web search via Brave/Tavily/Exa with dedupe + own-domain exclusion; explicit `status:"unavailable"` when no key configured | `backend/services/brand_mentions.py`, `geo_seo_claude/scripts/fetch_page.py` |
| 2 | GEO prompt data simulated but labelled MEASURED | Three-tier provenance: MEASURED only from real search-grounded providers (Perplexity/OpenAI/Gemini adapters); LLM simulation and heuristic fallback labelled ESTIMATED everywhere; PDF shows only measured components ("Not measured" otherwise) | `backend/services/geo_providers.py`, `backend/services/geo.py`, `backend/routers/report.py`, `generate_pdf_report.py` |
| 3 | Plan limits inconsistent (Free 3 backend vs 4 frontend; Clerk meta as quota store) | Single matrix in `entitlements.py` (Free 4 audits/0 fixes, Pro 10/15, Agency unlimited), mirrored in `frontend/src/lib/plans.ts` and the `consume_usage` SQL RPC; DB-backed `user_entitlements` with transactional consumption; Clerk metadata demoted to mirror. Also fixed: `get_user_metadata` never returned `fix_count` (AI-fix quota was always read as 0) | `backend/services/entitlements.py`, `backend/services/auth.py`, `frontend/src/lib/plans.ts`, `supabase_schema.sql` |
| 4 | In-memory jobs/cache/rate-limit (`jobs`, `cache_db`) | Durable `audit_jobs` table (Supabase) + worker loop with stale-job recovery on startup; completed jobs = 1h cache; optional Redis (`REDIS_URL`) for cache/rate-limit; in-memory fallback retained for local dev only | `backend/services/job_store.py`, `backend/routers/audit.py`, `backend/main.py`, `supabase_schema.sql` |
| 5 | Permissive Supabase RLS (`USING (true)` everywhere) | Service-role-only policies on all user tables; only `leads` INSERT stays public; backend scopes every query by Clerk `user_id`; job-status polling is ownership-checked; new `GET /api/audit/entitlements` endpoint | `supabase_schema.sql`, `supabase/migrations/20261210_security_and_durable_jobs.sql`, `backend/routers/audit.py` |
| 6 | No durable queue (FastAPI BackgroundTasks only) | Job row persisted **before** execution; worker loop claims `pending` rows; `processing` rows stale >10 min reset to `pending` on startup; attempts/status tracked | `job_store.py`, `main.py` startup hook |
| 7 | Mock/random reports in ScanPage/DashboardPage (+ dead legacy Next trees calling them) | `generateMockReport` deleted from the live Vite pages; failures now surface as explicit errors. Dead legacy trees `frontend/app/` + `frontend/components/` removed (no Next.js dependency exists; `frontend/src/` is the only frontend) | `frontend/src/pages/ScanPage.tsx`, `DashboardPage.tsx` |
| 8 | Two billing providers (Dodo + Lemon Squeezy) with duplicated plan logic | **Dodo Payments only.** All Lemon Squeezy code removed entirely (owner confirmed 2026-12-10: Dodo only). Plan changes funnel idempotently through `billing.apply_plan_change()` (unique `(provider, event_id)`), updating `user_entitlements` | `backend/routers/payments.py`, `backend/services/billing.py`, `backend/services/dodo.py` |
| 9 | Reels README promised a full auto pipeline that doesn't exist as described | Marked EXPERIMENTAL at the top of its README with an honest implemented-vs-promised breakdown; kept out of the deployed SaaS path | `gravityrank-podcast-reels-full-auto/README.md` |

## Verified

- `python -m unittest discover -s backend/tests` — 7 tests pass (plan matrix,
  period rollover, ESTIMATED provenance, brand-unavailable state, free fix quota).
- `npm run build` in `frontend/` — passes (tsc + vite).
- All changed Python files compile (`py_compile`).

## Remaining external steps (require your accounts/keys — not code)

1. **Apply the migration** `supabase/migrations/20261210_security_and_durable_jobs.sql`
   in the production Supabase SQL editor. Until then the locked-down RLS,
   `user_entitlements`, `audit_jobs`, and `consume_usage` RPC don't exist in
   prod (code falls back gracefully: Clerk-meta quotas, in-memory jobs).
2. **Backfill entitlements**: for each existing Clerk user, insert a
   `user_entitlements` row copying `plan`, `audit_count`, `fix_count`,
   `billing_reset_date` from Clerk public metadata.
3. **Set Render env vars** to enable measured features:
   `PERPLEXITY_API_KEY` and/or `OPENAI_API_KEY`/`GEMINI_API_KEY` (real GEO
   measurement), one of `BRAVE_SEARCH_API_KEY`/`TAVILY_API_KEY`/`EXA_API_KEY`
   (brand mentions), optionally `REDIS_URL`.
4. **Delete stale env vars** in Render/local `.env`: `LEMON_SQUEEZY_WEBHOOK_SECRET`
   (and any `LEMON_SQUEEZY_*`) — the integration is removed; Dodo env vars remain.
5. **Reels**: decide productionize-vs-archive (see its README status section).
6. Rotate any secrets that were ever committed or shared; the service-role key
   must exist only in the backend env.

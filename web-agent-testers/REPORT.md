# GravityRank live-site test report

**Site:** https://gravityrank.pages.dev  
**Date:** 2026-12-18  
**Personas:** Nadia (Desktop Chrome), Tom (iPhone SE / WebKit), Arjun (Galaxy S24 / Chromium).  
**Scope:** Public landing/pricing/scan, test-account sign-in by email OTP, free audit, report and history. No purchase/checkout was attempted.

## Findings (most important first)

1. **High — False AI-crawler block status in audit reports.** Reports say ChatGPT/GPTBot, Perplexity, Claude and Gemini are blocked. The live `robots.txt` explicitly allows `/` for these agents and only disallows `/dashboard/` and `/api/`. Reproduced by Nadia and Arjun; the report UI claims the opposite of the live directives. Likely parser/status handling treats any restricted path as a full block. Evidence: `runs/nadia/020.png`, `runs/arjun/030.png`; live robots file checked during test. Confidence: high.
2. **High — Live GEO prompt results/provenance appear inconsistent with the current repository contract.** The deployed report displayed `MEASURED (LIVE LLM QUERY)`, a 2024 query, positive brand excerpts, SOM for all four consumer engines and “Measured via LLM API.” The current repo backend instead defines 2026 benchmark queries, labels LLM simulations `ESTIMATED`, and labels only real search-grounded provider responses `MEASURED`. This is a deployed-code/data discrepancy requiring a check of the actual live API payload and deployed revision; this test did not inspect production provider configuration. Evidence: `runs/nadia/026.png`–`029.png`. Confidence: high that the display differs from current repo contract; source of live values not independently confirmed.
3. **High — No visible dashboard navigation on mobile.** The dashboard sidebar is `hidden md:flex`; on Galaxy S24 there is no mobile menu to reach History, Compare, Billing or Profile. Audit content is reachable by scrolling, but section navigation is missing. Reproduced by Arjun; implementation: `frontend/src/components/DashboardSidebar.tsx:59`. Confidence: high.
4. **Medium — Pending destination is dropped when switching from sign-up to sign-in.** `/scan` sends unauthenticated users to sign-up with `redirect_url=/scan`; the “Log in” link points to bare `/sign-in`, and sign-in defaults to `/dashboard`. Arjun then landed on Dashboard rather than returning to the pending scan. Code: `frontend/src/pages/SignUpPage.tsx:265-267`, `frontend/src/pages/SignInPage.tsx:24`. Confidence: high.
5. **Medium — Score presentation is inconsistent/unclear.** For the same audited domain the report showed 78/100 in Technical Analysis, while Dashboard and History showed 55/100 (also shown as AI Visibility 55%). These may be distinct metrics, but labels do not make that distinction clear. Evidence: `runs/nadia/020.png`, `runs/nadia/032.png`–`034.png`. Confidence: medium.
6. **Accessibility — Form inputs lack persistent accessible labels.** Scan, sign-up email/name/password and sign-in OTP/password inputs relied on placeholders. Seen across desktop and mobile. Examples: `runs/nadia/004.png`, `runs/nadia/009.png`, `runs/tom/015.png`, `runs/arjun/006.png`–`012.png`. Confidence: high.
7. **Accessibility — Unnamed and undersized controls.** Audit back-arrow and recent-scan row action buttons have no accessible names; compact Edit/History/footer controls fall below the 24px target threshold. Examples: `runs/nadia/021.png`–`022.png`, `runs/nadia/033.png`, `runs/tom/008.png`, `runs/arjun/026.png`. Confidence: high.
8. **Mobile layout — Recent Scans table overflows horizontally** on Galaxy S24 (360px viewport). Arjun's run detected sideways overflow. Evidence: `runs/arjun/027.png`. Confidence: high.
9. **Low — brief black loading screen on first `/scan` navigation** before the form appeared, observed on Tom's iPhone SE; not consistently reproduced. Evidence: `runs/tom/011.png`–`012.png`. Confidence: low.

## What worked
- Public landing, pricing and mobile pricing loaded; footer contact email was findable.
- Clerk email + one-time-code sign-in completed successfully using a dedicated test account; no password was entered into traces.
- Authenticated free audit completed, rendered a report and persisted to Dashboard/History.
- Pro upgrade prompt was dismissed; no checkout/payment page or payment details were used.

## Saved Playwright traces/tests
- `tests/nadia-nadia-free-audit.spec.ts` — desktop pricing → OTP sign-in → free audit/report/history (25 steps).
- `tests/tom-tom-quick-look.spec.ts` — iPhone public pricing/contact/scan/sign-up path (13 steps).
- `tests/arjun-arjun-scan-to-dashboard.spec.ts` — Android scan/sign-in/dashboard audit path (14 steps).
- `tests/arjun-arjun-signin-path.spec.ts` — supplementary 10-step OTP sign-in trace from the first browser session.

`wat compile --check` passes: all 4 generated tests match their traces. The Playwright tests were **not replayed**; this repo has no installed `@playwright/test` test harness. HTML report: `web-agent-testers/report/index.html` (generated by `wat report`).

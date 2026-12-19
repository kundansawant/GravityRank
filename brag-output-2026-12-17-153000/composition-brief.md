# Hyperframes Composition Brief: GravityRank

## Objective
Create a short, polished 19-second launch video for **GravityRank** at `1920x1080` (30fps), tone `polished` (quiet dark-glass developer instrument).

## Output
- Composition directory: `brag-output-2026-12-17-153000/composition/`
- Rendered video: `brag-output-2026-12-17-153000/brag.mp4`
- Format: landscape — `1920x1080`
- Duration: `19s`

## Source Material
- Project root: `c:\Users\admin\Documents\Timepass\GravityRank`
- Primary files read: `frontend/src/pages/HomePage.tsx`, `frontend/src/pages/ScanPage.tsx`, `frontend/src/components/StudioShell.tsx`, `frontend/src/components/Logo.tsx`, `frontend/src/index.css`
- Product name: `GravityRank`
- Tagline / strongest claim: `Rankings Designed To Evolve`
- Key UI or visual moment to recreate: `StudioShell` dark-glass shell (pure `#000000`, white pill navbar `Home / Product / Pricing / Blogs`, `G` logo mark), `HomePage` hero (`Rankings Designed To Evolve`, `Trusted by 2000+ Audits`, stat counters `<120ms` / `99.99%` / `24/7` / `2.4M`), `ScanPage` AI crawler readiness (`GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`) + AI Fix Generator `robots.txt` / `JSON-LD` code block.
- Copy that must appear verbatim:
  - `Rankings Designed To Evolve`
  - `Trusted by 2000+ Audits`
  - `Rank on Google and get recommended by ChatGPT, Perplexity, and Claude.`
  - `gravityrank.runs-on.dev`
  - `GravityRank`

## Creative Direction
- Tone preset: `polished`
- Creative direction: quiet dark-glass developer instrument
- Interpretation: Confident pacing, crisp white-on-black Inter type, pure dark-glass surfaces, restraint in motion and SFX. Fewer scenes, longer holds. Confidence through restraint.
- Angle: You can rank #1 on Google and still be invisible in ChatGPT; GravityRank audits AI engine visibility and writes the fix.
- Hook: `Rank #1 on Google. Invisible in ChatGPT?`
- Outro / punchline: `GravityRank` + `gravityrank.runs-on.dev` + `Free AI Visibility Audit`
- Avoid: Generic SaaS language, bright neon clutter, unreadable micro-text, abstract filler.

## Visual Identity
- Background: `#000000`
- Text: `#ffffff` primary, `#8e8e8e` / `#a1a1aa` muted
- Accent: `#ffffff` pill buttons + `#34d399` / `#60a5fa` / `#fbbf24` / `#a78bfa` status dots
- Display font: `Inter, -apple-system, BlinkMacSystemFont, sans-serif`
- Body font: `Inter, -apple-system, BlinkMacSystemFont, sans-serif`
- Mono font: `JetBrains Mono, monospace`
- Visual references from the project: `StudioShell` floating white pill nav, `HomePage` dark-glass hero + stat grid, `ScanPage` pill-shaped scan bar + engine cards, `Logo.tsx` `G` arc mark.

## Storyboard
Use the storyboard in `brag-output-2026-12-17-153000/brag-plan.md` as the creative contract.

Scene summary:
1. Scene 1 — Hook — 3.0s — Big white type "Rank #1 on Google." → "Invisible in ChatGPT?" (2-beat text reveal)
2. Scene 2 — Hero Reveal — 4.0s — StudioShell + HomePage UI; G logo, white pill nav, "Rankings Designed To Evolve", "Get Started" CTA, stat counters counting up
3. Scene 3 — Domain Scan & AI Readiness — 6.0s — ScanPage pill bar, typing `acme.io`, "Run Audit" click, 4 engine cards (ChatGPT/Perplexity/Claude/Gemini) staggering in with green status dots
4. Scene 4 — AI Fix Generator & Outro — 6.0s — `robots.txt` + `JSON-LD` fix card → resolves to G mark + `GravityRank` + `gravityrank.runs-on.dev`

## Audio
- Audio role: warm bed with sparse, low-risk UI accents
- Audio arc: bed enters on hook, supports reveals, fades out over final 2.0s under logo chime
- Music: `assets/music/happy-beats-business-moves-vol-10-by-ende-dot-app.mp3`
- Music treatment: start at 0s, volume ~0.22, smooth fade-out over last 2.0s
- Music cue guidance: detect at composition via `hyperframes beats` (optional hints); lock 1–3 major moments to strong cues within ±0.15s
- Audio-reactive treatment: none (clean, restrained editorial timing — audio extraction unavailable; subtle ambient breathe used instead)
- Audio-coupled moments:
  - Scene 1 second line lands → soft impact (`impactSoft_medium_001`)
  - Scene 2 CTA pulse / stat counters → subtle click
  - Scene 3 scan trigger ("Run Audit") → `click_003`
  - Scene 4 fix card reveal → `impactSoft_medium_001`
  - Scene 4 logo settle → `bong_001`
- SFX selection guidance: sparse, low HF risk; one cue per major payoff; never stack rapid high-frequency clicks
- SFX analysis guidance: `brag` skill's `assets/sfx/sfx-analysis.md` (refer to for HF risk)
- Exact SFX choice: Hyperframes chooses filenames, timestamps, density, volume based on implemented animation
- Audio files: copy chosen music + SFX into `<output-dir>/composition/assets/`

## Hyperframes Instructions
- Show at least one real UI, copy, or visual element from the source project (StudioShell nav, HomePage hero stats, ScanPage engine cards, robots.txt/JSON-LD fix).
- Keep all text readable in the final render.
- Keep the video within 15-25 seconds (19s planned).
- Include the planned music/SFX layer (not disabled).
- Treat `/brag` audio notes as guidance, not a fixed cue sheet; choose SFX after visual animation exists.
- Treat music cue metadata as optional timing hints; Hyperframes decides exact animation timing.
- Major reveals may move toward nearby strong cues within ~0.15s; smaller entrances align to nearby beat points within ~0.10s. Use 1-3 strong cue locks.
- Use SFX to support motion and interaction; honor fade-outs and the final logo chime.
- Run `hyperframes check` before render — it is brag's single gate.
- Keep creation and rendering local.

## Grounding factual claims
All names/numbers/capabilities on screen appear in the project (README, index.html JSON-LD, HomePage STATS, ScanPage engines). "Streamline your workflow" and similar invented generic claims are banned.

# Hyperframes Composition Brief: GravityRank

## Objective
Create a fast, energetic 18-second launch video for **GravityRank** at `1920x1080` (30fps), tone `default` (playful, clean, postable). Something new on screen every ~1.5s.

## Output
- Composition directory: `brag-output-2026-12-17-163000/composition/`
- Rendered video: `brag-output-2026-12-17-163000/brag.mp4`
- Format: landscape — `1920x1080`
- Duration: `18s` (12 beats × 1.5s)

## Source Material
- Project root: `c:\Users\admin\Documents\Timepass\GravityRank`
- Primary files read: `frontend/src/pages/HomePage.tsx`, `frontend/src/pages/ScanPage.tsx`, `frontend/src/components/StudioShell.tsx`, `frontend/src/components/Logo.tsx`, `frontend/src/index.css`
- Product name: `GravityRank`
- Tagline / strongest claim: `Rankings Designed To Evolve`
- Key UI or visual moment to recreate: `StudioShell` dark-glass shell (`#000000`, white pill navbar `Home / Product / Pricing / Blogs`, `G` logo mark), `HomePage` hero (`Rankings Designed To Evolve`, `Trusted by 2000+ Audits`, stat counters `<120ms` / `99.99%` / `24/7` / `2.4M`), `ScanPage` AI crawler readiness (`GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`) + AI Fix Generator `robots.txt` / `JSON-LD` code block.
- Copy that must appear verbatim:
  - `Rankings Designed To Evolve`
  - `Trusted by 2000+ Audits`
  - `Rank on Google and get recommended by ChatGPT, Perplexity, and Claude.`
  - `gravityrank.runs-on.dev`
  - `GravityRank`

## Creative Direction
- Tone preset: `default`
- Creative direction: fast punchy GEO demo, something new every 1.5s
- Interpretation: High energy through fast cuts and pops. Every line holds long enough to read. Crisp white-on-black Inter type, dark-glass surfaces.
- Angle: You can rank #1 on Google and still be invisible in ChatGPT; GravityRank audits AI engine visibility and writes the fix — fast.
- Hook: `Rank #1 on Google. Invisible in ChatGPT?`
- Outro / punchline: `GravityRank` + `gravityrank.runs-on.dev`
- Avoid: Generic SaaS language, bright neon clutter, unreadable micro-text, abstract filler, flashing text faster than readable.

## Visual Identity
- Background: `#000000`
- Text: `#ffffff` primary, `#8e8e8e` / `#a1a1aa` muted
- Accent: `#ffffff` pill buttons + `#34d399` / `#60a5fa` / `#fbbf24` / `#a78bfa` status dots
- Display font: `Inter, -apple-system, BlinkMacSystemFont, sans-serif`
- Body font: `Inter, -apple-system, BlinkMacSystemFont, sans-serif`
- Mono font: `JetBrains Mono, monospace`
- Visual references from the project: `StudioShell` floating white pill nav, `HomePage` dark-glass hero + stat grid, `ScanPage` pill-shaped scan bar + engine cards, `Logo.tsx` `G` arc mark.

## Storyboard
Use the storyboard in `brag-output-2026-12-17-163000/brag-plan.md` as the creative contract.

Scene summary:
1. Hook line 1 — 0.0–1.5s — "Rank #1 on Google."
2. Hook line 2 — 1.5–3.0s — "Invisible in ChatGPT?"
3. StudioShell header — 3.0–4.5s — G logo + white pill nav
4. Hero headline + CTA — 4.5–6.0s — "Rankings Designed To Evolve" + "Get Started"
5. Stat counters — 6.0–7.5s — 4 staggered counter pops
6. Scan bar + typing — 7.5–9.0s — `acme.io` types in
7. Run Audit click — 9.0–10.5s — button press
8. AI engine cards — 10.5–12.0s — 4 staggered cards + status dots
9. Fix card robots.txt — 12.0–13.5s — "AI Fix Generator" panel
10. JSON-LD snippet — 13.5–15.0s — copy-paste code block
11. G mark + wordmark — 15.0–16.5s — brand lockup slam
12. URL + tagline — 16.5–18.0s — final lockup hold

## Audio
- Audio role: energetic upbeat bed with crisp UI pops on every beat
- Audio arc: bed drives through, SFX on each scene change, chime on logo, fade-out final 1.5s
- Music: `assets/music/happy-beats-business-moves-vol-1-by-ende-dot-app.mp3` (most energetic track)
- Music treatment: start at 0s, volume ~0.35, fade-out over last 1.5s
- Music cue guidance: detect at composition via `hyperframes beats`; lock major pops to strong cues within ±0.15s
- Audio-reactive treatment: none
- Audio-coupled moments: hook lines, stat pops, scan appear, engine cards, fix card, logo chime
- SFX selection guidance: moderate, low HF risk; one pop per on-screen change; never stack rapid high-frequency clicks
- SFX analysis guidance: `brag` skill's `assets/sfx/sfx-analysis.md`
- Exact SFX choice: Hyperframes chooses filenames, timestamps, density, volume based on implemented animation
- Audio files: copy chosen music + SFX into `composition/assets/`

## Hyperframes Instructions
- Show at least one real UI, copy, or visual element from the source project (StudioShell nav, HomePage hero stats, ScanPage engine cards, robots.txt/JSON-LD fix).
- Keep all text readable in the final render — no text flashes faster than ~0.8s settled.
- Keep the video within 15-25 seconds (18s planned).
- Include the planned music/SFX layer (not disabled).
- Treat `/brag` audio notes as guidance, not a fixed cue sheet.
- Major reveals may move toward nearby strong cues within ~0.15s; smaller entrances align to nearby beat points within ~0.10s. Use 1-3 strong cue locks.
- Use SFX to support motion and interaction; honor fade-out and final logo chime.
- Run `hyperframes check` before render — it is brag's single gate.
- Keep creation and rendering local.

## Grounding factual claims
All names/numbers/capabilities on screen appear in the project (README, index.html JSON-LD, HomePage STATS, ScanPage engines). "Streamline your workflow" and similar invented generic claims are banned.

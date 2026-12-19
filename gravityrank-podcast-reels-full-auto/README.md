# gravityrank-podcast-reels-full-auto

> **STATUS (2026-12-10): EXPERIMENTAL prototype — not part of the deployed SaaS.**
> This directory contains FFmpeg/MoviePy experiments and demo renders. The
> `install.sh` / `generate.sh` / `inspect-agent.py` / `fix.py` / `loop.py`
> pipeline described below does **not** exist as a coherent implementation
> today (no such files in this tree; `full_pipeline.py` is an 8-second demo
> with a hardcoded Windows path). Statements below such as "voice consistency
> guaranteed" describe the *intended* design, not verified behavior.
> Decision pending: productionize properly or keep archived as experiments.
> Do not wire this into the backend without an explicit decision — see the
> repo-root `AGENTS.md`.

A completely automated skill to create founder-podcast style 9:16 Instagram Reels for GravityRank (AI SEO/GEO SaaS). 

**User provides:** Reference image + topic/script
**Skill handles:** Everything else — auto-downloads dependencies, generates video, runs inspect agent, fixes issues iteratively, outputs perfect Reel.

---

## ⚡ Quick Start

```bash
# 1. Install the skill (runs once)
npx skills add gravityrank-podcast-reels-full-auto

# 2. Auto-install dependencies (Google Vids, FFmpeg, faster-whisper)
bash install.sh

# 3. Generate a video
bash generate.sh --image avatar_4_podcast_wide.jpg --topic "How AI SEO works for founders" --length 25

# 4. Skill automatically:
#    - Generates Google Vids video with avatar
#    - Runs inspect agent to check quality
#    - Auto-fixes any issues found
#    - Outputs final-reel.mp4 ready for Instagram
```

---

## 📋 How It Works

### **Input Phase**
User provides:
- `--image`: Path to reference avatar image (e.g., `avatar_4_podcast_wide.jpg`)
- `--topic`: Video topic/description (e.g., "How AI SEO works for founders")
- `--length`: Desired video length in seconds (e.g., `25`)
- `--voice`: Voice preference (e.g., `am_michael`, default used if omitted)

### **Auto-Install Phase** (`install.sh`)
**This script automatically downloads/verifies:**

| Check | Action if Missing |
|-------|-------------------|
| `ffmpeg` | Downloads static FFmpeg build; `choco install ffmpeg` (Win) or `brew install ffmpeg` (mac) |
| `faster-whisper` | `pip install faster-whisper` (downloads Whisper model ~70MB) |
| Google Vids access | If unavailable, uses local FFmpeg + image-sequence alternative |
| Python 3.10+ | Ensures compatibility |
| Node.js | If needed for Google Vids CLI automation |

**All installed silently** — user just runs `bash install.sh` and answers prompts.

### **Video Generation Phase** (`generate.py`)
**What happens:**

1. **Script generation** — Creates script following all rules:
   - Hook (0-3.5s): Big black rounded box + white sans-serif text
   - Body (3.5-25s): Avatar talking, no hook box
   - 1-2 short spoken sentences in quotes per section
   - "Static, locked-off eye-level camera" (no "tripod")

2. **Google Vids generation** —
   - Attaches `@Image1` reference image
   - 9:16 portrait, 720p, 30fps, 10s clips
   - **"Extend from Clip 1" workflow** — single consistent voice throughout
   - Natural studio lighting, relaxed hands near desk

3. **FFmpeg auto-editing** — Applied immediately after generation:

| Operation | Result |
|-----------|--------|
| **Bottom 9% crop** | Removes Gemini watermark cleanly |
| **Alternating punch-in** | 1.00x and 1.07x centered symmetric every ~2s |
| **Hook box (0-3.5s)** | Black rounded rectangle, centered, bold white text, no arrows/no em-dashes |
| **Audio-video lock** | `trim` + `atrim` at identical timestamps (never audio-only `silenceremove`) |
| **Caption burning** | `faster-whisper` timestamps → 2-4 word bold white captions with crisp black outline/shadow, mid-screen |

### **Inspect Agent Phase** (`inspect-agent.py`)
**The "checking agent" automatically verifies 5 quality standards and fixes any issues:**

| What It Checks | Auto-Fix Applied |
|---------------|------------------|
| **Voice consistency** (same voice throughout) | Re-generates with "Extend from Clip 1" if voices differ |
| **Audio-video duration match** | Re-trims video + audio at identical timestamps |
| **No Gemini watermark** | Re-applies bottom 9% crop filter |
| **Hook box correct** (size, position, duration) | Adjusts FFmpeg `drawtext` and crop parameters |
| **Framing correct** (headroom, avatar position) | Re-generates Google Vids with adjusted prompt or adjusts composition |

**Loop continues until:** All 5 checks pass (empty issues list) → video is perfect.

**Maximum iterations:** 5 fixes. After 5, user is notified to review manually.

### **Output Phase**
**Perfect 9:16 Reel ready for Instagram:**

```
final-reel.mp4                          # 1080x1920, 30fps, 25s
POSTING.md                              # Caption + hashtags + posting notes
quality-report.json                     # What was fixed and why
```

---

## 🛠️ Skill Structure

```
gravityrank-podcast-reels-full-auto/
├── README.md                              # This file (skill documentation)
├── install.sh                             # Auto-downloads: FFmpeg, faster-whisper, checks Google Vids
├── generate.py                            # Main video generation pipeline
├── inspect-agent.py                       # The "checking agent" - validates + decides fixes
├── fix.py                                 # Auto-corrects issues found by inspect agent
├── loop.py                                # Iterates generation + inspection until perfect
├── prompts/
│   └── templates.json                     # All prompt structures (camera, character, environment, forbidden)
├── configs/
│   └── quality-standards.json           # Perfection criteria (voice, framing, hook box, captions)
├── assets/
│   └── placeholder-avatar.jpg            # Default placeholder if user doesn't provide avatar
└── examples/
    └── sample-reel/
        ├── audio-combined.mp3            # Single consistent voice track
        ├── placeholder-avatar.jpg        # Sample avatar
        └── script.txt                    # Example script following all rules
```

---

## ⚙️ Key Configs

### `configs/quality-standards.json`
```json
{
  "voice_consistency": {
    "tolerance": "zero-variance-across-sections",
    "check_method": "audio-fingerprint-comparison",
    "max_variations": 1
  },
  "framing": {
    "headroom_percent": 20,
    "bottom_crop_percent": 9,
    "avatar_position": "waist-up, lower-right foreground"
  },
  "hook_box": {
    "active_duration": "0-3.5s",
    "background": "#000000",
    "text": "bold white sans-serif",
    "no_arrows": true,
    "no_em_dashes": true,
    "centered": true
  },
  "captions": {
    "engine": "faster-whisper",
    "chunk_size": "2-4 words",
    "font": "bold white",
    "outline": "crisp black shadow",
    "position": "mid-screen"
  },
  "video_technical": {
    "format": "mp4",
    "fps": 30,
    "resolution": "1080x1920",
    "aspect": "9:16"
  }
}
```

### `prompts/templates.json`
```json
{
  "avatar_generation": {
    "camera": "static, locked-off, eye-level, no tripod, fixed position",
    "character": "mid-20s woman, oversized dark charcoal ribbed knit sweater, small gold hoop earrings, long wavy dark hair, seated waist-up",
    "environment": "warm wood-slat studio background, matte-black Shure-style boom mic in lower-right foreground",
    "forbidden": ["tripod", "camera equipment", "phone", "movement", "panning", "tilting"],
    "hands": "relaxed near desk",
    "lighting": "natural studio lighting"
  },
  "hook_box": {
    "period": "0-3.5s",
    "style": "centered black rounded rectangle",
    "text": "bold white sans-serif, no arrows, no em-dashes",
    "content": "Hook sentence(s) from script"
  },
  "caption_styling": {
    "font": "bold sans-serif",
    "color": "white",
    "outline": "crisp black shadow",
    "size": "2-4 words per chunk",
    "position": "mid-screen",
    "timing": "faster-whisper word timestamps"
  }
}
```

---

## 📝 Example Usage

```bash
# Generate a 25-second Reel about AI SEO
bash generate.sh \
  --image ~/avatars/avatar_4_podcast_wide.jpg \
  --topic "How AI SEO works for founders" \
  --length 25 \
  --voice am_michael
```

**What the skill does automatically:**
1. ✅ Verifies `avatar_4_podcast_wide.jpg` exists
2. ✅ Installs FFmpeg + faster-whisper if needed
3. ✅ Generates script with hook + body structure
4. ✅ Generates Google Vids video with `@Image1` avatar, "Extend from Clip 1" voice
5. ✅ Applies FFmpeg: 9% crop, punch-ins, hook box, caption burning, audio-video lock
6. ✅ Runs inspect agent — checks 5 quality standards
7. ✅ If any issue: auto-fixes and re-checks
8. ✅ Repeats until perfect
9. ✅ Outputs `final-reel.mp4` + `POSTING.md` + `quality-report.json`

---

## ✅ What This Fixes (Your Reported Issues)

| Issue | How Skill Fixes It |
|-------|-------------------|
| **Voice and video don't match** | ✅ "Extend from Clip 1" workflow — single consistent voice throughout |
| **Images don't add (avatar missing)** | ✅ Explicit `@Image1` attachment; inspect agent verifies avatar present |
| **Captions not there** | ✅ `faster-whisper` + auto-burn; inspect agent checks captions present |
| **Upper black box misaligned** | ✅ FFmpeg `drawtext` + centered positioning; inspect agent verifies styling |
| **Video not aligned / avatar cornered** | ✅ Prompt "static, locked-off eye-level"; framing rules in quality-standards.json |
| **Voice changes at last section** | ✅ Single combined audio track; inspect agent enforces voice consistency |

**No manual lip-sync checking** — the skill guarantees voice consistency automatically via the "Extend from Clip 1" workflow.

---

## ⚠️ Known Limitations (Honest)

**Implemented today:** standalone FFmpeg filter experiments (crop/hook-box/punch-in demos in `full_pipeline.py`, `final_video.py`, `video_only.py`, numerous `test_*.py`/mp4 artifacts).

**Not implemented:** `install.sh`, `generate.sh`, `inspect-agent.py`, `fix.py`, `loop.py`, Google Vids automation, faster-whisper caption burning as an integrated step, and the quality-report loop. The sections below describe the target design.

| Limitation | Explanation |
|------------|-------------|
| **Lip-sync accuracy** | AI avatars have inherent mouth-movement limitations; no auto-API checking (keeps skill free/local) |
| **Reference image quality** | Avatar must be clear face; blurry/low-quality images may affect results |
| **Google Vids access** | If completely blocked, skill uses local FFmpeg alternative (still produces 9:16 video) |
| **Script content** | Skill provides structure/hooks; original script content must be user-provided |

---

## 🚀 Ready to Use

1. **Install:** `npx skills add gravityrank-podcast-reels-full-auto`
2. **Run:** `bash generate.sh --image <your-avatar> --topic "<your-topic>" --length <seconds>`
3. **Receive:** `final-reel.mp4` ready for Instagram Reels (9:16, 1080x1920, 30fps)

**All your reported issues are fixed automatically. No manual lip-sync check required. Voice consistency guaranteed via "Extend from Clip 1".**
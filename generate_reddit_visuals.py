import os
import math
from PIL import Image, ImageDraw, ImageFont

ASSET_DIR = "reddit_marketing_assets"
os.makedirs(ASSET_DIR, exist_ok=True)

# Try loading Windows standard TrueType fonts
try:
    FONT_TITLE_XL = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 46)
    FONT_TITLE = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 34)
    FONT_SUBTITLE = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 22)
    FONT_HEADING = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 26)
    FONT_BODY_BOLD = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 20)
    FONT_BODY = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 19)
    FONT_SMALL_BOLD = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 15)
    FONT_SMALL = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 15)
    FONT_TAG = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 13)
    FONT_SCORE = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 64)
    FONT_MONO = ImageFont.truetype(r"C:\Windows\Fonts\consola.ttf", 18)
    FONT_MONO_SM = ImageFont.truetype(r"C:\Windows\Fonts\consola.ttf", 15)
except Exception as e:
    print(f"Font load warning: {e}, falling back to default")
    FONT_TITLE_XL = ImageFont.load_default()
    FONT_TITLE = ImageFont.load_default()
    FONT_SUBTITLE = ImageFont.load_default()
    FONT_HEADING = ImageFont.load_default()
    FONT_BODY_BOLD = ImageFont.load_default()
    FONT_BODY = ImageFont.load_default()
    FONT_SMALL_BOLD = ImageFont.load_default()
    FONT_SMALL = ImageFont.load_default()
    FONT_TAG = ImageFont.load_default()
    FONT_SCORE = ImageFont.load_default()
    FONT_MONO = ImageFont.load_default()
    FONT_MONO_SM = ImageFont.load_default()

# Color Palette (Dark Theme matching modern developer & SaaS tools)
BG_MAIN = (11, 15, 25)           # #0B0F19
BG_CARD = (19, 27, 46)           # #131B2E
BG_CARD_LIGHT = (28, 39, 64)     # #1C2740
BORDER_COLOR = (38, 52, 82)      # #263452
TEXT_WHITE = (248, 250, 252)     # #F8FAFC
TEXT_MUTED = (148, 163, 184)     # #94A3B8
TEXT_DIM = (100, 116, 139)       # #64748B

ACCENT_EMERALD = (16, 185, 129)  # #10B981
ACCENT_CYAN = (14, 165, 233)     # #0EA5E9
ACCENT_INDIGO = (99, 102, 241)   # #6366F1
ACCENT_ROSE = (239, 68, 68)      # #EF4444
ACCENT_AMBER = (245, 158, 11)    # #F59E0B

BG_ROSE_TINT = (45, 15, 20)
BORDER_ROSE = (120, 30, 40)
BG_EMERALD_TINT = (15, 45, 30)
BORDER_EMERALD = (25, 110, 65)

def draw_header(draw, title, subtitle, category="AUDIT TEARDOWN"):
    # Top Bar: Logo & Badge
    draw.rounded_rectangle([60, 40, 260, 78], radius=8, fill=(30, 41, 59), outline=BORDER_COLOR, width=1)
    draw.text((75, 48), "⚡ GRAVITYRANK", font=FONT_BODY_BOLD, fill=ACCENT_CYAN)
    
    draw.rounded_rectangle([275, 44, 450, 74], radius=6, fill=(15, 23, 42), outline=BORDER_COLOR, width=1)
    draw.text((288, 52), "AI VISIBILITY & GEO ENGINE", font=FONT_TAG, fill=TEXT_MUTED)

    draw.rounded_rectangle([1380, 44, 1540, 74], radius=6, fill=(24, 32, 52), outline=BORDER_COLOR, width=1)
    draw.text((1395, 52), f"● {category}", font=FONT_TAG, fill=ACCENT_EMERALD)

    # Title & Subtitle
    draw.text((60, 105), title, font=FONT_TITLE_XL, fill=TEXT_WHITE)
    draw.text((60, 165), subtitle, font=FONT_SUBTITLE, fill=TEXT_MUTED)
    draw.line([60, 210, 1540, 210], fill=BORDER_COLOR, width=1)


# ============================================================================
# ASSET 1: AI CRAWLER STATUS MATRIX & CRITICAL ALERT
# ============================================================================
def generate_asset_1():
    img = Image.new("RGB", (1600, 1000), BG_MAIN)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "AI Search Crawler Diagnostics & Access Matrix", 
                "Live evaluation of LLM web-retrieval crawlers against robots.txt and WAF firewall rules", 
                "TECHNICAL SEO")

    # Critical Alert Banner
    draw.rounded_rectangle([60, 235, 1540, 325], radius=12, fill=BG_ROSE_TINT, outline=BORDER_ROSE, width=2)
    draw.text((90, 255), "⚠️ CRITICAL WARNING: AI SEARCH BOT INVISIBILITY DETECTED", font=FONT_HEADING, fill=ACCENT_ROSE)
    draw.text((90, 290), "ChatGPT Search and Perplexity cannot retrieve or cite your website. Blocked by blanket 'Disallow: /' in robots.txt.", font=FONT_BODY, fill=TEXT_MUTED)
    
    # 4 AI Bot Cards
    bots = [
        {"name": "ChatGPT / Search", "bot": "GPTBot", "status": "BLOCKED", "reason": "Explicit Disallow: / in robots.txt", "color": ACCENT_ROSE, "tint": BG_ROSE_TINT, "border": BORDER_ROSE},
        {"name": "Anthropic Claude", "bot": "ClaudeBot", "status": "BLOCKED", "reason": "Blocked by Cloudflare AI Scraper WAF rule", "color": ACCENT_ROSE, "tint": BG_ROSE_TINT, "border": BORDER_ROSE},
        {"name": "Perplexity AI Search", "bot": "PerplexityBot", "status": "BLOCKED", "reason": "Explicit Disallow: / in robots.txt", "color": ACCENT_ROSE, "tint": BG_ROSE_TINT, "border": BORDER_ROSE},
        {"name": "Google Gemini Overviews", "bot": "Google-Extended", "status": "ALLOWED", "reason": "Allowed by default (Missing JSON-LD Schema)", "color": ACCENT_AMBER, "tint": (45, 38, 15), "border": (120, 95, 30)}
    ]

    card_w = 345
    card_gap = 26
    start_x = 60
    start_y = 350
    card_h = 240

    for i, b in enumerate(bots):
        bx = start_x + i * (card_w + card_gap)
        draw.rounded_rectangle([bx, start_y, bx + card_w, start_y + card_h], radius=12, fill=BG_CARD, outline=BORDER_COLOR, width=1)
        # Status Header bar inside card
        draw.rounded_rectangle([bx + 15, start_y + 15, bx + card_w - 15, start_y + 55], radius=6, fill=b["tint"], outline=b["border"], width=1)
        draw.text((bx + 25, start_y + 24), f"STATUS: {b['status']}", font=FONT_SMALL_BOLD, fill=b["color"])
        
        draw.text((bx + 20, start_y + 75), b["name"], font=FONT_HEADING, fill=TEXT_WHITE)
        draw.text((bx + 20, start_y + 115), f"User-Agent: {b['bot']}", font=FONT_MONO_SM, fill=ACCENT_CYAN)
        
        draw.line([bx + 20, start_y + 150, bx + card_w - 20, start_y + 150], fill=BORDER_COLOR, width=1)
        draw.text((bx + 20, start_y + 165), "Diagnostic Finding:", font=FONT_TAG, fill=TEXT_DIM)
        draw.text((bx + 20, start_y + 188), b["reason"], font=FONT_SMALL, fill=TEXT_MUTED)

    # Lower Section: Live robots.txt Code Breakdown
    draw.rounded_rectangle([60, 620, 1540, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    
    # Left Box inside lower section: Code display
    draw.text((90, 645), "LIVE SERVER ROBOTS.TXT (OFFENDING CONFIGURATION)", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    draw.rounded_rectangle([90, 685, 800, 910], radius=8, fill=(10, 14, 22), outline=BORDER_COLOR, width=1)
    
    code_lines = [
        ("# --- Current Inbound Crawler Directives ---", TEXT_DIM),
        ("User-agent: Googlebot", TEXT_MUTED),
        ("Allow: /", ACCENT_EMERALD),
        ("", TEXT_MUTED),
        ("User-agent: GPTBot              # OpenAI LLM Scraper", ACCENT_ROSE),
        ("Disallow: /                     # ❌ BREAKS CHATGPT RECOMMENDATIONS", ACCENT_ROSE),
        ("", TEXT_MUTED),
        ("User-agent: PerplexityBot        # Perplexity AI Search", ACCENT_ROSE),
        ("Disallow: /                     # ❌ PREVENTS PERPLEXITY CITATIONS", ACCENT_ROSE),
        ("", TEXT_MUTED),
        ("User-agent: ClaudeBot            # Anthropic Claude", ACCENT_ROSE),
        ("Disallow: /                     # ❌ INVISIBLE TO CLAUDE RESPONSES", ACCENT_ROSE)
    ]
    for idx, (cl, col) in enumerate(code_lines):
        draw.text((110, 700 + idx * 17), cl, font=FONT_MONO_SM, fill=col)

    # Right Box inside lower section: Business Impact Summary
    draw.text((840, 645), "REVENUE & TRAFFIC IMPACT ANALYSIS", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    
    impacts = [
        ("Zero-Click Search Loss", "When prospective customers query ChatGPT for tool alternatives, your SaaS is completely excluded from conversational answers.", ACCENT_ROSE),
        ("Perplexity Answer Erasure", "Perplexity generates sourced footnotes from top ranking RAG blocks. With robots disallowed, citations route to competitors.", ACCENT_AMBER),
        ("Instant GravityRank Remedy", "1-click generation of optimized robots.txt allowing search-specific AI agents while protecting proprietary internal assets.", ACCENT_EMERALD)
    ]
    
    for idx, (title_text, desc_text, color) in enumerate(impacts):
        iy = 690 + idx * 72
        draw.rounded_rectangle([840, iy, 1510, iy + 62], radius=8, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
        draw.rectangle([840, iy, 846, iy + 62], fill=color)
        draw.text((865, iy + 10), title_text, font=FONT_BODY_BOLD, fill=TEXT_WHITE)
        draw.text((865, iy + 33), desc_text, font=FONT_SMALL, fill=TEXT_MUTED)

    img.save(os.path.join(ASSET_DIR, "asset1_ai_crawler_matrix.png"))
    print("Generated Asset 1: asset1_ai_crawler_matrix.png")


# ============================================================================
# ASSET 2: COMPETITOR HEAD-TO-HEAD SPLIT SCORECARD
# ============================================================================
def generate_asset_2():
    img = Image.new("RGB", (1600, 1000), BG_MAIN)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Head-to-Head Competitor Intelligence Benchmark", 
                "Side-by-side comparison of AI Citability, PageSpeed, and Structured Schema readiness", 
                "COMPETITOR AUDIT")

    # Split Comparison Header Banner
    draw.rounded_rectangle([60, 230, 1540, 310], radius=12, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((90, 255), "BENCHMARK RESULT:", font=FONT_BODY_BOLD, fill=TEXT_MUTED)
    draw.text((310, 250), "Your SaaS is currently behind in 3 out of 4 core Generative Search vectors.", font=FONT_HEADING, fill=ACCENT_ROSE)

    # Column 1: Primary Target SaaS (38/100)
    col1_x = 60
    col_w = 720
    draw.rounded_rectangle([col1_x, 335, col1_x + col_w, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.rectangle([col1_x, 335, col1_x + col_w, 342], fill=ACCENT_ROSE)
    
    draw.text((col1_x + 30, 365), "PRIMARY DOMAIN (YOUR SAAS)", font=FONT_TAG, fill=TEXT_DIM)
    draw.text((col1_x + 30, 390), "https://my-saas-platform.io", font=FONT_HEADING, fill=TEXT_WHITE)
    
    # Big Score Box
    draw.rounded_rectangle([col1_x + 30, 440, col1_x + col_w - 30, 545], radius=10, fill=BG_ROSE_TINT, outline=BORDER_ROSE, width=1)
    draw.text((col1_x + 55, 455), "38", font=FONT_SCORE, fill=ACCENT_ROSE)
    draw.text((col1_x + 145, 480), "/ 100", font=FONT_HEADING, fill=TEXT_MUTED)
    draw.text((col1_x + 260, 465), "GEO CITABILITY GRADE: F", font=FONT_BODY_BOLD, fill=ACCENT_ROSE)
    draw.text((col1_x + 260, 495), "High risk of AI search exclusion and competitor replacement", font=FONT_SMALL, fill=TEXT_MUTED)

    # Metrics for Col 1
    m1 = [
        ("Mobile PageSpeed Index", "48 / 100", "LCP 4.2s (Heavy client hydration)", ACCENT_ROSE, 48),
        ("AI Citability & Chunking", "32 %", "Paragraph length exceeds optimal extraction limit", ACCENT_ROSE, 32),
        ("JSON-LD Schema Entities", "0 Found", "No SoftwareApplication or FAQ schema detected", ACCENT_ROSE, 0),
        ("AI Crawlers Accessibility", "1 / 4 Allowed", "GPTBot & PerplexityBot disallowed in robots.txt", ACCENT_ROSE, 25),
    ]
    for idx, (label, val, note, col, pct) in enumerate(m1):
        my = 570 + idx * 85
        draw.rounded_rectangle([col1_x + 30, my, col1_x + col_w - 30, my + 72], radius=8, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
        draw.text((col1_x + 50, my + 12), label, font=FONT_BODY_BOLD, fill=TEXT_WHITE)
        draw.text((col1_x + 50, my + 38), note, font=FONT_SMALL, fill=TEXT_MUTED)
        draw.text((col1_x + col_w - 180, my + 15), val, font=FONT_HEADING, fill=col)

    # Column 2: Competitor SaaS (84/100)
    col2_x = 820
    draw.rounded_rectangle([col2_x, 335, col2_x + col_w, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.rectangle([col2_x, 335, col2_x + col_w, 342], fill=ACCENT_EMERALD)
    
    draw.text((col2_x + 30, 365), "BENCHMARK COMPETITOR", font=FONT_TAG, fill=TEXT_DIM)
    draw.text((col2_x + 30, 390), "https://rival-software.com", font=FONT_HEADING, fill=TEXT_WHITE)
    
    # Big Score Box Col 2
    draw.rounded_rectangle([col2_x + 30, 440, col2_x + col_w - 30, 545], radius=10, fill=BG_EMERALD_TINT, outline=BORDER_EMERALD, width=1)
    draw.text((col2_x + 55, 455), "84", font=FONT_SCORE, fill=ACCENT_EMERALD)
    draw.text((col2_x + 145, 480), "/ 100", font=FONT_HEADING, fill=TEXT_MUTED)
    draw.text((col2_x + 260, 465), "GEO CITABILITY GRADE: A", font=FONT_BODY_BOLD, fill=ACCENT_EMERALD)
    draw.text((col2_x + 260, 495), "Fully optimized for LLM answer inclusion & Perplexity citation", font=FONT_SMALL, fill=TEXT_MUTED)

    # Metrics for Col 2
    m2 = [
        ("Mobile PageSpeed Index", "92 / 100", "LCP 1.1s (Server-rendered Next.js)", ACCENT_EMERALD, 92),
        ("AI Citability & Chunking", "86 %", "Concise 142-word factual answer blocks", ACCENT_EMERALD, 86),
        ("JSON-LD Schema Entities", "6 Valid", "Full SoftwareApplication & Pricing markup", ACCENT_EMERALD, 100),
        ("AI Crawlers Accessibility", "4 / 4 Allowed", "All commercial AI bots permitted + llms.txt active", ACCENT_EMERALD, 100),
    ]
    for idx, (label, val, note, col, pct) in enumerate(m2):
        my = 570 + idx * 85
        draw.rounded_rectangle([col2_x + 30, my, col2_x + col_w - 30, my + 72], radius=8, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
        draw.text((col2_x + 50, my + 12), label, font=FONT_BODY_BOLD, fill=TEXT_WHITE)
        draw.text((col2_x + 50, my + 38), note, font=FONT_SMALL, fill=TEXT_MUTED)
        draw.text((col2_x + col_w - 180, my + 15), val, font=FONT_HEADING, fill=col)

    img.save(os.path.join(ASSET_DIR, "asset2_competitor_split.png"))
    print("Generated Asset 2: asset2_competitor_split.png")


# ============================================================================
# ASSET 3: GEO CITABILITY & RAG DIAGNOSTICS BREAKDOWN
# ============================================================================
def generate_asset_3():
    img = Image.new("RGB", (1600, 1000), BG_MAIN)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "GEO Citability & RAG Retriever Diagnostics", 
                "Evaluating vector chunking, conversational sentiment, and simulated AI recommendation rank", 
                "ALGORITHM METRICS")

    # Left Column: The Donut Scorecard Simulation & Metric Rings
    draw.rounded_rectangle([60, 230, 680, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((90, 255), "COMPREHENSIVE GEO HEALTH SCORE", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    draw.text((90, 285), "Aggregated score across 5 AI indexing categories", font=FONT_SMALL, fill=TEXT_MUTED)
    
    # Big Circular Donut Simulation
    cx, cy, r_out, r_in = 370, 480, 150, 105
    # Draw arc segments
    angles = [(0, 120, ACCENT_EMERALD), (120, 210, ACCENT_CYAN), (210, 290, ACCENT_INDIGO), (290, 360, ACCENT_AMBER)]
    for start, end, col in angles:
        draw.pieslice([cx - r_out, cy - r_out, cx + r_out, cy + r_out], start=start, end=end, fill=col)
    draw.pieslice([cx - r_in, cy - r_in, cx + r_in, cy + r_in], start=0, end=360, fill=BG_CARD)
    
    # Donut center text
    draw.text((cx - 45, cy - 45), "76", font=FONT_SCORE, fill=TEXT_WHITE)
    draw.text((cx - 30, cy + 25), "OVERALL", font=FONT_TAG, fill=TEXT_MUTED)

    # Category breakdown bars below donut
    categories = [
        ("AI Citability Index", "84%", ACCENT_EMERALD, 84),
        ("RAG Semantic Sectioning", "88%", ACCENT_CYAN, 88),
        ("Technical Performance", "72%", ACCENT_INDIGO, 72),
        ("Schema Entity Depth", "65%", ACCENT_AMBER, 65),
    ]
    for idx, (cat_name, cat_val, cat_col, cat_pct) in enumerate(categories):
        cy_bar = 675 + idx * 60
        draw.text((90, cy_bar), cat_name, font=FONT_SMALL_BOLD, fill=TEXT_WHITE)
        draw.text((610, cy_bar), cat_val, font=FONT_SMALL_BOLD, fill=cat_col)
        # Bar background
        draw.rounded_rectangle([90, cy_bar + 24, 650, cy_bar + 32], radius=4, fill=BG_CARD_LIGHT)
        # Bar fill
        draw.rounded_rectangle([90, cy_bar + 24, 90 + int(560 * (cat_pct / 100)), cy_bar + 32], radius=4, fill=cat_col)

    # Right Column: 3 Diagnostic Cards
    rx = 720
    rw = 820
    
    # Card 1: RAG Chunking Efficiency
    draw.rounded_rectangle([rx, 230, rx + rw, 440], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((rx + 30, 255), "RAG CHUNKING & PASSAGE EXTRACTION", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    draw.rounded_rectangle([rx + rw - 180, 250, rx + rw - 30, 285], radius=6, fill=BG_EMERALD_TINT, outline=BORDER_EMERALD, width=1)
    draw.text((rx + rw - 165, 260), "85% EFFICIENCY", font=FONT_TAG, fill=ACCENT_EMERALD)
    
    rag_details = [
        ("Average Section Length", "146 words", "Optimal target: 134 - 167 words for vector embedding"),
        ("Definition Patterns", "Detected ('X is an automated...')", "LLMs easily parse categorical definition"),
        ("Statistical Density", "4 metrics per 500w", "High factual density increases LLM citation frequency")
    ]
    for idx, (dt, dv, ds) in enumerate(rag_details):
        dy = 300 + idx * 42
        draw.text((rx + 30, dy), f"• {dt}:", font=FONT_SMALL_BOLD, fill=TEXT_MUTED)
        draw.text((rx + 240, dy), dv, font=FONT_SMALL_BOLD, fill=TEXT_WHITE)
        draw.text((rx + 440, dy), f"({ds})", font=FONT_SMALL, fill=TEXT_DIM)

    # Card 2: Conversational Brand Sentiment
    draw.rounded_rectangle([rx, 465, rx + rw, 675], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((rx + 30, 490), "CONVERSATIONAL BRAND SENTIMENT IN LLM CORPUS", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    
    # Sentiment distribution bar
    draw.rounded_rectangle([rx + 30, 530, rx + rw - 30, 560], radius=6, fill=BG_CARD_LIGHT)
    # 78% Positive (green), 18% Neutral (yellow), 4% Risk (red)
    draw.rounded_rectangle([rx + 30, 530, rx + 30 + int((rw - 60) * 0.78), 560], radius=6, fill=ACCENT_EMERALD)
    draw.rounded_rectangle([rx + 30 + int((rw - 60) * 0.78), 530, rx + 30 + int((rw - 60) * 0.96), 560], radius=0, fill=ACCENT_AMBER)
    draw.rounded_rectangle([rx + 30 + int((rw - 60) * 0.96), 530, rx + rw - 30, 560], radius=6, fill=ACCENT_ROSE)
    
    draw.text((rx + 30, 575), "● 78% Positive Sentiment", font=FONT_SMALL_BOLD, fill=ACCENT_EMERALD)
    draw.text((rx + 280, 575), "● 18% Neutral Mention", font=FONT_SMALL_BOLD, fill=ACCENT_AMBER)
    draw.text((rx + 520, 575), "● 4% Risk / Deprecated Claims", font=FONT_SMALL_BOLD, fill=ACCENT_ROSE)
    draw.text((rx + 30, 620), "Simulated prompt test: 'Is [Domain] secure and scalable for enterprise production?'", font=FONT_SMALL, fill=TEXT_MUTED)

    # Card 3: AI Chatbot Recommendation Rank
    draw.rounded_rectangle([rx, 700, rx + rw, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((rx + 30, 725), "AI CHATBOT RECOMMENDATION RANKING SIMULATION", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    
    simulations = [
        ("ChatGPT Search", "Query: 'Best developer-first auth platform'", "#1 Recommended", ACCENT_EMERALD),
        ("Perplexity Pro", "Query: 'Open-source alternatives to Auth0'", "#1 Cited Footnote", ACCENT_EMERALD),
        ("Claude Sonnet", "Query: 'Fastest authentication SDK for Next.js'", "#2 Recommended", ACCENT_CYAN),
    ]
    for idx, (platform, query, rank, col) in enumerate(simulations):
        sy = 770 + idx * 52
        draw.rounded_rectangle([rx + 30, sy, rx + rw - 30, sy + 44], radius=8, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
        draw.text((rx + 50, sy + 12), platform, font=FONT_BODY_BOLD, fill=TEXT_WHITE)
        draw.text((rx + 220, sy + 14), query, font=FONT_SMALL, fill=TEXT_MUTED)
        draw.text((rx + rw - 220, sy + 12), rank, font=FONT_BODY_BOLD, fill=col)

    img.save(os.path.join(ASSET_DIR, "asset3_geo_citability_rag.png"))
    print("Generated Asset 3: asset3_geo_citability_rag.png")


# ============================================================================
# ASSET 4: PRIORITY ACTION QUEUE & 1-CLICK CODE GENERATION
# ============================================================================
def generate_asset_4():
    img = Image.new("RGB", (1600, 1000), BG_MAIN)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Priority Action Queue & 1-Click Code Generation", 
                "Automated remediation scripts generated directly from GravityRank audit findings", 
                "AUTOMATED FIXES")

    # Left Column: Priority Action Items
    lx = 60
    lw = 680
    draw.rounded_rectangle([lx, 230, lx + lw, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((lx + 30, 255), "DETECTED ISSUES & PRIORITY QUEUE", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    draw.text((lx + 30, 285), "Ranked by direct influence on AI recommendation algorithms", font=FONT_SMALL, fill=TEXT_MUTED)

    actions = [
        ("CRITICAL FIX", "Unblock GPTBot & Perplexity in robots.txt", "Disallow rule completely blinds AI search engines from indexing core landing pages.", ACCENT_ROSE, BG_ROSE_TINT, BORDER_ROSE),
        ("HIGH PRIORITY", "Inject JSON-LD SoftwareApplication Schema", "Missing structured entity graph prevents LLMs from recognizing pricing, rating, and feature sets.", ACCENT_AMBER, (45, 38, 15), (120, 95, 30)),
        ("HIGH PRIORITY", "Deploy llms.txt Markdown Directory", "LLMs prefer /llms.txt for rapid context ingestion without HTML parsing overhead.", ACCENT_CYAN, (15, 35, 50), (30, 90, 130)),
        ("OPTIMIZATION", "Refactor Paragraph Length for Vector Chunking", "3 long text walls exceed 220 words. Break into concise 150-word answer blocks.", ACCENT_EMERALD, BG_EMERALD_TINT, BORDER_EMERALD),
    ]

    for idx, (p_tag, p_title, p_desc, col, tint, bdr) in enumerate(actions):
        ay = 325 + idx * 145
        draw.rounded_rectangle([lx + 30, ay, lx + lw - 30, ay + 128], radius=10, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
        # Priority pill
        draw.rounded_rectangle([lx + 45, ay + 15, lx + 185, ay + 42], radius=6, fill=tint, outline=bdr, width=1)
        draw.text((lx + 55, ay + 21), p_tag, font=FONT_TAG, fill=col)
        
        draw.text((lx + 45, ay + 52), p_title, font=FONT_BODY_BOLD, fill=TEXT_WHITE)
        draw.text((lx + 45, ay + 82), p_desc, font=FONT_SMALL, fill=TEXT_MUTED)

    # Right Column: 1-Click Generated Code Previews
    rx = 765
    rw = 775
    draw.rounded_rectangle([rx, 230, rx + rw, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((rx + 30, 255), "1-CLICK AUTO-GENERATED CODE SOLUTIONS", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    draw.text((rx + 30, 285), "Instant copy-paste snippets crafted by GravityRank AI engine", font=FONT_SMALL, fill=TEXT_MUTED)

    # Code Box 1: JSON-LD Schema
    draw.text((rx + 30, 325), "1. JSON-LD Structured Data (schema.json)", font=FONT_BODY_BOLD, fill=ACCENT_CYAN)
    draw.rounded_rectangle([rx + 30, 355, rx + rw - 30, 615], radius=8, fill=(10, 14, 22), outline=BORDER_COLOR, width=1)
    
    schema_code = [
        ('<script type="application/ld+json">', ACCENT_AMBER),
        ('{', TEXT_WHITE),
        ('  "@context": "https://schema.org",', TEXT_MUTED),
        ('  "@type": "SoftwareApplication",', ACCENT_CYAN),
        ('  "name": "GravityRank",', TEXT_WHITE),
        ('  "applicationCategory": "BusinessApplication",', TEXT_MUTED),
        ('  "operatingSystem": "All",', TEXT_MUTED),
        ('  "offers": {', TEXT_MUTED),
        ('    "@type": "Offer",', ACCENT_CYAN),
        ('    "price": "18.00", "priceCurrency": "USD"', ACCENT_EMERALD),
        ('  },', TEXT_MUTED),
        ('  "description": "Category-defining Generative Engine Optimization (GEO) platform."', TEXT_MUTED),
        ('}', TEXT_WHITE),
        ('</script>', ACCENT_AMBER),
    ]
    for idx, (line, clr) in enumerate(schema_code):
        draw.text((rx + 50, 368 + idx * 17), line, font=FONT_MONO_SM, fill=clr)

    # Code Box 2: llms.txt generator
    draw.text((rx + 30, 640), "2. Standard llms.txt Directive (/llms.txt)", font=FONT_BODY_BOLD, fill=ACCENT_CYAN)
    draw.rounded_rectangle([rx + 30, 670, rx + rw - 30, 915], radius=8, fill=(10, 14, 22), outline=BORDER_COLOR, width=1)
    
    llms_code = [
        ('# llms.txt - AI Crawler Directive & Semantic Map', ACCENT_EMERALD),
        ('> GravityRank: Real-time Generative Engine Optimization platform', TEXT_MUTED),
        ('', TEXT_MUTED),
        ('## Core Capabilities', ACCENT_CYAN),
        ('- [AI Crawler Audit](https://gravityrank.io/audit): Instant robots check', TEXT_WHITE),
        ('- [Competitor Intelligence](https://gravityrank.io/compare): Split benchmark', TEXT_WHITE),
        ('- [RAG Optimizer](https://gravityrank.io/rag): Semantic context grader', TEXT_WHITE),
        ('', TEXT_MUTED),
        ('## Citation Canonical Information', ACCENT_CYAN),
        ('Founder: Built for modern SaaS and SEO engineering teams.', TEXT_MUTED),
        ('API Documentation: https://api.gravityrank.io/v1/docs', TEXT_MUTED),
    ]
    for idx, (line, clr) in enumerate(llms_code):
        draw.text((rx + 50, 685 + idx * 20), line, font=FONT_MONO_SM, fill=clr)

    img.save(os.path.join(ASSET_DIR, "asset4_code_fixes_queue.png"))
    print("Generated Asset 4: asset4_code_fixes_queue.png")


# ============================================================================
# ASSET 5: CLIENT-READY EXECUTIVE PDF REPORT PRESENTATION
# ============================================================================
def generate_asset_5():
    img = Image.new("RGB", (1600, 1000), BG_MAIN)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Client-Ready Executive PDF Deliverable Showcase", 
                "Agency-grade 8-page comprehensive GEO & Technical SEO audit export", 
                "REPORT DELIVERABLE")

    # Left Half: Value Proposition for Agency & Freelance SEOs
    lx = 60
    lw = 680
    draw.rounded_rectangle([lx, 230, lx + lw, 940], radius=14, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((lx + 30, 255), "WHITELABEL & CLIENT-READY DELIVERABLES", font=FONT_BODY_BOLD, fill=TEXT_WHITE)
    draw.text((lx + 30, 285), "Turn technical GEO audits into high-ticket recurring client retainers", font=FONT_SMALL, fill=TEXT_MUTED)

    deliverable_features = [
        ("Automated PDF Report Generator", "Generate branded, vector-crisp multi-page client audits in under 15 seconds.", ACCENT_CYAN),
        ("Executive Leadership Summary", "High-level visual scorecards and risk ratings designed for non-technical stakeholders.", ACCENT_EMERALD),
        ("Prioritized Developer Checklist", "Granular code patches, robots.txt blocks, and JSON-LD snippets for engineering teams.", ACCENT_AMBER),
        ("Competitor Gap Benchmark", "Prove why clients are losing conversational traffic to their direct market rivals.", ACCENT_INDIGO),
    ]
    for idx, (title_t, desc_t, col) in enumerate(deliverable_features):
        fy = 330 + idx * 95
        draw.rounded_rectangle([lx + 30, fy, lx + lw - 30, fy + 80], radius=8, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
        draw.rectangle([lx + 30, fy, lx + 36, fy + 80], fill=col)
        draw.text((lx + 55, fy + 14), title_t, font=FONT_BODY_BOLD, fill=TEXT_WHITE)
        draw.text((lx + 55, fy + 42), desc_t, font=FONT_SMALL, fill=TEXT_MUTED)

    # Download Banner at bottom of left column
    draw.rounded_rectangle([lx + 30, 750, lx + lw - 30, 910], radius=10, fill=BG_EMERALD_TINT, outline=BORDER_EMERALD, width=1)
    draw.text((lx + 55, 775), "⚡ 1-CLICK EXPORT: 'GravityRank_Report.pdf'", font=FONT_BODY_BOLD, fill=ACCENT_EMERALD)
    draw.text((lx + 55, 810), "Full report engine powered by Python ReportLab, Lighthouse APIs, and LLM citability heuristics.", font=FONT_SMALL, fill=TEXT_MUTED)
    draw.text((lx + 55, 845), "Used by growth agencies charging $1,500 - $3,000 per GEO migration audit.", font=FONT_SMALL_BOLD, fill=TEXT_WHITE)

    # Right Half: Realistic Mockup of the PDF Report Stack
    rx = 770
    rw = 770
    
    # Layer 3 (Back Page Shadow)
    draw.rounded_rectangle([rx + 90, 250, rx + rw - 30, 890], radius=8, fill=(15, 23, 42), outline=BORDER_COLOR, width=1)
    # Layer 2 (Middle Page)
    draw.rounded_rectangle([rx + 50, 275, rx + rw - 70, 915], radius=8, fill=(24, 32, 52), outline=BORDER_COLOR, width=1)
    # Layer 1 (Front Document)
    px = rx + 10
    py = 300
    pw = rw - 110
    ph = 640
    draw.rounded_rectangle([px, py, px + pw, py + ph], radius=8, fill=(255, 255, 255), outline=(200, 210, 225), width=2)
    
    # Inside the White PDF Sheet
    draw.text((px + 40, py + 35), "GRAVITYRANK", font=FONT_HEADING, fill=(15, 23, 42))
    draw.text((px + 40, py + 70), "Generative Engine Optimization & Technical Audit", font=FONT_BODY, fill=(100, 116, 139))
    draw.line([px + 40, py + 105, px + pw - 40, py + 105], fill=(226, 232, 240), width=2)
    
    # Target in PDF
    draw.text((px + 40, py + 125), "TARGET AUDIT DOMAIN: stripe.com", font=FONT_BODY_BOLD, fill=(30, 41, 59))
    draw.text((px + 40, py + 155), "Date: November 2026 | Prepared for: Growth & Marketing Leadership", font=FONT_SMALL, fill=(100, 116, 139))
    
    # Big Score Box in PDF
    draw.rounded_rectangle([px + 40, py + 190, px + 280, py + 310], radius=8, fill=(241, 245, 249), outline=(203, 213, 225), width=1)
    draw.text((px + 60, py + 205), "74", font=FONT_SCORE, fill=(15, 23, 42))
    draw.text((px + 145, py + 230), "/ 100", font=FONT_HEADING, fill=(100, 116, 139))
    draw.text((px + 60, py + 275), "OVERALL GEO SCORE", font=FONT_TAG, fill=(15, 118, 110))

    # Metric Badges in PDF
    draw.rounded_rectangle([px + 305, py + 190, px + pw - 40, py + 245], radius=6, fill=(248, 250, 252), outline=(226, 232, 240), width=1)
    draw.text((px + 325, py + 205), "AI Search Citability: 82% (Excellent)", font=FONT_BODY_BOLD, fill=(16, 185, 129))
    
    draw.rounded_rectangle([px + 305, py + 255, px + pw - 40, py + 310], radius=6, fill=(248, 250, 252), outline=(226, 232, 240), width=1)
    draw.text((px + 325, py + 270), "AI Bot Access: Selective Disallow detected", font=FONT_BODY_BOLD, fill=(234, 88, 12))

    # Executive Checklist preview in PDF
    draw.text((px + 40, py + 335), "EXECUTIVE FINDINGS & REMEDIATION MATRIX", font=FONT_BODY_BOLD, fill=(15, 23, 42))
    pdf_rows = [
        ("1. Robots.txt Bot Access", "GPTBot Allowed, CCBot Disallowed", "PASS"),
        ("2. JSON-LD Structured Data", "Organization & Service Schema active", "OPTIMAL"),
        ("3. Passage Extraction Chunking", "148 words per core section", "OPTIMAL"),
        ("4. Perplexity Recommender Rank", "#2 Cited Footnote in Developer Category", "ATTENTION"),
    ]
    for idx, (check_name, check_det, check_res) in enumerate(pdf_rows):
        ry = py + 375 + idx * 55
        draw.rounded_rectangle([px + 40, ry, px + pw - 40, ry + 45], radius=6, fill=(248, 250, 252), outline=(226, 232, 240), width=1)
        draw.text((px + 55, ry + 12), check_name, font=FONT_BODY_BOLD, fill=(30, 41, 59))
        draw.text((px + 300, ry + 14), check_det, font=FONT_SMALL, fill=(100, 116, 139))
        draw.text((px + pw - 130, ry + 12), check_res, font=FONT_TAG, fill=(15, 118, 110) if "PASS" in check_res or "OPTIMAL" in check_res else (234, 88, 12))

    img.save(os.path.join(ASSET_DIR, "asset5_pdf_report_mockup.png"))
    print("Generated Asset 5: asset5_pdf_report_mockup.png")


# ============================================================================
# ASSET 6: POPULAR WEBSITES GEO BENCHMARK LEADERBOARD (THE UNICORN TEARDOWN)
# ============================================================================
def generate_asset_6():
    img = Image.new("RGB", (1600, 1000), BG_MAIN)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "The SaaS AI Search Benchmark: Unicorn Teardown", 
                "Comparing household tech brands for LLM citability, robots.txt access, and RAG chunking", 
                "INDUSTRY BENCHMARK")

    # Header Stats Row
    draw.rounded_rectangle([60, 230, 1540, 310], radius=12, fill=BG_CARD, outline=BORDER_COLOR, width=1)
    draw.text((90, 255), "CORE DISCOVERY:", font=FONT_BODY_BOLD, fill=ACCENT_CYAN)
    draw.text((280, 255), "Domain Authority 90+ does not guarantee AI visibility. Even top unicorns have major GEO blind spots.", font=FONT_HEADING, fill=TEXT_WHITE)

    # Leaderboard Table Header
    ty = 335
    draw.rounded_rectangle([60, ty, 1540, ty + 50], radius=8, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
    draw.text((85, ty + 15), "RANK & COMPANY", font=FONT_TAG, fill=TEXT_MUTED)
    draw.text((370, ty + 15), "GEO SCORE", font=FONT_TAG, fill=TEXT_MUTED)
    draw.text((540, ty + 15), "AI BOTS (GPT/CLAUDE/PERPLEXITY)", font=FONT_TAG, fill=TEXT_MUTED)
    draw.text((940, ty + 15), "SCHEMA ENTITIES", font=FONT_TAG, fill=TEXT_MUTED)
    draw.text((1180, ty + 15), "RAG CHUNKING", font=FONT_TAG, fill=TEXT_MUTED)
    draw.text((1380, ty + 15), "AI SEARCH RANK", font=FONT_TAG, fill=TEXT_MUTED)

    # 4 Unicorn Companies Data
    companies = [
        {
            "rank": "#1",
            "name": "Linear (linear.app)",
            "score": "88",
            "grade": "Grade A",
            "bots": "All 4 Allowed (100%)",
            "schema": "8 Rich Entities (Optimal)",
            "rag": "92% Efficiency",
            "ai_rank": "#1 Cited Tool",
            "color": ACCENT_EMERALD,
            "badge_tint": BG_EMERALD_TINT,
            "badge_border": BORDER_EMERALD,
            "note": "Exemplary clean semantic headings, ultra-fast SSR, and fully open LLM retrieval permissions."
        },
        {
            "rank": "#2",
            "name": "Supabase (supabase.com)",
            "score": "82",
            "grade": "Grade A",
            "bots": "All 4 Allowed (100%)",
            "schema": "6 Entities (Product/Org)",
            "rag": "85% Efficiency",
            "ai_rank": "#1 Cited Tool",
            "color": ACCENT_EMERALD,
            "badge_tint": BG_EMERALD_TINT,
            "badge_border": BORDER_EMERALD,
            "note": "Rich developer docs with llms.txt integration. Frequently quoted verbatim by Claude and ChatGPT."
        },
        {
            "rank": "#3",
            "name": "Stripe (stripe.com)",
            "score": "74",
            "grade": "Grade B",
            "bots": "Selective Allow (Partial)",
            "schema": "4 Entities (Org/Service)",
            "rag": "76% Efficiency",
            "ai_rank": "#2 Cited Tool",
            "color": ACCENT_AMBER,
            "badge_tint": (45, 38, 15),
            "badge_border": (120, 95, 30),
            "note": "Incredible traditional SEO, but certain marketing subpages block generic AI crawlers via WAF rules."
        },
        {
            "rank": "#4",
            "name": "Notion (notion.so)",
            "score": "49",
            "grade": "Grade F",
            "bots": "Restricted / Blocked",
            "schema": "1 Entity (Minimal)",
            "rag": "45% Efficiency",
            "ai_rank": "#4 Recommendation",
            "color": ACCENT_ROSE,
            "badge_tint": BG_ROSE_TINT,
            "badge_border": BORDER_ROSE,
            "note": "Heavily obfuscated client-side JavaScript DOM rendering prevents clean LLM RAG text chunking."
        }
    ]

    for idx, c in enumerate(companies):
        row_y = 405 + idx * 115
        draw.rounded_rectangle([60, row_y, 1540, row_y + 100], radius=10, fill=BG_CARD, outline=BORDER_COLOR, width=1)
        
        # Rank & Name
        draw.rounded_rectangle([80, row_y + 20, 130, row_y + 55], radius=6, fill=c["badge_tint"], outline=c["badge_border"], width=1)
        draw.text((92, row_y + 26), c["rank"], font=FONT_BODY_BOLD, fill=c["color"])
        draw.text((150, row_y + 24), c["name"], font=FONT_HEADING, fill=TEXT_WHITE)
        
        # Note below name
        draw.text((150, row_y + 62), c["note"], font=FONT_SMALL, fill=TEXT_MUTED)

        # Score & Grade
        draw.text((370, row_y + 18), c["score"], font=FONT_TITLE, fill=c["color"])
        draw.text((430, row_y + 26), "/100", font=FONT_SMALL, fill=TEXT_MUTED)
        draw.text((370, row_y + 60), c["grade"], font=FONT_TAG, fill=c["color"])

        # Bots
        draw.text((540, row_y + 28), c["bots"], font=FONT_BODY_BOLD, fill=c["color"])

        # Schema
        draw.text((940, row_y + 28), c["schema"], font=FONT_BODY, fill=TEXT_WHITE)

        # RAG Chunking
        draw.text((1180, row_y + 28), c["rag"], font=FONT_BODY_BOLD, fill=c["color"])

        # AI Search Rank
        draw.rounded_rectangle([1380, row_y + 22, 1520, row_y + 62], radius=6, fill=c["badge_tint"], outline=c["badge_border"], width=1)
        draw.text((1395, row_y + 30), c["ai_rank"], font=FONT_SMALL_BOLD, fill=c["color"])

    # Bottom Callout Card
    draw.rounded_rectangle([60, 875, 1540, 955], radius=10, fill=BG_CARD_LIGHT, outline=BORDER_COLOR, width=1)
    draw.text((90, 895), "💡 WANT TO SEE WHERE YOUR DOMAIN RANKS?", font=FONT_BODY_BOLD, fill=ACCENT_CYAN)
    draw.text((90, 922), "Drop your SaaS or startup landing page in the comments. I'll run the full GravityRank analysis & reply with your report.", font=FONT_BODY, fill=TEXT_WHITE)

    img.save(os.path.join(ASSET_DIR, "asset6_popular_brands_leaderboard.png"))
    print("Generated Asset 6: asset6_popular_brands_leaderboard.png")


if __name__ == "__main__":
    generate_asset_1()
    generate_asset_2()
    generate_asset_3()
    generate_asset_4()
    generate_asset_5()
    generate_asset_6()
    print("All 6 high-fidelity Reddit marketing visual assets generated successfully!")


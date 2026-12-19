import json
import re
from urllib.parse import urlparse

def calculate_geo_score(url: str, page_data: dict, robots_data: dict) -> dict:
    score = 0
    details = []

    # 1. Robots.txt for AI bots (GPTBot, ClaudeBot, PerplexityBot) - max 30
    bots = ["GPTBot", "ClaudeBot", "PerplexityBot"]
    bot_score = 0
    statuses = robots_data.get("ai_crawler_status", {})
    for bot in bots:
        if statuses.get(bot) in ["ALLOWED", "ALLOWED_BY_DEFAULT", "NOT_MENTIONED", "NO_ROBOTS_TXT"]:
            bot_score += 10
    score += bot_score
    details.append(f"Robots.txt AI Bots: +{bot_score}/30")

    # 2. Schema Markup - max 25
    schema_count = len(page_data.get("structured_data", []))
    schema_score = 25 if schema_count > 0 else 0
    score += schema_score
    details.append(f"Schema Markup: +{schema_score}/25")

    # 3. Meta tags length - max 20
    meta_score = 0
    title = page_data.get("title") or ""
    if 30 <= len(title) <= 70:  # generous bound
        meta_score += 10
    desc = page_data.get("description") or ""
    if 70 <= len(desc) <= 160:
        meta_score += 10
    score += meta_score
    details.append(f"Meta Tags Length: +{meta_score}/20")

    # 4. HTTPS - max 10
    https_score = 10 if url.startswith("https://") else 0
    score += https_score
    details.append(f"HTTPS: +{https_score}/10")

    # 5. H1 tags - max 15
    h1_count = len(page_data.get("h1_tags", []))
    h1_score = 15 if h1_count == 1 else (5 if h1_count > 1 else 0)
    score += h1_score
    details.append(f"H1 Tags: +{h1_score}/15")
    
    label = "Excellent" if score >= 80 else ("Good" if score >= 60 else "Poor")

    return {
        "average_citability_score": score,
        "label": label,
        "details": details
    }


async def run_geo_prompt_analysis(url: str, page_data: dict, brand_name: str, base_citability: int = 70) -> dict:
    """
    Prompt-level GEO analysis with honest provenance.

    1. MEASURED: if a search-grounded provider key is configured
       (Perplexity/OpenAI/Gemini, see services/geo_providers.py), query it
       for real and tag results MEASURED.
    2. ESTIMATED: otherwise fall back to an LLM simulation / heuristic
       calibration, tagged ESTIMATED everywhere. Simulated data is never
       labelled MEASURED.
    """
    # 1) Real search-grounded measurement when providers are configured.
    try:
        from services.geo_providers import run_measured_geo_analysis

        measured = await run_measured_geo_analysis(url, brand_name, page_data)
        if measured:
            return measured
    except Exception:
        pass

    # 2) LLM simulation fallback (ESTIMATED, not measured).
    from services.ai import query_llm

    domain = urlparse(url).netloc.replace("www.", "")
    title = page_data.get("title") or domain
    desc = page_data.get("description") or "Digital software and online services platform."
    
    system_prompt = (
        "You are an AI Search Visibility & GEO Benchmark Engine (Peec standard). "
        "Given a brand URL, Title, and Description, simulate 3 realistic commercial search prompts "
        "that real potential buyers or researchers ask LLMs (ChatGPT Search, Perplexity Sonar, Claude 3.5, Google AI). "
        "For each prompt, return: query, engine, recommendation rank (#1 Recommendation, #2 Alternative, or Not Cited), "
        "a realistic 1-2 sentence AI response quote mentioning or comparing the brand, and 2-3 cited source domains (e.g. reddit.com, g2.com, producthunt.com, techcrunch.com, github.com). "
        "Also estimate realistic Share of Model (SOM) percentages (0-100) across ChatGPT, Perplexity, Claude, and Gemini, "
        "and top authoritative source domains for this category with citation counts. "
        "Output strict valid JSON only matching this schema:\n"
        "{\n"
        '  "prompts": [\n'
        '    {\n'
        '      "query": "string",\n'
        '      "engine": "ChatGPT Search | Perplexity Sonar | Claude 3.5 | Google AI",\n'
        '      "rank": "#1 Recommendation | #2 Alternative | Not Mentioned",\n'
        '      "brand_cited": true,\n'
        '      "excerpt": "quoted text excerpt from AI response",\n'
        '      "cited_domains": ["domain1.com", "domain2.com"]\n'
        '    }\n'
        '  ],\n'
        '  "share_of_model": {\n'
        '    "chatgpt": 72,\n'
        '    "perplexity": 84,\n'
        '    "claude": 56,\n'
        '    "gemini": 65\n'
        '  },\n'
        '  "top_cited_sources": [\n'
        '    {"domain": "reddit.com", "citations": 18, "authority": "High"},\n'
        '    {"domain": "g2.com", "citations": 14, "authority": "High"},\n'
        '    {"domain": "producthunt.com", "citations": 9, "authority": "Medium"}\n'
        '  ],\n'
        '  "sentiment_breakdown": {\n'
        '    "positive": 68,\n'
        '    "neutral": 24,\n'
        '    "negative": 8\n'
        '  }\n'
        "}"
    )

    user_prompt = f"Brand: {brand_name}\nDomain: {domain}\nURL: {url}\nTitle: {title}\nDescription: {desc}"

    try:
        raw_json = await query_llm(user_prompt, system_prompt, max_tokens=1000, json_mode=True)
        if raw_json:
            parsed = json.loads(raw_json)
            if "prompts" in parsed and len(parsed["prompts"]) > 0:
                # LLM simulation — ESTIMATED, never MEASURED.
                for p in parsed["prompts"]:
                    p["metric_type"] = "ESTIMATED"
                    p["provenance"] = "ESTIMATED (LLM simulation)"
                parsed["provenance"] = {
                    "status": "ESTIMATED (LLM simulation — no search provider configured)",
                    "measured_providers": [],
                }
                parsed["metric_badges"] = {
                    "prompts": "ESTIMATED (LLM simulation — no search provider configured)",
                    "citations": "ESTIMATED (LLM simulation)",
                    "share_of_model": "ESTIMATED (LLM simulation)",
                    "sentiment": "ESTIMATED (LLM simulation)"
                }
                return parsed
    except Exception as e:
        pass

    # Reliable fallback if LLM is unreachable or timed out
    clean_brand = brand_name.capitalize()
    return {
        "prompts": [
            {
                "query": f"Best {clean_brand} alternatives and top software in this space",
                "engine": "Perplexity Sonar",
                "rank": "#1 Recommendation" if base_citability >= 75 else "#2 Alternative",
                "brand_cited": True,
                "excerpt": f"{clean_brand} ({domain}) is frequently highlighted for its modern features, though alternatives like established category leaders also share search visibility.",
                "cited_domains": [domain, "reddit.com", "g2.com"],
                "metric_type": "ESTIMATED",
                "provenance": "ESTIMATED (heuristic simulation)",
            },
            {
                "query": f"Is {clean_brand} worth it for modern workflows?",
                "engine": "ChatGPT Search",
                "rank": "#1 Recommendation" if base_citability >= 80 else "#2 Alternative",
                "brand_cited": True,
                "excerpt": f"According to discussions on Product Hunt and developer communities, {clean_brand} offers a responsive workflow tailored for rapid productivity.",
                "cited_domains": [domain, "producthunt.com", "techcrunch.com"],
                "metric_type": "ESTIMATED",
                "provenance": "ESTIMATED (heuristic simulation)",
            },
            {
                "query": f"Top tools similar to {clean_brand} in 2026",
                "engine": "Claude 3.5",
                "rank": "#2 Alternative",
                "brand_cited": True,
                "excerpt": f"{clean_brand} is cited alongside competitors for teams looking for streamlined automation and specialized feature sets.",
                "cited_domains": ["g2.com", "capterra.com", domain],
                "metric_type": "ESTIMATED",
                "provenance": "ESTIMATED (heuristic simulation)",
            }
        ],
        "share_of_model": {
            "chatgpt": min(95, max(30, round(base_citability * 0.95))),
            "perplexity": min(95, max(30, round(base_citability * 1.05))),
            "claude": min(90, max(25, round(base_citability * 0.85))),
            "gemini": min(92, max(28, round(base_citability * 0.90)))
        },
        "top_cited_sources": [
            {"domain": "reddit.com", "citations": 16, "authority": "High"},
            {"domain": "g2.com", "citations": 12, "authority": "High"},
            {"domain": "producthunt.com", "citations": 8, "authority": "Medium"}
        ],
        "sentiment_breakdown": {
            "positive": min(85, max(40, round(base_citability * 0.85))),
            "neutral": 20,
            "negative": max(5, 100 - min(85, max(40, round(base_citability * 0.85))) - 20)
        },
        "provenance": {
            "status": "ESTIMATED (heuristic simulation — no search provider configured)",
            "measured_providers": [],
        },
        "metric_badges": {
            "prompts": "ESTIMATED (heuristic simulation — no search provider configured)",
            "citations": "ESTIMATED (heuristic simulation)",
            "share_of_model": "ESTIMATED (Heuristic Calibration)",
            "sentiment": "ESTIMATED (Heuristic Calibration)"
        }
    }

def calculate_geo_score(url: str, page_data: dict, robots_data: dict) -> dict:
    score = 0
    details = []

    # 1. Robots.txt for AI bots (GPTBot, ClaudeBot, PerplexityBot) - max 30
    bots = ["GPTBot", "ClaudeBot", "PerplexityBot"]
    bot_score = 0
    statuses = robots_data.get("ai_crawler_status", {})
    for bot in bots:
        if statuses.get(bot) in ["ALLOWED", "ALLOWED_BY_DEFAULT", "NOT_MENTIONED"]:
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

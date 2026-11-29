import httpx
import re
from collections import Counter
from bs4 import BeautifulSoup
import os

PAGESPEED_API_KEY = os.environ.get("PAGESPEED_API_KEY", "")

import asyncio

async def fetch_strategy(client, base_url, url, strategy):
    api_url = f"{base_url}?url={url}&strategy={strategy}"
    if PAGESPEED_API_KEY:
        api_url += f"&key={PAGESPEED_API_KEY}"
    try:
        response = await client.get(api_url)
        if response.status_code == 200:
            data = response.json()
            score = data.get("lighthouseResult", {}).get("categories", {}).get("performance", {}).get("score")
            if score is not None:
                return strategy, {
                    "available": True,
                    "score": round(score * 100),
                    "mobile_friendly": True if strategy == "mobile" and score > 0.5 else False
                }
            return strategy, {"available": False, "score": None, "error": "Performance metrics unavailable in response"}
        else:
            return strategy, {"available": False, "score": None, "error": f"API returned {response.status_code}"}
    except Exception as e:
        return strategy, {"available": False, "score": None, "error": str(e)}

async def get_pagespeed_data(url: str) -> dict:
    """Fetch PageSpeed insights concurrently for desktop and mobile"""
    base_url = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        tasks = [
            fetch_strategy(client, base_url, url, "desktop"),
            fetch_strategy(client, base_url, url, "mobile")
        ]
        results = await asyncio.gather(*tasks)
        return {strategy: data for strategy, data in results}

def get_keyword_density(text: str, top_n: int = 15) -> list:
    """Calculate keyword density from raw text"""
    # Simple tokenization
    words = re.findall(r'\b[a-zA-Z]{3,}\b', text.lower())
    
    # Comprehensive English stop words (including 'over', 'about', 'from', etc.)
    stop_words = {
        "the", "and", "for", "with", "this", "that", "from", "are", "you", "not",
        "have", "can", "will", "has", "but", "was", "over", "about", "after", "also",
        "been", "before", "being", "between", "both", "during", "each", "further", "here",
        "into", "just", "more", "most", "only", "other", "our", "out", "some", "such",
        "than", "their", "them", "then", "there", "these", "they", "those", "through",
        "under", "very", "were", "what", "when", "where", "which", "while", "your", "all"
    }
    filtered_words = [w for w in words if w not in stop_words]
    
    total_words = len(filtered_words)
    if total_words == 0:
        return []
        
    counts = Counter(filtered_words)
    density = []
    
    for word, count in counts.most_common(top_n):
        density.append({
            "keyword": word,
            "count": count,
            "density": round((count / total_words) * 100, 2)
        })
        
    return density
    
async def check_single_link(client, link):
    url = link.get("url") if isinstance(link, dict) else link
    if not url or not url.startswith("http"):
        return None
    try:
        from services.security import validate_target_url
        validated = validate_target_url(url)
        res = await client.head(validated)
        if res.status_code >= 400:
            return {"url": url, "status": res.status_code}
    except Exception:
        return {"url": url, "status": "Failed to connect"}
    return None

async def check_broken_links(links: list) -> list:
    """Check a list of URLs for broken statuses concurrently"""
    async with httpx.AsyncClient(timeout=10.0, follow_redirects=False) as client:
        tasks = [check_single_link(client, link) for link in links[:20]]
        results = await asyncio.gather(*tasks)
        return [r for r in results if r is not None]

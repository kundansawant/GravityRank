"""Real third-party brand-mention search.

Uses a web-search API (Brave, Tavily, or Exa, in that order) when a key is
configured. Without a key it returns an explicit ``unavailable`` status —
never an empty list masquerading as "no mentions found".
"""
import os
import re
from urllib.parse import urlparse

import httpx


def _norm_url(url: str) -> str:
    parsed = urlparse(url)
    return f"{parsed.netloc.lower().removeprefix('www.')}{parsed.path.rstrip('/')}"


async def _brave(query: str) -> list[dict]:
    key = os.environ.get("BRAVE_SEARCH_API_KEY", "")
    if not key:
        return []
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            "https://api.search.brave.com/res/v1/web/search",
            params={"q": query, "count": 10},
            headers={"X-Subscription-Token": key, "Accept": "application/json"},
        )
        if resp.status_code != 200:
            return []
        results = resp.json().get("web", {}).get("results", [])
        return [
            {
                "url": r.get("url", ""),
                "title": r.get("title", ""),
                "snippet": re.sub(r"<[^>]+>", "", r.get("description", "")),
                "domain": urlparse(r.get("url", "")).netloc,
                "published_date": r.get("age") or None,
            }
            for r in results
            if r.get("url")
        ]


async def _tavily(query: str) -> list[dict]:
    key = os.environ.get("TAVILY_API_KEY", "")
    if not key:
        return []
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            "https://api.tavily.com/search",
            json={"api_key": key, "query": query, "max_results": 10, "include_answer": False},
        )
        if resp.status_code != 200:
            return []
        return [
            {
                "url": r.get("url", ""),
                "title": r.get("title", ""),
                "snippet": (r.get("content") or "")[:400],
                "domain": urlparse(r.get("url", "")).netloc,
                "published_date": r.get("published_date") or None,
            }
            for r in resp.json().get("results", [])
            if r.get("url")
        ]


async def _exa(query: str) -> list[dict]:
    key = os.environ.get("EXA_API_KEY", "")
    if not key:
        return []
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            "https://api.exa.ai/search",
            headers={"x-api-key": key, "Content-Type": "application/json"},
            json={"query": query, "numResults": 10, "type": "auto"},
        )
        if resp.status_code != 200:
            return []
        return [
            {
                "url": r.get("url", ""),
                "title": r.get("title", ""),
                "snippet": (r.get("text") or r.get("snippet") or "")[:400],
                "domain": urlparse(r.get("url", "")).netloc,
                "published_date": r.get("publishedDate") or None,
            }
            for r in resp.json().get("results", [])
            if r.get("url")
        ]


PROVIDERS = [("Brave Search", _brave), ("Tavily", _tavily), ("Exa", _exa)]


async def scan_brand_mentions(brand_name: str, domain: str | None = None) -> dict:
    """Search the web for third-party mentions of ``brand_name``."""
    brand = (brand_name or "").strip()
    if not brand:
        return {"status": "unavailable", "source": None, "mentions": [], "count": 0, "reason": "empty brand name"}

    queries = [f'"{brand}"', f"{brand} reviews", f"{brand} alternatives"]
    own_domain = (domain or "").lower().removeprefix("www.")

    for source_name, fn in PROVIDERS:
        mentions: list[dict] = []
        seen: set[str] = set()
        ok = False
        for q in queries:
            try:
                results = await fn(q)
            except Exception:
                results = []
            if results:
                ok = True
            for r in results:
                key = _norm_url(r["url"])
                if key in seen:
                    continue
                if own_domain and r.get("domain", "").lower().removeprefix("www.") == own_domain:
                    continue  # third-party mentions only
                seen.add(key)
                mentions.append(r)
        if ok:
            return {"status": "ok", "source": source_name, "mentions": mentions, "count": len(mentions)}

    return {
        "status": "unavailable",
        "source": None,
        "mentions": [],
        "count": 0,
        "reason": "No brand-mention search provider configured (set BRAVE_SEARCH_API_KEY, TAVILY_API_KEY, or EXA_API_KEY)",
    }

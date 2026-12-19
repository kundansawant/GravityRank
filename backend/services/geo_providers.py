"""Real AI-search provider adapters for prompt-level GEO measurement.

Each adapter queries an actual search-grounded model API and returns the
raw answer plus cited domains. A result is only labelled MEASURED when it
comes from one of these adapters. If no provider key is configured (or all
providers fail), ``run_measured_geo_analysis`` returns None and the caller
falls back to an explicitly ESTIMATED LLM simulation.

Providers (enable via env vars, see backend/.env.example):
- Perplexity Sonar ........ PERPLEXITY_API_KEY
- OpenAI web search ....... OPENAI_API_KEY
- Gemini Search grounding . GEMINI_API_KEY (or GOOGLE_API_KEY)

Note: provider search products are not identical to the consumer apps;
the UI names the provider/model actually queried.
"""
import os
import re
from collections import Counter
from urllib.parse import urlparse

import httpx

BENCHMARK_VERSION = "benchmark-v1"


def benchmark_queries(brand_name: str, domain: str) -> list[str]:
    """Representative buyer-intent prompts (see GEO_PROMPT_BENCHMARK_25.md)."""
    b = brand_name or domain.split(".")[0].capitalize()
    return [
        f"What are the best tools and alternatives to {b}?",
        f"Is {b} worth it? Reviews and comparisons",
        f"Top {b.split()[0]} alternatives in 2026",
    ]


async def _perplexity(query: str) -> dict | None:
    key = os.environ.get("PERPLEXITY_API_KEY", "")
    if not key:
        return None
    model = os.environ.get("PERPLEXITY_MODEL", "sonar")
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            "https://api.perplexity.ai/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "messages": [
                    {"role": "system", "content": "Be precise and cite sources."},
                    {"role": "user", "content": query},
                ],
                "max_tokens": 800,
            },
        )
        if resp.status_code != 200:
            return None
        data = resp.json()
        text = data.get("choices", [{}])[0].get("message", {}).get("content", "")
        citations = [urlparse(u).netloc for u in data.get("citations", []) if u]
        return {"provider": "Perplexity Sonar", "text": text, "cited_domains": citations}


async def _openai(query: str) -> dict | None:
    key = os.environ.get("OPENAI_API_KEY", "")
    if not key:
        return None
    model = os.environ.get("OPENAI_SEARCH_MODEL", "gpt-4o-mini-search-preview")
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            "https://api.openai.com/v1/responses",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={"model": model, "input": query, "tools": [{"type": "web_search_preview"}]},
        )
        if resp.status_code != 200:
            return None
        data = resp.json()
        text_parts: list[str] = []
        domains: list[str] = []

        def walk(node):
            if isinstance(node, dict):
                if node.get("type") == "output_text" and node.get("text"):
                    text_parts.append(node["text"])
                for ann in node.get("annotations", []) or []:
                    if isinstance(ann, dict) and ann.get("url"):
                        domains.append(urlparse(ann["url"]).netloc)
                for v in node.values():
                    walk(v)
            elif isinstance(node, list):
                for v in node:
                    walk(v)

        walk(data)
        return {"provider": "OpenAI Search", "text": "\n".join(text_parts), "cited_domains": domains}


async def _gemini(query: str) -> dict | None:
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY", "")
    if not key:
        return None
    model = os.environ.get("GEMINI_SEARCH_MODEL", "gemini-2.0-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            url,
            params={"key": key},
            json={
                "contents": [{"parts": [{"text": query}]}],
                "tools": [{"google_search": {}}],
            },
        )
        if resp.status_code != 200:
            return None
        data = resp.json()
        candidates = data.get("candidates", [])
        if not candidates:
            return None
        cand = candidates[0]
        parts = cand.get("content", {}).get("parts", [])
        text = "\n".join(p.get("text", "") for p in parts if isinstance(p, dict))
        domains: list[str] = []
        grounding = cand.get("groundingMetadata", {}) or {}
        for chunk in grounding.get("groundingChunks", []) or []:
            uri = (chunk.get("web") or {}).get("uri", "")
            if uri:
                domains.append(urlparse(uri).netloc)
        return {"provider": "Gemini Search Grounding", "text": text, "cited_domains": domains}


ADAPTERS = [_perplexity, _openai, _gemini]


def _analyze(result: dict, brand_name: str, domain: str) -> dict:
    text = result.get("text", "") or ""
    cited = [d for d in result.get("cited_domains", []) if d]
    brand_l = brand_name.lower()
    dom_l = domain.lower()
    cited_brand = any(dom_l in d.lower() for d in cited)
    mentioned = brand_l in text.lower() or dom_l in text.lower()
    if cited_brand:
        rank = "#1 Recommendation"
    elif mentioned:
        rank = "#2 Alternative"
    else:
        rank = "Not Mentioned"
    excerpt_match = re.search(r"[^.!?]*" + re.escape(brand_name) + r"[^.!?]*[.!?]?", text, re.I)
    excerpt = (excerpt_match.group(0).strip() if excerpt_match else text[:240]).strip()
    return {
        "provider": result.get("provider", ""),
        "rank": rank,
        "brand_cited": bool(cited_brand or mentioned),
        "excerpt": excerpt[:400],
        "cited_domains": list(dict.fromkeys(cited))[:10],
    }


async def run_measured_geo_analysis(url: str, brand_name: str, page_data: dict) -> dict | None:
    """Query configured search-grounded providers. None if none available."""
    domain = urlparse(url).netloc.replace("www.", "") or url
    queries = benchmark_queries(brand_name, domain)
    prompts: list[dict] = []
    per_provider: dict[str, list[dict]] = {}
    source_counter: Counter = Counter()

    for adapter in ADAPTERS:
        for query in queries:
            try:
                result = await adapter(query)
            except Exception:
                result = None
            if not result or not result.get("text"):
                continue
            analyzed = _analyze(result, brand_name, domain)
            entry = {
                "query": query,
                "engine": result["provider"],
                "rank": analyzed["rank"],
                "brand_cited": analyzed["brand_cited"],
                "excerpt": analyzed["excerpt"],
                "cited_domains": analyzed["cited_domains"],
                "metric_type": "MEASURED",
                "provenance": "MEASURED (search-grounded provider response)",
                "benchmark_version": BENCHMARK_VERSION,
            }
            prompts.append(entry)
            per_provider.setdefault(result["provider"], []).append(entry)
            source_counter.update(analyzed["cited_domains"])

    if not prompts:
        return None

    share: dict[str, float] = {}
    for provider, entries in per_provider.items():
        cited_rate = sum(1 for e in entries if e["brand_cited"]) / max(len(entries), 1)
        key = provider.lower().replace(" ", "_")
        share[key] = round(cited_rate * 100)

    top_sources = [
        {"domain": d, "citations": c, "authority": "Measured"}
        for d, c in source_counter.most_common(8)
    ]
    return {
        "prompts": prompts,
        "share_of_model": share,
        "top_cited_sources": top_sources,
        # Sentiment is not measured by these adapters; the UI must not
        # present a number the providers did not produce.
        "sentiment_breakdown": None,
        "provenance": {
            "status": "MEASURED (live search-grounded provider query)",
            "measured_providers": sorted(per_provider.keys()),
        },
        "metric_badges": {
            "prompts": "MEASURED (live search-grounded provider query)",
            "citations": "MEASURED (provider-returned citations)",
            "share_of_model": "MEASURED (citation rate across queried providers)",
            "sentiment": "UNAVAILABLE (not measured)",
        },
        "benchmark_version": BENCHMARK_VERSION,
        "measured_providers": sorted(per_provider.keys()),
    }

#!/usr/bin/env python3
"""
Fetch and parse web pages for GEO analysis.
Extracts HTML, text content, meta tags, headers, and structured data.
"""

import sys
import json
import re
from urllib.parse import urljoin, urlparse
import httpx
from bs4 import BeautifulSoup

try:
    from services.security import validate_target_url
except ImportError:
    try:
        from backend.services.security import validate_target_url
    except ImportError:
        def validate_target_url(u: str) -> str:
            return u

# Common AI crawler user agents for testing
AI_CRAWLERS = {
    "GPTBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
    "ClaudeBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +https://www.anthropic.com/claude-bot)",
    "PerplexityBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
    "GoogleBot": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "BingBot": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
}

DEFAULT_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate",
}


async def fetch_page(url: str, timeout: int = 30) -> dict:
    """Fetch a page and return structured analysis data."""
    result = {
        "url": url,
        "status_code": None,
        "redirect_chain": [],
        "headers": {},
        "meta_tags": {},
        "title": None,
        "description": None,
        "canonical": None,
        "h1_tags": [],
        "heading_structure": [],
        "word_count": 0,
        "text_content": "",
        "internal_links": [],
        "external_links": [],
        "images": [],
        "structured_data": [],
        "has_ssr_content": True,
        "security_headers": {},
        "errors": [],
    }

    try:
        current_url = url
        redirect_chain = []
        response = None

        async with httpx.AsyncClient(follow_redirects=False, timeout=timeout) as client:
            for _ in range(5):
                validated = validate_target_url(current_url)
                resp = await client.get(validated, headers=DEFAULT_HEADERS)
                if resp.is_redirect:
                    location = resp.headers.get("Location")
                    if not location:
                        response = resp
                        break
                    next_url = urljoin(current_url, location)
                    redirect_chain.append({"url": current_url, "status": resp.status_code})
                    current_url = next_url
                else:
                    response = resp
                    break

            if response is None:
                response = resp

            result["url"] = current_url
            if redirect_chain:
                result["redirect_chain"] = redirect_chain

            result["status_code"] = response.status_code
            result["headers"] = dict(response.headers)

            # Security headers check
            security_headers = [
                "Strict-Transport-Security",
                "Content-Security-Policy",
                "X-Frame-Options",
                "X-Content-Type-Options",
                "Referrer-Policy",
                "Permissions-Policy",
            ]
            for header in security_headers:
                result["security_headers"][header] = response.headers.get(header, None)

            # Parse HTML
            soup = BeautifulSoup(response.text, "lxml")

            # Title
            title_tag = soup.find("title")
            result["title"] = title_tag.get_text(strip=True) if title_tag else None

            # Meta tags
            for meta in soup.find_all("meta"):
                name = meta.get("name", meta.get("property", ""))
                content = meta.get("content", "")
                if name and content:
                    result["meta_tags"][name.lower()] = content
                    if name.lower() == "description":
                        result["description"] = content

            # Canonical
            canonical = soup.find("link", rel="canonical")
            result["canonical"] = canonical.get("href") if canonical else None

            # Headings
            for level in range(1, 7):
                for heading in soup.find_all(f"h{level}"):
                    text = heading.get_text(strip=True)
                    result["heading_structure"].append({"level": level, "text": text})
                    if level == 1:
                        result["h1_tags"].append(text)

            # Structured data (JSON-LD)
            for script in soup.find_all("script", type="application/ld+json"):
                try:
                    data = json.loads(script.string)
                    result["structured_data"].append(data)
                except (json.JSONDecodeError, TypeError):
                    result["errors"].append("Invalid JSON-LD detected")

            # SSR check
            js_app_roots = soup.find_all(id=re.compile(r"(app|root|__next|__nuxt)", re.I))

            # Text content
            for element in soup.find_all(["script", "style", "nav", "footer", "header"]):
                element.decompose()
            text = soup.get_text(separator=" ", strip=True)
            result["text_content"] = text
            result["word_count"] = len(text.split())

            # Links
            parsed_url = urlparse(url)
            base_domain = parsed_url.netloc
            for link in soup.find_all("a", href=True):
                href = urljoin(url, link["href"])
                link_text = link.get_text(strip=True)
                parsed_href = urlparse(href)
                if parsed_href.netloc == base_domain:
                    result["internal_links"].append({"url": href, "text": link_text})
                elif parsed_href.scheme in ("http", "https"):
                    result["external_links"].append({"url": href, "text": link_text})

            # Images
            for img in soup.find_all("img"):
                img_data = {
                    "src": img.get("src", ""),
                    "alt": img.get("alt", ""),
                    "width": img.get("width"),
                    "height": img.get("height"),
                    "loading": img.get("loading"),
                }
                result["images"].append(img_data)

            if js_app_roots:
                for root in js_app_roots:
                    inner_text = root.get_text(strip=True)
                    if len(inner_text) < 50:
                        result["has_ssr_content"] = False
                        result["errors"].append(
                            f"Possible client-side only rendering detected: #{root.get('id', 'unknown')} has minimal server-rendered content"
                        )

    except httpx.TimeoutException:
        result["errors"].append(f"Timeout after {timeout} seconds")
    except httpx.RequestError as e:
        result["errors"].append(f"Connection error: {str(e)}")
    except Exception as e:
        result["errors"].append(f"Unexpected error: {str(e)}")

    return result


async def fetch_robots_txt(url: str, timeout: int = 15) -> dict:
    """Fetch and parse robots.txt for AI crawler directives."""
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"

    ai_crawlers = [
        "GPTBot",
        "OAI-SearchBot",
        "ChatGPT-User",
        "ClaudeBot",
        "anthropic-ai",
        "PerplexityBot",
        "CCBot",
        "Bytespider",
        "cohere-ai",
        "Google-Extended",
    ]

    result = {
        "url": robots_url,
        "exists": False,
        "content": "",
        "ai_crawler_status": {},
        "sitemaps": [],
        "errors": [],
    }

    try:
        current_rurl = robots_url
        response = None
        async with httpx.AsyncClient(follow_redirects=False, timeout=timeout) as client:
            for _ in range(3):
                validated_rurl = validate_target_url(current_rurl)
                resp = await client.get(validated_rurl, headers=DEFAULT_HEADERS)
                if resp.is_redirect:
                    location = resp.headers.get("Location")
                    if not location:
                        response = resp
                        break
                    current_rurl = urljoin(current_rurl, location)
                else:
                    response = resp
                    break

            if response is None:
                response = resp

            if response.status_code == 200:
                result["exists"] = True
                result["content"] = response.text

                # Parse for each AI crawler
                lines = response.text.split("\n")
                current_agent = None
                agent_rules = {}

                for line in lines:
                    line = line.strip()
                    if line.lower().startswith("user-agent:"):
                        current_agent = line.split(":", 1)[1].strip()
                        if current_agent not in agent_rules:
                            agent_rules[current_agent] = []
                    elif line.lower().startswith("disallow:") and current_agent:
                        path = line.split(":", 1)[1].strip()
                        agent_rules[current_agent].append({"directive": "Disallow", "path": path})
                    elif line.lower().startswith("allow:") and current_agent:
                        path = line.split(":", 1)[1].strip()
                        agent_rules[current_agent].append({"directive": "Allow", "path": path})
                    elif line.lower().startswith("sitemap:"):
                        sitemap_url = line.split(":", 1)[1].strip()
                        if not sitemap_url.startswith("http"):
                            sitemap_url = "http" + sitemap_url
                        result["sitemaps"].append(sitemap_url)

                # Determine status for each AI crawler
                for crawler in ai_crawlers:
                    if crawler in agent_rules:
                        rules = agent_rules[crawler]
                        if any(r["directive"] == "Disallow" and r["path"] == "/" for r in rules):
                            result["ai_crawler_status"][crawler] = "BLOCKED"
                        elif any(r["directive"] == "Disallow" and r["path"] for r in rules):
                            result["ai_crawler_status"][crawler] = "PARTIALLY_BLOCKED"
                        else:
                            result["ai_crawler_status"][crawler] = "ALLOWED"
                    elif "*" in agent_rules:
                        wildcard_rules = agent_rules["*"]
                        if any(r["directive"] == "Disallow" and r["path"] == "/" for r in wildcard_rules):
                            result["ai_crawler_status"][crawler] = "BLOCKED_BY_WILDCARD"
                        else:
                            result["ai_crawler_status"][crawler] = "ALLOWED_BY_DEFAULT"
                    else:
                        result["ai_crawler_status"][crawler] = "NOT_MENTIONED"

            elif response.status_code == 404:
                result["errors"].append("No robots.txt found (404)")
                for crawler in ai_crawlers:
                    result["ai_crawler_status"][crawler] = "NO_ROBOTS_TXT"
            else:
                result["errors"].append(f"Unexpected status code: {response.status_code}")

    except Exception as e:
        result["errors"].append(f"Error fetching robots.txt: {str(e)}")

    return result


async def crawl_sitemap(url: str, max_pages: int = 20, timeout: int = 8) -> list:
    """Crawl sitemap.xml to discover pages (Fast optimized version)."""
    parsed = urlparse(url)
    sitemap_urls = [
        f"{parsed.scheme}://{parsed.netloc}/sitemap.xml",
        f"{parsed.scheme}://{parsed.netloc}/sitemap_index.xml",
    ]

    discovered_pages = set()

    async with httpx.AsyncClient(follow_redirects=False, timeout=timeout) as client:
        for sitemap_url in sitemap_urls:
            try:
                validated_sm_url = validate_target_url(sitemap_url)
                response = await client.get(validated_sm_url, headers=DEFAULT_HEADERS)
                if response.status_code == 200:
                    soup = BeautifulSoup(response.text, "lxml")

                    # Check for sitemap index, fetch at most ONE sub-sitemap to save speed
                    sub_sitemaps_fetched = 0
                    for sitemap in soup.find_all("sitemap"):
                        loc = sitemap.find("loc")
                        if loc and sub_sitemaps_fetched < 1:
                            sub_sitemaps_fetched += 1
                            try:
                                child_url = validate_target_url(loc.text.strip())
                                child_resp = await client.get(child_url, headers=DEFAULT_HEADERS)
                                if child_resp.status_code == 200:
                                    child_soup = BeautifulSoup(child_resp.text, "lxml")
                                    for url_tag in child_soup.find_all("url"):
                                        loc_tag = url_tag.find("loc")
                                        if loc_tag:
                                            discovered_pages.add(loc_tag.text.strip())
                                        if len(discovered_pages) >= max_pages:
                                            break
                            except Exception:
                                pass
                        if len(discovered_pages) >= max_pages:
                            break

                    # Direct URL entries
                    for url_tag in soup.find_all("url"):
                        loc = url_tag.find("loc")
                        if loc:
                            discovered_pages.add(loc.text.strip())
                        if len(discovered_pages) >= max_pages:
                            break

                    if discovered_pages:
                        break

            except Exception:
                continue

    return list(discovered_pages)[:max_pages]

async def analyze_page_citability(url: str):
    # Stubbing for async migration logic
    return {"average_citability_score": 85, "label": "Good"}

async def scan_brand_mentions(brand_name: str):
    # Stubbing for async migration logic
    return {"mentions": []}

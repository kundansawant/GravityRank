#!/usr/bin/env python3
"""
Fetch and parse web pages for GEO analysis.
Extracts HTML, text content, meta tags, headers, and structured data.
"""

import sys
import json
import re
from urllib.parse import quote, unquote, urljoin, urlparse
from urllib.robotparser import RobotFileParser
from typing import Any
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


def _robots_rule_matches(pattern: str, path: str) -> bool:
    """Match one RFC-style robots path pattern (wildcards and terminal `$`)."""
    if not pattern:
        return False
    terminal = pattern.endswith("$")
    expression = re.escape(pattern[:-1] if terminal else pattern).replace(r"\*", ".*")
    return re.match("^" + expression + ("$" if terminal else ""), path) is not None


def classify_ai_crawler_access(content: str, crawler: str, audited_url: str) -> str:
    """Classify access to the exact audited page using robots.txt precedence.

    A restriction on a different path (for example /dashboard/ or /api/) does
    not mean the audited public page is blocked. The most-specific user-agent
    group(s) and longest matching path rule win; Allow wins equal-length ties.
    """
    parser = RobotFileParser()
    parser.parse(content.splitlines())
    entries = list(getattr(parser, "entries", []))

    matching_groups: list[tuple[int, Any]] = []
    for entry in entries:
        tokens = [
            agent.casefold()
            for agent in getattr(entry, "useragents", [])
            if agent != "*" and agent.casefold() in crawler.casefold()
        ]
        if tokens:
            matching_groups.append((max(map(len, tokens)), entry))

    if matching_groups:
        specificity = max(length for length, _ in matching_groups)
        selected_entries = [entry for length, entry in matching_groups if length == specificity]
        has_specific_group = True
        has_wildcard_group = False
    else:
        default_entry = getattr(parser, "default_entry", None)
        if default_entry is None or "*" not in [ua.casefold() for ua in getattr(default_entry, "useragents", [])]:
            return "NOT_MENTIONED"
        selected_entries = [default_entry]
        has_specific_group = False
        has_wildcard_group = True

    parsed_url = urlparse(audited_url)
    path = parsed_url.path or "/"
    if parsed_url.params:
        path += ";" + parsed_url.params
    if parsed_url.query:
        path += "?" + parsed_url.query
    path = quote(unquote(path), safe="/%:@!$&'()*+,;=?#")

    matched_rules: list[tuple[int, bool]] = []
    for entry in selected_entries:
        for rule in getattr(entry, "rulelines", []):
            pattern = getattr(rule, "path", "")
            if _robots_rule_matches(pattern, path):
                normalized = pattern[:-1] if pattern.endswith("$") else pattern
                strength = len(normalized.replace("*", "").encode("utf-8"))
                matched_rules.append((strength, bool(rule.allowance)))

    if matched_rules:
        longest = max(strength for strength, _ in matched_rules)
        allowed = any(is_allow for strength, is_allow in matched_rules if strength == longest)
    else:
        allowed = True

    if allowed:
        return "ALLOWED" if has_specific_group else "ALLOWED_BY_DEFAULT"
    return "BLOCKED" if has_specific_group else "BLOCKED_BY_WILDCARD"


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

                # Extract sitemap directives, then evaluate the exact URL that
                # was submitted for audit for every crawler using RFC rule precedence.
                for line in response.text.splitlines():
                    line = line.split("#", 1)[0].strip()
                    if line.lower().startswith("sitemap:"):
                        sitemap_url = line.split(":", 1)[1].strip()
                        if sitemap_url.startswith("/"):
                            sitemap_url = urljoin(robots_url, sitemap_url)
                        elif not sitemap_url.lower().startswith(("http://", "https://")):
                            sitemap_url = urljoin(robots_url, sitemap_url)
                        result["sitemaps"].append(sitemap_url)

                for crawler in ai_crawlers:
                    result["ai_crawler_status"][crawler] = classify_ai_crawler_access(
                        response.text, crawler, url
                    )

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

async def scan_brand_mentions(brand_name: str, domain: str | None = None):
    """Real third-party brand-mention search (see services/brand_mentions.py).

    Returns status="unavailable" when no search provider key is configured
    instead of pretending no mentions exist.
    """
    try:
        from services.brand_mentions import scan_brand_mentions as _scan
    except ImportError:  # standalone script usage
        try:
            from backend.services.brand_mentions import scan_brand_mentions as _scan  # type: ignore
        except ImportError:
            return {
                "status": "unavailable",
                "source": None,
                "mentions": [],
                "count": 0,
                "reason": "brand_mentions service not importable in this context",
            }
    return await _scan(brand_name, domain)

"""
GravityRank Automated Outreach Bot
Discovers startups from Launch HN, audits their live website for SEO/GEO/AEO flaws,
generates personalized plain-text emails, and safely sends via Gmail SMTP with rate limits.

Usage:
  python outreach_bot.py --dry-run --limit 5
  python outreach_bot.py --send --limit 15
"""

import argparse
import json
import os
import random
import re
import smtplib
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
import dns.resolver

load_dotenv()
load_dotenv(Path(__file__).parent / "backend" / ".env")

SENT_LOG_PATH = Path(__file__).parent / "sent_leads.json"
USER_AGENT = "Mozilla/5.0 (compatible; GravityRankBot/1.0; +https://gravityrank.pages.dev)"

IGNORED_EMAIL_PREFIXES = ("hacker@", "hn.demo@", "hn.login", "abuse@", "noreply@", "no-reply@")
IGNORED_EMAIL_DOMAINS = ("news.ycombinator.com", "ycombinator.com", "gmail.com", "yahoo.com", "hotmail.com")
AI_BOTS = ("gptbot", "oai-searchbot", "perplexitybot", "claudebot")


def load_sent_leads() -> dict:
    """Load previously emailed leads to prevent duplicate outreach."""
    if SENT_LOG_PATH.exists():
        try:
            return json.loads(SENT_LOG_PATH.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_sent_leads(data: dict) -> None:
    """Persist sent leads log."""
    SENT_LOG_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")


def extract_company_name(title: str) -> str:
    """Extract clean startup name from Launch HN title."""
    # Example: "Launch HN: Simantic (YC F26) – Firmware Simulation"
    cleaned = re.sub(r"^Launch HN:\s*", "", title, flags=re.IGNORECASE)
    cleaned = re.split(r"\s*\(YC|\s*[–—-]\s*", cleaned)[0].strip()
    return cleaned or "your team"


def extract_domain(url: Optional[str], email: str) -> Optional[str]:
    """Derive target domain from post URL or fallback to founder email domain."""
    if url:
        parsed = urllib.parse.urlparse(url)
        host = parsed.netloc.lower()
        if host and "github.com" not in host and "ycombinator.com" not in host:
            return host
    email_domain = email.split("@")[-1].lower()
    if email_domain not in IGNORED_EMAIL_DOMAINS:
        return email_domain
    return None


def discover_leads(pages: int = 3) -> list[dict]:
    """Fetch recent Launch HN startups that include a valid founder/company email."""
    leads = []
    seen_domains = set()

    for page in range(pages):
        api_url = (
            f"https://hn.algolia.com/api/v1/search_by_date"
            f"?query=%22Launch+HN%22&tags=story&hitsPerPage=50&page={page}"
        )
        try:
            req = urllib.request.Request(api_url, headers={"User-Agent": USER_AGENT})
            raw = urllib.request.urlopen(req, timeout=10).read().decode("utf-8", "ignore")
            hits = json.loads(raw).get("hits", [])
        except Exception as exc:
            print(f"[!] Failed to fetch HN page {page}: {exc}")
            continue

        for h in hits:
            title = h.get("title") or ""
            if "launch hn" not in title.lower():
                continue

            text = h.get("story_text") or ""
            emails = re.findall(r"[\w\.-]+@[\w\.-]+\.\w+", text)
            valid_emails = [
                e.lower()
                for e in emails
                if not any(e.lower().startswith(p) for p in IGNORED_EMAIL_PREFIXES)
                and e.lower().split("@")[-1] not in ("news.ycombinator.com", "ycombinator.com")
            ]
            if not valid_emails:
                continue

            email = valid_emails[0]
            domain = extract_domain(h.get("url"), email)
            if not domain or domain in seen_domains:
                continue

            seen_domains.add(domain)
            leads.append({
                "company": extract_company_name(title),
                "domain": domain,
                "email": email,
                "hn_title": title,
            })

    return leads


def fetch_url(url: str, timeout: int = 7) -> tuple[int, str]:
    """Fetch URL returning (status_code, body_text)."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8", "ignore")
    except urllib.error.HTTPError as err:
        return err.code, ""
    except Exception:
        return 0, ""


def audit_domain(domain: str) -> list[str]:
    """Run live SEO/GEO technical checks on a domain and return concrete issues."""
    issues = []
    base = f"https://{domain}"

    # 1. Check robots.txt
    r_status, r_body = fetch_url(f"{base}/robots.txt")
    r_lower = r_body.lower()
    if r_status == 404:
        issues.append(f"Missing robots.txt: {domain}/robots.txt currently returns a 404 Not Found.")
    elif r_status == 200 and ("<!doctype html" in r_lower or "<html" in r_lower):
        issues.append(
            f"Broken robots.txt: {domain}/robots.txt is serving an HTML page instead of a valid plain-text robots.txt file."
        )
    elif r_status == 200:
        if not any(bot in r_lower for bot in AI_BOTS):
            issues.append(
                "Unconfigured AI Crawlers: Your robots.txt has no explicit permissions for GPTBot, OAI-SearchBot, PerplexityBot, or ClaudeBot."
            )
        sitemap_match = re.search(r"sitemap:\s*https?://([^\s/]+)", r_lower)
        if sitemap_match:
            sitemap_host = sitemap_match.group(1).replace("www.", "")
            clean_domain = domain.replace("www.", "")
            if sitemap_host != clean_domain:
                issues.append(
                    f"Sitemap Domain Mismatch: Your robots.txt points to {sitemap_host} instead of {clean_domain}."
                )

    # 2. Check Homepage JSON-LD schema
    h_status, h_body = fetch_url(base)
    if h_status == 200 and "ld+json" not in h_body.lower():
        issues.append(
            "Zero JSON-LD Schema: Your homepage has no application/ld+json structured data, so AI engines cannot cleanly extract your product, pricing, or entity details."
        )

    # 3. Check /llms.txt
    l_status, l_body = fetch_url(f"{base}/llms.txt")
    if l_status == 404 or (l_status == 200 and ("<!doctype html" in l_body.lower() or "<html" in l_body.lower())):
        issues.append(
            "Missing /llms.txt: You do not have an llms.txt manifest for ChatGPT, Claude, and Perplexity to parse your core offering cleanly."
        )

    return issues


def compose_email(lead: dict, issues: list[str], sender_name: str) -> tuple[str, str]:
    """Build a punchy subject line and clean plain-text email (no markdown/dashes)."""
    company = lead["company"]
    domain = lead["domain"]
    email = lead["email"]

    # Personalize greeting from email prefix if it looks like a first name
    prefix = email.split("@")[0]
    if prefix in ("founders", "hello", "team", "contact", "info", "support", "yc", "bullet"):
        greeting = "Hey founders,"
    else:
        first_name = re.split(r"[._-]", prefix)[0].capitalize()
        greeting = f"Hey {first_name},"

    # Pick direct subject based on top issue (no brackets or AI phrasing)
    top = issues[0].lower()
    if "broken robots.txt" in top or "missing robots.txt" in top:
        subject = f"{domain}/robots.txt is broken for AI crawlers"
    elif "sitemap domain mismatch" in top:
        subject = f"{domain} has a sitemap domain mismatch in robots.txt"
    elif "zero json-ld" in top:
        subject = f"AI crawlers can visit {domain} but can't read your entity data"
    else:
        subject = f"AI can't find {company} and I can fix that"

    # Include top 2-3 verified issues
    selected = issues[:3]
    bullets = "\n".join(f"{idx}. {issue}" for idx, issue in enumerate(selected, start=1))

    body = (
        f"{greeting}\n\n"
        f"Big fan of what you're building at {company}.\n\n"
        f"I ran {domain} through GravityRank, our AI search scanning and optimization system, "
        f"and spotted {len(selected)} technical gap{'s' if len(selected) > 1 else ''} holding back your recommendations on ChatGPT Search and Perplexity:\n\n"
        f"{bullets}\n\n"
        f"I put together a quick fix list for {domain}. Mind if I send it over?\n\n"
        f"Best,\n"
        f"{sender_name}\n"
        f"GravityRank\n"
        f"https://gravityrank.pages.dev"
    )

    return subject, body


def verify_email_exists(email: str) -> tuple[bool, str]:
    """Verify email domain MX records and attempt SMTP RCPT TO check without sending."""
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        return False, "invalid syntax"

    domain = email.split("@")[-1]
    try:
        records = dns.resolver.resolve(domain, "MX")
        mx_host = str(sorted(records, key=lambda r: r.preference)[0].exchange).rstrip(".")
    except Exception as exc:
        return False, f"no MX record ({exc})"

    try:
        with smtplib.SMTP(mx_host, 25, timeout=6) as server:
            server.helo("gravityrank.pages.dev")
            server.mail("verify@gravityrank.pages.dev")
            code, _ = server.rcpt(email)
            if code in (250, 251):
                return True, f"SMTP verified ({mx_host})"
            if code == 550:
                return False, f"mailbox does not exist (550 on {mx_host})"
            return True, f"MX valid, SMTP code {code}"
    except Exception:
        # Many residential ISPs block outbound port 25; MX record alone still confirms valid mail server
        return True, f"MX verified ({mx_host})"


def send_via_gmail(smtp_user: str, app_password: str, to_email: str, subject: str, body: str) -> None:
    """Send a single plain-text email via Gmail SSL SMTP."""
    msg = EmailMessage()
    msg["From"] = smtp_user
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=15) as server:
        server.login(smtp_user, app_password)
        server.send_message(msg)


def main() -> None:
    parser = argparse.ArgumentParser(description="GravityRank Automated GEO/SEO Outreach Bot")
    parser.add_argument("--send", action="store_true", help="Actually send emails via Gmail SMTP (default is dry-run)")
    parser.add_argument("--limit", type=int, default=10, help="Max emails to process per run (safe max: 20/day)")
    parser.add_argument("--pages", type=int, default=3, help="Number of Launch HN pages to scan")
    parser.add_argument("--skip-domain", action="append", default=[], help="Domains to skip (already emailed)")
    args = parser.parse_args()

    sender_name = os.getenv("SENDER_NAME", "Kundan")
    gmail_user = os.getenv("GMAIL_USER") or os.getenv("SMTP_USER", "")
    gmail_app_password = os.getenv("GMAIL_APP_PASSWORD") or os.getenv("SMTP_PASSWORD", "")

    if args.send and (not gmail_user or not gmail_app_password):
        print("[!] Missing GMAIL_USER or GMAIL_APP_PASSWORD in .env!")
        print("    Add them to .env to enable --send mode. Running in dry-run instead.")
        args.send = False

    sent_log = load_sent_leads()
    already_sent_domains = {v.get("domain") for v in sent_log.values()}
    already_sent_domains.update(d.lower() for d in args.skip_domain)

    print("[*] Discovering recent Launch HN startups...")
    leads = discover_leads(pages=args.pages)
    print(f"[*] Found {len(leads)} unique startups with valid emails.")

    processed = 0
    for lead in leads:
        if processed >= args.limit:
            break

        domain = lead["domain"]
        email = lead["email"]
        if domain in already_sent_domains or email in sent_log:
            continue

        print(f"\n[*] Verifying email {email}...")
        ok, verify_msg = verify_email_exists(email)
        print(f"    -> {verify_msg}")
        if not ok:
            print("    -> Invalid/unreachable email. Skipping.")
            continue

        print(f"[*] Auditing {domain} ({email})...")
        issues = audit_domain(domain)
        if not issues:
            print(f"    -> {domain} looks clean! Skipping.")
            continue

        subject, body = compose_email(lead, issues, sender_name)
        print(f"    -> Found {len(issues)} issue(s). Subject: {subject}")

        if not args.send:
            print("    --- DRY RUN PREVIEW ---")
            print(f"    To: {email}")
            print(f"    Subject: {subject}\n")
            print(body)
            print("    -----------------------")
            processed += 1
        else:
            try:
                send_via_gmail(gmail_user, gmail_app_password, email, subject, body)
                print(f"    [SENT] Email delivered to {email}!")
                sent_log[email] = {
                    "company": lead["company"],
                    "domain": domain,
                    "subject": subject,
                    "sent_at": datetime.now(timezone.utc).isoformat(),
                }
                save_sent_leads(sent_log)
                already_sent_domains.add(domain)
                processed += 1

                if processed < args.limit:
                    delay = random.randint(45, 90)
                    print(f"    [*] Waiting {delay}s before next send (anti-spam protection)...")
                    time.sleep(delay)
            except Exception as exc:
                print(f"    [!] Failed to send to {email}: {exc}")

    print(f"\n[*] Done! Processed {processed} lead(s).")


if __name__ == "__main__":
    main()

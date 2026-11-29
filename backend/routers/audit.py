import sys
import os
import asyncio
import uuid
import time
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, Request, Depends, BackgroundTasks
from pydantic import BaseModel

# Add the geo_seo_claude scripts to Python path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "geo_seo_claude", "scripts")))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fetch_page import fetch_page, fetch_robots_txt, crawl_sitemap, scan_brand_mentions
from services.seo import get_pagespeed_data, get_keyword_density, check_broken_links
from services.geo import calculate_geo_score, run_geo_prompt_analysis
from services.ai import generate_fix_suggestions
from services.auth import update_user_metadata, user_plan_cache
from services.security import validate_target_url
from services.supabase_db import (
    save_audit_to_supabase,
    get_user_audits_from_supabase,
    delete_audit_from_supabase,
)

router = APIRouter(prefix="/api/audit", tags=["Audit"])

class AuditRequest(BaseModel):
    url: str
    competitor_url: str | None = None

# Global In-Memory Store for Background Jobs and Cache
jobs = {}      # job_id -> {status, url, competitor_url, result, error, created_at}
cache_db = {}  # domain -> (result, expiry_timestamp)
rate_limit_tracker = {}  # rate_key -> (timestamp, count)

# Helper function to get rate limit based on plan
def get_rate_limit(request: Request) -> str:
    plan = getattr(request.state, "plan", "free")
    if plan == "pro":
        return "10/minute"
    return "1/minute"

async def get_cached_audit(domain: str, comp_domain: str | None = None) -> dict | None:
    now = time.time()
    if domain in cache_db:
        result, expiry = cache_db[domain]
        if now < expiry:
            if comp_domain:
                if comp_domain in cache_db:
                    comp_result, comp_expiry = cache_db[comp_domain]
                    if now < comp_expiry:
                        return {
                            "success": True,
                            "url": result.get("url"),
                            "competitor_url": comp_result.get("url"),
                            "results": result.get("results"),
                            "competitor_results": comp_result.get("results")
                        }
            else:
                return result
    return None

async def cache_audit_result(result: dict):
    now = time.time()
    expiry = now + 3600  # 1 hour cache TTL
    
    if "competitor_results" in result:
        main_url = result.get("url")
        comp_url = result.get("competitor_url")
        main_domain = main_url.split("//")[-1].split("/")[0].replace("www.", "")
        comp_domain = comp_url.split("//")[-1].split("/")[0].replace("www.", "")
        
        main_cached = {
            "success": True,
            "url": main_url,
            "results": result.get("results")
        }
        comp_cached = {
            "success": True,
            "url": comp_url,
            "results": result.get("competitor_results")
        }
        cache_db[main_domain] = (main_cached, expiry)
        cache_db[comp_domain] = (comp_cached, expiry)
    else:
        url = result.get("url")
        domain = url.split("//")[-1].split("/")[0].replace("www.", "")
        cache_db[domain] = (result, expiry)

async def perform_audit(url: str):
    # 1. Run all independent network calls in parallel
    page_task = asyncio.create_task(fetch_page(url))
    robots_task = asyncio.create_task(fetch_robots_txt(url))
    sitemap_task = asyncio.create_task(crawl_sitemap(url))
    pagespeed_task = asyncio.create_task(get_pagespeed_data(url))

    page_data, robots_data, sitemap_urls, pagespeed_data = await asyncio.gather(
        page_task, robots_task, sitemap_task, pagespeed_task
    )
    
    # Calculate GEO score using rule-based metrics
    citability_data = calculate_geo_score(url, page_data, robots_data)
    
    # 2. Run dependent tasks (broken links depends on fetched links)
    internal_links = page_data.get("internal_links", [])
    broken_links_data = await check_broken_links(internal_links[:10])
    
    # 3. Handle CPU-bound fast sync tasks (brand/keywords) and Real Prompt-Level GEO Intelligence
    text_content = page_data.get("text_content", "")
    domain = url.split("//")[-1].split("/")[0].replace("www.", "")
    brand_name = domain.split(".")[0].capitalize()
    
    brand_task = asyncio.create_task(scan_brand_mentions(brand_name))
    prompt_intel_task = asyncio.create_task(
        run_geo_prompt_analysis(url, page_data, brand_name, citability_data.get("average_citability_score", 70))
    )

    try:
        brand_data, prompt_intel = await asyncio.gather(brand_task, prompt_intel_task)
    except Exception as e:
        brand_data = {"error": str(e)}
        prompt_intel = {}

    # 4. Keyword density (CPU bound, small strings are ok to run sync)
    keywords = get_keyword_density(text_content)
    
    # 5. Fix Suggestions based on single unified fetched HTML data
    seo_res = {
        "pagespeed": pagespeed_data,
        "meta_tags": page_data.get("meta_tags", {}),
        "keyword_density": keywords,
        "title": page_data.get("title"),
        "description": page_data.get("description"),
        "h1_tags": page_data.get("h1_tags", []),
        "fetch_error": page_data.get("error") if "error" in page_data else None
    }
    geo_res = {
        "citability": citability_data,
        "robots_analysis": robots_data,
        "structured_data": page_data.get("structured_data", []),
        "prompt_intelligence": prompt_intel
    }
    suggestions = await generate_fix_suggestions(seo_res, geo_res, url=url)
    
    return {
        "seo_results": {
            "pagespeed": pagespeed_data,
            "broken_links": broken_links_data,
            "keyword_density": keywords,
            "meta_tags": page_data.get("meta_tags", {}),
            "title": page_data.get("title"),
            "description": page_data.get("description"),
            "h1_tags": page_data.get("h1_tags", []),
            "sitemap_count": len(sitemap_urls) if sitemap_urls else 0,
        },
        "geo_results": {
            "structured_data": page_data.get("structured_data", []),
            "robots_analysis": robots_data,
            "citability": citability_data,
            "brand_mentions": brand_data,
            "prompt_intelligence": prompt_intel
        },
        "suggestions": suggestions
    }

async def run_audit_background(job_id: str, url: str, competitor_url: str | None = None, user_id: str | None = None):
    try:
        domain = url.split("//")[-1].split("/")[0].replace("www.", "")
        if competitor_url:
            main_result, comp_result = await asyncio.gather(
                perform_audit(url),
                perform_audit(competitor_url)
            )
            jobs[job_id] = {
                "status": "completed",
                "result": {
                    "success": True,
                    "url": url,
                    "competitor_url": competitor_url,
                    "results": main_result,
                    "competitor_results": comp_result
                },
                "completed_at": time.time()
            }
            # Save main domain audit to Supabase
            score = main_result.get("geo_results", {}).get("citability", {}).get("average_citability_score", 75)
            await save_audit_to_supabase(
                audit_id=job_id,
                user_id=user_id,
                url=url,
                domain=domain,
                score=score,
                seo_results=main_result.get("seo_results", {}),
                geo_results=main_result.get("geo_results", {}),
                suggestions=main_result.get("suggestions", {})
            )
        else:
            result = await perform_audit(url)
            jobs[job_id] = {
                "status": "completed",
                "result": {
                    "success": True,
                    "url": url,
                    "results": result
                },
                "completed_at": time.time()
            }
            # Save audit to Supabase
            score = result.get("geo_results", {}).get("citability", {}).get("average_citability_score", 75)
            await save_audit_to_supabase(
                audit_id=job_id,
                user_id=user_id,
                url=url,
                domain=domain,
                score=score,
                seo_results=result.get("seo_results", {}),
                geo_results=result.get("geo_results", {}),
                suggestions=result.get("suggestions", {})
            )
    except Exception as e:
        jobs[job_id] = {
            "status": "failed",
            "error": str(e),
            "completed_at": time.time()
        }

@router.post("/full")
# Apply dynamic slowapi limits based on plan
# Note: slowapi requires request as the first argument, we inject it via state
async def run_full_audit(request: Request, audit_req: AuditRequest, background_tasks: BackgroundTasks):
    user_id = getattr(request.state, "user_id", None)
    plan = getattr(request.state, "plan", "free")
    audit_count = getattr(request.state, "audit_count", 0)
    billing_reset_date = getattr(request.state, "billing_reset_date", "")

    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")

    # Security: Validate URL to prevent SSRF and internal scanning
    audit_req.url = validate_target_url(audit_req.url)
    if audit_req.competitor_url:
        audit_req.competitor_url = validate_target_url(audit_req.competitor_url)

    # Parse domains
    domain = audit_req.url.split("//")[-1].split("/")[0].replace("www.", "")
    comp_domain = None
    if audit_req.competitor_url:
        comp_domain = audit_req.competitor_url.split("//")[-1].split("/")[0].replace("www.", "")

    # Enforce Plan Constraints
    if plan == "free":
        if audit_req.competitor_url:
            raise HTTPException(status_code=403, detail="Competitor Duel is a Pro feature — upgrade to compare domains.")
        
        # Check reset date
        reset_date = billing_reset_date
        now_date_str = datetime.now().strftime("%Y-%m-%d")
        if reset_date and now_date_str > reset_date:
            # Past reset cycle: reset audit_count to 0
            audit_count = 0
            reset_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
            await update_user_metadata(user_id, {"plan": "free", "audit_count": 0, "billing_reset_date": reset_date})
            user_plan_cache[user_id] = ("free", 0, reset_date, time.time() + 300)

        if audit_count >= 3:
            raise HTTPException(status_code=403, detail="Monthly audit limit reached — upgrade to Pro")

    # Rate limit check (Free: 1/min, Pro: 10/min)
    now_ts = time.time()
    rate_key = user_id or "anonymous"
    last_ts, req_count = rate_limit_tracker.get(rate_key, (0, 0))
    max_reqs = 1 if plan == "free" else 10
    if now_ts - last_ts < 60:
        if req_count >= max_reqs:
            raise HTTPException(status_code=429, detail="Rate limit exceeded (1 scan/min for Free tier). Please wait a moment.")
        rate_limit_tracker[rate_key] = (last_ts, req_count + 1)
    else:
        rate_limit_tracker[rate_key] = (now_ts, 1)

    # 1. Check Caching (1 hour TTL)
    cached_result = await get_cached_audit(domain, comp_domain)
    if cached_result:
        return {"status": "completed", "result": cached_result}

    # 2. Increment Audit Usage for Free Users
    if plan == "free":
        new_count = audit_count + 1
        reset_date = billing_reset_date or (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
        await update_user_metadata(user_id, {"plan": "free", "audit_count": new_count, "billing_reset_date": reset_date})
        user_plan_cache[user_id] = ("free", new_count, reset_date, time.time() + 300)

    # 3. Queue Background Job
    job_id = str(uuid.uuid4())
    jobs[job_id] = {
        "status": "processing",
        "url": audit_req.url,
        "competitor_url": audit_req.competitor_url,
        "created_at": time.time()
    }

    background_tasks.add_task(run_audit_background, job_id, audit_req.url, audit_req.competitor_url, user_id)

    return {"status": "processing", "job_id": job_id}

@router.get("/status/{job_id}")
async def get_job_status(job_id: str):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job = jobs[job_id]
    if job["status"] == "completed":
        result = job["result"]
        await cache_audit_result(result)
    return job

@router.get("/history")
async def get_audit_history(request: Request):
    """Retrieve saved audit history for the authenticated user."""
    user_id = getattr(request.state, "user_id", None)
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    audits = await get_user_audits_from_supabase(user_id, limit=50)
    return {"status": "success", "audits": audits}

@router.delete("/history/{audit_id}")
async def delete_audit_history(audit_id: str, request: Request):
    """Delete a saved audit scan from Supabase."""
    user_id = getattr(request.state, "user_id", None)
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")

    success = await delete_audit_from_supabase(audit_id, user_id)
    if not success:
        raise HTTPException(status_code=400, detail="Unable to delete audit or audit not found")
    return {"status": "success", "deleted_id": audit_id}

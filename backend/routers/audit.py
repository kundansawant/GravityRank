import sys
import os
import asyncio
import uuid
from fastapi import APIRouter, HTTPException, Request, BackgroundTasks
from pydantic import BaseModel

# Add the geo_seo_claude scripts to Python path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "geo_seo_claude", "scripts")))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fetch_page import fetch_page, fetch_robots_txt, crawl_sitemap, scan_brand_mentions
from services.seo import get_pagespeed_data, get_keyword_density, check_broken_links
from services.geo import calculate_geo_score, run_geo_prompt_analysis
from services.audit_score import calculate_overall_audit_score
from services.ai import generate_fix_suggestions
from services.security import validate_target_url
from services import entitlements
from services import job_store
from services.supabase_db import (
    save_audit_to_supabase,
    get_user_audits_from_supabase,
    delete_audit_from_supabase,
)

router = APIRouter(prefix="/api/audit", tags=["Audit"])

# Backwards-compatible aliases (older imports referenced these names).
jobs = {}
cache_db = {}
rate_limit_tracker = {}


class AuditRequest(BaseModel):
    url: str
    competitor_url: str | None = None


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

    # 3. Brand mentions (real search when configured) + prompt intelligence
    text_content = page_data.get("text_content", "")
    domain = url.split("//")[-1].split("/")[0].replace("www.", "")
    brand_name = domain.split(".")[0].capitalize()

    brand_task = asyncio.create_task(scan_brand_mentions(brand_name, domain))
    prompt_intel_task = asyncio.create_task(
        run_geo_prompt_analysis(url, page_data, brand_name, citability_data.get("average_citability_score", 70))
    )

    try:
        brand_data, prompt_intel = await asyncio.gather(brand_task, prompt_intel_task)
    except Exception as e:
        brand_data = {"status": "unavailable", "mentions": [], "count": 0, "reason": str(e)}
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

    audit_results = {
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
    audit_results["overall_score"] = calculate_overall_audit_score(audit_results)
    return audit_results


async def run_audit_background(job_id: str, user_id: str | None = None, url: str = "", competitor_url: str | None = None):
    """Execute one durable job and persist its outcome."""
    try:
        await job_store.update_job(job_id, status="processing")
        domain = url.split("//")[-1].split("/")[0].replace("www.", "")

        if competitor_url:
            main_result, comp_result = await asyncio.gather(
                perform_audit(url),
                perform_audit(competitor_url)
            )
            result = {
                "success": True,
                "url": url,
                "competitor_url": competitor_url,
                "results": main_result,
                "competitor_results": comp_result,
            }
        else:
            main_result = await perform_audit(url)
            result = {
                "success": True,
                "url": url,
                "results": main_result,
            }

        await job_store.update_job(job_id, status="completed", result=result)
        await job_store.cache_result(url, competitor_url, result)

        # Persist the main-domain audit to Supabase history.
        score = main_result.get("overall_score")
        if score is None:
            score = calculate_overall_audit_score(main_result)
        if score is None:
            # Keep persisted history explicit when every score component failed.
            score = 0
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
    except Exception as e:
        await job_store.update_job(job_id, status="failed", error=str(e))


# Register the runner so the durable worker loop can execute jobs.
job_store.register_runner(run_audit_background)


@router.post("/full")
async def run_full_audit(request: Request, audit_req: AuditRequest, background_tasks: BackgroundTasks):
    user_id = getattr(request.state, "user_id", None)
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")

    # Security: Validate URL to prevent SSRF and internal scanning
    audit_req.url = validate_target_url(audit_req.url)
    if audit_req.competitor_url:
        audit_req.competitor_url = validate_target_url(audit_req.competitor_url)

    # Authoritative entitlements (DB-backed; Clerk is only a mirror).
    ent = await entitlements.get_entitlement(user_id, use_cache=False)
    limits = entitlements.limits_for(ent.plan)

    if audit_req.competitor_url and not limits["competitor_duel"]:
        raise HTTPException(status_code=403, detail="Competitor Duel is a Pro feature — upgrade to compare domains.")

    # Rate limit (Redis when configured, else in-process).
    if not await job_store.check_rate_limit(user_id, limits["rate_per_minute"]):
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded ({limits['rate_per_minute']} scan/min for {ent.plan} tier). Please wait a moment.",
        )

    # 1-hour result cache (durable completed jobs / Redis / memory).
    cached = await job_store.get_cached_result(audit_req.url, audit_req.competitor_url)
    if cached:
        return {"status": "completed", "result": cached}

    # Consume quota transactionally before enqueueing.
    ent = await entitlements.consume_audit(user_id)

    # 2. Create durable job, then run it (worker loop also claims pending jobs).
    job_id = str(uuid.uuid4())
    await job_store.create_job(job_id, user_id, audit_req.url, audit_req.competitor_url)
    background_tasks.add_task(
        job_store.process_job, job_id, user_id, audit_req.url, audit_req.competitor_url
    )

    return {"status": "processing", "job_id": job_id, "entitlement": ent.to_dict()}


@router.get("/status/{job_id}")
async def get_job_status(job_id: str, request: Request):
    job = await job_store.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    # Ownership: a job with a recorded owner can only be polled by that user.
    owner = job.get("user_id")
    if owner and getattr(request.state, "user_id", None) not in (None, owner):
        raise HTTPException(status_code=403, detail="Job belongs to another user")
    if owner and getattr(request.state, "user_id", None) is None:
        raise HTTPException(status_code=401, detail="Authentication required")
    return job


@router.get("/entitlements")
async def get_my_entitlements(request: Request):
    """Authoritative plan/quota readout for the authenticated user."""
    user_id = getattr(request.state, "user_id", None)
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
    ent = await entitlements.get_entitlement(user_id, use_cache=False)
    return {"status": "success", "entitlement": ent.to_dict()}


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

import sys
import os
import tempfile
import httpx
from datetime import datetime
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from starlette.background import BackgroundTask
from pydantic import BaseModel
from typing import Dict, Any, Optional

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "geo_seo_claude", "scripts")))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

try:
    from generate_pdf_report import generate_report
except ImportError as e:
    def generate_report(*args, **kwargs):
        raise ImportError(f"PDF generation is currently unavailable: {str(e)}")

from services.ai import generate_fix_suggestions, generate_individual_fix
from services.security import validate_target_url
from services import entitlements

router = APIRouter(prefix="/api", tags=["Report & Fixes"])

class ReportRequest(BaseModel):
    audit_results: Dict[str, Any]

class FixRequest(BaseModel):
    url: str
    issue_type: str
    issue_description: str

@router.post("/report/pdf")
async def create_pdf_report(request: ReportRequest):
    try:
        results = request.audit_results
        
        url = results.get("url", "https://example.com")
        domain = url.split("//")[-1].split("/")[0].replace("www.", "")
        brand_name = domain.split(".")[0].capitalize()
        
        seo = results.get("seo_results", {})
        geo = results.get("geo_results", {})
        
        ps_mobile = seo.get("pagespeed", {}).get("mobile", {})
        ps_score = ps_mobile.get("score") if ps_mobile.get("available", True) else None
        citability_score = geo.get("citability", {}).get("average_citability_score", 0)
        schema_present = geo.get("structured_data")
        schema_score = 100 if schema_present else 0

        measured = [v for v in (ps_score, citability_score, schema_score) if v is not None]
        geo_score = int(sum(measured) / len(measured)) if measured else 0

        suggestions = await generate_fix_suggestions(seo, geo, url=url)
        
        quick_wins = suggestions.get("critical", []) + suggestions.get("high", [])
        strategic = suggestions.get("medium", []) + suggestions.get("low", [])
        
        pdf_data = {
            "url": url,
            "brand_name": brand_name,
            "date": datetime.now().strftime("%Y-%m-%d"),
            "geo_score": geo_score,
            # Only measured components are reported. Unmeasured components
            # are None and rendered as "Not measured" in the PDF — never
            # invented constants.
            "scores": {
                "ai_citability": int(citability_score),
                "brand_authority": None,
                "content_eeat": None,
                "technical": int(ps_score) if ps_score is not None else None,
                "schema": schema_score,
                "platform_optimization": None
            },
            "platforms": {
                "ChatGPT (citability proxy)": int(citability_score),
            },
            "provenance": {
                "ai_citability": "MEASURED (rule-based GEO score)",
                "technical": "MEASURED (PageSpeed)" if ps_score is not None else "UNAVAILABLE (PageSpeed)",
                "schema": "MEASURED (JSON-LD presence)",
                "brand_authority": "UNAVAILABLE (not measured)",
                "content_eeat": "UNAVAILABLE (not measured)",
                "platform_optimization": "UNAVAILABLE (not measured)",
                "platforms": "ESTIMATED (citability proxy only; per-engine measurement requires a search provider — see services/geo_providers.py)",
            },
            "crawler_access": geo.get("robots_analysis", {}).get("ai_crawler_status", {}),
            "quick_wins": quick_wins,
            "strategic": strategic
        }

        tmp_fd, tmp_path = tempfile.mkstemp(suffix=".pdf")
        os.close(tmp_fd)

        def cleanup_temp_file():
            try:
                if os.path.exists(tmp_path):
                    os.unlink(tmp_path)
            except Exception:
                pass

        try:
            generate_report(pdf_data, tmp_path)

            return FileResponse(
                path=tmp_path, 
                filename=f"GravityRank_Report_{brand_name}.pdf",
                media_type="application/pdf",
                background=BackgroundTask(cleanup_temp_file)
            )
        except Exception:
            cleanup_temp_file()
            raise

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-fix")
async def generate_ai_fix(req: FixRequest, request: Request):
    """Generate instant actionable code and strategy fix using live LLM with authentication and quota checks."""
    user_id = getattr(request.state, "user_id", None)
    plan = getattr(request.state, "plan", "free")

    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required to generate AI fixes.")

    if plan == "free":
        raise HTTPException(
            status_code=403, 
            detail="AI Fix Generator is exclusive to Pro and Agency subscribers. Please upgrade your plan."
        )

    # Validate target URL against SSRF
    validated_url = validate_target_url(req.url)

    # Quota enforcement via authoritative entitlements (Pro: 15/mo,
    # Agency: unlimited, Free: blocked above). consume_fix raises 403
    # with a precise message when the quota is exhausted.
    await entitlements.consume_fix(user_id)

    fix_content = await generate_individual_fix(
        url=validated_url,
        issue_type=req.issue_type,
        issue_description=req.issue_description
    )
    return JSONResponse({"fix": fix_content})

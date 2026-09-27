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
from services.auth import get_user_metadata, update_user_metadata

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
        
        ps_score = seo.get("pagespeed", {}).get("mobile", {}).get("score", 0)
        citability_score = geo.get("citability", {}).get("average_citability_score", 0)
        schema_score = 100 if geo.get("structured_data") else 0
        
        geo_score = int((ps_score + citability_score + schema_score) / 3) if ps_score else 65

        suggestions = await generate_fix_suggestions(seo, geo, url=url)
        
        quick_wins = suggestions.get("critical", []) + suggestions.get("high", [])
        strategic = suggestions.get("medium", []) + suggestions.get("low", [])
        
        pdf_data = {
            "url": url,
            "brand_name": brand_name,
            "date": datetime.now().strftime("%Y-%m-%d"),
            "geo_score": geo_score,
            "scores": {
                "ai_citability": int(citability_score),
                "brand_authority": 50,
                "content_eeat": 60,
                "technical": int(ps_score),
                "schema": schema_score,
                "platform_optimization": 45
            },
            "platforms": {
                "Google AI Overviews": geo_score,
                "ChatGPT": int(citability_score),
                "Perplexity": 70,
                "Gemini": 60,
                "Bing Copilot": 50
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

    # Quota enforcement for Pro tier (15 fixes per month)
    if plan == "pro":
        meta = await get_user_metadata(user_id)
        current_fixes = meta.get("fix_count", 0)
        if current_fixes >= 15:
            raise HTTPException(
                status_code=403,
                detail="Monthly AI Fix quota reached (15/15 fixes used). Upgrade to Agency for unlimited AI fixes."
            )
        # Increment fix count
        await update_user_metadata(user_id, {"fix_count": current_fixes + 1})

    fix_content = await generate_individual_fix(
        url=validated_url,
        issue_type=req.issue_type,
        issue_description=req.issue_description
    )
    return JSONResponse({"fix": fix_content})

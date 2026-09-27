import os
import json
import logging
import asyncio
import tempfile
from datetime import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr, Field

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/leads", tags=["Leads"])

LEADS_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "leads.json"))
_leads_lock = asyncio.Lock()

class LeadSubmit(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    website: str = Field(..., min_length=1, max_length=500)

async def save_lead(lead: dict):
    async with _leads_lock:
        leads = []
        if os.path.exists(LEADS_FILE):
            try:
                with open(LEADS_FILE, "r", encoding="utf-8") as f:
                    content = f.read().strip()
                    if content:
                        leads = json.loads(content)
                        if not isinstance(leads, list):
                            logger.error(f"Invalid leads data structure in {LEADS_FILE}")
                            leads = []
            except Exception as e:
                logger.error(f"Failed to read existing leads from {LEADS_FILE}: {e}")
                raise IOError(f"Could not safely read leads file: {e}")

        leads.append(lead)

        leads_dir = os.path.dirname(LEADS_FILE)
        # Write atomically using a temporary file in the same directory to ensure atomic replace
        fd, temp_path = tempfile.mkstemp(prefix="leads_", suffix=".tmp", dir=leads_dir)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(leads, f, indent=2)
            os.replace(temp_path, LEADS_FILE)
        except Exception as e:
            if os.path.exists(temp_path):
                try:
                    os.unlink(temp_path)
                except Exception:
                    pass
            logger.error(f"Failed to atomically write leads: {e}")
            raise

from services.supabase_db import insert_lead_to_supabase
from services.email_service import send_email, get_audit_report_email_html
from fastapi import BackgroundTasks
from typing import Optional, List

class LeadSubmitExtended(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    website: str = Field(..., min_length=1, max_length=500)
    score: Optional[int] = 78
    pagespeed_score: Optional[int] = 85
    citability_score: Optional[int] = 74
    top_fixes: Optional[List[str]] = None

@router.post("")
async def submit_lead(lead: LeadSubmitExtended, background_tasks: BackgroundTasks):
    try:
        lead_data = {
            "name": lead.name.strip(),
            "email": str(lead.email).strip(),
            "website": lead.website.strip(),
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # 1. Sync to Supabase Production Database
        await insert_lead_to_supabase(lead_data)

        # 2. Save to local JSON backup with concurrency lock & atomic write
        await save_lead(lead_data)

        # 3. Dispatch Branded HTML Audit Email in Background
        html_content = get_audit_report_email_html(
            recipient_name=lead.name.strip(),
            website_url=lead.website.strip(),
            score=lead.score or 78,
            pagespeed_score=lead.pagespeed_score or 85,
            citability_score=lead.citability_score or 74,
            top_fixes=lead.top_fixes,
            report_url=f"https://gravityrank.com/dashboard/scan"
        )
        
        background_tasks.add_task(
            send_email,
            to_email=str(lead.email).strip(),
            subject=f"Your GravityRank SEO & AI Visibility Audit: {lead.website.strip()}",
            html_content=html_content
        )
        
        return {"success": True, "message": "Lead saved & audit email scheduled successfully"}
        
    except Exception as e:
        logger.error(f"Failed to save lead: {e}")
        raise HTTPException(status_code=500, detail="Failed to save lead")

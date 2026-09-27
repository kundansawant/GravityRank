import os
import logging
import httpx
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

SUPABASE_URL = os.environ.get("SUPABASE_URL") or os.environ.get("VITE_SUPABASE_URL") or ""
SUPABASE_ANON_KEY = os.environ.get("SUPABASE_ANON_KEY") or os.environ.get("VITE_SUPABASE_ANON_KEY") or ""
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or ""

def get_supabase_headers(use_service_role: bool = False) -> Optional[Dict[str, str]]:
    key = SUPABASE_SERVICE_ROLE_KEY if use_service_role and SUPABASE_SERVICE_ROLE_KEY else SUPABASE_ANON_KEY
    if not SUPABASE_URL or not key:
        return None
    return {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }

async def insert_lead_to_supabase(lead_data: Dict[str, Any]) -> bool:
    """Insert a captured lead into the Supabase 'leads' table."""
    headers = get_supabase_headers(use_service_role=False)
    if not headers or not SUPABASE_URL:
        return False

    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/leads"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, headers=headers, json={
                "name": lead_data.get("name"),
                "email": lead_data.get("email"),
                "website": lead_data.get("website"),
                "created_at": lead_data.get("timestamp")
            })
            if resp.status_code in [200, 201]:
                logger.info(f"Lead {lead_data.get('email')} successfully synced to Supabase.")
                return True
            else:
                logger.warning(f"Supabase lead insert returned status {resp.status_code}: {resp.text}")
                return False
    except Exception as e:
        logger.warning(f"Failed to insert lead to Supabase (falling back to local file): {e}")
        return False

async def log_payment_event_to_supabase(user_id: str, event_name: str, email: str, plan: str, order_id: str, payload: Dict[str, Any]) -> bool:
    """Log Lemon Squeezy payment webhook events into the Supabase 'payment_events' table."""
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not SUPABASE_URL:
        return False

    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/payment_events"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, headers=headers, json={
                "user_id": user_id,
                "event_name": event_name,
                "customer_email": email,
                "plan": plan,
                "order_id": order_id,
                "payload": payload
            })
            return resp.status_code in [200, 201]
    except Exception as e:
        logger.warning(f"Failed to log payment event to Supabase: {e}")
        return False

async def save_audit_to_supabase(
    audit_id: str,
    user_id: Optional[str],
    url: str,
    domain: str,
    score: int,
    seo_results: Dict[str, Any],
    geo_results: Dict[str, Any],
    suggestions: Dict[str, Any]
) -> bool:
    """Persist an audit scan to the Supabase 'audits' table."""
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not SUPABASE_URL:
        return False

    api_url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/audits"
    try:
        payload = {
            "id": audit_id,
            "user_id": user_id,
            "url": url,
            "domain": domain,
            "score": int(score),
            "seo_results": seo_results,
            "geo_results": geo_results,
            "suggestions": suggestions
        }
        # Use upsert headers
        upsert_headers = {
            **headers,
            "Prefer": "resolution=merge-duplicates,return=representation"
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(api_url, headers=upsert_headers, json=payload)
            if resp.status_code in [200, 201]:
                logger.info(f"Audit {audit_id} for {domain} successfully persisted to Supabase.")
                return True
            else:
                logger.warning(f"Supabase audit insert returned status {resp.status_code}: {resp.text}")
                return False
    except Exception as e:
        logger.warning(f"Failed to save audit to Supabase: {e}")
        return False

async def get_user_audits_from_supabase(user_id: str, limit: int = 50) -> list:
    """Fetch stored audit history for a user from Supabase."""
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not SUPABASE_URL or not user_id:
        return []

    api_url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/audits?user_id=eq.{user_id}&order=created_at.desc&limit={limit}"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(api_url, headers=headers)
            if resp.status_code == 200:
                return resp.json()
            else:
                logger.warning(f"Supabase get audits returned status {resp.status_code}: {resp.text}")
                return []
    except Exception as e:
        logger.warning(f"Failed to fetch audits from Supabase: {e}")
        return []

async def delete_audit_from_supabase(audit_id: str, user_id: str) -> bool:
    """Delete a specific audit report belonging to a user from Supabase."""
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not SUPABASE_URL or not audit_id:
        return False

    api_url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/audits?id=eq.{audit_id}&user_id=eq.{user_id}"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.delete(api_url, headers=headers)
            return resp.status_code in [200, 204]
    except Exception as e:
        logger.warning(f"Failed to delete audit from Supabase: {e}")
        return False

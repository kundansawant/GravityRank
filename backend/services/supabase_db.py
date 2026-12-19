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
    headers = get_supabase_headers(use_service_role=True)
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

def supabase_configured() -> bool:
    """True when the backend can reach Supabase with a service-role key."""
    return bool(SUPABASE_URL and (SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY))


async def log_payment_event_to_supabase(user_id: str, event_name: str, email: str, plan: str, order_id: str, payload: Dict[str, Any], provider: str = "dodo", event_id: str = "") -> bool:
    """Log a payment webhook event into 'payment_events'.

    ``provider``/``event_id`` columns exist after the 2026-12-10 migration;
    if the insert fails (pre-migration database) retry without them.
    """
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not SUPABASE_URL:
        return False

    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/payment_events"
    base = {
        "user_id": user_id or None,
        "event_name": event_name,
        "customer_email": email,
        "plan": plan,
        "order_id": order_id,
        "payload": payload,
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, headers=headers, json={**base, "provider": provider, "event_id": event_id or None})
            if resp.status_code in [200, 201]:
                return True
            resp = await client.post(url, headers=headers, json=base)
            return resp.status_code in [200, 201]
    except Exception as e:
        logger.warning(f"Failed to log payment event to Supabase: {e}")
        return False


async def payment_event_seen(provider: str, event_id: str) -> bool:
    """Idempotency check: has this provider webhook event been processed?"""
    if not event_id or not supabase_configured():
        return False
    headers = get_supabase_headers(use_service_role=True)
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/payment_events?provider=eq.{provider}&event_id=eq.{event_id}&select=id&limit=1"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                return len(resp.json()) > 0
    except Exception as e:
        logger.warning(f"payment_event_seen check failed: {e}")
    return False


# ---------------------------------------------------------------------------
# Entitlements (authoritative plan/quota state)
# ---------------------------------------------------------------------------

async def get_entitlement_row(user_id: str) -> Optional[Dict[str, Any]]:
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not user_id:
        return None
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/user_entitlements?user_id=eq.{user_id}&select=*&limit=1"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                rows = resp.json()
                return rows[0] if rows else None
    except Exception as e:
        logger.warning(f"Failed to fetch entitlement row: {e}")
    return None


async def upsert_entitlement(user_id: str, data: Dict[str, Any]) -> bool:
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not user_id:
        return False
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/user_entitlements"
    upsert_headers = {**headers, "Prefer": "resolution=merge-duplicates,return=representation"}
    payload = {
        "user_id": user_id,
        "plan": data.get("plan", "free"),
        "audit_count": int(data.get("audit_count") or 0),
        "fix_count": int(data.get("fix_count") or 0),
        "billing_reset_date": data.get("billing_reset_date") or None,
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, headers=upsert_headers, json=payload)
            return resp.status_code in [200, 201]
    except Exception as e:
        logger.warning(f"Failed to upsert entitlement: {e}")
        return False


async def rpc_consume_usage(user_id: str, kind: str) -> Optional[Dict[str, Any]]:
    """Call the transactional consume_usage() RPC (defined in the schema)."""
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not user_id:
        return None
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/rpc/consume_usage"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, headers=headers, json={"p_user_id": user_id, "p_kind": kind})
            if resp.status_code == 200:
                data = resp.json()
                if isinstance(data, list):
                    return data[0] if data else None
                return data
            logger.warning(f"consume_usage RPC returned {resp.status_code}: {resp.text[:300]}")
    except Exception as e:
        logger.warning(f"consume_usage RPC failed: {e}")
    return None


# ---------------------------------------------------------------------------
# Durable audit jobs (audit_jobs table)
# ---------------------------------------------------------------------------

async def create_audit_job(row: Dict[str, Any]) -> bool:
    headers = get_supabase_headers(use_service_role=True)
    if not headers:
        return False
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/audit_jobs"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, headers=headers, json=row)
            return resp.status_code in [200, 201]
    except Exception as e:
        logger.warning(f"Failed to create audit job row: {e}")
        return False


async def get_audit_job(job_id: str) -> Optional[Dict[str, Any]]:
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not job_id:
        return None
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/audit_jobs?id=eq.{job_id}&select=*&limit=1"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                rows = resp.json()
                return rows[0] if rows else None
    except Exception as e:
        logger.warning(f"Failed to fetch audit job: {e}")
    return None


async def update_audit_job(job_id: str, fields: Dict[str, Any]) -> bool:
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not job_id:
        return False
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/audit_jobs?id=eq.{job_id}"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.patch(url, headers=headers, json=fields)
            return resp.status_code in [200, 204]
    except Exception as e:
        logger.warning(f"Failed to update audit job {job_id}: {e}")
        return False


async def list_pending_audit_jobs(limit: int = 5) -> list:
    headers = get_supabase_headers(use_service_role=True)
    if not headers:
        return []
    url = f"{SUPABASE_URL.rstrip('/')}/rest/v1/audit_jobs?status=eq.pending&order=created_at.asc&limit={limit}&select=*"
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                return resp.json()
    except Exception as e:
        logger.warning(f"Failed to list pending audit jobs: {e}")
    return []


async def find_recent_completed_job(url: str, competitor_url: Optional[str], since_iso: str) -> Optional[Dict[str, Any]]:
    """Cache lookup: most recent completed job for the same target(s)."""
    headers = get_supabase_headers(use_service_role=True)
    if not headers or not url:
        return None
    comp = f"&competitor_url=eq.{competitor_url}" if competitor_url else "&competitor_url=is.null"
    q = (
        f"{SUPABASE_URL.rstrip('/')}/rest/v1/audit_jobs?status=eq.completed"
        f"&url=eq.{url}{comp}&created_at=gte.{since_iso}&order=created_at.desc&limit=1&select=*"
    )
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(q, headers=headers)
            if resp.status_code == 200:
                rows = resp.json()
                return rows[0] if rows else None
    except Exception as e:
        logger.warning(f"Cache lookup failed: {e}")
    return None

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

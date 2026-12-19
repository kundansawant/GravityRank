import os
import time
import base64
import logging
import httpx
import jwt

logger = logging.getLogger(__name__)

CLERK_SECRET_KEY = os.environ.get("CLERK_SECRET_KEY", "")

def _get_clerk_jwks_url() -> str:
    if os.environ.get("CLERK_JWKS_URL"):
        return os.environ.get("CLERK_JWKS_URL")
    
    pk = (
        os.environ.get("CLERK_PUBLISHABLE_KEY") 
        or os.environ.get("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY") 
        or os.environ.get("VITE_CLERK_PUBLISHABLE_KEY")
        or "pk_test_bGFzdGluZy1yb3VnaHktMi5jbGVyay5hY2NvdW50cy5kZXYk"
    )
    if pk.startswith("pk_test_") or pk.startswith("pk_live_"):
        try:
            b64_part = pk.split("_", 2)[2]
            padded = b64_part + "=" * (-len(b64_part) % 4)
            domain = base64.b64decode(padded).decode("utf-8").rstrip("$")
            return f"https://{domain}/.well-known/jwks.json"
        except Exception as e:
            logger.warning(f"Could not parse Clerk publishable key: {e}")
            
    return "https://lasting-roughy-2.clerk.accounts.dev/.well-known/jwks.json"

CLERK_JWKS_URL = _get_clerk_jwks_url()

clerk_jwks_cache = None
clerk_jwks_expiry = 0
user_plan_cache = {}  # user_id -> (plan, audit_count, reset_date, fix_count, expiry)

async def get_clerk_jwks():
    global clerk_jwks_cache, clerk_jwks_expiry
    now = time.time()
    if clerk_jwks_cache and now < clerk_jwks_expiry:
        return clerk_jwks_cache
    
    async with httpx.AsyncClient(timeout=8.0) as client:
        res = await client.get(CLERK_JWKS_URL)
        if res.status_code == 200:
            clerk_jwks_cache = res.json()
            clerk_jwks_expiry = now + 3600  # Cache JWKS for 1 hour
            return clerk_jwks_cache
        else:
            raise Exception(f"Failed to fetch JWKS from Clerk ({res.status_code})")

async def get_user_metadata(user_id: str) -> dict:
    now = time.time()
    if user_id in user_plan_cache:
        cached = user_plan_cache[user_id]
        # Tolerate both the new 5-tuple and any legacy 4-tuple entries.
        if len(cached) == 5:
            plan, audit_count, reset_date, fix_count, expiry = cached
        else:
            plan, audit_count, reset_date, expiry = cached
            fix_count = 0
        if now < expiry:
            return {"plan": plan, "audit_count": audit_count, "billing_reset_date": reset_date, "fix_count": fix_count}

    async with httpx.AsyncClient() as client:
        headers = {"Authorization": f"Bearer {CLERK_SECRET_KEY}"}
        res = await client.get(f"https://api.clerk.com/v1/users/{user_id}", headers=headers)
        if res.status_code == 200:
            user_data = res.json()
            metadata = user_data.get("public_metadata", {})
            plan = metadata.get("plan", "free")
            audit_count = metadata.get("audit_count", 0)
            reset_date = metadata.get("billing_reset_date", "")
            fix_count = metadata.get("fix_count", 0)

            # Cache for 5 minutes
            user_plan_cache[user_id] = (plan, audit_count, reset_date, fix_count, now + 300)
            return {"plan": plan, "audit_count": audit_count, "billing_reset_date": reset_date, "fix_count": fix_count}
        else:
            return {"plan": "free", "audit_count": 0, "billing_reset_date": "", "fix_count": 0}

async def update_user_metadata(user_id: str, public_metadata: dict) -> bool:
    # Invalidate local cache
    if user_id in user_plan_cache:
        del user_plan_cache[user_id]
        
    async with httpx.AsyncClient() as client:
        headers = {
            "Authorization": f"Bearer {CLERK_SECRET_KEY}",
            "Content-Type": "application/json"
        }
        res = await client.patch(
            f"https://api.clerk.com/v1/users/{user_id}/metadata",
            headers=headers,
            json={"public_metadata": public_metadata}
        )
        return res.status_code == 200

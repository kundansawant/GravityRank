import os
import time
import httpx
import jwt

CLERK_SECRET_KEY = os.environ.get("CLERK_SECRET_KEY", "")
CLERK_JWKS_URL = "https://api.clerk.com/v1/jwks"

clerk_jwks_cache = None
clerk_jwks_expiry = 0
user_plan_cache = {}  # user_id -> (plan, audit_count, reset_date, expiry)

async def get_clerk_jwks():
    global clerk_jwks_cache, clerk_jwks_expiry
    now = time.time()
    if clerk_jwks_cache and now < clerk_jwks_expiry:
        return clerk_jwks_cache
    
    async with httpx.AsyncClient() as client:
        headers = {"Authorization": f"Bearer {CLERK_SECRET_KEY}"}
        res = await client.get(CLERK_JWKS_URL, headers=headers)
        if res.status_code == 200:
            clerk_jwks_cache = res.json()
            clerk_jwks_expiry = now + 3600  # Cache JWKS for 1 hour
            return clerk_jwks_cache
        else:
            raise Exception("Failed to fetch JWKS from Clerk")

async def get_user_metadata(user_id: str) -> dict:
    now = time.time()
    if user_id in user_plan_cache:
        plan, audit_count, reset_date, expiry = user_plan_cache[user_id]
        if now < expiry:
            return {"plan": plan, "audit_count": audit_count, "billing_reset_date": reset_date}
            
    async with httpx.AsyncClient() as client:
        headers = {"Authorization": f"Bearer {CLERK_SECRET_KEY}"}
        res = await client.get(f"https://api.clerk.com/v1/users/{user_id}", headers=headers)
        if res.status_code == 200:
            user_data = res.json()
            metadata = user_data.get("public_metadata", {})
            plan = metadata.get("plan", "free")
            audit_count = metadata.get("audit_count", 0)
            reset_date = metadata.get("billing_reset_date", "")
            
            # Cache for 5 minutes
            user_plan_cache[user_id] = (plan, audit_count, reset_date, now + 300)
            return {"plan": plan, "audit_count": audit_count, "billing_reset_date": reset_date}
        else:
            return {"plan": "free", "audit_count": 0, "billing_reset_date": ""}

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

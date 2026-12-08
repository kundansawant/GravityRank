import os
import hmac
import hashlib
import base64
from fastapi import APIRouter, Request, HTTPException
from services.auth import update_user_metadata
from services.supabase_db import log_payment_event_to_supabase

router = APIRouter(prefix="/api/payments", tags=["Payments"])

LEMON_SQUEEZY_WEBHOOK_SECRET = os.environ.get("LEMON_SQUEEZY_WEBHOOK_SECRET")
STORE_ID = os.environ.get("LEMON_SQUEEZY_STORE_ID", "")
VARIANT_ID_PRO = os.environ.get("LEMON_SQUEEZY_VARIANT_ID_PRO", os.environ.get("LEMON_SQUEEZY_VARIANT_ID", "variant_pro_18"))
VARIANT_ID_AGENCY = os.environ.get("LEMON_SQUEEZY_VARIANT_ID_AGENCY", "variant_agency_71")
ADMIN_SECRET_KEY = os.environ.get("ADMIN_SECRET_KEY")

@router.post("/webhook")
async def lemon_squeezy_webhook(request: Request):
    """Handle Lemon Squeezy webhooks (e.g. order_created)"""
    if not LEMON_SQUEEZY_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=500, 
            detail="Server configuration error: LEMON_SQUEEZY_WEBHOOK_SECRET is not configured."
        )

    signature = request.headers.get("X-Signature")
    if not signature:
        raise HTTPException(status_code=400, detail="Missing signature")

    payload = await request.body()
    
    # Verify signature
    digest = hmac.new(
        LEMON_SQUEEZY_WEBHOOK_SECRET.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(digest, signature):
        raise HTTPException(status_code=401, detail="Invalid signature")

    data = await request.json()
    event_name = data.get("meta", {}).get("event_name", "unknown")
    custom_data = data.get("meta", {}).get("custom_data", {})
    user_id = custom_data.get("user_id", "")
    customer_email = data.get("data", {}).get("attributes", {}).get("user_email", "")
    order_id = str(data.get("data", {}).get("id", ""))
    
    if event_name in ["order_created", "subscription_created"]:
        plan = custom_data.get("plan", "pro") # "pro" or "agency"
        if user_id:
            await update_user_metadata(user_id, {"plan": plan, "fix_count": 0})
            print(f"User {user_id} upgraded to {plan.capitalize()} tier via Lemon Squeezy.")
        await log_payment_event_to_supabase(user_id, event_name, customer_email, plan, order_id, data)
            
    elif event_name in ["subscription_cancelled", "subscription_expired"]:
        if user_id:
            await update_user_metadata(user_id, {"plan": "free", "fix_count": 0})
            print(f"User {user_id} downgraded to Free tier via Lemon Squeezy.")
        await log_payment_event_to_supabase(user_id, event_name, customer_email, "free", order_id, data)

    return {"status": "success"}

@router.get("/checkout-url")
def get_checkout_url(user_id: str, plan: str = "pro"):
    """Generate a LemonSqueezy checkout URL for Pro ($18) or Agency ($71) Plan"""
    variant_id = VARIANT_ID_AGENCY if plan.lower() == "agency" else VARIANT_ID_PRO
    return {
        "plan": plan.lower(),
        "url": f"https://gravityrank.lemonsqueezy.com/checkout/buy/{variant_id}?custom[user_id]={user_id}&custom[plan]={plan.lower()}"
    }

from pydantic import BaseModel
from typing import Optional
from services.dodo import create_dodo_checkout_session, DODO_PAYMENTS_WEBHOOK_SECRET

class DodoCheckoutRequest(BaseModel):
    user_id: str
    email: str
    name: Optional[str] = None
    plan: str = "pro"
    return_url: Optional[str] = None

@router.post("/dodo/create-checkout")
async def create_dodo_checkout(req: DodoCheckoutRequest):
    """Create a Dodo Payments checkout session."""
    session = await create_dodo_checkout_session(
        user_id=req.user_id,
        email=req.email,
        name=req.name,
        plan=req.plan,
        return_url=req.return_url
    )
    return session

@router.get("/dodo/checkout-url")
async def get_dodo_checkout_url(user_id: str, email: str = "", plan: str = "pro", return_url: Optional[str] = None):
    """Get Dodo Payments checkout URL for a user."""
    session = await create_dodo_checkout_session(
        user_id=user_id,
        email=email,
        plan=plan,
        return_url=return_url
    )
    return session

@router.post("/dodo/webhook")
async def dodo_webhook(request: Request):
    """Handle Dodo Payments webhooks (payments, subscriptions) with Standard Webhooks verification."""
    if not DODO_PAYMENTS_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=500,
            detail="Server configuration error: DODO_PAYMENTS_WEBHOOK_SECRET is not configured."
        )

    webhook_id = request.headers.get("webhook-id", "")
    webhook_timestamp = request.headers.get("webhook-timestamp", "")
    webhook_signature = request.headers.get("webhook-signature", "")
    if not webhook_id or not webhook_timestamp or not webhook_signature:
        raise HTTPException(status_code=401, detail="Missing Dodo webhook signature headers")

    raw_body = (await request.body()).decode("utf-8")
    secret_str = DODO_PAYMENTS_WEBHOOK_SECRET.removeprefix("whsec_")
    try:
        secret_bytes = base64.b64decode(secret_str)
    except Exception:
        secret_bytes = DODO_PAYMENTS_WEBHOOK_SECRET.encode("utf-8")

    signed_content = f"{webhook_id}.{webhook_timestamp}.{raw_body}".encode("utf-8")
    expected_sig = base64.b64encode(
        hmac.new(secret_bytes, signed_content, hashlib.sha256).digest()
    ).decode("utf-8")

    valid = any(
        hmac.compare_digest(expected_sig, part.split(",", 1)[1])
        for part in webhook_signature.split(" ")
        if part.startswith("v1,") and "," in part
    )
    if not valid:
        raise HTTPException(status_code=401, detail="Invalid Dodo webhook signature")

    data = await request.json()
    event_type = data.get("type") or data.get("event") or "payment.succeeded"
    event_data = data.get("data", {})
    
    metadata = event_data.get("metadata", {})
    user_id = metadata.get("user_id") or data.get("customer", {}).get("metadata", {}).get("user_id")
    plan = metadata.get("plan", "pro")
    customer_email = event_data.get("customer", {}).get("email") or ""
    order_id = str(event_data.get("payment_id") or event_data.get("subscription_id") or event_data.get("id") or "")
    
    if event_type in ["payment.succeeded", "subscription.active", "checkout.completed", "order_created"]:
        if user_id:
            await update_user_metadata(user_id, {"plan": plan, "fix_count": 0})
            print(f"User {user_id} upgraded to {plan.capitalize()} tier via Dodo Payments.")
        await log_payment_event_to_supabase(user_id or "", event_type, customer_email, plan, order_id, data)
        
    elif event_type in ["subscription.cancelled", "subscription.expired", "subscription.failed"]:
        if user_id:
            await update_user_metadata(user_id, {"plan": "free", "fix_count": 0})
            print(f"User {user_id} downgraded to Free tier via Dodo Payments.")
        await log_payment_event_to_supabase(user_id or "", event_type, customer_email, "free", order_id, data)

    return {"status": "success"}

class ActivatePlanRequest(BaseModel):
    user_id: str
    plan: str

@router.post("/activate-plan")
async def activate_plan(req: ActivatePlanRequest, request: Request):
    """Admin-only: activate or switch user plan (Free, Pro, Agency) requiring X-Admin-Key."""
    admin_key = request.headers.get("X-Admin-Key")
    if not ADMIN_SECRET_KEY or not admin_key or not hmac.compare_digest(admin_key, ADMIN_SECRET_KEY):
        raise HTTPException(
            status_code=403, 
            detail="Forbidden: Administrative authorization required to adjust plan tiers."
        )

    plan_clean = req.plan.strip().lower()
    if plan_clean not in ["free", "pro", "agency"]:
        raise HTTPException(status_code=400, detail="Invalid plan. Must be 'free', 'pro', or 'agency'")
    
    success = await update_user_metadata(req.user_id, {"plan": plan_clean, "fix_count": 0})
    return {
        "status": "success",
        "plan": plan_clean,
        "updated": success
    }


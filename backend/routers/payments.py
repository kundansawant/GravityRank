"""Payments router — Dodo Payments only.

Dodo Payments is the sole payment provider (no Lemon Squeezy). All plan
changes funnel through ``services.billing.apply_plan_change`` (idempotent,
DB-backed entitlements). See AGENTS.md ("Billing").
"""
import os
import hmac
import base64
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel
from typing import Optional

from services import billing
from services.dodo import create_dodo_checkout_session, DODO_PAYMENTS_WEBHOOK_SECRET

router = APIRouter(prefix="/api/payments", tags=["Payments"])

ADMIN_SECRET_KEY = os.environ.get("ADMIN_SECRET_KEY")


# ---------------------------------------------------------------------------
# Dodo Payments (canonical — the only provider)
# ---------------------------------------------------------------------------

class DodoCheckoutRequest(BaseModel):
    user_id: str
    email: str
    name: Optional[str] = None
    plan: str = "pro"
    return_url: Optional[str] = None


@router.post("/dodo/create-checkout")
async def create_dodo_checkout(req: DodoCheckoutRequest):
    """Create a Dodo Payments checkout session."""
    return await create_dodo_checkout_session(
        user_id=req.user_id,
        email=req.email,
        name=req.name,
        plan=req.plan,
        return_url=req.return_url
    )


@router.get("/dodo/checkout-url")
async def get_dodo_checkout_url(user_id: str, email: str = "", plan: str = "pro", return_url: Optional[str] = None):
    """Get Dodo Payments checkout URL for a user."""
    return await create_dodo_checkout_session(
        user_id=user_id,
        email=email,
        plan=plan,
        return_url=return_url
    )


@router.post("/dodo/webhook")
async def dodo_webhook(request: Request):
    """Handle Dodo Payments webhooks with Standard Webhooks verification."""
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
    user_id = metadata.get("user_id") or data.get("customer", {}).get("metadata", {}).get("user_id") or ""
    plan = metadata.get("plan", "pro")
    customer_email = event_data.get("customer", {}).get("email") or ""
    order_id = str(event_data.get("payment_id") or event_data.get("subscription_id") or event_data.get("id") or "")

    if event_type in ["payment.succeeded", "subscription.active", "checkout.completed", "order_created"]:
        result = await billing.apply_plan_change(
            user_id=user_id, plan=plan, provider=billing.CANONICAL_PROVIDER,
            event_id=webhook_id, event_name=event_type,
            customer_email=customer_email, order_id=order_id, payload=data,
        )
    elif event_type in ["subscription.cancelled", "subscription.expired", "subscription.failed"]:
        result = await billing.apply_plan_change(
            user_id=user_id, plan="free", provider=billing.CANONICAL_PROVIDER,
            event_id=webhook_id, event_name=event_type,
            customer_email=customer_email, order_id=order_id, payload=data,
        )
    else:
        return {"status": "ignored", "event": event_type}

    return {"status": "success", **result}


# ---------------------------------------------------------------------------
# Admin plan activation
# ---------------------------------------------------------------------------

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

    result = await billing.apply_plan_change(
        user_id=req.user_id, plan=plan_clean, provider="admin",
        event_id="", event_name="admin_activate_plan",
    )
    return {
        "status": "success",
        "plan": plan_clean,
        "updated": result.get("status") == "applied",
    }

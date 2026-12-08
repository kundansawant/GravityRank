import os
import logging
import httpx
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

DODO_PAYMENTS_MODE = os.environ.get("DODO_PAYMENTS_MODE", "test")
DODO_PAYMENTS_API_KEY = os.environ.get("DODO_PAYMENTS_API_KEY", "")
DODO_PAYMENTS_WEBHOOK_SECRET = os.environ.get("DODO_PAYMENTS_WEBHOOK_SECRET", "")
DODO_PRODUCT_ID_PRO = os.environ.get("DODO_PRODUCT_ID_PRO", "pdt_0NoW4pesKpE50NJCpuq2H")
DODO_PRODUCT_ID_AGENCY = os.environ.get("DODO_PRODUCT_ID_AGENCY", "pdt_0NoW5Q5nI4l95W34pijyQ")

BASE_URL = (
    "https://live.dodopayments.com" 
    if DODO_PAYMENTS_MODE == "live" 
    else "https://test.dodopayments.com"
)

async def create_dodo_checkout_session(
    user_id: str,
    email: str,
    name: Optional[str] = None,
    plan: str = "pro",
    return_url: Optional[str] = None
) -> Dict[str, Any]:
    """Create a hosted checkout session with Dodo Payments."""
    plan_clean = plan.strip().lower()
    product_id = DODO_PRODUCT_ID_AGENCY if plan_clean == "agency" else DODO_PRODUCT_ID_PRO
    
    if not return_url:
        frontend_base = os.environ.get("FRONTEND_URL", "https://gravityrank.pages.dev")
        return_url = f"{frontend_base.rstrip('/')}/dashboard/billing?payment=success"

    headers = {
        "Authorization": f"Bearer {DODO_PAYMENTS_API_KEY}",
        "Content-Type": "application/json"
    }

    payload: Dict[str, Any] = {
        "product_cart": [
            {
                "product_id": product_id,
                "quantity": 1
            }
        ],
        "metadata": {
            "user_id": user_id,
            "plan": plan_clean
        },
        "return_url": return_url
    }
    if email:
        payload["customer"] = {
            "email": email,
            "name": name or email.split("@")[0]
        }

    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            resp = await client.post(f"{BASE_URL}/checkouts", headers=headers, json=payload)
            if resp.status_code in [200, 201]:
                data = resp.json()
                checkout_url = data.get("checkout_url") or data.get("url") or data.get("payment_link")
                return {
                    "status": "success",
                    "checkout_url": checkout_url,
                    "plan": plan_clean,
                    "session_id": data.get("checkout_id") or data.get("id")
                }
            else:
                logger.warning(f"Dodo Payments API error ({resp.status_code}): {resp.text}")
                # Fallback directly to hosted test checkout link format if available
                return {
                    "status": "fallback",
                    "checkout_url": f"{BASE_URL}/buy/{product_id}?email={email}&metadata[user_id]={user_id}&metadata[plan]={plan_clean}",
                    "plan": plan_clean
                }
    except Exception as e:
        logger.error(f"Failed to communicate with Dodo Payments API: {e}")
        return {
            "status": "fallback",
            "checkout_url": f"{BASE_URL}/buy/{product_id}?email={email}&metadata[user_id]={user_id}&metadata[plan]={plan_clean}",
            "plan": plan_clean
        }

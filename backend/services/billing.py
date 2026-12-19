"""Unified billing: Dodo Payments is the only payment provider.

All plan changes funnel into ``apply_plan_change`` here, which
(a) deduplicates webhook deliveries by provider event id, (b) updates the
authoritative entitlement row, and (c) records the payment event.
See AGENTS.md ("Billing").
"""
import logging
from typing import Any, Optional

from services import entitlements
from services import supabase_db

logger = logging.getLogger(__name__)

CANONICAL_PROVIDER = "dodo"

VALID_PLANS = ("free", "pro", "agency")


async def apply_plan_change(
    *,
    user_id: str,
    plan: str,
    provider: str,
    event_id: str = "",
    event_name: str = "",
    customer_email: str = "",
    order_id: str = "",
    payload: Optional[dict[str, Any]] = None,
) -> dict:
    plan_clean = (plan or "free").strip().lower()
    if plan_clean not in VALID_PLANS:
        plan_clean = "free"

    if event_id and await supabase_db.payment_event_seen(provider, event_id):
        logger.info(f"Duplicate {provider} webhook ignored: {event_id}")
        return {"status": "duplicate", "provider": provider, "event_id": event_id}

    if user_id:
        await entitlements.set_plan(user_id, plan_clean)

    await supabase_db.log_payment_event_to_supabase(
        user_id=user_id or "",
        event_name=event_name or "plan_change",
        email=customer_email,
        plan=plan_clean,
        order_id=order_id,
        payload=payload or {},
        provider=provider,
        event_id=event_id,
    )
    logger.info(f"Plan for user {user_id} set to {plan_clean} via {provider} ({event_name})")
    return {"status": "applied", "provider": provider, "plan": plan_clean, "user_id": user_id}

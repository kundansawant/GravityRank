"""Single source of truth for plans, quotas and entitlements.

Rules (approved defaults, mirrored in frontend/src/lib/plans.ts):

    plan     audits/mo  ai-fixes/mo  competitor  rate/min  history visible
    free     4          0            no          1         3
    pro      10         15           yes         10        all fetched (50)
    agency   unlimited  unlimited    yes         30        all fetched (50)

``None`` means unlimited. The database table ``user_entitlements`` (see
supabase_schema.sql / migrations) is authoritative when Supabase is
configured; Clerk public metadata is kept as a mirror for the frontend.
Without Supabase (local dev) Clerk metadata is used directly.
"""
import time
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Optional

from fastapi import HTTPException

PLAN_LIMITS = {
    "free": {
        "audits_per_month": 4,
        "fixes_per_month": 0,
        "competitor_duel": False,
        "rate_per_minute": 1,
        "history_visible": 3,
    },
    "pro": {
        "audits_per_month": 10,
        "fixes_per_month": 15,
        "competitor_duel": True,
        "rate_per_minute": 10,
        "history_visible": 50,
    },
    "agency": {
        "audits_per_month": None,
        "fixes_per_month": None,
        "competitor_duel": True,
        "rate_per_minute": 30,
        "history_visible": 50,
    },
}

# In-process read cache (60s) to avoid a DB hit on every request.
_cache: dict[str, tuple["Entitlement", float]] = {}


def normalize_plan(plan: Optional[str]) -> str:
    p = (plan or "free").strip().lower()
    return p if p in PLAN_LIMITS else "free"


def limits_for(plan: str) -> dict:
    return PLAN_LIMITS[normalize_plan(plan)]


@dataclass
class Entitlement:
    user_id: str
    plan: str = "free"
    audit_count: int = 0
    fix_count: int = 0
    billing_reset_date: str = ""
    source: str = "clerk"

    def to_dict(self) -> dict:
        lim = limits_for(self.plan)
        return {
            "plan": self.plan,
            "audit_count": self.audit_count,
            "fix_count": self.fix_count,
            "billing_reset_date": self.billing_reset_date,
            "audits_per_month": lim["audits_per_month"],
            "fixes_per_month": lim["fixes_per_month"],
            "competitor_duel": lim["competitor_duel"],
            "rate_per_minute": lim["rate_per_minute"],
            "history_visible": lim["history_visible"],
            "source": self.source,
        }


def _next_reset() -> str:
    return (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")


def _maybe_roll_period(ent: Entitlement) -> Entitlement:
    """Reset counters when the stored reset date is in the past."""
    today = datetime.now().strftime("%Y-%m-%d")
    if ent.billing_reset_date and today > ent.billing_reset_date:
        ent.audit_count = 0
        ent.fix_count = 0
        ent.billing_reset_date = _next_reset()
    if not ent.billing_reset_date:
        ent.billing_reset_date = _next_reset()
    return ent


async def _persist(ent: Entitlement) -> None:
    """Persist entitlement to Supabase (if configured) and mirror to Clerk."""
    from services import supabase_db

    if supabase_db.supabase_configured():
        await supabase_db.upsert_entitlement(ent.user_id, ent.to_dict())
    # Mirror to Clerk so the existing frontend reads keep working.
    try:
        from services.auth import update_user_metadata

        await update_user_metadata(
            ent.user_id,
            {
                "plan": ent.plan,
                "audit_count": ent.audit_count,
                "fix_count": ent.fix_count,
                "billing_reset_date": ent.billing_reset_date,
            },
        )
    except Exception:
        pass
    _cache[ent.user_id] = (ent, time.time() + 60)


async def get_entitlement(user_id: str, *, use_cache: bool = True) -> Entitlement:
    if not user_id:
        return Entitlement(user_id="")
    now = time.time()
    if use_cache and user_id in _cache and now < _cache[user_id][1]:
        return _cache[user_id][0]

    from services import supabase_db

    ent: Optional[Entitlement] = None
    if supabase_db.supabase_configured():
        row = await supabase_db.get_entitlement_row(user_id)
        if row:
            ent = Entitlement(
                user_id=user_id,
                plan=normalize_plan(row.get("plan")),
                audit_count=int(row.get("audit_count") or 0),
                fix_count=int(row.get("fix_count") or 0),
                billing_reset_date=row.get("billing_reset_date") or "",
                source="supabase",
            )
    if ent is None:
        from services.auth import get_user_metadata

        meta = await get_user_metadata(user_id)
        ent = Entitlement(
            user_id=user_id,
            plan=normalize_plan(meta.get("plan")),
            audit_count=int(meta.get("audit_count") or 0),
            fix_count=int(meta.get("fix_count") or 0),
            billing_reset_date=meta.get("billing_reset_date") or "",
            source="clerk",
        )
    ent = _maybe_roll_period(ent)
    _cache[user_id] = (ent, now + 60)
    return ent


async def set_plan(user_id: str, plan: str, *, reset_fix_count: bool = True) -> Entitlement:
    ent = await get_entitlement(user_id, use_cache=False)
    ent.plan = normalize_plan(plan)
    if reset_fix_count:
        ent.fix_count = 0
    await _persist(ent)
    return ent


async def consume(user_id: str, kind: str) -> Entitlement:
    """Atomically consume one audit or AI-fix from the monthly quota.

    Uses the ``consume_usage`` Postgres RPC when available (row-locked,
    race-safe); falls back to a checked read-modify-write via Supabase,
    then to Clerk metadata in local dev.
    Raises HTTPException 403 when the quota is exhausted.
    """
    if kind not in ("audit", "fix"):
        raise ValueError(f"unknown usage kind: {kind}")

    from services import supabase_db

    ent = await get_entitlement(user_id, use_cache=False)
    lim = limits_for(ent.plan)
    limit = lim["audits_per_month"] if kind == "audit" else lim["fixes_per_month"]
    if limit is not None:
        current = ent.audit_count if kind == "audit" else ent.fix_count
        if current >= limit:
            label = "audit" if kind == "audit" else "AI Fix"
            raise HTTPException(
                status_code=403,
                detail=(
                    f"Monthly {label} limit reached ({current}/{limit} used). "
                    "Upgrade to a higher plan to continue."
                ),
            )

    # Prefer the transactional RPC when Supabase is configured.
    if supabase_db.supabase_configured():
        row = await supabase_db.rpc_consume_usage(user_id, kind)
        if row:
            updated = Entitlement(
                user_id=user_id,
                plan=normalize_plan(row.get("plan", ent.plan)),
                audit_count=int(row.get("audit_count") or 0),
                fix_count=int(row.get("fix_count") or 0),
                billing_reset_date=row.get("billing_reset_date") or ent.billing_reset_date,
                source="supabase",
            )
            _cache[user_id] = (updated, time.time() + 60)
            # Keep the Clerk mirror roughly in sync (best effort).
            try:
                from services.auth import update_user_metadata

                await update_user_metadata(
                    user_id,
                    {
                        "plan": updated.plan,
                        "audit_count": updated.audit_count,
                        "fix_count": updated.fix_count,
                        "billing_reset_date": updated.billing_reset_date,
                    },
                )
            except Exception:
                pass
            return updated

    if kind == "audit":
        ent.audit_count += 1
    else:
        ent.fix_count += 1
    await _persist(ent)
    return ent


async def consume_audit(user_id: str) -> Entitlement:
    return await consume(user_id, "audit")


async def consume_fix(user_id: str) -> Entitlement:
    return await consume(user_id, "fix")

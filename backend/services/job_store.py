"""Durable audit jobs, result cache and rate limiting.

Storage tiers:
1. Supabase ``audit_jobs`` table (production) — jobs survive restarts and
   deploys, and completed jobs double as the 1-hour result cache.
2. Redis (optional, ``REDIS_URL``) — shared cache/rate-limit counters when
   the ``redis`` package is installed.
3. In-process memory — local-development fallback only, clearly not durable.

The audit router registers the job runner; ``worker_loop`` claims pending
jobs from the store. Jobs created while the API process is alive are also
executed immediately, but the durable record is written first, so a crash
mid-audit leaves a ``pending``/stale-``processing`` row that the worker
recovers on the next startup instead of losing the job.
"""
import asyncio
import logging
import os
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Callable, Optional

logger = logging.getLogger(__name__)

CACHE_TTL_SECONDS = 3600

# In-memory fallback stores (local dev only).
_memory_jobs: dict[str, dict] = {}
_memory_cache: dict[str, tuple[dict, float]] = {}
_memory_rate: dict[str, tuple[float, int]] = {}
_running: set[str] = set()

_runner: Optional[Callable] = None
_redis = None
_redis_tried = False


def register_runner(fn: Callable) -> None:
    global _runner
    _runner = fn


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


async def _get_redis():
    global _redis, _redis_tried
    if _redis_tried:
        return _redis
    _redis_tried = True
    url = os.environ.get("REDIS_URL", "")
    if not url:
        return None
    try:
        import redis.asyncio as aioredis  # type: ignore

        _redis = aioredis.from_url(url, decode_responses=True)
        await _redis.ping()
        logger.info("Redis connected for job cache / rate limiting")
    except Exception as e:  # pragma: no cover - depends on deployment
        logger.warning(f"Redis unavailable, falling back to DB/memory: {e}")
        _redis = None
    return _redis


def _uses_supabase() -> bool:
    from services import supabase_db

    return supabase_db.supabase_configured()


async def create_job(job_id: str, user_id: Optional[str], url: str, competitor_url: Optional[str]) -> dict:
    job = {
        "id": job_id,
        "user_id": user_id,
        "url": url,
        "competitor_url": competitor_url,
        "status": "pending",
        "result": None,
        "error": None,
        "attempts": 0,
        "created_at": _now_iso(),
    }
    if _uses_supabase():
        from services import supabase_db

        row = {k: job[k] for k in ("id", "user_id", "url", "competitor_url", "status", "attempts")}
        if await supabase_db.create_audit_job(row):
            return job
        logger.warning("Supabase job insert failed; falling back to in-memory job")
    _memory_jobs[job_id] = job
    return job


def _normalize(row: dict) -> dict:
    return {
        "status": row.get("status"),
        "url": row.get("url"),
        "competitor_url": row.get("competitor_url"),
        "result": row.get("result"),
        "error": row.get("error"),
        "created_at": row.get("created_at"),
        "completed_at": row.get("completed_at"),
        "user_id": row.get("user_id"),
    }


async def get_job(job_id: str) -> Optional[dict]:
    if job_id in _memory_jobs:
        return _normalize(_memory_jobs[job_id])
    if _uses_supabase():
        from services import supabase_db

        row = await supabase_db.get_audit_job(job_id)
        if row:
            return _normalize(row)
    return None


async def update_job(job_id: str, **fields: Any) -> None:
    now = _now_iso()
    if fields.get("status") == "processing":
        fields.setdefault("started_at", now)
    if fields.get("status") in ("completed", "failed"):
        fields.setdefault("completed_at", now)
    if job_id in _memory_jobs:
        _memory_jobs[job_id].update(fields)
        return
    if _uses_supabase():
        from services import supabase_db

        await supabase_db.update_audit_job(job_id, fields)


async def get_cached_result(url: str, competitor_url: Optional[str]) -> Optional[dict]:
    # 1) Durable DB cache (completed jobs within TTL).
    if _uses_supabase():
        from services import supabase_db

        since = (datetime.now(timezone.utc) - timedelta(seconds=CACHE_TTL_SECONDS)).isoformat()
        row = await supabase_db.find_recent_completed_job(url, competitor_url, since)
        if row and row.get("result"):
            return row["result"]
    # 2) Redis cache.
    redis = await _get_redis()
    key = f"audit:{url}|{competitor_url or ''}"
    if redis:
        try:
            import json

            raw = await redis.get(key)
            if raw:
                return json.loads(raw)
        except Exception:
            pass
    # 3) In-memory cache (local dev).
    hit = _memory_cache.get(key)
    if hit and time.time() < hit[1]:
        return hit[0]
    return None


async def cache_result(url: str, competitor_url: Optional[str], result: dict) -> None:
    key = f"audit:{url}|{competitor_url or ''}"
    _memory_cache[key] = (result, time.time() + CACHE_TTL_SECONDS)
    redis = await _get_redis()
    if redis:
        try:
            import json

            await redis.set(key, json.dumps(result), ex=CACHE_TTL_SECONDS)
        except Exception:
            pass
    # In Supabase mode the completed audit_jobs row itself is the cache.


async def check_rate_limit(user_id: str, max_per_minute: int) -> bool:
    """Returns True when allowed. Redis-backed when available."""
    redis = await _get_redis()
    if redis:
        try:
            key = f"rl:audit:{user_id}"
            count = await redis.incr(key)
            if count == 1:
                await redis.expire(key, 60)
            return count <= max_per_minute
        except Exception:
            pass
    now = time.time()
    last_ts, count = _memory_rate.get(user_id, (0, 0))
    if now - last_ts < 60:
        if count >= max_per_minute:
            return False
        _memory_rate[user_id] = (last_ts, count + 1)
    else:
        _memory_rate[user_id] = (now, 1)
    return True


async def process_job(job_id: str, user_id: Optional[str], url: str, competitor_url: Optional[str]) -> None:
    """Run one job through the registered runner, updating durable state."""
    if job_id in _running or _runner is None:
        return
    _running.add(job_id)
    try:
        await _runner(job_id, user_id, url, competitor_url)
    finally:
        _running.discard(job_id)


async def recover_stale_jobs() -> int:
    """Reset processing jobs older than 10 minutes back to pending."""
    if not _uses_supabase():
        return 0
    from services import supabase_db

    headers = supabase_db.get_supabase_headers(use_service_role=True)
    if not headers:
        return 0
    import httpx

    stale_before = (datetime.now(timezone.utc) - timedelta(minutes=10)).isoformat()
    url = (
        f"{supabase_db.SUPABASE_URL.rstrip('/')}/rest/v1/audit_jobs"
        f"?status=eq.processing&started_at=lt.{stale_before}&select=id"
    )
    recovered = 0
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                for row in resp.json():
                    await supabase_db.update_audit_job(row["id"], {"status": "pending"})
                    recovered += 1
    except Exception as e:
        logger.warning(f"Stale job recovery failed: {e}")
    return recovered


async def worker_loop(poll_seconds: float = 2.0) -> None:
    """Claim and run pending durable jobs. Runs inside the API process;
    with Supabase storage the queue itself is durable and single-worker
    claiming is guarded by the in-process _running set."""
    while True:
        try:
            pending: list[dict] = []
            if _uses_supabase():
                from services import supabase_db

                pending = await supabase_db.list_pending_audit_jobs(limit=5)
            else:
                pending = [
                    {**j} for j in _memory_jobs.values() if j.get("status") == "pending"
                ][:5]
            ran = False
            for row in pending:
                if row["id"] in _running:
                    continue
                ran = True
                await process_job(row["id"], row.get("user_id"), row["url"], row.get("competitor_url"))
            if not ran:
                await asyncio.sleep(poll_seconds)
        except asyncio.CancelledError:
            raise
        except Exception as e:
            logger.warning(f"Audit worker loop error: {e}")
            await asyncio.sleep(poll_seconds)

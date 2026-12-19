"""Regression tests for the 2026-12-10 implementation-gap fixes.

Run from the backend/ directory:  python -m unittest discover -s tests -v
These tests need no network, API keys, or database.
"""
import os
import sys
import unittest
from datetime import datetime, timedelta
from unittest.mock import AsyncMock, patch

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services import entitlements


class TestPlanLimits(unittest.TestCase):
    def test_plan_matrix(self):
        self.assertEqual(entitlements.PLAN_LIMITS["free"]["audits_per_month"], 4)
        self.assertEqual(entitlements.PLAN_LIMITS["free"]["fixes_per_month"], 0)
        self.assertFalse(entitlements.PLAN_LIMITS["free"]["competitor_duel"])
        self.assertEqual(entitlements.PLAN_LIMITS["pro"]["audits_per_month"], 10)
        self.assertEqual(entitlements.PLAN_LIMITS["pro"]["fixes_per_month"], 15)
        self.assertIsNone(entitlements.PLAN_LIMITS["agency"]["audits_per_month"])
        self.assertIsNone(entitlements.PLAN_LIMITS["agency"]["fixes_per_month"])

    def test_unknown_plan_normalizes_to_free(self):
        self.assertEqual(entitlements.normalize_plan("enterprise"), "free")
        self.assertEqual(entitlements.normalize_plan(None), "free")
        self.assertEqual(entitlements.normalize_plan(" PRO "), "pro")

    def test_period_roll_resets_counters(self):
        ent = entitlements.Entitlement(
            user_id="u1", plan="pro", audit_count=10, fix_count=15,
            billing_reset_date=(datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d"),
        )
        entitlements._maybe_roll_period(ent)
        self.assertEqual(ent.audit_count, 0)
        self.assertEqual(ent.fix_count, 0)
        self.assertGreater(ent.billing_reset_date, datetime.now().strftime("%Y-%m-%d"))


class TestGeoProvenance(unittest.IsolatedAsyncioTestCase):
    async def test_llm_simulation_is_estimated_not_measured(self):
        from services import geo

        fake = AsyncMock(return_value='{"prompts": [{"query": "q", "engine": "ChatGPT Search", "rank": "#1 Recommendation", "brand_cited": true, "excerpt": "x", "cited_domains": ["example.com"]}], "share_of_model": {"chatgpt": 50}, "top_cited_sources": [], "sentiment_breakdown": {"positive": 50, "neutral": 30, "negative": 20}}')
        with patch("services.ai.query_llm", fake), \
             patch("services.geo_providers.run_measured_geo_analysis", AsyncMock(return_value=None)):
            result = await geo.run_geo_prompt_analysis(
                "https://example.com", {"title": "Example", "description": "d"}, "Example", 70
            )
        self.assertEqual(result["prompts"][0]["metric_type"], "ESTIMATED")
        self.assertIn("ESTIMATED", result["metric_badges"]["prompts"])

    async def test_fallback_is_estimated(self):
        from services import geo

        with patch("services.ai.query_llm", AsyncMock(return_value=None)), \
             patch("services.geo_providers.run_measured_geo_analysis", AsyncMock(return_value=None)):
            result = await geo.run_geo_prompt_analysis(
                "https://example.com", {"title": "Example", "description": "d"}, "Example", 70
            )
        self.assertTrue(all(p["metric_type"] == "ESTIMATED" for p in result["prompts"]))
        self.assertIn("ESTIMATED", result["metric_badges"]["prompts"])


class TestBrandMentionsUnavailable(unittest.IsolatedAsyncioTestCase):
    async def test_no_provider_key_is_explicit_unavailable(self):
        from services import brand_mentions

        with patch.dict(os.environ, {"BRAVE_SEARCH_API_KEY": "", "TAVILY_API_KEY": "", "EXA_API_KEY": ""}):
            result = await brand_mentions.scan_brand_mentions("GravityRank", "gravityrank.com")
        self.assertEqual(result["status"], "unavailable")
        self.assertEqual(result["mentions"], [])


class TestEntitlementConsumption(unittest.IsolatedAsyncioTestCase):
    async def test_free_fix_quota_blocks(self):
        from fastapi import HTTPException

        fake_ent = entitlements.Entitlement(user_id="u1", plan="free", audit_count=0, fix_count=0)
        with patch.object(entitlements, "get_entitlement", AsyncMock(return_value=fake_ent)):
            with self.assertRaises(HTTPException) as ctx:
                await entitlements.consume_fix("u1")
        self.assertEqual(ctx.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()

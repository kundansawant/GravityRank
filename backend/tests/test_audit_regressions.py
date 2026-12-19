"""Offline regression tests for robots, score consistency and GEO provenance."""
import os
import sys
import unittest
from unittest.mock import AsyncMock, patch

BACKEND_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_ROOT not in sys.path:
    sys.path.insert(0, BACKEND_ROOT)

from services.audit_score import calculate_overall_audit_score
from services import geo
from geo_seo_claude.scripts.fetch_page import classify_ai_crawler_access


class TestRobotsCrawlerAccess(unittest.TestCase):
    url = "https://example.test/"

    def test_public_page_is_allowed_when_private_paths_are_disallowed(self):
        rules = """User-agent: GPTBot
Allow: /
Disallow: /dashboard/
Disallow: /api/
"""
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", self.url), "ALLOWED")

    def test_specific_agent_root_disallow_blocks_audited_page(self):
        rules = "User-agent: GPTBot\nDisallow: /\n"
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", self.url), "BLOCKED")

    def test_rule_is_evaluated_against_the_exact_audited_path(self):
        rules = "User-agent: GPTBot\nAllow: /\nDisallow: /dashboard/\n"
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", "https://example.test/dashboard/private"), "BLOCKED")

    def test_wildcard_root_disallow_is_reported_as_wildcard_block(self):
        rules = "User-agent: *\nDisallow: /\n"
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", self.url), "BLOCKED_BY_WILDCARD")

    def test_specific_agent_group_takes_precedence_over_wildcard(self):
        rules = """User-agent: *
Disallow: /

User-agent: GPTBot
Allow: /
"""
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", self.url), "ALLOWED")

    def test_allow_wins_same_length_path_tie(self):
        rules = """User-agent: GPTBot
Disallow: /
Allow: /
"""
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", self.url), "ALLOWED")

    def test_unmatched_crawler_without_wildcard_is_not_mentioned(self):
        rules = "User-agent: ExampleBot\nDisallow: /private/\n"
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", self.url), "NOT_MENTIONED")

    def test_wildcard_partial_path_restriction_still_allows_public_root(self):
        rules = "User-agent: *\nDisallow: /private/\nAllow: /\n"
        self.assertEqual(classify_ai_crawler_access(rules, "GPTBot", self.url), "ALLOWED_BY_DEFAULT")


class TestCanonicalAuditScore(unittest.TestCase):
    def test_averages_available_components(self):
        result = calculate_overall_audit_score({
            "seo_results": {"pagespeed": {"mobile": {"score": 90, "available": True}}},
            "geo_results": {"citability": {"average_citability_score": 60}, "structured_data": [{"@type": "Organization"}]},
        })
        self.assertEqual(result, 83)

    def test_unavailable_pagespeed_is_excluded_not_counted_as_zero(self):
        result = calculate_overall_audit_score({
            "seo_results": {"pagespeed": {"mobile": {"score": None, "available": False, "error": "unavailable"}}},
            "geo_results": {"citability": {"average_citability_score": 55}, "structured_data": [{"@type": "Organization"}]},
        })
        self.assertEqual(result, 78)

    def test_empty_schema_is_a_measured_zero(self):
        result = calculate_overall_audit_score({
            "geo_results": {"citability": {"average_citability_score": 55}, "structured_data": []},
        })
        self.assertEqual(result, 28)

    def test_half_point_rounding_matches_frontend(self):
        result = calculate_overall_audit_score({
            "geo_results": {"citability": {"average_citability_score": 53}, "structured_data": []},
        })
        self.assertEqual(result, 27)

    def test_invalid_or_missing_components_do_not_get_fabricated_defaults(self):
        result = calculate_overall_audit_score({
            "seo_results": {"pagespeed": {"mobile": {"score": 140, "available": True}}},
            "geo_results": {"citability": {"average_citability_score": None}},
        })
        self.assertIsNone(result)


class TestGeoProvenanceContract(unittest.IsolatedAsyncioTestCase):
    async def test_measured_result_requires_provider_response_and_is_explicit(self):
        measured = {
            "prompts": [{"query": "q", "metric_type": "MEASURED"}],
            "measured_providers": ["Perplexity Sonar"],
            "provenance": {"status": "MEASURED (live search-grounded provider query)", "measured_providers": ["Perplexity Sonar"]},
            "metric_badges": {"prompts": "MEASURED (live search-grounded provider query)"},
        }
        provider = AsyncMock(return_value=measured)
        llm = AsyncMock(return_value=None)
        with patch("services.geo_providers.run_measured_geo_analysis", provider), patch("services.ai.query_llm", llm):
            result = await geo.run_geo_prompt_analysis("https://example.test", {}, "Example")
        self.assertEqual(result["provenance"]["measured_providers"], ["Perplexity Sonar"])
        self.assertEqual(result["prompts"][0]["metric_type"], "MEASURED")
        llm.assert_not_awaited()

    async def test_llm_fallback_is_estimated_at_top_level_and_per_prompt(self):
        llm = AsyncMock(return_value='{"prompts": [{"query": "q", "engine": "ChatGPT", "rank": "#1", "excerpt": "x", "cited_domains": ["example.test"]}], "share_of_model": {"chatgpt": 55}, "top_cited_sources": [], "sentiment_breakdown": {}}')
        with patch("services.geo_providers.run_measured_geo_analysis", AsyncMock(return_value=None)), patch("services.ai.query_llm", llm):
            result = await geo.run_geo_prompt_analysis("https://example.test", {}, "Example")
        self.assertTrue(result["provenance"]["status"].startswith("ESTIMATED"))
        self.assertEqual(result["provenance"]["measured_providers"], [])
        self.assertEqual(result["prompts"][0]["metric_type"], "ESTIMATED")
        self.assertTrue(result["metric_badges"]["prompts"].startswith("ESTIMATED"))


if __name__ == "__main__":
    unittest.main()

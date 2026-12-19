"""Canonical, evidence-based overall audit score shared by API persistence."""
from __future__ import annotations

import math
from typing import Any


def calculate_overall_audit_score(results: dict[str, Any] | None) -> int | None:
    """Average available measured score components; never substitute defaults.

    PageSpeed is omitted when unavailable. Citability and schema are measured
    from the fetched page; an empty structured-data list is a measured zero.
    """
    if not isinstance(results, dict):
        return None

    scores: list[float] = []
    seo = results.get("seo_results") or {}
    geo = results.get("geo_results") or {}

    pagespeed = ((seo.get("pagespeed") or {}).get("mobile") or {})
    page_score = pagespeed.get("score")
    if (
        pagespeed.get("available", True) is not False
        and not pagespeed.get("error")
        and isinstance(page_score, (int, float))
        and 0 <= page_score <= 100
    ):
        scores.append(float(page_score))

    citability = ((geo.get("citability") or {}).get("average_citability_score"))
    if isinstance(citability, (int, float)) and 0 <= citability <= 100:
        scores.append(float(citability))

    structured_data = geo.get("structured_data")
    if isinstance(structured_data, list):
        scores.append(100.0 if structured_data else 0.0)

    if not scores:
        return None
    return math.floor(sum(scores) / len(scores) + 0.5)

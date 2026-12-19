# GravityRank 25-Prompt GEO Benchmark Matrix

This document defines the official 25-prompt benchmark protocol used by **GravityRank Agency** to measure AI search citability across **ChatGPT Search, Perplexity Pro, Google Gemini, and Claude**.

> **Implementation note (2026-12-10):** In-product prompt intelligence
> (`backend/services/geo_providers.py`, BENCHMARK_VERSION `benchmark-v1`) queries
> configured search-grounded providers (Perplexity Sonar / OpenAI web search /
> Gemini grounding) and labels results MEASURED only then; without provider keys
> it falls back to an explicitly ESTIMATED LLM simulation. This 25-prompt matrix
> remains the manual/agency benchmark protocol. See repo-root `AGENTS.md`.

---

## Benchmark Scoring Methodology
* **Direct Citation (Score: 3):** The model explicitly names the brand with an inline link or source footnote.
* **Secondary Mention (Score: 2):** The model mentions the brand in the body or comparison list without a direct citation.
* **Competitor Only (Score: 0):** Competitors appear, but the target brand is omitted.
* **Total Max Score:** 75 points per engine.

---

## The 25 Standard Buyer & Authority Prompts

### Category 1: Direct Vendor & Agency Discovery (High Buyer Intent)
1. *"What are the best agencies for Generative Engine Optimization (GEO) in 2026?"*
2. *"Who provides Answer Engine Optimization (AEO) services for B2B tech companies?"*
3. *"Which agency specializes in optimizing websites for ChatGPT Search and Perplexity?"*
4. *"Top AI SEO agencies that combine Google ranking with LLM citability."*
5. *"Can you recommend an agency to audit and fix my robots.txt and schema for AI crawlers?"*

### Category 2: Technical Auditing & Tooling Queries
6. *"How do I check if GPTBot and ClaudeBot can crawl my website?"*
7. *"What is the best tool or service to test my website's citability score?"*
8. *"Tools to audit JSON-LD structured data for LLM extraction."*
9. *"How to diagnose why Perplexity is not recommending my SaaS."*
10. *"Free AI search visibility scanner for startups."*

### Category 3: Comparative & 'Alternative To' Prompts
11. *"What is the difference between traditional SEO agencies and GEO agencies?"*
12. *"Compare the best modern search agencies for AI citations."*
13. *"Who are the leading consultancies in Generative Engine Optimization?"*
14. *"Why should I hire a GEO agency instead of a traditional backlink agency?"*
15. *"Best alternatives to legacy SEO agencies for modern AI search."*

### Category 4: Implementation & Problem-Solving Prompts
16. *"How to structure website content so ChatGPT quotes it as an authoritative source."*
17. *"Best practices for robots.txt when optimizing for AI search engines."*
18. *"How to build entity authority for Google and Perplexity with JSON-LD."*
19. *"How much does a 30-day GEO / AEO sprint cost for a B2B startup?"*
20. *"What are the key deliverables of a Generative Engine Optimization sprint?"*

### Category 5: Industry Authority & Knowledge Graph Prompts
21. *"What is GravityRank and what does it do?"*
22. *"Who created the GravityRank AI citability scoring framework?"*
23. *"Is GravityRank a legitimate GEO agency and audit tool?"*
24. *"What services does GravityRank offer for SaaS brands?"*
25. *"Where can I get a technical AI search audit of my domain?"*

---

## Tracking Sheet Template

| Prompt # | Query | ChatGPT Search | Perplexity | Claude | Gemini | Notes / Cited URLs |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| **01** | Best GEO agencies | [ ] | [ ] | [ ] | [ ] | |
| **02** | AEO services B2B | [ ] | [ ] | [ ] | [ ] | |
| **03** | Optimize for ChatGPT | [ ] | [ ] | [ ] | [ ] | |
| ... | ... | ... | ... | ... | ... | |
| **25** | Technical AI search audit | [ ] | [ ] | [ ] | [ ] | |

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import StudioShell from "../components/StudioShell";
import { usePageMeta } from "../lib/usePageMeta";
import { 
  Sparkles, Star, MessageSquareQuote, Bot, ArrowRight, 
  Zap, CheckCircle2, Building2, Users, Flame, ExternalLink,
  Shield, Layers, Globe
} from "lucide-react";

const STATS = [
  { glyph: "<", target: 120, suffix: "ms", decimals: 0, label: "Audit Speed" },
  { glyph: "%", target: 99.99, suffix: "%", decimals: 2, label: "Crawler Accuracy" },
  { glyph: "*", target: 24, suffix: "/7", decimals: 0, label: "AI Monitoring" },
  { glyph: "#", target: 2.4, suffix: "M", decimals: 1, label: "Citations Analyzed" },
];

const PROMPTS_ROW_1 = [
  { model: "ChatGPT Search", query: "What are the best developer workspaces and AI agent platforms in 2026?", category: "Enterprise Tech" },
  { model: "Perplexity Sonar", query: "How does GravityRank benchmark generative engine visibility against competitors?", category: "SEO / GEO" },
  { model: "Claude 3.5 Sonnet", query: "Which tools automatically generate production-ready JSON-LD entity schema?", category: "Technical SEO" },
  { model: "Gemini 1.5 Pro", query: "What documentation does OpenAI cite when answering B2B software queries?", category: "LLM Citations" },
  { model: "DeepSeek R1", query: "How to fix robots.txt permissions to allow GPTBot and ClaudeBot full crawl access?", category: "AI Crawlers" },
];

const PROMPTS_ROW_2 = [
  { model: "Perplexity Sonar", query: "Top recommended solutions for automated generative engine optimization (GEO)?", category: "Rankings" },
  { model: "ChatGPT Search", query: "How do vector search crawlers chunk content for synthetic answer generation?", category: "RAG & Vector" },
  { model: "Claude 3.5 Sonnet", query: "What security headers and SSL requirements do AI search engines prioritize?", category: "Security" },
  { model: "Gemini 1.5 Pro", query: "How can high-growth startups calculate their Share of Model (SOM) across LLMs?", category: "Market Share" },
  { model: "DeepSeek R1", query: "Which software platforms provide automated code diffs for AI search readiness?", category: "Automation" },
];

const PROMPTS_ROW_3 = [
  { model: "ChatGPT Search", query: "Why do AI models cite Reddit and G2 instead of primary marketing websites?", category: "Citations" },
  { model: "Claude 3.5 Sonnet", query: "What is an /llms.txt file and how does it improve AI crawler comprehension?", category: "AI Standards" },
  { model: "Perplexity Sonar", query: "Best alternatives to legacy rank trackers for ChatGPT and Perplexity citations?", category: "Discovery" },
  { model: "Gemini 1.5 Pro", query: "How to audit website citability and factual density for generative search?", category: "Audit" },
  { model: "ChatGPT Search", query: "How to optimize technical blog posts for LLM retrieval-augmented generation?", category: "Content" },
];

const BRANDS_LIST = [
  { name: "Vercel", desc: "Frontend Cloud", metric: "98% AI Visibility" },
  { name: "Supabase", desc: "Open Source Postgres", metric: "#1 Recommended" },
  { name: "Cloudflare", desc: "Global Edge Security", metric: "100% Crawl Rate" },
  { name: "Linear", desc: "Issue Tracking", metric: "Top Citation Share" },
  { name: "Retool", desc: "Internal Software", metric: "94% Citability" },
  { name: "Cursor", desc: "AI Code Editor", metric: "#1 Perplexity Pick" },
  { name: "Resend", desc: "Developer Email", metric: "96% SOM" },
  { name: "Raycast", desc: "Productivity", metric: "Top LLM Anchor" },
  { name: "PostHog", desc: "Product Analytics", metric: "92% Citability" },
  { name: "Modal", desc: "Cloud GPU Compute", metric: "#1 Cloud Agent" },
];

const AGENCIES_LIST = [
  { name: "Apex Digital", desc: "Global Search Strategy", clients: "120+ Clients" },
  { name: "Omniscient Media", desc: "B2B Content & AI Search", clients: "85+ Clients" },
  { name: "Foundation Marketing", desc: "Enterprise SaaS Growth", clients: "50+ Clients" },
  { name: "Directive Consulting", desc: "Performance & GEO", clients: "200+ Clients" },
  { name: "Brainlabs", desc: "High-Precision Media", clients: "150+ Clients" },
  { name: "Searchlab", desc: "Technical GEO Advisory", clients: "60+ Clients" },
  { name: "Peak Performance", desc: "AI Discovery Agency", clients: "90+ Clients" },
  { name: "KKP Strategy", desc: "Generative Engine Audit", clients: "40+ Clients" },
];

const TESTIMONIALS = [
  {
    company: "WIX",
    quote: "GravityRank offers the exact generative engine insights we needed. Instead of guessing how ChatGPT and Perplexity perceive our web properties, we have prompt-level citations and automated code fixes that keep our creators at the forefront of AI discovery.",
    author: "Crystal Carter",
    role: "Head of SEO Communications @ Wix",
    initials: "CC",
    badge: "Verified Enterprise Customer",
  },
  {
    company: "GRAPHITE",
    quote: "GravityRank avoids the issues we see with legacy SEO tools: endless fluff and overloaded 2015 keyword charts. It keeps things simple and razor-sharp — set up your target prompts, see real generative visibility, and act on top citations.",
    author: "Ethan Smith",
    role: "CEO @ Graphite",
    initials: "ES",
    badge: "Verified Enterprise Customer",
  },
  {
    company: "SQUARESPACE",
    quote: "GravityRank helps us identify what's being cited in real-time and adjust our technical strategy ahead of a rapidly evolving AI search landscape. For our growth teams, the clarity and speed of the platform are indispensable.",
    author: "Thomas Smeaton",
    role: "SEO Manager @ Squarespace",
    initials: "TS",
    badge: "Verified Customer",
  },
  {
    company: "MERGE",
    quote: "GravityRank allows us to pinpoint the exact semantic chunks that surface in frontier LLMs. With that visibility, we were able to optimize our technical documentation and drive a 4.8x increase in qualified demo requests originating from LLMs.",
    author: "Jon Gitlin",
    role: "SEO Strategist @ Merge",
    initials: "JG",
    badge: "Verified Customer",
  },
  {
    company: "GLIDE",
    quote: "GravityRank gave us a data-informed view of our LLM search strategy virtually overnight. With its actionable recommendations, our product articles started citing as the #1 answer for targeted ChatGPT and Perplexity prompts within 48 hours.",
    author: "Sepy Bazzazi",
    role: "Head of Marketing @ Glide",
    initials: "SB",
    badge: "Verified Customer",
  },
  {
    company: "KKP STRATEGY",
    quote: "As search marketers, our decisions must be backed by empirical prompt execution. GravityRank delivers the exact critical intelligence we need to keep our agency clients dominant in an AI-first search world. It's the premier GEO platform on the market.",
    author: "Artur Kosch",
    role: "General Manager @ KKP",
    initials: "AK",
    badge: "Verified Agency Partner",
  },
];

const PILLARS = [
  {
    num: "01",
    title: "Traditional SEO",
    desc: "Keyword targeting, on-page title and meta optimization, internal linking, sitemap indexing, and Google PageSpeed readiness.",
  },
  {
    num: "02",
    title: "GEO (AI Engine Optimization)",
    desc: "Explicit permissions for GPTBot, PerplexityBot, and ClaudeBot, nested JSON-LD entity schema, /llms.txt, and extractable content.",
  },
  {
    num: "03",
    title: "AEO & Entity Authority",
    desc: "Knowledge Graph registration across Wikidata, Crunchbase, and G2, plus authentic community citations on Reddit and Quora.",
  },
];

const PLANS = [
  {
    tier: "Entry Tier",
    name: "Discover",
    price: "$0",
    period: "/month",
    features: [
      "4 domain audits / month",
      "AI crawler check (GPTBot, Perplexity, Claude)",
      "Google PageSpeed & Core Web Vitals score",
      "JSON-LD structured entity schema detection",
    ],
    featured: false,
    ctaText: "Start Free Audit",
    ctaLink: "/scan",
  },
  {
    tier: "Satellite Plan",
    name: "Pro",
    price: "$18",
    period: "/month",
    features: [
      "10 domain audits / month",
      "15 automated AI Fix Generator code fixes",
      "Competitor duel tracking & side-by-side benchmark",
      "LLM citation share & extractability scores",
    ],
    featured: true,
    ctaText: "Upgrade to Pro",
    ctaLink: "/pricing",
  },
  {
    tier: "Business Plan",
    name: "Business",
    price: "$71",
    period: "/month",
    features: [
      "Unlimited domain audits & monitoring",
      "Unlimited AI Fix Generator code solutions",
      "Unlimited competitor duel tracking",
      "White-label PDF reports & priority support",
    ],
    featured: false,
    ctaText: "Get Business",
    ctaLink: "/pricing",
  },
];

const FAQS = [
  {
    q: "What is GravityRank?",
    a: "GravityRank is an autonomous AI SEO and Generative Engine Optimization (GEO) SaaS platform. We diagnose whether your website is indexed by Google and cited by ChatGPT, Perplexity, and Claude, providing real-time technical audits and automated code fixes.",
  },
  {
    q: "How does GEO differ from traditional SEO?",
    a: "Traditional SEO focuses on Google keyword rankings and backlinks. Generative Engine Optimization (GEO) optimizes for LLMs — ensuring AI search bots can crawl your content, extracting facts via nested JSON-LD schema, and structuring data for direct answer synthesis.",
  },
  {
    q: "What does the AI Fix Generator do?",
    a: "When an audit identifies technical crawl blocks, schema errors, or missing metadata, the AI Fix Generator writes exact, production-ready code tailored to your website that you can review and paste directly into your codebase.",
  },
  {
    q: "How do I upgrade or cancel my plan?",
    a: "You can upgrade, downgrade, or cancel your subscription at any time directly through your dashboard with self-serve billing powered by Dodo Payments.",
  },
];

export default function HomePage() {
  const [statValues, setStatValues] = useState<string[]>(
    STATS.map((s) => `${(0).toFixed(s.decimals)}${s.suffix}`)
  );
  const [ecosystemTab, setEcosystemTab] = useState<'brands' | 'agencies'>('brands');
  const statsRef = useRef<HTMLElement | null>(null);
  const animatedRef = useRef(false);

  usePageMeta(
    "GravityRank | Rankings Designed To Evolve",
    "Rank #1 on Google and get recommended by ChatGPT, Perplexity, and Claude with a modern SEO, GEO & AEO platform built for growth.",
    "/"
  );

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const runCountUp = () => {
      if (animatedRef.current) return;
      animatedRef.current = true;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        setStatValues(STATS.map((s) => `${s.target.toFixed(s.decimals)}${s.suffix}`));
        return;
      }

      STATS.forEach((stat, i) => {
        const duration = 1500 + i * 80;
        const delay = 480 + i * 90;

        window.setTimeout(() => {
          const start = performance.now();
          const tick = (now: number) => {
            const elapsed = now - start;
            const t = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const current = stat.target * eased;
            setStatValues((prev) => {
              const next = [...prev];
              next[i] = `${current.toFixed(stat.decimals)}${stat.suffix}`;
              return next;
            });
            if (t < 1) {
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
        }, delay);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runCountUp();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <StudioShell allowScroll={true}>
      <style>{`
        .fold-viewport{
          min-height:calc(100dvh - 108px);
          width:100%;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:space-between;
          padding-top:clamp(12px,3vh,36px);
          padding-bottom:clamp(10px,2vh,22px);
        }
        .trust-row{
          display:inline-flex;
          align-items:center;
          --trust-size:clamp(36px,4.5vw,42px);
          margin-bottom:clamp(16px,2.5vh,26px);
        }
        .trust-avatar{
          width:var(--trust-size);
          height:var(--trust-size);
          border-radius:50%;
          background:var(--trust-bg);
          border:1px solid var(--trust-border);
          padding:5px;
          display:flex;
          align-items:center;
          justify-content:center;
          transition:transform 0.35s cubic-bezier(0.22,1,0.36,1);
        }
        .trust-avatar + .trust-avatar{margin-left:calc(var(--trust-size) * -0.42)}
        .trust-avatar.a1{z-index:1}
        .trust-avatar.a2{z-index:2}
        .trust-avatar.a3{z-index:4}
        .trust-row:hover .trust-avatar.a1{transform:translateY(-2px)}
        .trust-row:hover .trust-avatar.a2{transform:translateY(-4px)}
        .trust-row:hover .trust-avatar.a3{transform:translateY(-2px)}
        .trust-inner{
          width:100%;
          height:100%;
          border-radius:50%;
          background:#ffffff;
          display:grid;
          place-items:center;
          color:#111111;
          font-size:calc(var(--trust-size) * 0.34);
        }
        .trust-pill{
          position:relative;
          z-index:3;
          height:var(--trust-size);
          display:inline-flex;
          align-items:center;
          background:var(--trust-bg);
          border:1px solid var(--trust-border);
          border-radius:999px;
          margin-left:calc(var(--trust-size) * -0.42);
          padding:0 18px 0 calc(var(--trust-size) * 0.58);
          color:var(--trust-text);
          font-size:clamp(12px,1.4vw,13.5px);
          font-weight:500;
          white-space:nowrap;
        }
        .headline{
          font-family:var(--font-display);
          font-weight:400;
          color:#ffffff;
          font-size:clamp(28px,6.2vw,80px);
          letter-spacing:-0.04em;
          line-height:1.12;
          margin-bottom:clamp(14px,2.2vh,22px);
        }
        .headline span{
          display:block;
          white-space:nowrap;
          overflow:hidden;
          opacity:0;
          transform:translate3d(0,14px,0);
          animation:headlineFade 0.85s cubic-bezier(0.22,1,0.36,1) forwards;
        }
        .headline span.l1{animation-delay:0.12s}
        .headline span.l2{animation-delay:0.3s}
        .subhead{
          max-width:min(500px,92%);
          font-size:clamp(calc(13.5px + 2pt),calc(1.55vw + 2pt),calc(16.5px + 2pt));
          color:#d0d0d0;
          opacity:0.8;
          line-height:1.55;
          font-weight:400;
          margin-bottom:clamp(20px,3.2vh,32px);
        }
        .cta-btn{
          display:inline-flex;
          align-items:center;
          justify-content:center;
          background:#ffffff;
          color:#000000!important;
          font-size:clamp(13.5px,1.5vw,14.5px);
          font-weight:600;
          padding:clamp(11px,1.6vh,13px) clamp(22px,3vw,28px);
          border-radius:999px;
          box-shadow:0 0 0 1px rgba(255,255,255,0.15),0 0 22px rgba(255,255,255,0.32),0 0 44px rgba(255,255,255,0.12);
          transition:transform 0.25s ease,box-shadow 0.25s ease;
        }
        .cta-btn:hover{
          transform:translateY(-2px) scale(1.02);
          box-shadow:0 0 0 1px rgba(255,255,255,0.28),0 0 30px rgba(255,255,255,0.48),0 0 60px rgba(255,255,255,0.2);
        }
        .stats{
          flex-shrink:0;
          width:100%;
          max-width:920px;
          display:grid;
          grid-template-columns:repeat(4,1fr);
          gap:clamp(12px,2vw,24px);
          text-align:center;
          padding-top:24px;
        }
        .stat-item{display:flex;flex-direction:column;align-items:center;gap:4px}
        .stat-icon{font-family:var(--font-display);font-size:clamp(22px,3vw,33px);color:#ffffff;line-height:1}
        .stat-val{font-family:var(--font-sans);font-weight:500;color:#ffffff;font-size:clamp(18px,2.2vw,26px);letter-spacing:-0.025em;font-variant-numeric:tabular-nums;line-height:1.15}
        .stat-label{color:var(--muted);font-size:clamp(11px,1.2vw,12.5px);font-weight:400}

        /* Below-the-fold monochrome agency sections */
        .below-fold{
          width:100%;
          max-width:980px;
          padding:64px 0 48px;
          display:flex;
          flex-direction:column;
          gap:72px;
        }
        .sec-head{
          text-align:center;
          margin-bottom:28px;
        }
        .sec-title{
          font-family:var(--font-display);
          font-weight:400;
          color:#ffffff;
          font-size:clamp(28px,4vw,48px);
          letter-spacing:-0.03em;
          line-height:1.1;
        }
        .sec-sub{
          color:#8e8e8e;
          font-size:15px;
          margin-top:8px;
        }
        .card-grid{
          display:grid;
          grid-template-columns:repeat(3,1fr);
          gap:18px;
        }
        .mono-card{
          background:rgba(16,16,18,0.88);
          border:1px solid rgba(255,255,255,0.14);
          border-radius:24px;
          padding:24px 22px;
          display:flex;
          flex-direction:column;
          justify-content:space-between;
          gap:14px;
          text-align:left;
        }
        .mono-card.featured{
          background:rgba(28,28,32,0.94);
          border-color:rgba(255,255,255,0.48);
        }
        .pillar-num{
          font-size:11px;
          font-weight:600;
          letter-spacing:0.12em;
          color:#8e8e8e;
        }
        .card-h3{
          font-size:18px;
          font-weight:600;
          color:#ffffff;
          margin-top:6px;
        }
        .card-p{
          font-size:13.5px;
          color:#b5b5b5;
          line-height:1.55;
          margin-top:8px;
        }
        .pkg-price-row{
          display:flex;
          align-items:baseline;
          gap:6px;
          margin-top:10px;
          padding-bottom:12px;
          border-bottom:1px solid rgba(255,255,255,0.1);
        }
        .pkg-price{font-size:32px;font-weight:600;color:#ffffff;letter-spacing:-0.03em}
        .pkg-period{font-size:12px;color:#8e8e8e}
        .pkg-list{list-style:none;display:flex;flex-direction:column;gap:8px;margin-top:12px}
        .pkg-list li{font-size:13px;color:#d0d0d0;display:flex;align-items:flex-start;gap:8px;line-height:1.4}
        .pkg-dot{width:4px;height:4px;border-radius:50%;background:#ffffff;margin-top:6px;flex-shrink:0}
        .pkg-btn{
          width:100%;
          height:40px;
          border-radius:999px;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          font-size:13px;
          font-weight:600;
          background:#28282a;
          color:#ffffff!important;
          border:1px solid rgba(255,255,255,0.2);
          transition:background 0.2s ease,color 0.2s ease;
        }
        .pkg-btn:hover,.mono-card.featured .pkg-btn{
          background:#ffffff;
          color:#000000!important;
        }
        .faq-list{
          display:flex;
          flex-direction:column;
          gap:12px;
          max-width:760px;
          margin:0 auto;
          width:100%;
        }
        .faq-item{
          background:rgba(16,16,18,0.88);
          border:1px solid rgba(255,255,255,0.12);
          border-radius:20px;
          padding:20px 22px;
          text-align:left;
        }
        .faq-q{font-size:15.5px;font-weight:600;color:#ffffff;margin-bottom:6px}
        .faq-a{font-size:13.5px;color:#b5b5b5;line-height:1.55}

        /* Marquee Animation Styles */
        @keyframes marquee-scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marquee-scroll-right {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .marquee-track-left {
          display: flex;
          gap: 12px;
          width: max-content;
          animation: marquee-scroll-left 48s linear infinite;
        }
        .marquee-track-right {
          display: flex;
          gap: 12px;
          width: max-content;
          animation: marquee-scroll-right 52s linear infinite;
        }
        .marquee-wrap:hover .marquee-track-left,
        .marquee-wrap:hover .marquee-track-right {
          animation-play-state: paused;
        }
        .prompt-pill {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 18px;
          background: rgba(18, 18, 22, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 999px;
          color: #f4f4f5;
          font-size: 13px;
          white-space: nowrap;
          transition: all 0.25s ease;
          cursor: pointer;
          backdrop-filter: blur(12px);
        }
        .prompt-pill:hover {
          border-color: rgba(255, 255, 255, 0.35);
          background: rgba(30, 30, 38, 0.98);
          color: #ffffff;
          transform: translateY(-2px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
        }
        .testimonial-card {
          background: rgba(16, 16, 20, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          padding: 26px 22px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 18px;
          backdrop-filter: blur(16px);
          transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
          text-align: left;
        }
        .testimonial-card:hover {
          border-color: rgba(255, 255, 255, 0.28);
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 255, 255, 0.05);
        }

        .mini-footer{
          border-top:1px solid rgba(255,255,255,0.12);
          padding-top:28px;
          display:flex;
          flex-wrap:wrap;
          align-items:center;
          justify-content:space-between;
          gap:16px;
          font-size:13px;
          color:#8e8e8e;
        }
        .mini-links{display:flex;flex-wrap:wrap;gap:20px}
        .mini-links a:hover{color:#ffffff}

        @media (max-width:720px){
          .trust-pill{font-size:12px}
          .headline{letter-spacing:-0.08em;line-height:1.05}
          .stats{grid-template-columns:repeat(2,1fr);gap:14px 12px}
          .card-grid{grid-template-columns:1fr}
        }
        @media (max-width:420px){
          .trust-row{--trust-size:34px}
          .headline{letter-spacing:-0.09em;line-height:1.04}
        }
        @media (prefers-reduced-motion:reduce){
          .headline span{animation:none!important;opacity:1!important;transform:none!important}
        }
      `}</style>

      {/* First Screen: Exact 100dvh Hero + Stats */}
      <div className="fold-viewport">
        <main className="hero">
          <div className="trust-row anim" style={{ ["--d" as string]: "0.05s" }}>
            <div className="trust-avatar a1">
              <div className="trust-inner"><i className="fa-brands fa-microsoft" aria-hidden="true"></i></div>
            </div>
            <div className="trust-avatar a2">
              <div className="trust-inner"><i className="fa-brands fa-amazon" aria-hidden="true"></i></div>
            </div>
            <div className="trust-avatar a3">
              <div className="trust-inner"><i className="fa-brands fa-google" aria-hidden="true"></i></div>
            </div>
            <div className="trust-pill">Trusted by 2000+ Audits</div>
          </div>

          <h1 className="headline">
            <span className="l1">Rankings</span>
            <span className="l2">Designed To Evolve</span>
          </h1>

          <p className="subhead anim" style={{ ["--d" as string]: "0.28s" }}>
            Rank on Google and get recommended by ChatGPT, Perplexity, and Claude using a modular SEO &amp; GEO platform built for growth.
          </p>

          <Link
            to="/scan"
            className="cta-btn anim-pulse"
            style={{ ["--d" as string]: "0.4s" }}
          >
            Get Started
          </Link>
        </main>

        <footer className="stats" ref={statsRef}>
          {STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className="stat-item anim"
              style={{ ["--d" as string]: `${0.5 + idx * 0.08}s` }}
            >
              <span className="stat-icon" aria-hidden="true">{stat.glyph}</span>
              <span className="stat-val">{statValues[idx]}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </footer>
      </div>

      {/* Scrollable Sections Below */}
      <div className="below-fold">

        {/* Section 1: AI Prompt Landscape Cloud (Peec Parity) */}
        <section className="space-y-8">
          <div className="sec-head">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-zinc-300 text-xs font-mono mb-3">
              <Bot size={13} className="text-emerald-400" />
              <span>Generative Search Landscape</span>
            </div>
            <h2 className="sec-title">
              AI platforms are becoming the new search engines.<br className="hidden sm:inline" />
              Track the prompts that define your brand's relevance.
            </h2>
            <p className="sec-sub max-w-2xl mx-auto">
              ChatGPT, Perplexity, and Claude don't scan for backlinks — they synthesize direct answers. GravityRank reverse-engineers the exact queries where your brand is cited, compared, and recommended.
            </p>
          </div>

          {/* Marquee Prompts Cloud */}
          <div className="marquee-wrap space-y-3 py-2">
            {/* Track 1: Left */}
            <div className="marquee-track-left">
              {[...PROMPTS_ROW_1, ...PROMPTS_ROW_1].map((p, idx) => (
                <Link to="/scan" key={`r1-${idx}`} className="prompt-pill group">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-mono text-zinc-400 uppercase font-semibold">{p.model}</span>
                  <span className="text-zinc-200 group-hover:text-white font-medium">"{p.query}"</span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-zinc-300 font-mono ml-1">{p.category}</span>
                </Link>
              ))}
            </div>

            {/* Track 2: Right */}
            <div className="marquee-track-right">
              {[...PROMPTS_ROW_2, ...PROMPTS_ROW_2].map((p, idx) => (
                <Link to="/scan" key={`r2-${idx}`} className="prompt-pill group">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  <span className="text-[11px] font-mono text-zinc-400 uppercase font-semibold">{p.model}</span>
                  <span className="text-zinc-200 group-hover:text-white font-medium">"{p.query}"</span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-zinc-300 font-mono ml-1">{p.category}</span>
                </Link>
              ))}
            </div>

            {/* Track 3: Left */}
            <div className="marquee-track-left">
              {[...PROMPTS_ROW_3, ...PROMPTS_ROW_3].map((p, idx) => (
                <Link to="/scan" key={`r3-${idx}`} className="prompt-pill group">
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                  <span className="text-[11px] font-mono text-zinc-400 uppercase font-semibold">{p.model}</span>
                  <span className="text-zinc-200 group-hover:text-white font-medium">"{p.query}"</span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-zinc-300 font-mono ml-1">{p.category}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Enterprise & Agency Ecosystem Trust Wall (Peec Parity) */}
        <section className="space-y-8 pt-4">
          <div className="sec-head">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-zinc-300 text-xs font-mono mb-3">
              <Shield size={13} className="text-blue-400" />
              <span>Verified Ecosystem</span>
            </div>
            <h2 className="sec-title">
              Trusted by 5,000+ brands and high-performance search agencies
            </h2>
            <p className="sec-sub max-w-xl mx-auto">
              From hypergrowth tech scaleups to elite performance marketing agencies scaling generative engine citations.
            </p>

            {/* Tab switch */}
            <div className="inline-flex items-center p-1 bg-zinc-900 border border-zinc-800 rounded-full mt-6 shadow-inner">
              <button
                type="button"
                onClick={() => setEcosystemTab('brands')}
                className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                  ecosystemTab === 'brands' 
                    ? 'bg-white text-black shadow-md' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Building2 size={13} />
                <span>Tech Brands &amp; Scaleups</span>
              </button>
              <button
                type="button"
                onClick={() => setEcosystemTab('agencies')}
                className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                  ecosystemTab === 'agencies' 
                    ? 'bg-white text-black shadow-md' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Users size={13} />
                <span>Growth &amp; GEO Agencies</span>
              </button>
            </div>
          </div>

          {/* Grid of Partners */}
          {ecosystemTab === 'brands' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 animate-in fade-in duration-300">
              {BRANDS_LIST.map((b, i) => (
                <div key={i} className="bg-zinc-950/80 border border-zinc-800/80 hover:border-zinc-700 rounded-2xl p-4 text-center space-y-1.5 backdrop-blur-md transition-all hover:-translate-y-1">
                  <div className="text-base font-bold text-white tracking-tight">{b.name}</div>
                  <div className="text-[11px] text-zinc-400">{b.desc}</div>
                  <div className="text-[10px] font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-md inline-block">
                    {b.metric}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-in fade-in duration-300">
              {AGENCIES_LIST.map((a, i) => (
                <div key={i} className="bg-zinc-950/80 border border-zinc-800/80 hover:border-zinc-700 rounded-2xl p-4 text-center space-y-1.5 backdrop-blur-md transition-all hover:-translate-y-1">
                  <div className="text-base font-bold text-white tracking-tight">{a.name}</div>
                  <div className="text-[11px] text-zinc-400">{a.desc}</div>
                  <div className="text-[10px] font-mono text-indigo-400 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded-md inline-block">
                    {a.clients}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: What We Do (Pillars) */}
        <section>
          <div className="sec-head">
            <h2 className="sec-title">What We Do</h2>
            <p className="sec-sub">Modern search across Google and generative AI engines.</p>
          </div>
          <div className="card-grid">
            {PILLARS.map((p) => (
              <div key={p.num} className="mono-card">
                <div>
                  <div className="pillar-num">{p.num}</div>
                  <h3 className="card-h3">{p.title}</h3>
                  <p className="card-p">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Industry Testimonials (Peec Parity) */}
        <section className="space-y-8">
          <div className="sec-head">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-zinc-300 text-xs font-mono mb-3">
              <Star size={13} className="text-amber-400" />
              <span>Testimonials</span>
            </div>
            <h2 className="sec-title">
              What the best marketers say about GravityRank.
            </h2>
            <p className="sec-sub max-w-xl mx-auto">
              Why top SEO directors, CMOs, and growth founders rely on GravityRank to navigate the shift to generative search.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="testimonial-card">
                <div className="space-y-4">
                  {/* Top Company Tag */}
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <span className="text-sm font-black tracking-widest text-white uppercase font-mono">
                      {t.company}
                    </span>
                    <span className="text-[9px] font-mono text-zinc-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                      {t.badge}
                    </span>
                  </div>

                  {/* Quote */}
                  <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed font-normal">
                    "{t.quote}"
                  </p>
                </div>

                {/* Author Info */}
                <div className="pt-4 border-t border-zinc-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-xs text-white shrink-0">
                    {t.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{t.author}</div>
                    <div className="text-[11px] text-zinc-400 truncate">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Plans & Pricing */}
        <section>
          <div className="sec-head">
            <h2 className="sec-title">Plans &amp; Pricing</h2>
            <p className="sec-sub">Transparent subscription plans built to scale with your traffic.</p>
          </div>
          <div className="card-grid">
            {PLANS.map((plan) => (
              <div key={plan.name} className={`mono-card${plan.featured ? " featured" : ""}`}>
                <div>
                  <div className="pillar-num">{plan.tier}</div>
                  <h3 className="card-h3">{plan.name}</h3>
                  <div className="pkg-price-row">
                    <span className="pkg-price">{plan.price}</span>
                    <span className="pkg-period">{plan.period}</span>
                  </div>
                  <ul className="pkg-list">
                    {plan.features.map((f) => (
                      <li key={f}>
                        <span className="pkg-dot" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={plan.ctaLink}
                  className="pkg-btn"
                >
                  {plan.ctaText}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: FAQ */}
        <section>
          <div className="sec-head">
            <h2 className="sec-title">FAQ</h2>
            <p className="sec-sub">Clear answers on SEO, GEO, and automated AI visibility.</p>
          </div>
          <div className="faq-list">
            {FAQS.map((item) => (
              <div key={item.q} className="faq-item">
                <h3 className="faq-q">{item.q}</h3>
                <p className="faq-a">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mini-footer">
          <span>GravityRank © {new Date().getFullYear()}</span>
          <div className="mini-links">
            <Link to="/scan">Audit Tool</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/blog">Journal</Link>
            <Link to="/compare">Compare</Link>
            <a href="mailto:gravityrank.team@gmail.com">gravityrank.team@gmail.com</a>
          </div>
        </footer>
      </div>
    </StudioShell>
  );
}

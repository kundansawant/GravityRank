import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import StudioShell from "../components/StudioShell";
import { usePageMeta } from "../lib/usePageMeta";

const STATS = [
  { glyph: "<", target: 120, suffix: "ms", decimals: 0, label: "Audit Speed" },
  { glyph: "%", target: 99.99, suffix: "%", decimals: 2, label: "Crawler Accuracy" },
  { glyph: "*", target: 24, suffix: "/7", decimals: 0, label: "AI Monitoring" },
  { glyph: "#", target: 2.4, suffix: "M", decimals: 1, label: "Citations Analyzed" },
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

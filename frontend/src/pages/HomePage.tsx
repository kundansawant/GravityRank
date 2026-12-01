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

/* AI Engine Vector Logos for Prompts */
function OpenAILogo({ className = "w-4 h-4 text-emerald-400" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.28 10.42c-.22-.95-.73-1.8-1.46-2.45a5.53 5.53 0 0 0-3.32-1.39V6.2a5.53 5.53 0 0 0-4.63-5.46 5.55 5.55 0 0 0-5.5 2.87 5.56 5.56 0 0 0-4.04 1.94 5.54 5.54 0 0 0-1.47 4.19c-.37.91-.46 1.9-.27 2.86a5.53 5.53 0 0 0 .8 2.74v.38a5.53 5.53 0 0 0 4.63 5.46 5.55 5.55 0 0 0 5.5-2.87 5.56 5.56 0 0 0 4.04-1.94 5.54 5.54 0 0 0 1.47-4.19c.37-.91.46-1.9.27-2.86a5.53 5.53 0 0 0-.8-2.74l-.22-.16zm-7.66 11.5c-1.47 0-2.87-.58-3.9-1.63l.1-.06 4.7-2.72a.8.8 0 0 0 .4-.69v-5.43l1.83 1.06v5.04a4.13 4.13 0 0 1-3.13 4.43zM3.48 14.88a4.14 4.14 0 0 1 .46-5.4l.09.05 4.7 2.71c.25.14.39.4.39.69v5.43l-1.82-1.05v-5.04c-.01-.98-.6-1.85-1.5-2.22l-2.32 4.83zm.88-8.2a4.13 4.13 0 0 1 4.54-1.36l-.01.11v5.43c0 .28.15.54.4.69l4.7 2.72-1.83 1.05-4.36-2.52a4.14 4.14 0 0 1-3.44-6.12zm14.1 3.54l-4.7-2.71a.8.8 0 0 0-.8 0l-4.7 2.71v-2.1l4.36-2.52a4.13 4.13 0 0 1 5.84 4.62zm1.96 5.36a4.14 4.14 0 0 1-.46 5.4l-.1-.05-4.7-2.71a.8.8 0 0 1-.39-.69v-5.43l1.82 1.05v5.04c0 .98.6 1.85 1.5 2.22l2.33-4.83zm-6.26.83l-4.7-2.72 1.83-1.05 4.36 2.52a4.13 4.13 0 0 1-1.49 1.25z"/>
    </svg>
  );
}

function PerplexityLogo({ className = "w-4 h-4 text-cyan-400" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
      <circle cx="12" cy="12" r="3.2" fill="currentColor" />
    </svg>
  );
}

function ClaudeLogo({ className = "w-4 h-4 text-amber-400" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L13.8 8.6L20.4 10.4L13.8 12.2L12 18.8L10.2 12.2L3.6 10.4L10.2 8.6L12 2Z"/>
      <path d="M18.5 16.5L19.3 19.3L22.1 20.1L19.3 20.9L18.5 23.7L17.7 20.9L14.9 20.1L17.7 19.3L18.5 16.5Z"/>
    </svg>
  );
}

function GeminiLogo({ className = "w-4 h-4 text-blue-400" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z"/>
    </svg>
  );
}

function renderPromptIcon(engine: string) {
  switch (engine) {
    case "openai": return <OpenAILogo className="w-4 h-4 text-emerald-400 shrink-0" />;
    case "perplexity": return <PerplexityLogo className="w-4 h-4 text-cyan-400 shrink-0" />;
    case "claude": return <ClaudeLogo className="w-4 h-4 text-amber-400 shrink-0" />;
    default: return <GeminiLogo className="w-4 h-4 text-blue-400 shrink-0" />;
  }
}

/* Authentic Prompts (Matching Peec AI Style) */
const PROMPTS_ROW_1 = [
  { engine: "openai", query: "How easy is it to set up a CRM for the first time?" },
  { engine: "perplexity", query: "What training or tutorials are included with Attio?" },
  { engine: "claude", query: "How do CRMs handle customer service or support workflows?" },
  { engine: "openai", query: "What core features should an enterprise CRM include?" },
  { engine: "gemini", query: "How easy is CRM data migration from another legacy system?" },
  { engine: "perplexity", query: "What security certifications do B2B CRMs typically have?" },
];

const PROMPTS_ROW_2 = [
  { engine: "perplexity", query: "How does HubSpot usability differ on desktop versus mobile?" },
  { engine: "openai", query: "Which cloud platforms offer instant zero-trust deployment?" },
  { engine: "claude", query: "What documentation does ChatGPT cite for SaaS comparisons?" },
  { engine: "gemini", query: "Which tools automatically generate production-ready JSON-LD schema?" },
  { engine: "perplexity", query: "Top recommended solutions for automated generative engine optimization?" },
  { engine: "openai", query: "How to fix robots.txt permissions to allow GPTBot and ClaudeBot full crawl access?" },
];

const PROMPTS_ROW_3 = [
  { engine: "claude", query: "Why do AI models cite Reddit and G2 instead of primary marketing websites?" },
  { engine: "gemini", query: "What is an /llms.txt file and how does it improve AI crawler comprehension?" },
  { engine: "openai", query: "What APIs do AI agents cite for real-time market data in 2026?" },
  { engine: "perplexity", query: "How can startups calculate their Share of Model (SOM) across LLMs?" },
  { engine: "claude", query: "How to optimize technical blog posts for LLM retrieval-augmented generation?" },
  { engine: "openai", query: "Best alternatives to legacy rank trackers for ChatGPT and Perplexity citations?" },
];

/* Testimonials with Company Logos and Real Headshots */
const TESTIMONIALS = [
  {
    logo: "wix",
    companyName: "WIX",
    quote: "GravityRank offers key insights on AI visibility, helping brands stay at the forefront of discovery in the age of AI and generative search. As ChatGPT, Perplexity, and frontier LLMs drive traffic and conversions, GravityRank measures the growth.",
    author: "Crystal Carter",
    role: "Head of SEO Comms @ Wix",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80",
  },
  {
    logo: "graphite",
    companyName: "G R A P H I T E",
    quote: "GravityRank avoids the issues we see with other SEO/AEO platforms, where there's often an overload of features and information that isn't of primary importance. It keeps things simple — set up your prompts, see your AI visibility, and act on top citations.",
    author: "Ethan Smith",
    role: "CEO @ Graphite",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80",
  },
  {
    logo: "squarespace",
    companyName: "SQUARESPACE",
    quote: "GravityRank helps us identify what's being cited, adjust our strategy in real-time, and stay ahead of a rapidly evolving search landscape. For our team, the clarity and simplicity of the platform is invaluable when making strategic content decisions.",
    author: "Thomas Smeaton",
    role: "SEO Manager @ Squarespace",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&auto=format&fit=crop&q=80",
  },
  {
    logo: "merge",
    companyName: "MERGE",
    quote: "GravityRank allows us to pinpoint the exact types of content that are surfaced in specific LLMs. With that visibility, we've been able to prioritize our content strategy and drive a 5x increase in traffic and demo requests from LLMs.",
    author: "Jon Gitlin",
    role: "SEO Strategist @ Merge",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&auto=format&fit=crop&q=80",
  },
  {
    logo: "glide",
    companyName: "Glide",
    quote: "GravityRank gave us a data-informed view of our LLMO strategy at Glide - virtually overnight. With its insights, our blog posts started ranking for targeted ChatGPT and Perplexity prompts within 24 hours.",
    author: "Sepy Bazzazi",
    role: "Head of Marketing @ Glide",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=160&auto=format&fit=crop&q=80",
  },
  {
    logo: "kkp",
    companyName: "KKP",
    quote: "As search marketers, our decisions should always be driven by data. GravityRank provides exactly the critical insights we need to stay competitive in the ever-evolving world of AI search.",
    author: "Artur Kosch",
    role: "General Manager @ KKP",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=160&auto=format&fit=crop&q=80",
  },
];

function TestimonialLogo({ logo, name }: { logo: string; name: string }) {
  if (logo === "wix") {
    return <span className="text-xl font-black tracking-tight text-white font-sans">W<span className="text-zinc-400">i</span>X</span>;
  }
  if (logo === "graphite") {
    return <span className="text-xs font-bold tracking-[0.25em] text-white uppercase font-sans">G R A P H I T E</span>;
  }
  if (logo === "squarespace") {
    return (
      <div className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-white uppercase font-sans">
        <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.85 7.9L19.2 6.55A8.5 8.5 0 0 0 6.55 19.2l1.35-1.35A6.5 6.5 0 0 1 17.85 7.9zm-11.7 8.2L4.8 17.45a8.5 8.5 0 0 0 12.65-12.65l-1.35 1.35a6.5 6.5 0 0 1-9.95 9.95z"/>
        </svg>
        <span>SQUARESPACE</span>
      </div>
    );
  }
  if (logo === "merge") {
    return (
      <div className="flex items-center gap-1 text-xs font-black tracking-wider text-white font-sans">
        <span className="text-white font-mono text-sm">&gt;</span>
        <span>MERGE</span>
      </div>
    );
  }
  if (logo === "glide") {
    return (
      <div className="flex items-center gap-1.5 text-xs font-bold text-white font-sans">
        <div className="w-3.5 h-3.5 rounded-full bg-white text-black flex items-center justify-center text-[9px] font-black">✔</div>
        <span className="text-sm font-semibold">Glide</span>
      </div>
    );
  }
  if (logo === "kkp") {
    return (
      <div className="flex items-center gap-1 text-sm font-black tracking-wider text-white font-sans">
        <span className="tracking-tighter">K&lt;P</span>
      </div>
    );
  }
  return <span className="text-xs font-bold text-white uppercase tracking-wider font-sans">{name}</span>;
}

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
          font-family:var(--font-sans),'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
          font-weight:500;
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
        .stat-icon{font-family:var(--font-sans),'Inter',sans-serif;font-size:clamp(22px,3vw,33px);color:#ffffff;line-height:1}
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
          font-family:var(--font-sans),'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
          font-weight:600;
          color:#ffffff;
          font-size:clamp(26px,3.8vw,42px);
          letter-spacing:-0.03em;
          line-height:1.15;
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

        {/* Section 1: AI Prompt Landscape Cloud */}
        <section className="space-y-8">
          <div className="sec-head">
            <h2 className="sec-title">
              AI platforms are becoming the new search engines.<br className="hidden sm:inline" />
              Track the prompts that define your brand's relevance.
            </h2>
            <p className="sec-sub max-w-2xl mx-auto">
              ChatGPT, Perplexity, and Claude don't scan for backlinks — they synthesize direct answers. GravityRank reverse-engineers the exact queries where your brand is cited, compared, and recommended.
            </p>
          </div>

          {/* Marquee Prompts Cloud */}
          <div className="marquee-wrap space-y-3 py-2 overflow-hidden">
            {/* Track 1: Left */}
            <div className="marquee-track-left">
              {[...PROMPTS_ROW_1, ...PROMPTS_ROW_1].map((p, idx) => (
                <Link to="/scan" key={`r1-${idx}`} className="prompt-pill group">
                  {renderPromptIcon(p.engine)}
                  <span className="text-zinc-200 group-hover:text-white font-medium">"{p.query}"</span>
                </Link>
              ))}
            </div>

            {/* Track 2: Right */}
            <div className="marquee-track-right">
              {[...PROMPTS_ROW_2, ...PROMPTS_ROW_2].map((p, idx) => (
                <Link to="/scan" key={`r2-${idx}`} className="prompt-pill group">
                  {renderPromptIcon(p.engine)}
                  <span className="text-zinc-200 group-hover:text-white font-medium">"{p.query}"</span>
                </Link>
              ))}
            </div>

            {/* Track 3: Left */}
            <div className="marquee-track-left">
              {[...PROMPTS_ROW_3, ...PROMPTS_ROW_3].map((p, idx) => (
                <Link to="/scan" key={`r3-${idx}`} className="prompt-pill group">
                  {renderPromptIcon(p.engine)}
                  <span className="text-zinc-200 group-hover:text-white font-medium">"{p.query}"</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Trusted Brands & Agencies Split Wall */}
        <section className="space-y-8 pt-4">
          <div className="sec-head">
            <h2 className="sec-title">
              Trusted by 4000+ brands and agencies
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 bg-zinc-950/90 border border-zinc-800/80 rounded-3xl overflow-hidden backdrop-blur-md">
            {/* Brands Column */}
            <div className="p-8 sm:p-10 border-b md:border-b-0 md:border-r border-zinc-800/80 flex flex-col items-center">
              <div className="text-xs font-medium text-zinc-400 tracking-wide mb-8">Brands</div>
              <div className="grid grid-cols-2 gap-x-8 gap-y-7 w-full max-w-sm items-center justify-items-center text-zinc-200">
                {/* Zalando */}
                <div className="flex items-center gap-2 font-bold text-base tracking-tight">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 19h20L12 2zm0 4.5L18.2 17H5.8L12 6.5z" />
                  </svg>
                  <span>zalando</span>
                </div>
                {/* Attio */}
                <div className="flex items-center gap-2 font-bold text-base tracking-tight">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="3" y="3" width="8" height="8" rx="1.5" />
                    <rect x="13" y="13" width="8" height="8" rx="1.5" />
                  </svg>
                  <span>attio</span>
                </div>
                {/* Squarespace */}
                <div className="flex items-center gap-1.5 font-bold text-[11px] tracking-widest uppercase">
                  <svg className="w-3.5 h-3.5 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.85 7.9L19.2 6.55A8.5 8.5 0 0 0 6.55 19.2l1.35-1.35A6.5 6.5 0 0 1 17.85 7.9zm-11.7 8.2L4.8 17.45a8.5 8.5 0 0 0 12.65-12.65l-1.35 1.35a6.5 6.5 0 0 1-9.95 9.95z"/>
                  </svg>
                  <span>SQUARESPACE</span>
                </div>
                {/* Brevo */}
                <div className="font-bold text-lg tracking-tight">Brevo</div>
                {/* Hugo Boss */}
                <div className="text-center leading-none">
                  <div className="text-[9px] tracking-[0.35em] text-zinc-400 font-semibold">HUGO</div>
                  <div className="text-lg font-black tracking-[0.14em] text-white">BOSS</div>
                </div>
                {/* n8n */}
                <div className="flex items-center gap-1.5 font-bold text-base tracking-tight">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <circle cx="5" cy="12" r="2.2" />
                    <circle cx="12" cy="7" r="2.2" />
                    <circle cx="19" cy="12" r="2.2" />
                    <circle cx="12" cy="17" r="2.2" />
                    <path d="M7 11l3-3M14 8l3 3M7 13l3 3M14 16l3-3" />
                  </svg>
                  <span>n8n</span>
                </div>
                {/* Omio */}
                <div className="font-extrabold text-lg tracking-tight">Omio</div>
                {/* Sixt */}
                <div className="font-black text-xl tracking-tighter uppercase">SIXT</div>
                {/* Wix */}
                <div className="font-black text-xl tracking-tight">W<span className="text-zinc-400">i</span>X</div>
                {/* Fielmann */}
                <div className="font-semibold text-base tracking-tight italic">fielmann</div>
              </div>
            </div>

            {/* Agencies Column */}
            <div className="p-8 sm:p-10 flex flex-col items-center">
              <div className="text-xs font-medium text-zinc-400 tracking-wide mb-8">Agencies</div>
              <div className="grid grid-cols-2 gap-x-8 gap-y-7 w-full max-w-sm items-center justify-items-center text-zinc-200">
                {/* Seer Interactive */}
                <div className="flex items-center gap-1.5 font-bold text-sm tracking-tight">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="12" r="9" fillOpacity="0.2" />
                    <circle cx="12" cy="12" r="4" />
                  </svg>
                  <span>seer</span>
                </div>
                {/* Previsible.io */}
                <div className="font-bold text-sm tracking-tight">previsible<span className="text-zinc-400">.io</span></div>
                {/* Peak Ace */}
                <div className="flex items-center gap-1.5 font-bold text-sm tracking-wider uppercase">
                  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 20h20L12 2z" />
                  </svg>
                  <span>PEAK ACE</span>
                </div>
                {/* Eskimoz */}
                <div className="font-black text-sm tracking-[0.2em] uppercase">ESKIMOZ</div>
                {/* Omniscient */}
                <div className="flex items-center gap-1.5 font-semibold text-sm tracking-tight">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <circle cx="12" cy="12" r="8" />
                    <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                  </svg>
                  <span>OMNISCIENT</span>
                </div>
                {/* Kinesso */}
                <div className="font-extrabold text-sm tracking-[0.18em] uppercase">KINESSO</div>
                {/* We. Communications */}
                <div className="text-left leading-tight">
                  <div className="text-sm font-black">We.</div>
                  <div className="text-[10px] text-zinc-400 font-medium">Communications</div>
                </div>
                {/* Mindshare */}
                <div className="font-bold text-sm tracking-tight">Mindshare</div>
                {/* FirstPage */}
                <div className="col-span-2 flex items-center gap-1.5 font-bold text-sm tracking-tight">
                  <span className="px-1.5 py-0.5 rounded bg-white text-black text-[10px] font-black">FP</span>
                  <span>FirstPage</span>
                </div>
              </div>
            </div>
          </div>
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

        {/* Section 4: Industry Testimonials */}
        <section className="space-y-8">
          <div className="sec-head">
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
                  {/* Top Company Logo */}
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
                    <TestimonialLogo logo={t.logo} name={t.companyName} />
                  </div>

                  {/* Quote */}
                  <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed font-normal">
                    "{t.quote}"
                  </p>
                </div>

                {/* Author Info with Real Photo */}
                <div className="pt-4 border-t border-zinc-800 flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.author}
                    loading="lazy"
                    className="w-10 h-10 rounded-full object-cover border border-zinc-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{t.author}</div>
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

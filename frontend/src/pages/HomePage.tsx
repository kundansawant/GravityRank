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

  const footer = (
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
  );

  return (
    <StudioShell footer={footer}>
      <style>{`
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
          padding-bottom:clamp(4px,1vh,10px);
        }
        .stat-item{display:flex;flex-direction:column;align-items:center;gap:4px}
        .stat-icon{font-family:var(--font-display);font-size:clamp(22px,3vw,33px);color:#ffffff;line-height:1}
        .stat-val{font-family:var(--font-sans);font-weight:500;color:#ffffff;font-size:clamp(18px,2.2vw,26px);letter-spacing:-0.025em;font-variant-numeric:tabular-nums;line-height:1.15}
        .stat-label{color:var(--muted);font-size:clamp(11px,1.2vw,12.5px);font-weight:400}
        @media (max-width:720px){
          .trust-pill{font-size:12px}
          .headline{letter-spacing:-0.08em;line-height:1.05}
          .stats{grid-template-columns:repeat(2,1fr);gap:14px 12px}
        }
        @media (max-width:420px){
          .trust-row{--trust-size:34px}
          .headline{letter-spacing:-0.09em;line-height:1.04}
        }
        @media (max-height:700px){
          .trust-row{margin-bottom:12px}
          .headline{margin-bottom:10px}
          .subhead{margin-bottom:16px}
        }
        @media (prefers-reduced-motion:reduce){
          .headline span{animation:none!important;opacity:1!important;transform:none!important}
        }
      `}</style>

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
    </StudioShell>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { usePageMeta } from "../lib/usePageMeta";

const STATS = [
  { glyph: "<", target: 120, suffix: "ms", decimals: 0, label: "Audit Speed" },
  { glyph: "%", target: 99.99, suffix: "%", decimals: 2, label: "Crawler Accuracy" },
  { glyph: "*", target: 24, suffix: "/7", decimals: 0, label: "AI Monitoring" },
  { glyph: "#", target: 2.4, suffix: "M", decimals: 1, label: "Citations Analyzed" },
];

export default function HomePage() {
  const { isSignedIn } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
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

  // Lock body overflow for single-viewport hero & restore on route leave
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyBg = document.body.style.background;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.background = "#000000";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.background = prevBodyBg;
    };
  }, []);

  // Mobile menu body class, Escape key & desktop resize close
  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 720) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  // Count-up JS: easeOutCubic, duration 1500 + i*80ms, start offset 480 + i*90ms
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
            const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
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
    <div className="gr-root">
      <style>{`
        .gr-root{
          --bg:#000000;
          --text:#ffffff;
          --muted:#8e8e8e;
          --nav-text:#2e2e2e;
          --pill-dark:#28282a;
          --sign-in-text:#c8c8c8;
          --nav-shadow:0 4px 14px rgba(0,0,0,0.16);
          --trust-bg:#28282a;
          --trust-border:rgba(255,255,255,0.4);
          --trust-text:#c4c2c3;
          --font-sans:"Inter","Segoe UI",system-ui,sans-serif;
          --font-display:"BubbledotICG-FinePos","Geist Pixel Circle",monospace;
          position:fixed;
          inset:0;
          background:var(--bg);
          color:var(--text);
          font-family:var(--font-sans);
          -webkit-font-smoothing:antialiased;
          overflow:hidden;
        }
        .gr-root *,.gr-root *::before,.gr-root *::after{box-sizing:border-box;margin:0;padding:0}
        .gr-root a{color:inherit;text-decoration:none}
        .gr-root button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}

        .bg{position:absolute;inset:0;background:#000;overflow:hidden;z-index:0}
        .bg-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:0;transform:translateZ(0);will-change:transform}

        .page{
          position:relative;
          z-index:1;
          display:flex;
          flex-direction:column;
          align-items:center;
          width:100%;
          height:100dvh;
          min-height:100vh;
          padding:clamp(16px,2.4vh,28px) clamp(14px,3vw,32px);
          overflow:hidden;
        }

        /* 1) Header */
        .header{
          flex-shrink:0;
          width:100%;
          max-width:720px;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:clamp(18px,2.8vw,28px);
          animation:slideDown 0.7s cubic-bezier(0.22,1,0.36,1) both;
        }
        .logo-btn{
          flex-shrink:0;
          width:clamp(40px,4.4vw,46px);
          height:clamp(40px,4.4vw,46px);
          border-radius:50%;
          background:#ffffff;
          box-shadow:var(--nav-shadow);
          display:grid;
          place-items:center;
          transition:transform 0.25s ease;
        }
        .logo-btn:hover{transform:scale(1.04)}
        .logo-btn img{
          width:72%;
          height:72%;
          object-fit:contain;
          display:block;
        }

        .nav-pill{
          flex:1;
          max-width:430px;
          height:clamp(44px,5.2vw,48px);
          padding:4px 8px;
          border-radius:999px;
          background:#ffffff;
          box-shadow:var(--nav-shadow);
          display:flex;
          align-items:center;
          justify-content:space-around;
        }
        .nav-link{
          position:relative;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          height:100%;
          padding:0 12px;
          font-size:clamp(13px,1.4vw,15px);
          font-weight:500;
          letter-spacing:-0.01em;
          color:var(--nav-text)!important;
          opacity:0.5;
          transition:opacity 0.2s ease;
        }
        .nav-link:hover{opacity:0.75}
        .nav-link.active{opacity:1}
        .nav-link.active::after{
          content:"";
          position:absolute;
          bottom:5px;
          left:50%;
          width:3px;
          height:3px;
          border-radius:50%;
          background:#000;
          transform:translateX(-50%);
          box-shadow:-5px 0 0 #000,5px 0 0 #000;
        }

        .sign-in-btn{
          flex-shrink:0;
          height:clamp(44px,5.2vw,48px);
          padding:0 22px;
          border-radius:999px;
          background:var(--pill-dark);
          color:var(--sign-in-text)!important;
          font-size:clamp(13px,1.4vw,15px);
          font-weight:500;
          letter-spacing:-0.01em;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          box-shadow:var(--nav-shadow);
          transition:background 0.2s ease,color 0.2s ease,transform 0.2s ease;
        }
        .sign-in-btn:hover{background:#323234;color:#ffffff!important;transform:translateY(-1px)}

        /* Mobile Burger */
        .burger-btn{
          display:none;
          width:48px;
          height:48px;
          border-radius:50%;
          background:var(--pill-dark);
          box-shadow:var(--nav-shadow);
          align-items:center;
          justify-content:center;
          flex-direction:column;
          gap:5px;
          transition:background 0.25s ease;
          position:relative;
          z-index:30;
        }
        .burger-btn span{
          display:block;
          width:18px;
          height:1.5px;
          background:#ffffff;
          border-radius:2px;
          transition:transform 0.28s ease,opacity 0.2s ease,background 0.25s ease;
        }
        .burger-btn.open{background:#ffffff}
        .burger-btn.open span{background:#000000}
        .burger-btn.open span:nth-child(1){transform:translateY(6.5px) rotate(45deg)}
        .burger-btn.open span:nth-child(2){opacity:0}
        .burger-btn.open span:nth-child(3){transform:translateY(-6.5px) rotate(-45deg)}

        /* Mobile Overlay & Sheet */
        .mobile-overlay{
          position:fixed;
          inset:0;
          z-index:20;
          background:rgba(0,0,0,0.62);
          backdrop-filter:blur(6px);
          -webkit-backdrop-filter:blur(6px);
          display:flex;
          align-items:flex-start;
          justify-content:center;
          padding:84px 16px 24px;
          animation:overlayIn 0.28s ease both;
        }
        .mobile-sheet{
          width:100%;
          max-width:420px;
          background:#ffffff;
          border-radius:28px;
          padding:22px 18px 20px;
          box-shadow:0 20px 60px rgba(0,0,0,0.45);
          display:flex;
          flex-direction:column;
          gap:6px;
          animation:menuIn 0.38s cubic-bezier(0.22,1,0.36,1) both;
        }
        .mobile-link{
          position:relative;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:14px 16px;
          border-radius:14px;
          font-size:16px;
          font-weight:500;
          color:var(--nav-text)!important;
          opacity:0.55;
          animation:linkIn 0.35s cubic-bezier(0.22,1,0.36,1) both;
        }
        .mobile-link.active{opacity:1;background:rgba(0,0,0,0.04)}
        .mobile-link.active::after{
          content:"";
          position:absolute;
          bottom:8px;
          left:50%;
          width:3px;
          height:3px;
          border-radius:50%;
          background:#000;
          transform:translateX(-50%);
          box-shadow:-5px 0 0 #000,5px 0 0 #000;
        }
        .mobile-signin{
          margin-top:8px;
          width:100%;
          height:48px;
          border-radius:999px;
          background:var(--pill-dark);
          color:#ffffff!important;
          font-size:15px;
          font-weight:500;
          display:flex;
          align-items:center;
          justify-content:center;
        }

        /* 2) Hero */
        .hero{
          flex:1;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          text-align:center;
          max-width:900px;
          width:100%;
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
          transform:translateY(14px);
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

        /* 3) Stats Footer */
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
        .stat-item{
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:4px;
        }
        .stat-icon{
          font-family:var(--font-display);
          font-size:clamp(22px,3vw,33px);
          color:#ffffff;
          line-height:1;
        }
        .stat-val{
          font-family:var(--font-sans);
          font-weight:500;
          color:#ffffff;
          font-size:clamp(18px,2.2vw,26px);
          letter-spacing:-0.025em;
          font-variant-numeric:tabular-nums;
          line-height:1.15;
        }
        .stat-label{
          color:var(--muted);
          font-size:clamp(11px,1.2vw,12.5px);
          font-weight:400;
        }

        /* Entrance Animations (GPU-only, zero blur lag over video) */
        .anim{
          opacity:0;
          transform:translate3d(0,18px,0) scale(0.985);
          will-change:transform,opacity;
          animation:reveal 0.65s cubic-bezier(0.22,1,0.36,1) var(--d,0s) forwards;
        }
        .anim-pulse{
          opacity:0;
          transform:translate3d(0,18px,0) scale(0.985);
          will-change:transform,opacity;
          animation:revealPulse 0.65s cubic-bezier(0.22,1,0.36,1) var(--d,0.3s) forwards;
        }

        @keyframes slideDown{
          from{opacity:0;transform:translate3d(0,-16px,0)}
          to{opacity:1;transform:translate3d(0,0,0)}
        }
        @keyframes headlineFade{
          from{opacity:0;transform:translate3d(0,14px,0)}
          to{opacity:1;transform:translate3d(0,0,0)}
        }
        @keyframes reveal{
          to{opacity:1;transform:translate3d(0,0,0) scale(1)}
        }
        @keyframes revealPulse{
          0%{opacity:0;transform:translate3d(0,18px,0) scale(0.96)}
          70%{opacity:1;transform:translate3d(0,-2px,0) scale(1.02)}
          100%{opacity:1;transform:translate3d(0,0,0) scale(1)}
        }
        @keyframes overlayIn{from{opacity:0}to{opacity:1}}
        @keyframes menuIn{
          from{opacity:0;transform:translateY(-14px) scale(0.97)}
          to{opacity:1;transform:translateY(0) scale(1)}
        }
        @keyframes linkIn{
          from{opacity:0;transform:translateY(8px)}
          to{opacity:0.55;transform:translateY(0)}
        }

        /* Responsive Rules */
        @media (max-width:720px){
          .header{justify-content:space-between;max-width:100%}
          .logo-btn{width:48px;height:48px}
          .nav-pill,.sign-in-btn{display:none}
          .burger-btn{display:flex}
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
          .header,.anim,.anim-pulse,.headline span,.mobile-overlay,.mobile-sheet,.mobile-link{
            animation:none!important;
            opacity:1!important;
            transform:none!important;
            filter:none!important;
          }
          .headline{color:#ffffff}
        }
      `}</style>

      {/* Background Video */}
      <div className="bg" aria-hidden="true">
        <video className="bg-video" autoPlay muted loop playsInline>
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4"
            type="video/mp4"
          />
        </video>
      </div>

      {/* Main Single-Viewport Composition */}
      <div className="page">
        {/* 1) Header */}
        <header className="header">
          <Link to="/" className="logo-btn" aria-label="GravityRank">
            <img src="/logo-official.png" alt="" width={52} height={52} />
          </Link>

          <nav className="nav-pill" aria-label="Main Navigation">
            <Link to="/" className="nav-link active">Home</Link>
            <Link to="/scan" className="nav-link">Product</Link>
            <Link to="/pricing" className="nav-link">Packages</Link>
            <a href="mailto:gravityrank.team@gmail.com" className="nav-link">Contact</a>
          </nav>

          <Link to={isSignedIn ? "/dashboard" : "/sign-in"} className="sign-in-btn">
            {isSignedIn ? "Dashboard" : "Sign in"}
          </Link>

          <button
            type="button"
            className={`burger-btn${menuOpen ? " open" : ""}`}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </header>

        {/* 2) Hero */}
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

        {/* 3) Stats Footer */}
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

      {/* Mobile Menu Sheet */}
      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <nav className="mobile-sheet" aria-label="Mobile Navigation">
            <Link to="/" className="mobile-link active" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/scan" className="mobile-link" onClick={() => setMenuOpen(false)}>Product</Link>
            <Link to="/pricing" className="mobile-link" onClick={() => setMenuOpen(false)}>Packages</Link>
            <a href="mailto:gravityrank.team@gmail.com" className="mobile-link" onClick={() => setMenuOpen(false)}>Contact</a>
            <Link
              to={isSignedIn ? "/dashboard" : "/sign-in"}
              className="mobile-signin"
              onClick={() => setMenuOpen(false)}
            >
              {isSignedIn ? "Dashboard" : "Sign in"}
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}

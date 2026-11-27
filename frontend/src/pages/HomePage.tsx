import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import NightValleyCanvas, { NightValleyHandle } from "../components/NightValleyCanvas";
import { usePageMeta } from "../lib/usePageMeta";

export default function HomePage() {
  usePageMeta(
    "GravityRank | GEO, AEO & AI SEO Agency",
    "A next-generation search agency. Rank #1 on Google and become the default answer on ChatGPT, Perplexity, and Claude.",
    "/"
  );

  const valleyRef = useRef<NightValleyHandle | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(false);

  const handleLoaded = useCallback(() => {
    setLoaded(true);
  }, []);

  const handleIntroDone = useCallback(() => {
    setIntroDone(true);
  }, []);

  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyBg = document.body.style.background;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.background = "#000";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.background = prevBodyBg;
    };
  }, []);

  const handleSoundClick = () => {
    if (!valleyRef.current) return;
    const muted = valleyRef.current.toggleMute();
    setSoundPlaying(!muted);
  };

  return (
    <div className="nv-root">
      <style>{`
        .nv-root{--u:min(calc(100vw/1600),calc(100vh/900));--cream:#f5efe2;position:fixed;inset:0;background:#000;color:var(--cream);font-family:Manrope,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden}
        .nv-root *{box-sizing:border-box;margin:0;padding:0}
        .nv-root a{color:inherit;text-decoration:none}
        .nv-root button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
        #valley{position:fixed;inset:0}
        .js-canvas-container{position:absolute;inset:0}
        .js-canvas-container canvas{display:block;width:100%!important;height:100%!important}
        .lil-gui{display:none!important}
        .nv-ui{position:fixed;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity 1.6s ease}
        .nv-ui.on{opacity:1}
        .nv-ui a,.nv-ui button{pointer-events:auto}
        .nv-header{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;padding:calc(24*var(--u)) calc(44*var(--u)) 0}
        .nv-logo{font-size:calc(26*var(--u));font-weight:500;letter-spacing:-.02em}
        .nv-nav{display:flex;align-items:center;gap:calc(44*var(--u));font-size:calc(14.5*var(--u));font-weight:500;letter-spacing:.16em;text-transform:uppercase}
        .nv-nav a:not(.nv-pill){transition:opacity .2s}
        .nv-nav a:not(.nv-pill):hover{opacity:.6}
        .nv-pill{display:inline-flex;align-items:center;height:calc(46*var(--u));padding:0 calc(26*var(--u));border-radius:99px;background:var(--cream);color:#151510!important;transition:transform .25s}
        .nv-pill:hover{transform:translateY(-1px)}
        .nv-hero{position:absolute;left:0;right:0;top:50%;transform:translateY(-46%);display:flex;flex-direction:column;align-items:center;text-align:center}
        .nv-h1{font:400 calc(158*var(--u))/.92 Antonio,"Arial Narrow",sans-serif;letter-spacing:-.012em;white-space:nowrap}
        .nv-cap{margin-top:calc(48*var(--u));font-size:calc(20*var(--u));line-height:1.3}
        .nv-go{display:grid;place-items:center;margin-top:calc(34*var(--u));width:calc(58*var(--u));height:calc(58*var(--u));border:1.5px solid var(--cream);border-radius:50%;transition:background .3s,color .3s}
        .nv-go:hover{background:var(--cream);color:#151510}
        .nv-go svg{width:calc(22*var(--u));height:calc(22*var(--u));fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
        .nv-corner{position:absolute;right:calc(44*var(--u));bottom:calc(44*var(--u));display:flex;align-items:center;gap:calc(18*var(--u));font-size:calc(12.5*var(--u));font-weight:500;letter-spacing:.16em;text-transform:uppercase}
        .nv-corner i{width:1px;height:calc(26*var(--u));background:rgba(245,239,226,.45)}
        .nv-sound{display:grid;place-items:center;width:calc(28*var(--u));height:calc(28*var(--u))}
        .nv-sound svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
        .nv-sound .w{transition:opacity .3s}
        .nv-sound[aria-pressed=false] .w{opacity:0}
        .nv-sound[aria-pressed=true] .x{opacity:0}
        .nv-loader{position:fixed;inset:0;z-index:3;display:grid;place-items:center;background:#000;transition:opacity 1s ease;pointer-events:none}
        .nv-loader.gone{opacity:0}
        .nv-loader span{width:calc(9*var(--u));height:calc(9*var(--u));min-width:6px;min-height:6px;border-radius:50%;background:var(--cream);animation:nvPulse 1.2s ease-in-out infinite}
        @keyframes nvPulse{50%{transform:scale(.4);opacity:.4}}
        .nv-root a:focus-visible,.nv-root button:focus-visible{outline:2px solid var(--cream);outline-offset:3px}
        @media (max-width:820px){
          .nv-root{--u:1px}
          .nv-header{padding:18px 18px 0}
          .nv-nav a:not(.nv-pill){display:none}
          .nv-pill{height:40px;padding:0 18px;font-size:12px}
          .nv-hero{left:20px;right:20px}
          .nv-corner{left:20px;justify-content:center;right:20px;bottom:30px;font-size:11px}
          .nv-h1{font-size:clamp(64px,19vw,96px);white-space:normal}
          .nv-cap{font-size:17px}
        }
        @media (prefers-reduced-motion:reduce){.nv-loader span{animation:none}}
      `}</style>

      <NightValleyCanvas
        ref={valleyRef}
        onLoaded={handleLoaded}
        onIntroDone={handleIntroDone}
      />

      <div className={`nv-ui${introDone ? " on" : ""}`} id="ui">
        <header className="nv-header">
          <Link className="nv-logo" to="/" aria-label="GravityRank">
            GravityRank
          </Link>
          <nav className="nv-nav" aria-label="Main">
            <Link to="/pricing">Packages</Link>
            <Link to="/scan">Audit</Link>
            <Link to="/blog">Journal</Link>
            <a className="nv-pill" href="mailto:gravityrank.team@gmail.com">
              Let’s talk
            </a>
          </nav>
        </header>

        <section className="nv-hero">
          <h1 className="nv-h1">Cited, not buried.</h1>
          <p className="nv-cap">
            SEO, GEO &amp; AEO for modern brands.
            <br />
            Rank on Google and get recommended by ChatGPT &amp; Perplexity.
          </p>
          <Link
            className="nv-go"
            to="/scan"
            id="go"
            aria-label="Run free AI search audit"
            onPointerEnter={() => valleyRef.current?.startHoverTransition()}
            onPointerLeave={() => valleyRef.current?.stopHoverTransition()}
          >
            <svg viewBox="0 0 24 24">
              <path d="M4 12h16M14 6l6 6-6 6" />
            </svg>
          </Link>
        </section>

        <div className="nv-corner">
          <span>Scroll to wander</span>
          <i></i>
          <button
            className="nv-sound"
            id="sound"
            aria-pressed={soundPlaying}
            aria-label="Ambient sound"
            onClick={handleSoundClick}
          >
            <svg viewBox="0 0 24 24">
              <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5Z" />
              <path className="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
              <path className="x" d="m16 10 4 4m0-4-4 4" />
            </svg>
          </button>
        </div>
      </div>

      <div className={`nv-loader${loaded ? " gone" : ""}`} id="loader">
        <span></span>
      </div>
    </div>
  );
}

import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { LogoIcon } from "./Logo";

interface StudioShellProps {
  children: ReactNode;
  footer?: ReactNode;
  allowScroll?: boolean;
}

export default function StudioShell({
  children,
  footer,
  allowScroll = false,
}: StudioShellProps) {
  const { isSignedIn } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const isProduct = pathname === "/scan" || pathname === "/compare";
  const isPackages = pathname === "/pricing";

  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyBg = document.body.style.background;
    document.documentElement.style.overflow = allowScroll ? "auto" : "hidden";
    document.body.style.overflow = allowScroll ? "auto" : "hidden";
    document.body.style.background = "#000000";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.background = prevBodyBg;
    };
  }, [allowScroll]);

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

  return (
    <div className={`gr-root${allowScroll ? " gr-scroll" : ""}`}>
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
        .gr-root.gr-scroll{
          position:relative;
          min-height:100dvh;
          overflow-y:auto;
          overflow-x:hidden;
        }
        .gr-root *,.gr-root *::before,.gr-root *::after{box-sizing:border-box;margin:0;padding:0}
        .gr-root a{color:inherit;text-decoration:none}
        .gr-root button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}

        .bg{position:fixed;inset:0;background:#000;overflow:hidden;z-index:0;pointer-events:none}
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
        .gr-scroll .page{
          height:auto;
          min-height:100dvh;
          overflow:visible;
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
          color:#000000!important;
          box-shadow:var(--nav-shadow);
          display:grid;
          place-items:center;
          transition:transform 0.25s ease;
        }
        .logo-btn:hover{transform:scale(1.04)}
        .logo-btn svg{
          width:58%!important;
          height:58%!important;
          color:#000000;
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

        /* Shared Content Region */
        .hero{
          flex:1;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          text-align:center;
          max-width:920px;
          width:100%;
        }

        /* Shared Animations */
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

        @media (max-width:720px){
          .header{justify-content:space-between;max-width:100%}
          .logo-btn{width:48px;height:48px}
          .nav-pill,.sign-in-btn{display:none}
          .burger-btn{display:flex}
        }
        @media (prefers-reduced-motion:reduce){
          .header,.anim,.anim-pulse,.mobile-overlay,.mobile-sheet,.mobile-link{
            animation:none!important;
            opacity:1!important;
            transform:none!important;
          }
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

      {/* Main Layout */}
      <div className="page">
        <header className="header">
          <Link to="/" className="logo-btn" aria-label="GravityRank">
            <LogoIcon size={28} />
          </Link>

          <nav className="nav-pill" aria-label="Main Navigation">
            <Link to="/" className={`nav-link${isHome ? " active" : ""}`}>Home</Link>
            <Link to="/scan" className={`nav-link${isProduct ? " active" : ""}`}>Product</Link>
            <Link to="/pricing" className={`nav-link${isPackages ? " active" : ""}`}>Packages</Link>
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

        {children}
        {footer}
      </div>

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <nav className="mobile-sheet" aria-label="Mobile Navigation">
            <Link to="/" className={`mobile-link${isHome ? " active" : ""}`} onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/scan" className={`mobile-link${isProduct ? " active" : ""}`} onClick={() => setMenuOpen(false)}>Product</Link>
            <Link to="/pricing" className={`mobile-link${isPackages ? " active" : ""}`} onClick={() => setMenuOpen(false)}>Packages</Link>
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

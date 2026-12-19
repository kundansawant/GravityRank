import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StudioShell from "../components/StudioShell";
import { usePageMeta } from "../lib/usePageMeta";
import { useUser } from "@clerk/clerk-react";
import { trackCheckoutStarted } from "../lib/analytics";
import { PLAN_LIMITS } from "../lib/plans";

export default function PricingPage() {
  const { user, isLoaded } = useUser();
  const currentPlan = isLoaded && user ? ((user.publicMetadata as any)?.plan as string || "free") : "free";
  
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [proCheckoutUrl, setProCheckoutUrl] = useState("");
  const [agencyCheckoutUrl, setAgencyCheckoutUrl] = useState("");

  usePageMeta(
    "Pricing | GravityRank",
    "Transparent SaaS subscription plans for AI SEO, GEO technical audits, and automated code generation.",
    "/pricing"
  );

  useEffect(() => {
    if (isLoaded && user) {
      const API_URL = (import.meta as any).env?.VITE_API_URL || "https://gravityrank-backend.onrender.com";
      const emailParam = user.primaryEmailAddress?.emailAddress ? `&email=${encodeURIComponent(user.primaryEmailAddress.emailAddress)}` : "";
      const returnUrlParam = `&return_url=${encodeURIComponent(`${window.location.origin}/dashboard/billing?payment=success`)}`;

      fetch(`${API_URL}/api/payments/dodo/checkout-url?user_id=${user.id}${emailParam}${returnUrlParam}&plan=pro`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.checkout_url) setProCheckoutUrl(data.checkout_url);
        })
        .catch((err) => console.error("Failed to load Pro checkout URL", err));

      fetch(`${API_URL}/api/payments/dodo/checkout-url?user_id=${user.id}${emailParam}${returnUrlParam}&plan=agency`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.checkout_url) setAgencyCheckoutUrl(data.checkout_url);
        })
        .catch((err) => console.error("Failed to load Agency checkout URL", err));
    }
  }, [isLoaded, user]);

  const proPrice = billingCycle === "annual" ? "$14.33" : "$18";
  const agencyPrice = billingCycle === "annual" ? "$56.75" : "$71";

  const plans = [
    {
      tier: "Entry Tier",
      name: "Discover",
      price: "$0",
      period: "/month",
      features: [
        `${PLAN_LIMITS.free.auditsPerMonth} domain audits / month`,
        "Core AI bot permissions check (GPTBot, Perplexity)",
        "Google PageSpeed mobile performance audit",
        "JSON-LD structured entity schema detection",
        "Top 3 prioritized fix recommendations",
      ],
      featured: false,
      ctaText: currentPlan === "free" && user ? "Current Plan" : "Start Free Audit",
      isCurrent: currentPlan === "free" && Boolean(user),
      href: "/scan",
    },
    {
      tier: "Satellite Plan",
      name: "Pro",
      price: proPrice,
      period: billingCycle === "annual" ? "/mo (annual)" : "/month",
      features: [
        `${PLAN_LIMITS.pro.auditsPerMonth} domain audits / month`,
        `${PLAN_LIMITS.pro.fixesPerMonth} automated AI Fix Generator code solutions`,
        "Head-to-head competitor duel analysis",
        "LLM citability & extractability scores",
        "Priority audit speed & cloud caching",
        "Full priority action queue unblurred",
      ],
      featured: true,
      ctaText: currentPlan === "pro" ? "Current Plan" : `Upgrade to Pro (${proPrice})`,
      isCurrent: currentPlan === "pro",
      href: user ? proCheckoutUrl || "#" : "/sign-up?redirect_url=/pricing",
    },
    {
      tier: "Business Plan",
      name: "Business",
      price: agencyPrice,
      period: billingCycle === "annual" ? "/mo (annual)" : "/month",
      features: [
        "Unlimited domain audits & monitoring",
        "Unlimited AI Fix Generator code fixes",
        "Unlimited competitor duel tracking",
        "White-label branded PDF client downloads",
        "API access & webhook triggers",
        "Priority 24/7 dedicated support",
      ],
      featured: false,
      ctaText: currentPlan === "agency" ? "Current Plan" : `Upgrade to Business (${agencyPrice})`,
      isCurrent: currentPlan === "agency",
      href: user ? agencyCheckoutUrl || "#" : "/sign-up?redirect_url=/pricing",
    },
  ];

  return (
    <StudioShell allowScroll={true}>
      <style>{`
        .pkg-hero{
          flex:1;
          width:100%;
          max-width:980px;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:clamp(14px,2.4vh,26px);
          padding: 24px 0 60px;
        }
        .pkg-title{
          font-family:var(--font-display);
          font-weight:400;
          color:#ffffff;
          font-size:clamp(28px,4.5vw,56px);
          letter-spacing:-0.04em;
          line-height:1.08;
          text-align:center;
        }
        .pkg-sub{
          color:#c4c2c3;
          font-size:clamp(13px,1.4vw,15px);
          text-align:center;
          max-width:540px;
          opacity:0.85;
          margin-top: 8px;
        }
        .cycle-toggle{
          display:inline-flex;
          align-items:center;
          background:rgba(255,255,255,0.06);
          border:1px solid rgba(255,255,255,0.15);
          border-radius:999px;
          padding:4px;
          gap:4px;
          margin-top:4px;
        }
        .cycle-toggle button{
          font-family:var(--font-sans);
          font-size:12.5px;
          font-weight:600;
          padding:7px 18px;
          border-radius:999px;
          border:none;
          background:transparent;
          color:#a1a1aa;
          cursor:pointer;
          transition:all 0.18s ease;
        }
        .cycle-toggle button.active{
          background:#ffffff;
          color:#000000;
          box-shadow:0 2px 10px rgba(0,0,0,0.35);
        }
        .cycle-chip{
          font-size:10px;
          font-weight:700;
          text-transform:uppercase;
          letter-spacing:0.04em;
          padding:2px 7px;
          border-radius:100px;
          background:rgba(255,255,255,0.15);
          color:#ffffff;
          margin-left:5px;
        }
        .cycle-toggle button.active .cycle-chip{
          background:#000000;
          color:#ffffff;
        }
        .pkg-grid{
          width:100%;
          display:grid;
          grid-template-columns:repeat(3,1fr);
          gap:clamp(12px,1.8vw,20px);
          align-items:stretch;
          margin-top:8px;
        }
        .pkg-card{
          background:rgba(18,18,20,0.82);
          border:1px solid rgba(255,255,255,0.16);
          border-radius:24px;
          padding:clamp(16px,2.2vh,24px) clamp(16px,2vw,22px);
          display:flex;
          flex-direction:column;
          justify-content:space-between;
          gap:14px;
          text-align:left;
          transition:transform 0.25s ease,border-color 0.25s ease;
        }
        .pkg-card:hover{
          transform:translateY(-2px);
          border-color:rgba(255,255,255,0.38);
        }
        .pkg-card.featured{
          background:rgba(26,26,28,0.92);
          border:1px solid rgba(255,255,255,0.45);
          box-shadow:0 0 32px rgba(255,255,255,0.08);
        }
        .pkg-tier{
          font-size:11px;
          font-weight:500;
          letter-spacing:0.08em;
          text-transform:uppercase;
          color:#8e8e8e;
        }
        .pkg-name{
          font-size:clamp(17px,1.8vw,20px);
          font-weight:600;
          color:#ffffff;
          margin-top:4px;
        }
        .pkg-price-row{
          display:flex;
          align-items:baseline;
          gap:6px;
          margin-top:10px;
          padding-bottom:12px;
          border-bottom:1px solid rgba(255,255,255,0.1);
        }
        .pkg-price{
          font-family:var(--font-sans);
          font-size:clamp(24px,2.8vw,34px);
          font-weight:600;
          color:#ffffff;
          letter-spacing:-0.03em;
        }
        .pkg-period{
          font-size:12px;
          color:#8e8e8e;
        }
        .pkg-list{
          list-style:none;
          display:flex;
          flex-direction:column;
          gap:8px;
          margin:12px 0 4px;
        }
        .pkg-list li{
          font-size:clamp(12px,1.15vw,13px);
          color:#d0d0d0;
          line-height:1.4;
          display:flex;
          align-items:flex-start;
          gap:8px;
        }
        .pkg-dot{
          width:4px;
          height:4px;
          border-radius:50%;
          background:#ffffff;
          margin-top:6px;
          flex-shrink:0;
        }
        .pkg-btn{
          width:100%;
          height:42px;
          border-radius:999px;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          font-size:13px;
          font-weight:600;
          background:#28282a;
          color:#ffffff!important;
          border:1px solid rgba(255,255,255,0.2);
          transition:background 0.2s ease,color 0.2s ease,transform 0.2s ease;
          text-decoration:none;
          cursor:pointer;
        }
        .pkg-btn:hover:not(:disabled){
          background:#ffffff;
          color:#000000!important;
          transform:translateY(-1px);
        }
        .pkg-btn:disabled, .pkg-btn.active-btn{
          background:transparent!important;
          border:1px dashed rgba(255,255,255,0.3)!important;
          color:#a1a1aa!important;
          cursor:default;
        }
        .pkg-card.featured .pkg-btn{
          background:#ffffff;
          color:#000000!important;
          border-color:#ffffff;
        }
        .pkg-card.featured .pkg-btn:hover:not(:disabled){
          box-shadow:0 0 22px rgba(255,255,255,0.35);
          background:#e4e4e7;
        }
        @media (max-width:720px){
          .pkg-grid{grid-template-columns:1fr;gap:12px}
          .pkg-list{display:flex}
          .pkg-card{padding:18px 20px;gap:12px}
        }
      `}</style>

      <main className="pkg-hero">
        <div className="anim" style={{ ["--d" as string]: "0.05s" }}>
          <h1 className="pkg-title">Pricing</h1>
          <p className="pkg-sub">Transparent subscription plans built for modern SaaS &amp; high-growth brands.</p>
        </div>

        {/* Billing cycle switch */}
        <div className="cycle-toggle anim" style={{ ["--d" as string]: "0.1s" }}>
          <button
            type="button"
            className={billingCycle === "monthly" ? "active" : ""}
            onClick={() => setBillingCycle("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            className={billingCycle === "annual" ? "active" : ""}
            onClick={() => setBillingCycle("annual")}
          >
            Annual <span className="cycle-chip">Save 20%</span>
          </button>
        </div>

        <div className="pkg-grid">
          {plans.map((p, idx) => (
            <div
              key={p.name}
              className={`pkg-card anim${p.featured ? " featured" : ""}`}
              style={{ ["--d" as string]: `${0.14 + idx * 0.08}s` }}
            >
              <div>
                <div className="pkg-tier">{p.tier}</div>
                <div className="pkg-name">{p.name}</div>
                <div className="pkg-price-row">
                  <span className="pkg-price">{p.price}</span>
                  <span className="pkg-period">{p.period}</span>
                </div>
                <ul className="pkg-list">
                  {p.features.map((feat) => (
                    <li key={feat}>
                      <span className="pkg-dot" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {p.isCurrent ? (
                <button type="button" className="pkg-btn active-btn" disabled>
                  Current Plan
                </button>
              ) : p.href.startsWith("http") ? (
                <a
                  href={p.href}
                  className="pkg-btn"
                  onClick={() => trackCheckoutStarted(p.name === "Business" ? "agency" : "pro")}
                >
                  {p.ctaText}
                </a>
              ) : (
                <Link
                  to={p.href}
                  className="pkg-btn"
                >
                  {p.ctaText}
                </Link>
              )}
            </div>
          ))}
        </div>
      </main>
    </StudioShell>
  );
}

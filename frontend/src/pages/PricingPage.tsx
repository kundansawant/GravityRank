import StudioShell from "../components/StudioShell";
import { usePageMeta } from "../lib/usePageMeta";

const PACKAGES = [
  {
    tier: "3-5 Day Sprint",
    name: "Technical Setup",
    price: "$750",
    period: "one-time",
    features: [
      "robots.txt for GPTBot, PerplexityBot & ClaudeBot",
      "Organization & Product JSON-LD schema",
      "Google indexing, sitemap & 404 cleanup",
    ],
    featured: false,
    subject: "Inquiry%20for%20Technical%20Setup%20($750)",
  },
  {
    tier: "30-Day Intensive",
    name: "360° AI Sprint",
    price: "$2,500",
    period: "one-time",
    features: [
      "Everything in Technical Setup",
      "Top 5 pages rewritten for Google & LLMs",
      "Crunchbase, Wikidata & Reddit citations",
      "25-prompt before/after proof report",
    ],
    featured: true,
    subject: "Application%20for%20360%20AI%20Sprint%20($2500)",
  },
  {
    tier: "Monthly Partnership",
    name: "Growth Retainer",
    price: "$1,500",
    period: "/month",
    features: [
      "2x dual SEO + GEO articles per month",
      "Monthly authority backlinks & Reddit seeding",
      "Competitor share-of-voice tracking",
    ],
    featured: false,
    subject: "Inquiry%20for%20Growth%20Retainer%20($1500/mo)",
  },
];

export default function PricingPage() {
  usePageMeta(
    "Packages | GravityRank",
    "Fixed-scope SEO, GEO & AEO sprints ($750 - $2,500) and monthly retainers.",
    "/pricing"
  );

  return (
    <StudioShell>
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
          max-width:520px;
          opacity:0.85;
        }
        .pkg-grid{
          width:100%;
          display:grid;
          grid-template-columns:repeat(3,1fr);
          gap:clamp(12px,1.8vw,20px);
          align-items:stretch;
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
          background:rgba(32,32,35,0.92);
          border:1px solid rgba(255,255,255,0.55);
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
          transition:background 0.2s ease,color 0.2s ease,transform 0.2s ease;
        }
        .pkg-btn:hover{
          background:#ffffff;
          color:#000000!important;
          transform:translateY(-1px);
        }
        .pkg-card.featured .pkg-btn{
          background:#ffffff;
          color:#000000!important;
          border-color:#ffffff;
        }
        .pkg-card.featured .pkg-btn:hover{
          box-shadow:0 0 22px rgba(255,255,255,0.35);
        }
        @media (max-width:720px){
          .pkg-grid{grid-template-columns:1fr;gap:10px}
          .pkg-list{display:none}
          .pkg-card{padding:14px 16px;gap:8px}
          .pkg-price-row{margin-top:4px;padding-bottom:0;border-bottom:0}
        }
      `}</style>

      <main className="pkg-hero">
        <div className="anim" style={{ ["--d" as string]: "0.05s" }}>
          <h1 className="pkg-title">Packages</h1>
          <p className="pkg-sub">Fixed-scope SEO, GEO &amp; AEO execution. No retainers until you see results.</p>
        </div>

        <div className="pkg-grid">
          {PACKAGES.map((pkg, idx) => (
            <div
              key={pkg.name}
              className={`pkg-card anim${pkg.featured ? " featured" : ""}`}
              style={{ ["--d" as string]: `${0.14 + idx * 0.08}s` }}
            >
              <div>
                <div className="pkg-tier">{pkg.tier}</div>
                <div className="pkg-name">{pkg.name}</div>
                <div className="pkg-price-row">
                  <span className="pkg-price">{pkg.price}</span>
                  <span className="pkg-period">{pkg.period}</span>
                </div>
                <ul className="pkg-list">
                  {pkg.features.map((feat) => (
                    <li key={feat}>
                      <span className="pkg-dot" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`mailto:gravityrank.team@gmail.com?subject=${pkg.subject}`}
                className="pkg-btn"
              >
                Get Started
              </a>
            </div>
          ))}
        </div>
      </main>
    </StudioShell>
  );
}

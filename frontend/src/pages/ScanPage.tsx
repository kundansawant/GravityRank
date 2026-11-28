import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuditReport from '../components/AuditReport';
import { useUser, useAuth } from '@clerk/clerk-react';
import UpgradeModal from '../components/UpgradeModal';
import { trackAuditStarted } from '../lib/analytics';
import { detectDomainSuggestion } from '../lib/urlValidator';
import { usePageMeta } from '../lib/usePageMeta';
import StudioShell from '../components/StudioShell';

export default function ScanPage() {
  const { pathname } = useLocation();
  const isDashboard = pathname.startsWith('/dashboard');
  usePageMeta(
    'Free AI Visibility & Technical SEO Audit Tool | GravityRank',
    'Run a free instant GEO & SEO audit on any domain. Check GPTBot/PerplexityBot access, JSON-LD schema, PageSpeed, and AI citability score.',
    '/scan'
  );
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [authRequired, setAuthRequired] = useState(false);
  const [report, setReport] = useState<any>(null);
  const urlSuggestion = detectDomainSuggestion(url);

  // Upgrade Modal State
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState('AI Audits');

  // Clerk Auth Integration
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const plan = isLoaded && user ? ((user.publicMetadata as any)?.plan as string || 'free') : 'free';
  const auditCount = isLoaded && user ? ((user.publicMetadata as any)?.audit_count as number || 0) : 0;

  const generateMockReport = (targetUrl: string) => {
    const host = targetUrl.replace('https://', '').replace('http://', '').split('/')[0];
    const score = Math.floor(Math.random() * 20) + 70; // 70 to 90
    return {
      success: true,
      url: targetUrl,
      results: {
        seo_results: {
          pagespeed: {
            mobile: {
              score: score
            }
          },
          broken_links: [],
          keyword_density: [
            { word: "analytics", count: 18 },
            { word: "seo", count: 12 },
            { word: "performance", count: 9 }
          ],
          meta_tags: {
            viewport: "width=device-width, initial-scale=1",
            robots: "index, follow"
          },
          title: `${host.charAt(0).toUpperCase() + host.slice(1)} | Official Platform`,
          description: `Experience high fidelity optimizations and SEO auditing for ${host}. Monitor your search engine visibility.`,
          h1_tags: ["Deploy with Confidence", "Full Spectrum SEO Analytics"],
          sitemap_count: 2
        },
        geo_results: {
          structured_data: [
            { "@context": "https://schema.org", "@type": "WebSite", "url": targetUrl }
          ],
          robots_analysis: {
            content: "User-agent: *\nDisallow: /admin\nAllow: /\n\nUser-agent: GPTBot\nAllow: /",
            ai_crawler_status: {
              GPTBot: "ALLOWED",
              ClaudeBot: "NOT_MENTIONED",
              PerplexityBot: "ALLOWED_BY_DEFAULT",
              "Google-Extended": "ALLOWED"
            }
          },
          citability: {
            average_citability_score: Math.floor(Math.random() * 15) + 65
          },
          brand_mentions: {
            count: 142
          }
        },
        suggestions: {
          critical: [
            "Explicitly declare ClaudeBot in robots.txt to ensure your content is indexed for Claude 3 search.",
            "Resolve heading hierarchy: Ensure you have exactly one H1 tag on the homepage."
          ],
          high: [
            "Improve Mobile LCP: Optimize and compress large background graphics to improve performance score.",
            "Add Product or Article structured schema data to increase LLM cite rates."
          ],
          medium: [
            "Increase keyword density for semantic synonyms: target 'generative search' and 'AI discovery'."
          ],
          low: [
            "Add open graph meta images for social link previews."
          ]
        }
      }
    };
  };

  const handleScan = async (e?: React.FormEvent, passedUrl?: string) => {
    if (e) e.preventDefault();
    const rawUrl = (passedUrl || url).trim();
    if (!rawUrl) return;

    // Check domain format and typos
    const domainCheck = detectDomainSuggestion(rawUrl);
    if (!domainCheck.isValidFormat && !domainCheck.hasSuggestion) {
      setError(domainCheck.reason || "Please enter a valid website domain (e.g. claude.ai or google.com).");
      return;
    }

    const targetUrl = rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
      ? rawUrl
      : `https://${rawUrl}`;

    // Check plan limits beforehand
    if (plan === 'free' && auditCount >= 4) {
      setUpgradeFeature("Free Discover Limit (4/month reached)");
      setIsUpgradeOpen(true);
      return;
    }
    if (plan === 'pro' && auditCount >= 10) {
      setUpgradeFeature("Pro Limit (10/month reached)");
      setIsUpgradeOpen(true);
      return;
    }

    setLoading(true);
    setError('');
    setAuthRequired(false);
    trackAuditStarted(targetUrl);
    
    try {
      const token = await getToken();
      const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
      const res = await fetch(`${API_URL}/api/audit/full`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ url: targetUrl })
      });

      if (!res.ok) {
        let errMessage = "Audit engine failed to respond.";
        try {
          const errData = await res.json();
          if (res.status === 403 && (errData.detail?.includes("limit") || errData.detail?.includes("upgrade"))) {
            setUpgradeFeature("AI Audits Limit");
            setIsUpgradeOpen(true);
            setLoading(false);
            return;
          }
          if (errData.detail) {
            errMessage = errData.detail;
          }
        } catch {}

        if (res.status === 401 || errMessage.toLowerCase().includes('auth')) {
          sessionStorage.setItem('gravityrank_pending_scan_url', targetUrl);
          setAuthRequired(true);
          setError('');
          setLoading(false);
          return;
        }

        if (domainCheck.hasSuggestion && domainCheck.suggestedDomain) {
          errMessage = `${errMessage} Did you mean ${domainCheck.suggestedDomain}?`;
        }

        setError(errMessage);
        setLoading(false);
        return;
      }
      
      const initiateData = await res.json();
      
      if (initiateData.status === "completed") {
        const json = initiateData.result;
        
        // Save to global history
        const saved = localStorage.getItem('gravityrank_global_history');
        const history = saved ? JSON.parse(saved) : [];
        
        const getScore = (results: any) => {
          if (!results) return 0;
          const ps_score = results.seo_results?.pagespeed?.mobile?.score || 0;
          const citability = results.geo_results?.citability?.average_citability_score || 0;
          const schemaScore = results.geo_results?.structured_data?.length > 0 ? 100 : 0;
          return Math.round((ps_score + citability + schemaScore) / 3) || 62;
        };

        const newEntry = {
          id: Date.now().toString(),
          url: targetUrl,
          score: getScore(json.results),
          date: new Date().toISOString(),
          data: json
        };

        localStorage.setItem('gravityrank_global_history', JSON.stringify([newEntry, ...history].slice(0, 50)));
        setReport(json);
        setLoading(false);
        if (user) await user.reload();
        return;
      }

      // Poll background job status
      const jobId = initiateData.job_id;
      let attempts = 0;
      const maxAttempts = 60; // 2 minutes timeout
      
      const pollInterval = setInterval(async () => {
        try {
          attempts++;
          if (attempts > maxAttempts) {
            clearInterval(pollInterval);
            setError("Analysis timed out. Please try scanning again.");
            setLoading(false);
            return;
          }

          const statusRes = await fetch(`${API_URL}/api/audit/status/${jobId}`, {
            headers: {
              ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            }
          });
          if (!statusRes.ok) throw new Error("Failed to check analysis status.");

          const jobData = await statusRes.json();
          if (jobData.status === "completed") {
            clearInterval(pollInterval);
            const json = jobData.result;
            
            // Save to global history
            const saved = localStorage.getItem('gravityrank_global_history');
            const history = saved ? JSON.parse(saved) : [];
            
            const getScore = (results: any) => {
              if (!results) return 0;
              const ps_score = results.seo_results?.pagespeed?.mobile?.score || 0;
              const citability = results.geo_results?.citability?.average_citability_score || 0;
              const schemaScore = results.geo_results?.structured_data?.length > 0 ? 100 : 0;
              return Math.round((ps_score + citability + schemaScore) / 3) || 62;
            };

            const newEntry = {
              id: Date.now().toString(),
              url: targetUrl,
              score: getScore(json.results),
              date: new Date().toISOString(),
              data: json
            };

            localStorage.setItem('gravityrank_global_history', JSON.stringify([newEntry, ...history].slice(0, 50)));
            setReport(json);
            setLoading(false);
            if (user) await user.reload();
          } else if (jobData.status === "failed") {
            clearInterval(pollInterval);
            setError(`Audit failed: ${jobData.error || "Analysis engine failure"}`);
            setLoading(false);
          }
        } catch (e: any) {
          clearInterval(pollInterval);
          setError(e.message || "Failed to check analysis status.");
          setLoading(false);
        }
      }, 2000);

    } catch (err: any) {
      console.error("Audit error:", err);
      let msg = err.message || "Connection failed. Please check your domain.";
      if (domainCheck.hasSuggestion && domainCheck.suggestedDomain) {
        msg = `${msg} Did you mean ${domainCheck.suggestedDomain}?`;
      }
      setError(msg);
      setLoading(false);
    }
  };

  // Auto-trigger scan if pending URL exists in sessionStorage
  useEffect(() => {
    if (isLoaded) {
      const pendingUrl = sessionStorage.getItem('gravityrank_pending_scan_url');
      if (pendingUrl) {
        setUrl(pendingUrl);
        sessionStorage.removeItem('gravityrank_pending_scan_url');
        setTimeout(() => {
          handleScan(undefined, pendingUrl);
        }, 100);
      }
    }
  }, [isLoaded]);

  if (report) {
    return <AuditReport data={report} url={url} onBack={() => setReport(null)} />;
  }

  const content = (
    <>
      <style>{`
        .scan-hero{
          flex:1;
          width:100%;
          max-width:640px;
          margin:0 auto;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          text-align:center;
          gap:clamp(14px,2.2vh,22px);
        }
        .scan-title{
          font-family:var(--font-display,"BubbledotICG-FinePos",monospace);
          font-weight:400;
          color:#ffffff;
          font-size:clamp(30px,5vw,64px);
          letter-spacing:-0.04em;
          line-height:1.08;
        }
        .scan-sub{
          color:#c4c2c3;
          font-size:clamp(13.5px,1.45vw,16px);
          opacity:0.85;
          max-width:480px;
          line-height:1.5;
        }
        .scan-form{
          width:100%;
          display:flex;
          align-items:center;
          gap:8px;
          background:rgba(24,24,26,0.9);
          border:1px solid rgba(255,255,255,0.22);
          border-radius:999px;
          padding:6px 6px 6px 20px;
          box-shadow:0 8px 30px rgba(0,0,0,0.45);
        }
        .scan-input{
          flex:1;
          min-width:0;
          background:transparent;
          border:0;
          outline:none;
          color:#ffffff;
          font-size:clamp(13.5px,1.4vw,15px);
          font-family:var(--font-sans,"Inter",sans-serif);
        }
        .scan-input::placeholder{color:#8e8e8e}
        .scan-submit{
          flex-shrink:0;
          height:42px;
          padding:0 22px;
          border-radius:999px;
          background:#ffffff;
          color:#000000;
          font-size:13.5px;
          font-weight:600;
          cursor:pointer;
          transition:transform 0.2s ease,box-shadow 0.2s ease;
        }
        .scan-submit:hover:not(:disabled){
          transform:translateY(-1px);
          box-shadow:0 0 20px rgba(255,255,255,0.35);
        }
        .scan-submit:disabled{opacity:0.5;cursor:not-allowed}
        .scan-suggest{
          display:inline-flex;
          align-items:center;
          gap:10px;
          background:#28282a;
          border:1px solid rgba(255,255,255,0.2);
          border-radius:999px;
          padding:6px 14px;
          font-size:12px;
          color:#d0d0d0;
        }
        .scan-suggest button{
          color:#ffffff;
          font-weight:600;
          text-decoration:underline;
        }
        .scan-err{
          color:#f5a3a3;
          font-size:12.5px;
          background:rgba(255,80,80,0.12);
          border:1px solid rgba(255,80,80,0.28);
          border-radius:999px;
          padding:8px 16px;
        }
        .scan-meta{
          display:flex;
          align-items:center;
          justify-content:center;
          gap:22px;
          font-size:12px;
          color:#8e8e8e;
        }
        @media (max-width:520px){
          .scan-form{flex-direction:column;border-radius:20px;padding:12px}
          .scan-input{width:100%;text-align:center;padding:6px 0}
          .scan-submit{width:100%}
          .scan-meta{gap:12px;flex-wrap:wrap}
        }
      `}</style>

      <main className="scan-hero">
        <h1 className="scan-title">
          Audit Your Domain
        </h1>

        <p className="scan-sub">
          Check AI crawler permissions, JSON-LD schema, and Google PageSpeed in seconds.
        </p>

        <form onSubmit={(e) => handleScan(e)} className="scan-form">
          <input
            type="text"
            placeholder="Enter domain (e.g. stripe.com)"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError('');
            }}
            className="scan-input"
            required
          />
          <button type="submit" disabled={loading} className="scan-submit">
            {loading ? 'Scanning...' : 'Run Audit'}
          </button>
        </form>

        {urlSuggestion.hasSuggestion && urlSuggestion.suggestedDomain && (
          <div className="scan-suggest">
            <span>Did you mean <strong>{urlSuggestion.suggestedDomain}</strong>?</span>
            <button
              type="button"
              onClick={() => {
                setUrl(urlSuggestion.suggestedDomain!);
                if (error) setError('');
              }}
            >
              Use it
            </button>
          </div>
        )}

        {authRequired && (
          <Link
            to="/sign-up?redirect_url=/scan"
            className="scan-err"
            style={{
              background: '#ffffff',
              color: '#000000',
              borderColor: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            Sign up free to run this audit →
          </Link>
        )}

        {error && <p className="scan-err">{error}</p>}

        <div className="scan-meta">
          <span>GPTBot &amp; PerplexityBot</span>
          <span>JSON-LD Entity Check</span>
          <span>PageSpeed Lab</span>
        </div>
      </main>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName={upgradeFeature}
      />
    </>
  );

  if (isDashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        {content}
      </div>
    );
  }

  return <StudioShell>{content}</StudioShell>;
}

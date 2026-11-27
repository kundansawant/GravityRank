import React, { useState, useEffect } from 'react';
import { Search, Zap, Globe, Shield, Sparkles } from 'lucide-react';
import AuditReport from '../components/AuditReport';
import { useUser, useAuth } from '@clerk/clerk-react';
import UpgradeModal from '../components/UpgradeModal';
import { trackAuditStarted } from '../lib/analytics';
import { detectDomainSuggestion } from '../lib/urlValidator';
import { usePageMeta } from '../lib/usePageMeta';

export default function ScanPage() {
  usePageMeta(
    'Free AI Visibility & Technical SEO Audit Tool | GravityRank',
    'Run a free instant GEO & SEO audit on any domain. Check GPTBot/PerplexityBot access, JSON-LD schema, PageSpeed, and AI citability score.',
    '/scan'
  );
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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

  return (
    <div className="p-10 max-w-[1000px] mx-auto min-h-[80vh] flex flex-col justify-center text-slate-800">
      
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-indigo-100">
          <Search size={32} className="text-indigo-600" />
        </div>
        <h1 className="text-4xl font-bold text-slate-800 mb-4 tracking-tight text-center">New Deep Audit</h1>
        <p className="text-slate-500 text-lg max-w-xl mx-auto font-normal">Input a domain to trigger a full-spectrum technical SEO and AI visibility scan across global edge nodes.</p>
      </div>

      <div className="max-w-2xl mx-auto w-full">
        <div className="bg-white border border-slate-100 p-8 rounded-2xl shadow-xl relative overflow-hidden group">
          <form onSubmit={(e) => handleScan(e)} className="relative z-10 flex flex-col gap-6">
            <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">Target URL</label>
                  {isLoaded && user && (
                    <span className={`text-[9px] font-bold uppercase tracking-wider ${
                      plan === 'agency' 
                        ? 'text-indigo-600 dark:text-indigo-400' 
                        : plan === 'pro' 
                        ? 'text-emerald-600 dark:text-emerald-400' 
                        : 'text-slate-500 dark:text-[#9AA3A0]'
                    }`}>
                      {plan === 'agency' 
                        ? 'Unlimited Audits Active' 
                        : plan === 'pro' 
                        ? `${auditCount} of 10 Audits Used` 
                        : `${auditCount} of 4 Audits Used`}
                    </span>
                  )}
                </div>
                <input 
                   type="text" 
                   placeholder="Enter website domain or URL (e.g. dodopayments.com)"
                   value={url}
                   onChange={(e) => {
                     setUrl(e.target.value);
                     if (error) setError('');
                   }}
                   className="w-full bg-slate-50 border border-slate-200/80 p-5 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400 text-lg font-medium"
                   required
                 />
                 {/* Smart URL Recommendation Pill */}
                 {urlSuggestion.hasSuggestion && urlSuggestion.suggestedDomain && (
                   <div className="mt-3 flex items-center justify-between gap-3 px-3.5 py-2.5 bg-indigo-50/90 dark:bg-emerald-950/40 border border-indigo-100 dark:border-emerald-800/40 rounded-xl text-xs text-indigo-700 dark:text-emerald-300 animate-in fade-in slide-in-from-top-1">
                     <div className="flex items-center gap-2">
                       <Sparkles size={14} className="text-indigo-600 dark:text-emerald-400 shrink-0" />
                       <span>Did you mean <strong>{urlSuggestion.suggestedDomain}</strong>?</span>
                     </div>
                     <button
                       type="button"
                       onClick={() => {
                         setUrl(urlSuggestion.suggestedDomain!);
                         if (error) setError('');
                       }}
                       className="px-2.5 py-1 bg-white dark:bg-[#101211] hover:bg-indigo-600 hover:text-white dark:hover:bg-emerald-600 text-indigo-600 dark:text-emerald-400 font-bold text-[11px] uppercase tracking-wider rounded-lg shadow-sm border border-indigo-200/60 dark:border-emerald-800/60 transition-all cursor-pointer"
                     >
                       Use {urlSuggestion.suggestedDomain}
                     </button>
                   </div>
                 )}
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-emerald-600 text-white font-bold uppercase tracking-[0.2em] text-xs hover:bg-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3 group/btn shadow-lg shadow-emerald-600/20 rounded-xl cursor-pointer"
            >
              {loading ? 'Initializing Analysis...' : 'Launch Global Scan'}
              {!loading && <Zap size={16} fill="currentColor" className="group-hover:scale-105 transition-transform" />}
            </button>
          </form>
          {error && <p className="mt-6 text-rose-600 text-xs font-semibold text-center bg-rose-50 py-3 border border-rose-100 rounded-lg">{error}</p>}
        </div>

        <div className="grid grid-cols-3 gap-6 mt-12">
           <div className="flex flex-col items-center gap-3 text-center text-slate-400 hover:text-slate-700 transition-colors">
              <Globe size={20} />
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">GEO Visibility</span>
           </div>
           <div className="flex flex-col items-center gap-3 text-center text-slate-400 hover:text-slate-700 transition-colors">
              <Shield size={20} />
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Schema Validation</span>
           </div>
           <div className="flex flex-col items-center gap-3 text-center text-slate-400 hover:text-slate-700 transition-colors">
              <Zap size={20} />
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Performance Lab</span>
           </div>
        </div>
      </div>

      <UpgradeModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        featureName={upgradeFeature} 
      />
    </div>
  );
}

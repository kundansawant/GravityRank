import React, { useEffect, useState } from 'react';
import { 
  Search, Zap, BarChart3, Clock, 
  ArrowRight, Globe, ShieldCheck, Activity,
  ChevronRight, Sparkles
} from 'lucide-react';
import AuditReport from '../components/AuditReport';
import { useUser, useAuth } from '@clerk/clerk-react';
import UpgradeModal from '../components/UpgradeModal';
import { Link } from 'react-router-dom';
import { saveAuditToDatabase, fetchAuditsFromDatabase } from '../lib/supabaseClient';
import { detectDomainSuggestion } from '../lib/urlValidator';

export default function DashboardPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeReport, setActiveReport] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [userName, setUserName] = useState('Explorer');

  // Upgrade Modal State
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState('AI Audits');

  // Clerk Auth Integration
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const plan = isLoaded && user ? ((user.publicMetadata as any)?.plan as string || 'free') : 'free';
  const auditCount = isLoaded && user ? ((user.publicMetadata as any)?.audit_count as number || 0) : 0;

  // Filter history based on tier limits
  const displayHistory = plan === 'free' ? history.slice(0, 3) : history;

  // Load history and name on mount
  useEffect(() => {
    const saved = localStorage.getItem('gravityrank_global_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
    const updateName = () => {
      setUserName(localStorage.getItem('gravityrank_user_name') || 'Explorer');
    };
    updateName();
    window.addEventListener('profile-updated', updateName);
    return () => window.removeEventListener('profile-updated', updateName);
  }, []);

  // Fetch Cloud History from Supabase when user is authenticated
  useEffect(() => {
    if (isLoaded && user?.id) {
      const loadCloudAudits = async () => {
        const cloudAudits = await fetchAuditsFromDatabase(user.id);
        if (cloudAudits && cloudAudits.length > 0) {
          setHistory(cloudAudits);
          localStorage.setItem('gravityrank_global_history', JSON.stringify(cloudAudits));
        }
      };
      loadCloudAudits();
    }
  }, [isLoaded, user]);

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

  const saveToHistory = (auditData: any, targetUrl: string) => {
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
      score: getScore(auditData.results),
      date: new Date().toISOString(),
      data: auditData
    };

    const updatedHistory = [newEntry, ...history].slice(0, 50);
    setHistory(updatedHistory);
    localStorage.setItem('gravityrank_global_history', JSON.stringify(updatedHistory));
  };

  const urlSuggestion = detectDomainSuggestion(url);

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    // Check domain format and typos
    const domainCheck = detectDomainSuggestion(url);
    if (!domainCheck.isValidFormat && !domainCheck.hasSuggestion) {
      setError(domainCheck.reason || "Please enter a valid website domain (e.g. claude.ai or google.com).");
      return;
    }

    const targetUrl = url.trim().startsWith('http://') || url.trim().startsWith('https://') 
      ? url.trim() 
      : `https://${url.trim()}`;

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
        let errMessage = "Audit failed. Check service status.";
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
        setActiveReport(initiateData.result);
        saveToHistory(initiateData.result, targetUrl);
        setLoading(false);
        if (user) await user.reload();
        return;
      }

      // Poll background task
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
            setActiveReport(jobData.result);
            saveToHistory(jobData.result, targetUrl);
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

  const totalAudits = displayHistory.length;
  const avgScore = displayHistory.length > 0 
    ? Math.round(displayHistory.reduce((acc, curr) => acc + curr.score, 0) / displayHistory.length) 
    : 0;
  const lastScan = displayHistory.length > 0 
    ? new Date(displayHistory[0].date).toLocaleDateString() 
    : 'Never';

  if (activeReport) {
    return <AuditReport data={activeReport} url={activeReport.url || url} onBack={() => setActiveReport(null)} />;
  }

  return (
    <div className="p-6 sm:p-10 max-w-[1240px] mx-auto space-y-10 bg-transparent text-white animate-page-in">
      
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 pb-4 border-b border-white/10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
            Welcome back, <span className="text-white font-serif italic">{userName}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-zinc-400 text-xs sm:text-sm font-normal">Your SEO Command Center is ready for analysis.</p>
            {isLoaded && user && (
              <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full border border-white/15 bg-white/5 text-zinc-300">
                {plan === 'agency' 
                  ? 'Unlimited Audits Active' 
                  : plan === 'pro' 
                  ? `${auditCount} of 10 audits used this month` 
                  : `${auditCount} of 4 audits used this month`}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-4">
           <div className="text-left sm:text-right">
              <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-1">Status</div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-white/10 px-3 py-1 border border-white/15 rounded-full">
                 <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                 Nodes Online
              </div>
           </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard icon={<BarChart3 size={18} />} label="Total Audits" value={totalAudits} />
        <StatCard icon={<Zap size={18} />} label="Avg Score" value={`${avgScore}/100`} />
        <StatCard icon={<ShieldCheck size={18} />} label="Security" value="Active" />
        <StatCard icon={<Clock size={18} />} label="Last Scan" value={lastScan} />
      </div>

      {/* Main Action: New Audit */}
      <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-2xl shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform text-white pointer-events-none">
          <Search size={140} />
        </div>
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Search size={18} className="text-white" /> Start New AI Audit
          </h2>
          <form onSubmit={handleAudit} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <input 
                type="text" 
                placeholder="Enter website domain or URL (e.g. dodopayments.com)"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError('');
                }}
                className="w-full bg-white/5 border border-white/15 px-4 py-3 sm:py-3.5 rounded-xl focus:outline-none focus:border-white/50 transition-all text-white placeholder-zinc-500 text-sm font-medium"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="px-6 py-3 sm:py-3.5 bg-white hover:bg-zinc-200 text-black font-semibold text-xs uppercase tracking-wider rounded-full transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-black/20 cursor-pointer shrink-0"
            >
              {loading ? 'Scanning...' : 'Analyze Nodes'}
              {!loading && <ArrowRight size={14} />}
            </button>
          </form>

          {/* Smart URL Recommendation Pill */}
          {urlSuggestion.hasSuggestion && urlSuggestion.suggestedDomain && (
            <div className="mt-3 flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-zinc-300 animate-in fade-in slide-in-from-top-1">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-white shrink-0" />
                <span>Did you mean <strong>{urlSuggestion.suggestedDomain}</strong>?</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUrl(urlSuggestion.suggestedDomain!);
                  if (error) setError('');
                }}
                className="px-2.5 py-1 bg-white hover:bg-zinc-200 text-black font-semibold text-[11px] uppercase tracking-wider rounded-full shadow-sm transition-all cursor-pointer"
              >
                Use {urlSuggestion.suggestedDomain}
              </button>
            </div>
          )}
          {error && <p className="mt-4 text-rose-400 text-xs font-semibold">{error}</p>}
        </div>
      </div>

      {/* Recent Audits Table */}
      <div className="space-y-4 sm:space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-white">Recent Scans</h2>
          <Link to="/dashboard/history" className="text-[10px] uppercase tracking-widest font-bold text-zinc-400 hover:text-white transition-colors">View All History</Link>
        </div>

        {displayHistory.length > 0 ? (
          <div className="bg-black/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[500px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="p-4 text-[10px] uppercase font-bold text-zinc-400 tracking-widest">Target URL</th>
                    <th className="p-4 text-[10px] uppercase font-bold text-zinc-400 tracking-widest">Overall Score</th>
                    <th className="p-4 text-[10px] uppercase font-bold text-zinc-400 tracking-widest">Scan Date</th>
                    <th className="p-4 text-[10px] uppercase font-bold text-zinc-400 tracking-widest text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {displayHistory.slice(0, 5).map((item) => (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                            <Globe size={14} />
                          </div>
                          <span className="text-sm font-semibold text-zinc-200 truncate max-w-xs">{item.url}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                            item.score > 80 
                              ? 'border-white/30 bg-white/10 text-white' 
                              : 'border-zinc-600 bg-white/5 text-zinc-300'
                          }`}>
                            {item.score}
                          </div>
                          <div className="h-1.5 w-12 bg-white/10 rounded-full overflow-hidden">
                             <div className="h-full bg-white" style={{ width: `${item.score}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-xs text-zinc-400 font-medium">{new Date(item.date).toLocaleDateString()}</span>
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => setActiveReport(item.data)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors text-zinc-400 hover:text-white cursor-pointer"
                        >
                           <ChevronRight size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-12 text-center rounded-2xl shadow-sm">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-400">
              <Activity size={24} />
            </div>
            <h3 className="text-white font-semibold mb-1">No audits detected yet</h3>
            <p className="text-zinc-400 text-xs">Run your first scan to unlock SEO intelligence and AI readiness metrics.</p>
          </div>
        )}
      </div>

      <UpgradeModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        featureName={upgradeFeature} 
      />
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: any, label: string, value: any }) {
  return (
    <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-5 sm:p-6 hover:border-white/25 transition-all relative overflow-hidden group rounded-2xl shadow-xl">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 sm:mb-6 border border-white/15 bg-white/5 text-white transition-transform group-hover:scale-105">
        {icon}
      </div>
      <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-1">{label}</div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
}

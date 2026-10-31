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
    <div className="p-10 max-w-[1200px] mx-auto space-y-12 bg-transparent text-slate-800 dark:text-[#EDEFEC] animate-page-in">
      
      {/* Welcome Header */}
      <div className="flex justify-between items-end pb-4 border-b border-slate-200/50 dark:border-[#272B28]">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-800 dark:text-[#EDEFEC] mb-2">
            Welcome back, <span className="text-emerald-700 dark:text-emerald-400 font-serif italic">{userName}</span>
          </h1>
          <div className="flex items-center gap-3">
            <p className="text-slate-500 dark:text-[#9AA3A0] text-sm font-normal">Your SEO Command Center is ready for analysis.</p>
            {isLoaded && user && (
              <span className={`px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full border ${
                plan === 'agency' 
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300'
                  : plan === 'pro'
                  ? 'border-emerald-250 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-400'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#272B28] dark:bg-[#171A18] dark:text-[#9AA3A0]'
              }`}>
                {plan === 'agency' 
                  ? 'Unlimited Audits Active' 
                  : plan === 'pro' 
                  ? `${auditCount} of 10 audits used this month` 
                  : `${auditCount} of 4 audits used this month`}
              </span>
            )}
          </div>
        </div>
        <div className="hidden md:flex gap-4">
           <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-[#6B726F] font-bold mb-1">Status</div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 border border-emerald-100 dark:border-emerald-800/60 rounded-full">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                 Nodes Online
              </div>
           </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<BarChart3 size={18} />} label="Total Audits" value={totalAudits} color="blue" />
        <StatCard icon={<Zap size={18} />} label="Avg Score" value={`${avgScore}/100`} color="green" />
        <StatCard icon={<ShieldCheck size={18} />} label="Security" value="Active" color="purple" />
        <StatCard icon={<Clock size={18} />} label="Last Scan" value={lastScan} color="yellow" />
      </div>

      {/* Main Action: New Audit */}
      <div className="bg-white dark:bg-[#171A18] border border-slate-100 dark:border-[#272B28] p-8 rounded-2xl shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] dark:opacity-[0.04] group-hover:scale-110 transition-transform text-slate-900 dark:text-white"><Search size={120} /></div>
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-xl font-bold text-slate-800 dark:text-[#EDEFEC] mb-6 flex items-center gap-2">
            <Search size={20} className="text-indigo-600 dark:text-emerald-400" /> Start New AI Audit
          </h2>
          <form onSubmit={handleAudit} className="flex gap-3">
            <div className="flex-1 relative group/input">
              <input 
                type="text" 
                placeholder="Enter website domain or URL (e.g. dodopayments.com)"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError('');
                }}
                className="w-full relative bg-slate-50 dark:bg-[#101211] border border-slate-200/80 dark:border-[#272B28] p-4 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#101211] transition-all text-slate-800 dark:text-[#EDEFEC] placeholder-slate-400 dark:placeholder-[#6B726F] text-sm font-medium"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider text-xs rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 group/btn shadow-md shadow-emerald-600/10 cursor-pointer"
            >
              {loading ? 'Scanning...' : 'Analyze Nodes'}
              {!loading && <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />}
            </button>
          </form>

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
          {error && <p className="mt-4 text-rose-600 text-xs font-semibold">{error}</p>}
        </div>
      </div>

      {/* Recent Audits Table */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 dark:text-[#EDEFEC]">Recent Scans</h2>
          <Link to="/dashboard/history" className="text-[10px] uppercase tracking-widest font-bold text-slate-400 dark:text-[#9AA3A0] hover:text-slate-700 dark:hover:text-[#EDEFEC] transition-colors">View All History</Link>
        </div>

        {displayHistory.length > 0 ? (
          <div className="bg-white dark:bg-[#171A18] border border-slate-100 dark:border-[#272B28] rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-[#272B28] bg-slate-50/50 dark:bg-[#101211]/50">
                  <th className="p-4 text-[10px] uppercase font-bold text-slate-400 dark:text-[#9AA3A0] tracking-widest">Target URL</th>
                  <th className="p-4 text-[10px] uppercase font-bold text-slate-400 dark:text-[#9AA3A0] tracking-widest">Overall Score</th>
                  <th className="p-4 text-[10px] uppercase font-bold text-slate-400 dark:text-[#9AA3A0] tracking-widest">Scan Date</th>
                  <th className="p-4 text-[10px] uppercase font-bold text-slate-400 dark:text-[#9AA3A0] tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#272B28]">
                {displayHistory.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/40 dark:hover:bg-[#202421]/60 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-100 dark:bg-[#272B28] border border-slate-200/50 dark:border-[#33372F] flex items-center justify-center text-slate-400 dark:text-[#9AA3A0] group-hover:text-indigo-600 dark:group-hover:text-emerald-400 transition-colors">
                          <Globe size={14} />
                        </div>
                        <span className="text-sm font-semibold text-slate-700 dark:text-[#EDEFEC] truncate max-w-xs">{item.url}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                          item.score > 80 
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400' 
                            : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                        }`}>
                          {item.score}
                        </div>
                        <div className="h-1.5 w-12 bg-slate-100 dark:bg-[#272B28] rounded-full overflow-hidden">
                           <div className={`h-full ${item.score > 80 ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${item.score}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-xs text-slate-400 dark:text-[#9AA3A0] font-medium">{new Date(item.date).toLocaleDateString()}</span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setActiveReport(item.data)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-[#272B28] rounded-lg transition-colors text-slate-400 dark:text-[#9AA3A0] hover:text-slate-800 dark:hover:text-[#EDEFEC] cursor-pointer"
                      >
                         <ChevronRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#171A18] border border-slate-100 dark:border-[#272B28] p-12 text-center rounded-2xl shadow-sm">
            <div className="w-16 h-16 bg-slate-50 dark:bg-[#272B28] rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 dark:text-[#6B726F]">
              <Activity size={24} />
            </div>
            <h3 className="text-slate-600 dark:text-[#EDEFEC] font-semibold mb-1">No audits detected yet</h3>
            <p className="text-slate-400 dark:text-[#9AA3A0] text-xs">Run your first scan to unlock SEO intelligence and AI readiness metrics.</p>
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

function StatCard({ icon, label, value, color }: { icon: any, label: string, value: any, color: 'blue' | 'green' | 'purple' | 'yellow' }) {
  const colors = {
    blue: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/60',
    green: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60',
    purple: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800/60',
    yellow: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60',
  };

  return (
    <div className="bg-white dark:bg-[#171A18] border border-slate-100 dark:border-[#272B28] p-6 hover:shadow-md transition-shadow relative overflow-hidden group rounded-2xl shadow-sm">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-6 border transition-transform group-hover:scale-105 ${colors[color]}`}>
        {icon}
      </div>
      <div className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-[#9AA3A0] font-bold mb-1">{label}</div>
      <div className="text-2xl font-bold text-slate-800 dark:text-[#EDEFEC]">{value}</div>
    </div>
  );
}

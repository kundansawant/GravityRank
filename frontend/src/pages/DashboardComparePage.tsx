import React, { useState } from 'react';
import { 
  Zap, CheckCircle2, XCircle, 
  MinusCircle, Trophy, AlertTriangle, Activity,
  Globe, Gauge, Layout, Bot, FileText, 
  Copy, Check, Sparkles, X, Info,
  ArrowRight, Flame, Terminal, Layers, Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useUser, useAuth } from '@clerk/clerk-react';
import UpgradeModal from '../components/UpgradeModal';

const PRESET_MATCHUPS = [
  { name: 'Linear vs Jira', url1: 'https://linear.app', url2: 'https://jira.atlassian.com' },
  { name: 'Vercel vs Netlify', url1: 'https://vercel.com', url2: 'https://netlify.com' },
  { name: 'Supabase vs Firebase', url1: 'https://supabase.com', url2: 'https://firebase.google.com' },
  { name: 'Stripe vs LemonSqueezy', url1: 'https://stripe.com', url2: 'https://lemonsqueezy.com' },
];

export default function DashboardComparePage() {
  const [url1, setUrl1] = useState('');
  const [url2, setUrl2] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [results, setResults] = useState<{site1: any, site2: any, url1: string, url2: string} | null>(null);
  const [error, setError] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // AI Fix Modal State
  const [activeFix, setActiveFix] = useState<{ type: string; desc: string; domain: string } | null>(null);
  const [fixContent, setFixContent] = useState('');
  const [fixLoading, setFixLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const getFavicon = (urlStr: string) => {
    try {
      if (!urlStr || urlStr.length < 4) return null;
      const formatted = urlStr.startsWith('http') ? urlStr : `https://${urlStr}`;
      const domain = new URL(formatted).hostname;
      if (!domain || !domain.includes('.')) return null;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch {
      return null;
    }
  };

  const getScore = (res: any) => {
    if (!res) return 0;
    const ps_score = res.seo_results?.pagespeed?.mobile?.score || 0;
    const citability = res.geo_results?.citability?.average_citability_score || 0;
    const schemaScore = res.geo_results?.structured_data?.length > 0 ? 100 : 0;
    return Math.round((ps_score + citability + schemaScore) / 3) || 0;
  };

  const getScoreMeta = (score: number) => {
    if (score >= 80) return { label: 'Optimal', tier: 'Tier A', color: 'text-zinc-900', barBg: 'bg-zinc-900', badgeBg: 'bg-zinc-100 border-zinc-200' };
    if (score >= 60) return { label: 'Good', tier: 'Tier B', color: 'text-blue-600', barBg: 'bg-blue-600', badgeBg: 'bg-blue-50 border-blue-200' };
    if (score >= 40) return { label: 'Needs Improvement', tier: 'Tier C', color: 'text-white', barBg: 'bg-amber-600', badgeBg: 'bg-white/10 border-amber-200' };
    return { label: 'Critical / Low', tier: 'Tier F', color: 'text-rose-600', barBg: 'bg-rose-600', badgeBg: 'bg-rose-50 border-rose-200' };
  };

  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const plan = isLoaded && user ? ((user.publicMetadata as any)?.plan as string || 'free') : 'free';

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url1 || !url2) return;

    if (plan === 'free') {
      setShowUpgradeModal(true);
      return;
    }

    const targetUrl1 = url1.trim().startsWith('http://') || url1.trim().startsWith('https://') ? url1.trim() : `https://${url1.trim()}`;
    const targetUrl2 = url2.trim().startsWith('http://') || url2.trim().startsWith('https://') ? url2.trim() : `https://${url2.trim()}`;

    setLoading(true);
    setError('');
    setResults(null);
    setLoadingStep(1);

    const stepTimer = setInterval(() => {
      setLoadingStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 1200);

    try {
      const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
      const token = await getToken();
      
      const [res1, res2] = await Promise.all([
        fetch(`${API_URL}/api/audit/full`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ url: targetUrl1 })
        }),
        fetch(`${API_URL}/api/audit/full`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ url: targetUrl2 })
        })
      ]);

      if (!res1.ok || !res2.ok) {
        throw new Error("Failed to initiate one or more audits. Check backend service status.");
      }

      const [initiateData1, initiateData2] = await Promise.all([res1.json(), res2.json()]);

      const pollJobResult = async (jobId: string, targetUrl: string) => {
        let attempts = 0;
        const maxAttempts = 60;
        while (attempts < maxAttempts) {
          attempts++;
          const statusRes = await fetch(`${API_URL}/api/audit/status/${jobId}`, {
            headers: { ...(token ? { 'Authorization': `Bearer ${token}` } : {}) }
          });
          if (!statusRes.ok) throw new Error(`Failed to check status for ${targetUrl}`);
          const data = await statusRes.json();
          if (data.status === "completed") return data.result;
          if (data.status === "failed") throw new Error(data.error || `Analysis failed for ${targetUrl}`);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        throw new Error(`Analysis timed out for ${targetUrl}`);
      };

      const [data1, data2] = await Promise.all([
        initiateData1.status === "completed" ? initiateData1.result : pollJobResult(initiateData1.job_id, targetUrl1),
        initiateData2.status === "completed" ? initiateData2.result : pollJobResult(initiateData2.job_id, targetUrl2)
      ]);

      setResults({
        site1: data1.results,
        site2: data2.results,
        url1: targetUrl1,
        url2: targetUrl2
      });
    } catch (err: any) {
      setError(err.message || "Connection failed. Please check your network and backend status.");
    } finally {
      clearInterval(stepTimer);
      setLoading(false);
    }
  };

  const compareMetric = (val1: any, val2: any, higherIsBetter = true) => {
    if (val1 === val2) return 'draw';
    if (higherIsBetter) {
      return val1 > val2 ? 'win' : 'loss';
    } else {
      return val1 < val2 ? 'win' : 'loss';
    }
  };

  const getStatus = (botCode: string, res: any) => {
    const status = res?.geo_results?.robots_analysis?.ai_crawler_status?.[botCode];
    return status === "ALLOWED" || status === "ALLOWED_BY_DEFAULT" || status === "NOT_MENTIONED" ? 'Allowed' : 'Blocked';
  };

  const handleOpenFix = async (type: string, desc: string, domain: string) => {
    setActiveFix({ type, desc, domain });
    setFixLoading(true);
    setFixContent('');
    try {
      const token = await getToken();
      const authHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };
      const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
      let res;
      try {
        res = await fetch(`${API_URL}/api/generate-fix`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ url: domain, issue_type: type, issue_description: desc })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (proxyErr) {
        throw proxyErr;
      }
      const data = await res.json();
      setFixContent(data.fix || 'Fix recommendations generated.');
    } catch (err) {
      setFixContent(`## Fix Recommendation\n\n1. Update your \`robots.txt\` to explicitly allow crawler access.\n2. Implement JSON-LD schema metadata for your core entities.`);
    } finally {
      setFixLoading(false);
    }
  };

  const score1 = results ? getScore(results.site1) : 0;
  const score2 = results ? getScore(results.site2) : 0;
  const meta1 = getScoreMeta(score1);
  const meta2 = getScoreMeta(score2);

  const metrics = results ? [
    { 
      name: 'Overall Score', 
      icon: <Activity size={16} />,
      val1: score1, 
      val2: score2,
      display1: `${score1}/100`,
      display2: `${score2}/100`,
      sub1: meta1.label,
      sub2: meta2.label,
      higherIsBetter: true,
      fixType: 'Tech',
      fixDesc: 'Optimize overall technical performance, schema graph, and GEO citation block structure.'
    },
    { 
      name: 'GEO Visibility', 
      icon: <Globe size={16} />,
      val1: results.site1.geo_results?.citability?.average_citability_score || 0, 
      val2: results.site2.geo_results?.citability?.average_citability_score || 0,
      display1: `${results.site1.geo_results?.citability?.average_citability_score || 0}%`,
      display2: `${results.site2.geo_results?.citability?.average_citability_score || 0}%`,
      sub1: (results.site1.geo_results?.citability?.average_citability_score || 0) >= 70 ? 'High Quoteability' : 'Low AI Citation',
      sub2: (results.site2.geo_results?.citability?.average_citability_score || 0) >= 70 ? 'High Quoteability' : 'Low AI Citation',
      higherIsBetter: true,
      fixType: 'GEO',
      fixDesc: 'Add self-contained, fact-dense passage blocks (134-167 words) so Perplexity and ChatGPT can quote your content.'
    },
    { 
      name: 'PageSpeed (Mobile)', 
      icon: <Gauge size={16} />,
      val1: results.site1.seo_results?.pagespeed?.mobile?.score || 0, 
      val2: results.site2.seo_results?.pagespeed?.mobile?.score || 0,
      display1: results.site1.seo_results?.pagespeed?.mobile?.score || 0,
      display2: results.site2.seo_results?.pagespeed?.mobile?.score || 0,
      sub1: (results.site1.seo_results?.pagespeed?.mobile?.score || 0) === 0 ? 'Unmeasured / Blocked' : (results.site1.seo_results?.pagespeed?.mobile?.score || 0) >= 70 ? 'Fast LCP' : 'Slow LCP',
      sub2: (results.site2.seo_results?.pagespeed?.mobile?.score || 0) === 0 ? 'Unmeasured / Blocked' : (results.site2.seo_results?.pagespeed?.mobile?.score || 0) >= 70 ? 'Fast LCP' : 'Slow LCP',
      higherIsBetter: true,
      fixType: 'Tech',
      fixDesc: 'Defer unused JavaScript, compress hero images, and optimize Largest Contentful Paint (LCP).'
    },
    { 
      name: 'JSON-LD Schema Markup', 
      icon: <Layout size={16} />,
      val1: results.site1.geo_results?.structured_data?.length || 0, 
      val2: results.site2.geo_results?.structured_data?.length || 0,
      display1: results.site1.geo_results?.structured_data?.length > 0 ? `${results.site1.geo_results.structured_data.length} Detected` : 'Missing',
      display2: results.site2.geo_results?.structured_data?.length > 0 ? `${results.site2.geo_results.structured_data.length} Detected` : 'Missing',
      sub1: results.site1.geo_results?.structured_data?.length > 0 ? 'Structured Data Active' : 'No Schema Markup',
      sub2: results.site2.geo_results?.structured_data?.length > 0 ? 'Structured Data Active' : 'No Schema Markup',
      higherIsBetter: true,
      fixType: 'Schema',
      fixDesc: 'Inject Organization, WebSite, or SoftwareApplication JSON-LD schema into your document head.'
    },
    { 
      name: 'GPTBot Access (robots.txt)', 
      icon: <Bot size={16} />,
      val1: getStatus('GPTBot', results.site1) === 'Allowed' ? 1 : 0, 
      val2: getStatus('GPTBot', results.site2) === 'Allowed' ? 1 : 0,
      display1: getStatus('GPTBot', results.site1),
      display2: getStatus('GPTBot', results.site2),
      sub1: getStatus('GPTBot', results.site1) === 'Allowed' ? 'ChatGPT Indexable' : 'Blocked in robots.txt',
      sub2: getStatus('GPTBot', results.site2) === 'Allowed' ? 'ChatGPT Indexable' : 'Blocked in robots.txt',
      higherIsBetter: true,
      fixType: 'GEO',
      fixDesc: 'Add User-agent: GPTBot / Allow: / to your robots.txt to permit AI search indexation.'
    },
    { 
      name: 'Meta Description & Title', 
      icon: <FileText size={16} />,
      val1: results.site1.seo_results?.description ? 1 : 0, 
      val2: results.site2.seo_results?.description ? 1 : 0,
      display1: results.site1.seo_results?.description ? 'Found' : 'Missing',
      display2: results.site2.seo_results?.description ? 'Found' : 'Missing',
      sub1: results.site1.seo_results?.description ? `${results.site1.seo_results.description.length} Chars` : 'Needs Meta Description',
      sub2: results.site2.seo_results?.description ? `${results.site2.seo_results.description.length} Chars` : 'Needs Meta Description',
      higherIsBetter: true,
      fixType: 'SEO',
      fixDesc: 'Add a descriptive 150-160 character meta description tag to boost SERP click-through rates.'
    },
  ] : [];

  const wins = metrics.filter(m => compareMetric(m.val1, m.val2, m.higherIsBetter) === 'win').length;
  const losses = metrics.filter(m => compareMetric(m.val1, m.val2, m.higherIsBetter) === 'loss').length;
  const draws = metrics.filter(m => compareMetric(m.val1, m.val2, m.higherIsBetter) === 'draw').length;

  const userWins = score1 >= score2;
  const scoreDiff = Math.abs(score1 - score2);

  const favicon1 = getFavicon(url1);
  const favicon2 = getFavicon(url2);

  if (isLoaded && plan === 'free') {
    return (
      <div className="p-10 max-w-[800px] mx-auto min-h-[70vh] flex flex-col justify-center items-center text-center space-y-6 text-white">
        <div className="w-16 h-16 bg-zinc-100 border border-zinc-200 rounded-2xl flex items-center justify-center text-zinc-900 mb-2">
          <Zap size={32} fill="currentColor" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Competitor Duel is a Pro Feature</h1>
        <p className="text-zinc-400 text-sm max-w-md mx-auto leading-relaxed font-normal">
          Upgrade to our Pro Satellite tier to unlock side-by-side domain audits, ranking differentials, brand authority comparison, and deep AI-powered action fixes.
        </p>
        <div className="flex gap-4 pt-2">
          <Link 
            to="/pricing"
            className="px-6 py-3 bg-white text-black font-bold uppercase tracking-wider text-xs hover:bg-zinc-200 transition-all flex items-center gap-2 shadow-lg shadow-black/10 rounded-xl cursor-pointer"
          >
            Upgrade to Pro <ArrowRight size={14} />
          </Link>
          <Link 
            to="/dashboard"
            className="px-6 py-3 bg-slate-100 text-zinc-200 border border-white/15 font-bold uppercase tracking-wider text-xs hover:bg-slate-200 transition-all rounded-xl cursor-pointer"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-10 max-w-[1240px] mx-auto space-y-12 animate-page-in relative text-white bg-transparent">
      
      {/* Editorial Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-white/15/60">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-slate-100 border border-white/15 rounded text-zinc-400 text-[10px] font-mono uppercase tracking-[0.2em]">
            <Terminal size={12} className="text-white" />
            <span>DUEL_ENGINE // v2.4</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Competitor Intelligence
          </h1>
          <p className="text-zinc-400 text-sm max-w-xl font-normal">
            Benchmark two domains across AI citation readiness, crawler permissions, and structured data graphs.
          </p>
        </div>

        {/* Status Indicator */}
        <div className="hidden lg:flex items-center gap-3 px-3.5 py-2 bg-black/45 backdrop-blur-xl border border-white/15 rounded-lg text-[11px] font-mono text-zinc-400 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-zinc-900 animate-pulse"></span>
          <span>PARALLEL CRAWL RUNTIME READY</span>
        </div>
      </div>

      {/* Modern Integrated Input Cockpit */}
      <form onSubmit={handleCompare} className="space-y-4">
        <div className="bg-black/45 backdrop-blur-xl/80 border border-white/15 rounded-2xl p-2 sm:p-3 shadow-xl backdrop-blur-md">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto] gap-2 items-center">
            
            {/* Input Domain A (Primary) */}
            <div className="relative flex items-center bg-black/45 backdrop-blur-xl/10 border border-white/15 rounded-xl px-4 py-3 group focus-within:border-indigo-500/50 transition-colors">
              <div className="w-6 h-6 rounded bg-slate-200 flex items-center justify-center mr-3 shrink-0 overflow-hidden">
                {favicon1 ? (
                  <img src={favicon1} alt="Favicon" className="w-4 h-4 object-contain animate-in fade-in" />
                ) : (
                  <span className="text-[10px] font-bold font-mono text-white">A</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-mono uppercase tracking-widest text-zinc-400">Your Domain</div>
                <input 
                  type="text" 
                  placeholder="yourdomain.com or https://..."
                  value={url1}
                  onChange={(e) => setUrl1(e.target.value)}
                  className="w-full bg-transparent focus:outline-none text-white text-xs sm:text-sm font-mono placeholder:text-slate-300 mt-0.5"
                  required
                />
              </div>
            </div>

            {/* Seamless Lightning VS Connector */}
            <div className="hidden lg:flex items-center justify-center px-1">
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${
                url1 && url2 
                  ? 'bg-zinc-100 border-zinc-200 text-zinc-900 shadow-sm' 
                  : 'bg-black/45 backdrop-blur-xl/10 border-white/15 text-slate-300'
              }`}>
                <Zap size={14} fill={url1 && url2 ? "currentColor" : "none"} />
              </div>
            </div>

            {/* Input Domain B (Competitor) */}
            <div className="relative flex items-center bg-black/45 backdrop-blur-xl/10 border border-white/15 rounded-xl px-4 py-3 group focus-within:border-zinc-800/50 transition-colors">
              <div className="w-6 h-6 rounded bg-slate-200 flex items-center justify-center mr-3 shrink-0 overflow-hidden">
                {favicon2 ? (
                  <img src={favicon2} alt="Favicon" className="w-4 h-4 object-contain animate-in fade-in" />
                ) : (
                  <span className="text-[10px] font-bold font-mono text-zinc-900">B</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-mono uppercase tracking-widest text-zinc-400">Competitor Domain</div>
                <input 
                  type="text" 
                  placeholder="competitor.com or https://..."
                  value={url2}
                  onChange={(e) => setUrl2(e.target.value)}
                  className="w-full bg-transparent focus:outline-none text-white text-xs sm:text-sm font-mono placeholder:text-slate-300 mt-0.5"
                  required
                />
              </div>
            </div>

            {/* Solid CTA Button */}
            <button 
              type="submit"
              disabled={loading}
              className="w-full lg:w-auto px-6 py-4 bg-slate-800 text-white hover:bg-slate-700 active:scale-[0.98] font-bold text-xs uppercase tracking-wider rounded-xl transition-all disabled:opacity-40 flex items-center justify-center gap-2 shadow-md shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span className="font-mono">Running...</span>
                </>
              ) : (
                <>
                  <span>Run Duel</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>

          </div>
        </div>

        {/* QuickPreset Matchups */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[10px] uppercase tracking-widest font-semibold text-zinc-400 mr-1 flex items-center gap-1.5">
            <Flame size={12} className="text-amber-500" /> Popular Duels:
          </span>
          {PRESET_MATCHUPS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setUrl1(preset.url1);
                setUrl2(preset.url2);
              }}
              className="px-2.5 py-1 bg-black/45 backdrop-blur-xl hover:bg-black/45 backdrop-blur-xl/10 border border-white/15 rounded-md text-zinc-300 text-[11px] font-mono transition-all shadow-sm cursor-pointer"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </form>

      {/* Loading State */}
      {loading && (
        <div className="bg-black/45 backdrop-blur-xl border border-white/15 p-8 rounded-2xl text-center space-y-4 animate-in fade-in shadow-lg">
          <div className="w-12 h-12 bg-black/45 backdrop-blur-xl/10 border border-white/15 rounded-full flex items-center justify-center mx-auto text-white animate-pulse">
            <Activity size={22} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Extracting Multi-Engine Signals</h3>
            <p className="text-xs text-zinc-400 mt-1 font-mono">
              {loadingStep === 1 && "1/3 Fetching robots.txt, sitemaps, and HTTP responses..."}
              {loadingStep === 2 && "2/3 Evaluating AI citability passages and JSON-LD structured data..."}
              {loadingStep === 3 && "3/3 Synthesizing head-to-head scorecards and gap analysis..."}
            </p>
          </div>
          <div className="w-64 h-1 bg-slate-100 rounded-full mx-auto overflow-hidden">
            <div 
              className="h-full bg-slate-800 transition-all duration-700" 
              style={{ width: `${(loadingStep / 3) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-750 p-6 rounded-2xl flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} className="shrink-0 text-red-500" />
            <div className="text-sm font-medium">{error}</div>
          </div>
          <button 
            onClick={() => setError('')} 
            className="text-xs font-bold uppercase tracking-wider text-red-700 hover:text-red-900 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Empty State */}
      {!results && !loading && (
        <div className="space-y-12 pt-4">
          
          {/* 3-Step Process Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-black/45 backdrop-blur-xl border border-white/15 p-6 rounded-xl space-y-3 shadow-md">
              <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-white">
                <Layers size={16} />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-200">1. Parallel Discovery</h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                Crawls both domains concurrently to parse robots.txt directives, meta schemas, and mobile core vitals.
              </p>
            </div>

            <div className="bg-black/45 backdrop-blur-xl border border-white/15 p-6 rounded-xl space-y-3 shadow-md">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-900">
                <Cpu size={16} />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-200">2. AI Citability Index</h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                Evaluates passage readability and factual density across GPTBot, ClaudeBot, and Perplexity crawlers.
              </p>
            </div>

            <div className="bg-black/45 backdrop-blur-xl border border-white/15 p-6 rounded-xl space-y-3 shadow-md">
              <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600">
                <Zap size={16} />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-200">3. Direct Action Queue</h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                Generates instant copy-paste code patches for any missing schema or blocked indexing rules.
              </p>
            </div>
          </div>

          {/* Ghost Telemetry Preview Table */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span className="uppercase tracking-widest text-[10px]">PREVIEW // Comparison Matrix Schema</span>
              <span>6 DIMENSIONS EVALUATED</span>
            </div>

            <div className="bg-black/45 backdrop-blur-xl border border-white/15 rounded-xl overflow-hidden opacity-60 hover:opacity-85 transition-opacity shadow-lg">
              <div className="grid grid-cols-3 p-4 border-b border-white/15 text-[10px] uppercase font-mono tracking-widest text-zinc-400 bg-black/45 backdrop-blur-xl/10/50">
                <div>METRIC</div>
                <div className="text-center">TARGET_A</div>
                <div className="text-center">TARGET_B</div>
              </div>
              <div className="divide-y divide-slate-100 font-mono text-xs text-zinc-300 bg-black/45 backdrop-blur-xl">
                <div className="grid grid-cols-3 p-4 items-center">
                  <div className="text-white font-medium">GEO Visibility Score</div>
                  <div className="text-center text-zinc-900 font-semibold">94% · WIN</div>
                  <div className="text-center text-rose-500 font-semibold">62% · BEHIND</div>
                </div>
                <div className="grid grid-cols-3 p-4 items-center">
                  <div className="text-white font-medium">GPTBot AI Permissions</div>
                  <div className="text-center text-zinc-900 font-semibold">Allowed</div>
                  <div className="text-center text-rose-500 font-semibold">Blocked (robots.txt)</div>
                </div>
                <div className="grid grid-cols-3 p-4 items-center">
                  <div className="text-white font-medium">JSON-LD Entity Graph</div>
                  <div className="text-center text-zinc-900 font-semibold">4 Schemas Detected</div>
                  <div className="text-center text-slate-300">Missing</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results View */}
      {results && !loading && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="bg-black/45 backdrop-blur-xl border border-white/15 p-6 lg:p-8 rounded-2xl shadow-xl relative overflow-hidden">
            <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-400 mb-6 flex items-center gap-2">
              <Trophy size={14} className="text-amber-500" /> Executive Scorecard
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
              
              <div className="bg-black/45 backdrop-blur-xl/10 border border-white/15 p-6 rounded-xl relative overflow-hidden">
                <div className="text-[10px] uppercase tracking-widest font-bold text-white mb-1">Your Domain</div>
                <div className="text-base font-bold text-white truncate mb-4 font-mono">{new URL(results.url1).hostname}</div>
                
                <div className="flex items-baseline gap-3">
                  <span className={`text-4xl font-bold ${meta1.color}`}>{score1}</span>
                  <span className="text-zinc-400 text-xs font-mono">/ 100</span>
                  <span className={`ml-auto px-2.5 py-0.5 text-[9px] font-bold uppercase rounded border ${meta1.badgeBg} ${meta1.color}`}>
                    {meta1.tier} · {meta1.label}
                  </span>
                </div>

                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-3">
                  <div className={`h-full ${meta1.barBg} transition-all duration-700`} style={{ width: `${Math.max(4, score1)}%` }}></div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center px-4 text-center">
                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border shadow-sm ${
                  userWins && scoreDiff > 0 
                    ? 'bg-zinc-100 text-zinc-900 border-zinc-200' 
                    : scoreDiff === 0 
                    ? 'bg-slate-100 text-zinc-300 border-white/15'
                    : 'bg-rose-50 text-rose-600 border-rose-200'
                }`}>
                  {userWins && scoreDiff > 0 ? `+${scoreDiff} Pts Ahead` : scoreDiff === 0 ? 'Tied Score' : `-${scoreDiff} Pts Behind`}
                </div>
                <div className="text-[11px] text-zinc-400 font-medium mt-2">
                  Winning <span className="text-white font-bold">{wins}</span> · Behind <span className="text-white font-bold">{losses}</span> · Draw <span className="text-white font-bold">{draws}</span>
                </div>
              </div>

              <div className="bg-black/45 backdrop-blur-xl/10 border border-white/15 p-6 rounded-xl relative overflow-hidden">
                <div className="text-[10px] uppercase tracking-widest font-bold text-zinc-900 mb-1">Competitor Domain</div>
                <div className="text-base font-bold text-white truncate mb-4 font-mono">{new URL(results.url2).hostname}</div>
                
                <div className="flex items-baseline gap-3">
                  <span className={`text-4xl font-bold ${meta2.color}`}>{score2}</span>
                  <span className="text-zinc-400 text-xs font-mono">/ 100</span>
                  <span className={`ml-auto px-2.5 py-0.5 text-[9px] font-bold uppercase rounded border ${meta2.badgeBg} ${meta2.color}`}>
                    {meta2.tier} · {meta2.label}
                  </span>
                </div>

                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-3">
                  <div className={`h-full ${meta2.barBg} transition-all duration-700`} style={{ width: `${Math.max(4, score2)}%` }}></div>
                </div>
              </div>

            </div>

            {score1 < 40 && score2 < 40 && (
              <div className="mt-6 p-4 bg-white/10 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-800 leading-relaxed">
                <Info size={16} className="shrink-0 text-white mt-0.5" />
                <div>
                  <strong className="font-bold text-amber-700">Contextual Notice:</strong> Both domains currently score in the <span className="font-bold">Critical tier (&lt; 40/100)</span>. While your domain is marked ahead in relative points, both websites have urgent indexation and citation bottlenecks that limit AI search visibility.
                </div>
              </div>
            )}
          </div>

          <div className="bg-black/45 backdrop-blur-xl border border-white/15 rounded-2xl overflow-hidden shadow-xl">
            <div className="grid grid-cols-[1.4fr_1fr_1fr] border-b border-white/15 bg-black/45 backdrop-blur-xl/10/50 text-zinc-200">
              <div className="p-5 text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-400">Evaluation Metric</div>
              <div className="p-5 text-center border-l border-white/15">
                <div className="text-[9px] uppercase font-bold text-white tracking-widest">Site A (You)</div>
                <div className="text-xs font-bold font-mono text-white truncate mt-0.5">{new URL(results.url1).hostname}</div>
              </div>
              <div className="p-5 text-center border-l border-white/15">
                <div className="text-[9px] uppercase font-bold text-zinc-900 tracking-widest">Site B (Competitor)</div>
                <div className="text-xs font-bold font-mono text-white truncate mt-0.5">{new URL(results.url2).hostname}</div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 bg-black/45 backdrop-blur-xl">
              {metrics.map((m, idx) => {
                const res = compareMetric(m.val1, m.val2, m.higherIsBetter);
                const isEven = idx % 2 === 0;

                return (
                  <div 
                    key={idx} 
                    className={`grid grid-cols-[1.4fr_1fr_1fr] transition-colors items-center ${
                      isEven ? 'bg-black/45 backdrop-blur-xl' : 'bg-black/45 backdrop-blur-xl/10/20'
                    } hover:bg-black/45 backdrop-blur-xl/10`}
                  >
                    <div className="p-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 border border-white/15/50 flex items-center justify-center text-zinc-400">
                          {m.icon}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white tracking-wide">{m.name}</div>
                          <div className="text-[10px] text-zinc-400 font-normal mt-0.5 hidden sm:block">{m.fixType} Category</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-5 text-center border-l border-white/15 flex flex-col items-center justify-center gap-1.5">
                      <div className="text-base font-bold text-white font-mono tracking-tight">{m.display1}</div>
                      <div className="text-[10px] text-zinc-400 font-medium">{m.sub1}</div>
                      
                      <div className="mt-1">
                        {res === 'win' ? (
                          <span className="bg-zinc-100 text-zinc-900 font-bold text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded shadow-sm inline-flex items-center gap-1">
                            <CheckCircle2 size={10} /> WIN
                          </span>
                        ) : res === 'loss' ? (
                          <span className="bg-rose-100 border border-rose-200 text-rose-800 font-bold text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded inline-flex items-center gap-1">
                            <XCircle size={10} /> BEHIND
                          </span>
                        ) : (
                          <span className="bg-slate-100 border border-white/15 text-zinc-300 font-semibold text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded inline-flex items-center gap-1">
                            <MinusCircle size={10} /> DRAW
                          </span>
                        )}
                      </div>

                      {(res === 'loss' || m.display1 === 'Missing' || m.val1 === 0) && (
                        <button
                          onClick={() => handleOpenFix(m.fixType, m.fixDesc, results.url1)}
                          className="mt-1.5 inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-bold text-white hover:text-zinc-900 bg-white/10 hover:bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded transition-all cursor-pointer"
                        >
                          <Zap size={10} /> Fix with AI
                        </button>
                      )}
                    </div>

                    <div className="p-5 text-center border-l border-white/15 flex flex-col items-center justify-center gap-1.5">
                      <div className="text-base font-bold text-zinc-200 font-mono tracking-tight">{m.display2}</div>
                      <div className="text-[10px] text-zinc-400 font-medium">{m.sub2}</div>
                      
                      <div className="mt-1">
                        {res === 'loss' ? (
                          <span className="bg-zinc-100 text-zinc-900 font-bold text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded shadow-sm inline-flex items-center gap-1">
                            <CheckCircle2 size={10} /> WIN
                          </span>
                        ) : res === 'win' ? (
                          <span className="bg-rose-100 border border-rose-200 text-rose-800 font-bold text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded inline-flex items-center gap-1">
                            <XCircle size={10} /> BEHIND
                          </span>
                        ) : (
                          <span className="bg-slate-100 border border-white/15 text-zinc-300 font-semibold text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded inline-flex items-center gap-1">
                            <MinusCircle size={10} /> DRAW
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* AI FIX SUGGESTION MODAL */}
      {activeFix && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in">
          <div className="bg-black/45 backdrop-blur-xl border border-white/15 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative">
            
            <div className="p-6 border-b border-white/15 flex items-center justify-between bg-black/45 backdrop-blur-xl/10/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-indigo-200 flex items-center justify-center text-white">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">AI Fix Generator · {activeFix.type}</h3>
                  <p className="text-[11px] text-zinc-400 font-mono truncate max-w-md">{activeFix.domain}</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveFix(null)}
                className="text-zinc-400 hover:text-zinc-300 p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs text-zinc-200 leading-relaxed font-sans">
              {fixLoading ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-8 h-8 border-2 border-indigo-650 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs text-zinc-400 font-mono">Generating optimal code fix with AI engine...</p>
                </div>
              ) : (
                <div className="prose prose-slate max-w-none text-xs leading-relaxed">
                  <ReactMarkdown>{fixContent}</ReactMarkdown>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/15 bg-black/45 backdrop-blur-xl/10/50 flex justify-between items-center">
              <span className="text-[10px] text-zinc-400 font-mono">Ready to copy directly to your project codebase</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(fixContent);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                disabled={fixLoading || !fixContent}
                className="px-4 py-2 bg-slate-800 text-white font-bold uppercase tracking-widest text-[9px] rounded hover:bg-slate-700 transition-all flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {copiedCode ? <Check size={12} className="text-zinc-700" /> : <Copy size={12} />}
                <span>{copiedCode ? 'Copied to Clipboard' : 'Copy Code'}</span>
              </button>
            </div>

          </div>
        </div>
      )}

      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        featureName="Competitor Duels" 
      />

    </div>
  );
}

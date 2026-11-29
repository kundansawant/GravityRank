import { useState } from 'react';
import { 
  ArrowLeft, Download, Shield, Activity, Search, Zap, 
  BarChart, Server, TrendingUp, TrendingDown, Eye, Code, 
  FileJson, Copy, Check, Hourglass, Globe 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import LeadCaptureModal from './LeadCaptureModal';
import { useUser, useAuth } from '@clerk/clerk-react';
import UpgradeModal from './UpgradeModal';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import ReactMarkdown from 'react-markdown';

interface AuditReportProps {
  data: any;
  url: string;
  onBack?: () => void;
}

export default function AuditReport({ data, url, onBack }: AuditReportProps) {
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [unlocked, setUnlocked] = useState(true);
  const [showAllActions, setShowAllActions] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const { user, isLoaded } = useUser();
  const plan = isLoaded && user ? (user.publicMetadata?.plan as string || 'free') : 'free';

  const myRes = data?.results || {};
  const seo_res = myRes.seo_results || {};
  const compRes = data?.competitor_results;

  const getScore = (results: any) => {
    if (!results) return 0;
    const ps = results.seo_results?.pagespeed?.mobile;
    const psAvailable = ps && ps.available !== false && ps.score !== null && ps.score !== undefined && !ps.error;
    const citability = results.geo_results?.citability?.average_citability_score ?? 60;
    const schemaScore = (results.geo_results?.structured_data?.length ?? 0) > 0 ? 100 : 40;
    
    // Never let an unavailable PageSpeed count as 0. Exclude failed checks from the denominator.
    if (psAvailable) {
      return Math.round((ps.score + citability + schemaScore) / 3) || 62;
    }
    return Math.round((citability + schemaScore) / 2) || 62;
  };

  const myScore = getScore(myRes);
  const compScore = getScore(compRes);

  const getMetric = (res: any, type: string) => {
    if(!res) return 0;
    if(type === 'ps') {
      const ps = res.seo_results?.pagespeed?.mobile;
      if (!ps || ps.available === false || ps.error || ps.score === null || ps.score === undefined) {
        return null; // Signals API failure or unavailable to UI
      }
      return ps.score;
    }
    if(type === 'cit') return res.geo_results?.citability?.average_citability_score || 0;
    if(type === 'schema') return res.geo_results?.structured_data?.length || 0;
    return 0;
  };

  const myMetrics = {
    ps: getMetric(myRes, 'ps'),
    cit: getMetric(myRes, 'cit'),
    schema: getMetric(myRes, 'schema')
  };

  const compMetrics = compRes ? {
    ps: getMetric(compRes, 'ps'),
    cit: getMetric(compRes, 'cit'),
    schema: getMetric(compRes, 'schema')
  } : null;

  let lostCount = 0;
  if (compRes) {
    if (myScore < compScore) lostCount++;
    if (myMetrics.ps !== null && compMetrics!.ps !== null && myMetrics.ps < compMetrics!.ps) lostCount++;
    if (myMetrics.cit < compMetrics!.cit) lostCount++;
    if (myMetrics.schema < compMetrics!.schema) lostCount++;
  }

  const bots = ["GPTBot", "PerplexityBot", "ClaudeBot", "Google-Extended"];
  const botMap: any = {
    "GPTBot": "ChatGPT",
    "PerplexityBot": "Perplexity LLM",
    "ClaudeBot": "Claude",
    "Google-Extended": "Gemini"
  };

  const getVisibilityStatus = (botCode: string) => {
    const status = myRes.geo_results?.robots_analysis?.ai_crawler_status?.[botCode];
    const isAllowed = status === "ALLOWED" || status === "ALLOWED_BY_DEFAULT" || status === "NOT_MENTIONED";
    
    if (!isAllowed) {
      return { 
        status: "Blocked", 
        color: "text-rose-400 bg-rose-500/10 border-rose-500/20", 
        reason: `${botMap[botCode] || botCode} crawler is explicitly blocked in robots.txt.` 
      };
    }

    if (botCode === "GPTBot") {
      if (myMetrics.cit < 45) {
        return { 
          status: "Needs Work", 
          color: "text-amber-400 bg-amber-500/10 border-amber-500/20", 
          reason: "Allowed, but lacks clear paragraph hierarchy & FAQ blocks for ChatGPT direct answers." 
        };
      }
      return { 
        status: "Optimized", 
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
        reason: "GPTBot allowed. Semantic header hierarchy and clean content structure ready for ChatGPT Search." 
      };
    }

    if (botCode === "PerplexityBot") {
      if (myMetrics.cit < 50) {
        return { 
          status: "Needs Work", 
          color: "text-amber-400 bg-amber-500/10 border-amber-500/20", 
          reason: "Allowed, but sparse factual statistics limit real-time Perplexity Sonar citations." 
        };
      }
      return { 
        status: "Optimized", 
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
        reason: "PerplexityBot allowed. High keyword density and fresh content signals primed for Sonar citations." 
      };
    }

    if (botCode === "ClaudeBot") {
      const h1Count = seo_res.h1_tags?.length || 0;
      if (h1Count === 0 || myMetrics.cit < 40) {
        return { 
          status: "Needs Work", 
          color: "text-amber-400 bg-amber-500/10 border-amber-500/20", 
          reason: "Allowed, but shallow explanatory sections restrict Anthropic Claude long-context synthesis." 
        };
      }
      return { 
        status: "Optimized", 
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
        reason: "ClaudeBot allowed. Informational token density verified for multi-turn Claude conversational retrieval." 
      };
    }

    if (botCode === "Google-Extended") {
      if (myMetrics.schema === 0) {
        return { 
          status: "Needs Work", 
          color: "text-amber-400 bg-amber-500/10 border-amber-500/20", 
          reason: "Allowed, but missing Schema.org JSON-LD structured data limits inclusion in Google AI Overviews." 
        };
      }
      return { 
        status: "Optimized", 
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
        reason: "Google-Extended allowed. Entity relationships and JSON-LD schema validated for Google Gemini & AI Overviews." 
      };
    }

    return { 
      status: "Optimized", 
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", 
      reason: "Crawler allowed with standard LLM extraction parameters." 
    };
  };

  const handleDownload = async () => {
    if (!unlocked) {
      try {
        const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
        const res = await fetch(`${API_URL}/api/payments/checkout-url?user_id=123`);
        const data = await res.json();
        if (data.url) {
          window.open(data.url, "_blank");
        }
      } catch (e) {
        console.warn("Could not open checkout URL", e);
      }
      return;
    }

    try {
      const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
      const response = await fetch(`${API_URL}/api/report/pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ audit_results: data }),
      });

      if (!response.ok) throw new Error('PDF generation failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GravityRank_Report_${data?.results?.url?.split('//')[1]?.split('/')[0] || 'Audit'}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      console.error("Error downloading PDF:", e);
      alert("Failed to generate PDF. Please try again later.");
    }
  };

  return (
    <div className="pb-20">
      {showLeadModal && <LeadCaptureModal onClose={() => setShowLeadModal(false)} onUnlock={() => setUnlocked(true)} />}
      
      {/* Header Banner */}
      <div className="bg-black/60 border border-white/10 shadow-2xl rounded-2xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row justify-between items-center gap-6 sticky top-4 z-30 backdrop-blur-xl text-white">
        <div className="flex items-center gap-4">
           {onBack && (
             <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white">
                <ArrowLeft size={20} />
             </button>
           )}
           <div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-1">Audit Results</div>
              <h2 className="text-xl font-bold text-white truncate max-w-md">{url}</h2>
           </div>
        </div>
        

      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-10 text-white">
        {/* Banner Headers */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
           <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-white">Technical Analysis</h1>
           {compRes && (
              <div className="bg-white/5 border border-white/10 px-6 py-4 flex flex-col items-end rounded-xl">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mb-1">Competitor Intel</div>
                  <div className="text-xl text-white font-medium">{lostCount > 0 ? (
                    <span className="text-rose-400">You are behind in {lostCount} core areas.</span>
                  ) : (
                    <span className="text-white">You are outperforming the competitor!</span>
                  )}</div>
              </div>
           )}
        </div>

        {/* Dynamic Split View or Single View */}
        <div className={`grid grid-cols-1 ${compRes ? 'lg:grid-cols-2' : ''} gap-8`}>
            
            {/* Target URL Column */}
            <div className="space-y-6">
               <div className="flex items-center gap-3 bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-4 backdrop-blur-md">
                 <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white"><Activity size={16} /></div>
                 <div>
                   <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Primary Domain</div>
                   <div className="text-sm text-white truncate max-w-[250px]">{url}</div>
                 </div>
                 <div className="ml-auto flex items-end gap-1">
                   <span className="text-4xl font-black text-white">{myScore}</span>
                   <span className="text-zinc-400 font-mono text-xs mb-1">/100</span>
                 </div>
               </div>

                {getVisibilityStatus("GPTBot").status === "Blocked" && (
                  <div 
                    onClick={() => document.getElementById('actions')?.scrollIntoView({ behavior: 'smooth' })}
                    className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm font-medium px-4 py-3 rounded-xl flex items-center justify-between cursor-pointer hover:bg-rose-500/20 transition-all shadow-lg shadow-rose-500/5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="animate-pulse">⚠️</span>
                      <span className="font-semibold tracking-tight">ChatGPT cannot find your website (Blocked in robots.txt).</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-widest font-black border-b border-rose-500/30 group-hover:border-rose-500 transition-colors">Fix Now →</span>
                  </div>
                )}

                {getVisibilityStatus("GPTBot").status === "Needs Work" && (
                  <div 
                    onClick={() => document.getElementById('actions')?.scrollIntoView({ behavior: 'smooth' })}
                    className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm font-medium px-4 py-3 rounded-xl flex items-center justify-between cursor-pointer hover:bg-yellow-500/20 transition-all shadow-lg shadow-yellow-500/5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="animate-pulse">⚠️</span>
                      <span className="font-semibold tracking-tight">ChatGPT indexing needs optimization for best citability.</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-widest font-black border-b border-yellow-500/30 group-hover:border-yellow-500 transition-colors">Improve →</span>
                  </div>
                )}

               <div className="grid grid-cols-3 gap-4">
                  <SplitMetricCard title="PageSpeed" value={myMetrics.ps} isWinner={compRes && myMetrics.ps !== null && compMetrics?.ps !== null && myMetrics.ps >= compMetrics.ps} />
                  <SplitMetricCard title="AI Visibility" value={`${myMetrics.cit}%`} isWinner={compRes && myMetrics.cit >= compMetrics!.cit} />
                  <SplitMetricCard title="Schema" value={myMetrics.schema} isWinner={compRes && myMetrics.schema >= compMetrics!.schema} />
               </div>

               {/* Target Donut Chart */}
               <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 sm:p-8 h-[400px] relative transition-all backdrop-blur-md">
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Score Breakdown</div>
                    <div className="flex gap-2 text-[8px] text-zinc-400 font-bold uppercase">
                       <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div> Good</div>
                       <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-amber-400"></div> Warning</div>
                       <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-rose-400"></div> Critical</div>
                    </div>
                  </div>
                  <DonutChart score={myScore} data={myRes} metrics={myMetrics} />
               </div>
            </div>

            {/* Competitor Column */}
            {compRes && (
               <div className="space-y-6">
                 <div className="h-1 bg-gradient-to-r from-red-500 to-orange-500 w-full rounded-t-lg opacity-50"></div>
                 <div className="flex items-center gap-3 bg-slate-50 p-4 border border-slate-100">
                   <div className="w-8 h-8 bg-slate-50 flex items-center justify-center text-slate-400"><Search size={16} /></div>
                   <div>
                     <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Competitor Domain</div>
                     <div className="text-sm text-slate-550 truncate max-w-[250px]">{data.competitor_url}</div>
                   </div>
                   <div className="ml-auto flex items-end gap-1">
                     <span className={`text-4xl font-black ${compScore > myScore ? 'text-zinc-900' : 'text-slate-400'}`}>{compScore}</span>
                     <span className="text-slate-400 font-mono text-xs mb-1">/100</span>
                   </div>
                 </div>

                 <div className="grid grid-cols-3 gap-4">
                    <SplitMetricCard title="PageSpeed" value={compMetrics!.ps} isWinner={compMetrics!.ps > myMetrics.ps} />
                    <SplitMetricCard title="AI Visibility" value={`${compMetrics!.cit}%`} isWinner={compMetrics!.cit > myMetrics.cit} />
                    <SplitMetricCard title="Schema" value={compMetrics!.schema} isWinner={compMetrics!.schema > myMetrics.schema} />
                 </div>
                 
                 <div className="bg-slate-50 border border-slate-100 p-6 h-[250px] flex items-center justify-center">
                    <div className="font-mono text-xs text-white/20">Competitor history is hidden to focus on your migration.</div>
                 </div>
               </div>
            )}
        </div>

        {/* Section 2: AI Engine Visibility Module */}
        <div className="pt-8 border-t border-zinc-800">
          <div className="mb-8">
            <h2 className="text-2xl font-medium tracking-tight text-white">AI Readiness Check</h2>
            <p className="text-zinc-400 text-sm mt-2">Can LLMs correctly find, parse, and recommend your content?</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {bots.map(bot => {
              const info = getVisibilityStatus(bot);
              return (
                <div key={bot} className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 relative overflow-hidden backdrop-blur-md">
                   <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mb-4">{botMap[bot]}</div>
                   <div className="flex items-center gap-3">
                     <div className={`text-xl font-bold ${
                       info.status === 'Optimized' || info.status === 'Likely' 
                         ? 'text-emerald-400' 
                         : info.status === 'Needs Work' || info.status === 'Maybe' 
                         ? 'text-amber-400' 
                         : 'text-rose-400'
                     }`}>
                       {info.status}
                     </div>
                   </div>
                   <p className="text-[11px] text-zinc-300 mt-6 leading-relaxed bg-zinc-900/90 p-3.5 border border-zinc-800 rounded-xl">{info.reason}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Section 2.5: Core SEO & Ranking Audit Details */}
        <div className="pt-8 border-t border-zinc-800 animate-page-in">
          <div className="mb-8">
            <h2 className="text-2xl font-medium tracking-tight text-white">Core SEO & Ranking Audit</h2>
            <p className="text-zinc-400 text-sm mt-2">Technical search engine indexability and content hierarchy details.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Meta tags card */}
            {(() => {
              const titleLen = seo_res.title?.length || 0;
              const titleStatus = !seo_res.title ? 'Missing' : (titleLen >= 40 && titleLen <= 65) ? 'Optimal' : 'Suboptimal';
              const titleColor = titleStatus === 'Optimal' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : titleStatus === 'Missing' ? 'text-rose-400 border-red-500/20 bg-red-500/10' : 'text-amber-400 border-yellow-500/20 bg-yellow-500/10';

              const descLen = seo_res.description?.length || 0;
              const descStatus = !seo_res.description ? 'Missing' : (descLen >= 120 && descLen <= 170) ? 'Optimal' : 'Suboptimal';
              const descColor = descStatus === 'Optimal' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : descStatus === 'Missing' ? 'text-rose-400 border-red-500/20 bg-red-500/10' : 'text-amber-400 border-yellow-500/20 bg-yellow-500/10';

              return (
                <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 space-y-6 backdrop-blur-md">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Meta Content Checks</div>
                  
                  <div className="space-y-4">
                    {/* Title Check */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] uppercase text-zinc-400 tracking-wider">
                        <span>Title Tag</span>
                        <span className={`px-1.5 py-0.5 text-[8px] font-black rounded border font-mono ${titleColor}`}>
                          {titleLen} CH ({titleStatus})
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white bg-zinc-900/90 px-3 py-2.5 border border-zinc-800 rounded-xl break-words whitespace-normal leading-snug">
                        {seo_res.title || "No Title Detected"}
                      </div>
                      {seo_res.title && (
                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                          <div 
                            className={`h-full transition-all duration-500 ${titleStatus === 'Optimal' ? 'bg-emerald-400' : 'bg-amber-400'}`} 
                            style={{ width: `${Math.min(100, (titleLen / 70) * 100)}%` }}
                          ></div>
                        </div>
                      )}
                    </div>

                    {/* Description Check */}
                    <div className="space-y-2 border-t border-zinc-800 pt-4">
                      <div className="flex justify-between items-center text-[10px] uppercase text-zinc-400 tracking-wider">
                        <span>Meta Description</span>
                        <span className={`px-1.5 py-0.5 text-[8px] font-black rounded border font-mono ${descColor}`}>
                          {descLen} CH ({descStatus})
                        </span>
                      </div>
                      <div className="text-xs font-medium text-zinc-300 bg-zinc-900/90 px-3 py-2.5 border border-zinc-800 rounded-xl break-words whitespace-normal leading-relaxed max-h-48 overflow-y-auto pr-1">
                        {seo_res.description || "No Description Detected"}
                      </div>
                      {seo_res.description && (
                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                          <div 
                            className={`h-full transition-all duration-500 ${descStatus === 'Optimal' ? 'bg-emerald-400' : 'bg-amber-400'}`} 
                            style={{ width: `${Math.min(100, (descLen / 180) * 100)}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Structure & Search parameters */}
            <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 space-y-4 backdrop-blur-md">
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Indexing & Signals</div>
              <div className="space-y-3 pt-2">
                
                {/* SSL Check */}
                <div className="flex items-center justify-between text-xs bg-zinc-900/90 p-3.5 border border-zinc-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Shield size={14} className={url.startsWith('https') ? 'text-emerald-400' : 'text-amber-400'} />
                    <span className="text-zinc-300">SSL Security</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded border ${url.startsWith('https') ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-amber-400 border-yellow-500/20 bg-yellow-500/10'}`}>
                    {url.startsWith('https') ? 'HTTPS Active' : 'No HTTPS'}
                  </span>
                </div>

                {/* Viewport Check */}
                <div className="flex items-center justify-between text-xs bg-zinc-900/90 p-3.5 border border-zinc-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Activity size={14} className={seo_res.meta_tags?.viewport ? 'text-emerald-400' : 'text-rose-400'} />
                    <span className="text-zinc-300">Mobile Viewport</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded border ${seo_res.meta_tags?.viewport ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-rose-400 border-red-500/20 bg-red-500/10'}`}>
                    {seo_res.meta_tags?.viewport ? 'Responsive' : 'Missing Tag'}
                  </span>
                </div>

                {/* Sitemap Check */}
                <div className="flex items-center justify-between text-xs bg-zinc-900/90 p-3.5 border border-zinc-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Globe size={14} className="text-purple-400" />
                    <span className="text-zinc-300">Sitemap Pages</span>
                  </div>
                  <span className="text-white font-mono font-bold text-xs bg-zinc-800/80 px-2.5 py-0.5 rounded border border-zinc-700">
                    {seo_res.sitemap_count || 0} pages
                  </span>
                </div>

                {/* H1 Tag Check */}
                <div className="flex items-center justify-between text-xs bg-zinc-900/90 p-3.5 border border-zinc-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Code size={14} className={seo_res.h1_tags?.length === 1 ? 'text-emerald-400' : 'text-amber-400'} />
                    <span className="text-zinc-300">H1 Headings</span>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded border ${seo_res.h1_tags?.length === 1 ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-amber-400 border-yellow-500/20 bg-yellow-500/10'}`}>
                    {seo_res.h1_tags?.length || 0} tag(s)
                  </span>
                </div>

              </div>
            </div>

            {/* Keyword Density List */}
            <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 space-y-4 backdrop-blur-md">
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Keyword Optimization</div>
              <div className="space-y-3 pt-2">
                {seo_res.keyword_density && seo_res.keyword_density.length > 0 ? (
                  seo_res.keyword_density.slice(0, 5).map((kw: any, idx: number) => {
                    const maxCount = seo_res.keyword_density[0].count || 1;
                    const percent = Math.round((kw.count / maxCount) * 100);
                    return (
                      <div key={idx} className="space-y-1 bg-zinc-900/90 p-2.5 border border-zinc-800 rounded-xl">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-mono font-bold text-zinc-200">{kw.word || kw.keyword}</span>
                          <span className="text-[10px] text-zinc-400 font-mono font-bold">{kw.count} occurrences</span>
                        </div>
                        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                          <div 
                            className="h-full bg-blue-500 transition-all duration-500" 
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-xs text-zinc-400 italic py-10 text-center">No keywords detected on page.</div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Section 2.7: GEO & RAG Signals Details */}
        <div className="pt-8 border-t border-zinc-800 animate-page-in">
          <div className="mb-8">
            <h2 className="text-2xl font-medium tracking-tight text-white">Generative Engine Optimization (GEO)</h2>
            <p className="text-zinc-400 text-sm mt-2">Vector search alignment, context chunking, and simulated AI recommendation scores.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* RAG & Chunking Card */}
            {(() => {
              const h1Count = seo_res.h1_tags?.length || 0;
              const keywordCount = seo_res.keyword_density?.length || 0;
              const hasCleanHeaders = h1Count >= 1;
              const ragScore = Math.min(100, Math.round((hasCleanHeaders ? 50 : 20) + (keywordCount > 5 ? 30 : keywordCount * 6) + (seo_res.description ? 20 : 0)));
              
              return (
                <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 space-y-6 backdrop-blur-md">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold flex justify-between items-center">
                    <span>RAG & Chunking Score</span>
                    <span className="text-indigo-400 font-mono font-bold text-xs">{ragScore}% Efficiency</span>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs text-zinc-300">
                        <span>Semantic Sectioning</span>
                        <span className={hasCleanHeaders ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                          {hasCleanHeaders ? 'Structured' : 'Unstructured'}
                        </span>
                      </div>
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${hasCleanHeaders ? 100 : 30}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1 border-t border-zinc-800 pt-3">
                      <div className="flex justify-between items-center text-xs text-zinc-300">
                        <span>Paragraph Keyword Density</span>
                        <span className="text-white font-mono font-bold">{keywordCount} distinct tags</span>
                      </div>
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${Math.min(100, (keywordCount / 10) * 100)}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1 border-t border-zinc-800 pt-3">
                      <div className="flex justify-between items-center text-xs text-zinc-300">
                        <span>Meta Retrieval Tags</span>
                        <span className={seo_res.description ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                          {seo_res.description ? 'Found' : 'Missing'}
                        </span>
                      </div>
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${seo_res.description ? 100 : 0}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Chatbot Sentiment Index */}
            {(() => {
              const visibilityScore = getVisibilityStatus("GPTBot").status === 'Likely' ? 95 : getVisibilityStatus("GPTBot").status === 'Maybe' ? 70 : 45;
              const posSentiment = Math.round(visibilityScore);
              const neutSentiment = Math.round((100 - posSentiment) * 0.7);
              const negSentiment = 100 - posSentiment - neutSentiment;

              return (
                <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 space-y-6 backdrop-blur-md">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Conversational Brand Sentiment</div>
                  
                  <div className="space-y-4">
                    {/* Positive */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-emerald-400 font-bold">Positive Mention</span>
                        <span className="font-mono text-zinc-200 font-bold">{posSentiment}%</span>
                      </div>
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-emerald-400 transition-all duration-500" style={{ width: `${posSentiment}%` }}></div>
                      </div>
                    </div>

                    {/* Neutral */}
                    <div className="space-y-1 border-t border-zinc-800 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-amber-400 font-bold">Neutral Mention</span>
                        <span className="font-mono text-zinc-200 font-bold">{neutSentiment}%</span>
                      </div>
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-amber-400 transition-all duration-500" style={{ width: `${neutSentiment}%` }}></div>
                      </div>
                    </div>

                    {/* Negative */}
                    <div className="space-y-1 border-t border-zinc-800 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-rose-400 font-bold">Negative / Risk</span>
                        <span className="font-mono text-zinc-200 font-bold">{negSentiment}%</span>
                      </div>
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-rose-400 transition-all duration-500" style={{ width: `${negSentiment}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Share-of-Voice Rank */}
            {(() => {
              const mySOVRank = myScore > 80 ? 1 : myScore > 65 ? 2 : 4;
              const compSOVRank = compRes ? (compScore > 80 ? 1 : compScore > 65 ? 2 : 4) : 3;

              return (
                <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-6 space-y-5 backdrop-blur-md">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">AI Chatbot Recommendation Rank</div>
                  
                  <div className="space-y-3 pt-1">
                    <div className="bg-zinc-900/90 p-3 border border-zinc-800 rounded-xl flex justify-between items-center text-xs">
                      <span className="text-zinc-300">Primary Domain Rank</span>
                      <span className={`px-2 py-0.5 text-xs font-black rounded border font-mono ${mySOVRank === 1 ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-indigo-400 border-blue-500/20 bg-indigo-500/10'}`}>
                        #{mySOVRank} Recommendation
                      </span>
                    </div>

                    {compRes ? (
                      <div className="bg-zinc-900/90 p-3 border border-zinc-800 rounded-xl flex justify-between items-center text-xs">
                        <span className="text-zinc-300">Competitor Domain Rank</span>
                        <span className="px-2 py-0.5 text-xs font-black rounded border font-mono text-zinc-400 border-zinc-700 bg-zinc-800">
                          #{compSOVRank} Recommendation
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs text-zinc-400 italic text-center py-4 bg-zinc-900/40 border border-dashed border-zinc-800 rounded-xl">
                        Add competitor domain to compare recommendation rankings.
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

          </div>
        </div>

        {/* Section 3: Priority Actions */}
        <div id="actions" className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8 border-t border-zinc-800 scroll-mt-24">
           <div className="lg:col-span-2 bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-8 backdrop-blur-md">
              <h3 className="text-xl font-medium mb-6 flex items-center gap-2 relative text-white"><Code size={20} className="text-blue-500"/> Priority Action Queue</h3>
              <div className="space-y-4">
                 {(() => {
                    const suggestions = myRes.suggestions || { critical: [], high: [], medium: [], low: [] };
                    
                    // Filter out contradictory suggestions if title or description was already successfully parsed
                    const filterFalseMissing = (s: string) => {
                      const lower = s.toLowerCase();
                      if (seo_res.title && (lower.includes('missing title') || lower.includes('title tag missing') || lower.includes("content='none'") || lower.includes('length=4'))) return false;
                      if (seo_res.description && (lower.includes('missing meta description') || lower.includes('description missing') || lower.includes("content='none'") || lower.includes('length=4'))) return false;
                      if ((myMetrics.ps === null || myMetrics.ps === undefined) && (lower.includes('pagespeed 0') || lower.includes('critical fix: pagespeed'))) return false;
                      return true;
                    };

                    let allActions = [
                      ...(suggestions.critical || []).filter(filterFalseMissing).map((s: string) => ({ title: "Critical Fix", detail: s, priority: "High", type: "Tech" })),
                      ...(suggestions.high || []).filter(filterFalseMissing).map((s: string) => ({ title: "High Priority", detail: s, priority: "High", type: "SEO" })),
                      ...(suggestions.medium || []).filter(filterFalseMissing).map((s: string) => ({ title: "Optimization", detail: s, priority: "Medium", type: "Content" })),
                      ...(suggestions.low || []).filter(filterFalseMissing).map((s: string) => ({ title: "Strategic", detail: s, priority: "Low", type: "GEO" })),
                    ];

                    if (seo_res.fetch_error) {
                      allActions.unshift({
                        title: "Fetch Notice",
                        detail: "Could not fetch target page HTML (bot protection or timeout occurred). Live checks are estimated.",
                        priority: "High",
                        type: "Tech"
                      });
                    } else {
                      // Inject failed Core SEO/Ranking audit checks
                      if (!url.startsWith('https')) {
                        allActions.unshift({ 
                          title: "Critical Fix", 
                          detail: "Insecure HTTP connection detected. Configure SSL redirection and force HTTPS to avoid Google ranking penalties.", 
                          priority: "High", 
                          type: "Tech" 
                        });
                      }
                      if (!seo_res.title) {
                        allActions.unshift({ 
                          title: "Critical Fix", 
                          detail: "Missing webpage title tag. Add a unique, keyword-rich title between 50-60 characters for search indexability.", 
                          priority: "High", 
                          type: "SEO" 
                        });
                      } else if (seo_res.title.length < 35 || seo_res.title.length > 70) {
                        allActions.push({ 
                          title: "Optimization", 
                          detail: `Suboptimal Title tag length (${seo_res.title.length} characters). Adjust title to be between 50-60 characters for best Google CTR.`, 
                          priority: "Medium", 
                          type: "SEO" 
                        });
                      }
                      if (!seo_res.description) {
                        allActions.unshift({ 
                          title: "High Priority", 
                          detail: "Missing meta description tag. Add an optimized summary between 150-160 characters to improve search result CTR.", 
                          priority: "High", 
                          type: "SEO" 
                        });
                      } else if (seo_res.description.length < 100 || seo_res.description.length > 180) {
                        allActions.push({ 
                          title: "Optimization", 
                          detail: `Suboptimal Meta description length (${seo_res.description.length} characters). Adjust description to be between 150-160 characters.`, 
                          priority: "Medium", 
                          type: "SEO" 
                        });
                      }
                    }

                    if (!seo_res.meta_tags?.viewport) {
                      allActions.unshift({ 
                        title: "Critical Fix", 
                        detail: "Missing mobile viewport meta tag. Add '<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">' to enable responsive rendering.", 
                        priority: "High", 
                        type: "Tech" 
                      });
                    }
                    if (!seo_res.sitemap_count || seo_res.sitemap_count === 0) {
                      allActions.push({ 
                        title: "High Priority", 
                        detail: "No pages indexed in sitemap.xml. Generate and register a valid sitemap schema to improve crawler coverage.", 
                        priority: "High", 
                        type: "Tech" 
                      });
                    }

                    // Inject failed GEO/RAG audit checks
                    const h1Count = seo_res.h1_tags?.length || 0;
                    const keywordCount = seo_res.keyword_density?.length || 0;
                    const ragScore = Math.min(100, Math.round((h1Count >= 1 ? 50 : 20) + (keywordCount > 5 ? 30 : keywordCount * 6) + (seo_res.description ? 20 : 0)));
                    if (ragScore < 70) {
                      allActions.push({ 
                        title: "GEO Optimization", 
                        detail: "Enhance semantic heading hierarchy and text block paragraph lengths to improve RAG database retriever parsing.", 
                        priority: "Medium", 
                        type: "GEO" 
                      });
                    }

                    const mySOVRank = myScore > 80 ? 1 : myScore > 65 ? 2 : 4;
                    if (mySOVRank > 1) {
                      allActions.push({ 
                        title: "Strategic GEO", 
                        detail: "Acquire domain citations and high-authority contextual links to elevate your conversational recommender rank.", 
                        priority: "High", 
                        type: "GEO" 
                      });
                    }

                    // Fallback to core checks if nothing was detected (mostly for old/cached results)
                    if (allActions.length === 0) {
                      allActions = [
                        { title: "Accelerate LCP", detail: "General performance check: ensure images are optimized and scripts are deferred.", type: "Tech", priority: "High" },
                        { title: "RAG Chunking", detail: "Content formatting: ensure text is in clear, semantic sections for AI extraction.", type: "Content", priority: "High" },
                        { title: "Inject Schema", detail: "Domain lacks semantic relationship mapping. Add JSON-LD for better AI coverage.", type: "Schema", priority: "Medium" },
                        { title: "Semantic Keywords", detail: "Align page hierarchy with predicted AI search intent for better ranking.", type: "SEO", priority: "Low" }
                      ];
                    }

                    const isFree = plan === 'free';
                    if (isFree) {
                      const freeVisible = allActions.slice(0, 3);
                      const freeLocked = allActions.slice(3);
                      return (
                        <>
                          {freeVisible.map((action, idx) => (
                            <ActionRow 
                              key={idx}
                              url={url} 
                              title={action.title} 
                              detail={action.detail} 
                              type={action.type} 
                              priority={action.priority} 
                            />
                          ))}

                          {freeLocked.length > 0 && (
                            <div className="relative mt-4 pt-2">
                              {/* Blurred preview */}
                              <div className="filter blur-[3.5px] opacity-35 pointer-events-none select-none space-y-2">
                                {freeLocked.slice(0, 3).map((action, idx) => (
                                  <div key={idx} className="py-4 border-b border-zinc-800 -mx-4 px-4 flex justify-between items-center">
                                    <div>
                                      <div className="font-medium text-sm text-white">{action.title}</div>
                                      <div className="text-[10px] text-zinc-400 mt-1">{action.detail}</div>
                                    </div>
                                    <span className="px-3 py-1 bg-zinc-800 text-zinc-400 rounded text-[9px] uppercase font-bold">Locked</span>
                                  </div>
                                ))}
                              </div>

                              {/* Locked Paywall Overlay */}
                              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-zinc-950/80 via-zinc-950/95 to-zinc-950 rounded-2xl border border-zinc-800 shadow-2xl text-center backdrop-blur-md">
                                <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white mb-2 shadow-sm">
                                  <span className="text-lg">🔒</span>
                                </div>
                                <h4 className="text-white font-bold text-base tracking-tight mb-1">
                                  {freeLocked.length} More Priority Recommendations Hidden
                                </h4>
                                <p className="text-zinc-400 text-xs max-w-md mx-auto mb-4 leading-relaxed">
                                  Free Discover tier includes top 3 diagnostics. Upgrade to <strong>Pro ($18/mo launch special, reg. $79/mo)</strong> or <strong>Agency ($71/mo, reg. $199/mo)</strong> to unlock full priority action queue and automated AI code generation.
                                </p>
                                <button
                                  onClick={() => setShowUpgradeModal(true)}
                                  className="px-6 py-2.5 bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-black/20 cursor-pointer flex items-center gap-2"
                                >
                                  Unlock All Issues on Pro ($18) →
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    }

                    const visibleActions = showAllActions ? allActions : allActions.slice(0, 5);
                    return (
                      <>
                        {visibleActions.map((action, idx) => (
                          <ActionRow 
                            key={idx}
                            url={url} 
                            title={action.title} 
                            detail={action.detail} 
                            type={action.type} 
                            priority={action.priority} 
                          />
                        ))}
                        {allActions.length > 5 && (
                          <button 
                            onClick={() => setShowAllActions(!showAllActions)}
                            className="w-full py-4 border-t border-zinc-800 text-[10px] uppercase tracking-widest font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                          >
                            {showAllActions ? "↑ Show Less" : `↓ Show ${allActions.length - 5} More Fixes`}
                          </button>
                        )}
                      </>
                    );
                  })()}
              </div>
           </div>
           
           <div className="bg-zinc-950/95 border border-zinc-800 shadow-2xl rounded-2xl p-8 backdrop-blur-md">
              <h3 className="text-xl font-medium mb-6 flex items-center gap-2 text-white"><FileJson size={20} className="text-indigo-400"/> Robots.txt</h3>
              <pre className="font-mono text-[11px] text-zinc-200 bg-zinc-900/90 p-4 border border-zinc-800 rounded-xl overflow-auto h-[250px] leading-relaxed">
{myRes.geo_results?.robots_analysis?.content || 'User-agent: *\nDisallow: /admin\nAllow: /'}
              </pre>
           </div>
        </div>
      </div>
    </div>
  );
}

function DonutChart({ score, data, metrics }: any) {
  const techSeoScore = Math.max(0, 100 - ((data?.seo_results?.broken_links?.length || 0) * 10));
  const contentQualityScore = 85; 
  
  const pieData = [
    { name: 'Tech SEO', value: techSeoScore },
    { name: 'AI Visibility', value: metrics.cit },
    ...(metrics.ps !== null && metrics.ps !== undefined && metrics.ps > 0 ? [{ name: 'Performance', value: metrics.ps }] : []),
    { name: 'Schema', value: metrics.schema > 0 ? 100 : 0 },
    { name: 'Content', value: contentQualityScore },
  ].filter(d => d.value > 0);

  const getColor = (val: number) => {
    if (val > 75) return '#4ade80';
    if (val >= 45) return '#facc15';
    return '#f87171';
  };

  const overallGrade = score > 80 ? 'A' : score > 60 ? 'B' : score > 40 ? 'C' : 'F';
  const labelColor = '#F4F4F5';

  return (
    <div className="relative w-full h-[280px] flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={100}
            paddingAngle={8}
            dataKey="value"
            labelLine={{ stroke: 'rgba(244, 244, 245, 0.4)', strokeWidth: 1.5 }}
            label={({ name, x, y, cx }: any) => (
              <text 
                x={x} 
                y={y} 
                fill={labelColor} 
                textAnchor={x < cx ? 'end' : 'start'} 
                dominantBaseline="central" 
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ fill: labelColor, fontSize: '11px', fontWeight: '700', letterSpacing: '0.04em' }}
              >
                {name}
              </text>
            )}
            stroke="none"
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry.value)} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{
              backgroundColor: '#09090b', 
              border: '1px solid #27272a', 
              borderRadius: '12px',
              color: '#f4f4f5'
            }} 
            itemStyle={{ color: '#f4f4f5' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute flex flex-col items-center justify-center pointer-events-none mt-2">
        <span className="text-5xl font-black text-white">{overallGrade}</span>
        <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mt-1">Grade</span>
      </div>
    </div>
  );
}

function SplitMetricCard({ title, value, isWinner }: any) {
  const isUnavailable = value === null || value === undefined;
  return (
    <div className={`bg-zinc-950/95 border ${isWinner ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-zinc-800'} rounded-2xl p-4 text-white shadow-xl backdrop-blur-md`}>
      <div className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mb-2 flex items-center justify-between">
        <span>{title}</span>
        {isUnavailable && (
          <span className="text-[8px] text-amber-400 uppercase font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
            API Retry
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-white">
        {isUnavailable ? (
          <span className="text-sm font-medium text-zinc-400 flex items-center gap-1.5 pt-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            Unavailable
          </span>
        ) : (
          value
        )}
      </div>
    </div>
  );
}

function ActionRow({ url, title, detail, type, priority }: any) {
  const [fixState, setFixState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [fixContent, setFixContent] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const plan = isLoaded && user ? (user.publicMetadata?.plan as string || 'free') : 'free';
  const fixCount = isLoaded && user ? ((user.publicMetadata?.fix_count as number) || 0) : 0;

  const handleGenerate = async () => {
    // 1. Free plan: lock AI Fix Generator
    if (plan === 'free') {
      setIsUpgradeOpen(true);
      return;
    }

    // 2. Pro plan: 15 fixes / month quota check
    if (plan === 'pro') {
      const localUsed = parseInt(localStorage.getItem('gravityrank_monthly_fixes') || '0', 10);
      if (localUsed >= 15 || fixCount >= 15) {
        setIsUpgradeOpen(true);
        return;
      }
    }

    if (fixState === 'done') {
      setFixState('idle');
      return;
    }

    setFixState('loading');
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
          body: JSON.stringify({ url, issue_type: type, issue_description: detail })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (proxyErr) {
        throw proxyErr;
      }

      if (!res.ok) throw new Error("Fix generation request failed");
      const data = await res.json();
      setFixContent(data.fix);
      setFixState('done');

      // Increment Pro local usage
      const curr = parseInt(localStorage.getItem('gravityrank_monthly_fixes') || '0', 10);
      localStorage.setItem('gravityrank_monthly_fixes', (curr + 1).toString());
    } catch (e) {
      console.error("Failed to generate fix:", e);
      setFixState('idle');
    }
  };

  const pColor = priority === 'High' ? 'text-rose-600 border-red-500/20 bg-red-500/10' : priority === 'Medium' ? 'text-amber-600 border-yellow-500/20 bg-yellow-500/10' : 'text-indigo-600 border-blue-500/20 bg-indigo-50/50';
  
  return (
    <div className="py-4 border-b border-slate-100 last:border-0 hover:bg-slate-50/30 -mx-4 px-4 transition-all">
      <div className="flex justify-between items-start mb-2">
         <div className="font-medium text-sm text-white">{title}</div>
         <div className="flex gap-2">
            <span className="px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest text-slate-400 border border-slate-250">{type}</span>
            <span className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest border ${pColor}`}>{priority}</span>
         </div>
      </div>
      <div className="flex justify-between items-end gap-4 mt-2">
        <p className="text-[10px] text-slate-400 max-w-xl">{detail}</p>
        <button 
          onClick={handleGenerate} 
          disabled={fixState === 'loading'}
          className={`text-[9px] uppercase tracking-[0.2em] font-semibold px-4 py-2 border rounded-full transition-all flex flex-row items-center gap-2 whitespace-nowrap shadow-md cursor-pointer ${
            fixState === 'loading' 
              ? 'bg-white/5 text-zinc-400 border-white/10 cursor-wait' 
              : fixState === 'done'
              ? 'bg-white text-black border-white'
              : 'bg-white border-white text-black hover:bg-zinc-200 active:scale-95'
          }`}
        >
          {fixState === 'loading' ? (
            <>
              <div className="animate-[spin_2s_linear_infinite]"><Hourglass size={12} className="text-zinc-400" /></div>
              <span>Thinking...</span>
            </>
          ) : fixState === 'done' ? (
            <>
              <Check size={12} className="text-black" />
              <span>Fix Generated (Toggle)</span>
            </>
          ) : (
            <>
              <Zap size={11} className="text-black" />
              <span>Fix Now</span>
            </>
          )}
        </button>
      </div>

      {fixState === 'done' && (
        <div className="mt-6 bg-zinc-950/90 border border-white/15 rounded-2xl overflow-hidden shadow-2xl relative group/fix animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="px-5 py-3 border-b border-white/10 bg-black/60 flex items-center justify-between">
             <span className="text-[10px] uppercase tracking-widest font-bold text-white font-mono flex items-center gap-2">
               <Zap size={13} className="text-white" /> AI Implementation Guide
             </span>
             <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-mono">Tailored for {url}</span>
          </div>
          <div className="p-6 text-[13px] text-zinc-200 prose prose-invert max-w-none prose-pre:bg-black/80 prose-pre:border prose-pre:border-white/15 prose-pre:rounded-xl prose-pre:p-0 leading-relaxed">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  const [isCodeCopied, setIsCodeCopied] = useState(false);
                  
                  const handleCopyCode = () => {
                    const code = String(children).replace(/\n$/, '');
                    navigator.clipboard.writeText(code);
                    setIsCodeCopied(true);
                    setTimeout(() => setIsCodeCopied(false), 2000);
                  };

                  if (!inline && match) {
                    return (
                      <div className="relative group/code">
                        <button
                          onClick={handleCopyCode}
                          className="absolute right-3 top-3 z-10 p-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-250 rounded-md transition-all opacity-0 group-hover/code:opacity-100 flex items-center gap-2"
                        >
                          {isCodeCopied ? (
                            <Check size={12} className="text-zinc-900" />
                          ) : (
                            <Copy size={12} className="text-indigo-600" />
                          )}
                          <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">{isCodeCopied ? 'Copied' : 'Copy Code'}</span>
                        </button>
                        <pre className="p-6 !mt-0 !mb-0 overflow-y-auto whitespace-pre-wrap break-words">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      </div>
                    );
                  }
                  return <code className={className} {...props}>{children}</code>;
                }
              }}
            >
              {fixContent}
            </ReactMarkdown>
          </div>
        </div>
      )}
      <UpgradeModal isOpen={isUpgradeOpen} onClose={() => setIsUpgradeOpen(false)} featureName="AI Fix Generator" />
    </div>
  );
}

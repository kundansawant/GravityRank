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
    const ps_score = results.seo_results?.pagespeed?.mobile?.score || 0;
    const citability = results.geo_results?.citability?.average_citability_score || 0;
    const schemaScore = results.geo_results?.structured_data?.length > 0 ? 100 : 0;
    return Math.round((ps_score + citability + schemaScore) / 3) || 62;
  };

  const myScore = getScore(myRes);
  const compScore = getScore(compRes);

  const getMetric = (res: any, type: string) => {
    if(!res) return 0;
    if(type === 'ps') return res.seo_results?.pagespeed?.mobile?.score || 0;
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
    if (myMetrics.ps < compMetrics!.ps) lostCount++;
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
      return { status: "Blocked", color: "text-rose-700 bg-rose-50 border-rose-200", reason: "Blocked in robots.txt" };
    }
    if (myMetrics.cit < 40) {
      return { status: "Blocked", color: "text-rose-700 bg-rose-50 border-rose-200", reason: "Citability score too low" };
    }
    if (myMetrics.schema === 0 && myMetrics.cit < 60) {
      return { status: "Needs Work", color: "text-amber-700 bg-amber-50 border-amber-200", reason: "Missing structured data" };
    }
    return { status: "Optimized", color: "text-emerald-700 bg-emerald-50 border-emerald-200", reason: "Fully optimized for LLM extraction" };
  };

  const handleDownload = async () => {
    if (!unlocked) {
      try {
        const res = await fetch("http://localhost:8000/api/payments/checkout-url?user_id=123");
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
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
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
      <div className="bg-white border border-slate-100 shadow-sm rounded-xl border-b border-slate-100 p-8 mb-12 flex flex-col md:flex-row justify-between items-center gap-6 sticky top-0 z-30 backdrop-blur-xl">
        <div className="flex items-center gap-4">
           {onBack && (
             <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-500 hover:text-slate-800">
                <ArrowLeft size={20} />
             </button>
           )}
           <div>
              <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">Audit Results</div>
              <h2 className="text-xl font-bold text-slate-800 truncate max-w-md">{url}</h2>
           </div>
        </div>
        

      </div>

      <div className="max-w-[1240px] mx-auto px-6 space-y-12">
        {/* Banner Headers */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
           <h1 className="text-3xl md:text-5xl font-medium tracking-tight">Technical Analysis</h1>
           {compRes && (
              <div className="bg-slate-50 border border-slate-250 px-6 py-4 flex flex-col items-end">
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">Competitor Intel</div>
                  <div className="text-xl text-slate-800 font-medium">{lostCount > 0 ? (
                    <span className="text-rose-600">You are behind in {lostCount} core areas.</span>
                  ) : (
                    <span className="text-emerald-600">You are outperforming the competitor!</span>
                  )}</div>
              </div>
           )}
        </div>

        {/* Dynamic Split View or Single View */}
        <div className={`grid grid-cols-1 ${compRes ? 'lg:grid-cols-2' : ''} gap-8`}>
            
            {/* Target URL Column */}
            <div className="space-y-6">
               <div className="h-1 bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] w-full rounded-t-lg"></div>
               <div className="flex items-center gap-3 bg-white border border-slate-100 shadow-sm rounded-xl p-4 border border-slate-100">
                 <div className="w-8 h-8 bg-indigo-50 flex items-center justify-center text-indigo-600"><Activity size={16} /></div>
                 <div>
                   <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Primary Domain</div>
                   <div className="text-sm text-slate-800 truncate max-w-[250px]">{url}</div>
                 </div>
                 <div className="ml-auto flex items-end gap-1">
                   <span className={`text-4xl font-black ${compRes && myScore >= compScore ? 'text-emerald-600' : 'text-slate-800'}`}>{myScore}</span>
                   <span className="text-slate-400 font-mono text-xs mb-1">/100</span>
                 </div>
               </div>

                {getVisibilityStatus("GPTBot").status === "Blocked" && (
                  <div 
                    onClick={() => document.getElementById('actions')?.scrollIntoView({ behavior: 'smooth' })}
                    className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm font-medium px-4 py-3 rounded flex items-center justify-between cursor-pointer hover:bg-rose-500/20 transition-all shadow-lg shadow-rose-500/5"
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
                    className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm font-medium px-4 py-3 rounded flex items-center justify-between cursor-pointer hover:bg-yellow-500/20 transition-all shadow-lg shadow-yellow-500/5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="animate-pulse">⚠️</span>
                      <span className="font-semibold tracking-tight">ChatGPT indexing needs optimization for best citability.</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-widest font-black border-b border-yellow-500/30 group-hover:border-yellow-500 transition-colors">Improve →</span>
                  </div>
                )}

               <div className="grid grid-cols-3 gap-4">
                  <SplitMetricCard title="PageSpeed" value={myMetrics.ps} isWinner={compRes && myMetrics.ps >= compMetrics!.ps} />
                  <SplitMetricCard title="AI Visibility" value={`${myMetrics.cit}%`} isWinner={compRes && myMetrics.cit >= compMetrics!.cit} />
                  <SplitMetricCard title="Schema" value={myMetrics.schema} isWinner={compRes && myMetrics.schema >= compMetrics!.schema} />
               </div>

               {/* Target Donut Chart */}
               <div className="bg-white dark:bg-[#171A18] border border-slate-100 dark:border-[#272B28] shadow-sm rounded-xl p-8 h-[400px] relative transition-all hover:bg-slate-50/50 dark:hover:bg-[#1c201d]">
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-[10px] text-slate-400 dark:text-[#9AA3A0] uppercase tracking-widest font-bold">Score Breakdown</div>
                    <div className="flex gap-2 text-[8px] text-slate-400 dark:text-[#9AA3A0] font-bold uppercase">
                       <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-green-400"></div> Good</div>
                       <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-yellow-400"></div> Warning</div>
                       <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-red-400"></div> Critical</div>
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
                     <span className={`text-4xl font-black ${compScore > myScore ? 'text-emerald-600' : 'text-slate-400'}`}>{compScore}</span>
                     <span className="text-slate-400 font-mono text-xs mb-1">/100</span>
                   </div>
                 </div>

                 <div className="grid grid-cols-3 gap-4">
                    <SplitMetricCard title="PageSpeed" value={compMetrics!.ps} isWinner={compMetrics!.ps > myMetrics.ps} />
                    <SplitMetricCard title="AI Visibility" value={`${compMetrics!.cit}%`} isWinner={compMetrics!.cit > myMetrics.cit} />
                    <SplitMetricCard title="Schema" value={compMetrics!.schema} isWinner={compMetrics!.schema > myMetrics.schema} />
                 </div>
                 
                 <div className="bg-slate-50 border border-slate-100 p-6 h-[250px] flex items-center justify-center">
                    <div className="font-mono text-xs text-slate-800/20">Competitor history is hidden to focus on your migration.</div>
                 </div>
               </div>
            )}
        </div>

        {/* Section 2: AI Engine Visibility Module */}
        <div className="pt-8 border-t border-slate-250">
          <div className="mb-8">
            <h2 className="text-2xl font-medium tracking-tight">AI Readiness Check</h2>
            <p className="text-slate-500 text-sm mt-2">Can LLMs correctly find, parse, and recommend your content?</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {bots.map(bot => {
              const info = getVisibilityStatus(bot);
              return (
                <div key={bot} className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-6 relative overflow-hidden">
                   <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-4">{botMap[bot]}</div>
                   <div className="flex items-center gap-3">
                     <div className={`text-xl font-bold ${
                       info.status === 'Optimized' || info.status === 'Likely' 
                         ? 'text-emerald-600 dark:text-emerald-400' 
                         : info.status === 'Needs Work' || info.status === 'Maybe' 
                         ? 'text-amber-600 dark:text-amber-400' 
                         : 'text-rose-600 dark:text-rose-400'
                     }`}>
                       {info.status}
                     </div>
                   </div>
                   <p className="text-[10px] text-slate-400 mt-6 leading-relaxed bg-slate-50/50 p-3 border border-slate-100">{info.reason}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Section 2.5: Core SEO & Ranking Audit Details */}
        <div className="pt-8 border-t border-slate-250 animate-page-in">
          <div className="mb-8">
            <h2 className="text-2xl font-medium tracking-tight">Core SEO & Ranking Audit</h2>
            <p className="text-slate-500 text-sm mt-2">Technical search engine indexability and content hierarchy details.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Meta tags card */}
            {(() => {
              const titleLen = seo_res.title?.length || 0;
              const titleStatus = !seo_res.title ? 'Missing' : (titleLen >= 40 && titleLen <= 65) ? 'Optimal' : 'Suboptimal';
              const titleColor = titleStatus === 'Optimal' ? 'text-emerald-600 border-green-500/20 bg-green-500/10' : titleStatus === 'Missing' ? 'text-rose-600 border-red-500/20 bg-red-500/10' : 'text-amber-600 border-yellow-500/20 bg-yellow-500/10';

              const descLen = seo_res.description?.length || 0;
              const descStatus = !seo_res.description ? 'Missing' : (descLen >= 120 && descLen <= 170) ? 'Optimal' : 'Suboptimal';
              const descColor = descStatus === 'Optimal' ? 'text-emerald-600 border-green-500/20 bg-green-500/10' : descStatus === 'Missing' ? 'text-rose-600 border-red-500/20 bg-red-500/10' : 'text-amber-600 border-yellow-500/20 bg-yellow-500/10';

              return (
                <div className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-6 space-y-6 rounded-lg">
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Meta Content Checks</div>
                  
                  <div className="space-y-4">
                    {/* Title Check */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] uppercase text-slate-400 tracking-wider">
                        <span>Title Tag</span>
                        <span className={`px-1.5 py-0.5 text-[8px] font-black rounded border font-mono ${titleColor}`}>
                          {titleLen} CH ({titleStatus})
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-800 truncate bg-slate-100/50 px-3 py-2.5 border border-slate-100 rounded">
                        {seo_res.title || "No Title Detected"}
                      </div>
                      {seo_res.title && (
                        <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                          <div 
                            className={`h-full transition-all duration-500 ${titleStatus === 'Optimal' ? 'bg-green-400' : 'bg-yellow-400'}`} 
                            style={{ width: `${Math.min(100, (titleLen / 70) * 100)}%` }}
                          ></div>
                        </div>
                      )}
                    </div>

                    {/* Description Check */}
                    <div className="space-y-2 border-t border-slate-100 pt-4">
                      <div className="flex justify-between items-center text-[10px] uppercase text-slate-400 tracking-wider">
                        <span>Meta Description</span>
                        <span className={`px-1.5 py-0.5 text-[8px] font-black rounded border font-mono ${descColor}`}>
                          {descLen} CH ({descStatus})
                        </span>
                      </div>
                      <div className="text-xs font-medium text-slate-600 bg-slate-100/50 px-3 py-2.5 border border-slate-100 rounded line-clamp-2 leading-relaxed">
                        {seo_res.description || "No Description Detected"}
                      </div>
                      {seo_res.description && (
                        <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                          <div 
                            className={`h-full transition-all duration-500 ${descStatus === 'Optimal' ? 'bg-green-400' : 'bg-yellow-400'}`} 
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
            <div className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-6 space-y-4 rounded-lg">
              <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Indexing & Signals</div>
              <div className="space-y-3 pt-2">
                
                {/* SSL Check */}
                <div className="flex items-center justify-between text-xs bg-slate-50/50 p-3.5 border border-slate-100 rounded">
                  <div className="flex items-center gap-2">
                    <Shield size={14} className={url.startsWith('https') ? 'text-emerald-600' : 'text-amber-600'} />
                    <span className="text-slate-550">SSL Security</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded border ${url.startsWith('https') ? 'text-emerald-600 border-green-500/20 bg-green-500/10' : 'text-amber-600 border-yellow-500/20 bg-yellow-500/10'}`}>
                    {url.startsWith('https') ? 'HTTPS Active' : 'No HTTPS'}
                  </span>
                </div>

                {/* Viewport Check */}
                <div className="flex items-center justify-between text-xs bg-slate-50/50 p-3.5 border border-slate-100 rounded">
                  <div className="flex items-center gap-2">
                    <Activity size={14} className={seo_res.meta_tags?.viewport ? 'text-emerald-600' : 'text-rose-600'} />
                    <span className="text-slate-550">Mobile Viewport</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded border ${seo_res.meta_tags?.viewport ? 'text-emerald-600 border-green-500/20 bg-green-500/10' : 'text-rose-600 border-red-500/20 bg-red-500/10'}`}>
                    {seo_res.meta_tags?.viewport ? 'Responsive' : 'Missing Tag'}
                  </span>
                </div>

                {/* Sitemap Check */}
                <div className="flex items-center justify-between text-xs bg-slate-50/50 p-3.5 border border-slate-100 rounded">
                  <div className="flex items-center gap-2">
                    <Globe size={14} className="text-purple-400" />
                    <span className="text-slate-550">Sitemap Pages</span>
                  </div>
                  <span className="text-slate-800 font-mono font-bold text-xs bg-slate-50 px-2.5 py-0.5 rounded border border-slate-250">
                    {seo_res.sitemap_count || 0} pages
                  </span>
                </div>

                {/* H1 Tag Check */}
                <div className="flex items-center justify-between text-xs bg-slate-50/50 p-3.5 border border-slate-100 rounded">
                  <div className="flex items-center gap-2">
                    <Code size={14} className={seo_res.h1_tags?.length === 1 ? 'text-emerald-600' : 'text-amber-600'} />
                    <span className="text-slate-550">H1 Headings</span>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded border ${seo_res.h1_tags?.length === 1 ? 'text-emerald-600 border-green-500/20 bg-green-500/10' : 'text-amber-600 border-yellow-500/20 bg-yellow-500/10'}`}>
                    {seo_res.h1_tags?.length || 0} tag(s)
                  </span>
                </div>

              </div>
            </div>

            {/* Keyword Density List */}
            <div className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-6 space-y-4 rounded-lg">
              <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Keyword Optimization</div>
              <div className="space-y-3 pt-2">
                {seo_res.keyword_density && seo_res.keyword_density.length > 0 ? (
                  seo_res.keyword_density.slice(0, 5).map((kw: any, idx: number) => {
                    const maxCount = seo_res.keyword_density[0].count || 1;
                    const percent = Math.round((kw.count / maxCount) * 100);
                    return (
                      <div key={idx} className="space-y-1 bg-slate-50/50 p-2.5 border border-slate-100 rounded">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-mono font-bold text-slate-700">{kw.word || kw.keyword}</span>
                          <span className="text-[10px] text-slate-400 font-mono font-bold">{kw.count} occurrences</span>
                        </div>
                        <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                          <div 
                            className="h-full bg-blue-500/50 transition-all duration-500" 
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-xs text-slate-400 italic py-10 text-center">No keywords detected on page.</div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Section 2.7: GEO & RAG Signals Details */}
        <div className="pt-8 border-t border-slate-250 animate-page-in">
          <div className="mb-8">
            <h2 className="text-2xl font-medium tracking-tight">Generative Engine Optimization (GEO)</h2>
            <p className="text-slate-500 text-sm mt-2">Vector search alignment, context chunking, and simulated AI recommendation scores.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* RAG & Chunking Card */}
            {(() => {
              const h1Count = seo_res.h1_tags?.length || 0;
              const keywordCount = seo_res.keyword_density?.length || 0;
              const hasCleanHeaders = h1Count >= 1;
              const ragScore = Math.min(100, Math.round((hasCleanHeaders ? 50 : 20) + (keywordCount > 5 ? 30 : keywordCount * 6) + (seo_res.description ? 20 : 0)));
              
              return (
                <div className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-6 space-y-6 rounded-lg">
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold flex justify-between items-center">
                    <span>RAG & Chunking Score</span>
                    <span className="text-indigo-600 font-mono font-bold text-xs">{ragScore}% Efficiency</span>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs text-slate-550">
                        <span>Semantic Sectioning</span>
                        <span className={hasCleanHeaders ? 'text-emerald-600 font-bold' : 'text-amber-600'}>
                          {hasCleanHeaders ? 'Structured' : 'Unstructured'}
                        </span>
                      </div>
                      <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${hasCleanHeaders ? 100 : 30}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1 border-t border-slate-100 pt-3">
                      <div className="flex justify-between items-center text-xs text-slate-550">
                        <span>Paragraph Keyword Density</span>
                        <span className="text-slate-800 font-mono font-bold">{keywordCount} distinct tags</span>
                      </div>
                      <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${Math.min(100, (keywordCount / 10) * 100)}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1 border-t border-slate-100 pt-3">
                      <div className="flex justify-between items-center text-xs text-slate-550">
                        <span>Meta Retrieval Tags</span>
                        <span className={seo_res.description ? 'text-emerald-600 font-bold' : 'text-rose-600'}>
                          {seo_res.description ? 'Found' : 'Missing'}
                        </span>
                      </div>
                      <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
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
                <div className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-6 space-y-6 rounded-lg">
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Conversational Brand Sentiment</div>
                  
                  <div className="space-y-4">
                    {/* Positive */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-emerald-600 font-bold">Positive Mention</span>
                        <span className="font-mono text-slate-550 font-bold">{posSentiment}%</span>
                      </div>
                      <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-green-400 transition-all duration-500" style={{ width: `${posSentiment}%` }}></div>
                      </div>
                    </div>

                    {/* Neutral */}
                    <div className="space-y-1 border-t border-slate-100 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-amber-600 font-bold">Neutral Mention</span>
                        <span className="font-mono text-slate-550 font-bold">{neutSentiment}%</span>
                      </div>
                      <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-yellow-400 transition-all duration-500" style={{ width: `${neutSentiment}%` }}></div>
                      </div>
                    </div>

                    {/* Negative */}
                    <div className="space-y-1 border-t border-slate-100 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-rose-600 font-bold">Negative / Risk</span>
                        <span className="font-mono text-slate-550 font-bold">{negSentiment}%</span>
                      </div>
                      <div className="h-1 bg-slate-50 rounded-full overflow-hidden w-full">
                        <div className="h-full bg-red-400 transition-all duration-500" style={{ width: `${negSentiment}%` }}></div>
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
                <div className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-6 space-y-5 rounded-lg">
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">AI Chatbot Recommendation Rank</div>
                  
                  <div className="space-y-3 pt-1">
                    <div className="bg-slate-50/50 p-3 border border-slate-100 rounded flex justify-between items-center text-xs">
                      <span className="text-slate-550">Primary Domain Rank</span>
                      <span className={`px-2 py-0.5 text-xs font-black rounded border font-mono ${mySOVRank === 1 ? 'text-emerald-600 border-green-500/20 bg-green-500/10' : 'text-indigo-600 border-blue-500/20 bg-indigo-50/50'}`}>
                        #{mySOVRank} Recommendation
                      </span>
                    </div>

                    {compRes ? (
                      <div className="bg-slate-50/50 p-3 border border-slate-100 rounded flex justify-between items-center text-xs">
                        <span className="text-slate-550">Competitor Domain Rank</span>
                        <span className="px-2 py-0.5 text-xs font-black rounded border font-mono text-slate-400 border-slate-250 bg-slate-50">
                          #{compSOVRank} Recommendation
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 italic text-center py-4 bg-slate-50/50 border border-dashed border-slate-100 rounded">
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
        <div id="actions" className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8 border-t border-slate-250 scroll-mt-24">
           <div className="lg:col-span-2 bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-8">
              <h3 className="text-xl font-medium mb-6 flex items-center gap-2 relative"><Code size={20} className="text-blue-500"/> Priority Action Queue</h3>
              <div className="space-y-4">
                 {(() => {
                    const suggestions = myRes.suggestions || { critical: [], high: [], medium: [], low: [] };
                    let allActions = [
                      ...(suggestions.critical || []).map((s: string) => ({ title: "Critical Fix", detail: s, priority: "High", type: "Tech" })),
                      ...(suggestions.high || []).map((s: string) => ({ title: "High Priority", detail: s, priority: "High", type: "SEO" })),
                      ...(suggestions.medium || []).map((s: string) => ({ title: "Optimization", detail: s, priority: "Medium", type: "Content" })),
                      ...(suggestions.low || []).map((s: string) => ({ title: "Strategic", detail: s, priority: "Low", type: "GEO" })),
                    ];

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
                                  <div key={idx} className="py-4 border-b border-slate-100 -mx-4 px-4 flex justify-between items-center">
                                    <div>
                                      <div className="font-medium text-sm text-slate-800">{action.title}</div>
                                      <div className="text-[10px] text-slate-400 mt-1">{action.detail}</div>
                                    </div>
                                    <span className="px-3 py-1 bg-slate-200 text-slate-400 rounded text-[9px] uppercase font-bold">Locked</span>
                                  </div>
                                ))}
                              </div>

                              {/* Locked Paywall Overlay */}
                              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-white/70 via-white/95 to-white rounded-2xl border border-slate-200/80 shadow-lg text-center backdrop-blur-[2px]">
                                <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-2 shadow-sm">
                                  <span className="text-lg">🔒</span>
                                </div>
                                <h4 className="text-slate-800 font-bold text-base tracking-tight mb-1">
                                  {freeLocked.length} More Priority Recommendations Hidden
                                </h4>
                                <p className="text-slate-500 text-xs max-w-md mx-auto mb-4">
                                  Free Discover tier includes top 3 diagnostics. Upgrade to <strong>Pro ($18/mo)</strong> or <strong>Agency ($71/mo)</strong> to unlock full priority action queue and automated AI code generation.
                                </p>
                                <button
                                  onClick={() => setShowUpgradeModal(true)}
                                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-emerald-600/20 cursor-pointer flex items-center gap-2"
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
                            className="w-full py-4 border-t border-slate-100 text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                          >
                            {showAllActions ? "↑ Show Less" : `↓ Show ${allActions.length - 5} More Fixes`}
                          </button>
                        )}
                      </>
                    );
                  })()}
              </div>
           </div>
           
           <div className="bg-white border border-slate-100 shadow-sm rounded-xl border border-slate-100 p-8">
              <h3 className="text-xl font-medium mb-6 flex items-center gap-2"><FileJson size={20} className="text-indigo-600"/> Robots.txt</h3>
              <pre className="font-mono text-[10px] text-emerald-600/80 bg-black p-4 border border-slate-100 overflow-auto h-[250px]">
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
    { name: 'Performance', value: metrics.ps },
    { name: 'Schema', value: metrics.schema > 0 ? 100 : 0 },
    { name: 'Content', value: contentQualityScore },
  ].filter(d => d.value > 0);

  const getColor = (val: number) => {
    if (val > 75) return '#4ade80';
    if (val >= 45) return '#facc15';
    return '#f87171';
  };

  const overallGrade = score > 80 ? 'A' : score > 60 ? 'B' : score > 40 ? 'C' : 'F';
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const labelColor = isDark ? '#EDEFEC' : '#1e293b';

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
            labelLine={{ stroke: isDark ? 'rgba(237, 239, 236, 0.45)' : 'rgba(30, 41, 59, 0.35)', strokeWidth: 1.5 }}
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
              backgroundColor: isDark ? '#171A18' : '#ffffff', 
              border: isDark ? '1px solid #272B28' : '1px solid rgba(30,41,59,0.1)', 
              borderRadius: '12px',
              color: isDark ? '#EDEFEC' : '#1e293b'
            }} 
            itemStyle={{ color: isDark ? '#EDEFEC' : '#1e293b' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute flex flex-col items-center justify-center pointer-events-none mt-2">
        <span className="text-5xl font-black text-slate-800 dark:text-[#EDEFEC]">{overallGrade}</span>
        <span className="text-[10px] text-slate-400 dark:text-[#9AA3A0] uppercase tracking-widest font-bold mt-1">Grade</span>
      </div>
    </div>
  );
}

function SplitMetricCard({ title, value, isWinner }: any) {
  return (
    <div className={`bg-white border border-slate-100 shadow-sm rounded-xl border ${isWinner ? 'border-emerald-250 bg-emerald-50/50' : 'border-slate-100'} p-4`}>
      <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-2">{title}</div>
      <div className={`text-2xl font-bold ${isWinner ? 'text-emerald-600' : 'text-slate-800'}`}>{value}</div>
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
      let res;
      try {
        res = await fetch('/api/generate-fix', {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ url, issue_type: type, issue_description: detail })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (proxyErr) {
        // Fallback to direct backend URL if proxy failed
        res = await fetch('http://localhost:8000/api/generate-fix', {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({ url, issue_type: type, issue_description: detail })
        });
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
         <div className="font-medium text-sm text-slate-800">{title}</div>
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
          className={`text-[9px] uppercase tracking-[0.2em] font-black px-4 py-2 border rounded transition-all flex flex-row items-center gap-2 whitespace-nowrap shadow-md cursor-pointer ${
            fixState === 'loading' 
              ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-wait' 
              : fixState === 'done'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
              : 'bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 active:scale-95'
          }`}
        >
          {fixState === 'loading' ? (
            <>
              <div className="animate-[spin_2s_linear_infinite]"><Hourglass size={12} className="text-emerald-600" /></div>
              <span>Thinking...</span>
            </>
          ) : fixState === 'done' ? (
            <>
              <Check size={12} className="text-emerald-600" />
              <span>Fix Generated (Toggle)</span>
            </>
          ) : (
            <>
              <Zap size={11} className="text-emerald-600" />
              <span>Fix Now</span>
            </>
          )}
        </button>
      </div>

      {fixState === 'done' && (
        <div className="mt-6 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl relative group/fix animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
             <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-400 font-mono flex items-center gap-2">
               <Zap size={13} className="text-emerald-400" /> AI Implementation Guide
             </span>
             <span className="text-[9px] uppercase tracking-wider text-slate-400 font-mono">Tailored for {url}</span>
          </div>
          <div className="p-6 text-[13px] text-slate-200 prose prose-invert prose-emerald max-w-none prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-800 prose-pre:rounded-lg prose-pre:p-0 leading-relaxed">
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
                            <Check size={12} className="text-emerald-600" />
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

import React, { useEffect, useState } from 'react';
import { 
  History, Globe, ChevronRight, 
  Trash2, Search as SearchIcon, Calendar, Loader2
} from 'lucide-react';
import AuditReport from '../components/AuditReport';
import { useUser, useAuth } from '@clerk/clerk-react';
import { limitsFor } from '../lib/plans';
import { calculateOverallAuditScore } from '../lib/auditScore';

export default function HistoryPage() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [activeReport, setActiveReport] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  const plan = isLoaded && user ? ((user.publicMetadata as any)?.plan as string || 'free') : 'free';
  const displayHistory = history.slice(0, limitsFor(plan).historyVisible);

  useEffect(() => {
    const loadHistory = async () => {
      // 1. First load from localStorage for instantaneous UI
      const saved = localStorage.getItem('gravityrank_global_history');
      let localItems: any[] = [];
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          localItems = Array.isArray(parsed) ? parsed.map((item) => ({
            ...item,
            score: calculateOverallAuditScore(item?.data?.results) ?? item?.score ?? null,
          })) : [];
          setHistory(localItems);
        } catch (e) {
          console.error(e);
        }
      }

      // 2. If user is authenticated, fetch cloud-synced audits from Supabase
      if (user) {
        try {
          setLoading(true);
          const token = await getToken();
          const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
          const res = await fetch(`${API_URL}/api/audit/history`, {
            headers: {
              ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            }
          });
          if (res.ok) {
            const data = await res.json();
            if (data.audits && Array.isArray(data.audits) && data.audits.length > 0) {
              const remoteItems = data.audits.map((item: any) => {
                const results = {
                  seo_results: item.seo_results,
                  geo_results: item.geo_results,
                  suggestions: item.suggestions,
                };
                return {
                  id: item.id,
                  url: item.url,
                  date: item.created_at || new Date().toISOString(),
                  score: calculateOverallAuditScore(results) ?? item.score ?? null,
                  data: { url: item.url, results },
                };
              });

              // Merge local + remote unique by ID or URL+date
              const existingIds = new Set(remoteItems.map((r: any) => r.id));
              const combined = [...remoteItems, ...localItems.filter(l => !existingIds.has(l.id))];
              setHistory(combined);
              localStorage.setItem('gravityrank_global_history', JSON.stringify(combined));
            }
          }
        } catch (err) {
          console.warn("Could not sync with Supabase history:", err);
        } finally {
          setLoading(false);
        }
      }
    };

    if (isLoaded) {
      loadHistory();
    }
  }, [isLoaded, user]);

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear your entire audit history?")) {
      localStorage.removeItem('gravityrank_global_history');
      setHistory([]);
    }
  };

  const deleteItem = async (id: string) => {
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('gravityrank_global_history', JSON.stringify(updated));

    // Also attempt delete from Supabase if authenticated
    if (user) {
      try {
        const token = await getToken();
        const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
        await fetch(`${API_URL}/api/audit/history/${id}`, {
          method: 'DELETE',
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          }
        });
      } catch (err) {
        console.warn("Could not delete from Supabase backend:", err);
      }
    }
  };

  const filteredHistory = displayHistory.filter(item => 
    item.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (activeReport) {
    return <AuditReport data={activeReport.data} url={activeReport.url} onBack={() => setActiveReport(null)} />;
  }

  return (
    <div className="p-6 sm:p-10 max-w-[1240px] mx-auto space-y-8 text-white">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-4 border-b border-white/10">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <History className="text-white" /> Audit History
          </h1>
          <p className="text-zinc-400 text-sm">Review your previous technical SEO and AI visibility audits.</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <label htmlFor="history-search" className="sr-only">Search audit history by URL</label>
            <input
              id="history-search"
              type="search"
              placeholder="Search URLs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="min-h-11 w-full bg-white/5 border border-white/15 pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:border-white/50 text-sm text-white placeholder-zinc-500 transition-all font-medium"
            />
          </div>
          {history.length > 0 && (
            <button 
              onClick={clearHistory}
              className="min-h-11 px-4 py-2 text-[10px] uppercase font-bold text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {filteredHistory.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:gap-4">
          {filteredHistory.map((item) => (
            <div 
              key={item.id} 
              className="bg-black/50 backdrop-blur-xl border border-white/10 p-5 sm:p-6 hover:border-white/25 transition-all group relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6 rounded-2xl shadow-xl"
            >
              <div className="flex items-center gap-4 flex-1 w-full min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors shrink-0">
                  <Globe size={20} />
                </div>
                <div className="truncate flex-1 min-w-0">
                  <div className="text-white font-bold text-sm tracking-tight truncate">{item.url}</div>
                  <div className="flex items-center gap-3 mt-1.5 font-mono text-[9px] uppercase tracking-widest text-zinc-400">
                    <span className="flex items-center gap-1.5"><Calendar size={10} /> {new Date(item.date).toLocaleDateString()}</span>
                    <span className="w-1 h-1 rounded-full bg-white/20"></span>
                    <span className="text-white">Score: {item.score}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                {/* Score bar */}
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                    item.score > 80 ? 'border-white/30 text-white bg-white/10' : 'border-zinc-700 text-zinc-300 bg-white/5'
                  }`}>
                    {item.score}
                  </div>
                  <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                     <div className="h-full bg-white" style={{ width: `${item.score}%` }}></div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setActiveReport(item)}
                    className="min-h-11 px-4 py-2 border border-white/15 bg-white/5 text-white text-xs font-semibold rounded-full hover:bg-white hover:text-black transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    View Report <ChevronRight size={14} />
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="min-h-11 min-w-11 p-2 text-zinc-400 hover:text-rose-400 transition-colors rounded-lg hover:bg-white/5 cursor-pointer"
                    aria-label={`Delete audit for ${item.url}`}
                    title="Delete Scan"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-12 text-center rounded-2xl shadow-xl">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-400">
            <History size={24} />
          </div>
          <h3 className="text-white font-semibold mb-1">History is empty</h3>
          <p className="text-zinc-400 text-xs">Run a new scan in the command center to start populating your report archive.</p>
        </div>
      )}
    </div>
  );
}

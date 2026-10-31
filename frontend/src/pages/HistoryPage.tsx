import React, { useEffect, useState } from 'react';
import { 
  History, Globe, ChevronRight, 
  Trash2, Search as SearchIcon, Calendar, Loader2
} from 'lucide-react';
import AuditReport from '../components/AuditReport';
import { useUser, useAuth } from '@clerk/clerk-react';

export default function HistoryPage() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [activeReport, setActiveReport] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  const plan = isLoaded && user ? ((user.publicMetadata as any)?.plan as string || 'free') : 'free';
  const displayHistory = plan === 'free' ? history.slice(0, 3) : history;

  useEffect(() => {
    const loadHistory = async () => {
      // 1. First load from localStorage for instantaneous UI
      const saved = localStorage.getItem('gravityrank_global_history');
      let localItems: any[] = [];
      if (saved) {
        try {
          localItems = JSON.parse(saved);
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
              const remoteItems = data.audits.map((item: any) => ({
                id: item.id,
                url: item.url,
                date: item.created_at || new Date().toISOString(),
                score: item.score || 75,
                data: {
                  url: item.url,
                  results: {
                    seo_results: item.seo_results,
                    geo_results: item.geo_results,
                    suggestions: item.suggestions
                  }
                }
              }));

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
    <div className="p-10 max-w-[1200px] mx-auto space-y-10 text-slate-800">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-4 border-b border-slate-200/50">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2 flex items-center gap-3">
            <History className="text-indigo-600" /> Audit History
          </h1>
          <p className="text-slate-500 text-sm">Review your previous technical SEO and AI visibility audits.</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search URLs..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:border-indigo-500 text-sm text-slate-800 placeholder-slate-300 transition-all shadow-sm font-medium"
            />
          </div>
          {history.length > 0 && (
            <button 
              onClick={clearHistory}
              className="px-4 py-2 text-[10px] uppercase font-bold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {filteredHistory.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredHistory.map((item) => (
            <div 
              key={item.id} 
              className="bg-white border border-slate-100 p-6 hover:shadow-md transition-all group relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6 rounded-2xl shadow-sm"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-emerald-600 transition-colors">
                  <Globe size={20} />
                </div>
                <div className="truncate max-w-sm">
                  <div className="text-slate-800 font-bold text-sm tracking-tight truncate">{item.url}</div>
                  <div className="flex items-center gap-3 mt-1.5 font-mono text-[9px] uppercase tracking-widest text-slate-400">
                    <span className="flex items-center gap-1.5"><Calendar size={10} /> {new Date(item.date).toLocaleDateString()}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                    <span className={`${item.score > 80 ? 'text-emerald-600' : 'text-amber-600'}`}>Score: {item.score}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                {/* Score bar */}
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold border ${item.score > 80 ? 'border-emerald-250 text-emerald-700 bg-emerald-50' : 'border-amber-250 text-amber-700 bg-amber-50'}`}>
                    {item.score}
                  </div>
                  <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                     <div className={`h-full ${item.score > 80 ? 'bg-emerald-600' : 'bg-amber-500'}`} style={{ width: `${item.score}%` }}></div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setActiveReport(item)}
                    className="px-4 py-2 border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    View Report <ChevronRight size={14} />
                  </button>
                  
                  <button 
                    onClick={() => deleteItem(item.id)}
                    className="p-2 text-slate-300 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50 cursor-pointer"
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
        <div className="bg-white border border-slate-150 p-12 text-center rounded-2xl shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
            <History size={24} />
          </div>
          <h3 className="text-slate-600 font-semibold mb-1">History is empty</h3>
          <p className="text-slate-400 text-xs">Run a new scan in the command center to start populating your report archive.</p>
        </div>
      )}
    </div>
  );
}

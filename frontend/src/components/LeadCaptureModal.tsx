import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface LeadCaptureModalProps {
  onClose: () => void;
  onUnlock: (email: string) => void;
  score?: number;
  pagespeedScore?: number;
  citabilityScore?: number;
  topFixes?: string[];
}

export default function LeadCaptureModal({ 
  onClose, 
  onUnlock, 
  score = 78,
  pagespeedScore = 85,
  citabilityScore = 74,
  topFixes
}: LeadCaptureModalProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const targetWebsite = website.trim().startsWith('http://') || website.trim().startsWith('https://') ? website.trim() : `https://${website.trim()}`;
    try {
      const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
      await fetch(`${API_URL}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          name, 
          website: targetWebsite,
          score,
          pagespeed_score: pagespeedScore,
          citability_score: citabilityScore,
          top_fixes: topFixes
        })
      });
    } catch(e) {
      console.warn("Could not save lead to backend", e);
    }
    
    setLoading(false);
    onUnlock(email);
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-300" onClick={onClose}>
       <div className="bg-white border border-slate-100 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 transition-colors"><X size={20} /></button>
          <div className="p-8">
            <h2 className="text-2xl font-bold text-slate-805 mb-2">Get Your Full Report</h2>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">Enter your details to unlock the full PDF report and get a summarized copy sent to your inbox.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
               <div>
                 <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1.5 block">Name</label>
                 <input required type="text" value={name} onChange={e=>setName(e.target.value)} className="w-full bg-slate-50 border border-slate-250 rounded-xl px-4 py-3.5 text-slate-800 placeholder-slate-300 focus:border-indigo-500 focus:bg-white outline-none transition-all text-sm font-medium" placeholder="Jane Doe" />
               </div>
               <div>
                 <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1.5 block">Email</label>
                 <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-250 rounded-xl px-4 py-3.5 text-slate-800 placeholder-slate-300 focus:border-indigo-500 focus:bg-white outline-none transition-all text-sm font-medium" placeholder="jane@company.com" />
               </div>
               <div>
                 <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1.5 block">Website</label>
                 <input required type="text" value={website} onChange={e=>setWebsite(e.target.value)} className="w-full bg-slate-50 border border-slate-250 rounded-xl px-4 py-3.5 text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white outline-none transition-all text-sm font-medium" placeholder="company.com or https://..." />
               </div>
               <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl mt-6 transition-all shadow-lg shadow-emerald-600/25 disabled:opacity-50">
                 {loading ? "Saving..." : "Unlock Full Report"}
               </button>
            </form>
            <div className="mt-5 text-center">
              <button type="button" onClick={onClose} className="text-slate-400 text-xs hover:text-slate-600 transition-colors">Skip for now, just show me the dashboard</button>
            </div>
          </div>
       </div>
    </div>,
    document.body
  );
}

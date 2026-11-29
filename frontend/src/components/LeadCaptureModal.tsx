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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-300" onClick={onClose}>
       <div className="bg-zinc-950/95 border border-zinc-800 rounded-3xl w-full max-w-md overflow-hidden shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] relative text-white backdrop-blur-2xl" onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-colors cursor-pointer"><X size={18} /></button>
          <div className="p-8">
            <h2 className="text-2xl font-bold text-white mb-2">Get Your Full Report</h2>
            <p className="text-zinc-400 text-sm mb-6 leading-relaxed">Enter your details to unlock the full PDF report and get a summarized copy sent to your inbox.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
               <div>
                 <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-1.5 block">Name</label>
                 <input required type="text" value={name} onChange={e=>setName(e.target.value)} className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-3.5 text-white placeholder-zinc-500 focus:border-white focus:bg-zinc-900 outline-none transition-all text-sm font-medium" placeholder="Jane Doe" />
               </div>
               <div>
                 <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-1.5 block">Email</label>
                 <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-3.5 text-white placeholder-zinc-500 focus:border-white focus:bg-zinc-900 outline-none transition-all text-sm font-medium" placeholder="jane@company.com" />
               </div>
               <div>
                 <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-1.5 block">Website</label>
                 <input required type="text" value={website} onChange={e=>setWebsite(e.target.value)} className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl px-4 py-3.5 text-white placeholder-zinc-500 focus:border-white focus:bg-zinc-900 outline-none transition-all text-sm font-medium" placeholder="company.com or https://..." />
               </div>
               <button type="submit" disabled={loading} className="w-full bg-white hover:bg-zinc-200 text-black font-extrabold uppercase tracking-widest text-[11px] py-3.5 rounded-xl mt-6 transition-all shadow-lg shadow-white/10 cursor-pointer disabled:opacity-50">
                 {loading ? "Saving..." : "Unlock Full Report"}
               </button>
            </form>
            <div className="mt-5 text-center">
              <button type="button" onClick={onClose} className="text-zinc-500 text-xs hover:text-zinc-300 transition-colors cursor-pointer">Skip for now, just show me the dashboard</button>
            </div>
          </div>
       </div>
    </div>,
    document.body
  );
}

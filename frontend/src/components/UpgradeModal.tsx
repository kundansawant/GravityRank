import React from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
}

export default function UpgradeModal({ isOpen, onClose, featureName }: UpgradeModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all duration-300"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-[480px] bg-white border border-slate-100 shadow-2xl p-8 rounded-2xl text-center animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X size={18} />
        </button>

        {/* Icon & Title */}
        <div className="w-14 h-14 mx-auto mb-6 bg-zinc-100 border border-zinc-200 rounded-full flex items-center justify-center text-zinc-900">
          <Sparkles size={24} className="animate-pulse" />
        </div>

        <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">
          Unlock {featureName}
        </h3>
        <p className="text-slate-500 text-xs leading-relaxed max-w-sm mx-auto mb-6">
          This feature is available on <strong>Pro ($18/mo launch rate, reg. $79/mo)</strong> and <strong>Agency ($71/mo, reg. $199/mo)</strong> plans. Upgrade now to unlock automated AI code generation, unblurred priority action queue, and competitor duels.
        </p>

        {/* Benefits Checklist */}
        <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-4 mb-6 text-left space-y-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <Check size={14} className="text-zinc-900" />
            <span><strong>10 to 15+ domain audits</strong> tracked per month</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <Check size={14} className="text-zinc-900" />
            <span><strong>15 AI Fixes/month</strong> (Pro) or <strong>Unlimited</strong> (Agency)</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <Check size={14} className="text-zinc-900" />
            <span><strong>Full Action Queue unlocked</strong> (no blurred items)</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <Check size={14} className="text-zinc-900" />
            <span><strong>Competitor Duel comparisons</strong> enabled</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <Link 
            to="/pricing"
            onClick={onClose}
            className="w-full py-3.5 bg-zinc-900 text-white font-bold uppercase tracking-widest text-[10px] hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 rounded-xl shadow-lg shadow-black/25"
          >
            View Plans & Upgrade <ArrowRight size={14} />
          </Link>
          <button 
            onClick={onClose}
            className="w-full py-3 text-xs text-slate-400 hover:text-slate-600 transition-colors uppercase font-bold tracking-wider"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

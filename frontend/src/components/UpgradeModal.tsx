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
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md transition-all duration-300 animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-[480px] bg-zinc-950/95 border border-zinc-800 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] p-8 sm:p-10 rounded-3xl text-center backdrop-blur-2xl animate-in zoom-in-95 duration-200 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-24 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-all cursor-pointer"
          aria-label="Close modal"
        >
          <X size={16} />
        </button>

        {/* Floating Icon */}
        <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-gradient-to-b from-zinc-800 to-zinc-900 border border-zinc-700/80 flex items-center justify-center text-white shadow-xl shadow-black/50">
          <Sparkles size={24} className="text-white animate-pulse" />
        </div>

        {/* Title & Description */}
        <h3 className="text-2xl font-bold text-white tracking-tight mb-2">
          Unlock {featureName}
        </h3>
        <p className="text-zinc-400 text-xs leading-relaxed max-w-sm mx-auto mb-6">
          This feature is available on <strong>Pro ($18/mo launch rate, reg. $79/mo)</strong> and <strong>Agency ($71/mo, reg. $199/mo)</strong> plans. Upgrade now to unlock automated AI code generation, unblurred priority action queue, and competitor duels.
        </p>

        {/* Benefits Checklist */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 mb-6 text-left space-y-3.5 shadow-inner">
          <div className="flex items-center gap-3 text-xs text-zinc-200">
            <div className="w-4 h-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Check size={11} strokeWidth={3} />
            </div>
            <span><strong>10 to 15+ domain audits</strong> tracked per month</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-zinc-200">
            <div className="w-4 h-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Check size={11} strokeWidth={3} />
            </div>
            <span><strong>15 AI Fixes/month</strong> (Pro) or <strong>Unlimited</strong> (Agency)</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-zinc-200">
            <div className="w-4 h-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Check size={11} strokeWidth={3} />
            </div>
            <span><strong>Full Action Queue unlocked</strong> (no blurred recommendations)</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-zinc-200">
            <div className="w-4 h-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Check size={11} strokeWidth={3} />
            </div>
            <span><strong>Competitor Duel comparisons</strong> enabled</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <Link 
            to="/pricing"
            onClick={onClose}
            className="w-full py-3.5 bg-white hover:bg-zinc-200 text-black font-extrabold uppercase tracking-widest text-[11px] transition-all flex items-center justify-center gap-2 rounded-xl shadow-lg shadow-white/10 cursor-pointer"
          >
            View Plans & Upgrade <ArrowRight size={14} />
          </Link>
          <button 
            onClick={onClose}
            className="w-full py-2.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors uppercase font-bold tracking-wider cursor-pointer"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

import { useEffect, useState } from 'react';
import InteractiveBackground from '../components/InteractiveBackground';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
import { Zap, Check, Globe, X as XIcon, ArrowRight, Building2, Sparkles } from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import { trackCheckoutStarted } from '../lib/analytics';

export default function PricingPage() {
  const { user, isLoaded } = useUser();
  const plan = isLoaded && user ? (user.publicMetadata?.plan as string || 'free') : 'free';
  const [proCheckoutUrl, setProCheckoutUrl] = useState('');
  const [agencyCheckoutUrl, setAgencyCheckoutUrl] = useState('');

  useEffect(() => {
    if (isLoaded && user) {
      const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
      const emailParam = user.primaryEmailAddress?.emailAddress ? `&email=${encodeURIComponent(user.primaryEmailAddress.emailAddress)}` : '';
      const returnUrlParam = `&return_url=${encodeURIComponent(`${window.location.origin}/dashboard/billing?payment=success`)}`;

      // Fetch Pro checkout URL
      fetch(`${API_URL}/api/payments/dodo/checkout-url?user_id=${user.id}${emailParam}${returnUrlParam}&plan=pro`)
        .then(res => res.json())
        .then(data => {
          if (data && data.checkout_url) setProCheckoutUrl(data.checkout_url);
        })
        .catch(err => console.error("Failed to fetch Pro checkout URL", err));

      // Fetch Agency checkout URL
      fetch(`${API_URL}/api/payments/dodo/checkout-url?user_id=${user.id}${emailParam}${returnUrlParam}&plan=agency`)
        .then(res => res.json())
        .then(data => {
          if (data && data.checkout_url) setAgencyCheckoutUrl(data.checkout_url);
        })
        .catch(err => console.error("Failed to fetch Agency checkout URL", err));
    }
  }, [isLoaded, user]);

  return (
    <div className="bg-transparent selection:bg-emerald-200 min-h-screen animate-page-in">
      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 pt-36 pb-20 px-6">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-200/60 rounded-full text-emerald-700 text-[11px] font-bold uppercase tracking-widest mb-4 shadow-sm">
              <Sparkles size={12} /> Transparent Subscription Tiers
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-800 tracking-tight mb-4">
              Invest in <span className="inline-flex items-center gap-2 align-middle bg-emerald-100 text-emerald-700 rounded-2xl px-4 py-1 font-serif italic">Search Dominance</span>
            </h1>
            <p className="text-slate-500 text-base md:text-lg max-w-xl mx-auto font-normal">
              Scale from individual technical checks to unmetered agency-level GEO & search visibility intelligence.
            </p>
          </div>

          {/* 3-Column Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-[1150px] mx-auto">
            
            {/* 1. Free Plan — "Discover" */}
            <div className="relative p-7 border border-slate-200/80 bg-white/85 backdrop-blur-md shadow-lg shadow-slate-900/5 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl">
              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-5 border border-slate-200/60 text-slate-500">
                    <Globe size={22} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Entry Tier</span>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1 mb-2">Discover</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">Perfect for discovering initial SEO gaps and testing domain health.</p>
                </div>

                <div className="mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-extrabold text-slate-800">0</span>
                    <span className="text-slate-400 text-xs font-normal">/month</span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-8">
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>4 domain audits</strong> per month</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span>Priority Action Queue: <strong>Top 3 issues</strong> (rest locked)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span>Full-spectrum technical & robots audit</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-400 line-through">
                    <XIcon size={14} className="text-slate-300 mt-0.5 shrink-0" />
                    <span>AI Fix Generator (Locked)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-400 line-through">
                    <XIcon size={14} className="text-slate-300 mt-0.5 shrink-0" />
                    <span>Competitor Comparison Duels (Locked)</span>
                  </li>
                </ul>
              </div>

              {isLoaded && user && plan === 'free' ? (
                <div className="w-full py-3.5 bg-slate-100 text-slate-400 text-xs font-bold uppercase tracking-[0.2em] border border-slate-200 text-center rounded-xl select-none">
                  Current Plan
                </div>
              ) : (
                <Link 
                  to={user ? "/dashboard" : "/sign-up"}
                  className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 flex items-center justify-center gap-2 rounded-xl"
                >
                  {user ? "Go to Dashboard" : "Get Started Free"} <ArrowRight size={12} />
                </Link>
              )}
            </div>

            {/* 2. Paid Plan 1 — "Pro" ($18/mo) */}
            <div className="relative p-7 border-2 border-emerald-500 bg-white/95 backdrop-blur-md shadow-xl shadow-emerald-600/10 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl ring-4 ring-emerald-500/10">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-600 text-white text-[9px] font-bold uppercase tracking-widest rounded-full shadow-md flex items-center gap-1.5">
                <Sparkles size={11} /> Most Popular
              </div>

              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-5 border border-emerald-100 text-emerald-600">
                    <Zap size={22} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-600 font-mono">Professional Tier</span>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1 mb-2">Pro</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">For growing startups and creators looking to dominate AI search results.</p>
                </div>

                <div className="mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-extrabold text-slate-800">18</span>
                    <span className="text-slate-400 text-xs font-normal">/month</span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-8">
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>10 domains</strong> tracked per month</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>Full Priority Action Queue</strong> (all issues unlocked)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>AI Fix Generator</strong>: 15 fixes / month</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span>Competitor Duels: <strong>Up to 2 competitors</strong></span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span>Permanent scan history & exportable reports</span>
                  </li>
                </ul>
              </div>

              {isLoaded && user && plan === 'pro' ? (
                <div className="w-full py-3.5 bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-[0.2em] border border-emerald-100 text-center rounded-xl select-none">
                  Active Plan
                </div>
              ) : (
                <a 
                  href={user ? (proCheckoutUrl || "#") : `/sign-up?redirect_url=/pricing`}
                  onClick={() => trackCheckoutStarted('pro')}
                  className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-emerald-600 text-white hover:bg-emerald-700 flex items-center justify-center gap-2 rounded-xl shadow-lg shadow-emerald-600/25 cursor-pointer"
                >
                  Upgrade to Pro ($18) <Zap size={12} fill="currentColor" />
                </a>
              )}
            </div>

            {/* 3. Paid Plan 2 — "Agency / Business" ($71/mo) */}
            <div className="relative p-7 border border-indigo-200/80 bg-white/90 backdrop-blur-md shadow-xl shadow-indigo-900/5 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl">
              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-5 border border-indigo-100 text-indigo-600">
                    <Building2 size={22} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 font-mono">Enterprise & Agency</span>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1 mb-2">Agency / Business</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">Unmetered power for agencies, consultancies, and multi-brand enterprises.</p>
                </div>

                <div className="mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-extrabold text-slate-800">71</span>
                    <span className="text-slate-400 text-xs font-normal">/month</span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-8">
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Unlimited 15+ domains</strong> tracking</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Unlimited AI Fix Generator</strong> (unmetered quota)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Unlimited Competitor Tracking</strong> & duel reports</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span>White-label branded PDF client downloads</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Priority 24/7 dedicated support</strong></span>
                  </li>
                </ul>
              </div>

              {isLoaded && user && plan === 'agency' ? (
                <div className="w-full py-3.5 bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-[0.2em] border border-indigo-100 text-center rounded-xl select-none">
                  Active Plan
                </div>
              ) : (
                <a 
                  href={user ? (agencyCheckoutUrl || "#") : `/sign-up?redirect_url=/pricing`}
                  onClick={() => trackCheckoutStarted('agency')}
                  className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-indigo-600 text-white hover:bg-indigo-700 flex items-center justify-center gap-2 rounded-xl shadow-lg shadow-indigo-600/25 cursor-pointer"
                >
                  Upgrade to Agency ($71) <ArrowRight size={12} />
                </a>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}

"use client";

import { useEffect, useState } from 'react';
import InteractiveBackground from '../../components/InteractiveBackground';
import Navbar from '../../components/Navbar';
import Link from 'next/link';
import { Zap, Check, Globe, X as XIcon, ArrowRight } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

export default function PricingPage() {
  const { user, isLoaded } = useUser();
  const plan = isLoaded && user ? (user.publicMetadata?.plan as string || 'free') : 'free';
  const [checkoutUrl, setCheckoutUrl] = useState('');

  useEffect(() => {
    if (isLoaded && user) {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://gravityrank-backend.onrender.com';
      fetch(`${API_URL}/api/payments/checkout-url?user_id=${user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.url) {
            setCheckoutUrl(data.url);
          }
        })
        .catch(err => console.error("Failed to fetch checkout URL", err));
    }
  }, [isLoaded, user]);

  return (
    <div className="bg-transparent selection:bg-emerald-200 min-h-screen animate-page-in">
      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 pt-40 pb-20 px-6">
        <div className="max-w-[1000px] mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-slate-800 tracking-tight mb-6">
              Invest in <span className="inline-flex items-center gap-2 align-middle bg-emerald-100 text-emerald-700 rounded-2xl px-4 py-1 font-serif italic">Visibility</span>
            </h1>
            <p className="text-slate-500 text-lg max-w-lg mx-auto font-normal mt-4">
              Choose the tier that fits your growth mission. Real-time ranking data, premium AI suggestions.
            </p>
          </div>

          {/* Pricing Grid */}
          <div className="grid md:grid-cols-2 gap-8 items-stretch max-w-[800px] mx-auto">
            
            {/* Free Tier Card */}
            <div className="relative p-8 border border-slate-100 bg-white/80 backdrop-blur-md shadow-xl shadow-slate-900/5 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl">
              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-6 border border-slate-200/50">
                    <Globe size={24} className="text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Free Node</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">Perfect for running basic, one-off analyses.</p>
                </div>

                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-bold text-slate-800">0</span>
                    <span className="text-slate-400 text-xs font-normal">/mo</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600" />
                    <span>3 audits per month (single domain only)</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600" />
                    <span>Rate limit: 1 scan per minute</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600" />
                    <span>Audit history limited to last 3 results</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-300 line-through">
                    <XIcon size={14} className="text-slate-300" />
                    <span>AI Fix Generator (Locked)</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-300 line-through">
                    <XIcon size={14} className="text-slate-300" />
                    <span>Competitor Duel Comparisons (Locked)</span>
                  </li>
                </ul>
              </div>

              {isLoaded && user && plan === 'free' ? (
                <div className="w-full py-3.5 bg-slate-100 text-slate-400 text-xs font-bold uppercase tracking-[0.2em] border border-slate-200 text-center rounded-xl select-none">
                  Current Plan
                </div>
              ) : (
                <Link 
                  href={user ? "/dashboard" : "/sign-up"}
                  className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 flex items-center justify-center gap-2 rounded-xl"
                >
                  {user ? "Go to Dashboard" : "Get Started Free"} <ArrowRight size={12} />
                </Link>
              )}
            </div>

            {/* Pro Tier Card */}
            <div className="relative p-8 border border-emerald-200 bg-white/90 backdrop-blur-md shadow-xl shadow-slate-900/10 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-600 text-white text-[9px] font-bold uppercase tracking-widest rounded-full shadow-lg">
                Most Popular
              </div>

              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6 border border-emerald-100">
                    <Zap size={24} className="text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Pro Satellite</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">Full-spectrum analysis and AI-powered recommendations.</p>
                </div>

                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-bold text-slate-800">9</span>
                    <span className="text-slate-400 text-xs font-normal">/mo</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600" />
                    <span>Unlimited full domain scans</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600" />
                    <span>Rate limit: 10 scans per minute</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600" />
                    <span>Unlimited Competitor Duel comparisons</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600" />
                    <span>Instant AI Fix Generator access</span>
                  </li>
                  <li className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600" />
                    <span>Unlimited, permanent scan history</span>
                  </li>
                </ul>
              </div>

              {isLoaded && user && plan === 'pro' ? (
                <div className="w-full py-3.5 bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-[0.2em] border border-emerald-100 text-center rounded-xl select-none">
                  Subscribed
                </div>
              ) : (
                <a 
                  href={user ? (checkoutUrl || "#") : `/sign-up?redirect_url=/pricing`}
                  className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-emerald-600 text-white hover:bg-emerald-700 flex items-center justify-center gap-2 rounded-xl shadow-lg shadow-emerald-600/25"
                >
                  {plan === 'pro' ? "Subscribed" : "Upgrade to Pro"} <Zap size={12} fill="currentColor" />
                </a>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-100 bg-white relative z-20 py-12 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-md font-bold text-slate-800 tracking-tight">GravityRank Pricing</div>
          <div className="text-xs text-slate-400">Pricing details synced with current billing nodes.</div>
        </div>
      </footer>
    </div>
  );
}

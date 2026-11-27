import { useEffect, useState } from 'react';
import InteractiveBackground from '../components/InteractiveBackground';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
import { Zap, Check, Globe, X as XIcon, ArrowRight, Building2, Sparkles } from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import { trackCheckoutStarted } from '../lib/analytics';
import { usePageMeta } from '../lib/usePageMeta';

export default function PricingPage() {
  usePageMeta(
    'GEO & AI SEO Agency Pricing | Fixed Sprints & Retainers — GravityRank',
    "Explore GravityRank's transparent agency packages: Technical AI & SEO Setup ($750), 360° Google & AI Search Sprint ($2,500), and Monthly Dominance Retainer ($1,500/mo).",
    '/pricing'
  );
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
              <Sparkles size={12} /> High-Impact Agency Sprints & Retainers
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-800 tracking-tight mb-4">
              Modern Search <span className="inline-flex items-center gap-2 align-middle bg-emerald-100 text-emerald-700 rounded-2xl px-4 py-1 font-serif italic">Done For You</span>
            </h1>
            <p className="text-slate-500 text-base md:text-lg max-w-2xl mx-auto font-normal">
              We engineer your site to rank on Google and become the default brand recommended by ChatGPT, Perplexity, and Claude. Fixed scope, zero fluff.
            </p>
          </div>

          {/* 3-Column Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-[1150px] mx-auto">
            
            {/* 1. Package 1: The Quick Fix */}
            <div className="relative p-7 border border-slate-200/80 bg-white/85 backdrop-blur-md shadow-lg shadow-slate-900/5 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl">
              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-5 border border-slate-200/60 text-slate-600">
                    <Globe size={22} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">3-5 Day Sprint</span>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1 mb-2">Technical AI & SEO Setup</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">Fix crawler blockers and structured data so AI models and Google can index your site cleanly.</p>
                </div>

                <div className="mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-extrabold text-slate-800">750</span>
                    <span className="text-slate-400 text-xs font-normal">/one-time</span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-8">
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>AI Crawler Permissions:</strong> Configure robots.txt & headers for GPTBot, PerplexityBot, ClaudeBot</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>Complete JSON-LD Schema:</strong> Organization, Software/Product & Founder entity graphs</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>Google Technical Audit:</strong> Sitemap validation, 404 cleanup, and mobile indexing</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>GravityRank Verification:</strong> Complete before & after citability diagnostic score</span>
                  </li>
                </ul>
              </div>

              <a 
                href="mailto:partnerships@gravityrank.com?subject=Inquiry%20for%20Technical%20Setup%20Sprint%20($750)"
                className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-slate-900 text-white hover:bg-slate-800 flex items-center justify-center gap-2 rounded-xl shadow-md"
              >
                Claim Technical Sprint <ArrowRight size={12} />
              </a>
            </div>

            {/* 2. Package 2: The Full 30-Day Sprint (⭐ Most Popular) */}
            <div className="relative p-7 border-2 border-emerald-500 bg-white/95 backdrop-blur-md shadow-xl shadow-emerald-600/10 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl ring-4 ring-emerald-500/10">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-600 text-white text-[9px] font-bold uppercase tracking-widest rounded-full shadow-md flex items-center gap-1.5">
                <Sparkles size={11} /> Flagship Offer
              </div>

              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-5 border border-emerald-100 text-emerald-600">
                    <Zap size={22} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-600 font-mono">30-Day Intensive</span>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1 mb-2">360° Google & AI Sprint</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">End-to-end overhaul: Rank on Google's top pages and become the default AI recommendation.</p>
                </div>

                <div className="mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-extrabold text-slate-800">2,500</span>
                    <span className="text-slate-400 text-xs font-normal">/one-time</span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-8">
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>Everything in Technical Setup:</strong> Full bot unblocking & Schema suite</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>Content Rewrite (Top 5 Pages):</strong> Answer-first copy with data tables that LLMs quote directly</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>Knowledge Graph Setup:</strong> Official entity creation on Wikidata, Crunchbase & authority hubs</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>Community Authority Seeding:</strong> Organic brand mentions in relevant Reddit/Quora threads</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>25-Prompt Before/After Proof:</strong> Documented tests on ChatGPT, Perplexity & Gemini</span>
                  </li>
                </ul>
              </div>

              <a 
                href="mailto:partnerships@gravityrank.com?subject=Application%20for%20360%20Google%20%26%20AI%20Sprint%20($2500)"
                className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-emerald-600 text-white hover:bg-emerald-700 flex items-center justify-center gap-2 rounded-xl shadow-lg shadow-emerald-600/25 cursor-pointer"
              >
                Apply for 30-Day Sprint <Zap size={12} fill="currentColor" />
              </a>
            </div>

            {/* 3. Package 3: Monthly Growth Retainer */}
            <div className="relative p-7 border border-indigo-200/80 bg-white/90 backdrop-blur-md shadow-xl shadow-indigo-900/5 transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between rounded-2xl">
              <div>
                <div className="mb-6">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-5 border border-indigo-100 text-indigo-600">
                    <Building2 size={22} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 font-mono">Monthly Partnership</span>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1 mb-2">Search Dominance Retainer</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">Continuous Google keyword ranking, ongoing AI citation growth, and defensive competitor monitoring.</p>
                </div>

                <div className="mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-slate-400 text-lg font-medium">$</span>
                    <span className="text-4xl font-extrabold text-slate-800">1,500</span>
                    <span className="text-slate-400 text-xs font-normal">/month</span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-8">
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>2x High-Extractability Articles/mo:</strong> Dual-optimized for Google search volume & LLM extraction</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Monthly Authority Backlinks:</strong> High-DA placements that boost domain authority and AI citations</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Ongoing Reddit & Forum Placements:</strong> Targeted discussions where AI engines pull sources</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Competitor Share-of-Voice Tracking:</strong> Monthly prompt duel reports against your top 3 rivals</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs text-slate-700 font-semibold">
                    <Check size={14} className="text-indigo-600 mt-0.5 shrink-0" />
                    <span><strong>Dedicated Slack / WhatsApp Channel:</strong> Direct direct access to our team</span>
                  </li>
                </ul>
              </div>

              <a 
                href="mailto:partnerships@gravityrank.com?subject=Inquiry%20for%20Monthly%20Retainer%20($1500/mo)"
                className="w-full py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] transition-all bg-indigo-600 text-white hover:bg-indigo-700 flex items-center justify-center gap-2 rounded-xl shadow-lg shadow-indigo-600/25 cursor-pointer"
              >
                Inquire for Retainer <ArrowRight size={12} />
              </a>
            </div>

          </div>
        </div>
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}

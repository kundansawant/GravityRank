import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { Bot, ShieldCheck, ExternalLink, ArrowUpRight, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative border-t border-slate-200/80 bg-white/70 backdrop-blur-lg text-slate-600 mt-20 z-20">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link to="/" className="flex items-center text-slate-900">
              <Logo size={22} />
            </Link>
            <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
              GravityRank is the developer-first instrument for Generative Engine Optimization (GEO) and technical SEO. Monitor, audit, and command your citation visibility across ChatGPT, Perplexity, and Claude.
            </p>

            {/* AI Bot Permitted Live Badge */}
            <div className="mt-2 inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-800 text-xs font-medium w-fit">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Bot className="w-3.5 h-3.5 text-emerald-600" />
              <span>AI Bots Permitted & Verified (GPTBot, ClaudeBot, PerplexityBot)</span>
            </div>
          </div>

          {/* Product Links */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Product</h4>
            <Link to="/pricing" className="text-sm hover:text-emerald-600 transition-colors">Pricing & Plans</Link>
            <Link to="/compare" className="text-sm hover:text-emerald-600 transition-colors">Competitor Duel</Link>
            <Link to="/dashboard" className="text-sm hover:text-emerald-600 transition-colors">Console Dashboard</Link>
            <a 
              href="/robots.txt" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-sm hover:text-emerald-600 transition-colors inline-flex items-center gap-1 text-slate-500"
            >
              robots.txt Verification <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="/sitemap.xml" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-sm hover:text-emerald-600 transition-colors inline-flex items-center gap-1 text-slate-500"
            >
              XML Sitemap <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Resources & Blog */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Articles & Guides</h4>
            <Link to="/blog" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors inline-flex items-center gap-1">
              Explore All Articles <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link 
              to="/blog/complete-guide-to-generative-engine-optimization-geo" 
              className="text-sm hover:text-emerald-600 transition-colors line-clamp-1"
            >
              GEO Guide 2026
            </Link>
            <Link 
              to="/blog/how-to-optimize-website-for-chatgpt-claude-search" 
              className="text-sm hover:text-emerald-600 transition-colors line-clamp-1"
            >
              ChatGPT & ClaudeBot Setup
            </Link>
            <Link 
              to="/blog/technical-seo-checklist-for-ai-era" 
              className="text-sm hover:text-emerald-600 transition-colors line-clamp-1"
            >
              Technical SEO Checklist
            </Link>
            <Link 
              to="/blog/json-ld-schema-markup-for-llm-citations" 
              className="text-sm hover:text-emerald-600 transition-colors line-clamp-1"
            >
              JSON-LD Schema Blueprint
            </Link>
          </div>

          {/* Legal & Security */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Legal & Security</h4>
            <Link to="/privacy" className="text-sm hover:text-emerald-600 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-sm hover:text-emerald-600 transition-colors">Terms of Service</Link>
            <Link to="/security" className="text-sm hover:text-emerald-600 transition-colors inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Security Architecture
            </Link>
          </div>

        </div>

        {/* Bottom Sub-bar */}
        <div className="mt-14 pt-8 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} GravityRank Inc. All rights reserved. Generative Engine Optimization Engine.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-600 transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-slate-600 transition-colors">Terms</Link>
            <Link to="/security" className="hover:text-slate-600 transition-colors">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

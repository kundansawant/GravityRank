import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';
import { Scale, FileCheck, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function TermsPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Terms of Service | GravityRank";
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-200 text-slate-800 relative">
      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 pt-32 pb-24 px-6 lg:px-12 max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-4">
            <Scale className="w-3.5 h-3.5 text-emerald-600" />
            Binding Agreement
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            Terms of Service
          </h1>
          <p className="mt-3 text-slate-500 text-sm">
            Last Updated: September 23, 2026 • Effective Immediately
          </p>
        </div>

        {/* Content Container */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-8 sm:p-12 space-y-10 text-slate-600 text-sm sm:text-base leading-relaxed">
          
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-600" />
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using the GravityRank platform, APIs, tools, or documentation, you agree to be legally bound by these Terms of Service. If you do not agree to these terms, you must discontinue using our services immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              2. Description of Services
            </h2>
            <p>
              GravityRank provides automated search intelligence tools, technical SEO audits, robots.txt crawler verification, and Generative Engine Optimization (GEO) scoring. Our platform analyzes publicly accessible internet assets and provides diagnostics for improving discovery by search engines and Large Language Model crawlers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              3. Permitted & Acceptable Use
            </h2>
            <p className="mb-3">
              You agree to use GravityRank strictly for legitimate auditing and optimization purposes. You agree not to:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-slate-600 text-sm">
              <li>Submit internal network endpoints, private loopbacks, or cloud metadata IP addresses.</li>
              <li>Attempt to reverse engineer, decompile, or extract the proprietary scoring models of GravityRank.</li>
              <li>Bypass rate limits, monthly quotas, or authentication controls via bots, proxies, or scripted exploits.</li>
              <li>Use the audit service to perform denial-of-service (DoS) attacks on third-party target websites.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              4. Subscriptions, Fees & Cancellations
            </h2>
            <div className="space-y-3">
              <p>
                <strong>Free Tier:</strong> Free accounts are allotted up to 3 automated audits per monthly billing cycle, restricted to 1 audit per minute.
              </p>
              <p>
                <strong>Pro Subscription:</strong> Pro tier subscribers receive unlimited monthly audits, 10 requests per minute, and access to the Competitor Duel benchmark engine.
              </p>
              <p>
                <strong>Billing & Invoicing:</strong> Subscriptions are billed automatically on a recurring monthly or annual basis via our merchant of record, Lemon Squeezy. You may cancel your subscription at any time via your customer billing portal; cancellation takes effect at the conclusion of the current prepaid billing period.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              5. Disclaimer of Warranties & Search Engine Independence
            </h2>
            <p className="mb-2">
              GravityRank is an independent diagnostic instrument. We are not affiliated with, sponsored by, or endorsed by OpenAI, Google, Anthropic, or Perplexity.
            </p>
            <p className="text-sm text-slate-500">
              Generative search engines continuously adjust their weighting heuristics and synthetic RAG models. While GravityRank provides industry-leading optimization recommendations, we do not guarantee specific organic ranking positions, synthetic citation placements, or conversion increases.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              6. Limitation of Liability
            </h2>
            <p className="text-sm">
              In no event shall GravityRank, its directors, or its affiliates be liable for any indirect, incidental, punitive, or consequential damages resulting from the use or inability to use our diagnostic tools, API downtime, or changes in third-party search engine visibility.
            </p>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              7. Governing Law
            </h2>
            <p className="text-sm text-slate-500">
              These terms shall be governed by and construed in accordance with standard corporate commercial law. For contractual queries, email <span className="text-emerald-700 font-semibold">legal@gravityrank.com</span>.
            </p>
          </section>

        </div>

      </main>

      <Footer />
    </div>
  );
}

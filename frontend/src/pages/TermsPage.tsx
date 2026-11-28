import React, { useEffect } from 'react';
import StudioShell from '../components/StudioShell';
import { Scale, FileCheck, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function TermsPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Terms of Service | GravityRank";
  }, []);

  return (
    <StudioShell allowScroll={true}>
      <main className="pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto text-white">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold uppercase tracking-wider mb-4">
            <Scale className="w-3.5 h-3.5 text-white" />
            Binding Agreement
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Terms of Service
          </h1>
          <p className="mt-3 text-zinc-400 text-sm">
            Last Updated: September 23, 2026 • Effective Immediately
          </p>
        </div>

        {/* Content Container */}
        <div className="bg-black/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl p-6 sm:p-12 space-y-10 text-zinc-300 text-sm sm:text-base leading-relaxed">
          
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-white" />
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using the GravityRank platform, APIs, tools, or documentation, you agree to be legally bound by these Terms of Service. If you do not agree to these terms, you must discontinue using our services immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">
              2. Description of Services
            </h2>
            <p>
              GravityRank provides automated search intelligence tools, technical SEO audits, robots.txt crawler verification, and Generative Engine Optimization (GEO) scoring. Our platform analyzes publicly accessible internet assets and provides diagnostics for improving discovery by search engines and Large Language Model crawlers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-white" />
              3. Permitted & Acceptable Use
            </h2>
            <p className="mb-3">
              You agree to use GravityRank strictly for legitimate auditing and optimization purposes. You agree not to:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-zinc-300 text-sm">
              <li>Submit internal network endpoints, private loopbacks, or cloud metadata IP addresses.</li>
              <li>Attempt to reverse engineer, decompile, or extract the proprietary scoring models of GravityRank.</li>
              <li>Bypass rate limits, monthly quotas, or authentication controls via bots, proxies, or scripted exploits.</li>
              <li>Use the audit service to perform denial-of-service (DoS) attacks on third-party target websites.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">
              4. Subscriptions, Fees & Cancellations
            </h2>
            <div className="space-y-3">
              <p>
                <strong className="text-white">Free Tier:</strong> Free accounts are allotted up to 4 automated audits per monthly billing cycle, restricted to 1 audit per minute.
              </p>
              <p>
                <strong className="text-white">Pro Subscription:</strong> Pro tier subscribers receive 10 audits per month, 15 AI fix generation credits, and access to the Competitor Duel benchmark engine.
              </p>
              <p>
                <strong className="text-white">Billing & Invoicing:</strong> Subscriptions are billed automatically on a recurring monthly or annual basis via our merchant of record. You may cancel your subscription at any time via your customer billing portal; cancellation takes effect at the conclusion of the current prepaid billing period.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              5. Disclaimer of Warranties & Search Engine Independence
            </h2>
            <p className="mb-2">
              GravityRank is an independent diagnostic instrument. We are not affiliated with, sponsored by, or endorsed by OpenAI, Google, Anthropic, or Perplexity.
            </p>
            <p className="text-sm text-zinc-400">
              Generative search engines continuously adjust their weighting heuristics and synthetic RAG models. While GravityRank provides industry-leading optimization recommendations, we do not guarantee specific organic ranking positions, synthetic citation placements, or conversion increases.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">
              6. Limitation of Liability
            </h2>
            <p className="text-sm">
              In no event shall GravityRank, its directors, or its affiliates be liable for any indirect, incidental, punitive, or consequential damages resulting from the use or inability to use our diagnostic tools, API downtime, or changes in third-party search engine visibility.
            </p>
          </section>

          <section className="pt-6 border-t border-white/10">
            <h2 className="text-lg font-bold text-white mb-2">
              7. Governing Law
            </h2>
            <p className="text-sm text-zinc-400">
              These terms shall be governed by and construed in accordance with standard corporate commercial law. For contractual queries, email <span className="text-white font-semibold">legal@gravityrank.com</span>.
            </p>
          </section>

        </div>

      </main>
    </StudioShell>
  );
}

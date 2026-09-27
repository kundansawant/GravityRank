import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';
import { Shield, Lock, Eye, FileText, CheckCircle2 } from 'lucide-react';

export default function PrivacyPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Privacy Policy | GravityRank";
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-200 text-slate-800 relative">
      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 pt-32 pb-24 px-6 lg:px-12 max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-4">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            Legal Documentation
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-slate-500 text-sm">
            Last Updated: September 23, 2026 • Effective Immediately
          </p>
        </div>

        {/* Content Container */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-8 sm:p-12 space-y-10 text-slate-600 text-sm sm:text-base leading-relaxed">
          
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-emerald-600" />
              1. Introduction & Overview
            </h2>
            <p>
              At GravityRank (“we”, “our”, or “us”), we respect your privacy and are committed to protecting the personal data of our users and visitors. This Privacy Policy outlines how GravityRank collects, uses, and safeguards information when you visit our website (gravityrank.com) or utilize our Generative Engine Optimization (GEO) and technical SEO auditing platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              2. Information We Collect
            </h2>
            <div className="space-y-3">
              <p>We collect information in three categories:</p>
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                <li>
                  <strong className="text-slate-800">Account Credentials:</strong> When you register via Clerk authentication, we securely receive your authenticated identifier (User ID), primary email address, and name. Passwords are never stored on our servers.
                </li>
                <li>
                  <strong className="text-slate-800">Target Audit URLs:</strong> Web addresses entered into our scanning engine. We strictly fetch publicly accessible HTML, robots.txt, and sitemaps. We never request or require administrative CMS access, SSH keys, or private database credentials.
                </li>
                <li>
                  <strong className="text-slate-800">Billing Information:</strong> Payments are processed via Lemon Squeezy (Merchant of Record). We do not collect or store full credit card numbers; we only receive transactional confirmation tokens, plan tier, and renewal timestamps.
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600" />
              3. How We Process Target Websites (Passive Scanning Policy)
            </h2>
            <p>
              When you submit a domain for auditing:
            </p>
            <div className="mt-3 p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2 text-xs sm:text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span>Our automated engine issues standard, polite HTTP \`GET\` and \`HEAD\` requests mimicking standard modern browsers.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span>We respect rate limits and terminate request hops to prevent origin server strain.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span>Private internal subnets (localhost, 127.0.0.1, 10.x, 192.168.x) and link-local cloud metadata endpoints are strictly blocked by our SSRF security guard.</span>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              4. Third-Party Service Providers
            </h2>
            <p className="mb-3">
              We partner with trusted enterprise service providers to operate our platform:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-slate-600 text-sm">
              <li><strong>Clerk Inc.:</strong> User identity, session tokens, and secure sign-in flows.</li>
              <li><strong>Lemon Squeezy:</strong> PCI-DSS compliant checkout and subscription management.</li>
              <li><strong>Google PageSpeed API:</strong> Public performance and Core Web Vitals scoring.</li>
              <li><strong>Groq & OpenRouter:</strong> Zero-retention AI inferencing for generating technical diagnosis fixes.</li>
              <li><strong>Supabase:</strong> Lead management and payment event auditing.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              5. AI Bots & Crawler Access Policy
            </h2>
            <p>
              GravityRank champions an open, indexable web for generative discovery. All public documentation, blog guides, and marketing materials on GravityRank are publicly crawlable by verified AI crawlers including GPTBot, ClaudeBot, and PerplexityBot under our explicit <a href="/robots.txt" className="text-emerald-600 underline font-medium">robots.txt</a> policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              6. Your Rights (GDPR & CCPA Compliance)
            </h2>
            <p className="mb-2">
              Depending on your location, you have statutory rights concerning your personal information:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li>The right to access and export your account data.</li>
              <li>The right to rectify inaccurate records.</li>
              <li>The right to complete erasure (the "Right to be Forgotten").</li>
              <li>The right to opt-out of marketing communications at any time.</li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, contact us at <span className="font-mono text-xs text-slate-800 bg-slate-100 px-2 py-1 rounded">privacy@gravityrank.com</span>.
            </p>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              7. Contact Us
            </h2>
            <p className="text-sm text-slate-500">
              For questions regarding this policy or our data practices, reach our security and privacy officers at <span className="text-emerald-700 font-semibold">legal@gravityrank.com</span>.
            </p>
          </section>

        </div>

      </main>

      <Footer />
    </div>
  );
}

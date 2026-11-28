import React, { useEffect } from 'react';
import StudioShell from '../components/StudioShell';
import { Shield, Lock, Eye, FileText, CheckCircle2 } from 'lucide-react';

export default function PrivacyPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Privacy Policy | GravityRank";
  }, []);

  return (
    <StudioShell allowScroll={true}>
      <main className="pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto text-white">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold uppercase tracking-wider mb-4">
            <Lock className="w-3.5 h-3.5 text-white" />
            Legal Documentation
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-zinc-400 text-sm">
            Last Updated: September 23, 2026 • Effective Immediately
          </p>
        </div>

        {/* Content Container */}
        <div className="bg-black/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl p-6 sm:p-12 space-y-10 text-zinc-300 text-sm sm:text-base leading-relaxed">
          
          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-white" />
              1. Introduction & Overview
            </h2>
            <p>
              At GravityRank (“we”, “our”, or “us”), we respect your privacy and are committed to protecting the personal data of our users and visitors. This Privacy Policy outlines how GravityRank collects, uses, and safeguards information when you visit our website (gravityrank.pages.dev) or utilize our Generative Engine Optimization (GEO) and technical SEO auditing platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-white" />
              2. Information We Collect
            </h2>
            <div className="space-y-3">
              <p>We collect information in three categories:</p>
              <ul className="list-disc pl-5 space-y-2 text-zinc-300">
                <li>
                  <strong className="text-white">Account Credentials:</strong> When you register via Clerk authentication, we securely receive your authenticated identifier (User ID), primary email address, and name. Passwords are never stored on our servers.
                </li>
                <li>
                  <strong className="text-white">Target Audit URLs:</strong> Web addresses entered into our scanning engine. We strictly fetch publicly accessible HTML, robots.txt, and sitemaps. We never request or require administrative CMS access, SSH keys, or private database credentials.
                </li>
                <li>
                  <strong className="text-white">Billing Information:</strong> Payments are processed via Lemon Squeezy (Merchant of Record). We do not collect or store full credit card numbers; we only receive transactional confirmation tokens, plan tier, and renewal timestamps.
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-white" />
              3. How We Process Target Websites (Passive Scanning Policy)
            </h2>
            <p>
              When you submit a domain for auditing:
            </p>
            <div className="mt-3 p-4 bg-white/5 border border-white/10 rounded-2xl space-y-2 text-xs sm:text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-white mt-0.5 flex-shrink-0" />
                <span>Our automated engine issues standard, polite HTTP GET and HEAD requests mimicking standard modern browsers.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-white mt-0.5 flex-shrink-0" />
                <span>We respect rate limits and terminate request hops to prevent origin server strain.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-white mt-0.5 flex-shrink-0" />
                <span>Private internal subnets (localhost, 127.0.0.1, 10.x, 192.168.x) and link-local cloud metadata endpoints are strictly blocked by our SSRF security guard.</span>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">
              4. Third-Party Service Providers
            </h2>
            <p className="mb-3">
              We partner with trusted enterprise service providers to operate our platform:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-zinc-300 text-sm">
              <li><strong className="text-white">Clerk Inc.:</strong> User identity, session tokens, and secure sign-in flows.</li>
              <li><strong className="text-white">Lemon Squeezy:</strong> PCI-DSS compliant checkout and subscription management.</li>
              <li><strong className="text-white">Google PageSpeed API:</strong> Public performance and Core Web Vitals scoring.</li>
              <li><strong className="text-white">Groq & OpenRouter:</strong> Zero-retention AI inferencing for generating technical diagnosis fixes.</li>
              <li><strong className="text-white">Supabase:</strong> Lead management and payment event auditing.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">
              5. AI Bots & Crawler Access Policy
            </h2>
            <p>
              GravityRank champions an open, indexable web for generative discovery. All public documentation, blog guides, and marketing materials on GravityRank are publicly crawlable by verified AI crawlers including GPTBot, ClaudeBot, and PerplexityBot under our explicit <a href="/robots.txt" className="text-white underline font-medium">robots.txt</a> policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">
              6. Your Rights (GDPR & CCPA Compliance)
            </h2>
            <p className="mb-2">
              Depending on your location, you have statutory rights concerning your personal information:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-300 text-sm">
              <li>The right to access and export your account data.</li>
              <li>The right to rectify inaccurate records.</li>
              <li>The right to complete erasure (the "Right to be Forgotten").</li>
              <li>The right to opt-out of marketing communications at any time.</li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, contact us at <span className="font-mono text-xs text-white bg-white/10 px-2.5 py-1 rounded-md">privacy@gravityrank.com</span>.
            </p>
          </section>

          <section className="pt-6 border-t border-white/10">
            <h2 className="text-lg font-bold text-white mb-2">
              7. Contact Us
            </h2>
            <p className="text-sm text-zinc-400">
              For questions regarding this policy or our data practices, reach our security and privacy officers at <span className="text-white font-semibold">legal@gravityrank.com</span>.
            </p>
          </section>

        </div>

      </main>
    </StudioShell>
  );
}

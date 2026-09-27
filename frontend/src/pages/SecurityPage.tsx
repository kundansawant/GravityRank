import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';
import { 
  ShieldCheck, 
  Lock, 
  Bot, 
  Server, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Cpu
} from 'lucide-react';

export default function SecurityPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Security Architecture & Bot Access Policy | GravityRank";
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-200 text-slate-800 relative">
      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 pt-32 pb-24 px-6 lg:px-12 max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Infrastructure & Threat Model
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            Security Architecture & Bot Governance
          </h1>
          <p className="mt-4 text-slate-600 text-base sm:text-lg max-w-2xl mx-auto">
            How GravityRank secures user identity, insulates automated network scans, and governs AI crawler access across our global infrastructure.
          </p>
        </div>

        {/* Highlight Architecture Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-md shadow-slate-900/5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">SSRF Defense Shield</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every target audit URL is resolved via isolated socket resolution before any HTTP connection is established, blocking private subnets and cloud metadata endpoints.
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-md shadow-slate-900/5">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 mb-4">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">AI Crawler Governance</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Public pages, blogs, and documentation are open to verified LLMs (GPTBot, ClaudeBot, PerplexityBot) while private user dashboards remain strictly restricted.
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/80 p-6 shadow-md shadow-slate-900/5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 mb-4">
              <Key className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Asymmetric Clerk JWKS</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Zero shared secrets. Identity verification uses cached public RSA keys (RS256) straight from Clerk’s cryptographic signing endpoints.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-8 sm:p-12 space-y-12 text-slate-600 text-sm sm:text-base leading-relaxed">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
              <Server className="w-6 h-6 text-emerald-600" />
              1. Server-Side Request Forgery (SSRF) Protection
            </h2>
            <p className="mb-4">
              Because GravityRank accepts target URLs for scanning, our backend enforces a multi-tier defense against SSRF attacks:
            </p>
            <div className="bg-slate-900 text-slate-200 rounded-2xl p-5 font-mono text-xs overflow-x-auto space-y-1 mb-4">
              <div className="text-emerald-400"># Enforced blocked ranges in backend/services/security.py</div>
              <div>BLOCKED_IPS = &#123;"169.254.169.254", "169.254.170.2", "fd00:ec2::254"&#125;</div>
              <div>BLOCKED_HOSTNAMES = &#123;"localhost", "127.0.0.1", "0.0.0.0", "::1", "metadata.google.internal"&#125;</div>
              <div>is_private_subnet_check(ip) -&gt; Reject with HTTP 400 Bad Request</div>
            </div>
            <p className="text-xs text-slate-500">
              Scans to internal services, AWS EC2/ECS metadata endpoints, GCP internal networks, or Docker containers are blocked before network dispatch.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
              <Bot className="w-6 h-6 text-emerald-600" />
              2. AI Bot Accessibility & Crawler Governance
            </h2>
            <p className="mb-4">
              To practice what we preach, GravityRank provides full crawlability to all premier Generative AI crawlers for indexable educational and product materials.
            </p>

            <div className="border border-slate-200 rounded-2xl overflow-hidden mb-6">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 font-semibold text-xs text-slate-700 flex justify-between items-center">
                <span>Robots.txt Directive Matrix</span>
                <a href="/robots.txt" target="_blank" rel="noreferrer" className="text-emerald-600 hover:underline inline-flex items-center gap-1">
                  View Live robots.txt <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="grid grid-cols-3 p-3 font-semibold text-slate-500 bg-slate-50/50">
                  <span>Crawler Name</span>
                  <span>Public Content (/, /blog/*)</span>
                  <span>Private Areas (/dashboard/*)</span>
                </div>
                {[
                  { name: "GPTBot (OpenAI)", public: "Allowed", private: "Disallowed" },
                  { name: "OAI-SearchBot (ChatGPT Search)", public: "Allowed", private: "Disallowed" },
                  { name: "ClaudeBot (Anthropic)", public: "Allowed", private: "Disallowed" },
                  { name: "PerplexityBot (Perplexity)", public: "Allowed", private: "Disallowed" },
                  { name: "Google-Extended (Gemini)", public: "Allowed", private: "Disallowed" },
                  { name: "Googlebot / Bingbot", public: "Allowed", private: "Disallowed" }
                ].map((row) => (
                  <div key={row.name} className="grid grid-cols-3 p-3 items-center">
                    <span className="font-medium text-slate-800">{row.name}</span>
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {row.public}
                    </span>
                    <span className="text-slate-400 font-mono">
                      {row.private}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-200/80 rounded-2xl text-xs text-amber-900 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-800">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Bot Rate Protection & Crawler Budget Policy
              </div>
              <p>
                To prevent aggressive scrapers from exhausting compute resources, we employ SlowAPI token-bucket rate limiting alongside edge CDN caching with a 1-hour TTL for identical audit domains.
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
              <Cpu className="w-6 h-6 text-emerald-600" />
              3. Transport Security & Hardened HTTP Headers
            </h2>
            <p className="mb-3">
              GravityRank enforces strict security headers on every response:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <li className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 font-mono">
                <span className="font-bold text-slate-800 block">Strict-Transport-Security</span>
                max-age=31536000; includeSubDomains
              </li>
              <li className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 font-mono">
                <span className="font-bold text-slate-800 block">X-Frame-Options</span>
                DENY (Clickjacking mitigation)
              </li>
              <li className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 font-mono">
                <span className="font-bold text-slate-800 block">X-Content-Type-Options</span>
                nosniff (MIME sniffing prevention)
              </li>
              <li className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 font-mono">
                <span className="font-bold text-slate-800 block">Permissions-Policy</span>
                camera=(), microphone=(), geolocation=()
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="pt-6 border-t border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              4. Responsible Disclosure Program
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              We welcome security researchers and ethical hackers who discover potential vulnerabilities in GravityRank. If you identify a security issue, please notify our engineering team responsibly.
            </p>
            <div className="p-4 bg-slate-100 rounded-xl inline-block text-xs font-mono text-slate-800">
              Security Contact: <span className="font-bold text-emerald-700">security@gravityrank.com</span>
            </div>
          </section>

        </div>

      </main>

      <Footer />
    </div>
  );
}

import React, { useEffect } from 'react';
import StudioShell from '../components/StudioShell';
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
    <StudioShell allowScroll={true}>
      <main className="pt-28 pb-20 px-4 sm:px-6 max-w-5xl mx-auto text-white">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-white" />
            Infrastructure & Threat Model
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Security Architecture & Bot Governance
          </h1>
          <p className="mt-4 text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto">
            How GravityRank secures user identity, insulates automated network scans, and governs AI crawler access across our global infrastructure.
          </p>
        </div>

        {/* Highlight Architecture Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-10">
          <div className="bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 shadow-xl">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">SSRF Defense Shield</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Every target audit URL is resolved via isolated socket resolution before any HTTP connection is established, blocking private subnets and cloud metadata endpoints.
            </p>
          </div>

          <div className="bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 shadow-xl">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white mb-4">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">AI Crawler Governance</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Public pages, blogs, and documentation are open to verified LLMs (GPTBot, ClaudeBot, PerplexityBot) while private user dashboards remain strictly restricted.
            </p>
          </div>

          <div className="bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 shadow-xl">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white mb-4">
              <Key className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Asymmetric Clerk JWKS</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Zero shared secrets. Identity verification uses cached public RSA keys (RS256) straight from Clerk’s cryptographic signing endpoints.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="bg-black/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl p-6 sm:p-12 space-y-12 text-zinc-300 text-sm sm:text-base leading-relaxed">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Server className="w-6 h-6 text-white" />
              1. Server-Side Request Forgery (SSRF) Protection
            </h2>
            <p className="mb-4">
              Because GravityRank accepts target URLs for scanning, our backend enforces a multi-tier defense against SSRF attacks:
            </p>
            <div className="bg-black/80 border border-white/15 text-zinc-300 rounded-2xl p-5 font-mono text-xs overflow-x-auto space-y-1 mb-4">
              <div className="text-zinc-500"># Enforced blocked ranges in backend/services/security.py</div>
              <div>BLOCKED_IPS = &#123;"169.254.169.254", "169.254.170.2", "fd00:ec2::254"&#125;</div>
              <div>BLOCKED_HOSTNAMES = &#123;"localhost", "127.0.0.1", "0.0.0.0", "::1", "metadata.google.internal"&#125;</div>
              <div>is_private_subnet_check(ip) -&gt; Reject with HTTP 400 Bad Request</div>
            </div>
            <p className="text-xs text-zinc-400">
              Scans to internal services, AWS EC2/ECS metadata endpoints, GCP internal networks, or Docker containers are blocked before network dispatch.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Bot className="w-6 h-6 text-white" />
              2. AI Bot Accessibility & Crawler Governance
            </h2>
            <p className="mb-4">
              To practice what we preach, GravityRank provides full crawlability to all premier Generative AI crawlers for indexable educational and product materials.
            </p>

            <div className="border border-white/15 rounded-2xl overflow-hidden mb-6">
              <div className="bg-white/5 px-4 py-3 border-b border-white/10 font-semibold text-xs text-white flex justify-between items-center">
                <span>Robots.txt Directive Matrix</span>
                <a href="/robots.txt" target="_blank" rel="noreferrer" className="text-white hover:underline inline-flex items-center gap-1">
                  View Live robots.txt <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="divide-y divide-white/5 text-xs">
                <div className="grid grid-cols-3 p-3 font-semibold text-zinc-400 bg-white/5">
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
                    <span className="font-medium text-white">{row.name}</span>
                    <span className="text-white font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" /> {row.public}
                    </span>
                    <span className="text-zinc-500 font-mono">
                      {row.private}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-amber-200">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                Bot Rate Protection & Crawler Budget Policy
              </div>
              <p>
                To prevent aggressive scrapers from exhausting compute resources, we employ SlowAPI token-bucket rate limiting alongside edge CDN caching with a 1-hour TTL for identical audit domains.
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Cpu className="w-6 h-6 text-white" />
              3. Transport Security & Hardened HTTP Headers
            </h2>
            <p className="mb-3">
              GravityRank enforces strict security headers on every response:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <li className="p-3 bg-white/5 rounded-xl border border-white/10 font-mono">
                <span className="font-bold text-white block">Strict-Transport-Security</span>
                max-age=31536000; includeSubDomains
              </li>
              <li className="p-3 bg-white/5 rounded-xl border border-white/10 font-mono">
                <span className="font-bold text-white block">X-Frame-Options</span>
                DENY (Clickjacking mitigation)
              </li>
              <li className="p-3 bg-white/5 rounded-xl border border-white/10 font-mono">
                <span className="font-bold text-white block">X-Content-Type-Options</span>
                nosniff (MIME sniffing prevention)
              </li>
              <li className="p-3 bg-white/5 rounded-xl border border-white/10 font-mono">
                <span className="font-bold text-white block">Permissions-Policy</span>
                camera=(), microphone=(), geolocation=()
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="pt-6 border-t border-white/10">
            <h2 className="text-xl font-bold text-white mb-3">
              4. Responsible Disclosure Program
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-4">
              We welcome security researchers and ethical hackers who discover potential vulnerabilities in GravityRank. If you identify a security issue, please notify our engineering team responsibly.
            </p>
            <div className="p-4 bg-white/5 border border-white/10 rounded-xl inline-block text-xs font-mono text-zinc-300">
              Security Contact: <span className="font-bold text-white">security@gravityrank.com</span>
            </div>
          </section>

        </div>

      </main>
    </StudioShell>
  );
}

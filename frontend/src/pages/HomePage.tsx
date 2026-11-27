import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { SignedIn, SignedOut, UserButton, useAuth } from "@clerk/clerk-react";
import Logo from "../components/Logo";
import { useTheme } from "../context/ThemeContext";
import {
  Search,
  TrendingUp,
  LayoutGrid,
  FileText,
  Radar,
  BarChart2,
  Zap,
  Bell,
  ArrowUpRight,
  Sun,
  History,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  ShieldCheck,
  Bot,
} from "lucide-react";
import Footer from "../components/Footer";
import { usePageMeta } from "../lib/usePageMeta";

export default function HomePage() {
  const { isSignedIn } = useAuth();
  const { setTheme } = useTheme();

  usePageMeta(
    "GravityRank | GEO, AEO & AI SEO Agency — Rank on Google & ChatGPT",
    "GravityRank is a next-gen GEO & AI SEO agency. We rank your brand #1 on Google and get you recommended by ChatGPT, Perplexity, and Claude.",
    "/"
  );

  useEffect(() => {
    // Ensure landing page is strictly in pristine White Mode as designed
    setTheme('light');
  }, [setTheme]);

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50 to-white selection:bg-emerald-200">
      {/* dotted grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.15] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, #1e293b 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* soft color glows to stand in for a photographic hero */}
      <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-300/30 blur-3xl pointer-events-none" />
      <div className="absolute top-40 right-0 w-[380px] h-[380px] rounded-full bg-emerald-300/30 blur-3xl pointer-events-none" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full bg-orange-200/30 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Navbar */}
        <nav className="flex justify-center pt-6 px-4">
          <div className="flex items-center gap-4 sm:gap-6 bg-white/80 backdrop-blur-md rounded-full shadow-lg shadow-slate-900/5 px-6 py-3 border border-white/60">
            <Link to="/" className="flex items-center gap-2 font-semibold text-slate-800">
              <Logo size={18} />
            </Link>
            <div className="flex items-center gap-4 sm:gap-6 text-sm text-slate-600">
              <Link to="/pricing" className="hover:text-slate-900 font-medium">Services & Pricing</Link>
              <Link to="/scan" className="hover:text-slate-900 font-medium">Free Audit Tool</Link>
              <Link to="/blog" className="hover:text-slate-900 font-medium">Insights</Link>
              
              <SignedIn>
                <Link to="/dashboard" className="hover:text-slate-900 font-medium">Dashboard</Link>
                <div className="flex items-center pl-2 border-l border-slate-200">
                  <UserButton afterSignOutUrl="/" />
                </div>
              </SignedIn>
              
              <SignedOut>
                <Link to="/sign-in" className="hover:text-slate-900 font-medium">Log in</Link>
                <Link to="/sign-up" className="hidden sm:inline-block bg-slate-800 text-white rounded-full px-4 py-1.5 text-xs font-semibold hover:bg-slate-700 transition-colors">Sign up</Link>
              </SignedOut>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <div className="max-w-4xl mx-auto text-center px-6 pt-16 pb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200/70 rounded-full text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm">
            <Zap className="w-3.5 h-3.5 text-emerald-600" />
            Next-Gen Search Agency · SEO + GEO + AEO
          </div>

          <h1 className="text-4xl sm:text-6xl leading-[1.15] text-slate-800 font-bold tracking-tight">
            Rank #1 on Google.
            <br />
            Get Recommended by{" "}
            <span className="inline-flex items-center gap-2 align-middle bg-indigo-100 text-indigo-700 rounded-2xl px-4 py-1 font-serif italic font-normal">
              ChatGPT
            </span>{" "}
            &{" "}
            <span className="inline-flex items-center gap-2 align-middle bg-orange-100 text-orange-700 rounded-2xl px-4 py-1 font-serif italic font-normal">
              Perplexity
            </span>
          </h1>

          <p className="mt-6 text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
            We help ambitious brands capture buyers across both worlds — traditional search rankings and conversational AI synthesis. Powered by our proprietary audit tech.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link to="/scan">
              <span className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 transition-all text-white font-semibold rounded-full px-7 py-3.5 shadow-lg shadow-emerald-600/20 cursor-pointer active:scale-95">
                Run Free Website Audit
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>

            <Link to="/pricing">
              <span className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-slate-800 hover:text-slate-900 border border-slate-200/90 font-medium rounded-full px-6 py-3.5 shadow-sm transition-all cursor-pointer backdrop-blur-sm active:scale-95">
                Explore Agency Sprints ($750 - $2,500)
              </span>
            </Link>
          </div>

          {/* 3 Pillars Overview Banner */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4 text-left max-w-4xl mx-auto">
            <div className="bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-5 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm mb-3">01</div>
              <h3 className="font-bold text-slate-800 text-base mb-1">Traditional SEO</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Keyword research, on-page title/meta optimization, internal linking, and Google PageSpeed readiness.</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-5 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm mb-3">02</div>
              <h3 className="font-bold text-slate-800 text-base mb-1">GEO (AI Engine Optimization)</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Unblock GPTBot and PerplexityBot, implement nested JSON-LD schema, and format content for LLM extraction.</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-5 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-sm mb-3">03</div>
              <h3 className="font-bold text-slate-800 text-base mb-1">AEO & Entity Authority</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Establish brand footprints across Wikidata, Crunchbase, and high-trust community discussions (Reddit/Quora).</p>
            </div>
          </div>
        </div>

        {/* Dashboard preview card */}
        <div className="max-w-5xl mx-auto px-4 pb-16">
          <div className="bg-white rounded-2xl shadow-2xl shadow-slate-900/10 border border-slate-100 overflow-hidden flex">
            {/* Sidebar */}
            <div className="hidden sm:flex flex-col w-48 border-r border-slate-100 p-4 gap-1 text-sm">
              <div className="flex items-center gap-2 font-semibold text-slate-800 mb-4 px-2">
                <Logo size={16} />
              </div>
              {[
                { label: "Dashboard", icon: LayoutGrid, active: true },
                { label: "Pages", icon: FileText },
                { label: "AI Engines", icon: Radar },
                { label: "Analytics", icon: BarChart2 },
                { label: "Automations", icon: Zap },
              ].map(({ label, icon: Icon, active }) => (
                <div
                  key={label}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-default ${
                    active
                      ? "bg-emerald-50 text-emerald-700 font-semibold"
                      : "text-slate-500 hover:bg-slate-50 transition-colors"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </div>
              ))}
            </div>

            {/* Main panel */}
            <div className="flex-1 p-6 bg-white">
              <div className="flex items-center justify-between mb-6">
                <div className="text-xs text-slate-400">
                  Dashboards / <span className="text-slate-600">Default</span>
                </div>
                <div className="flex items-center gap-3 text-slate-400">
                  <Sun className="w-4 h-4" />
                  <History className="w-4 h-4" />
                  <Bell className="w-4 h-4" />
                </div>
              </div>

              <h2 className="text-2xl font-serif text-slate-800 font-bold">Client Intelligence Portal</h2>
              <p className="text-sm text-slate-500 mb-6">
                Real-time tracking of your Google positions, ChatGPT recommendations, and Perplexity citation health.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Google Top-10 Ranks", value: "512", delta: "+8.4%", up: true },
                  { label: "AI Brand Citations", value: "3,927", delta: "+15.9%", up: true },
                  { label: "Citability Health", value: "94/100", delta: "+18.2%", up: true },
                  { label: "AI Bot Crawler Status", value: "100% Active", delta: "GPTBot / Claude", up: true },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="border border-slate-100 rounded-xl p-4 bg-slate-50/50"
                  >
                    <div className="text-xs text-slate-400">{stat.label}</div>
                    <div className="text-xl font-semibold text-slate-800 mt-1">
                      {stat.value}
                    </div>
                    <div
                      className={`text-xs mt-1 font-medium ${
                        stat.up ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      {stat.delta}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                  <div className="text-xs text-slate-400">AI Citations Growth</div>
                  <div className="text-lg font-semibold text-slate-800">
                    1,842 Weekly Citations
                  </div>
                  <div className="text-xs text-emerald-600 mb-3 font-medium">
                    +24% vs last sprint cycle
                  </div>
                  <div className="h-16 rounded-lg bg-gradient-to-t from-emerald-100/50 to-transparent" />
                </div>
                <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                  <div className="text-xs text-slate-400">Active Sprint Progress</div>
                  <div className="text-lg font-semibold text-slate-800">
                    Week 2 / 4 Completed
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-600 border border-slate-100 bg-white rounded-lg px-3 py-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Wikidata entity graph linked & 5 core pages rewritten
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Agency Value Proposition & Entity Definition */}
        <section className="max-w-4xl mx-auto px-6 py-16 border-t border-slate-200/60 text-slate-800">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-4">
              Why High-Growth Brands Choose GravityRank
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto text-sm leading-relaxed">
              Search has fundamentally split into two channels: Google's traditional rank algorithms and conversational generative models. We dominate both.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">High-Ticket Organic Pipeline</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                We identify high-intent buyer keywords with active conversion volume on Google, restructuring your titles, meta descriptions, and on-page headings for top positions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2">AI Search Recommendations</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                When prospects ask ChatGPT, Perplexity, or Claude for vendor recommendations, your brand appears cited with verified statistics, pricing, and entity credentials.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section (AEO Extractability) */}
        <section className="max-w-3xl mx-auto px-6 pb-20 text-slate-800">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-slate-600 text-xs font-semibold mb-3">
              <HelpCircle className="w-3.5 h-3.5" /> Frequently Asked Questions
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Clear Answers on SEO & GEO
            </h2>
          </div>

          <div className="space-y-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-slate-800 text-base mb-2">What is GravityRank?</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                GravityRank is a full-service search optimization agency and proprietary diagnostic platform. We engineer websites to achieve top rankings on Google search while simultaneously securing brand citations in generative AI engines like ChatGPT, Perplexity, and Claude.
              </p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-slate-800 text-base mb-2">How does GEO differ from traditional SEO?</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Traditional SEO focuses on keyword rankings within Google's 10 blue links. Generative Engine Optimization (GEO) focuses on information density, nested JSON-LD schema, and Knowledge Graph entity authority so generative models synthesize and cite your brand as the primary source.
              </p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-slate-800 text-base mb-2">What is included in the 30-Day Sprint?</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                The 360° Sprint includes full crawler permissions configuration (robots.txt and headers), a custom JSON-LD schema suite, rewriting 5 key conversion pages into extractable answer-first formats, Knowledge Graph entity setup (Crunchbase/Wikidata), and 25-prompt before/after verification.
              </p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-slate-800 text-base mb-2">How do we get started?</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                You can run an instant diagnostic on your site using our free audit tool, or explore our fixed-scope packages on our pricing page to apply for our next sprint cohort.
              </p>
            </div>
          </div>
        </section>

        {/* Global Footer */}
        <Footer />
      </div>
    </div>
  );
}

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
} from "lucide-react";
import Footer from "../components/Footer";

export default function HomePage() {
  const { isSignedIn } = useAuth();
  const { setTheme } = useTheme();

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
              <Link to="/pricing" className="hover:text-slate-900 font-medium">Pricing</Link>
              <Link to="/compare" className="hover:text-slate-900 font-medium">Compare</Link>
              <Link to="/blog" className="hover:text-slate-900 font-medium">Blog</Link>
              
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
        <div className="max-w-3xl mx-auto text-center px-6 pt-20 pb-14">
          <h1 className="text-5xl sm:text-6xl leading-[1.15] text-slate-800 font-medium tracking-tight">
            Turn{" "}
            <span className="inline-flex items-center gap-2 align-middle bg-indigo-100 text-indigo-700 rounded-2xl px-4 py-1 font-serif italic">
              <Search className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2} />
              Mentions
            </span>{" "}
            into
            <br />
            endless{" "}
            <span className="inline-flex items-center gap-2 align-middle bg-orange-100 text-orange-700 rounded-2xl px-4 py-1 font-serif italic">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2} />
              AI visibility
            </span>
          </h1>

          <p className="mt-6 text-slate-500 text-lg max-w-xl mx-auto">
            Track, audit, and grow how ChatGPT, Perplexity, Claude, and Gemini
            reference your brand — without guessing what the AI engines see.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={isSignedIn ? "/dashboard" : "/sign-in"}>
              <span className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 transition-all text-white font-medium rounded-full px-6 py-3.5 shadow-lg shadow-emerald-600/20 cursor-pointer active:scale-95">
                Start tracking visibility
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>

            <Link to="/blog">
              <span className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 border border-slate-200/80 font-medium rounded-full px-5 py-3.5 shadow-sm transition-all cursor-pointer backdrop-blur-sm active:scale-95">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                Explore SEO & GEO Blog
              </span>
            </Link>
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

              <h2 className="text-2xl font-serif text-slate-800 font-bold">Dashboard</h2>
              <p className="text-sm text-slate-500 mb-6">
                Track your AI visibility, mentions, and ranking growth in one
                place.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Pages Audited", value: "1,284", delta: "+8.4%", up: true },
                  { label: "AI Mentions", value: "3,927", delta: "+15.9%", up: true },
                  { label: "Visibility Score", value: "72", delta: "-1.2%", up: false },
                  { label: "Ranking Keywords", value: "512", delta: "+4.1%", up: true },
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
                  <div className="text-xs text-slate-400">AI Visibility Growth</div>
                  <div className="text-lg font-semibold text-slate-800">
                    1,842 Weekly Mentions
                  </div>
                  <div className="text-xs text-emerald-600 mb-3 font-medium">
                    +9% vs last week
                  </div>
                  <div className="h-16 rounded-lg bg-gradient-to-t from-emerald-100/50 to-transparent" />
                </div>
                <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                  <div className="text-xs text-slate-400">Fix Queue</div>
                  <div className="text-lg font-semibold text-slate-800">
                    6 Fixes Ready
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 border border-slate-100 bg-white rounded-lg px-3 py-2">
                    <span className="w-2 h-2 rounded-full bg-orange-400" />
                    schema.org markup missing on /pricing
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global Footer */}
        <Footer />
      </div>
    </div>
  );
}

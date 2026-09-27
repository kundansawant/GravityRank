"use client";
import React, { useState, useEffect } from 'react';
import { Bot, Sparkles, FileCode, Globe, Hourglass } from 'lucide-react';

export default function HeroGraphic() {
  const [activeNode, setActiveNode] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveNode((prev) => (prev + 1) % 3);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full max-w-[500px] h-[480px] bg-transparent overflow-hidden group mt-2 mx-auto">
       {/* Background Grid */}
       <div className="absolute inset-[-50px] bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_20%,transparent_100%)]"></div>
       
       {/* Floating Trigger - Pulses when first node is active */}
       <div className="absolute top-[12%] left-[2%] bg-[#111113] border border-[#2A2E37] text-white/90 font-mono text-[11px] px-3.5 py-2.5 z-20 rounded-lg flex items-center gap-2 hover:border-white/20 transition-colors duration-300">
          <span className="text-[#8B5CF6] font-bold">$</span> gravityrank audit acme.dev
       </div>

       {/* Connecting Line - Animated dashed line */}
       <svg className="absolute top-[12%] left-[2%] w-[200px] h-[100px] z-10 pointer-events-none" style={{ overflow: 'visible' }}>
          <path 
            d="M 120,40 L 120,76" 
            fill="none" 
            stroke="#8B5CF6" 
            strokeWidth="1.5" 
            strokeDasharray="4" 
            className="animate-[dash_20s_linear_infinite]" 
          />
       </svg>

       {/* Main Dashboard Area - Scaled down to prevent overflow */}
       <div className="absolute top-[26%] left-[16%] w-[420px] bg-[#07080a] border border-[#2A2E37] z-20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-xl overflow-hidden">
          
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-[#2A2E37] flex items-center justify-between bg-[#0b0c0f]">
            <div className="flex items-center gap-2.5">
              <span className="text-[9px] uppercase tracking-widest text-white/30 font-mono font-bold">Domain:</span>
              <span className="font-mono text-xs text-white/80 font-bold">acme.dev</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse"></div>
              <span className="text-[8px] uppercase font-mono text-green-400 font-bold tracking-widest">LIVE</span>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="p-5 grid grid-cols-2 gap-3">
            
            {/* Card 1: AI Crawler Access */}
            <div className={`p-5 border rounded-lg flex flex-col justify-between h-[96px] transition-all duration-300 ${
              activeNode === 0 ? 'border-blue-500 bg-blue-500/[0.03]' : 'border-[#2A2E37] bg-[#0c0e12]'
            }`}>
              <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest">
                <span className="flex items-center gap-1.5 text-white/40">
                  <Bot size={12} className="text-blue-400" /> Crawlers
                </span>
                {activeNode === 0 && (
                  <span className="w-1.5 h-1.5 rounded-full border border-blue-400 animate-spin border-t-transparent"></span>
                )}
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {activeNode === 0 ? (
                  <span className="text-blue-400 animate-pulse text-xs font-semibold">Scanning</span>
                ) : (
                  <span className="text-green-400 text-sm font-black">Allowed</span>
                )}
              </div>
            </div>

            {/* Card 2: AI Citability */}
            <div className={`p-5 border rounded-lg flex flex-col justify-between h-[96px] transition-all duration-300 ${
              activeNode === 1 ? 'border-[#8B5CF6] bg-[#8B5CF6]/[0.03]' : 'border-[#2A2E37] bg-[#0c0e12]'
            }`}>
              <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest">
                <span className="flex items-center gap-1.5 text-white/40">
                  <Sparkles size={12} className="text-purple-400" /> Citability
                </span>
                {activeNode === 1 && (
                  <span className="w-1.5 h-1.5 rounded-full border border-purple-400 animate-spin border-t-transparent"></span>
                )}
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {activeNode === 1 ? (
                  <span className="text-purple-400 animate-pulse text-xs font-semibold">Scoring</span>
                ) : (
                  <span className="text-purple-400 text-sm font-black">88%</span>
                )}
              </div>
            </div>

            {/* Card 3: Schema Markup */}
            <div className={`p-5 border rounded-lg flex flex-col justify-between h-[96px] transition-all duration-300 ${
              activeNode === 2 ? 'border-green-500 bg-green-500/[0.03]' : 'border-[#2A2E37] bg-[#0c0e12]'
            }`}>
              <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest">
                <span className="flex items-center gap-1.5 text-white/40">
                  <FileCode size={12} className="text-green-400" /> Schema
                </span>
                {activeNode === 2 && (
                  <span className="w-1.5 h-1.5 rounded-full border border-green-400 animate-spin border-t-transparent"></span>
                )}
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {activeNode === 2 ? (
                  <span className="text-green-400 animate-pulse text-xs font-semibold">Checking</span>
                ) : (
                  <span className="text-green-400 text-sm font-black">Valid</span>
                )}
              </div>
            </div>

            {/* Card 4: GEO Score */}
            <div className={`p-5 border rounded-lg flex flex-col justify-between h-[96px] transition-all duration-300 ${
              activeNode === 2 ? 'border-[#00b4d8] bg-[#00b4d8]/[0.03]' : 'border-[#2A2E37] bg-[#0c0e12]'
            }`}>
              <div className="flex items-center gap-1.5 text-white/40 text-[9px] font-mono uppercase tracking-widest">
                <Globe size={12} className="text-[#00b4d8]" /> GEO Score
              </div>
              <div className="text-sm font-bold text-white mt-1 flex items-baseline gap-1">
                <span className="text-white text-base font-black">94</span>
                <span className="text-[10px] text-white/30">/ 100</span>
              </div>
            </div>

          </div>
       </div>

       {/* Inject SVG Keyframe Animations */}
       <style dangerouslySetInnerHTML={{__html: `
        @keyframes dash {
          to {
            stroke-dashoffset: -100;
          }
        }
       `}} />
    </div>
  );
}

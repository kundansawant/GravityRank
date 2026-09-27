import React from 'react';

export interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

export function LogoIcon({ 
  size = 24, 
  className = '' 
}: { 
  size?: number; 
  className?: string; 
}) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      width={size} 
      height={size} 
      fill="none"
      className={`shrink-0 transition-transform duration-200 group-hover:scale-105 ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <path 
        d="M 68 30 A 32 32 0 1 0 78 50 L 50 50" 
        stroke="currentColor"
        strokeWidth="15" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className="text-[#15a350] dark:text-[#22c55e]"
      />
    </svg>
  );
}

export default function Logo({
  size = 24,
  showWordmark = true,
  className = '',
  wordmarkClassName = ''
}: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 font-semibold select-none group cursor-pointer ${className}`}>
      <LogoIcon size={size} />
      {showWordmark && (
        <span className={`text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 transition-colors ${wordmarkClassName}`}>
          Gravity<span className="font-semibold text-emerald-600 dark:text-emerald-400">Rank</span>
        </span>
      )}
    </div>
  );
}

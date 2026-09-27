"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav 
      className={`fixed top-0 w-full z-50 transition-all duration-300 h-20 flex items-center ${
        isScrolled 
          ? 'bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-md shadow-slate-900/5' 
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 w-full flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center text-slate-800">
          <Logo size={20} />
        </Link>
        
        {/* Navigation & Auth Cluster */}
        <div className="flex items-center gap-6 lg:gap-8">
          {/* Navigation Links with instant prefetching */}
          <div className="flex items-center gap-6 lg:gap-8 text-sm text-slate-600">
            <Link 
              href="/pricing" 
              className="font-medium hover:text-slate-900 transition-colors"
            >
              Pricing
            </Link>
            <Link 
              href="/compare" 
              className="font-medium hover:text-slate-900 transition-colors"
            >
              Compare
            </Link>
            <SignedIn>
              <Link 
                href="/dashboard" 
                className="font-medium hover:text-slate-900 transition-colors"
              >
                Dashboard
              </Link>
            </SignedIn>
          </div>

          {/* Subtle Vertical Divider */}
          <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>

          {/* Auth Action Buttons */}
          <div className="flex items-center gap-3">
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
            <SignedOut>
              <Link 
                href="/sign-in"
                className="px-4 py-2 text-slate-600 hover:text-slate-900 text-sm font-semibold transition-colors"
              >
                Log in
              </Link>

              <Link 
                href="/sign-up"
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-full shadow transition-all active:scale-95"
              >
                Sign up
              </Link>
            </SignedOut>
          </div>
        </div>
      </div>
    </nav>
  );
}

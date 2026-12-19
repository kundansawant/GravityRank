import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { signInHref } from '../lib/authRedirect';
import { useAuth } from '@clerk/clerk-react';
import DashboardSidebar from './DashboardSidebar';

export default function DashboardLayout({ children }: { children?: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) {
    const redirectUrl = `${location.pathname}${location.search}`;
    return <Navigate to={signInHref(redirectUrl)} replace />;
  }

  return (
    <div className="flex min-h-screen bg-black text-white selection:bg-zinc-700 relative">
      {/* Background Video */}
      <div className="fixed inset-0 bg-black overflow-hidden z-0 pointer-events-none" aria-hidden="true">
        <video
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          style={{ transform: 'translateZ(0)', willChange: 'transform' }}
          autoPlay
          muted
          loop
          playsInline
        >
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4"
            type="video/mp4"
          />
        </video>
        <div className="absolute inset-0 bg-black/85 backdrop-blur-[1px]" />
      </div>

      <DashboardSidebar />

      <main className="flex-1 pt-14 md:pt-0 md:ml-64 min-h-screen relative z-10 overflow-x-hidden">
        <div className="relative z-10 w-full min-h-full">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}

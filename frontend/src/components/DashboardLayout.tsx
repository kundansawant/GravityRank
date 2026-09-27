import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import DashboardSidebar from './DashboardSidebar';

export default function DashboardLayout({ children }: { children?: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sky-50/50">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)] transition-colors duration-200 selection:bg-emerald-200">
      <DashboardSidebar />
      <main className="flex-1 ml-64 min-h-screen relative animate-page-in overflow-hidden">
        {/* Universal Dotted Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.12] dark:opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        {/* Soft atmospheric color glows */}
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-300/20 dark:bg-emerald-950/20 blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-0 w-[380px] h-[380px] rounded-full bg-emerald-300/20 dark:bg-emerald-900/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-1/3 w-[500px] h-[300px] rounded-full bg-orange-200/20 dark:bg-[#12241A]/30 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 w-full min-h-full">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}

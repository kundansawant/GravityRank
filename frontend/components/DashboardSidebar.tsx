"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { 
  LayoutDashboard, 
  Search, 
  History, 
  Zap, 
  User,
  CreditCard
} from 'lucide-react';
import { useUser } from '@clerk/nextjs';

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const [userName, setUserName] = useState('Explorer');
  const [userAvatar, setUserAvatar] = useState('https://api.dicebear.com/7.x/bottts/svg?seed=astronaut');
  const [userRole, setUserRole] = useState('SEO Specialist');

  const loadProfile = () => {
    const savedName = localStorage.getItem('gravityrank_user_name') || 'Explorer';
    const savedAvatar = localStorage.getItem('gravityrank_user_avatar') || 'https://api.dicebear.com/7.x/bottts/svg?seed=astronaut';
    const savedRole = localStorage.getItem('gravityrank_user_role') || 'SEO Specialist';
    setUserName(savedName);
    setUserAvatar(savedAvatar);
    setUserRole(savedRole);
  };

  useEffect(() => {
    loadProfile();
    window.addEventListener('profile-updated', loadProfile);
    return () => window.removeEventListener('profile-updated', loadProfile);
  }, []);

  // Use Clerk user details if signed in, fallback to local settings
  const displayName = isLoaded && user 
    ? (user.firstName || user.fullName || 'User') 
    : (userName === 'Joestar' || userName === 'Explorer' ? 'Explorer' : userName);

  const displayEmail = isLoaded && user 
    ? (user.primaryEmailAddress?.emailAddress || 'SEO Specialist') 
    : userRole;

  const displayAvatar = isLoaded && user && (userAvatar === 'https://api.dicebear.com/7.x/bottts/svg?seed=astronaut' || userAvatar === user.imageUrl)
    ? (user.imageUrl || userAvatar) 
    : userAvatar;

  const navItems = [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, href: '/dashboard' },
    { label: 'New Audit', icon: <Search size={20} />, href: '/dashboard/scan' },
    { label: 'Audit History', icon: <History size={20} />, href: '/dashboard/history' },
    { label: 'Compare', icon: <Zap size={20} />, href: '/dashboard/compare' },
    { label: 'Billing', icon: <CreditCard size={20} />, href: '/dashboard/billing' },
    { label: 'Profile', icon: <User size={20} />, href: '/dashboard/profile' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-100 flex flex-col z-50">
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-100">
        <Link href="/" className="flex items-center">
          <Logo size={20} />
        </Link>
      </div>

      {/* Navigation Links with instant prefetch */}
      <nav className="flex-1 py-6 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                isActive 
                ? 'bg-emerald-50 text-emerald-700 font-semibold border-l-4 border-emerald-500 rounded-l-none' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className={`${isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
                {item.icon}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[11px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User Placeholder & Profile Settings */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 relative">
        <div className="flex items-center justify-between px-2 w-full">
          <div className="flex items-center gap-3 truncate max-w-[170px]">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center border border-slate-300/50 shrink-0 overflow-hidden">
              <img src={displayAvatar} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col truncate">
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-xs font-bold text-slate-800 truncate">
                  {displayName}
                </span>
                {isLoaded && user && (
                  <span className={`px-1.5 py-0.5 rounded text-[7px] font-bold uppercase tracking-wider shrink-0 ${
                    (user.publicMetadata?.plan as string) === 'pro'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}>
                    {(user.publicMetadata?.plan as string) === 'pro' ? 'Pro' : 'Free'}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-slate-500 truncate">
                {displayEmail}
              </span>
            </div>
          </div>
          <Link 
            href="/dashboard/profile"
            className="text-[9.5px] uppercase tracking-wider font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer shrink-0 ml-2"
          >
            Edit
          </Link>
        </div>
      </div>
    </aside>
  );
}

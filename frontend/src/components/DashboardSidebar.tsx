import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import {
  LayoutDashboard,
  Search,
  History,
  Zap,
  User,
  CreditCard,
  Menu,
  X,
} from 'lucide-react';
import { useUser } from '@clerk/clerk-react';

export default function DashboardSidebar() {
  const location = useLocation();
  const pathname = location.pathname;
  const { user, isLoaded } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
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

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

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
    { label: 'Dashboard', icon: <LayoutDashboard size={18} />, href: '/dashboard' },
    { label: 'New Audit', icon: <Search size={18} />, href: '/dashboard/scan' },
    { label: 'Audit History', icon: <History size={18} />, href: '/dashboard/history' },
    { label: 'Compare', icon: <Zap size={18} />, href: '/dashboard/compare' },
    { label: 'Billing', icon: <CreditCard size={18} />, href: '/dashboard/billing' },
    { label: 'Profile', icon: <User size={18} />, href: '/dashboard/profile' },
  ];

  return (
    <>
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 bg-black/60 backdrop-blur-xl border-r border-white/15 flex-col z-50 text-white">
      {/* Logo Section */}
      <div className="p-6 border-b border-white/15">
        <Link to="/" className="flex items-center">
          <Logo size={22} />
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-4 space-y-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-11 flex items-center gap-3 px-4 py-2.5 rounded-full transition-all group ${
                isActive
                  ? 'bg-white text-black font-semibold shadow-lg'
                  : 'text-zinc-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className={isActive ? 'text-black' : 'text-zinc-400 group-hover:text-white'}>
                {item.icon}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-white/15 bg-black/40 relative">
        <div className="flex items-center justify-between px-2 w-full">
          <div className="flex items-center gap-3 truncate max-w-[170px]">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-white/20 shrink-0 overflow-hidden">
              <img src={displayAvatar} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col truncate">
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-xs font-bold text-white truncate">
                  {displayName}
                </span>
                {isLoaded && user && (
                  <span className="px-1.5 py-0.5 rounded bg-white/15 text-zinc-200 border border-white/20 text-[7px] font-bold uppercase tracking-wider shrink-0">
                    {(user.publicMetadata?.plan as string) === 'agency' ? 'Agency' : (user.publicMetadata?.plan as string) === 'pro' ? 'Pro' : 'Free'}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-zinc-400 truncate">
                {displayEmail}
              </span>
            </div>
          </div>
          <Link
            to="/dashboard/profile"
            className="min-h-11 min-w-11 inline-flex items-center justify-center text-[9.5px] uppercase tracking-wider font-bold text-white hover:text-zinc-300 transition-colors cursor-pointer shrink-0 ml-2"
          >
            Edit
          </Link>
        </div>
      </div>
    </aside>

    <div className="md:hidden">
      <header className="fixed inset-x-0 top-0 z-[70] flex h-14 items-center justify-between border-b border-white/10 bg-black/95 px-4 text-white backdrop-blur-xl">
        <Link to="/dashboard" aria-label="GravityRank dashboard home" className="inline-flex min-h-11 items-center">
          <Logo size={21} />
        </Link>
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={menuOpen ? 'Close dashboard navigation' : 'Open dashboard navigation'}
          aria-expanded={menuOpen}
          aria-controls="mobile-dashboard-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/10 text-white"
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </header>
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Close dashboard navigation"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-[60] bg-black/70"
          />
          <nav
            id="mobile-dashboard-navigation"
            aria-label="Dashboard navigation"
            className="fixed bottom-0 left-0 top-14 z-[65] w-[min(20rem,85vw)] overflow-y-auto border-r border-white/15 bg-zinc-950 p-4 text-white shadow-2xl"
          >
            <div className="mb-4 border-b border-white/10 px-2 pb-4">
              <div className="font-semibold">{displayName}</div>
              <div className="break-all text-xs text-zinc-400">{displayEmail}</div>
            </div>
            <div className="space-y-1.5">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition-colors ${
                      isActive ? 'bg-white text-black' : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </div>
    </>
  );
}

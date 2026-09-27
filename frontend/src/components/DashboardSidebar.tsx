import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { 
  LayoutDashboard, 
  Search, 
  History, 
  Zap, 
  User,
  CreditCard
} from 'lucide-react';
import { useUser } from '@clerk/clerk-react';
import { ThemeToggle } from '../context/ThemeContext';

export default function DashboardSidebar() {
  const location = useLocation();
  const pathname = location.pathname;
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
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-[#171A18] border-r border-slate-100 dark:border-[#272B28] flex flex-col z-50 transition-colors">
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-100 dark:border-[#272B28]">
        <Link to="/" className="flex items-center">
          <Logo size={20} />
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              to={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                isActive 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-semibold border-l-4 border-emerald-500 rounded-l-none' 
                : 'text-slate-500 dark:text-[#9AA3A0] hover:bg-slate-50 dark:hover:bg-[#202421] hover:text-slate-900 dark:hover:text-[#EDEFEC]'
              }`}
            >
              <span className={`${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-[#6B726F] group-hover:text-slate-600 dark:group-hover:text-[#EDEFEC]'}`}>
                {item.icon}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[11px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Theme Toggle Section */}
      <div className="px-4 py-3 border-t border-slate-100 dark:border-[#272B28] flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-[#9AA3A0] uppercase tracking-wider">
          Appearance
        </span>
        <ThemeToggle showLabel={false} />
      </div>

      {/* User Placeholder & Profile Settings */}
      <div className="p-4 border-t border-slate-100 dark:border-[#272B28] bg-slate-50/50 dark:bg-[#101211]/50 relative">
        <div className="flex items-center justify-between px-2 w-full">
          <div className="flex items-center gap-3 truncate max-w-[170px]">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-[#272B28] flex items-center justify-center border border-slate-300/50 dark:border-[#33372F] shrink-0 overflow-hidden">
              <img src={displayAvatar} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col truncate">
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-xs font-bold text-slate-800 dark:text-[#EDEFEC] truncate">
                  {displayName}
                </span>
                {isLoaded && user && (
                  <span className={`px-1.5 py-0.5 rounded text-[7px] font-bold uppercase tracking-wider shrink-0 ${
                    (user.publicMetadata?.plan as string) === 'agency'
                      ? 'bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800'
                      : (user.publicMetadata?.plan as string) === 'pro'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                      : 'bg-slate-100 text-slate-500 border border-slate-200 dark:bg-[#272B28] dark:text-[#9AA3A0] dark:border-[#33372F]'
                  }`}>
                    {(user.publicMetadata?.plan as string) === 'agency' ? 'Agency' : (user.publicMetadata?.plan as string) === 'pro' ? 'Pro' : 'Free'}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-slate-500 dark:text-[#6B726F] truncate">
                {displayEmail}
              </span>
            </div>
          </div>
          <Link 
            to="/dashboard/profile"
            className="text-[9.5px] uppercase tracking-wider font-bold text-indigo-600 dark:text-emerald-400 hover:text-indigo-800 dark:hover:text-emerald-300 transition-colors cursor-pointer shrink-0 ml-2"
          >
            Edit
          </Link>
        </div>
      </div>
    </aside>
  );
}

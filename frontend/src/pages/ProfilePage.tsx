import React, { useState, useEffect } from 'react';
import { User, Check, ShieldAlert, Briefcase, LogOut } from 'lucide-react';
import { saveProfileToDatabase, fetchProfileFromDatabase } from '../lib/supabaseClient';
import { useUser, useClerk } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';

const AVATAR_PRESETS = [
  { id: 'astronaut', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=astronaut', label: 'Astronaut' },
  { id: 'cyber', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=cyber', label: 'Cyber-bot' },
  { id: 'hacker', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=hacker', label: 'Hacker' },
  { id: 'dev', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=dev', label: 'Developer' },
  { id: 'neo', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=neo', label: 'Neomorph' },
  { id: 'expert', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=expert', label: 'SEO Expert' }
];

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('SEO Specialist');
  const [userAvatar, setUserAvatar] = useState('https://api.dicebear.com/7.x/bottts/svg?seed=astronaut');
  const [saveStatus, setSaveStatus] = useState('');
  const [totalAudits, setTotalAudits] = useState(0);

  useEffect(() => {
    // Load local defaults first
    const savedName = localStorage.getItem('gravityrank_user_name') || 'Explorer';
    const savedRole = localStorage.getItem('gravityrank_user_role') || 'SEO Specialist';
    const savedAvatar = localStorage.getItem('gravityrank_user_avatar') || 'https://api.dicebear.com/7.x/bottts/svg?seed=astronaut';
    
    // Check history count
    const savedHistory = localStorage.getItem('gravityrank_global_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          setTotalAudits(parsed.length);
        }
      } catch (e) {
        console.error(e);
      }
    }

    if (savedName === 'Joestar') {
      setUserName('Explorer');
      localStorage.setItem('gravityrank_user_name', 'Explorer');
    } else {
      setUserName(savedName);
    }
    setUserRole(savedRole);
    setUserAvatar(savedAvatar);
  }, []);

  // Sync Clerk profile data & load Supabase Cloud profile
  useEffect(() => {
    if (isLoaded && user) {
      const loadCloudProfile = async () => {
        const cloudData = await fetchProfileFromDatabase(user.id);
        if (cloudData) {
          if (cloudData.user_name) {
            setUserName(cloudData.user_name);
            localStorage.setItem('gravityrank_user_name', cloudData.user_name);
          }
          if (cloudData.user_role) {
            setUserRole(cloudData.user_role);
            localStorage.setItem('gravityrank_user_role', cloudData.user_role);
          }
          if (cloudData.user_avatar) {
            setUserAvatar(cloudData.user_avatar);
            localStorage.setItem('gravityrank_user_avatar', cloudData.user_avatar);
          }
          window.dispatchEvent(new Event('profile-updated'));
          return;
        }

        const savedName = localStorage.getItem('gravityrank_user_name');
        const savedAvatar = localStorage.getItem('gravityrank_user_avatar');
        
        if (!savedName || savedName === 'Explorer' || savedName === 'Joestar') {
          const clerkName = user.fullName || user.firstName || 'User';
          setUserName(clerkName);
          localStorage.setItem('gravityrank_user_name', clerkName);
          window.dispatchEvent(new Event('profile-updated'));
        }
        
        if (!savedAvatar) {
          setUserAvatar(user.imageUrl);
          localStorage.setItem('gravityrank_user_avatar', user.imageUrl);
          window.dispatchEvent(new Event('profile-updated'));
        }
      };

      loadCloudProfile();
    }
  }, [isLoaded, user]);

  const handleSave = async () => {
    if (!userName.trim()) {
      setSaveStatus('Username cannot be empty');
      return;
    }
    
    localStorage.setItem('gravityrank_user_name', userName.trim());
    localStorage.setItem('gravityrank_user_role', userRole);
    localStorage.setItem('gravityrank_user_avatar', userAvatar);
    
    // Save to Supabase Cloud Database
    if (user?.id) {
      await saveProfileToDatabase(user.id, {
        name: userName.trim(),
        role: userRole,
        avatar: userAvatar
      });
    }

    setSaveStatus('Changes saved successfully!');
    
    // Dispatch custom event to notify other components (e.g. DashboardSidebar)
    window.dispatchEvent(new Event('profile-updated'));

    setTimeout(() => {
      setSaveStatus('');
    }, 3000);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/sign-in');
  };

  return (
    <div className="p-6 sm:p-10 max-w-[840px] mx-auto min-h-[85vh] flex flex-col justify-center animate-page-in text-white bg-transparent">
      <div className="mb-8 pb-4 border-b border-white/10">
        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Profile Settings</h1>
        <p className="text-zinc-400 text-sm">Configure your search analyst identity and dashboard preferences.</p>
      </div>

      <div className="space-y-6 sm:space-y-8">
        
        {/* Identity & Role Details */}
        <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-2xl shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <User size={16} className="text-white" /> Identity & Role
              </h3>
              <p className="text-zinc-400 text-xs mt-1">Configure your public analyst name and professional designation.</p>
            </div>
            {isLoaded && user && (
              <button 
                onClick={handleSignOut}
                className="self-start sm:self-auto px-4 py-1.5 bg-white/10 border border-white/15 hover:bg-white/20 text-zinc-300 hover:text-white font-semibold uppercase tracking-wider text-[10px] rounded-full transition-all cursor-pointer flex items-center gap-1.5"
                title="Sign out of your account"
              >
                <LogOut size={12} /> Sign Out
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 flex items-center gap-1.5">
                <User size={12} className="text-zinc-400" /> Username
              </label>
              <input 
                type="text" 
                value={userName} 
                onChange={(e) => setUserName(e.target.value)} 
                className="w-full bg-white/5 border border-white/15 p-3 sm:p-3.5 rounded-xl text-sm text-white focus:outline-none focus:border-white/50 transition-all font-medium"
                placeholder="Explorer"
                maxLength={30}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 flex items-center gap-1.5">
                <Briefcase size={12} className="text-zinc-400" /> Designation / Role
              </label>
              <select 
                value={userRole} 
                onChange={(e) => setUserRole(e.target.value)} 
                className="w-full bg-zinc-900 border border-white/15 p-3 sm:p-3.5 rounded-xl text-sm text-white focus:outline-none focus:border-white/50 transition-all cursor-pointer font-medium"
              >
                <option value="SEO Specialist">SEO Specialist</option>
                <option value="Product Manager">Product Manager</option>
                <option value="Growth Founder">Growth Founder</option>
                <option value="Developer">Developer</option>
                <option value="UX Specialist">UX Specialist</option>
                <option value="Marketing Director">Marketing Director</option>
                <option value="Search Consultant">Search Consultant</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search Insights & Stats */}
        <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-2xl shadow-xl space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Search Insights & Stats</h3>
            <p className="text-zinc-400 text-xs mt-1">Real-time status of your scanning agent and API quotas.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400">Total Audits</div>
              <div className="text-xl font-bold text-white mt-1">{totalAudits}</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400">API Status</div>
              <div className="text-xl font-bold text-white mt-1 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span> Active
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400">Tier</div>
              <div className="text-xl font-bold mt-1 text-white">
                {isLoaded && user && (user.publicMetadata as any)?.plan === 'agency' 
                  ? 'Agency Tier' 
                  : isLoaded && user && (user.publicMetadata as any)?.plan === 'pro' 
                  ? 'Pro Tier' 
                  : 'Free Tier'}
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
              <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400">Node</div>
              <div className="text-xl font-bold text-zinc-300 mt-1">Edge</div>
            </div>
          </div>
        </div>

        {/* Avatar Customization */}
        <div className="bg-black/50 backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-2xl shadow-xl space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Select Avatar</h3>
            <p className="text-zinc-400 text-xs mt-1">Choose a premium identity to represent your account on the edge network.</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-7 gap-3 sm:gap-4">
            {(isLoaded && user 
              ? [{ id: 'clerk', url: user.imageUrl, label: 'Google Account' }, ...AVATAR_PRESETS] 
              : AVATAR_PRESETS
            ).map((preset) => {
              const isSelected = userAvatar === preset.url;
              return (
                <div 
                  key={preset.id}
                  onClick={() => setUserAvatar(preset.url)}
                  className={`relative p-2 rounded-xl border cursor-pointer transition-all flex flex-col items-center gap-2 group ${
                    isSelected 
                      ? 'border-white bg-white/20' 
                      : 'border-white/10 bg-white/5 hover:border-white/30'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center relative">
                    <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    {isSelected && (
                      <div className="absolute inset-0 bg-white/40 flex items-center justify-center">
                        <Check size={16} className="text-black font-black" />
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-bold text-zinc-400 group-hover:text-zinc-200 transition-colors truncate max-w-full text-center">
                    {preset.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Alert and Save Trigger */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-xs">
            {saveStatus && (
              <div className={`flex items-center gap-2 font-semibold px-3.5 py-2 rounded-full ${
                saveStatus.includes('successfully') || saveStatus.includes('validation')
                  ? 'text-white bg-white/10 border border-white/20' 
                  : 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
              }`}>
                <ShieldAlert size={14} />
                {saveStatus}
              </div>
            )}
          </div>

          <button 
            onClick={handleSave} 
            className="w-full sm:w-auto px-8 py-3 bg-white hover:bg-zinc-200 text-black font-semibold uppercase tracking-wider text-xs rounded-full transition-all shadow-lg active:scale-95 cursor-pointer"
          >
            Save Profile
          </button>
        </div>

      </div>
    </div>
  );
}

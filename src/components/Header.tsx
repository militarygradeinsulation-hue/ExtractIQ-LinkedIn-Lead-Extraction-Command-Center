import React, { useState } from 'react';
import { UserRole, SystemHealth } from '../types';
import { ShieldCheck, ShieldAlert, Shield, Cpu, Bell, Terminal, Sparkles, LogIn, LogOut, Cloud, CloudCheck } from 'lucide-react';
import { User } from 'firebase/auth';

interface HeaderProps {
  role: UserRole;
  onRoleChange: (newRole: UserRole) => void;
  systemHealth: SystemHealth;
  isExtracting: boolean;
  alertNotification: string | null;
  onClearAlert: () => void;
  onOpenRawSpec: () => void;
  onOpenAiCopilot: () => void;
  user: User | null;
  isCloudConnected: boolean;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  role,
  onRoleChange,
  systemHealth,
  isExtracting,
  alertNotification,
  onClearAlert,
  onOpenRawSpec,
  onOpenAiCopilot,
  user,
  isCloudConnected,
  onGoogleSignIn,
  onSignOut
}) => {
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const roles: { id: UserRole; label: string; desc: string; badge: string }[] = [
    { id: 'admin', label: 'Admin', desc: 'Full write, extraction & export access', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    { id: 'analyst', label: 'Analyst', desc: 'Can run searches and export data', badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    { id: 'viewer', label: 'Viewer', desc: 'Read-only view without export rights', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30' }
  ];

  const currentRoleObj = roles.find(r => r.id === role) || roles[0];

  return (
    <header className="border-b border-[#2D333B] bg-[#161B22]/95 backdrop-blur sticky top-0 z-30 px-4 py-2.5 flex items-center justify-between gap-4">
      {/* Brand & Cloud Sync Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-600/30 to-blue-400/10 border border-blue-500/40 flex items-center justify-center text-blue-400 shadow-sm shadow-blue-500/20">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="shrink-0">
              <rect x="2" y="3" width="20" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
              <path d="M7 8h10M7 12h6M7 16h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="18" cy="15" r="2.5" fill="currentColor" fillOpacity="0.4" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight text-white flex items-center gap-1.5">
                ExtractIQ
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/20">v2.4.0</span>
              </span>
            </div>
            <p className="text-[11px] text-[#8B949E] hidden sm:block">LinkedIn Lead Extraction & Hygiene Engine</p>
          </div>
        </div>

        {/* Active Cloud Memory Status */}
        <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-[#2D333B] text-[11px]">
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isCloudConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isCloudConnected ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
          </span>
          <span className="font-mono flex items-center gap-1 text-[#8B949E]">
            <Cloud className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400/90 font-medium">Active Cloud Memory</span>
            <span className="text-[#636C76]">● Live Multi-User Sync</span>
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {/* Alert notification toast */}
        {alertNotification && (
          <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs animate-pulse">
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span className="font-medium text-[11px]">{alertNotification}</span>
            <button
              onClick={onClearAlert}
              className="text-amber-400/80 hover:text-amber-200 text-xs ml-1 font-bold px-1"
              title="Dismiss"
            >
              ×
            </button>
          </div>
        )}

        {/* AI Copilot & Grounding Button */}
        <button
          onClick={onOpenAiCopilot}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-gradient-to-r from-purple-600/30 to-blue-600/30 hover:from-purple-600/40 hover:to-blue-600/40 border border-purple-500/40 text-purple-200 transition-all shadow-sm"
          title="Open ExtractIQ AI Copilot with Search & Maps Grounding"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>AI Copilot</span>
        </button>

        {/* Tech Spec trigger */}
        <button
          onClick={onOpenRawSpec}
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-[#8B949E] hover:text-[#E6E9EF] transition-colors"
          title="Open Architecture & Technical Spec"
        >
          <Terminal className="w-3.5 h-3.5 text-blue-400" />
          <span>Tech Spec</span>
        </button>

        {/* Role Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-medium transition-all ${currentRoleObj.badge}`}
            aria-label="Change user role"
          >
            {role === 'admin' ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : role === 'analyst' ? (
              <Shield className="w-3.5 h-3.5" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5" />
            )}
            <span>Role: {currentRoleObj.label}</span>
            <span className="text-[10px] opacity-60">▼</span>
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-[#161B22] border border-[#2D333B] rounded-md shadow-xl py-1 z-50 text-xs">
              <div className="px-3 py-1.5 text-[10px] font-semibold text-[#636C76] uppercase tracking-wider border-b border-[#2D333B]">
                RBAC Access Level
              </div>
              {roles.map(r => (
                <button
                  key={r.id}
                  onClick={() => {
                    onRoleChange(r.id);
                    setShowRoleMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex flex-col gap-0.5 hover:bg-[#1C2128] transition-colors ${role === r.id ? 'bg-[#1C2128]' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{r.label}</span>
                    {role === r.id && <span className="text-emerald-400 text-[10px]">● Active</span>}
                  </div>
                  <span className="text-[11px] text-[#8B949E]">{r.desc}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Google Auth with Firebase */}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-[#2D333B]">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-6 h-6 rounded-full border border-blue-400/50"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                {user.email?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            <span className="text-xs text-[#E6E9EF] font-medium hidden sm:inline max-w-[120px] truncate" title={user.email || ''}>
              {user.displayName || user.email?.split('@')[0]}
            </span>
            <button
              onClick={onSignOut}
              className="p-1 rounded bg-[#1C2128] hover:bg-rose-500/20 text-[#8B949E] hover:text-rose-400 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onGoogleSignIn}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white text-slate-900 hover:bg-slate-100 font-semibold text-xs transition-colors shadow"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" className="shrink-0">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.97 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};

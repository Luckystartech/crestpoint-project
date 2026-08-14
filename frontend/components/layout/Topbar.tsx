'use client';

import { Search, Bell, Settings, LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface TopbarProps {
  onOpenMobileMenu?: () => void;
}

export default function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const { user, logout } = useAuth();

  const initials = user?.email?.charAt(0).toUpperCase() ?? 'U';

  return (
    <header className="h-16 bg-card-bg border-b border-card-border flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
      {/* Left: Mobile hamburger & App Name */}
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-page-bg md:hidden cursor-pointer"
            aria-label="Open mobile navigation"
          >
            <Menu size={20} />
          </button>
        )}
        <h1 className="text-base sm:text-lg font-semibold text-text-primary truncate">
          E3OS Compliance
        </h1>
      </div>

      {/* Center: Search (Hidden on mobile) */}
      <div className="hidden md:flex flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search candidates, documents..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-page-bg border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text transition-colors"
          />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Tenant label (Hidden on smaller screens) */}
        <span className="hidden lg:block text-xs font-medium text-text-secondary bg-page-bg px-3 py-1.5 rounded-full border border-card-border truncate max-w-[160px]">
          {user?.tenant_name}
        </span>

        <button className="p-2 rounded-lg text-text-secondary hover:bg-page-bg transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent-danger rounded-full" />
        </button>

        <button className="hidden sm:block p-2 rounded-lg text-text-secondary hover:bg-page-bg transition-colors">
          <Settings size={18} />
        </button>

        {/* User avatar + info */}
        <div className="flex items-center gap-2 ml-1">
          <div className="w-8 h-8 rounded-full bg-avatar-purple flex items-center justify-center shrink-0">
            <span className="text-xs font-semibold text-purple-700">{initials}</span>
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-medium text-text-primary truncate max-w-[120px]">{user?.email}</p>
            <p className="text-[10px] text-text-muted capitalize">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded-lg text-text-muted hover:text-accent-danger hover:bg-red-50 transition-colors ml-0.5"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}

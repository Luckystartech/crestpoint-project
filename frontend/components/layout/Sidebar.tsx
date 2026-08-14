'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Clock, FileText, Settings, HelpCircle, Plus, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/candidates', label: 'Candidates', icon: Users },
  { href: '/expiring', label: 'Expiring Soon', icon: Clock },
  { href: '#', label: 'Reports', icon: FileText },
];

interface SidebarProps {
  onCloseMobile?: () => void;
}

export default function Sidebar({ onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { user, canEdit } = useAuth();

  const handleNavClick = () => {
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <aside className="flex flex-col w-64 h-full min-h-screen bg-card-bg border-r border-card-border">
      {/* Tenant Logo & Mobile Close Header */}
      <div className="p-5 border-b border-card-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sidebar-active flex items-center justify-center">
            <span className="text-sidebar-active-text font-bold text-sm">
              {user?.tenant_name?.charAt(0) ?? 'E'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">
              {user?.tenant_name ?? 'E3OS'}
            </p>
            <p className="text-xs text-text-muted truncate">Compliance Portal</p>
          </div>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-page-bg md:hidden"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Add Candidate CTA */}
      {canEdit && (
        <div className="px-4 pt-5">
          <Link
            href="/candidates?add=true"
            onClick={handleNavClick}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-accent-primary text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Plus size={16} />
            Add Candidate
          </Link>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '#' && pathname.startsWith(item.href + '/'));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-sidebar-active text-sidebar-active-text'
                  : 'text-sidebar-text hover:bg-gray-50 hover:text-text-primary'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-3 pb-4 space-y-1 border-t border-card-border pt-4">
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-text hover:bg-gray-50 w-full transition-colors">
          <Settings size={18} />
          Settings
        </button>
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-text hover:bg-gray-50 w-full transition-colors">
          <HelpCircle size={18} />
          Support
        </button>
      </div>
    </aside>
  );
}

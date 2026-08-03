'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import {
  LayoutDashboard,
  Megaphone,
  Wallet,
  Users,
  Bell,
  Settings,
  LogOut,
  UserCheck,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  if (!user) return null;

  const roleNavItems = {
    CREATOR: [
      { label: 'Overview', href: '/creator', icon: LayoutDashboard },
      { label: 'Discover Campaigns', href: '/creator/discover', icon: Megaphone },
      { label: 'My Applications', href: '/creator/applications', icon: FileText },
      { label: 'Wallet & Earnings', href: '/creator/wallet', icon: Wallet },
      { label: 'Profile', href: '/creator/profile', icon: UserCheck },
    ],
    BRAND: [
      { label: 'Overview', href: '/brand', icon: LayoutDashboard },
      { label: 'Campaigns', href: '/brand/campaigns', icon: Megaphone },
      { label: 'Creators Discovery', href: '/brand/creators', icon: Users },
      { label: 'Analytics', href: '/brand/analytics', icon: LayoutDashboard },
    ],
    ADMIN: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
      { label: 'User Management', href: '/admin/users', icon: Users },
      { label: 'Withdrawal Requests', href: '/admin/withdrawals', icon: Wallet },
      { label: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldCheck },
    ],
  };

  const navItems = roleNavItems[user.role] || [];

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between h-screen sticky top-0">
      <div>
        {/* Brand Logo */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold">
              C
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              CreatorHub
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {user.role} Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50',
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700">
              {user.email[0].toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                {user.email}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono uppercase">
                {user.role}
              </p>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

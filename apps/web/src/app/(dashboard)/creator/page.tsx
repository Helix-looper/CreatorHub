'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatCurrency, formatNumber } from '@/lib/utils';
import {
  Wallet,
  Megaphone,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';

export default function CreatorDashboardPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['creator-analytics'],
    queryFn: async () => {
      const res: any = await apiClient.get('/analytics/creator');
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-800 rounded" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-800 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Creator Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Track your earnings, manage applications, and discover new brand deals.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Available Balance</span>
            <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(summary.balance || 0)}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
            Pending: {formatCurrency(summary.pendingBalance || 0)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Earned</span>
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatCurrency(summary.totalEarned || 0)}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
            Withdrawn: {formatCurrency(summary.totalWithdrawn || 0)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Applications</span>
            <Megaphone className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {summary.totalApplications || 0}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
            Completed: {summary.completedApplications || 0}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Success Rate</span>
            <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {summary.successRate || 0}%
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">Approval & completion ratio</p>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/creator/discover"
          className="p-6 bg-indigo-50/50 dark:bg-gradient-to-r dark:from-indigo-900/40 dark:to-slate-900 border border-indigo-200 dark:border-indigo-500/20 rounded-xl hover:border-indigo-400 dark:hover:border-indigo-500/40 transition-all group shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Discover New Campaigns</h3>
            <ArrowUpRight className="w-5 h-5 text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
            Browse open campaigns from top brands and submit your applications.
          </p>
        </Link>

        <Link
          href="/creator/wallet"
          className="p-6 bg-emerald-50/50 dark:bg-gradient-to-r dark:from-emerald-900/40 dark:to-slate-900 border border-emerald-200 dark:border-emerald-500/20 rounded-xl hover:border-emerald-400 dark:hover:border-emerald-500/40 transition-all group shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Withdraw Earnings</h3>
            <ArrowUpRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
            Request payouts directly to your bank account, UPI, or PayPal.
          </p>
        </Link>
      </div>
    </div>
  );
}

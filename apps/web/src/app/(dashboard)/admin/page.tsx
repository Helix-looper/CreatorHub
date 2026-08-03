'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import {
  Users,
  Megaphone,
  DollarSign,
  ShieldAlert,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const res: any = await apiClient.get('/analytics/admin');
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

  const users = analytics?.users || {};
  const campaigns = analytics?.campaigns || {};
  const financials = analytics?.financials || {};

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Platform Overview</h1>
        <p className="text-slate-400 text-sm mt-1">
          Monitor system users, active campaigns, financial volume, and platform activity.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Users</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {users.total || 0}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Creators: {users.creators || 0} | Brands: {users.brands || 0}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Campaigns</span>
            <Megaphone className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {campaigns.total || 0}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Active: {campaigns.active || 0}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Volume</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {formatCurrency(financials.totalVolume || 0)}
          </div>
          <p className="text-xs text-slate-500 mt-2">Lifetime platform volume</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Withdrawn</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {formatCurrency(financials.totalWithdrawn || 0)}
          </div>
          <p className="text-xs text-slate-500 mt-2">Processed payouts</p>
        </div>
      </div>
    </div>
  );
}

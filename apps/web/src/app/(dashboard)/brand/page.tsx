'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import {
  Megaphone,
  Users,
  CheckCircle2,
  DollarSign,
  Plus,
} from 'lucide-react';
import Link from 'next/link';

export default function BrandDashboardPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['brand-analytics'],
    queryFn: async () => {
      const res: any = await apiClient.get('/analytics/brand');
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Brand Overview</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your influencer campaigns, approve creators, and monitor budget spend.
          </p>
        </div>

        <Link
          href="/brand/campaigns/new"
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Create Campaign
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Campaigns</span>
            <Megaphone className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {summary.activeCampaigns || 0}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Total created: {summary.totalCampaigns || 0}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Applications</span>
            <Users className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {summary.totalApplications || 0}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Approved: {summary.approvedApplications || 0}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Approval Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {summary.approvalRate || 0}%
          </div>
          <p className="text-xs text-slate-500 mt-2">Quality match index</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Budget Spent</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {formatCurrency(summary.spentBudget || 0)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Total Budget: {formatCurrency(summary.totalBudget || 0)}
          </p>
        </div>
      </div>
    </div>
  );
}

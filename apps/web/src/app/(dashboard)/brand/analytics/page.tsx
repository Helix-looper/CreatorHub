'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { TrendingUp, Users, DollarSign, Megaphone, CheckCircle2 } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function BrandAnalyticsPage() {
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
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />)}
        </div>
        <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const campaignsByStatus = analytics?.campaignsByStatus || [];
  const applicationsByStatus = analytics?.applicationsByStatus || [];
  const monthlySpend = analytics?.monthlySpend || [];

  const metrics = [
    {
      label: 'Total Campaigns',
      value: summary.totalCampaigns || 0,
      icon: Megaphone,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      sub: `${summary.activeCampaigns || 0} active`,
    },
    {
      label: 'Total Applications',
      value: summary.totalApplications || 0,
      icon: Users,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
      sub: `${summary.approvedApplications || 0} approved`,
    },
    {
      label: 'Approval Rate',
      value: `${summary.approvalRate || 0}%`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      sub: 'Quality index',
    },
    {
      label: 'Budget Spent',
      value: formatCurrency(summary.spentBudget || 0),
      icon: DollarSign,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      sub: `of ${formatCurrency(summary.totalBudget || 0)} total`,
    },
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Analytics</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Track your campaign performance, creator engagement, and budget utilization.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{m.label}</span>
                <div className={`w-8 h-8 rounded-lg ${m.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${m.color}`} />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{m.value}</div>
              <p className="text-xs text-slate-500 mt-1">{m.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campaigns by Status */}
        {campaignsByStatus.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-6">Campaigns by Status</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={campaignsByStatus}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="count"
                  nameKey="status"
                  label={({ status, count }: any) => `${status}: ${count}`}
                >
                  {campaignsByStatus.map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Applications by Status */}
        {applicationsByStatus.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-6">Applications by Status</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={applicationsByStatus} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Monthly Spend */}
      {monthlySpend.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-6">Monthly Budget Spend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlySpend} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(v) => `$${v}`} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  color: '#f8fafc',
                }}
                formatter={(v: any) => [formatCurrency(v), 'Spent']}
              />
              <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {(campaignsByStatus.length === 0 && applicationsByStatus.length === 0 && monthlySpend.length === 0) && (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <TrendingUp className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No data yet</h3>
          <p className="text-slate-500 text-sm mt-1">Create and publish campaigns to see analytics here.</p>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import { ShieldCheck, Search, Activity, Filter } from 'lucide-react';

const ACTION_COLORS: Record<string, string> = {
  LOGIN: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  LOGOUT: 'bg-slate-500/10 text-slate-500',
  REGISTER: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  PASSWORD_RESET: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  CAMPAIGN_CREATE: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  CAMPAIGN_UPDATE: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  APPLICATION_APPROVE: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  APPLICATION_REJECT: 'bg-red-500/10 text-red-500',
  WITHDRAWAL_APPROVE: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  WITHDRAWAL_REJECT: 'bg-red-500/10 text-red-500',
};

export default function AdminAuditLogsPage() {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const { data: logsData, isLoading } = useQuery({
    queryKey: ['admin-audit-logs', search, actionFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('userId', search);
      if (actionFilter) params.append('action', actionFilter);
      const res: any = await apiClient.get(`/admin/audit-logs?${params.toString()}`);
      return res.data;
    },
  });

  const logs = logsData?.data || logsData || [];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Audit Logs</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Track all significant actions and events across the platform.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by User ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Actions</option>
          <option value="LOGIN">Login</option>
          <option value="LOGOUT">Logout</option>
          <option value="REGISTER">Register</option>
          <option value="PASSWORD_RESET">Password Reset</option>
          <option value="CAMPAIGN_CREATE">Campaign Create</option>
          <option value="APPLICATION_APPROVE">Application Approve</option>
          <option value="WITHDRAWAL_APPROVE">Withdrawal Approve</option>
        </select>
      </div>

      {/* Logs */}
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <ShieldCheck className="w-14 h-14 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No audit logs found</h3>
          <p className="text-slate-500 text-sm mt-1">Audit events will appear here as users interact with the platform.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">IP Address</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Details</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          ACTION_COLORS[log.action] || 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Activity className="w-3 h-3" />
                        {log.action?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-900 dark:text-slate-100 font-medium">{log.user?.email || '—'}</p>
                      <p className="text-xs text-slate-400">{log.userId?.slice(0, 8)}...</p>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">{log.ipAddress || '—'}</td>
                    <td className="px-6 py-4 text-xs text-slate-500 max-w-xs">
                      {log.metadata ? (
                        <pre className="truncate">{JSON.stringify(log.metadata).slice(0, 60)}...</pre>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

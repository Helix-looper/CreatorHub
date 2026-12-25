'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { CampaignApplication } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FileText, Clock, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';

export default function CreatorApplicationsPage() {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const res: any = await apiClient.get('/campaigns/my/applications');
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  const appsList: CampaignApplication[] = applications || [];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Applications</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Track the status of your campaign applications and submit publication proofs.
        </p>
      </div>

      {appsList.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No applications submitted yet</h3>
          <p className="text-slate-500 text-sm mt-1">Head over to Discover Campaigns to apply for brand deals.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appsList.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs"
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold uppercase">
                    {app.campaign?.category || 'General'}
                  </span>
                  <span className="text-xs text-slate-500">Applied on {formatDate(app.createdAt)}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{app.campaign?.title}</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Payout: <strong className="text-emerald-600 dark:text-emerald-400">{formatCurrency(app.campaign?.rewardPerCreator || 0)}</strong>
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
                    app.status === 'APPROVED' || app.status === 'COMPLETED'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      : app.status === 'REJECTED'
                      ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  }`}
                >
                  {app.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowLeft, Users, Clock, DollarSign, CheckCircle2, XCircle, FileText } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function CampaignDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const queryClient = useQueryClient();

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['campaign', id],
    queryFn: async () => {
      const res: any = await apiClient.get(`/campaigns/${id}`);
      return res.data;
    },
  });

  const { data: applicationsData } = useQuery({
    queryKey: ['campaign-applications', id],
    queryFn: async () => {
      const res: any = await apiClient.get(`/campaigns/${id}/applications`);
      return res.data;
    },
  });

  const approveMutation = useMutation({
    mutationFn: async ({ appId }: { appId: string }) => {
      const res: any = await apiClient.patch(`/campaigns/applications/${appId}/approve`, {});
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaign-applications', id] }),
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ appId }: { appId: string }) => {
      const res: any = await apiClient.patch(`/campaigns/applications/${appId}/reject`, {});
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaign-applications', id] }),
  });

  const applications = applicationsData?.data || applicationsData || [];

  if (isLoading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-500">Campaign not found.</p>
        <Link href="/brand/campaigns" className="text-indigo-500 hover:underline mt-2 inline-block">Back to Campaigns</Link>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link
          href="/brand/campaigns"
          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{campaign.title}</h1>
          <p className="text-slate-500 text-sm mt-0.5">Campaign Details &amp; Applications</p>
        </div>
      </div>

      {/* Campaign Info */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Payout</span>
            <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(campaign.rewardPerCreator)}</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Slots</span>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{campaign.creatorsApproved}/{campaign.creatorsNeeded}</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Deadline</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{formatDate(campaign.deadline)}</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Status</span>
            <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase">{campaign.status}</span>
          </div>
        </div>
        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{campaign.description}</p>
      </div>

      {/* Applications */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
          Applications ({applications.length})
        </h2>

        {applications.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 text-sm">No applications yet. Share your campaign to attract creators.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((app: any) => (
              <div
                key={app.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                      {app.creator?.user?.email?.[0]?.toUpperCase() || 'C'}
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      {app.creator?.displayName || app.creator?.user?.email || 'Anonymous Creator'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                        app.status === 'APPROVED' || app.status === 'COMPLETED'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : app.status === 'REJECTED'
                          ? 'bg-red-500/10 text-red-500'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  {app.pitch && (
                    <p className="text-xs text-slate-500 ml-11 line-clamp-2">{app.pitch}</p>
                  )}
                </div>

                {app.status === 'PENDING' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => approveMutation.mutate({ appId: app.id })}
                      disabled={approveMutation.isPending}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => rejectMutation.mutate({ appId: app.id })}
                      disabled={rejectMutation.isPending}
                      className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-600 dark:text-red-400 border border-red-500/20 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

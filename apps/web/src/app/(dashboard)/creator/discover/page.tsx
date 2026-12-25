'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Campaign } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Search, Megaphone, CheckCircle2, Clock, Filter, Sparkles, Send } from 'lucide-react';

export default function DiscoverCampaignsPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [applyingCampaign, setApplyingCampaign] = useState<Campaign | null>(null);
  const [pitch, setPitch] = useState('');
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: campaignsData, isLoading } = useQuery({
    queryKey: ['discover-campaigns', search, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('status', 'PUBLISHED');
      if (search) params.append('search', search);
      if (selectedCategory) params.append('category', selectedCategory);

      const res: any = await apiClient.get(`/campaigns?${params.toString()}`);
      return res.data;
    },
  });

  const applyMutation = useMutation({
    mutationFn: async ({ campaignId, pitch }: { campaignId: string; pitch: string }) => {
      const res: any = await apiClient.post(`/campaigns/${campaignId}/apply`, { pitch });
      return res.data;
    },
    onSuccess: () => {
      setApplySuccess('Application submitted successfully!');
      setApplyingCampaign(null);
      setPitch('');
      queryClient.invalidateQueries({ queryKey: ['discover-campaigns'] });
    },
    onError: (err: any) => {
      setApplyError(err.message || 'Failed to submit application.');
    },
  });

  const campaigns: Campaign[] = campaignsData?.data || [];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Discover Campaigns</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Apply to active influencer marketing campaigns from top brands.
        </p>
      </div>

      {applySuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm flex items-center justify-between">
          <span>{applySuccess}</span>
          <button onClick={() => setApplySuccess(null)} className="font-bold">✕</button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns by keyword..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Categories</option>
          <option value="lifestyle">Lifestyle</option>
          <option value="technology">Technology</option>
          <option value="beauty">Beauty & Fashion</option>
          <option value="fitness">Fitness & Health</option>
          <option value="gaming">Gaming</option>
        </select>
      </div>

      {/* Campaigns Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
          <Megaphone className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No campaigns found</h3>
          <p className="text-slate-500 text-sm mt-1">Try adjusting your search terms or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-indigo-500/40 transition-all shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider">
                    {campaign.category}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Deadline: {formatDate(campaign.deadline)}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                  {campaign.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2 mb-6">
                  {campaign.description}
                </p>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 mb-6">
                  <div>
                    <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Payout</span>
                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(campaign.rewardPerCreator)}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Slots</span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {campaign.creatorsApproved} / {campaign.creatorsNeeded} Approved
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setApplyError(null);
                    setApplyingCampaign(campaign);
                  }}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 text-sm"
                >
                  <Send className="w-4 h-4" />
                  Apply Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Application Modal */}
      {applyingCampaign && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
              Apply to "{applyingCampaign.title}"
            </h3>
            <p className="text-slate-500 text-sm mb-4">
              Payout: <strong className="text-emerald-600 dark:text-emerald-400">{formatCurrency(applyingCampaign.rewardPerCreator)}</strong>
            </p>

            {applyError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                {applyError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Pitch / Message to Brand (Optional)
                </label>
                <textarea
                  rows={4}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Explain why you are a great fit for this campaign..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setApplyingCampaign(null)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={() => applyMutation.mutate({ campaignId: applyingCampaign.id, pitch })}
                  disabled={applyMutation.isPending}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition-all shadow-sm disabled:opacity-50"
                >
                  {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

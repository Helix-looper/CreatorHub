'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { CreatorProfile } from '@/types';
import { UserCheck, Globe, Star } from 'lucide-react';

export default function CreatorProfilePage() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['my-profile'],
    queryFn: async () => {
      const res: any = await apiClient.get('/creator-profiles/me');
      return res.data as CreatorProfile;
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

  return (
    <div className="p-8 space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Creator Profile</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Your public profile visible to brands during campaign applications.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl font-bold">
            {profile?.displayName?.[0]?.toUpperCase() || 'C'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{profile?.displayName}</h2>
            <p className="text-sm text-slate-500">@{profile?.instagramUsername || 'creator'}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Followers</span>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{profile?.followersCount || 0}</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Engagement Rate</span>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{profile?.engagementRate || 0}%</span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bio</h4>
          <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            {profile?.bio || 'No bio provided.'}
          </p>
        </div>
      </div>
    </div>
  );
}

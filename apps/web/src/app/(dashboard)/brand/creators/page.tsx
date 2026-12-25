'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Search, Users, Star, Globe, Filter } from 'lucide-react';

const NICHES = ['lifestyle', 'technology', 'beauty', 'fitness', 'gaming', 'travel', 'food', 'education'];

export default function BrandCreatorsPage() {
  const [search, setSearch] = useState('');
  const [niche, setNiche] = useState('');
  const [minFollowers, setMinFollowers] = useState('');

  const { data: creatorsData, isLoading } = useQuery({
    queryKey: ['discover-creators', search, niche, minFollowers],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (niche) params.append('niche', niche);
      if (minFollowers) params.append('minFollowers', minFollowers);
      const res: any = await apiClient.get(`/creator-profiles?${params.toString()}`);
      return res.data;
    },
  });

  const creators = creatorsData?.data || creatorsData || [];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Creator Discovery</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Find and connect with the right influencers for your campaigns.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or bio..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Niches</option>
          {NICHES.map((n) => (
            <option key={n} value={n} className="capitalize">
              {n.charAt(0).toUpperCase() + n.slice(1)}
            </option>
          ))}
        </select>
        <select
          value={minFollowers}
          onChange={(e) => setMinFollowers(e.target.value)}
          className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
        >
          <option value="">Any Follower Count</option>
          <option value="1000">1K+</option>
          <option value="10000">10K+</option>
          <option value="50000">50K+</option>
          <option value="100000">100K+</option>
          <option value="500000">500K+</option>
        </select>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      ) : creators.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Users className="w-14 h-14 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No creators found</h3>
          <p className="text-slate-500 text-sm mt-1">Try adjusting your search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {creators.map((creator: any) => (
            <div
              key={creator.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:border-indigo-500/40 transition-all shadow-xs group"
            >
              {/* Avatar */}
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {creator.displayName?.[0]?.toUpperCase() || creator.user?.email?.[0]?.toUpperCase() || 'C'}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-slate-100 truncate">
                    {creator.displayName || creator.user?.email}
                  </p>
                  {creator.niche && (
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold capitalize">
                      {creator.niche}
                    </span>
                  )}
                </div>
              </div>

              {/* Bio */}
              {creator.bio && (
                <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 mb-4">
                  {creator.bio}
                </p>
              )}

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2">
                {creator.followersCount != null && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 text-center">
                    <span className="text-xs text-slate-500 block mb-0.5">Followers</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {creator.followersCount >= 1000
                        ? `${(creator.followersCount / 1000).toFixed(1)}K`
                        : creator.followersCount}
                    </span>
                  </div>
                )}
                {creator.engagementRate != null && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 text-center">
                    <span className="text-xs text-slate-500 block mb-0.5">Engagement</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {creator.engagementRate}%
                    </span>
                  </div>
                )}
              </div>

              {/* Platforms */}
              {creator.platforms && creator.platforms.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {creator.platforms.map((p: string) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-semibold capitalize"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

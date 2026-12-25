'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Megaphone, CalendarDays, DollarSign, Users, Tag, MonitorPlay } from 'lucide-react';
import Link from 'next/link';

const CATEGORIES = ['lifestyle', 'technology', 'beauty', 'fitness', 'gaming', 'travel', 'food', 'education', 'finance', 'health'];
const PLATFORMS = ['INSTAGRAM', 'YOUTUBE', 'TIKTOK', 'TWITTER', 'TWITCH', 'FACEBOOK', 'LINKEDIN', 'OTHER'];

export default function NewCampaignPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'lifestyle',
    platform: 'INSTAGRAM',
    rewardPerCreator: '',
    creatorsNeeded: '',
    budget: '',
    deadline: '',
    status: 'DRAFT',
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const { status, ...payload } = data;
      const res: any = await apiClient.post('/campaigns', payload);
      const campaign = res.data;
      // If user wants to publish immediately, do a second call
      if (status === 'PUBLISHED' && campaign?.id) {
        await apiClient.patch(`/campaigns/${campaign.id}/publish`);
      }
      return campaign;
    },
    onSuccess: () => {
      router.push('/brand/campaigns');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || err.message || 'Failed to create campaign.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    createMutation.mutate({
      title: form.title,
      description: form.description,
      category: form.category,
      platform: form.platform,
      rewardPerCreator: parseFloat(form.rewardPerCreator),
      creatorsNeeded: parseInt(form.creatorsNeeded),
      budget: parseFloat(form.budget),
      deadline: new Date(form.deadline).toISOString(),
      status: form.status,
    });
  };

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const inputCls =
    'w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all';
  const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2';

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link
          href="/brand/campaigns"
          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Create Campaign</h1>
          <p className="text-slate-500 text-sm mt-0.5">Fill in the details to launch your influencer campaign.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6 shadow-xs">
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
            {error}
          </div>
        )}

        {/* Title */}
        <div>
          <label className={labelCls}>Campaign Title</label>
          <div className="relative">
            <Megaphone className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Summer Fitness Challenge 2026"
              className={`${inputCls} pl-10`}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className={labelCls}>Description</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Describe your campaign, brand story, and what you're looking for in a creator..."
            className={inputCls}
          />
        </div>

        {/* Category, Platform & Status */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>
              <Tag className="w-3.5 h-3.5 inline mr-1" />
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              className={inputCls}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="capitalize">
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>
              <MonitorPlay className="w-3.5 h-3.5 inline mr-1" />
              Platform
            </label>
            <select
              value={form.platform}
              onChange={(e) => update('platform', e.target.value)}
              className={inputCls}
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Launch Status</label>
            <select
              value={form.status}
              onChange={(e) => update('status', e.target.value)}
              className={inputCls}
            >
              <option value="DRAFT">Save as Draft</option>
              <option value="PUBLISHED">Publish Immediately</option>
            </select>
          </div>
        </div>

        {/* Financial */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>
              <DollarSign className="w-3.5 h-3.5 inline mr-1" />
              Reward per Creator ($)
            </label>
            <input
              type="number"
              required
              step="0.01"
              min="5"
              value={form.rewardPerCreator}
              onChange={(e) => update('rewardPerCreator', e.target.value)}
              placeholder="500.00"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>
              <DollarSign className="w-3.5 h-3.5 inline mr-1" />
              Total Budget ($)
            </label>
            <input
              type="number"
              required
              step="0.01"
              min="10"
              value={form.budget}
              onChange={(e) => update('budget', e.target.value)}
              placeholder="5000.00"
              className={inputCls}
            />
          </div>
        </div>

        {/* Slots & Deadline */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>
              <Users className="w-3.5 h-3.5 inline mr-1" />
              Creator Slots Needed
            </label>
            <input
              type="number"
              required
              min="1"
              value={form.creatorsNeeded}
              onChange={(e) => update('creatorsNeeded', e.target.value)}
              placeholder="10"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>
              <CalendarDays className="w-3.5 h-3.5 inline mr-1" />
              Application Deadline
            </label>
            <input
              type="date"
              required
              value={form.deadline}
              onChange={(e) => update('deadline', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className={inputCls}
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/brand/campaigns"
            className="px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50"
          >
            {createMutation.isPending
              ? 'Creating...'
              : form.status === 'PUBLISHED'
              ? 'Publish Campaign'
              : 'Save Draft'}
          </button>
        </div>
      </form>
    </div>
  );
}

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Wallet, CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function AdminWithdrawalsPage() {
  const queryClient = useQueryClient();

  const { data: withdrawalsData, isLoading } = useQuery({
    queryKey: ['admin-withdrawals'],
    queryFn: async () => {
      const res: any = await apiClient.get('/admin/withdrawals');
      return res.data;
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res: any = await apiClient.patch(`/admin/withdrawals/${id}/approve`);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] }),
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const res: any = await apiClient.patch(`/admin/withdrawals/${id}/reject`);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] }),
  });

  const withdrawals = withdrawalsData?.data || withdrawalsData || [];
  const pending = withdrawals.filter((w: any) => w.status === 'PENDING');
  const processed = withdrawals.filter((w: any) => w.status !== 'PENDING');

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Withdrawal Requests</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
          Review and process creator withdrawal requests.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Pending Requests */}
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Pending ({pending.length})
            </h2>
            {pending.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                <p className="text-slate-500 text-sm">No pending withdrawal requests.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map((w: any) => (
                  <div
                    key={w.id}
                    className="bg-white dark:bg-slate-900 border border-amber-500/30 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                          {w.wallet?.creator?.user?.email?.[0]?.toUpperCase() || 'C'}
                        </div>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                          {w.wallet?.creator?.user?.email || 'Creator'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 ml-11 text-xs text-slate-500">
                        <span>Method: <strong className="text-slate-700 dark:text-slate-300">{w.paymentMethod}</strong></span>
                        {w.paymentDetails?.accountNumber && (
                          <span>Account: <strong className="text-slate-700 dark:text-slate-300">{w.paymentDetails.accountNumber}</strong></span>
                        )}
                        <span>Requested: {formatDate(w.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                        {formatCurrency(w.amount)}
                      </span>
                      <button
                        onClick={() => approveMutation.mutate(w.id)}
                        disabled={approveMutation.isPending}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => rejectMutation.mutate(w.id)}
                        disabled={rejectMutation.isPending}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Processed History */}
          {processed.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
                History ({processed.length})
              </h2>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800">
                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Creator</th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Method</th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {processed.map((w: any) => (
                        <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                          <td className="px-6 py-4 text-slate-900 dark:text-slate-100 font-medium">
                            {w.wallet?.creator?.user?.email || 'Creator'}
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-100">
                            {formatCurrency(w.amount)}
                          </td>
                          <td className="px-6 py-4 text-slate-500 capitalize">{w.paymentMethod}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                              w.status === 'APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-red-500/10 text-red-500'
                            }`}>
                              {w.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 text-xs">{formatDate(w.updatedAt || w.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

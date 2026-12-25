'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Wallet, Transaction, WithdrawalRequest } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Wallet as WalletIcon, ArrowDownRight, ArrowUpRight, Plus, Send } from 'lucide-react';

export default function CreatorWalletPage() {
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [accountNumber, setAccountNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: wallet } = useQuery({
    queryKey: ['my-wallet'],
    queryFn: async () => {
      const res: any = await apiClient.get('/wallet');
      return res.data as Wallet;
    },
  });

  const { data: transactionsData } = useQuery({
    queryKey: ['my-transactions'],
    queryFn: async () => {
      const res: any = await apiClient.get('/wallet/transactions');
      return res.data;
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res: any = await apiClient.post('/withdrawals', payload);
      return res.data;
    },
    onSuccess: () => {
      setShowWithdrawModal(false);
      setAmount('');
      setAccountNumber('');
      queryClient.invalidateQueries({ queryKey: ['my-wallet'] });
      queryClient.invalidateQueries({ queryKey: ['my-transactions'] });
    },
    onError: (err: any) => {
      setError(err.message || 'Withdrawal request failed.');
    },
  });

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    withdrawMutation.mutate({
      amount: parseFloat(amount),
      paymentMethod,
      paymentDetails: { accountNumber },
    });
  };

  const transactions: Transaction[] = transactionsData?.data || [];

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Wallet & Earnings</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            Manage your balance, payout requests, and view transaction history.
          </p>
        </div>

        <button
          onClick={() => setShowWithdrawModal(true)}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-all"
        >
          <Send className="w-4 h-4" />
          Request Withdrawal
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Available Balance</span>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {formatCurrency(wallet?.balance || 0)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Pending Withdrawal</span>
          <div className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">
            {formatCurrency(wallet?.pendingBalance || 0)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Lifetime Earnings</span>
          <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {formatCurrency(wallet?.totalEarned || 0)}
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Transaction History</h3>

        {transactions.length === 0 ? (
          <p className="text-slate-500 text-sm py-4">No transactions recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {transactions.map((tx) => (
              <div key={tx.id} className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    tx.type === 'CREDIT' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>
                    {tx.type === 'CREDIT' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{tx.description || tx.type}</p>
                    <p className="text-xs text-slate-500">{formatDate(tx.createdAt)}</p>
                  </div>
                </div>
                <span className={`text-base font-bold ${
                  tx.type === 'CREDIT' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-100'
                }`}>
                  {tx.type === 'CREDIT' ? '+' : '-'}{formatCurrency(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Withdrawal Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleWithdrawSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Request Withdrawal</h3>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100.00"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="paypal">PayPal</option>
                <option value="upi">UPI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Account Number / ID</label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="e.g. 1234567890 or paypal@example.com"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={withdrawMutation.isPending}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-sm disabled:opacity-50"
              >
                {withdrawMutation.isPending ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

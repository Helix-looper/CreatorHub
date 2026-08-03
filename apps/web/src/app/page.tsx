import Link from 'next/link';
import { ArrowRight, Megaphone, ShieldCheck, Wallet } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="h-20 border-b border-slate-800/80 px-8 flex items-center justify-between max-w-7xl w-full mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-lg">
            C
          </div>
          <span className="text-xl font-bold text-white tracking-tight">CreatorHub</span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold rounded-lg shadow-lg shadow-indigo-500/20 transition-all"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-6 py-20 text-center flex-1 flex flex-col justify-center items-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-8">
          Production-Grade Influencer Marketing Platform
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Scale Influencer Campaigns with{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
            Automated Payouts
          </span>
        </h1>

        <p className="mt-6 text-lg text-slate-400 max-w-2xl leading-relaxed">
          CreatorHub connects top Brands with verified Creators. Manage applications, verify campaign proofs, and release instant wallet payouts securely.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
          <Link
            href="/register"
            className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 text-base transition-all"
          >
            Start Free Trial
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold rounded-xl flex items-center justify-center text-base transition-all"
          >
            Explore Platform
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 text-left w-full">
          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl">
            <Megaphone className="w-8 h-8 text-indigo-400 mb-4" />
            <h3 className="text-lg font-bold text-white">Campaign System</h3>
            <p className="text-slate-400 text-sm mt-2">
              Brands launch targeted campaigns with follower and engagement prerequisites.
            </p>
          </div>

          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl">
            <ShieldCheck className="w-8 h-8 text-violet-400 mb-4" />
            <h3 className="text-lg font-bold text-white">Proof Verification</h3>
            <p className="text-slate-400 text-sm mt-2">
              Creators upload verified proof of content publication for instant review.
            </p>
          </div>

          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl">
            <Wallet className="w-8 h-8 text-emerald-400 mb-4" />
            <h3 className="text-lg font-bold text-white">Wallet & Ledger</h3>
            <p className="text-slate-400 text-sm mt-2">
              Automated credit ledgering and instant withdrawal requests via Stripe or bank transfer.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 px-8 text-center text-slate-500 text-sm">
        © 2026 CreatorHub. Built with NestJS 11, Next.js 15, Prisma & Redis.
      </footer>
    </div>
  );
}

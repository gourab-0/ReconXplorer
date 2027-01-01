'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, Mail } from 'lucide-react';
import { requestPasswordReset } from '@/lib/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const result = await requestPasswordReset(email);
    if (result.error) setError(result.error.message);
    else setSent(true);
    setLoading(false);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-4 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className="mt-2 text-sm text-slate-400">We’ll send a secure reset link if an account matches that email.</p>
        {error && <p className="mt-5 flex gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-200"><AlertCircle className="h-5 w-5 shrink-0" />{error}</p>}
        {sent ? (
          <p className="mt-5 rounded-lg bg-emerald-500/10 p-4 text-sm text-emerald-200">If the account exists, Supabase has sent a password reset link.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm text-slate-300">Email
              <span className="relative mt-2 block">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500" placeholder="you@example.com" />
              </span>
            </label>
            <button disabled={loading} className="w-full rounded-xl bg-cyan-700 py-3 font-semibold disabled:opacity-50">{loading ? 'Sending…' : 'Send reset link'}</button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-slate-400"><Link href="/login" className="text-cyan-400 hover:text-cyan-300">Back to sign in</Link></p>
      </section>
    </main>
  );
}

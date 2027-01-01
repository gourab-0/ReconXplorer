'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, Lock, Mail, Shield } from 'lucide-react';
import { AdminChoiceModal } from '@/components/admin-choice-modal';
import { resendSignupConfirmation, signIn } from '@/lib/auth';

const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setCanResend(false);

    const { data, error } = await signIn(email, password);
    if (error) {
      setMessage({ type: 'error', text: error.message });
      setCanResend(/confirm|verification/i.test(error.message));
      setLoading(false);
      return;
    }

    if (data?.is_admin) {
      setShowAdminModal(true);
      setLoading(false);
      return;
    }
    router.push('/dashboard');
  }

  async function handleResendConfirmation() {
    setResending(true);
    setMessage(null);
    const { error } = await resendSignupConfirmation(email);
    setMessage(error
      ? { type: 'error', text: error.message }
      : { type: 'success', text: 'If this account is waiting for confirmation, Supabase has sent a new confirmation link.' });
    setResending(false);
  }

  function chooseAdminArea(choice: 'user' | 'admin') {
    if (choice === 'admin') {
      window.location.href = `${ADMIN_URL}/admin`;
      return;
    }
    router.push('/dashboard');
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 px-4 py-12 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-700/60 bg-slate-900/80 p-8 shadow-2xl backdrop-blur">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-700">
            <Shield className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-black tracking-tight">ReconXplorer</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to your security workspace</p>
        </div>

        {message && (
          <div className={`mb-5 flex gap-3 rounded-xl border p-4 text-sm ${message.type === 'error' ? 'border-red-500/50 bg-red-500/10 text-red-200' : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'}`}>
            {message.type === 'error' && <AlertCircle className="h-5 w-5 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        <form className="space-y-5" onSubmit={handleLogin}>
          <label className="block text-sm text-slate-300">
            Email
            <span className="relative mt-2 block">
              <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500"
                placeholder="you@example.com"
              />
            </span>
          </label>

          <label className="block text-sm text-slate-300">
            Password
            <span className="relative mt-2 block">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 py-3 pl-11 pr-12 text-white outline-none focus:border-cyan-500"
                placeholder="Your password"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </span>
          </label>

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-sm text-cyan-400 hover:text-cyan-300">Forgot password?</Link>
          </div>

          <button disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 py-3.5 font-semibold text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {canResend && (
          <button type="button" onClick={handleResendConfirmation} disabled={resending || !email} className="mt-4 w-full text-sm text-cyan-400 hover:text-cyan-300 disabled:opacity-50">
            {resending ? 'Sending link…' : 'Resend confirmation link'}
          </button>
        )}

        <p className="mt-7 text-center text-sm text-slate-400">
          New here? <Link href="/register" className="font-medium text-cyan-400 hover:text-cyan-300">Create an account</Link>
        </p>
      </section>

      <AdminChoiceModal isOpen={showAdminModal} onSelect={chooseAdminArea} />
    </main>
  );
}

'use client';

import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Building2, CheckCircle, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { signUp } from '@/lib/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const passwordIsValid = useMemo(
    () => password.length >= 10 && /[a-zA-Z]/.test(password) && /\d/.test(password) && /[!@#$%^&*(),.?":{}|<>]/.test(password),
    [password],
  );

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    const { data, error } = await signUp(email, password, fullName, organization);
    if (error) {
      setMessage({ type: 'error', text: error.message });
      setLoading(false);
      return;
    }

    if (data?.confirmationRequired) {
      setConfirmationSent(true);
      setMessage({
        type: 'success',
        text: 'Check your inbox for a Supabase confirmation link. Open it to confirm your account; you do not need to enter a code.',
      });
      setLoading(false);
      return;
    }

    router.replace('/dashboard');
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 px-4 py-12 text-slate-100">
      <section className="w-full max-w-lg rounded-2xl border border-slate-700/60 bg-slate-900/80 p-8 shadow-2xl backdrop-blur">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-700">
            <User className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-black tracking-tight">Create your account</h1>
          <p className="mt-2 text-sm text-slate-400">One password, with sign-in and recovery managed by Supabase</p>
        </div>

        {message && (
          <div className={`mb-5 flex gap-3 rounded-xl border p-4 text-sm ${message.type === 'error' ? 'border-red-500/50 bg-red-500/10 text-red-200' : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'}`}>
            {message.type === 'error' ? <AlertCircle className="h-5 w-5 shrink-0" /> : <CheckCircle className="h-5 w-5 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        {!confirmationSent && (
          <form className="space-y-4" onSubmit={handleRegister}>
            <label className="block text-sm text-slate-300">
              Full name
              <span className="relative mt-2 block">
                <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input required value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" className="w-full rounded-xl border border-slate-700 bg-slate-800/70 py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500" placeholder="Your name" />
              </span>
            </label>

            <label className="block text-sm text-slate-300">
              Email
              <span className="relative mt-2 block">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="w-full rounded-xl border border-slate-700 bg-slate-800/70 py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500" placeholder="you@example.com" />
              </span>
            </label>

            <label className="block text-sm text-slate-300">
              Organization <span className="text-slate-500">(optional)</span>
              <span className="relative mt-2 block">
                <Building2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input value={organization} onChange={(event) => setOrganization(event.target.value)} autoComplete="organization" className="w-full rounded-xl border border-slate-700 bg-slate-800/70 py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500" placeholder="Company or team" />
              </span>
            </label>

            <label className="block text-sm text-slate-300">
              Password
              <span className="relative mt-2 block">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input type={showPassword ? 'text' : 'password'} required minLength={10} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" className="w-full rounded-xl border border-slate-700 bg-slate-800/70 py-3 pl-11 pr-12 text-white outline-none focus:border-cyan-500" placeholder="At least 10 characters" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </span>
              <span className="mt-2 block text-xs text-slate-500">Use at least 10 characters, including a letter, number, and symbol.</span>
            </label>

            <button disabled={loading || !passwordIsValid} className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 py-3.5 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        )}

        <p className="mt-7 text-center text-sm text-slate-400">
          Already registered? <Link href="/login" className="font-medium text-cyan-400 hover:text-cyan-300">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

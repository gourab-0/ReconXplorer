'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Lock } from 'lucide-react';
import { updatePassword } from '@/lib/auth';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    void createClient().auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError || !data.session) router.replace('/login');
      else setLoading(false);
    });
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/\d/.test(password) || !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setError('Use at least 10 characters, including a letter, number, and symbol.');
      return;
    }
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }

    setSaving(true);
    const result = await updatePassword(password);
    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }
    router.replace('/dashboard');
  }

  if (loading) return <main className="min-h-screen bg-slate-950" />;

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 px-4 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">
        <h1 className="text-2xl font-bold">Choose a new password</h1>
        <p className="mt-2 text-sm text-slate-400">Set a password for your ReconXplorer account.</p>
        {error && <p className="mt-5 flex gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-200"><AlertCircle className="h-5 w-5 shrink-0" />{error}</p>}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-slate-300">New password
            <span className="relative mt-2 block">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input type="password" required autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-white outline-none focus:border-cyan-500" />
            </span>
          </label>
          <label className="block text-sm text-slate-300">Confirm password
            <input type="password" required autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-cyan-500" />
          </label>
          <button disabled={saving} className="w-full rounded-xl bg-cyan-700 py-3 font-semibold disabled:opacity-50">{saving ? 'Updating…' : 'Update password'}</button>
        </form>
      </section>
    </main>
  );
}

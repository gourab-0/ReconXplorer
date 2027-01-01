"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser, signOut } from "@/lib/api";

const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:3000";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const { error: signInError } = await createClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError("Sign-in failed. Check your email and password, then try again.");
      setIsSubmitting(false);
      return;
    }

    try {
      const user = await getCurrentUser();
      if (!user?.is_admin) {
        await signOut();
        setError("This account does not have administrator access.");
        setIsSubmitting(false);
        return;
      }

      router.replace("/admin");
    } catch {
      await signOut().catch(() => undefined);
      setError("The backend could not verify administrator access. Please try again later.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid-background flex min-h-screen items-center justify-center bg-black/95 px-4 py-12 text-gray-100">
      <section className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900/90 p-8 shadow-2xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-300">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold">Admin sign in</h1>
          <p className="mt-2 text-sm text-gray-400">
            Sign in with your ReconXplorer account. Admin access is checked by the backend.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="email">Email</label>
            <Input
              autoComplete="email"
              autoCapitalize="none"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">Password</label>
            <Input
              autoComplete="current-password"
              id="password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>

          {error && (
            <p aria-live="polite" className="rounded-md border border-red-900/70 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isSubmitting ? "Verifying access…" : "Sign in"}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm">
          <Link className="text-cyan-300 hover:text-cyan-200" href={`${DASHBOARD_URL}/forgot-password`}>
            Forgot password?
          </Link>
          <Link className="text-gray-400 hover:text-gray-200" href={DASHBOARD_URL}>
            Back to dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}

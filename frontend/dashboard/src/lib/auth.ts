import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

const API_BASE = "/api/proxy";

export interface AuthSession {
  id: string;
  email: string;
  full_name: string;
  organization?: string;
  is_admin: boolean;
  is_verified: boolean;
  api_limit_daily: number;
  api_limit_used: number;
  created_at?: string;
}

type AuthError = { message: string };

function authCallbackUrl(next: string) {
  const callback = new URL("/auth/callback", window.location.origin);
  callback.searchParams.set("next", next);
  return callback.toString();
}

async function loadAppProfile(session: Session): Promise<AuthSession> {
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.detail || "Could not load your account profile");
  }
  return body as AuthSession;
}

export async function signIn(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { data: null, error: { message: error.message } as AuthError };
  if (!data.session) {
    return { data: null, error: { message: "Supabase did not create a login session." } as AuthError };
  }

  try {
    const profile = await loadAppProfile(data.session);
    return { data: profile, error: null };
  } catch (profileError) {
    return {
      data: null,
      error: {
        message: profileError instanceof Error ? profileError.message : "Could not load your account profile",
      } as AuthError,
    };
  }
}

export async function signUp(email: string, password: string, fullName: string, organization: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, organization },
      emailRedirectTo: authCallbackUrl("/dashboard"),
    },
  });

  if (error) return { data: null, error: { message: error.message } as AuthError };
  if (data.session) {
    try {
      await loadAppProfile(data.session);
    } catch (profileError) {
      return {
        data: null,
        error: {
          message: profileError instanceof Error ? profileError.message : "Account created but profile setup failed",
        } as AuthError,
      };
    }
  }

  return {
    data: { confirmationRequired: !data.session },
    error: null,
  };
}

export async function resendSignupConfirmation(email: string) {
  const { error } = await createClient().auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: authCallbackUrl("/dashboard") },
  });
  return error ? { error: { message: error.message } as AuthError } : { error: null };
}

export async function requestPasswordReset(email: string) {
  const { error } = await createClient().auth.resetPasswordForEmail(email, {
    redirectTo: authCallbackUrl("/reset-password"),
  });
  return error ? { error: { message: error.message } as AuthError } : { error: null };
}

export async function updatePassword(password: string) {
  const { error } = await createClient().auth.updateUser({ password });
  return error ? { error: { message: error.message } as AuthError } : { error: null };
}

export async function signOut() {
  const { error } = await createClient().auth.signOut({ scope: "local" });
  if (error) throw new Error(error.message);
}

export async function getSession(): Promise<AuthSession | null> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) return null;

  try {
    return await loadAppProfile(data.session);
  } catch {
    return null;
  }
}

export async function updateProfile(data: { full_name?: string; organization?: string }): Promise<AuthSession> {
  const supabase = createClient();
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session) throw new Error("Please sign in again to update your profile.");

  const response = await fetch(`${API_BASE}/auth/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionData.session.access_token}`,
    },
    body: JSON.stringify(data),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.detail || "Profile update failed");
  return body as AuthSession;
}

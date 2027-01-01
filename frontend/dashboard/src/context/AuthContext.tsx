"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { getSession, signOut } from "@/lib/auth"
import { createClient } from "@/lib/supabase/client"
import type { AuthSession } from "@/lib/auth"

type User = AuthSession

type AuthContextType = {
  user: User | null
  loading: boolean
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  async function refreshUser() {
    try {
      const session = await getSession()
      if (!session) throw new Error("Not authenticated")
      setUser(session)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  async function logout() {
    await signOut()
    setUser(null)
  }

  useEffect(() => {
    const supabase = createClient()
    void refreshUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null)
        setLoading(false)
        return
      }

      // Defer work so the Supabase auth lock is released before reading the profile.
      window.setTimeout(() => void refreshUser(), 0)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return ctx
}

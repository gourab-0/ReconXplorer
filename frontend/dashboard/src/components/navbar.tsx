'use client'

import { User, X, LayoutDashboard, Search, Info, Zap, Brain, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { getSession } from '@/lib/auth'
import type { AuthSession } from '@/lib/auth'

export function Navbar() {
  const [showSidebar, setShowSidebar] = useState(false)
  const [userData, setUserData] = useState<AuthSession | null>(null)
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001'

  useEffect(() => {
    const fetchUser = async () => {
      const session = await getSession()
      if (session) setUserData(session)
    }
    fetchUser()
    // Refresh every minute to keep limit updated
    const interval = setInterval(fetchUser, 60000)
    return () => clearInterval(interval)
  }, [])

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-16 bg-slate-950/80 backdrop-blur-xl flex items-center justify-between px-8 z-40 border-b border-white/5">
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="flex items-center gap-3 group cursor-pointer hover:opacity-80 transition-opacity"
        >
          {/* The Icon Box */}
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white neon-glow-blue">
            <span className="material-symbols-outlined text-[22px]">radar</span>
          </div>

          {/* The Text */}
          <h2 className="text-white text-xl font-black tracking-tight uppercase">
            ReconXplorer
          </h2>
        </button>
      
      <div className="flex items-center gap-6 relative">
        {/* API Limit Indicator */}
        {userData && (
          <div className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full">
            <Zap size={14} className="text-blue-400 fill-blue-400" />
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest leading-none mb-0.5">Uplink Limit</span>
              <span className="text-xs font-black text-white leading-none">
                {userData?.api_limit_used ?? 0} / {userData?.api_limit_daily ?? 50}
              </span>
            </div>
          </div>
        )}

        <Link href="/dashboard/profile">
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white bg-white/5 rounded-xl border border-white/5">
            <User size={20} />
          </Button>
        </Link>
      </div>
    </nav>

      {/* Floating Sidebar */}
      {showSidebar && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setShowSidebar(false)}
          />
          {/* Sidebar */}
          <aside className="fixed left-0 top-16 h-screen w-64 bg-slate-950/95 backdrop-blur-xl border-r border-blue-500/20 p-6 flex flex-col z-50 overflow-y-auto">
            {/* Navigation Items */}
            <nav className="space-y-2">
              {[
                { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { href: '/dashboard/scan', label: 'Scan', icon: Search },
                { 
                  href: `${adminUrl}/admin`,
                  label: 'Admin Panel', 
                  icon: Shield,
                  adminOnly: true 
                },
                { href: '/dashboard/profile', label: 'Profile', icon: User },
                { href: '/dashboard/about', label: 'About', icon: Info },
              ].filter(item => !item.adminOnly || (userData && userData.is_admin)).map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setShowSidebar(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800/50 transition-all"
                  >
                    <Icon size={20} className="flex-shrink-0" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                )
              })}
            </nav>

            {/* Footer */}
            <div className="border-t border-blue-500/20 pt-4 mt-auto">
              <p className="text-xs text-gray-500 text-center">© 2026 ReconXplorer</p>
            </div>
          </aside>
        </>
      )}
    </>
  )
}

'use client'

import { SidebarProvider } from '@/context/sidebar-context'
import { Sidebar } from '@/components/sidebar'
import RequireAuth from '@/components/auth/RequireAuth'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RequireAuth>
      <SidebarProvider>
        <div className="flex h-screen bg-slate-950">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {children}
          </div>
        </div>
      </SidebarProvider>
    </RequireAuth>
  )
}

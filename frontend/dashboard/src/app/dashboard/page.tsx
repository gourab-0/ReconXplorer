'use client';

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { StatCard } from '@/components/stat-card'
import { IntelligenceOverview } from '@/components/intelligence-overview'
import { RecentScans } from '@/components/recent-scans'
import { TrendingUp, AlertTriangle, Target, Heart, Loader2, Globe, Zap, Plus, Shield } from 'lucide-react'
import { getSession } from '@/lib/auth'
import { getDashboardSummary } from '@/lib/api'
import Link from 'next/link'
import type { AuthSession } from '@/lib/auth'
import type { RecentScanItem } from '@/components/recent-scans'

// Define types for our data
interface DashboardData {
  stats: {
    totalScans: number
    criticalRisks: number
    activeTargets: number
    healthScore: number
    apiUsed: number
    apiLimit: number
    vulnerabilities: number
    assets: number
  }
  recentScans: RecentScanItem[]
}

export default function Dashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [user, setUser] = useState<AuthSession | null>(null)
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true)
    else setRefreshing(true)
    
    try {
      const summary = await getDashboardSummary()
      setData(summary)
      setError(null)
    } catch (err: unknown) {
      console.error("Failed to fetch dashboard data", err)
      setError("Unable to sync with security engine")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    const initDashboard = async () => {
      try {
        const session = await getSession()
        if (!session) {
          router.push('/login')
          return
        }
        setUser(session)
        await fetchData(true)
      } catch (error) {
        console.error("Dashboard initialization failed", error)
        router.push('/login')
      }
    }

    initDashboard()

    // Near-realtime updates: Poll every 10 seconds
    const interval = setInterval(() => {
      fetchData()
    }, 10000)

    return () => clearInterval(interval)
  }, [router, fetchData])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-blue-400 font-bold uppercase tracking-[0.2em] animate-pulse">Initializing Command Center</p>
        </div>
      </div>
    )
  }

  const stats = data?.stats || { 
    totalScans: 0, 
    criticalRisks: 0, 
    activeTargets: 0, 
    healthScore: 100, 
    apiUsed: 0, 
    apiLimit: 12,
    vulnerabilities: 0, 
    assets: 0 
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 w-full text-slate-200">
      <Navbar />
      <main className="flex-1 overflow-auto pt-20 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Command Center</h2>
                {refreshing && <Loader2 size={16} className="text-blue-500 animate-spin" />}
              </div>
              <p className="text-gray-400 font-medium tracking-tight">
                Welcome back, <span className="text-blue-400 font-black uppercase tracking-normal">{user?.full_name || 'Agent'}</span>. 
                Monitoring <span className="text-white font-bold">{stats.activeTargets} assets</span> in real-time.
              </p>
            </div>
            
            <div className="flex gap-3">
              <Link href="/dashboard/scan">
                <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-95">
                  <Plus size={14} />
                  New Operation
                </button>
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Operations"
              value={stats.totalScans.toString()}
              change={stats.totalScans > 0 ? "System Active" : "Waiting for start"}
              changeType="neutral"
              icon={<Target className="w-5 h-5 text-blue-400" />}
            />
            <StatCard
              label="Critical Assets"
              value={stats.criticalRisks.toString()}
              change={stats.criticalRisks > 0 ? "Immediate Action" : "No critical threats"}
              changeType={stats.criticalRisks > 0 ? "negative" : "positive"}
              icon={<AlertTriangle className="w-5 h-5 text-red-400" />}
            />
            <StatCard
              label="Uplink Usage"
              value={`${stats.apiUsed}/${stats.apiLimit}`}
              change="Account Quota"
              changeType={stats.apiUsed > stats.apiLimit * 0.8 ? "negative" : "positive"}
              icon={<Zap className="w-5 h-5 text-yellow-400" />}
            />
            <StatCard
              label="Defense Health"
              value={`${stats.healthScore}%`}
              change={stats.healthScore > 80 ? "Optimal Strength" : "Attention Required"}
              changeType={stats.healthScore > 80 ? "positive" : "negative"}
              icon={<Heart className="w-5 h-5 text-green-400" />}
            />
          </div>

          {/* Charts and Scans */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 min-h-[350px]">
              <IntelligenceOverview data={{
                totalScans: stats.totalScans,
                apiUsed: stats.apiUsed,
                assets: stats.assets,
                vulnerabilities: stats.vulnerabilities
              }} />
            </div>
            <div className="min-h-[350px]">
              <RecentScans scans={data?.recentScans || []} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

import { Navbar } from '@/components/navbar'
import { StatCard } from '@/components/stat-card'
import { IntelligenceOverview } from '@/components/intelligence-overview'
import { RecentScans } from '@/components/recent-scans'
import { TrendingUp, AlertTriangle, Target, Heart, Zap } from 'lucide-react'

export default function MockDashboard() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-950 w-full">
      <Navbar />
      <main className="flex-1 overflow-auto pt-20 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase italic">Command Center (Preview)</h2>
            <p className="text-gray-400 font-medium">Unified visibility across your entire security posture. (Mock Data)</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Operations"
              value="1,240"
              change="↑ 12% this week"
              changeType="positive"
              icon={<Target className="w-5 h-5 text-blue-400" />}
            />
            <StatCard
              label="Critical Assets"
              value="12"
              change="⚠ Action Required"
              changeType="negative"
              icon={<AlertTriangle className="w-5 h-5 text-red-400" />}
            />
            <StatCard
              label="Uplink Usage"
              value="4/10"
              change="Daily Tokens"
              changeType="positive"
              icon={<Zap className="w-5 h-5 text-yellow-400" />}
            />
            <StatCard
              label="Defense Health"
              value="94%"
              change="Optimal Strength"
              changeType="positive"
              icon={<Heart className="w-5 h-5 text-green-400" />}
            />
          </div>

          {/* Charts and Scans */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <IntelligenceOverview data={{
                totalScans: 1240,
                apiUsed: 4,
                assets: 156,
                vulnerabilities: 89
              }} />
            </div>
            <div className="min-h-[350px]">
              <RecentScans scans={[
                { id: '1', target: 'example.com', status: 'High', date: new Date().toISOString() },
                { id: '2', target: 'test-node.io', status: 'Low', date: new Date().toISOString() },
                { id: '3', target: 'api.service.vnet', status: 'Medium', date: new Date().toISOString() },
                { id: '4', target: 'staging.server', status: 'Clean', date: new Date().toISOString() },
              ]} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

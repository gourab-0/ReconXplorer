import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export interface RecentScanItem {
  id: string
  target: string
  status: string
  date: string
}

interface RecentScansProps {
  scans: RecentScanItem[]
}

export function RecentScans({ scans }: RecentScansProps) {
  const getStatusColor = (status: string) => {
    const s = status.toLowerCase()
    if (s === 'high' || s === 'critical') return 'bg-red-500/20 text-red-300'
    if (s === 'med' || s === 'medium') return 'bg-yellow-500/20 text-yellow-300'
    if (s === 'low') return 'bg-blue-500/20 text-blue-300'
    if (s === 'clean' || s === 'completed') return 'bg-green-500/20 text-green-300'
    return 'bg-slate-500/20 text-gray-300'
  }

  return (
    <div className="relative group h-full">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-cyan-600/20 to-blue-600/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300" />
      <div className="relative bg-slate-900/50 border border-blue-500/30 rounded-lg p-6 backdrop-blur-xl hover:border-blue-500/50 transition-all h-full flex flex-col">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Scans</h3>
        <div className="space-y-3 flex-1">
          {scans && scans.length > 0 ? (
            scans.map((scan) => (
              <div
                key={scan.id}
                className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-blue-500/20 hover:border-blue-500/30 transition-all"
              >
                <div className="flex-1 min-w-0 mr-2">
                  <p className="text-white font-medium text-sm truncate" title={scan.target}>{scan.target}</p>
                  <p className="text-gray-500 text-xs">{new Date(scan.date).toLocaleDateString()}</p>
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-xs font-semibold uppercase flex-shrink-0 ${getStatusColor(scan.status)}`}
                >
                  {scan.status}
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center bg-slate-800/20 rounded-lg border border-dashed border-blue-500/20">
              <p className="text-gray-500 text-sm italic">No recent scans found</p>
            </div>
          )}
        </div>
        <Link href="/dashboard/scan" className="w-full block mt-4">
          <Button className="w-full bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30" disabled={!scans || scans.length === 0}>
            View all activity <ArrowRight size={16} className="ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  )
}
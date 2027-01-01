import React from "react"
import { TrendingUp, AlertTriangle, Target, Heart } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  icon?: React.ReactNode
}

export function StatCard({
  label,
  value,
  change,
  changeType = 'neutral',
  icon,
}: StatCardProps) {
  return (
    <div className="relative group">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-cyan-600/20 to-blue-600/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300" />
      <div className="relative bg-slate-900/50 border border-blue-500/30 rounded-lg p-6 backdrop-blur-xl hover:border-blue-500/50 transition-all">
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-400 text-sm font-medium">{label}</span>
          {icon || <div className="w-8 h-8" />}
        </div>
        <div className="mb-2">
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        {change && (
          <p
            className={`text-xs font-medium ${
              changeType === 'positive'
                ? 'text-green-400'
                : changeType === 'negative'
                  ? 'text-red-400'
                  : 'text-blue-400'
            }`}
          >
            {change}
          </p>
        )}
      </div>
    </div>
  )
}

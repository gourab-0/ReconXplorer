'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export interface OverviewData {
  totalScans: number
  apiUsed: number
  assets: number
  vulnerabilities: number
}

interface IntelligenceOverviewProps {
  data: OverviewData
}

export function IntelligenceOverview({ data }: IntelligenceOverviewProps) {
  const chartData = [
    { name: 'Total Scans', value: data.totalScans, color: '#3b82f6' },
    { name: 'API Used', value: data.apiUsed, color: '#00ff9d' },
    { name: 'Assets', value: data.assets, color: '#0ea5e9' },
    { name: 'Vulnerabilities', value: data.vulnerabilities, color: '#ef4444' },
  ]

  return (
    <div className="relative group h-full">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-cyan-600/20 to-blue-600/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300" />
      <div className="relative bg-slate-900/50 border border-blue-500/30 rounded-[2rem] p-8 backdrop-blur-xl hover:border-blue-500/50 transition-all h-full shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <span className="material-symbols-outlined text-[120px]">analytics</span>
        </div>

        <div className="flex flex-col mb-8">
           <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">System Intelligence Overview</h3>
           <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mt-1">Operational Data Performance</p>
        </div>

        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="rgba(148, 163, 184, 0.5)" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
              dy={10}
              className="font-black uppercase tracking-tighter"
            />
            <YAxis 
              stroke="rgba(148, 163, 184, 0.5)" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '16px',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)'
              }}
              labelStyle={{ color: '#fff', fontWeight: 'bold', marginBottom: '4px', textTransform: 'uppercase', fontSize: '10px' }}
              itemStyle={{ color: '#3b82f6', fontSize: '12px', fontWeight: '900' }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="grid grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/5">
          {chartData.map((item, i) => (
            <div key={i} className="flex flex-col">
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">{item.name}</span>
              <span className="text-xl font-black text-white italic tracking-tighter">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

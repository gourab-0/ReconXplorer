'use client'

import { X, AlertTriangle, CheckCircle, Info, Download, TrendingUp, TrendingDown, ShieldAlert, Globe, Activity, Loader2, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import type { ScanOut, ServiceFinding } from '@/types/scan'
import { cn } from '@/lib/utils'
import { generateScanPDF } from '@/lib/pdf-generator'

interface ScanResultsModalProps {
  result: ScanOut
  onClose: () => void
}

export function ScanResultsModal({ result, onClose }: ScanResultsModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'ai' | 'passive' | 'threat' | 'active' | 'technical'>('overview')

  const {
    risk_score = 0,
    risk_level = 'low',
    risk_summary = { confidence: 'medium', breakdown: { recon: 0, threat: 0, active: 0 }, reasons: [] },
    risk_history = { trend: 'stable', delta: { delta: 0 } },
    risk_explanation = { overall_reasoning: [] },
    passive_summary,
    threat_summary,
    aggregated_result,
    tool,
    id,
    target_id,
    target_value,
    resolved_ip: resIp,
    output,
    ai_summary,
    subdomains = []
  } = result

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `scan_${id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  const target = target_value || passive_summary?.target || 'Unknown Target'
  const resolvedIp = resIp || passive_summary?.resolved_ip || 'N/A'

  const getSeverityColor = (severity: string = 'low') => {
    const s = severity?.toLowerCase() || 'low'
    const colorMap: Record<string, string> = {
      critical: 'text-red-400',
      high: 'text-red-300',
      medium: 'text-yellow-400',
      low: 'text-yellow-300',
      info: 'text-blue-300',
      clean: 'text-green-400',
    }
    return colorMap[s] || 'text-gray-400'
  }

  const getSeverityBgColor = (severity: string = 'low') => {
    const s = severity?.toLowerCase() || 'low'
    const bgMap: Record<string, string> = {
      critical: 'bg-red-500/10 border-red-500/30',
      high: 'bg-red-500/5 border-red-500/20',
      medium: 'bg-yellow-500/10 border-yellow-500/30',
      low: 'bg-yellow-500/5 border-yellow-500/20',
      info: 'bg-blue-500/10 border-blue-500/30',
      clean: 'bg-green-500/10 border-green-500/30',
    }
    return bgMap[s] || 'bg-slate-500/10 border-slate-500/30'
  }

  const getRiskScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-400'
    if (score >= 60) return 'text-red-300'
    if (score >= 40) return 'text-yellow-400'
    if (score >= 20) return 'text-yellow-300'
    return 'text-green-400'
  }

  const tabs = [
    { id: 'overview', label: 'Risk Overview' },
    { id: 'ai', label: 'AI Report' },
    { id: 'passive', label: 'Passive Recon' },
    { id: 'threat', label: 'Threat Intel' },
    { id: 'active', label: 'Active Scan' },
    { id: 'technical', label: 'Technical' },
  ]

  const activeFindings = aggregated_result?.summary || { findings_count: 0, severity: 'info', open_ports: [], services: [], technologies: [] }
  const passiveSources = passive_summary?.sources || {}
  const threatSources = threat_summary?.sources || {}
  const threatSignals = threat_summary?.signals || {}
  const passivePorts = passive_summary?.open_ports ?? []
  const vulnerabilities = passive_summary?.vulnerabilities ?? []
  const securityTrailsSubdomains = passiveSources.securitytrails?.subdomains ?? []
  const activeServices = activeFindings.services ?? []
  const activeTechnologies = activeFindings.technologies ?? []
  
  const ipqs = threatSources.ipqualityscore || {}
  const iphub = threatSources.iphub || {}
  
  const isVpn = ipqs.vpn || threatSignals.iphub_block_level === 2
  const isProxy = ipqs.proxy || threatSignals.iphub_block_level === 1
  const isTor = ipqs.tor || false

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-2 sm:p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      
      <div className="bg-slate-900/95 border border-white/10 rounded-xl backdrop-blur-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-[0_0_50px_-12px_rgba(59,130,246,0.5)] relative z-10 animate-in fade-in zoom-in-95 duration-300">
        
        {/* Top Glow bar */}
        <div className={cn("h-1 w-full bg-gradient-to-r", 
          risk_score >= 60 ? "from-red-600 via-orange-600 to-red-600" : "from-blue-600 via-cyan-600 to-blue-600"
        )} />

        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/5 bg-white/[0.02] shrink-0">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">Intelligence Report</h2>
                <div className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-black uppercase tracking-widest font-mono">
                  {tool}
                </div>
              </div>
              <p className="text-gray-500 mt-1 font-mono text-xs tracking-tight">
                TARGET: <span className="text-gray-300">{target}</span> 
                <span className="mx-2 opacity-20">|</span> 
                NODE: <span className="text-gray-300">{resolvedIp}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-gray-400 hover:text-white border border-white/5"
            >
              <X size={18} />
            </button>
          </div>

          {/* Core Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-black/20 border border-white/5 rounded-xl p-3">
              <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em] mb-1">Threat Score</p>
              <p className={cn("text-3xl font-black", getRiskScoreColor(risk_score))}>{risk_score}</p>
            </div>
            <div className="bg-black/20 border border-white/5 rounded-xl p-3">
              <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em] mb-1">Risk Level</p>
              <p className={cn("text-lg font-black uppercase tracking-tight", getSeverityColor(risk_level))}>
                {risk_level}
              </p>
            </div>
            <div className="bg-black/20 border border-white/5 rounded-xl p-3">
              <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em] mb-1">Confidence</p>
              <p className="text-lg font-black text-cyan-400 uppercase tracking-tight">{risk_summary?.confidence || 'Medium'}</p>
            </div>
            <div className="bg-black/20 border border-white/5 rounded-xl p-3">
              <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em] mb-1">Trend</p>
              <div className="flex items-center gap-2 mt-1">
                {risk_history?.trend === 'improving' && <TrendingDown size={18} className="text-green-400" />}
                {risk_history?.trend === 'degrading' && <TrendingUp size={18} className="text-red-400" />}
                <span className="text-lg font-black uppercase tracking-tight text-white">
                  {risk_history?.trend || 'Stable'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="px-4 sm:px-6 border-b border-white/5 bg-black/20 shrink-0">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  "relative px-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap",
                  activeTab === tab.id
                    ? "text-blue-400 border-b-2 border-blue-400"
                    : "text-gray-500 hover:text-gray-300"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-slate-950/50">
          
          {/* 1. Risk Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="glass-panel p-4 rounded-2xl border-blue-500/20">
                <h3 className="flex items-center gap-2 text-xs font-black text-white uppercase tracking-widest mb-3">
                  <ShieldAlert className="text-blue-400" size={16} />
                  Analytical Reasoning
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed font-medium">
                   {risk_explanation?.overall_reasoning?.join(' ') || 
                    risk_summary?.reasons?.join('. ') || 
                    "Security analysis engine has determined a baseline risk profile for this target infrastructure."}
                </p>
              </div>

              <div>
                <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-4">Cross-Layer Correlation</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Recon Layer */}
                  <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/5">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Passive</span>
                      <Globe size={14} className="text-blue-400" />
                    </div>
                    <div className="text-2xl font-black text-white mb-2">{risk_summary?.breakdown?.recon || 0}</div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ width: `${Math.min(risk_summary?.breakdown?.recon || 0, 100)}%` }} />
                    </div>
                  </div>

                  {/* Threat Layer */}
                  <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/5">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Intel</span>
                      <ShieldAlert size={14} className="text-yellow-400" />
                    </div>
                    <div className="text-2xl font-black text-white mb-2">{risk_summary?.breakdown?.threat || 0}</div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]" style={{ width: `${Math.min(risk_summary?.breakdown?.threat || 0, 100)}%` }} />
                    </div>
                  </div>

                  {/* Active Layer */}
                  <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/5">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active</span>
                      <Activity size={14} className="text-red-400" />
                    </div>
                    <div className="text-2xl font-black text-white mb-2">{risk_summary?.breakdown?.active || 0}</div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" style={{ width: `${Math.min(risk_summary?.breakdown?.active || 0, 100)}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Intelligence Report */}
          {activeTab === 'ai' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Zap size={80} className="text-blue-400" />
                </div>
                
                <h3 className="flex items-center gap-2 text-sm font-black text-white uppercase tracking-[0.2em] mb-6">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  AI Intelligence Summary
                </h3>

                {ai_summary ? (
                  <div className="prose prose-invert prose-xs max-w-none">
                    <div className="text-gray-300 leading-relaxed font-medium whitespace-pre-wrap font-sans text-sm bg-black/20 p-6 rounded-xl border border-white/5">
                      {ai_summary}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4 opacity-50" />
                    <p className="text-xs font-black text-gray-500 uppercase tracking-widest">
                      Processing findings through neural engine...
                    </p>
                    <p className="text-[10px] text-gray-600 mt-2">
                      This may take up to 30 seconds for complex scans.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2 text-center">Security Rating</p>
                  <div className="text-center">
                    <span className={cn("text-2xl font-black italic", getSeverityColor(risk_level))}>
                      {risk_level?.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2 text-center">Neural Confidence</p>
                  <div className="text-center text-2xl font-black italic text-cyan-400">
                    {risk_summary?.confidence?.toUpperCase() || 'HIGH'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Passive Recon */}
          {activeTab === 'passive' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Geo & Network */}
                <div className="space-y-4">
                   <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] border-b border-white/5 pb-3">Infrastructure Specs</h3>
                   <div className="space-y-3">
                     {[
                       { label: 'Primary IPv4', value: resolvedIp, color: 'text-cyan-400' },
                       { label: 'Location', value: `${passive_summary?.city || '-'}, ${passive_summary?.country || '-'}` },
                       { label: 'Coordinates', value: passive_summary?.location || '-' },
                       { label: 'Provider', value: passive_summary?.asn || '-', truncate: true },
                       { label: 'OS detected', value: passive_summary?.os || 'Unknown', color: 'text-blue-300' }
                     ].map((item, i) => (
                       <div key={i} className="flex justify-between items-center bg-white/[0.02] p-3 rounded-xl border border-white/5">
                         <span className="text-[10px] font-black text-gray-500 uppercase tracking-wider">{item.label}</span>
                         <span className={cn("text-xs font-bold", item.color || "text-gray-300", item.truncate && "max-w-[180px] truncate")}>{item.value}</span>
                       </div>
                     ))}
                   </div>
                </div>

                {/* Shodan */}
                 <div className="space-y-4">
                   <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] border-b border-white/5 pb-3">Exposure History (Shodan)</h3>
                   <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                     <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Historical Open Ports</p>
                     <div className="flex flex-wrap gap-2">
                        {passivePorts.length > 0 ? (
                          passivePorts.map((p) => (
                           <span key={p} className="px-2 py-1 bg-slate-800 text-blue-400 text-[10px] font-black rounded-lg border border-white/10">
                             {p}
                           </span>
                         ))
                       ) : <span className="text-gray-600 text-[10px] font-bold italic uppercase tracking-widest">Zero exposed ports found in registry</span>}
                     </div>

                      {vulnerabilities.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-white/5">
                          <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-3">Known CVEs (Registry)</p>
                          <div className="flex flex-wrap gap-2">
                            {vulnerabilities.map((v) => (
                              <span key={v} className="px-2 py-1 bg-red-500/10 text-red-400 text-[10px] font-black rounded-lg border border-red-500/20">
                                {v}
                              </span>
                            ))}
                          </div>
                        </div>
                     )}
                   </div>
                </div>
              </div>

              {/* Subdomains & DNS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                   <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-4">Discovered Assets</h3>
                   <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto custom-scrollbar">
                      {subdomains && subdomains.length > 0 ? (
                         subdomains.map((sub: string) => (
                           <span key={sub} className="px-2 py-1 bg-cyan-500/10 text-cyan-400 text-[10px] font-bold rounded-lg border border-cyan-500/20">
                             {sub}
                           </span>
                         ))
                      ) : securityTrailsSubdomains.length > 0 ? (
                         securityTrailsSubdomains.map((sub) => (
                           <span key={sub} className="px-2 py-1 bg-cyan-500/5 text-cyan-400 text-[10px] font-bold rounded-lg border border-cyan-500/20">
                             {sub}
                           </span>
                         ))
                      ) : <span className="text-gray-600 text-xs font-bold uppercase tracking-widest italic">No secondary assets identified</span>}
                   </div>
                </div>

                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                  <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-4">DNS Profile</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar font-mono text-[10px]">
                    {passive_summary?.dns?.endpoint ? (
                        Object.entries(passive_summary.dns).map(([k, v]) => (
                         v && typeof v === 'object' && !Array.isArray(v) ? null : (
                          <div key={k} className="flex justify-between border-b border-white/5 pb-1">
                            <span className="text-gray-500 uppercase">{k}:</span>
                            <span className="text-gray-300">{JSON.stringify(v)}</span>
                          </div>
                         )
                       ))
                    ) : <span className="text-gray-600 font-bold italic uppercase tracking-widest">No DNS records found</span>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Threat Intel */}
          {activeTab === 'threat' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
               <div className={cn("rounded-2xl p-6 border text-center relative overflow-hidden", getSeverityBgColor(threat_summary?.verdict || 'low'))}>
                  <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 opacity-10">
                    <ShieldAlert size={120} />
                  </div>
                  <p className="text-[10px] uppercase font-black tracking-[0.4em] opacity-50 mb-2">Global Intelligence Verdict</p>
                  <p className={cn("text-4xl font-black uppercase tracking-tighter", getSeverityColor(threat_summary?.verdict || 'low'))}>
                    {threat_summary?.verdict || 'Inconclusive'}
                  </p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                    <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4">Reputation Vectors</h4>
                    <ul className="space-y-3">
                      {[
                        { label: 'VirusTotal Detections', val: threatSignals?.virustotal_detections || 0, bad: () => (threatSignals?.virustotal_detections || 0) > 0 },
                        { label: 'AbuseIPDB Conf. Score', val: `${threatSignals?.abuseipdb_score || 0}%`, bad: () => (threatSignals?.abuseipdb_score || 0) > 20 },
                        { label: 'URLHaus Malware', val: threatSignals?.urlhaus_malware ? 'DETECTED' : 'CLEAN', bad: () => threatSignals?.urlhaus_malware },
                        { label: 'GSB Safety Check', val: threatSignals?.gsb_hit ? 'UNSAFE' : 'SECURE', bad: () => threatSignals?.gsb_hit }
                      ].map((item, i) => (
                        <li key={i} className="flex justify-between items-center text-xs">
                          <span className="text-gray-500 font-bold uppercase tracking-tighter">{item.label}</span>
                          <span className={cn("font-black", item.bad() ? "text-red-400" : "text-emerald-400")}>{item.val}</span>
                        </li>
                      ))}
                    </ul>
                 </div>

                 <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                    <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4">Network Anonymizers</h4>
                    <div className="grid grid-cols-3 gap-2 mb-6">
                      {[
                        { label: 'VPN', active: isVpn },
                        { label: 'Proxy', active: isProxy },
                        { label: 'Tor', active: isTor }
                      ].map((anon, i) => (
                        <div key={i} className={cn("flex flex-col items-center justify-center p-3 rounded-xl border", 
                          anon.active ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-white/[0.02] border-white/5 text-gray-600"
                        )}>
                          <span className="text-[10px] font-black uppercase mb-1">{anon.label}</span>
                          <span className="text-xs font-bold">{anon.active ? 'YES' : 'NO'}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                       <span className="text-xs font-black text-gray-500 uppercase tracking-widest">Fraud Risk Probability</span>
                       <span className={cn("text-xl font-black", (threatSignals?.ipqs_risk_score || 0) > 75 ? "text-red-400" : (threatSignals?.ipqs_risk_score || 0) > 50 ? "text-yellow-400" : "text-emerald-400")}>
                         {threatSignals?.ipqs_risk_score || 0}%
                       </span>
                    </div>
                 </div>
               </div>

               {threat_summary?.tags && threat_summary.tags.length > 0 && (
                 <div>
                   <p className="text-[10px] text-gray-500 mb-2 uppercase font-black tracking-widest">Threat Signals Identified</p>
                   <div className="flex flex-wrap gap-2">
                     {threat_summary.tags.map((tag: string) => (
                       <span key={tag} className="px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-[10px] font-black uppercase tracking-wider">
                         {tag}
                       </span>
                     ))}
                   </div>
                 </div>
               )}
            </div>
          )}

          {/* 4. Active Scan */}
          {activeTab === 'active' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                 <div className="px-6 py-4 border-b border-white/5 bg-white/[0.03]">
                    <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Real-time Service Inventory</h3>
                 </div>
                 <div className="divide-y divide-white/5">
                    {activeServices.length > 0 ? (
                      activeServices.map((svc: ServiceFinding, idx: number) => (
                        <div key={idx} className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center border border-white/10 text-blue-400 font-mono font-black text-lg group-hover:border-blue-500/50 transition-all">
                               {svc.port}
                             </div>
                             <div>
                               <p className="text-white text-xs font-black uppercase tracking-tight">{svc.service || 'Unknown Service'}</p>
                               <p className="text-gray-500 text-[10px] font-bold font-mono mt-0.5">{svc.product} {svc.version}</p>
                             </div>
                          </div>
                          <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 tracking-widest">
                            Verified Open
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-12 text-center text-gray-600 font-bold uppercase tracking-widest italic text-xs">No live services detected during active probe</div>
                    )}
                 </div>
              </div>

              <div>
                <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-4 ml-2">Software Technology Stack</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {activeTechnologies.length > 0 ? (
                    activeTechnologies.map((tech: string, idx: number) => (
                      <div key={idx} className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center gap-2 group hover:border-blue-500/30 transition-all">
                         <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                         <span className="text-gray-300 text-[10px] font-bold truncate uppercase tracking-tighter" title={tech}>{tech}</span>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-4 p-6 text-center text-gray-700 font-bold uppercase text-[10px] tracking-widest">Signature analysis inconclusive</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 5. Technical */}
          {activeTab === 'technical' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="bg-black/40 border border-white/5 rounded-2xl p-5 font-mono text-[10px] overflow-x-auto">
                 <p className="text-gray-600 mb-4 border-b border-white/5 pb-3 font-black uppercase tracking-widest"># System Meta Artifacts</p>
                 <div className="grid grid-cols-[140px_1fr] gap-y-3 text-gray-400">
                    <span className="text-gray-600 font-black">OPERATION ID:</span> <span className="text-white select-all">{id}</span>
                    <span className="text-gray-600 font-black">TARGET ID:</span> <span className="text-white select-all">{target_id}</span>
                    <span className="text-gray-600 font-black">ENGINE CLUSTER:</span> <span className="text-blue-400 font-black uppercase">{tool}</span>
                    <span className="text-gray-600 font-black">ISO TIMESTAMP:</span> <span className="text-gray-300">{passive_summary?.timestamp}</span>
                 </div>
              </div>

              {output && (
                <div className="space-y-3">
                  <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Raw Engine Stdout</h3>
                  <pre className="bg-black border border-white/5 p-5 rounded-2xl text-blue-400/70 text-[10px] font-mono overflow-auto max-h-[300px] custom-scrollbar selection:bg-blue-500/30">
                    {output}
                  </pre>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 border-t border-white/5 bg-white/[0.02] flex flex-col sm:flex-row justify-end gap-3 shrink-0">
          <Button 
            onClick={handleDownloadJSON}
            variant="outline" 
            className="h-10 px-6 border-white/10 bg-transparent text-gray-400 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-white/5 hover:text-white"
          >
            <Download size={14} className="mr-2" />
            Export JSON
          </Button>
          <Button 
            onClick={() => generateScanPDF(result)}
            variant="outline" 
            className="h-10 px-6 border-white/10 bg-transparent text-gray-400 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-white/5 hover:text-white"
          >
            <Download size={14} className="mr-2" />
            Download Intel Pack
          </Button>
          <Button onClick={onClose} className="h-10 px-8 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-blue-600/20 min-w-[140px]">
            Acknowledge
          </Button>
        </div>


      </div>
    </div>
  )
}

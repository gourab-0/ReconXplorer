'use client'

import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Play, 
  Check, 
  AlertCircle, 
  Loader2, 
  Globe, 
  Server,
  Terminal,
  Zap,
  ShieldCheck,
  Activity,
  ShieldAlert
} from 'lucide-react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { createTarget, createScan, getScan, getScanStatus, getOrCreateDefaultProject, getAllScans } from '@/lib/api'
import { ScanOut } from '@/types/scan'
import { ScanResultsModal } from '@/components/ScanResultsModal'
import ScanLoadingPage from '@/components/ScanLoadingPage'
import { useToast } from '@/hooks/use-toast'

// --- Scan State Enum ---
type ScanState = 'idle' | 'starting' | 'running' | 'completed' | 'failed';

export default function ScanPage() {
  const { toast } = useToast()
  // --- UI & Lifecycle State ---
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [url, setUrl] = useState('')
  const [selectedScanType, setSelectedScanType] = useState<string>('Full')
  const [currentPhase, setCurrentPhase] = useState<string>('Identifying')
  const [showModal, setShowModal] = useState(false)
  const [activeScanResult, setActiveScanResult] = useState<ScanOut | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [logs, setLogs] = useState<string[]>([])
  
  // --- History & Data State ---
  const [history, setHistory] = useState<ScanOut[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)

  // Polling ref to clear interval reliably
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Log simulation logic
  useEffect(() => {
    if (scanState === 'running') {
      const phaseLogs: Record<string, string[]> = {
        'Identifying': [
          '[INFO] Initializing reconnaissance module...',
          `[INFO] Target node identified: ${url}`,
          '[INFO] Resolving network path...',
          '[SUCCESS] Handshake established with target'
        ],
        'Passive Recon': [
          '[INFO] Starting passive reconnaissance...',
          '[INFO] Enumerating subdomains via DNS...',
          '[INFO] Querying certificate transparency logs...',
          '[SUCCESS] OSINT data gathering complete'
        ],
        'Threat Intel': [
          '[INFO] Initiating threat intelligence analysis...',
          '[INFO] Querying global threat feeds...',
          '[INFO] Checking domain reputation...',
          '[SUCCESS] Threat landscape mapped'
        ],
        'Active Scan': [
          '[INFO] Starting active vulnerability probing...',
          '[INFO] Port scanning initiated...',
          '[INFO] Service version detection in progress...',
          '[WARN] Security headers analysis: Missing CSP'
        ],
        'Finalizing': [
          '[INFO] Correlating scan results...',
          '[INFO] Generating risk matrix...',
          '[SUCCESS] Final report synchronized'
        ]
      }

      const currentPhaseLogs = phaseLogs[currentPhase] || [`[INFO] Current Operation: ${currentPhase}`]
      
      // Add logs one by one if they're not already there
      currentPhaseLogs.forEach((log, index) => {
        if (!logs.includes(log)) {
          setTimeout(() => {
            setLogs(prev => [...prev, log])
          }, index * 1000)
        }
      })
    } else if (scanState === 'idle') {
      setLogs([])
    }
  }, [currentPhase, scanState, url])

  const fetchHistory = useCallback(async () => {
    try {
      const data = await getAllScans()
      setHistory(data)
    } catch (err) {
      console.error("Failed to fetch scan history", err)
    } finally {
      setLoadingHistory(false)
    }
  }, [])

  useEffect(() => {
    fetchHistory()
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [fetchHistory])

  // --- Scan Lifecycle Logic ---
  const startScan = async () => {
    if (!url) return;
    
    // Transition: IDLE -> STARTING
    setScanState('starting');
    setError(null);
    setCurrentPhase('Connecting to Backend');
    setProgress(0);
    setActiveScanResult(null);
    
    try {
      // 1. Context Verification
      const project = await getOrCreateDefaultProject();
      
      // 2. Target Registration
      const targetRes = await createTarget(project.id, url);
      
      // 3. Trigger Engine
      const scanRes = await createScan(targetRes.id, 'nmap', selectedScanType.toLowerCase()); 
      const activeId = scanRes.scan_id;
      
      // Transition: STARTING -> RUNNING
      setScanState('running');
      setCurrentPhase('Initializing Analysis');

      // 4. Status Polling (Every 3 seconds)
      pollIntervalRef.current = setInterval(async () => {
        try {
          console.log("[POLLING] Fetching status for:", activeId);
          const statusRes = await getScanStatus(activeId);
          console.log("[POLLING] Response:", statusRes);
          
          if (statusRes.current_layer) {
             console.log("[POLLING] Setting phase:", statusRes.current_layer);
             setCurrentPhase(statusRes.current_layer);
          }
          
          const progressVal = Number(statusRes.progress);
          if (!isNaN(progressVal)) {
              console.log("[POLLING] Setting progress:", progressVal);
              setProgress(progressVal);
          }

          // Terminal State Transitions (Rely entirely on Backend)
          if (statusRes.status === 'completed' || statusRes.status === 'failed') {
            console.log("[POLLING] Terminal state reached:", statusRes.status);
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            
            if (statusRes.status === 'completed') {
                setScanState('completed');
                try {
                  const fullResult = await getScan(activeId);
                  setActiveScanResult(fullResult as ScanOut);
                  setShowModal(true);
                  
                  toast({
                    title: "Operation Success",
                    description: `Intelligence gathered for ${url}`,
                  })
                } catch (fetchErr) {
                  console.error("Failed to fetch final results", fetchErr);
                  setError("Results gathered but synchronization failed. Please check history.");
                }
            } else {
                setScanState('failed');
                const errorMsg = statusRes.error || "Intelligence engine reported a critical failure.";
                setError(errorMsg);
                
                toast({
                  variant: "destructive",
                  title: "Operation Failed",
                  description: errorMsg,
                })
            }

            setUrl('');
            setProgress(100);
            fetchHistory();
          }
        } catch (e) {
          console.error("[POLLING] Synchronization error:", e);
        }
      }, 3000);

    } catch (err: unknown) {
      console.error(err);
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      setScanState('failed');
      const errorMsg = err instanceof Error ? err.message : "Uplink handshake failed. Engine unreachable.";
      setError(errorMsg);
      
      toast({
        variant: "destructive",
        title: "Uplink Error",
        description: errorMsg,
      })
    }
  };

  const getOutcomeColor = (status: string, riskLevel: string) => {
    if (status !== 'completed') return 'bg-white/5 text-gray-400'
    const rl = riskLevel?.toLowerCase()
    if (rl === 'high' || rl === 'critical') return 'bg-red-500/10 text-red-400'
    if (rl === 'medium' || rl === 'med') return 'bg-yellow-500/10 text-yellow-400'
    return 'bg-emerald-500/10 text-emerald-400'
  }

  // Derived flags for cleaner JSX
  const isIdle = scanState === 'idle' || scanState === 'completed' || scanState === 'failed';
  const isWorking = scanState === 'starting' || scanState === 'running';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 w-full text-slate-200">
      <Navbar />
      <main className="flex-1 overflow-auto pt-20 pb-8 px-4 sm:px-8 custom-scrollbar">
        <div className="max-w-6xl mx-auto">
          
          {/* Header */}
          <div className="mb-8 animate-in fade-in slide-in-from-left-4 duration-700">
            <h2 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase italic">
              Autonomous <span className="text-blue-500">Scan</span>
            </h2>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Tactical Reconnaissance & Intelligence Engine</p>
          </div>

          {/* Real-time Progress Overlay */}
          {(scanState === 'running' || scanState === 'starting') && (
            <ScanLoadingPage 
              currentPhase={currentPhase} 
              progress={progress} 
            />
          )}

          {/* Error Feed */}
          {scanState === 'failed' && error && (
            <div className="mb-8 p-5 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4 text-red-400 animate-in shake duration-500">
              <AlertCircle size={24} />
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Operation Aborted</span>
                <span className="text-sm font-bold uppercase">{error}</span>
              </div>
              <button 
                className="ml-auto text-red-400 hover:text-red-300 uppercase text-[10px] font-black transition-colors"
                onClick={() => setScanState('idle')}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Configuration Console */}
          <div className="grid grid-cols-1 gap-6 mb-8">
            <div className="bg-slate-900/40 border border-white/5 rounded-[2rem] p-6 sm:p-8 backdrop-blur-3xl relative overflow-hidden group shadow-2xl">
              <div className="space-y-8 relative z-10">
                
                {/* Target Node Input */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 ml-1">
                    <Zap size={14} className="text-blue-500 fill-blue-500" />
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">Network Objective</label>
                  </div>
                  <div className="relative">
                    <Input
                      placeholder="Enter target domain or IP node..."
                      className="h-16 bg-black/40 border-white/10 text-white placeholder-gray-700 focus:border-blue-500/50 rounded-2xl pl-14 text-lg font-bold tracking-tight transition-all selection:bg-blue-500/30"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      disabled={isWorking}
                      onKeyDown={(e) => e.key === 'Enter' && startScan()}
                    />
                    <Globe className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-600" size={20} />
                  </div>
                </div>

                {/* Depth Profiles */}
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-1">Intelligence Depth</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { type: 'Passive', desc: 'STEALTH OSINT ONLY', icon: ShieldCheck, color: 'text-emerald-500' },
                      { type: 'Active', desc: 'DIRECT NODE PROBE', icon: Activity, color: 'text-yellow-500' },
                      { type: 'Full', desc: 'MAXIMUM INTELLIGENCE', icon: ShieldAlert, color: 'text-blue-500' }
                    ].map((item) => (
                      <button
                        key={item.type}
                        onClick={() => setSelectedScanType(item.type)}
                        disabled={isWorking}
                        className={`p-6 rounded-[1.5rem] text-left transition-all border relative group/btn overflow-hidden ${
                          selectedScanType === item.type
                            ? 'border-blue-500 bg-blue-500/5 shadow-[0_0_40px_rgba(59,130,246,0.15)]'
                            : 'border-white/5 bg-white/[0.02] hover:border-white/20'
                        }`}
                      >
                        <item.icon className={`mb-3 ${selectedScanType === item.type ? item.color : 'text-gray-600'}`} size={28} />
                        <p className="font-black text-white text-base uppercase italic tracking-tighter">{item.type}</p>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Execution Button */}
                <Button 
                  onClick={startScan}
                  disabled={isWorking || !url}
                  className="w-full h-20 bg-blue-600 hover:bg-blue-500 text-white font-black text-lg uppercase tracking-[0.3em] rounded-2xl transition-all shadow-[0_20px_50px_rgba(37,99,235,0.2)] active:scale-[0.98] relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                  {isWorking ? (
                    <div className="flex items-center gap-4 italic">
                      <Loader2 className="animate-spin" size={20} />
                      {scanState === 'starting' ? 'Initializing Uplink...' : 'Synchronizing Engine'}
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 italic">
                      <Play size={24} fill="currentColor" />
                      Initiate Operation
                    </div>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Operational Logs */}
          <div className="bg-slate-900/40 border border-white/5 rounded-[2rem] overflow-hidden backdrop-blur-3xl mb-8 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-black text-white uppercase tracking-[0.2em] text-sm italic">Operational Logs</h3>
              <div className="px-4 py-1.5 rounded-full bg-blue-500/10 text-[10px] text-blue-400 font-black uppercase tracking-widest border border-blue-500/20">
                {history.length} ACTIVE ARTIFACTS
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-white/[0.02] text-left">
                    <th className="py-4 px-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Target Node</th>
                    <th className="py-4 px-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Scanner</th>
                    <th className="py-4 px-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Status</th>
                    <th className="py-4 px-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Timestamp</th>
                    <th className="py-4 px-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Risk</th>
                    <th className="py-4 px-6 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loadingHistory ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <Loader2 className="animate-spin text-blue-500 mx-auto" size={32} />
                      </td>
                    </tr>
                  ) : history.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-20 text-center text-gray-600 font-black uppercase text-xs tracking-widest italic">
                        Awaiting initial deployment logs
                      </td>
                    </tr>
                  ) : (
                    history.map((scan) => (
                      <tr key={scan.id} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-4">
                            <Server size={14} className="text-blue-400" />
                            <span className="text-sm font-black text-white tracking-tight">{scan.target_value || 'Unknown'}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-[10px] font-black text-gray-500 uppercase">{scan.tool}</td>
                        <td className="py-4 px-6">
                          {scan.status === 'completed' ? (
                            <div className="flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase italic"><Check size={12} /> Verified</div>
                          ) : (
                            <div className="flex items-center gap-2 text-yellow-500 text-[10px] font-black uppercase italic"><Loader2 size={12} className="animate-spin" /> {scan.status}</div>
                          )}
                        </td>
                        <td className="py-4 px-6 text-[10px] font-bold text-gray-500 font-mono">
                          {scan.created_at ? new Date(scan.created_at).toLocaleString() : '-'}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest border border-current bg-opacity-10 ${
                            getOutcomeColor(scan.status, scan.risk_level)
                          }`}>
                            {scan.status === 'completed' ? (scan.risk_level || 'INFO') : scan.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-blue-400 hover:text-white hover:bg-blue-600/20 font-black uppercase text-[10px] tracking-widest rounded-xl"
                            onClick={async () => { 
                              const fullScan = await getScan(scan.id);
                              setActiveScanResult(fullScan as ScanOut); 
                              setShowModal(true); 
                            }}
                          >
                            Intel
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Result Display Overlay */}
      {showModal && activeScanResult && (
        <ScanResultsModal 
          result={activeScanResult} 
          onClose={() => {
            setShowModal(false);
            setScanState('idle');
          }} 
        />
      )}
    </div>
  )
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { 
  Target, 
  Radio, 
  Brain, 
  Zap, 
  ShieldCheck,
  Check,
  Loader2,
  Clock
} from 'lucide-react';

interface ScanLoadingPageProps {
  currentPhase: string;
  progress: number;
  logs: string[];
}

interface Phase {
  id: string;
  label: string;
  icon: React.ElementType;
  status: 'pending' | 'active' | 'completed';
}

const ScanLoadingPage: React.FC<ScanLoadingPageProps> = ({
  currentPhase,
  progress,
  logs,
}) => {
  const radarRef = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const phaseRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [displayedLogs, setDisplayedLogs] = useState<string[]>([]);

  const phases: Phase[] = [
    {
      id: 'target-identification',
      label: 'Target Identification',
      icon: Target,
      status: getPhaseStatus('target-identification', currentPhase, progress),
    },
    {
      id: 'passive-recon',
      label: 'Passive Reconnaissance',
      icon: Radio,
      status: getPhaseStatus('passive-recon', currentPhase, progress),
    },
    {
      id: 'threat-intelligence',
      label: 'Threat Intelligence Analysis',
      icon: Brain,
      status: getPhaseStatus('threat-intelligence', currentPhase, progress),
    },
    {
      id: 'vulnerability-probing',
      label: 'Active Vulnerability Probing',
      icon: Zap,
      status: getPhaseStatus('vulnerability-probing', currentPhase, progress),
    },
    {
      id: 'risk-correlation',
      label: 'Risk Correlation & Finalizing',
      icon: ShieldCheck,
      status: getPhaseStatus('risk-correlation', currentPhase, progress),
    },
  ];

  function getPhaseStatus(
    phaseId: string,
    current: string,
    prog: number
  ): 'pending' | 'active' | 'completed' {
    const phaseOrder = [
      'target-identification',
      'passive-recon',
      'threat-intelligence',
      'vulnerability-probing',
      'risk-correlation',
    ];
    const currentIndex = phaseOrder.indexOf(current);
    const phaseIndex = phaseOrder.indexOf(phaseId);

    if (phaseIndex < currentIndex) return 'completed';
    if (phaseIndex === currentIndex) return 'active';
    return 'pending';
  }

  // Initialize GSAP animations
  useEffect(() => {
    // Radar rotation animation
    if (radarRef.current) {
      gsap.to(radarRef.current, {
        rotation: 360,
        duration: 4,
        ease: 'none',
        repeat: -1,
      });
    }

    // Scan line sweep
    if (scanLineRef.current) {
      gsap.to(scanLineRef.current, {
        rotation: 360,
        duration: 3,
        ease: 'none',
        repeat: -1,
      });
    }

    // Pulsing glow effect
    if (glowRef.current) {
      gsap.to(glowRef.current, {
        scale: 1.2,
        opacity: 0.4,
        duration: 2,
        ease: 'power1.inOut',
        repeat: -1,
        yoyo: true,
      });
    }

    // Stagger in phase indicators on mount
    gsap.from(phaseRefs.current, {
      opacity: 0,
      x: -50,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power2.out',
    });
  }, []);

  // Animate progress bar changes
  useEffect(() => {
    if (progressBarRef.current) {
      gsap.to(progressBarRef.current, {
        width: `${progress}%`,
        duration: 0.8,
        ease: 'power2.out',
      });
    }
  }, [progress]);

  // Animate phase transitions
  useEffect(() => {
    const currentPhaseIndex = phases.findIndex((p) => p.id === currentPhase);
    if (currentPhaseIndex !== -1 && phaseRefs.current[currentPhaseIndex]) {
      gsap.fromTo(
        phaseRefs.current[currentPhaseIndex],
        { scale: 1 },
        {
          scale: 1.05,
          duration: 0.3,
          ease: 'back.out(1.7)',
          yoyo: true,
          repeat: 1,
        }
      );
    }
  }, [currentPhase]);

  // Handle logs with typewriter effect simulation
  useEffect(() => {
    if (logs.length <= displayedLogs.length) return;

    const appendTimer = window.setTimeout(() => {
      setDisplayedLogs(logs.slice(0, displayedLogs.length + 1));
      logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 20);

    return () => window.clearTimeout(appendTimer);
  }, [logs, displayedLogs.length]);

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center p-4 font-['Oxanium',_monospace] overflow-hidden relative">
      {/* CSS Variables */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Oxanium:wght@300;400;600;700;800&family=Share+Tech+Mono&display=swap');
        
        :root {
          --color-primary: #197fe6;
          --color-cyber-green: #00ff9d;
        }

        .glass-panel {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
        }

        .neon-glow-primary {
          box-shadow: 0 0 20px rgba(25, 127, 230, 0.5),
                      0 0 40px rgba(25, 127, 230, 0.3),
                      0 0 60px rgba(25, 127, 230, 0.1);
        }

        .neon-glow-green {
          box-shadow: 0 0 20px rgba(0, 255, 157, 0.5),
                      0 0 40px rgba(0, 255, 157, 0.3);
        }

        .text-cyber-green {
          color: var(--color-cyber-green);
        }

        .text-primary {
          color: var(--color-primary);
        }

        .grid-pattern {
          background-image: 
            linear-gradient(rgba(25, 127, 230, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(25, 127, 230, 0.05) 1px, transparent 1px);
          background-size: 50px 50px;
        }

        .scanline {
          background: linear-gradient(
            to bottom,
            transparent 0%,
            rgba(25, 127, 230, 0.1) 50%,
            transparent 100%
          );
          animation: scanline 8s linear infinite;
        }

        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }

        .terminal-text {
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.75rem;
        }
      `}</style>

      {/* Background Effects */}
      <div className="absolute inset-0 grid-pattern opacity-30"></div>
      <div className="scanline absolute inset-0 pointer-events-none"></div>
      
      {/* Radial gradient overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-[#197fe6]/5 via-transparent to-transparent"></div>

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-3 tracking-wider">
            RECON<span className="text-cyber-green">XPLORER</span>
          </h1>
          <div className="flex items-center justify-center gap-2 text-primary">
            <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></div>
            <p className="text-sm uppercase tracking-widest font-light">
              Advanced Reconnaissance in Progress
            </p>
            <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel - Radar Scanner */}
          <div className="glass-panel rounded-2xl p-8 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"></div>
            
            {/* Radar Container */}
            <div className="relative w-64 h-64 md:w-80 md:h-80 mb-6">
              {/* Outer glow */}
              <div
                ref={glowRef}
                className="absolute inset-0 rounded-full bg-primary/20 blur-3xl"
              ></div>
              
              {/* Radar circle rings */}
              <div className="absolute inset-0 rounded-full border-2 border-primary/30"></div>
              <div className="absolute inset-[15%] rounded-full border border-primary/20"></div>
              <div className="absolute inset-[30%] rounded-full border border-primary/20"></div>
              <div className="absolute inset-[45%] rounded-full border border-primary/20"></div>
              
              {/* Center dot */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cyber-green neon-glow-green"></div>
              
              {/* Rotating scan line */}
              <div
                ref={scanLineRef}
                className="absolute top-1/2 left-1/2 origin-left w-1/2 h-0.5"
                style={{
                  background: 'linear-gradient(to right, var(--color-primary), transparent)',
                }}
              ></div>
              
              {/* Rotating radar sweep */}
              <div
                ref={radarRef}
                className="absolute inset-0"
                style={{
                  background: 'conic-gradient(from 0deg, transparent 0%, rgba(25, 127, 230, 0.3) 10%, transparent 20%)',
                }}
              ></div>
              
              {/* Radar blips */}
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-cyber-green animate-pulse"
                  style={{
                    top: `${10 + ((i * 31 + 17) % 80)}%`,
                    left: `${10 + ((i * 47 + 29) % 80)}%`,
                    animationDelay: `${i * 0.3}s`,
                  }}
                ></div>
              ))}
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-md relative">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-gray-400 uppercase tracking-wider">
                  Scan Progress
                </span>
                <span className="text-lg font-bold text-cyber-green">
                  {progress.toFixed(0)}%
                </span>
              </div>
              <div className="relative h-3 bg-gray-900/50 rounded-full overflow-hidden border border-primary/30">
                <div
                  ref={progressBarRef}
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-cyber-green neon-glow-primary rounded-full transition-all"
                  style={{ width: '0%' }}
                ></div>
                {/* Progress bar shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Right Panel - Phase Indicators & Logs */}
          <div className="flex flex-col gap-6">
            {/* Phase Indicators */}
            <div className="glass-panel rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-primary to-cyber-green rounded-full"></div>
                Reconnaissance Phases
              </h2>
              <div className="space-y-3">
                {phases.map((phase, index) => {
                  const Icon = phase.icon;
                  return (
                    <div
                      key={phase.id}
                      ref={(el) => {
                        phaseRefs.current[index] = el;
                      }}
                      className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${
                        phase.status === 'active'
                          ? 'bg-primary/10 border-primary neon-glow-primary'
                          : phase.status === 'completed'
                          ? 'bg-cyber-green/5 border-cyber-green/30'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          phase.status === 'active'
                            ? 'bg-primary text-white'
                            : phase.status === 'completed'
                            ? 'bg-cyber-green text-gray-900'
                            : 'bg-gray-800 text-gray-500'
                        }`}
                      >
                        {phase.status === 'completed' ? (
                          <Check className="w-5 h-5" />
                        ) : phase.status === 'active' ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Clock className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-gray-400" />
                          <p
                            className={`font-semibold ${
                              phase.status === 'active'
                                ? 'text-white'
                                : phase.status === 'completed'
                                ? 'text-cyber-green'
                                : 'text-gray-400'
                            }`}
                          >
                            {phase.label}
                          </p>
                        </div>
                      </div>
                      {phase.status === 'active' && (
                        <div className="flex gap-1">
                          <div className="w-1 h-4 bg-primary rounded animate-pulse"></div>
                          <div className="w-1 h-4 bg-primary rounded animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                          <div className="w-1 h-4 bg-primary rounded animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Terminal Logs */}
            <div className="glass-panel rounded-2xl p-6 flex-1">
              <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-primary to-cyber-green rounded-full"></div>
                System Logs
              </h2>
              <div className="bg-black/40 rounded-lg p-4 h-64 overflow-y-auto border border-primary/20 terminal-text">
                {displayedLogs.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    Initializing reconnaissance modules...
                  </p>
                ) : (
                  <div className="space-y-1">
                    {displayedLogs.map((log, index) => (
                      <div
                        key={index}
                        className="flex gap-2 items-start hover:bg-white/5 px-2 py-1 rounded transition-colors"
                      >
                        <span className="text-cyber-green flex-shrink-0">
                          {new Date().toLocaleTimeString('en-US', {
                            hour12: false,
                          })}
                        </span>
                        <span className="text-gray-300 break-all">{log}</span>
                      </div>
                    ))}
                    <div ref={logsEndRef}></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-widest">
            Secure Channel Established • TLS 1.3 Encrypted • {new Date().getFullYear()} ReconXplorer
          </p>
        </div>
      </div>
    </div>
  );
};

export default ScanLoadingPage;

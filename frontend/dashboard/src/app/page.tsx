'use client';

import React, { useEffect, useRef } from 'react';
import TextType from '../components/TextType';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { Plus, AlertTriangle, Zap } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = mainRef.current?.querySelectorAll('section');
    sections?.forEach((section) => {
      gsap.fromTo(
        section,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[100] glass-panel h-16 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            {/* The Icon Box */}
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white neon-glow-blue">
              <span className="material-symbols-outlined text-[22px]">radar</span>
            </div>
            {/* The Text */}
            <h2 className="text-white text-xl font-black tracking-tight uppercase">ReconXplorer</h2>
          </div>
          <nav className="hidden md:flex items-center gap-10">
            <a className="text-slate-400 hover:text-white text-sm font-semibold transition-colors uppercase tracking-widest" href="#features">Features</a>
            <a className="text-slate-400 hover:text-white text-sm font-semibold transition-colors uppercase tracking-widest" href="#workflow">Workflow</a>
            <a className="text-slate-400 hover:text-white text-sm font-semibold transition-colors uppercase tracking-widest" href="#dashboard">Dashboard</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <button className="h-10 px-6 border border-blue-500/40 text-blue-400 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-blue-500/10 transition-all">
                Login
              </button>
            </Link>
            <Link href="/register">
              <button className="h-10 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-xs font-bold neon-glow-blue uppercase tracking-widest">
                Get Started
              </button>
            </Link>
          </div>
        </div>
      </header>
      <main ref={mainRef}>
        {/* HERO SECTION */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16 bg-[#030712]">
          <div className="absolute inset-0 grid-pattern opacity-40"></div>
          <div className="half-moon-object">
            <div className="half-moon-rim"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-20"></div>
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-[var(--primary)] to-transparent blur-sm"></div>
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 w-full text-center">
            <div className="max-w-3xl mx-auto space-y-6">
              <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-tight drop-shadow-2xl">
                <TextType 
                  text={["ReconXplorer"]}
                  typingSpeed={100}
                  showCursor={true}
                  cursorCharacter="_"
                  loop={false}
                  startOnVisible={true}
                />
              </h1>
              <div className="space-y-4">
                <h2 className="text-xl md:text-2xl font-bold text-blue-400 uppercase tracking-[0.2em]">
                  Automated Reconnaissance & OSINT Dashboard
                </h2>
                <p className="text-lg md:text-xl text-slate-400 leading-relaxed font-light">
                  Unified <span className="text-white font-medium">Reconnaissance</span>, <span className="text-white font-medium">Threat Intelligence</span> & <span className="text-white font-medium">Risk Correlation</span> Platform.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10">
                <Link href="/register">
                  <button className="h-14 px-10 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-full neon-glow-blue transition-all text-sm uppercase tracking-widest flex items-center gap-2">
                    Get Started
                    <span className="material-symbols-outlined text-sm">rocket_launch</span>
                  </button>
                </Link>
                <Link href="/dashboard-view">
                  <button className="h-14 px-10 glass-panel hover:bg-white/5 text-white font-black rounded-full border border-white/20 transition-all text-sm uppercase tracking-widest flex items-center gap-2">
                    View Dashboard
                    <span className="material-symbols-outlined text-sm">space_dashboard</span>
                  </button>
                </Link>
              </div>
            </div>
          </div>
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
            <span className="text-[10px] text-white uppercase tracking-[0.3em]">Explore</span>
            <div className="w-px h-12 bg-gradient-to-b from-blue-500 to-transparent"></div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="py-32 px-6 relative bg-[#020617]" id="features">
          <div className="max-w-7xl mx-auto">
            <div className="mb-20 text-center">
              <h2 className="text-4xl font-black text-white mb-4">Core Intelligence</h2>
              <p className="text-slate-400 max-w-xl mx-auto">
                Advanced scanning and analysis modules built for next-generation security operations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Passive Recon */}
              <div className="glass-card p-8 rounded-2xl group hover:border-blue-500/50 hover:shadow-[0_0_30px_-10px_rgba(59,130,246,0.45)] hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all duration-300">
                  <span className="material-symbols-outlined text-blue-500 text-3xl">visibility</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Passive Recon</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Stealthy OSINT gathering and infrastructure fingerprinting without direct interaction.
                </p>
              </div>

              {/* Threat Intel */}
              <div className="glass-card p-8 rounded-2xl group hover:border-purple-500/50 hover:shadow-[0_0_30px_-10px_rgba(168,85,247,0.45)] hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.5)] transition-all duration-300">
                  <span className="material-symbols-outlined text-purple-500 text-3xl">shield_with_heart</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Threat Intelligence</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Global threat feeds and vulnerability mapping integrated in real-time for instant context.
                </p>
              </div>

              {/* Active Scanning */}
              <div className="glass-card p-8 rounded-2xl group hover:border-[var(--cyber-green)]/60 hover:shadow-[0_0_30px_-10px_rgba(0,255,157,0.45)] hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,255,157,0.5)] transition-all duration-300">
                  <span className="material-symbols-outlined text-[var(--cyber-green)] text-3xl">radar</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Active Scanning</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Dynamic vulnerability discovery and deep-tissue infrastructure probing with precision.
                </p>
              </div>

              {/* Risk Correlation */}
              <div className="glass-card p-8 rounded-2xl group hover:border-orange-500/50 hover:shadow-[0_0_30px_-10px_rgba(249,115,22,0.45)] hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 rounded-xl bg-orange-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(249,115,22,0.5)] transition-all duration-300">
                  <span className="material-symbols-outlined text-orange-500 text-3xl">hub</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Risk Correlation</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Intelligent cross-referencing of discovered data points to identify critical attack paths.
                </p>
              </div>

              {/* Risk History */}
              <div className="glass-card p-8 rounded-2xl group lg:col-span-2 hover:border-blue-400/50 hover:shadow-[0_0_40px_-12px_rgba(96,165,250,0.45)] hover:-translate-y-1 transition-all duration-300">
                <div className="flex flex-col md:flex-row gap-8 items-start">
                  <div className="flex-1">
                    <div className="w-14 h-14 rounded-xl bg-blue-400/10 flex items-center justify-center mb-6 group-hover:shadow-[0_0_20px_rgba(96,165,250,0.5)] transition-all duration-300">
                      <span className="material-symbols-outlined text-blue-400 text-3xl">timeline</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Risk History</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      Comprehensive historical logs and chronological risk evolution tracking for long-term auditability.
                    </p>
                  </div>
                  <div className="w-full md:w-48 h-32 bg-slate-900/50 rounded-xl border border-white/5 flex items-end gap-1 p-2">
                    <div className="flex-1 bg-blue-500/20 h-1/2 rounded-sm"></div>
                    <div className="flex-1 bg-blue-500/30 h-3/4 rounded-sm"></div>
                    <div className="flex-1 bg-blue-500/40 h-2/3 rounded-sm"></div>
                    <div className="flex-1 bg-blue-500/60 h-full rounded-sm"></div>
                    <div className="flex-1 bg-blue-500/80 h-5/6 rounded-sm"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* WORKFLOW SECTION */}
        <section className="py-32 px-6 relative bg-[#030712] border-y border-white/5" id="workflow">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24">
              <h2 className="text-4xl font-black text-white mb-4">Autonomous Workflow</h2>
              <p className="text-slate-400">Streamlined process from asset discovery to final remediation.</p>
            </div>
            <div className="relative">

              {/* CONNECTING LINE */}
              <div className="hidden lg:block absolute top-10 left-0 right-0 h-[2px] bg-slate-800 z-0">
                <div className="w-full h-full flow-line-animate opacity-60"></div>
              </div>

              {/* STEPS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-12 relative z-10">

                {/* STEP 1: Target */}
                <div className="flex flex-col items-center text-center group hover:-translate-y-1 transition-all duration-300">
                  <div className="w-20 h-20 rounded-full glass-panel border border-blue-500/30 flex items-center justify-center mb-6 group-hover:border-blue-400 transition-all duration-300"
                       style={{ boxShadow: 'var(--step-shadow-blue)' }}>
                    <span className="material-symbols-outlined text-blue-400 text-3xl">adjust</span>
                  </div>
                  <h4 className="text-white font-bold mb-2">Target</h4>
                  <p className="text-xs text-slate-500 px-4">Define scope and assets</p>
                </div>

                {/* STEP 2: Discovery */}
                <div className="flex flex-col items-center text-center group hover:-translate-y-1 transition-all duration-300">
                  <div className="w-20 h-20 rounded-full glass-panel border border-white/10 flex items-center justify-center mb-6 group-hover:border-blue-400 transition-all duration-300"
                       style={{ boxShadow: 'var(--step-shadow-blue-alt)' }}>
                    <span className="material-symbols-outlined text-slate-400 text-3xl group-hover:text-blue-400 transition-colors">explore</span>
                  </div>
                  <h4 className="text-white font-bold mb-2">Discovery</h4>
                  <p className="text-xs text-slate-500 px-4">Passive & Active data pulls</p>
                </div>

                {/* STEP 3: Analysis */}
                <div className="flex flex-col items-center text-center group hover:-translate-y-1 transition-all duration-300">
                  <div className="w-20 h-20 rounded-full glass-panel border border-white/10 flex items-center justify-center mb-6 group-hover:border-blue-400 transition-all duration-300"
                       style={{ boxShadow: 'var(--step-shadow-blue-alt)' }}>
                    <span className="material-symbols-outlined text-slate-400 text-3xl group-hover:text-blue-400 transition-colors">troubleshoot</span>
                  </div>
                  <h4 className="text-white font-bold mb-2">Analysis</h4>
                  <p className="text-xs text-slate-500 px-4">Correlation of findings</p>
                </div>

                {/* STEP 4: Scoring */}
                <div className="flex flex-col items-center text-center group hover:-translate-y-1 transition-all duration-300">
                  <div className="w-20 h-20 rounded-full glass-panel border border-white/10 flex items-center justify-center mb-6 group-hover:border-blue-400 transition-all duration-300"
                       style={{ boxShadow: 'var(--step-shadow-blue-alt)' }}>
                    <span className="material-symbols-outlined text-slate-400 text-3xl group-hover:text-blue-400 transition-colors">monitoring</span>
                  </div>
                  <h4 className="text-white font-bold mb-2">Scoring</h4>
                  <p className="text-xs text-slate-500 px-4">Calculated risk priority</p>
                </div>

                {/* STEP 5: Explanation */}
                <div className="flex flex-col items-center text-center group hover:-translate-y-1 transition-all duration-300">
                  <div className="w-20 h-20 rounded-full glass-panel border border-[var(--cyber-green)]/30 flex items-center justify-center mb-6 group-hover:border-[var(--cyber-green)] transition-all duration-300"
                       style={{ boxShadow: 'var(--step-shadow-green)' }}>
                    <span className="material-symbols-outlined text-[var(--cyber-green)] text-3xl">task_alt</span>
                  </div>
                  <h4 className="text-white font-bold mb-2">Explanation</h4>
                  <p className="text-xs text-slate-500 px-4">Actionable remediation steps</p>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* DASHBOARD PREVIEW */}
        <section className="py-32 px-6 bg-[#020617]" id="dashboard">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-4xl font-black text-white mb-4">Command Center</h2>
              <p className="text-slate-400">Unified visibility across your entire security posture.</p>
            </div>

            <div className="max-w-6xl mx-auto">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary via-purple-600 to-primary rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative glass-panel rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                  {/* Browser Toolbar */}
                  <div className="bg-[#0f1623] px-4 py-3 border-b border-white/5 flex items-center gap-4">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                    </div>
                    <div className="flex-1 bg-black/40 rounded h-6 w-1/2 mx-auto border border-white/5 text-[10px] text-gray-600 flex items-center justify-center font-mono">
                      dashboard.reconxplorer.io
                    </div>
                  </div>

                  {/* Dashboard Content */}
                  <div className="p-6 bg-[#050A14] min-h-[500px] flex flex-col gap-6">
                    {/* Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-[#0f1623] p-4 rounded-lg border border-white/5">
                        <div className="text-gray-400 text-[10px] font-black uppercase tracking-wider mb-1 opacity-50">Total Scans</div>
                        <div className="text-2xl font-black text-white italic tracking-tighter">1,240</div>
                        <div className="text-blue-500 text-[10px] mt-1 font-black flex items-center gap-1 uppercase italic">
                          <Plus size={10} /> Active Ops
                        </div>
                      </div>
                      <div className="bg-[#0f1623] p-4 rounded-lg border border-white/5">
                        <div className="text-gray-400 text-[10px] font-black uppercase tracking-wider mb-1 opacity-50">Critical Risks</div>
                        <div className="text-2xl font-black text-red-400 italic tracking-tighter">12</div>
                        <div className="text-red-500 text-[10px] mt-1 font-black flex items-center gap-1 uppercase italic">
                          <AlertTriangle size={10} /> Action Required
                        </div>
                      </div>
                      <div className="bg-[#0f1623] p-4 rounded-lg border border-white/5">
                        <div className="text-gray-400 text-[10px] font-black uppercase tracking-wider mb-1 opacity-50">Uplink Usage</div>
                        <div className="text-2xl font-black text-yellow-400 italic tracking-tighter">4/10</div>
                        <div className="text-yellow-500 text-[10px] mt-1 font-black flex items-center gap-1 uppercase italic">
                          <Zap size={10} /> Daily Limit
                        </div>
                      </div>
                      <div className="bg-[#0f1623] p-4 rounded-lg border border-white/5">
                        <div className="text-gray-400 text-[10px] font-black uppercase tracking-wider mb-1 opacity-50">Defense Health</div>
                        <div className="text-2xl font-black text-green-400 italic tracking-tighter">94%</div>
                        <div className="text-green-500 text-[10px] mt-1 font-black uppercase italic tracking-widest leading-none">Optimal</div>
                      </div>
                    </div>

                    {/* Chart & Table */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
                      {/* Chart Area */}
                      <div className="lg:col-span-2 bg-[#0f1623] rounded-xl border border-white/5 p-6 flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                          <div>
                            <h3 className="text-white font-black text-sm uppercase italic tracking-tighter">Intelligence Overview</h3>
                            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-1">Operational Performance</p>
                          </div>
                          <div className="flex gap-2">
                            <span className="text-[10px] font-black text-white bg-blue-600 px-3 py-1 rounded-full uppercase tracking-widest italic">Live Status</span>
                          </div>
                        </div>
                        <div className="flex-1 flex items-end justify-between gap-4 px-2 pb-2">
                          <div className="w-full bg-blue-500/20 rounded-t-lg h-[60%] relative group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 rounded-full blur-[2px]"></div>
                          </div>
                          <div className="w-full bg-emerald-500/20 rounded-t-lg h-[40%] relative group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 rounded-full blur-[2px]"></div>
                          </div>
                          <div className="w-full bg-cyan-500/20 rounded-t-lg h-[80%] relative group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500 rounded-full blur-[2px]"></div>
                          </div>
                          <div className="w-full bg-red-500/20 rounded-t-lg h-[30%] relative group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-red-500 rounded-full blur-[2px]"></div>
                          </div>
                        </div>
                      </div>

                      {/* Recent Scans */}
                      <div className="lg:col-span-1 bg-[#0f1623] rounded-xl border border-white/5 p-6 flex flex-col">
                        <h3 className="text-white font-black text-sm uppercase italic tracking-tighter mb-4">Recent Operations</h3>
                        <div className="flex flex-col gap-3 overflow-hidden">
                          {/* Scan Rows */}
                          {[
                            { target: 'scanme.nmap.org', status: 'Clean', color: 'green', type: 'Full' },
                            { target: 'test-node.io', status: 'Medium', color: 'yellow', type: 'Active' },
                            { target: 'internal.vnet', status: 'High', color: 'red', type: 'Passive' }
                          ].map((scan, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all">
                              <div className="flex flex-col">
                                <span className="text-white text-[10px] font-black tracking-tight">{scan.target}</span>
                                <span className="text-gray-500 text-[9px] font-black uppercase tracking-widest">{scan.type} Scan</span>
                              </div>
                              <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase italic tracking-widest border border-${scan.color}-500/30 text-${scan.color}-400 bg-${scan.color}-500/5`}>
                                {scan.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#020617] border-t border-white/5 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-blue-600/20 flex items-center justify-center text-blue-500">
                  <span className="material-symbols-outlined text-sm">radar</span>
                </div>
                <h2 className="text-white text-lg font-black tracking-tight uppercase">ReconXplorer</h2>
              </div>
              <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                Academic Cybersecurity Project exploring automated OSINT and network reconnaissance methodologies.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-12">
              <div className="space-y-4">
                <h4 className="text-white text-[10px] font-black uppercase tracking-widest">Platform</h4>
                <ul className="space-y-2 text-sm text-slate-500">
                  <li><a className="hover:text-blue-400 transition-colors" href="#">Features</a></li>
                  <li><a className="hover:text-blue-400 transition-colors" href="#">Integrations</a></li>
                  <li><a className="hover:text-blue-400 transition-colors" href="#">Changelog</a></li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="text-white text-[10px] font-black uppercase tracking-widest">Tech Stack</h4>
                <div className="flex flex-wrap gap-4 pt-2">
                  <div className="flex flex-col items-center gap-1" title="React Engine">
                    <span className="material-symbols-outlined text-slate-600 text-xl">deployed_code</span>
                    <span className="text-[8px] text-slate-700 uppercase">React</span>
                  </div>
                  <div className="flex flex-col items-center gap-1" title="Python Backend">
                    <span className="material-symbols-outlined text-slate-600 text-xl">terminal</span>
                    <span className="text-[8px] text-slate-700 uppercase">Python</span>
                  </div>
                  <div className="flex flex-col items-center gap-1" title="Secure Containers">
                    <span className="material-symbols-outlined text-slate-600 text-xl">database</span>
                    <span className="text-[8px] text-slate-700 uppercase">Docker</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-[10px] text-slate-600 uppercase tracking-widest">© 2026 ReconXplorer Project. Not for commercial use.</p>
            <div className="flex gap-6 text-[10px] text-slate-600 uppercase tracking-widest">
              <a className="hover:text-white transition-colors" href="#">Privacy</a>
              <a className="hover:text-white transition-colors" href="#">License</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

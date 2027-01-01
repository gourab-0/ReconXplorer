'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface ScanLoadingPageProps {
  currentPhase: string;
  progress: number;
}

const ScanLoadingPage: React.FC<ScanLoadingPageProps> = ({
  progress,
}) => {
  const radarRef = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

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

  return (
    <div className="fixed inset-0 bg-[#030712] flex items-center justify-center p-4 overflow-hidden z-[100]" style={{ fontFamily: 'Oxanium, monospace' }}>
      
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-30 pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(rgba(25, 127, 230, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(25, 127, 230, 0.05) 1px, transparent 1px)',
             backgroundSize: '50px 50px' 
           }}></div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scanline-anim {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
      `}} />

      {/* Main Container - Centered and Compact */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-12">
        
        {/* Radar Scanner */}
        <div className="relative w-64 h-64 md:w-80 md:h-80">
          {/* Outer glow */}
          <div
            ref={glowRef}
            className="absolute inset-0 rounded-full bg-[#197fe6]/20 blur-3xl"
          ></div>
          
          {/* Radar circle rings */}
          <div className="absolute inset-0 rounded-full border-2 border-[#197fe6]/30"></div>
          <div className="absolute inset-[15%] rounded-full border border-[#197fe6]/20"></div>
          <div className="absolute inset-[30%] rounded-full border border-[#197fe6]/20"></div>
          <div className="absolute inset-[45%] rounded-full border border-[#197fe6]/20"></div>
          
          {/* Center dot */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#00ff9d]" 
               style={{ boxShadow: '0 0 20px rgba(0, 255, 157, 0.5), 0 0 40px rgba(0, 255, 157, 0.3)' }}></div>
          
          {/* Rotating scan line */}
          <div
            ref={scanLineRef}
            className="absolute top-1/2 left-1/2 origin-left w-1/2 h-0.5"
            style={{
              background: 'linear-gradient(to right, #197fe6, transparent)',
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
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-[#00ff9d] animate-pulse"
              style={{
                top: `${10 + ((i * 31 + 17) % 80)}%`,
                left: `${10 + ((i * 47 + 29) % 80)}%`,
                animationDelay: `${i * 0.3}s`,
              }}
            ></div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="w-full relative px-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] text-[#197fe6] font-black uppercase tracking-[0.3em]">
              Analyzing Infrastructure
            </span>
            <span className="text-xl font-bold text-[#00ff9d] italic">
              {progress.toFixed(0)}%
            </span>
          </div>
          <div className="relative h-2 bg-gray-900/50 rounded-full overflow-hidden border border-[#197fe6]/30">
            <div
              ref={progressBarRef}
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#197fe6] to-[#00ff9d] rounded-full transition-all"
              style={{ width: '0%', boxShadow: '0 0 20px rgba(25, 127, 230, 0.5)' }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanLoadingPage;

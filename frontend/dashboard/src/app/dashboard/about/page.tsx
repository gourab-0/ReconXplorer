'use client';

import React, { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { Navbar } from '@/components/navbar';

const DEFAULT_BEHIND_GRADIENT =
  'radial-gradient(farthest-side circle at var(--pointer-x) var(--pointer-y),hsla(266,100%,90%,var(--card-opacity)) 4%,hsla(266,50%,80%,calc(var(--card-opacity)*0.75)) 10%,hsla(266,25%,70%,calc(var(--card-opacity)*0.5)) 50%,hsla(266,0%,60%,0) 100%),radial-gradient(35% 52% at 55% 20%,#00ffaac4 0%,#073aff00 100%),radial-gradient(100% 100% at 50% 50%,#00c1ffff 1%,#073aff00 76%),conic-gradient(from 124deg at 50% 50%,#c137ffff 0%,#07c6ffff 40%,#07c6ffff 60%,#c137ffff 100%)';

const DEFAULT_INNER_GRADIENT = 'linear-gradient(145deg,#60496e30 0%,#71C4FF20 100%)';

const DEVELOPER_ICON_URLS = {
  shieldIcon: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/shield.svg',
};

const GRAIN_TEXTURE_URLS = {
  tech: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxwYXR0ZXJuIGlkPSJncmlkIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgICA8cGF0aCBkPSJNIDIwIDAgTCAwIDAgMCAyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSIvPgogICAgPC9wYXR0ZXJuPgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+Cjwvc3ZnPgo='
};

const ANIMATION_CONFIG = {
  SMOOTH_DURATION: 600,
  INITIAL_DURATION: 1500,
  INITIAL_X_OFFSET: 70,
  INITIAL_Y_OFFSET: 60,
};

const clamp = (value: number, min = 0, max = 100) => Math.min(Math.max(value, min), max);
const round = (value: number, precision = 3) => parseFloat(value.toFixed(precision));
const adjust = (value: number, fromMin: number, fromMax: number, toMin: number, toMax: number) =>
  round(toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin));
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const ProfileCard = ({
  avatarUrl = '/about-gourab.jpg',
  iconUrl = DEVELOPER_ICON_URLS.shieldIcon,
  grainUrl = GRAIN_TEXTURE_URLS.tech,
  behindGradient = DEFAULT_BEHIND_GRADIENT,
  innerGradient = DEFAULT_INNER_GRADIENT,
  showBehindGradient = true,
  className = '',
  enableTilt = true,
  name = 'GOURAB .G. GHOSH',
  title = 'Cybersecurity Engineer',
  handle = 'ggg',
  status = 'Online',
  bio = 'Cybersecurity engineer and webdeveloper specializing in threat detection, vulnerability assessment, and secure web application development.',
  skills = ['Cybersecurity', 'Web Developer', 'Penetration Testing', 'Network Security'],
  location = 'Mumbai, Maharashtra, India',
  experience = 'some years',
  email = 'gourabghosh828@gmail.com'
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const animationHandlers = useMemo(() => {
    if (!enableTilt) return null;

    let rafId: number | null = null;

    const updateCardTransform = (offsetX: number, offsetY: number, card: HTMLElement, wrap: HTMLElement) => {
      if (isFlipped) return;

      const width = card.clientWidth;
      const height = card.clientHeight;
      const percentX = clamp((100 / width) * offsetX);
      const percentY = clamp((100 / height) * offsetY);
      const centerX = percentX - 50;
      const centerY = percentY - 50;

      const properties = {
        '--pointer-x': `${percentX}%`,
        '--pointer-y': `${percentY}%`,
        '--background-x': `${adjust(percentX, 0, 100, 35, 65)}%`,
        '--background-y': `${adjust(percentY, 0, 100, 35, 65)}%`,
        '--pointer-from-center': `${clamp(Math.hypot(percentY - 50, percentX - 50) / 50, 0, 1)}`,
        '--pointer-from-top': `${percentY / 100}`,
        '--pointer-from-left': `${percentX / 100}`,
        '--rotate-x': `${round(-(centerX / 5))}deg`,
        '--rotate-y': `${round(centerY / 4)}deg`
      };

      Object.entries(properties).forEach(([property, value]) => {
        wrap.style.setProperty(property, value);
      });
    };

    const createSmoothAnimation = (duration: number, startX: number, startY: number, card: HTMLElement, wrap: HTMLElement) => {
      const startTime = performance.now();
      const targetX = wrap.clientWidth / 2;
      const targetY = wrap.clientHeight / 2;

      const animationLoop = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = clamp(elapsed / duration, 0, 1);
        const easedProgress = easeInOutCubic(progress);
        const currentX = adjust(easedProgress, 0, 1, startX, targetX);
        const currentY = adjust(easedProgress, 0, 1, startY, targetY);

        updateCardTransform(currentX, currentY, card, wrap);

        if (progress < 1) {
          rafId = requestAnimationFrame(animationLoop);
        }
      };

      rafId = requestAnimationFrame(animationLoop);
    };

    return {
      updateCardTransform,
      createSmoothAnimation,
      cancelAnimation: () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }, [enableTilt, isFlipped]);

  const handlePointerMove = useCallback(
    (event: PointerEvent) => {
      const card = cardRef.current;
      const wrap = wrapRef.current;
      if (!card || !wrap || !animationHandlers || isFlipped) return;
      const rect = card.getBoundingClientRect();
      animationHandlers.updateCardTransform(event.clientX - rect.left, event.clientY - rect.top, card, wrap);
    },
    [animationHandlers, isFlipped]
  );

  const handlePointerEnter = useCallback(() => {
    const card = cardRef.current;
    const wrap = wrapRef.current;
    if (!card || !wrap || !animationHandlers || isFlipped) return;
    animationHandlers.cancelAnimation();
    wrap.classList.add('active');
    card.classList.add('active');
  }, [animationHandlers, isFlipped]);

  const handlePointerLeave = useCallback(
    (event: PointerEvent) => {
      const card = cardRef.current;
      const wrap = wrapRef.current;
      if (!card || !wrap || !animationHandlers || isFlipped) return;
      animationHandlers.createSmoothAnimation(ANIMATION_CONFIG.SMOOTH_DURATION, event.offsetX, event.offsetY, card, wrap);
      wrap.classList.remove('active');
      card.classList.remove('active');
    },
    [animationHandlers, isFlipped]
  );

  const handleCardClick = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  useEffect(() => {
    if (!enableTilt || !animationHandlers) return;
    const card = cardRef.current;
    const wrap = wrapRef.current;
    if (!card || !wrap) return;

    if (!isFlipped) {
      card.addEventListener('pointerenter', handlePointerEnter);
      card.addEventListener('pointermove', handlePointerMove);
      card.addEventListener('pointerleave', handlePointerLeave);

      const initialX = wrap.clientWidth - ANIMATION_CONFIG.INITIAL_X_OFFSET;
      const initialY = ANIMATION_CONFIG.INITIAL_Y_OFFSET;
      animationHandlers.updateCardTransform(initialX, initialY, card, wrap);
      animationHandlers.createSmoothAnimation(ANIMATION_CONFIG.INITIAL_DURATION, initialX, initialY, card, wrap);
    }

    return () => {
      card.removeEventListener('pointerenter', handlePointerEnter);
      card.removeEventListener('pointermove', handlePointerMove);
      card.removeEventListener('pointerleave', handlePointerLeave);
      animationHandlers.cancelAnimation();
    };
  }, [enableTilt, animationHandlers, handlePointerMove, handlePointerEnter, handlePointerLeave, isFlipped]);

  const cardStyle = useMemo(
    () => ({
      '--icon': iconUrl ? `url(${iconUrl})` : 'none',
      '--grain': grainUrl ? `url(${grainUrl})` : 'none',
      '--behind-gradient': showBehindGradient ? (behindGradient ?? DEFAULT_BEHIND_GRADIENT) : 'none',
      '--inner-gradient': innerGradient ?? DEFAULT_INNER_GRADIENT
    } as React.CSSProperties & Record<`--${string}`, string>),
    [iconUrl, grainUrl, showBehindGradient, behindGradient, innerGradient]
  );

  const styles = `
    .pc-container {
      height: 100vh;
      width: 100%;
      background-color: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      overflow: hidden;
    }
    
    .pc-card-wrapper { 
      perspective: 1000px; 
      transform: translate3d(0, 0, 0.1px); 
      position: relative; 
      touch-action: none; 
    }
    
    .pc-card-wrapper::before { 
      content: ''; 
      position: absolute; 
      inset: -20px; 
      background: inherit; 
      background-position: inherit; 
      border-radius: 30px; 
      transition: all 0.5s ease; 
      filter: contrast(2) saturate(2) blur(36px); 
      transform: scale(0.8) translate3d(0, 0, 0.1px); 
      background-size: 100% 100%; 
      background-image: var(--behind-gradient); 
      opacity: var(--card-opacity);
    }
    
    .pc-card-wrapper:hover, .pc-card-wrapper.active { --card-opacity: 1; }
    
    .pc-card { 
      height: 75svh; 
      max-height: 550px; 
      aspect-ratio: 0.718; 
      border-radius: 30px; 
      position: relative; 
      transition: transform 0.8s cubic-bezier(0.4, 0.0, 0.2, 1); 
      transform-style: preserve-3d; 
      cursor: pointer; 
    }
    
    .pc-card.flipped { transform: rotateY(180deg); }
    .pc-card:not(.flipped):hover, .pc-card:not(.flipped).active { 
      transition: none; 
      transform: rotateX(var(--rotate-y)) rotateY(var(--rotate-x)); 
    }
    
    .pc-card-face { 
      position: absolute; 
      inset: 0; 
      backface-visibility: hidden; 
      border-radius: 30px; 
      overflow: hidden; 
    }
    
    .pc-card-front { 
      background-blend-mode: color-dodge, normal, normal, normal;
      box-shadow: rgba(0, 0, 0, 0.8) calc((var(--pointer-from-left) * 10px) - 3px) calc((var(--pointer-from-top) * 20px) - 6px) 20px -5px;
      background-size: 100% 100%;
      background-position: 0 0, 0 0, 50% 50%, 0 0;
      background-image: var(--behind-gradient);
    }
    
    .pc-card-back { 
      transform: rotateY(180deg); 
      background: linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%); 
      backdrop-filter: blur(20px); 
      border: 1px solid rgba(255, 255, 255, 0.1); 
    }
    
    .pc-inside { 
      position: absolute; 
      inset: 1px; 
      border-radius: 30px; 
      background-image: var(--inner-gradient); 
      background-color: rgba(0, 0, 0, 0.3);
      overflow: hidden; 
    }
    
    .pc-avatar-image { 
      width: 100%; 
      height: 100%; 
      object-fit: cover; 
      position: absolute; 
      inset: 0;
      opacity: 1;
      filter: contrast(1.1) brightness(1.0) saturate(1.1);
      z-index: 2;
    }
    
    .pc-shine { 
      position: absolute;
      inset: 0;
      mask-image: var(--icon); 
      mask-mode: luminance; 
      mask-repeat: repeat; 
      mask-size: 150%; 
      mask-position: top calc(200% - (var(--background-y) * 5)) left calc(100% - var(--background-x)); 
      transition: filter 0.6s ease; 
      filter: brightness(0.9) contrast(1.1) saturate(0.3) opacity(0.15);
      mix-blend-mode: color-dodge; 
      z-index: 3;
      pointer-events: none;
      background: transparent;
      background-size: 500% 500%, 300% 300%, 200% 200%;
      background-position: 0 var(--background-y), var(--background-x) var(--background-y), center;
      background-blend-mode: color, hard-light;
      background-image: repeating-linear-gradient(0deg, hsl(2, 100%, 73%) calc(5% * 1), hsl(53, 100%, 69%) calc(5% * 2), hsl(93, 100%, 69%) calc(5% * 3), hsl(176, 100%, 76%) calc(5% * 4), hsl(228, 100%, 74%) calc(5% * 5), hsl(283, 100%, 73%) calc(5% * 6), hsl(2, 100%, 73%) calc(5% * 7)), repeating-linear-gradient(-45deg, #0e152e 0%, hsl(180, 10%, 60%) 3.8%, hsl(180, 29%, 66%) 4.5%, hsl(180, 10%, 60%) 5.2%, #0e152e 10%, #0e152e 12%), radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y), hsla(0, 0%, 0%, 0.1) 12%, hsla(0, 0%, 0%, 0.15) 20%, hsla(0, 0%, 0%, 0.25) 120%);
    }
    
    .pc-glare { 
      position: absolute;
      inset: 0;
      background-image: radial-gradient(farthest-corner circle at var(--pointer-x) var(--pointer-y), hsl(248, 25%, 80%) 12%, hsla(207, 40%, 30%, 0.8) 90%); 
      mix-blend-mode: overlay; 
      filter: brightness(1.0) contrast(1.0) opacity(0.4);
      z-index: 4; 
      pointer-events: none;
    }
    
    .pc-text-overlay { 
      position: absolute; 
      bottom: 30px; 
      left: 0; 
      right: 0; 
      z-index: 5; 
      text-align: center; 
      pointer-events: none;
    }
    
    .pc-name { 
      font-weight: 800; 
      margin: 0 0 4px 0; 
      font-size: 1.5rem; 
      color: white;
      text-shadow: 0 2px 10px rgba(0,0,0,0.5);
    }
    
    .pc-title { 
      font-weight: 500; 
      font-size: 0.9rem; 
      color: rgba(255,255,255,0.8);
    }
    
    .pc-back-content { 
      padding: 30px; 
      display: flex; 
      flex-direction: column; 
      height: 100%; 
      color: white; 
      text-align: left; 
    }
    
    .pc-back-name { font-size: 1.5rem; font-weight: 800; margin-bottom: 4px; color: #60a5fa; }
    .pc-back-bio { font-size: 0.85rem; line-height: 1.5; color: #cbd5e1; margin: 15px 0; }
    .pc-skill-tag { 
      background: rgba(59, 130, 246, 0.2); 
      border: 1px solid rgba(59, 130, 246, 0.3); 
      padding: 2px 10px; 
      border-radius: 99px; 
      font-size: 0.75rem; 
      margin: 2px;
      display: inline-block;
    }
    .pc-info-item { margin-bottom: 12px; }
    .pc-info-label { font-size: 0.7rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
    .pc-info-value { font-size: 0.85rem; color: white; }
  `;

  return (
    <div className="flex flex-col min-h-screen bg-slate-950">
      <Navbar />
      <style>{styles}</style>
      <div className="pc-container pt-20">
        <div ref={wrapRef} className={`pc-card-wrapper ${className}`.trim()} style={cardStyle}>
          <section ref={cardRef} className={`pc-card ${isFlipped ? 'flipped' : ''}`} onClick={handleCardClick}>
            <div className="pc-card-face pc-card-front">
              <div className="pc-inside">
                <img className="pc-avatar-image" src={avatarUrl} alt={`${name} avatar`} loading="lazy" />
                <div className="pc-shine" />
                <div className="pc-glare" />
                <div className="pc-text-overlay">
                  <h3 className="pc-name">{name}</h3>
                  <p className="pc-title">{title}</p>
                </div>
              </div>
            </div>
            
            <div className="pc-card-face pc-card-back">
              <div className="pc-back-content">
                <h2 className="pc-back-name">{name}</h2>
                <p className="pc-back-bio">{bio}</p>
                
                <div className="mb-6">
                  <p className="pc-info-label mb-2">Technical Skills</p>
                  <div className="flex flex-wrap">
                    {skills.map((skill, index) => (
                      <span key={index} className="pc-skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-auto">
                  <div className="pc-info-item">
                    <p className="pc-info-label">Location</p>
                    <p className="pc-info-value">{location}</p>
                  </div>
                  <div className="pc-info-item">
                    <p className="pc-info-label">Experience</p>
                    <p className="pc-info-value">{experience}</p>
                  </div>
                </div>

                <div className="mt-2">
                  <div className="pc-info-item">
                    <p className="pc-info-label">Email</p>
                    <p className="pc-info-value text-xs">{email}</p>
                  </div>
                  <div className="pc-info-item">
                    <p className="pc-info-label">Status</p>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      <p className="pc-info-value">{status}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default function AboutPage() {
  return <ProfileCard />;
}

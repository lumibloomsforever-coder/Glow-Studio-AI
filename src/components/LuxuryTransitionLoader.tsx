import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { TransitionConfig } from '../data/transitions';

interface LuxuryTransitionLoaderProps {
  config: TransitionConfig;
  onComplete: () => void;
}

const RING_SIZE = 180;
const STROKE_WIDTH = 6;
const RADIUS = 74;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const LuxuryTransitionLoader: React.FC<LuxuryTransitionLoaderProps> = ({
  config,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  const finishedRef = useRef(false);
  const gradientId = useId();
  const glowId = useId();

  useEffect(() => {
    finishedRef.current = false;
    setProgress(0);
    setClosing(false);

    const duration = Math.max(400, config.durationMs);
    const startTime = performance.now();
    let rafId = 0;
    let closeTimer = 0;

    const completeNow = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setClosing(true);
      closeTimer = window.setTimeout(() => {
        onComplete();
      }, 170);
    };

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth game-gauge easing (quick lively start, silky finish)
      const eased = 1 - Math.pow(1 - t, 2.15);
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t >= 1) {
        completeNow();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') completeNow();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(closeTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [config.id, config.durationMs, onComplete]);

  const handleSkip = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setClosing(true);
    window.setTimeout(onComplete, 120);
  };

  const dashOffset = CIRCUMFERENCE * (1 - progress / 100);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${config.title} ${progress}%`}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#F6EFEA]/95 px-6 backdrop-blur-md transition-opacity duration-200 ${
        closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient Champagne Linen & Gold radial wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(222,198,206,0.5) 0%, rgba(197,155,95,0.08) 38%, rgba(246,239,234,0.96) 72%)',
        }}
      />

      <div className="relative flex w-full max-w-[560px] flex-col items-center text-center">
        {/* Luxury Game-Inspired Circular Progress Gauge */}
        <div className="relative flex h-[176px] w-[176px] sm:h-[192px] sm:w-[192px] items-center justify-center">
          {/* Outer slow-shimmering Champagne Gold hairline orbit */}
          <svg
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full animate-[spin_18s_linear_infinite]"
          >
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={84}
              fill="none"
              stroke="#C59B5F"
              strokeWidth="1"
              strokeDasharray="4 8"
              strokeOpacity="0.55"
            />
          </svg>

          {/* Main Progress SVG Ring */}
          <svg
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C88F98" />
                <stop offset="60%" stopColor="#D69DA6" />
                <stop offset="100%" stopColor="#C59B5F" />
              </linearGradient>
              <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle Base Track */}
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="rgba(246, 239, 234, 0.72)"
              stroke="#DEC6CE"
              strokeWidth={STROKE_WIDTH}
            />

            {/* Animated Glowing Blush Rose → Champagne Gold Progress Arc */}
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              filter={`url(#${glowId})`}
            />
          </svg>

          {/* Center Emblem + Live Percentage */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 40 40"
              aria-hidden="true"
              className="h-9 w-9 sm:h-10 sm:w-10"
              fill="none"
            >
              {/* Delicate Vanity Mirror */}
              <ellipse
                cx="18.5"
                cy="15.5"
                rx="8"
                ry="10"
                stroke="#C88F98"
                strokeWidth="1.9"
                fill="#DEC6CE"
                fillOpacity="0.45"
              />
              <ellipse
                cx="18.5"
                cy="15.5"
                rx="5.4"
                ry="7.2"
                stroke="#C59B5F"
                strokeWidth="1"
                strokeOpacity="0.7"
              />
              <path
                d="M18.5 25.5 V33"
                stroke="#C88F98"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M15.8 27.6 H21.2"
                stroke="#C59B5F"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              {/* Champagne Gold Sparkle */}
              <path
                d="M31.5 6.5 L32.6 10.1 L36.2 11.2 L32.6 12.3 L31.5 15.9 L30.4 12.3 L26.8 11.2 L30.4 10.1 Z"
                fill="#C59B5F"
              />
            </svg>

            <span className="mt-1 text-[20px] sm:text-[22px] font-bold tracking-[0.04em] text-[#3D2C30] tabular-nums leading-none">
              {progress}%
            </span>
          </div>
        </div>

        {/* Script Title */}
        <p className="mt-6 text-[10px] font-bold tracking-[0.22em] uppercase text-[#C59B5F]">
          LumiGlow AI
        </p>

        <h2 className="mt-2 font-script text-[32px] sm:text-[44px] leading-[1.12] text-[#3D2C30] break-words">
          {config.title}
        </h2>

        {/* Catchy 1-line Subtitle */}
        <p className="mt-2 max-w-[460px] text-[14px] sm:text-[15px] leading-[1.55] text-[#634B50]">
          {config.subtitle}
        </p>

        {/* Tailored Industry Quote inside Double-Bordered Pill Card */}
        <div className="mt-6 max-w-[500px] rounded-2xl sm:rounded-full border border-[#C59B5F]/55 bg-white/75 px-6 py-3 shadow-[0_10px_28px_rgba(61,44,48,0.08)] ring-1 ring-[#DEC6CE] ring-offset-2 ring-offset-[#F6EFEA]/80 backdrop-blur-xs">
          <p className="text-[12.5px] sm:text-[13px] font-medium italic leading-[1.45] text-[#3D2C30]">
            &ldquo;{config.quote}&rdquo;
          </p>
        </div>
      </div>

      {/* Discreet Skip Button in Bottom Corner */}
      <button
        type="button"
        onClick={handleSkip}
        className="fixed bottom-6 right-6 inline-flex items-center gap-1 rounded-full border border-[#B2969B]/70 bg-[#F6EFEA]/90 px-4 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50] shadow-xs backdrop-blur-sm transition-colors hover:border-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
      >
        Skip
        <ArrowRight className="h-3 w-3" />
      </button>
    </div>
  );
};

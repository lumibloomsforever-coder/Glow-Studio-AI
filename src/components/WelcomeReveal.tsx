import React, { useEffect } from 'react';

interface WelcomeRevealProps {
  firstName: string;
  onComplete: () => void;
}

export const WelcomeReveal: React.FC<WelcomeRevealProps> = ({
  firstName,
  onComplete,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#F6EFEA] px-6 animate-welcome-curtain"
    >
      {/* Subtle radial blush wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(222,198,206,0.58) 0%, rgba(246,239,234,0.96) 62%, rgba(227,210,196,0.72) 100%)',
        }}
      />

      {/* Double-line editorial reveal frame */}
      <div className="relative flex w-full max-w-[540px] flex-col items-center rounded-[28px] border border-[#B2969B] bg-[#F6EFEA]/85 px-8 py-12 text-center shadow-[0_24px_70px_rgba(61,44,48,0.12)] ring-1 ring-[#DEC6CE] ring-offset-4 ring-offset-[#F6EFEA]/60 animate-welcome-text">
        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#B2969B]">
          LumiGlow AI · Luxury Salon Growth &amp; Marketing OS
        </p>

        <h2 className="mt-3 font-script text-[36px] sm:text-[48px] leading-[1.15] text-[#3D2C30] break-words">
          Welcome to your studio, {firstName}...
        </h2>

        <div className="mt-6 h-[2px] w-full max-w-[200px] overflow-hidden rounded-full bg-[#DEC6CE]">
          <div className="h-full w-full bg-gradient-to-r from-[#C88F98] via-[#E3D2C4] to-[#C88F98] animate-shimmer-line" />
        </div>
      </div>
    </div>
  );
};

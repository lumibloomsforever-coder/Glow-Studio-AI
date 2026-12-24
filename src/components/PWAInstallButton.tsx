import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Smartphone, Share, PlusSquare, X, Check } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'dock' | 'mobile-menu';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, promptNativeInstall } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showGuideModal]);

  // Hide automatically when already running in standalone installed mode
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await promptNativeInstall();
      if (!accepted) {
        return;
      }
      return;
    }
    setShowGuideModal(true);
  };

  const buttonClasses =
    variant === 'dock'
      ? 'flex w-full items-center justify-center gap-2 rounded-full border border-[#C88F98] bg-[#F6EFEA] px-3.5 py-2.5 text-[11.5px] font-semibold tracking-[0.04em] text-[#3D2C30] transition-all hover:bg-[#C88F98] hover:text-white cursor-pointer'
      : variant === 'mobile-menu'
      ? 'flex w-full items-center justify-center gap-2 rounded-full border border-[#C88F98] bg-[#F6EFEA] px-5 py-2.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#3D2C30] transition-colors hover:bg-[#C88F98] hover:text-white cursor-pointer'
      : 'inline-flex items-center gap-1.5 rounded-full border border-[#C88F98] bg-transparent px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] font-semibold tracking-[0.05em] uppercase text-[#C88F98] transition-all hover:bg-[#C88F98] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88F98] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EFEA]';

  const label = variant === 'dock' ? 'Get Mobile App' : 'Install App';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${buttonClasses} ${className}`}
      >
        <Smartphone className="h-3.5 w-3.5 shrink-0 stroke-[2.1]" />
        <span>{label}</span>
      </button>

      {showGuideModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#3D2C30]/55 p-4 backdrop-blur-xs"
            onClick={() => setShowGuideModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="vintage-scallop-card relative w-full max-w-[400px] rounded-[28px] border border-[#B2969B] bg-[#F6EFEA] p-6 sm:p-7 shadow-[0_24px_60px_rgba(61,44,48,0.28)]"
            >
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowGuideModal(false)}
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#B2969B]/70 bg-[#E3D2C4]/45 text-[#3D2C30] hover:bg-[#DEC6CE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-col items-center text-center">
                <img
                  src="/apple-touch-icon.png"
                  alt="LumiGlow AI app icon"
                  className="h-16 w-16 rounded-[18px] shadow-[0_10px_24px_rgba(200,143,152,0.45)] ring-2 ring-[#E3D2C4]"
                />

                <h3
                  id="pwa-install-title"
                  className="mt-4 font-script text-[29px] leading-tight text-[#3D2C30]"
                >
                  Install LumiGlow AI on Your Phone
                </h3>

                <p className="mt-1.5 text-[13px] leading-relaxed text-[#634B50]">
                  {isIOS
                    ? 'Add LumiGlow AI to your iPhone or iPad Home Screen for full-screen access right at the salon chair.'
                    : 'Install LumiGlow AI as a standalone app from your browser menu for instant 1-tap access at the salon chair.'}
                </p>
              </div>

              <ol className="mt-5 space-y-3 text-left">
                <li className="flex items-start gap-3 rounded-2xl border border-[#B2969B]/60 bg-[#E3D2C4]/35 p-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C88F98] text-white">
                    <Share className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-bold text-[#3D2C30]">
                      1. Tap the Share button in your browser bar
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#634B50]">
                      Look for the Share icon (or browser menu icon on Android / desktop).
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3 rounded-2xl border border-[#B2969B]/60 bg-[#DEC6CE]/35 p-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3D2C30] text-[#F6EFEA]">
                    <PlusSquare className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-bold text-[#3D2C30]">
                      2. Tap &ldquo;Add to Home Screen&rdquo; for 1-tap access at the salon chair
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#634B50]">
                      Confirm &ldquo;Add&rdquo; and launch LumiGlow AI like a native studio app.
                    </p>
                  </div>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#C88F98] px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-white shadow-[0_8px_20px_rgba(200,143,152,0.4)] hover:bg-[#B37781] transition-colors cursor-pointer"
              >
                <Check className="h-4 w-4" />
                Got It
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

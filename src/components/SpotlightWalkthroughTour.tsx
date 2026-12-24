import React, { useEffect, useState, useCallback, useLayoutEffect } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';

export const LUMIGLOW_TOUR_KEY = 'lumiglow_tour_completed';

interface TourStep {
  id: string;
  title: string;
  copy: string;
  selectors: string[];
  preferredSide: 'right' | 'left' | 'top' | 'bottom';
  borderRadius?: number;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'salon-hq',
    title: 'Welcome to Your Salon HQ',
    copy: "Access your salon profile, resume half-finished drafts under 'Continue Your Work', or install LumiGlow as a 1-tap phone app right at your styling chair.",
    selectors: ['[data-tour="salon-hq-desktop"]', '[data-tour="salon-hq-mobile"]'],
    preferredSide: 'right',
    borderRadius: 24,
  },
  {
    id: 'studio-tab',
    title: 'Turn Chair Photos Into Viral Reels',
    copy: 'Upload two raw phone photos to generate branded Instagram collages, local hashtags, and 15-second Reel scripts—saved straight to your public bio lookbook.',
    selectors: [
      '[data-tour="tab-studio-right"]',
      '[data-tour="tab-studio-quick"]',
      '[data-tour="tab-studio-mobile"]',
    ],
    preferredSide: 'left',
    borderRadius: 999,
  },
  {
    id: 'glowup-tab',
    title: 'Close High-Ticket Packages Live',
    copy: 'Snap a client selfie during consultations to get a personalized 5-part prescription across skincare, hair color swatches, makeup, and nails.',
    selectors: [
      '[data-tour="tab-glowup-right"]',
      '[data-tour="tab-glowup-quick"]',
      '[data-tour="tab-glowup-mobile"]',
    ],
    preferredSide: 'left',
    borderRadius: 999,
  },
  {
    id: 'right-sidebar',
    title: 'Capture Brides & Protect Margins',
    copy: 'Share your Bridal Matchmaker Quiz on Instagram to collect WhatsApp leads, and use the Margin Simulator to fill slow weekday chairs without slashing prices.',
    selectors: ['[data-tour="right-sidebar"]', '[data-tour="more-tools-mobile"]'],
    preferredSide: 'left',
    borderRadius: 22,
  },
  {
    id: 'copilot-orb',
    title: 'Ask Your AI Copilot Anything',
    copy: 'Need a festive WhatsApp offer, a Google review reply, or help navigating tools? Tap this button anytime for instant salon marketing help.',
    selectors: ['[data-tour="copilot-orb"]'],
    preferredSide: 'top',
    borderRadius: 999,
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface SpotlightWalkthroughTourProps {
  open: boolean;
  onClose: (completed: boolean) => void;
}

function findFirstVisibleElement(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 4 && rect.height > 4) {
      return el;
    }
  }
  return null;
}

export const SpotlightWalkthroughTour: React.FC<SpotlightWalkthroughTourProps> = ({
  open,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  });

  const currentStep = TOUR_STEPS[stepIndex];
  const isLastStep = stepIndex === TOUR_STEPS.length - 1;

  // Reset to step 0 every time the tour opens
  useEffect(() => {
    if (open) setStepIndex(0);
  }, [open]);

  const measureTarget = useCallback(() => {
    if (!open) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ w: vw, h: vh });

    const el = findFirstVisibleElement(currentStep.selectors);
    if (!el) {
      setTargetRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = 8;
    const top = Math.max(4, r.top - pad);
    const left = Math.max(4, r.left - pad);
    const maxRight = Math.min(vw - 4, r.right + pad);
    const maxBottom = Math.min(vh - 4, r.bottom + pad);

    setTargetRect({
      top,
      left,
      width: Math.max(24, maxRight - left),
      height: Math.max(24, maxBottom - top),
    });
  }, [open, currentStep]);

  useLayoutEffect(() => {
    if (!open) return;
    const el = findFirstVisibleElement(currentStep.selectors);
    if (el) {
      try {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      } catch {
        // ignore
      }
    }
    measureTarget();
    const t = window.setTimeout(measureTarget, 120);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [open, currentStep, measureTarget]);

  const finishTour = useCallback(
    (completed: boolean) => {
      try {
        localStorage.setItem(LUMIGLOW_TOUR_KEY, 'true');
      } catch {
        // ignore storage restrictions
      }
      onClose(completed);
    },
    [onClose]
  );

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishTour(false);
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (isLastStep) finishTour(true);
        else setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isLastStep, finishTour]);

  if (!open) return null;

  // Compute floating guide card placement without ever clipping off-screen
  const cardWidth = Math.min(390, viewport.w - 32);
  const estCardHeight = 265;
  const margin = 16;
  let cardStyle: React.CSSProperties;

  if (!targetRect || viewport.w < 768) {
    // On mobile phones, anchor cleanly above bottom edge (or top if target is in bottom area)
    const targetNearBottom = targetRect ? targetRect.top > viewport.h * 0.52 : false;
    cardStyle = targetNearBottom
      ? {
          top: Math.max(margin + 56, 72),
          left: (viewport.w - cardWidth) / 2,
          width: cardWidth,
        }
      : {
          bottom: 24,
          left: (viewport.w - cardWidth) / 2,
          width: cardWidth,
        };
  } else {
    const gap = 22;
    let left = (viewport.w - cardWidth) / 2;
    let top = (viewport.h - estCardHeight) / 2;

    if (currentStep.preferredSide === 'right') {
      left = targetRect.left + targetRect.width + gap;
      top = Math.max(margin + 40, Math.min(viewport.h - estCardHeight - margin, targetRect.top + 32));
    } else if (currentStep.preferredSide === 'left') {
      left = targetRect.left - cardWidth - gap;
      top = Math.max(
        margin + 40,
        Math.min(viewport.h - estCardHeight - margin, targetRect.top + targetRect.height / 2 - estCardHeight / 2)
      );
      if (left < margin) {
        left = Math.min(viewport.w - cardWidth - margin, targetRect.left + targetRect.width + gap);
      }
    } else if (currentStep.preferredSide === 'top') {
      left = Math.max(
        margin,
        Math.min(viewport.w - cardWidth - margin, targetRect.left + targetRect.width - cardWidth)
      );
      top = targetRect.top - estCardHeight - gap;
      if (top < margin) top = Math.min(viewport.h - estCardHeight - margin, targetRect.top + targetRect.height + gap);
    }

    left = Math.max(margin, Math.min(viewport.w - cardWidth - margin, left));
    top = Math.max(margin, Math.min(viewport.h - estCardHeight - margin, top));
    cardStyle = { left, top, width: cardWidth };
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="LumiGlow AI Guided Walkthrough Tour"
    >
      {/* Soft Dark-Plum Backdrop */}
      <div
        className="fixed inset-0 bg-[#3D2C30]/55 backdrop-blur-[2px] transition-opacity duration-300"
        onClick={() => finishTour(false)}
      />

      {/* Glowing Warm Blush Rose Spotlight Ring */}
      {targetRect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed transition-all duration-300 ease-out"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            borderRadius: currentStep.borderRadius ?? 20,
            border: '2.5px solid #C88F98',
            boxShadow:
              '0 0 0 4px rgba(200, 143, 152, 0.32), 0 0 32px rgba(200, 143, 152, 0.65), inset 0 0 18px rgba(246, 239, 234, 0.22)',
          }}
        />
      )}

      {/* Floating Champagne Linen Editorial Guide Card */}
      <div
        className="fixed z-10 rounded-[26px] border border-[#B2969B] bg-[#F6EFEA] p-6 shadow-2xl transition-all duration-300 ease-out"
        style={cardStyle}
      >
        {/* Top Row: Step Counter Pill & Close */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C88F98]/70 bg-[#DEC6CE]/55 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#3D2C30]">
              <Sparkles className="h-3 w-3 text-[#C88F98]" />
              Step {stepIndex + 1} of {TOUR_STEPS.length}
            </span>

            <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
              {TOUR_STEPS.map((s, idx) => (
                <span
                  key={s.id}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    idx === stepIndex
                      ? 'w-5 bg-[#C88F98]'
                      : idx < stepIndex
                      ? 'w-1.5 bg-[#C88F98]/60'
                      : 'w-1.5 bg-[#B2969B]/45'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="Close tour"
            onClick={() => finishTour(false)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#7D6267] hover:bg-[#DEC6CE]/50 hover:text-[#3D2C30] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Script Title & Plain-English Copy */}
        <h2 className="mt-4 font-script text-[28px] sm:text-[32px] leading-tight text-[#3D2C30]">
          {currentStep.title}
        </h2>
        <p className="mt-2 text-[13.5px] leading-[1.6] text-[#634B50]">
          {currentStep.copy}
        </p>

        {/* Actions */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DEC6CE] pt-4">
          <button
            type="button"
            onClick={() => finishTour(false)}
            className="text-[11.5px] font-semibold text-[#7D6267] underline underline-offset-4 hover:text-[#3D2C30] transition-colors cursor-pointer"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] bg-white/70 px-3.5 py-2 text-[11.5px] font-semibold text-[#3D2C30] hover:border-[#C88F98] hover:bg-[#DEC6CE]/35 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isLastStep) finishTour(true);
                else setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C88F98] px-4 py-2 text-[11.5px] font-semibold text-white shadow-[0_8px_20px_rgba(200,143,152,0.42)] hover:bg-[#B37781] transition-colors whitespace-nowrap cursor-pointer"
            >
              {isLastStep ? (
                <>
                  Start Creating ✨
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

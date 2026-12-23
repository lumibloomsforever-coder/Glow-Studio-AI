import React, { useRef, useState, useCallback, useEffect } from 'react';
import { MoveHorizontal, ImageIcon } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  initialPosition?: number;
  aspectClassName?: string;
  shapeClassName?: string;
  salonWatermark?: {
    salonName: string;
    instagramHandle?: string;
    promoSticker?: string;
    city?: string;
    service?: string;
  };
  showCornerLabels?: boolean;
  showDragHintBadge?: boolean;
  className?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeSrc,
  afterSrc,
  beforeAlt = 'Before transformation',
  afterAlt = 'After transformation',
  initialPosition = 50,
  aspectClassName = 'aspect-[3/4]',
  shapeClassName = 'rounded-2xl',
  salonWatermark,
  showCornerLabels = true,
  showDragHintBadge = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [beforeError, setBeforeError] = useState(false);
  const [afterError, setAfterError] = useState(false);

  const updatePosition = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(2, Math.min(98, raw));
    setPosition(clamped);
  }, []);

  useEffect(() => {
    const handleWindowPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      updatePosition(e.clientX);
    };

    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      updatePosition(e.clientX);
    };

    const handleWindowTouchMove = (e: TouchEvent) => {
      if (!draggingRef.current || e.touches.length === 0) return;
      e.preventDefault();
      updatePosition(e.touches[0].clientX);
    };

    const stopDragging = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('touchmove', handleWindowTouchMove, { passive: false });
    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);
    window.addEventListener('mouseup', stopDragging);
    window.addEventListener('touchend', stopDragging);
    window.addEventListener('touchcancel', stopDragging);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('touchmove', handleWindowTouchMove);
      window.removeEventListener('pointerup', stopDragging);
      window.removeEventListener('pointercancel', stopDragging);
      window.removeEventListener('mouseup', stopDragging);
      window.removeEventListener('touchend', stopDragging);
      window.removeEventListener('touchcancel', stopDragging);
    };
  }, [updatePosition]);

  const startDragging = (clientX: number) => {
    draggingRef.current = true;
    setIsDragging(true);
    setHasInteracted(true);
    updatePosition(clientX);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    startDragging(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 0) return;
    e.stopPropagation();
    startDragging(e.touches[0].clientX);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHasInteracted(true);
      setPosition((p) => Math.max(2, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHasInteracted(true);
      setPosition((p) => Math.min(98, p + 4));
    }
  };

  const renderFallback = (label: string) => (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#DEC6CE]/60 text-[#3D2C30]">
      <ImageIcon className="h-8 w-8 stroke-[1.5] mb-2 text-[#C88F98]" />
      <span className="text-xs font-medium tracking-wide">{label}</span>
    </div>
  );

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="Before and after comparison slider"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onPointerDown={handlePointerDown}
      onTouchStart={handleTouchStart}
      onKeyDown={handleKeyDown}
      onClick={(e) => e.stopPropagation()}
      className={`relative w-full ${aspectClassName} ${shapeClassName} overflow-hidden select-none touch-none cursor-ew-resize bg-[#E3D2C4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88F98] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EFEA] ${className}`}
    >
      {/* After image */}
      {afterError ? (
        renderFallback('After Photo')
      ) : (
        <img
          src={afterSrc}
          alt={afterAlt}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setAfterError(true)}
          className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
        />
      )}

      {/* Before image (clipped left side) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none will-change-[clip-path]"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {beforeError ? (
          renderFallback('Before Photo')
        ) : (
          <img
            src={beforeSrc}
            alt={beforeAlt}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setBeforeError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* BEFORE / AFTER pill badges */}
      {showCornerLabels && (
        <>
          <span className="pointer-events-none absolute left-4 top-5 z-10 rounded-full border border-[#DEC6CE] bg-[#3D2C30]/78 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-white backdrop-blur-sm shadow-sm">
            BEFORE
          </span>
          <span className="pointer-events-none absolute right-4 top-5 z-10 rounded-full border border-[#DEC6CE] bg-[#C88F98]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-white backdrop-blur-sm shadow-sm">
            AFTER
          </span>
        </>
      )}

      {/* Optional floating "Drag to Compare" badge */}
      {showDragHintBadge && !hasInteracted && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full border border-[#B2969B]/70 bg-[#F6EFEA]/94 px-3 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase text-[#3D2C30] shadow-md whitespace-nowrap">
          Drag to Compare
        </div>
      )}

      {/* Promotional Offer Sticker overlay */}
      {salonWatermark?.promoSticker && (
        <div className="pointer-events-none absolute bottom-20 left-1/2 z-10 -translate-x-1/2 -rotate-2 rounded-full border-2 border-[#F6EFEA] bg-[#C88F98] px-4 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-white shadow-[0_8px_22px_rgba(61,44,48,0.28)] whitespace-nowrap">
          {salonWatermark.promoSticker}
        </div>
      )}

      {/* Warm Blush Rose divider line & circular handle */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-[#C88F98] shadow-[0_0_14px_rgba(61,44,48,0.35)]"
        style={{ left: `${position}%` }}
      >
        <div
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F6EFEA] bg-[#C88F98] text-white shadow-[0_8px_24px_rgba(61,44,48,0.3)] transition-transform duration-150 ${
            isDragging ? 'scale-110 ring-4 ring-[#C88F98]/35' : 'scale-100'
          }`}
        >
          <MoveHorizontal className="h-4 w-4 stroke-[2.2]" />
        </div>
      </div>

      {/* Optional Branded Watermark Footer */}
      {salonWatermark && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3D2C30]/88 via-[#3D2C30]/55 to-transparent px-5 pb-4 pt-12 text-[#F6EFEA]">
          <div className="flex items-end justify-between gap-4 border-t border-[#DEC6CE]/55 pt-2.5">
            <div className="min-w-0">
              <p className="font-script text-[26px] leading-none truncate">
                {salonWatermark.salonName}
              </p>
              <p className="mt-1 text-[11px] font-medium tracking-[0.04em] text-[#F6EFEA]/85 truncate">
                {[salonWatermark.instagramHandle, salonWatermark.service, salonWatermark.city]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

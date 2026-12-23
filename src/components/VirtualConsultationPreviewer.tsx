import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  X,
  Sparkles,
  Download,
  Loader2,
  RotateCcw,
  AlertCircle,
  Check,
  Palette,
  Award,
  Paintbrush,
  Eraser,
  Undo2,
  Eye,
  MoveHorizontal,
  Crosshair,
} from 'lucide-react';
import type {
  ConsultMode,
  ConsultFinish,
  HairRegion,
  LipRegion,
  ConsultShade,
  ConsultFormula,
} from '../types';
import { HAIR_SHADES, LIP_SHADES } from '../data/shades';
import { ASSETS } from '../data/samples';
import { compressImageFile, urlToDataUrl } from '../utils/image';
import {
  CONSULT_W,
  CONSULT_H,
  normalizeSelfieTo3x4,
  renderConsultToCanvas,
  downloadConsultationCardPng,
} from '../utils/consultCanvas';
import { buildFallbackConsultFormula } from '../utils/aiFallbacks';

interface VirtualConsultationPreviewerProps {
  salonName: string;
  city: string;
}

const ScallopedPigmentCircle: React.FC<{
  hex: string;
  selected: boolean;
}> = ({ hex, selected }) => (
  <div className="relative flex h-14 w-14 items-center justify-center">
    <svg
      viewBox="0 0 64 64"
      className={`h-full w-full transition-transform duration-150 ${
        selected ? 'scale-105' : 'group-hover:scale-105'
      }`}
      aria-hidden="true"
    >
      <path
        d="M32 3 C36 3, 38 6, 42 7 C46 8, 49 6, 52 10 C55 13, 54 17, 57 20 C59 24, 62 27, 61 32 C61 36, 58 39, 57 43 C55 47, 56 51, 52 54 C48 56, 45 55, 41 57 C37 59, 35 61, 32 61 C28 61, 26 58, 22 57 C18 56, 15 57, 12 54 C9 50, 10 46, 7 43 C5 39, 3 36, 3 32 C3 27, 6 24, 7 20 C9 16, 8 13, 12 10 C15 7, 19 8, 22 7 C26 5, 28 3, 32 3 Z"
        fill={selected ? '#C88F98' : '#F6EFEA'}
        stroke={selected ? '#3D2C30' : '#B2969B'}
        strokeWidth={selected ? '2' : '1.4'}
      />
      <circle
        cx="32"
        cy="32"
        r="20"
        fill={hex}
        stroke="#F6EFEA"
        strokeWidth="2.5"
      />
    </svg>
    {selected && (
      <span className="pointer-events-none absolute flex h-5 w-5 items-center justify-center rounded-full bg-[#3D2C30]/75 text-white">
        <Check className="h-3 w-3 stroke-[2.5]" />
      </span>
    )}
  </div>
);

export const VirtualConsultationPreviewer: React.FC<
  VirtualConsultationPreviewerProps
> = ({ salonName, city }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseImageDataRef = useRef<ImageData | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const isPaintingRef = useRef(false);
  const isDraggingSliderRef = useRef(false);
  const lastPaintPtRef = useRef<{ x: number; y: number } | null>(null);

  const [mode, setMode] = useState<ConsultMode>('hair');
  const [selectedShade, setSelectedShade] = useState<ConsultShade>(HAIR_SHADES[0]);
  const [opacity, setOpacity] = useState<number>(58);
  const [finish, setFinish] = useState<ConsultFinish>('gloss');
  const [hairRegion, setHairRegion] = useState<HairRegion>('full-hair');
  const [lipRegion, setLipRegion] = useState<LipRegion>('lip-cheek');

  // Adjustable focus oval coordinates in % of canonical 3:4 frame
  const [posX, setPosX] = useState<number>(49);
  const [posY, setPosY] = useState<number>(27);
  const [scale, setScale] = useState<number>(0.96);
  const [showFocusGuide, setShowFocusGuide] = useState<boolean>(false);

  // Optional custom Paint Hair / Lips brush mode
  const [brushMode, setBrushMode] = useState<'none' | 'paint' | 'erase'>('none');
  const [brushSize, setBrushSize] = useState<number>(42);
  const [strokeCount, setStrokeCount] = useState<number>(0);

  // Canonical 3:4 Original image data URL (guarantees 0.00px alignment with <canvas>)
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [sliderPos, setSliderPos] = useState<number>(48);
  const [isHoldingOriginal, setIsHoldingOriginal] = useState<boolean>(false);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);

  const [loadingSample, setLoadingSample] = useState(false);
  const [isConsulting, setIsConsulting] = useState(false);
  const [formula, setFormula] = useState<ConsultFormula | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const swatches = mode === 'hair' ? HAIR_SHADES : LIP_SHADES;
  const resolvedSalon = salonName.trim() || 'Atelier Salon';
  const resolvedCity = city.trim() || 'Ludhiana, Punjab';

  // Ensure offscreen mask canvas exists at exact 600x800 dimensions
  const getMaskCanvas = useCallback(() => {
    if (!maskCanvasRef.current) {
      const c = document.createElement('canvas');
      c.width = CONSULT_W;
      c.height = CONSULT_H;
      maskCanvasRef.current = c;
    }
    return maskCanvasRef.current;
  }, []);

  const resetMask = useCallback(() => {
    const mc = getMaskCanvas();
    const mctx = mc.getContext('2d');
    if (mctx) mctx.clearRect(0, 0, CONSULT_W, CONSULT_H);
    undoStackRef.current = [];
    setStrokeCount(0);
  }, [getMaskCanvas]);

  const redrawPreviewCanvas = useCallback(() => {
    const canvas = previewCanvasRef.current;
    const baseData = baseImageDataRef.current;
    if (!canvas || !baseData) return;

    const mc = getMaskCanvas();
    const mctx = mc.getContext('2d');
    const customMaskData =
      strokeCount > 0 && mctx
        ? mctx.getImageData(0, 0, CONSULT_W, CONSULT_H).data
        : null;

    renderConsultToCanvas({
      targetCanvas: canvas,
      baseImageData: baseData,
      customMaskData,
      hasCustomMask: strokeCount > 0,
      mode,
      hex: selectedShade.hex,
      opacity: opacity / 100,
      finish,
      hairRegion,
      lipRegion,
      posX,
      posY,
      scale,
    });
  }, [
    getMaskCanvas,
    strokeCount,
    mode,
    selectedShade.hex,
    opacity,
    finish,
    hairRegion,
    lipRegion,
    posX,
    posY,
    scale,
  ]);

  useEffect(() => {
    if (!originalUrl || !baseImageDataRef.current) return;
    const raf = requestAnimationFrame(() => {
      redrawPreviewCanvas();
    });
    return () => cancelAnimationFrame(raf);
  }, [originalUrl, redrawPreviewCanvas]);

  // Window-tracked split slider dragging (mouse + touch)
  const updateSliderFromClientX = useCallback((clientX: number) => {
    const el = previewBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(2, Math.min(98, pct)));
  }, []);

  useEffect(() => {
    const handleMove = (clientX: number) => {
      if (!isDraggingSliderRef.current) return;
      updateSliderFromClientX(clientX);
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const onTouchMove = (e: TouchEvent) => {
      if (!isDraggingSliderRef.current || e.touches.length === 0) return;
      e.preventDefault();
      handleMove(e.touches[0].clientX);
    };
    const stopAll = () => {
      if (isDraggingSliderRef.current) {
        isDraggingSliderRef.current = false;
        setIsDraggingSlider(false);
      }
      if (isPaintingRef.current) {
        isPaintingRef.current = false;
        lastPaintPtRef.current = null;
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('mouseup', stopAll);
    window.addEventListener('touchend', stopAll);
    window.addEventListener('touchcancel', stopAll);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('mouseup', stopAll);
      window.removeEventListener('touchend', stopAll);
      window.removeEventListener('touchcancel', stopAll);
    };
  }, [updateSliderFromClientX]);

  // Paint brush coordinate helper (1:1 to 600x800 canvas)
  const getCanvasPoint = (clientX: number, clientY: number) => {
    const el = previewBoxRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * CONSULT_W,
      y: ((clientY - rect.top) / rect.height) * CONSULT_H,
    };
  };

  const paintDot = (x: number, y: number, isErase: boolean) => {
    const mc = getMaskCanvas();
    const mctx = mc.getContext('2d');
    if (!mctx) return;

    mctx.save();
    mctx.globalCompositeOperation = isErase ? 'destination-out' : 'source-over';
    const r = brushSize;
    const grad = mctx.createRadialGradient(x, y, r * 0.25, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    mctx.fillStyle = grad;
    mctx.beginPath();
    mctx.arc(x, y, r, 0, Math.PI * 2);
    mctx.fill();
    mctx.restore();
  };

  const paintStrokeTo = (x: number, y: number, isErase: boolean) => {
    const last = lastPaintPtRef.current;
    if (!last) {
      paintDot(x, y, isErase);
    } else {
      const dist = Math.hypot(x - last.x, y - last.y);
      const steps = Math.max(1, Math.ceil(dist / Math.max(4, brushSize * 0.22)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        paintDot(last.x + (x - last.x) * t, last.y + (y - last.y) * t, isErase);
      }
    }
    lastPaintPtRef.current = { x, y };
    redrawPreviewCanvas();
  };

  const handleBoxStart = (clientX: number, clientY: number) => {
    if (!originalUrl) return;
    if (brushMode !== 'none') {
      const pt = getCanvasPoint(clientX, clientY);
      if (!pt) return;
      const mc = getMaskCanvas();
      const mctx = mc.getContext('2d');
      if (mctx) {
        undoStackRef.current.push(mctx.getImageData(0, 0, CONSULT_W, CONSULT_H));
        if (undoStackRef.current.length > 15) undoStackRef.current.shift();
      }
      isPaintingRef.current = true;
      lastPaintPtRef.current = null;
      const nextCount = strokeCount === 0 ? 1 : strokeCount + 1;
      paintDot(pt.x, pt.y, brushMode === 'erase');
      lastPaintPtRef.current = pt;
      setStrokeCount(nextCount);
      // Force live redraw immediately after pushing alpha
      const canvas = previewCanvasRef.current;
      const baseData = baseImageDataRef.current;
      if (canvas && baseData && mctx) {
        renderConsultToCanvas({
          targetCanvas: canvas,
          baseImageData: baseData,
          customMaskData: mctx.getImageData(0, 0, CONSULT_W, CONSULT_H).data,
          hasCustomMask: true,
          mode,
          hex: selectedShade.hex,
          opacity: opacity / 100,
          finish,
          hairRegion,
          lipRegion,
          posX,
          posY,
          scale,
        });
      }
    } else {
      isDraggingSliderRef.current = true;
      setIsDraggingSlider(true);
      updateSliderFromClientX(clientX);
    }
  };

  const handleBoxMove = (clientX: number, clientY: number) => {
    if (isPaintingRef.current && brushMode !== 'none') {
      const pt = getCanvasPoint(clientX, clientY);
      if (pt) {
        paintStrokeTo(pt.x, pt.y, brushMode === 'erase');
      }
    }
  };

  const handleUndo = () => {
    const prev = undoStackRef.current.pop();
    const mc = getMaskCanvas();
    const mctx = mc.getContext('2d');
    if (!mctx) return;
    if (prev) {
      mctx.putImageData(prev, 0, 0);
      setStrokeCount((c) => Math.max(0, c - 1));
    } else {
      mctx.clearRect(0, 0, CONSULT_W, CONSULT_H);
      setStrokeCount(0);
    }
  };

  const handleLoadImageSrc = async (src: string, nextMode: ConsultMode) => {
    const normalized = await normalizeSelfieTo3x4(src);
    baseImageDataRef.current = normalized.imageData;
    resetMask();
    setOriginalUrl(normalized.dataUrl);
    setFormula(null);
    setBrushMode('none');
    setSliderPos(46);
    if (nextMode === 'hair') {
      setPosX(49);
      setPosY(27);
      setScale(0.96);
    } else {
      setPosX(48.8);
      setPosY(39.8);
      setScale(0.82);
    }
  };

  const handleModeSwitch = (nextMode: ConsultMode) => {
    setMode(nextMode);
    setFormula(null);
    resetMask();
    setBrushMode('none');
    const nextDefault = nextMode === 'hair' ? HAIR_SHADES[0] : LIP_SHADES[0];
    setSelectedShade(nextDefault);
    if (nextMode === 'hair') {
      setPosX(49);
      setPosY(27);
      setScale(0.96);
      setOpacity(58);
    } else {
      setPosX(48.8);
      setPosY(39.8);
      setScale(0.82);
      setOpacity(62);
    }
  };

  const handleFileUpload = async (file: File) => {
    setError(null);
    try {
      const compressed = await compressImageFile(file, 960, 0.88);
      await handleLoadImageSrc(compressed, mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load consultation selfie.');
    }
  };

  const handleLoadSample = async () => {
    setError(null);
    setLoadingSample(true);
    try {
      const sampleUrl = await urlToDataUrl(ASSETS.bridalBefore);
      await handleLoadImageSrc(sampleUrl, mode);
    } catch {
      setError('Could not load sample photo. Please upload a client selfie.');
    } finally {
      setLoadingSample(false);
    }
  };

  const handleResetAlignment = () => {
    resetMask();
    setBrushMode('none');
    if (mode === 'hair') {
      setPosX(49);
      setPosY(27);
      setScale(0.96);
    } else {
      setPosX(48.8);
      setPosY(39.8);
      setScale(0.82);
    }
  };

  const handleGetFormula = async () => {
    if (!originalUrl) {
      setError('Please upload a client selfie or click "Load Sample Client Photo" first.');
      return;
    }
    setError(null);
    setIsConsulting(true);
    try {
      const res = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientImage: originalUrl,
          shadeName: selectedShade.name,
          shadeHex: selectedShade.hex,
          mode,
          finish,
          salonName: resolvedSalon,
          city: resolvedCity,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.formula) {
        throw new Error(payload?.error || 'Using studio fallback');
      }
      setFormula(payload.formula as ConsultFormula);
    } catch {
      setFormula(
        buildFallbackConsultFormula({
          city: resolvedCity,
          mode,
          shadeName: selectedShade.name,
          finish,
        })
      );
    } finally {
      setIsConsulting(false);
    }
  };

  const handleDownloadCard = async () => {
    if (!originalUrl || !previewCanvasRef.current) return;
    setIsDownloading(true);
    try {
      await downloadConsultationCardPng({
        beforeSrc: originalUrl,
        previewCanvas: previewCanvasRef.current,
        salonName: resolvedSalon,
        city: resolvedCity,
        shadeName: selectedShade.name,
        shadeHex: selectedShade.hex,
        finish,
        mode,
        formula,
      });
    } catch {
      setError('Could not export Consultation Card PNG. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Visual oval dimensions for optional dashed Focus Area guide
  const guideWidthPct =
    mode === 'hair'
      ? (hairRegion === 'full-hair' ? 0.34 : 0.25) * 200 * scale
      : 0.088 * 200 * scale;
  const guideHeightPct =
    mode === 'hair'
      ? (hairRegion === 'full-hair' ? 0.32 : 0.16) * 200 * scale
      : 0.032 * 200 * scale;

  const effectiveSliderPos = isHoldingOriginal ? 100 : sliderPos;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* LEFT COLUMN: Client Photo & Shade Studio */}
      <div className="lg:col-span-5 space-y-6">
        {/* Arch Window Selfie Uploader */}
        <div className="rounded-[24px] border border-[#B2969B] bg-[#F6EFEA] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-script text-[26px] leading-none text-[#3D2C30]">
              Client Selfie
            </h3>
            <div className="flex items-center gap-2">
              {originalUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setOriginalUrl(null);
                    baseImageDataRef.current = null;
                    resetMask();
                    setFormula(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7D6267] hover:text-[#3D2C30] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
              <button
                type="button"
                disabled={loadingSample}
                onClick={handleLoadSample}
                className="rounded-full border border-[#B2969B] bg-[#DEC6CE]/55 px-3 py-1 text-[11px] font-semibold text-[#3D2C30] hover:border-[#C88F98] hover:bg-[#C88F98] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {loadingSample ? 'Loading…' : 'Load Sample Client Photo'}
              </button>
            </div>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file && file.type.startsWith('image/')) {
                handleFileUpload(file);
              }
            }}
            className="shape-arch vintage-double-frame group relative mx-auto flex aspect-[3/4] max-w-[235px] flex-col items-center justify-center overflow-hidden bg-[#DEC6CE]/35 cursor-pointer"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
                e.target.value = '';
              }}
            />

            {originalUrl ? (
              <>
                <img
                  src={originalUrl}
                  alt="Client consultation selfie"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3D2C30]/80 to-transparent px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F6EFEA] opacity-0 transition-opacity group-hover:opacity-100">
                  Tap to Replace
                </div>
              </>
            ) : (
              <div className="px-5 text-center">
                <div className="petal-frame-1 mx-auto flex h-12 w-12 items-center justify-center border border-[#B2969B] bg-[#F6EFEA] text-[#C88F98]">
                  <Upload className="h-5 w-5 stroke-[1.7]" />
                </div>
                <p className="mt-3 text-[13px] font-semibold text-[#3D2C30]">
                  Upload Client Consultation Selfie
                </p>
                <p className="mt-1 text-[11px] text-[#7D6267]">
                  Daylight portrait recommended
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Mode Switcher, Scalloped Swatches, Paint Brush & Sliders */}
        <div className="rounded-[24px] border border-[#B2969B] bg-[#F6EFEA] p-5 space-y-5">
          {/* Mode Switcher Pills */}
          <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('hair')}
              className={`rounded-full py-2 text-[11px] font-semibold tracking-[0.05em] uppercase transition-all cursor-pointer ${
                mode === 'hair'
                  ? 'bg-[#C88F98] text-white shadow-[0_6px_14px_rgba(200,143,152,0.35)]'
                  : 'text-[#634B50] hover:text-[#3D2C30]'
              }`}
            >
              Hair Color &amp; Gloss
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('lip')}
              className={`rounded-full py-2 text-[11px] font-semibold tracking-[0.05em] uppercase transition-all cursor-pointer ${
                mode === 'lip'
                  ? 'bg-[#C88F98] text-white shadow-[0_6px_14px_rgba(200,143,152,0.35)]'
                  : 'text-[#634B50] hover:text-[#3D2C30]'
              }`}
            >
              Bridal Lip &amp; Blush
            </button>
          </div>

          {/* Swatches */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-script text-[26px] leading-none text-[#3D2C30]">
                {mode === 'hair' ? 'Pigment Glaze Swatches' : 'Bridal Lip Swatches'}
              </h3>
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7D6267]">
                {selectedShade.hex}
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2.5">
              {swatches.map((shade) => {
                const isSelected = selectedShade.id === shade.id;
                return (
                  <button
                    key={shade.id}
                    type="button"
                    onClick={() => {
                      setSelectedShade(shade);
                      setFormula(null);
                    }}
                    className={`group flex flex-col items-center rounded-[16px] border p-2 text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#C88F98] bg-[#DEC6CE]/55 shadow-sm'
                        : 'border-transparent hover:border-[#B2969B]/60 hover:bg-[#E3D2C4]/35'
                    }`}
                  >
                    <ScallopedPigmentCircle hex={shade.hex} selected={isSelected} />
                    <span className="mt-1 text-[11px] font-semibold leading-tight text-[#3D2C30]">
                      {shade.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Intensity & Finish */}
          <div className="space-y-4 border-t border-[#B2969B]/45 pt-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[12px]">
                <span className="font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                  Shade Intensity / Opacity
                </span>
                <span className="font-bold text-[#C88F98] tabular-nums">{opacity}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={85}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="blush-range w-full"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                Finish
              </span>
              <div className="inline-flex rounded-full border border-[#B2969B] bg-[#DEC6CE]/40 p-0.5">
                <button
                  type="button"
                  onClick={() => setFinish('matte')}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    finish === 'matte'
                      ? 'bg-[#3D2C30] text-[#F6EFEA]'
                      : 'text-[#634B50]'
                  }`}
                >
                  Matte Velvet
                </button>
                <button
                  type="button"
                  onClick={() => setFinish('gloss')}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    finish === 'gloss'
                      ? 'bg-[#C88F98] text-white'
                      : 'text-[#634B50]'
                  }`}
                >
                  Glass Shine
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Brush & Focus Area Target Mask Controls */}
          <div className="space-y-3 border-t border-[#B2969B]/45 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                Target Mask &amp; Brush
              </span>
              <button
                type="button"
                onClick={handleResetAlignment}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7D6267] hover:text-[#C88F98] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Mask
              </button>
            </div>

            {/* Paint Hair/Lips vs Slider Drag Mode */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBrushMode('none')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  brushMode === 'none'
                    ? 'border-[#3D2C30] bg-[#3D2C30] text-[#F6EFEA]'
                    : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                }`}
              >
                <MoveHorizontal className="h-3 w-3" />
                Drag Slider
              </button>
              <button
                type="button"
                onClick={() => {
                  setBrushMode('paint');
                  setSliderPos(2); // Reveal full virtual preview while painting!
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  brushMode === 'paint'
                    ? 'border-[#C88F98] bg-[#C88F98] text-white'
                    : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30]'
                }`}
              >
                <Paintbrush className="h-3 w-3" />
                {mode === 'hair' ? 'Paint Hair' : 'Paint Lips'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBrushMode('erase');
                  setSliderPos(2);
                }}
                disabled={strokeCount === 0}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                  brushMode === 'erase'
                    ? 'border-[#C88F98] bg-[#C88F98] text-white'
                    : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                }`}
              >
                <Eraser className="h-3 w-3" />
                Erase
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={strokeCount === 0}
                className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-2.5 py-1.5 text-[11px] font-semibold text-[#634B50] hover:text-[#3D2C30] cursor-pointer disabled:opacity-40"
              >
                <Undo2 className="h-3 w-3" />
                Undo
              </button>
            </div>

            {brushMode !== 'none' && (
              <div>
                <div className="mb-1 flex justify-between text-[11px] text-[#634B50]">
                  <span className="font-semibold">
                    {brushMode === 'erase' ? 'Eraser Size' : 'Brush Size'}
                  </span>
                  <span className="tabular-nums">{brushSize}px</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={96}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="blush-range w-full"
                />
                <p className="mt-1 text-[11px] text-[#7D6267]">
                  Draw directly on the client preview photo to target exact{' '}
                  {mode === 'hair' ? 'hair strands' : 'lip edges'}.
                </p>
              </div>
            )}

            {/* Smart Oval Focus Controls */}
            {strokeCount === 0 && (
              <div className="space-y-3 rounded-[16px] border border-[#B2969B]/50 bg-[#DEC6CE]/25 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                    Auto Focus Oval
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowFocusGuide((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase cursor-pointer ${
                      showFocusGuide
                        ? 'border-[#C88F98] bg-[#C88F98] text-white'
                        : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                    }`}
                  >
                    <Crosshair className="h-3 w-3" />
                    {showFocusGuide ? 'Hide Guide' : 'Show Guide'}
                  </button>
                </div>

                {mode === 'hair' ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHairRegion('full-hair')}
                      className={`rounded-full border py-1 text-[11px] font-semibold cursor-pointer ${
                        hairRegion === 'full-hair'
                          ? 'border-[#C88F98] bg-[#C88F98] text-white'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                      }`}
                    >
                      Full Hair
                    </button>
                    <button
                      type="button"
                      onClick={() => setHairRegion('top-tones')}
                      className={`rounded-full border py-1 text-[11px] font-semibold cursor-pointer ${
                        hairRegion === 'top-tones'
                          ? 'border-[#C88F98] bg-[#C88F98] text-white'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                      }`}
                    >
                      Top Tones
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLipRegion('lip-cheek')}
                      className={`rounded-full border py-1 text-[11px] font-semibold cursor-pointer ${
                        lipRegion === 'lip-cheek'
                          ? 'border-[#C88F98] bg-[#C88F98] text-white'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                      }`}
                    >
                      Lip &amp; Cheek Tint
                    </button>
                    <button
                      type="button"
                      onClick={() => setLipRegion('lip-only')}
                      className={`rounded-full border py-1 text-[11px] font-semibold cursor-pointer ${
                        lipRegion === 'lip-only'
                          ? 'border-[#C88F98] bg-[#C88F98] text-white'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                      }`}
                    >
                      Lip Focus Only
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2.5 text-[11px] text-[#634B50]">
                  <div>
                    <label className="mb-1 flex justify-between font-medium">
                      <span>X</span>
                      <span className="tabular-nums">{Math.round(posX)}%</span>
                    </label>
                    <input
                      type="range"
                      min={15}
                      max={85}
                      step={0.5}
                      value={posX}
                      onChange={(e) => {
                        setShowFocusGuide(true);
                        setPosX(Number(e.target.value));
                      }}
                      className="blush-range w-full"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between font-medium">
                      <span>Y</span>
                      <span className="tabular-nums">{Math.round(posY)}%</span>
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={85}
                      step={0.5}
                      value={posY}
                      onChange={(e) => {
                        setShowFocusGuide(true);
                        setPosY(Number(e.target.value));
                      }}
                      className="blush-range w-full"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between font-medium">
                      <span>Size</span>
                      <span className="tabular-nums">{Math.round(scale * 100)}%</span>
                    </label>
                    <input
                      type="range"
                      min={0.55}
                      max={1.5}
                      step={0.05}
                      value={scale}
                      onChange={(e) => {
                        setShowFocusGuide(true);
                        setScale(Number(e.target.value));
                      }}
                      className="blush-range w-full"
                    />
                  </div>
                </div>
              </div>
            )}

            <p className="text-[11px] font-medium text-[#7D6267]">
              {strokeCount > 0
                ? `Custom painted mask active (${strokeCount} stroke${strokeCount === 1 ? '' : 's'}) — switch back to "Drag Slider" to compare.`
                : `Auto oval mask active — click "${mode === 'hair' ? 'Paint Hair' : 'Paint Lips'}" for custom brush precision.`}
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Perfectly Aligned Split-Slider Preview & AI Stylist Formula */}
      <div className="lg:col-span-7 space-y-6">
        <div className="vintage-scallop-card rounded-[26px] bg-[#E3D2C4] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                Live Client Chair Preview · Exact 3:4 Split Alignment
              </p>
              <h3 className="mt-0.5 font-script text-[30px] leading-none text-[#3D2C30]">
                {selectedShade.name}
                <span className="ml-2 font-sans text-[12px] font-semibold uppercase tracking-[0.06em] text-[#7D6267]">
                  ({finish === 'gloss' ? 'Glass Shine' : 'Matte Velvet'})
                </span>
              </h3>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-3 py-1.5">
              <span
                className="h-4 w-4 rounded-full border border-[#B2969B]"
                style={{ backgroundColor: selectedShade.hex }}
              />
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                {selectedShade.hex}
              </span>
            </div>
          </div>

          {originalUrl ? (
            <div className="mx-auto max-w-[460px]">
              {/* STRICT 3:4 ALIGNED SPLIT-SLIDER BOX */}
              <div className="rounded-[20px] border border-[#B2969B] bg-[#F6EFEA] p-2.5 shadow-[0_12px_30px_rgba(61,44,48,0.12)]">
                <div
                  ref={previewBoxRef}
                  onMouseDown={(e) => {
                    if (e.button !== 0) return;
                    handleBoxStart(e.clientX, e.clientY);
                  }}
                  onMouseMove={(e) => handleBoxMove(e.clientX, e.clientY)}
                  onTouchStart={(e) => {
                    if (e.touches.length === 0) return;
                    handleBoxStart(e.touches[0].clientX, e.touches[0].clientY);
                  }}
                  onTouchMove={(e) => {
                    if (e.touches.length === 0) return;
                    if (isPaintingRef.current && brushMode !== 'none') {
                      handleBoxMove(e.touches[0].clientX, e.touches[0].clientY);
                    }
                  }}
                  className={`relative aspect-[3/4] w-full overflow-hidden rounded-[14px] select-none touch-none bg-[#DEC6CE]/40 ${
                    brushMode !== 'none' ? 'cursor-crosshair' : 'cursor-ew-resize'
                  }`}
                >
                  {/* BOTTOM LAYER: VIRTUAL AFTER HTML5 <canvas> */}
                  <canvas
                    ref={previewCanvasRef}
                    width={CONSULT_W}
                    height={CONSULT_H}
                    className="absolute inset-0 h-full w-full object-cover"
                  />

                  {/* TOP LAYER: ORIGINAL BEFORE <img> clipped with CSS clipPath (zero stretching/squishing) */}
                  <img
                    src={originalUrl}
                    alt="Original untouched selfie"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    style={{
                      clipPath: `inset(0 ${100 - effectiveSliderPos}% 0 0)`,
                    }}
                  />

                  {/* Optional dashed Focus Area guide overlay while positioning */}
                  {showFocusGuide && strokeCount === 0 && !isHoldingOriginal && (
                    <div
                      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[#C88F98] bg-[#C88F98]/12 shadow-[0_0_0_1px_rgba(246,239,234,0.85)]"
                      style={{
                        left: `${posX}%`,
                        top: `${posY}%`,
                        width: `${guideWidthPct}%`,
                        height: `${guideHeightPct}%`,
                      }}
                    />
                  )}

                  {/* Top-left ORIGINAL & Top-right VIRTUAL PREVIEW badges */}
                  <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-[#DEC6CE] bg-[#3D2C30]/82 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-white backdrop-blur-sm">
                    {isHoldingOriginal ? 'SHOWING ORIGINAL' : 'ORIGINAL'}
                  </span>
                  {!isHoldingOriginal && (
                    <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full border border-[#DEC6CE] bg-[#C88F98]/92 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-white backdrop-blur-sm">
                      VIRTUAL PREVIEW
                    </span>
                  )}

                  {/* Vertical Warm Blush Rose Divider Line + Draggable Circular Handle */}
                  {!isHoldingOriginal && brushMode === 'none' && (
                    <div
                      className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[#C88F98] shadow-[0_0_12px_rgba(61,44,48,0.4)]"
                      style={{ left: `${sliderPos}%` }}
                    >
                      <div
                        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F6EFEA] bg-[#C88F98] text-white shadow-[0_8px_22px_rgba(61,44,48,0.3)] transition-transform duration-150 ${
                          isDraggingSlider ? 'scale-110 ring-4 ring-[#C88F98]/35' : ''
                        }`}
                      >
                        <MoveHorizontal className="h-4 w-4 stroke-[2.2]" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Press-and-hold BEFORE / AFTER Quick-Toggle Button */}
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onMouseDown={() => setIsHoldingOriginal(true)}
                  onMouseUp={() => setIsHoldingOriginal(false)}
                  onMouseLeave={() => setIsHoldingOriginal(false)}
                  onTouchStart={() => setIsHoldingOriginal(true)}
                  onTouchEnd={() => setIsHoldingOriginal(false)}
                  onTouchCancel={() => setIsHoldingOriginal(false)}
                  className={`inline-flex select-none touch-none items-center gap-2 rounded-full border px-5 py-2 text-[11px] font-semibold tracking-[0.06em] uppercase transition-all cursor-pointer ${
                    isHoldingOriginal
                      ? 'border-[#3D2C30] bg-[#3D2C30] text-[#F6EFEA]'
                      : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5 text-[#C88F98]" />
                  {isHoldingOriginal
                    ? 'Viewing Original… Release for Preview'
                    : 'Hold to Compare Original'}
                </button>

                {brushMode === 'none' && (
                  <button
                    type="button"
                    onClick={() => setSliderPos(50)}
                    className="rounded-full border border-[#B2969B]/70 bg-[#F6EFEA] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#634B50] hover:text-[#3D2C30] cursor-pointer"
                  >
                    50 / 50
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-[20px] border border-dashed border-[#B2969B] bg-[#F6EFEA]/85 px-6 py-12 text-center">
              <div className="petal-frame-2 flex h-16 w-16 items-center justify-center border border-[#B2969B] bg-[#DEC6CE]/60 text-[#C88F98]">
                <Palette className="h-7 w-7 stroke-[1.6]" />
              </div>
              <p className="mt-4 font-script text-[30px] leading-none text-[#3D2C30]">
                Ready for the Chair
              </p>
              <p className="mt-2 max-w-[38ch] text-[13px] leading-[1.6] text-[#634B50]">
                Upload a daylight client selfie or tap below to test pixel-aligned
                Hair &amp; Bridal pigment swatches with optional brush painting.
              </p>
              <button
                type="button"
                onClick={handleLoadSample}
                disabled={loadingSample}
                className="mt-5 rounded-full bg-[#C88F98] px-6 py-2.5 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] hover:bg-[#B37781] transition-colors cursor-pointer"
              >
                {loadingSample ? 'Loading Sample…' : 'Load Sample Client Photo'}
              </button>
            </div>
          )}

          {/* Primary Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleGetFormula}
              disabled={isConsulting || !originalUrl}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#C88F98] px-5 sm:px-6 py-3 text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_22px_rgba(200,143,152,0.4)] hover:bg-[#B37781] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {isConsulting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Undertone…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Get AI Undertone &amp; Stylist Formula
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadCard}
              disabled={isDownloading || !originalUrl}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#3D2C30] bg-[#3D2C30] px-5 sm:px-6 py-3 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#F6EFEA] hover:bg-[#543E43] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDownloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download Consultation Card (PNG)
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* AI Undertone & Stylist Formula Consultation Card */}
        {formula && (
          <div className="vintage-double-frame rounded-[24px] bg-[#F6EFEA] p-6 shadow-[0_14px_34px_rgba(61,44,48,0.1)]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B2969B]/55 pb-4">
              <div className="flex items-center gap-3">
                <div className="petal-frame-3 flex h-12 w-12 items-center justify-center border border-[#B2969B] bg-[#DEC6CE]/70 text-[#C88F98]">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                    AI Consultation Card · {selectedShade.name}
                  </p>
                  <h4 className="font-script text-[30px] leading-none text-[#3D2C30]">
                    Stylist Formula &amp; Match
                  </h4>
                </div>
              </div>

              <div className="rounded-full bg-[#C88F98] px-4 py-2 text-center text-white shadow-sm">
                <p className="text-[13px] font-bold leading-none tabular-nums">
                  {formula.undertoneMatchScore}% Match
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.06em] text-white/90">
                  {formula.detectedUndertone}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[16px] border border-[#B2969B]/60 bg-[#DEC6CE]/35 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7D6267]">
                  Skin Undertone Match
                </p>
                <p className="mt-1.5 text-[15px] font-semibold text-[#3D2C30]">
                  {formula.undertoneMatchLabel}
                </p>
              </div>

              <div className="rounded-[16px] border border-[#B2969B]/60 bg-[#E3D2C4]/50 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7D6267]">
                  Recommended Service &amp; Ticket Value
                </p>
                <p className="mt-1.5 text-[15px] font-semibold text-[#3D2C30]">
                  {formula.recommendedService}
                </p>
                <p className="mt-0.5 text-[13px] font-bold text-[#B37781] tabular-nums">
                  Est. {formula.estimatedTicketValue}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3 border-t border-[#B2969B]/45 pt-4 text-[14px] leading-[1.65] text-[#634B50]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3D2C30]">
                  Technical Stylist Notes
                </p>
                <p className="mt-1">{formula.stylistNotes}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-[14px] border border-[#B2969B]/45 bg-[#F6EFEA] px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C88F98]">
                    {mode === 'hair' ? 'Toner & Level Pairing' : 'Lip Liner Pairing'}
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#3D2C30]">
                    {formula.lipLinerOrTonerPairing}
                  </p>
                </div>
                <div className="rounded-[14px] border border-[#B2969B]/45 bg-[#F6EFEA] px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C88F98]">
                    Home-Care Note
                  </p>
                  <p className="mt-1 text-[13px] text-[#634B50]">
                    {formula.maintenanceAdvice}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

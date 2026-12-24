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
  Scissors,
  Clock,
  ChevronDown,
  ChevronUp,
  Hand,
  UserCheck,
  Wand2,
} from 'lucide-react';
import type {
  ConsultMode,
  ConsultFinish,
  HairRegion,
  LipRegion,
  ConsultShade,
  ConsultFormula,
  HairstylePreset,
  HairstyleAnalysis,
} from '../types';
import {
  HAIR_SHADES,
  HAIRSTYLE_PRESETS,
  LIP_SHADES,
  NAIL_SHADES,
} from '../data/shades';
import { ASSETS } from '../data/samples';
import { compressImageFile, urlToDataUrl } from '../utils/image';
import {
  CONSULT_W,
  CONSULT_H,
  normalizeSelfieTo3x4,
  computeAutoRegionMask,
  renderConsultToCanvas,
  downloadConsultationCardPng,
  type AutoDetectResult,
} from '../utils/consultCanvas';
import {
  buildFallbackConsultFormula,
  buildFallbackHairstyleAnalysis,
} from '../utils/aiFallbacks';

interface VirtualConsultationPreviewerProps {
  salonName: string;
  city: string;
}

const ScallopedPigmentCircle: React.FC<{
  hex: string;
  selected: boolean;
  finish: ConsultFinish;
}> = ({ hex, selected, finish }) => (
  <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center">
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
      {finish === 'chrome' && (
        <ellipse
          cx="25"
          cy="24"
          rx="8"
          ry="4.5"
          transform="rotate(-28 25 24)"
          fill="rgba(255,250,255,0.58)"
        />
      )}
      {finish === 'gloss' && (
        <ellipse
          cx="25"
          cy="23"
          rx="6"
          ry="3"
          transform="rotate(-25 25 23)"
          fill="rgba(255,255,255,0.48)"
        />
      )}
    </svg>
    {selected && (
      <span className="pointer-events-none absolute flex h-5 w-5 items-center justify-center rounded-full bg-[#3D2C30]/80 text-white">
        <Check className="h-3 w-3 stroke-[2.5]" />
      </span>
    )}
  </div>
);

const TABS: { id: ConsultMode; label: string; shortLabel: string }[] = [
  { id: 'hair', label: '1. Hair Color', shortLabel: '1. Hair Color' },
  { id: 'hairstyle', label: '2. Hairstyles', shortLabel: '2. Hairstyles' },
  { id: 'lip', label: '3. Bridal Lips', shortLabel: '3. Bridal Lips' },
  { id: 'nails', label: '4. Nail Studio', shortLabel: '4. Nail Studio' },
];

export const VirtualConsultationPreviewer: React.FC<VirtualConsultationPreviewerProps> = ({
  salonName,
  city,
}) => {
  const [mode, setMode] = useState<ConsultMode>('hair');
  const [finish, setFinish] = useState<ConsultFinish>('gloss');
  const [hairRegion, setHairRegion] = useState<HairRegion>('full-hair');
  const [lipRegion, setLipRegion] = useState<LipRegion>('lip-only');

  const [selectedHairShade, setSelectedHairShade] = useState<ConsultShade>(HAIR_SHADES[0]);
  const [selectedHairstyle, setSelectedHairstyle] = useState<HairstylePreset>(HAIRSTYLE_PRESETS[0]);
  const [selectedLipShade, setSelectedLipShade] = useState<ConsultShade>(LIP_SHADES[0]);
  const [selectedNailShade, setSelectedNailShade] = useState<ConsultShade>(NAIL_SHADES[0]);

  const [opacity, setOpacity] = useState<number>(62);

  // Normalized 3:4 portrait/hand photo & cached pixel data
  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [normalizedSrc, setNormalizedSrc] = useState<string | null>(null);
  const [photoKind, setPhotoKind] = useState<'portrait' | 'hand' | 'custom' | null>(null);
  const [baseImageData, setBaseImageData] = useState<ImageData | null>(null);

  // Automatic region detection state (recomputed on photo load / tab switch)
  const [autoDetect, setAutoDetect] = useState<AutoDetectResult | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);

  // Before/After split slider (0 = full Before, 100 = full After)
  const [sliderPos, setSliderPos] = useState<number>(55);
  const [holdOriginal, setHoldOriginal] = useState<boolean>(false);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);

  // Optional Refine Touch-Up Brush (collapsed by default)
  const [showRefineTools, setShowRefineTools] = useState<boolean>(false);
  const [brushActive, setBrushActive] = useState<boolean>(false);
  const [brushTool, setBrushTool] = useState<'add' | 'erase'>('add');
  const [brushSize, setBrushSize] = useState<number>(28);
  const [showMaskTint, setShowMaskTint] = useState<boolean>(true);
  const [hasRefineEdits, setHasRefineEdits] = useState<boolean>(false);
  const [maskVersion, setMaskVersion] = useState<number>(0);

  // AI Formula / Hairstyle Match state
  const [loadingFormula, setLoadingFormula] = useState<boolean>(false);
  const [formula, setFormula] = useState<ConsultFormula | null>(null);
  const [loadingHairstyle, setLoadingHairstyle] = useState<boolean>(false);
  const [hairstyleAnalysis, setHairstyleAnalysis] = useState<HairstyleAnalysis | null>(null);
  const [formulaError, setFormulaError] = useState<string | null>(null);
  const [formulaToast, setFormulaToast] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Separate offscreen canvases for Add / Erase touch-up strokes
  const addMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const eraseMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const undoStackRef = useRef<{ add: ImageData; erase: ImageData }[]>([]);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const ensureMaskCanvases = useCallback(() => {
    if (!addMaskCanvasRef.current) {
      const c = document.createElement('canvas');
      c.width = CONSULT_W;
      c.height = CONSULT_H;
      addMaskCanvasRef.current = c;
    }
    if (!eraseMaskCanvasRef.current) {
      const c = document.createElement('canvas');
      c.width = CONSULT_W;
      c.height = CONSULT_H;
      eraseMaskCanvasRef.current = c;
    }
    return {
      addCanvas: addMaskCanvasRef.current,
      eraseCanvas: eraseMaskCanvasRef.current,
    };
  }, []);

  const clearRefineBrush = useCallback(() => {
    const { addCanvas, eraseCanvas } = ensureMaskCanvases();
    addCanvas.getContext('2d')?.clearRect(0, 0, CONSULT_W, CONSULT_H);
    eraseCanvas.getContext('2d')?.clearRect(0, 0, CONSULT_W, CONSULT_H);
    undoStackRef.current = [];
    setHasRefineEdits(false);
    setMaskVersion((v) => v + 1);
  }, [ensureMaskCanvases]);

  const activeShade: ConsultShade =
    mode === 'hair'
      ? selectedHairShade
      : mode === 'lip'
        ? selectedLipShade
        : mode === 'nails'
          ? selectedNailShade
          : {
              id: selectedHairstyle.id,
              name: selectedHairstyle.name,
              hex: selectedHairstyle.previewTint,
              family: selectedHairstyle.family,
              description: selectedHairstyle.description,
              defaultPos: { x: 50, y: 29, scale: 1 },
            };

  const applyPhoto = useCallback(
    async (src: string, kind: 'portrait' | 'hand' | 'custom') => {
      try {
        setFormulaError(null);
        setFormula(null);
        setHairstyleAnalysis(null);
        setRawSrc(src);
        setPhotoKind(kind);
        const { dataUrl, imageData } = await normalizeSelfieTo3x4(src);
        setNormalizedSrc(dataUrl);
        setBaseImageData(imageData);
        clearRefineBrush();
        setBrushActive(false);
        setSliderPos(55);
      } catch {
        setFormulaError('Could not read that photo. Please try a crisp JPG, PNG, or WebP.');
      }
    },
    [clearRefineBrush]
  );

  // Load initial sample portrait seamlessly on first open
  useEffect(() => {
    if (!rawSrc) {
      applyPhoto(ASSETS.bridalBefore, 'portrait');
    }
  }, [rawSrc, applyPhoto]);

  // Run automatic region detection whenever photo, mode, or hair region changes
  useEffect(() => {
    if (!baseImageData) return;
    setIsDetecting(true);
    const raf = window.requestAnimationFrame(() => {
      const result = computeAutoRegionMask(baseImageData, mode, hairRegion);
      setAutoDetect(result);
      setIsDetecting(false);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [baseImageData, mode, hairRegion]);

  // Render live canvas preview strictly on the auto-detected mask + optional touch-up brush
  useEffect(() => {
    if (!baseImageData || !previewCanvasRef.current || !autoDetect) return;
    const { addCanvas, eraseCanvas } = ensureMaskCanvases();
    const addData = hasRefineEdits
      ? addCanvas.getContext('2d')?.getImageData(0, 0, CONSULT_W, CONSULT_H).data ?? null
      : null;
    const eraseData = hasRefineEdits
      ? eraseCanvas.getContext('2d')?.getImageData(0, 0, CONSULT_W, CONSULT_H).data ?? null
      : null;

    renderConsultToCanvas({
      targetCanvas: previewCanvasRef.current,
      baseImageData,
      autoMask: autoDetect.mask,
      autoMeta: autoDetect.meta,
      customAddMaskData: addData,
      customEraseMaskData: eraseData,
      mode,
      hex: activeShade.hex,
      opacity: opacity / 100,
      finish,
      lipRegion,
      hairstyleContour: mode === 'hairstyle' ? selectedHairstyle.contourStyle : undefined,
      hairstyleAccentHex: mode === 'hairstyle' ? selectedHairstyle.accentHex : undefined,
    });
  }, [
    baseImageData,
    autoDetect,
    hasRefineEdits,
    maskVersion,
    mode,
    activeShade.hex,
    opacity,
    finish,
    lipRegion,
    selectedHairstyle,
    ensureMaskCanvases,
  ]);

  // Draw optional rosy mask overlay while user is refining with the touch-up brush
  useEffect(() => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    if (overlay.width !== CONSULT_W) overlay.width = CONSULT_W;
    if (overlay.height !== CONSULT_H) overlay.height = CONSULT_H;
    const octx = overlay.getContext('2d');
    if (!octx) return;
    octx.clearRect(0, 0, CONSULT_W, CONSULT_H);

    if (!brushActive || !showMaskTint || !autoDetect) return;

    const { addCanvas, eraseCanvas } = ensureMaskCanvases();
    const addData = hasRefineEdits
      ? addCanvas.getContext('2d')?.getImageData(0, 0, CONSULT_W, CONSULT_H).data
      : null;
    const eraseData = hasRefineEdits
      ? eraseCanvas.getContext('2d')?.getImageData(0, 0, CONSULT_W, CONSULT_H).data
      : null;

    const img = octx.createImageData(CONSULT_W, CONSULT_H);
    const d = img.data;
    for (let i = 0; i < autoDetect.mask.length; i++) {
      const idx = i * 4;
      const e = eraseData ? eraseData[idx + 3] / 255 : 0;
      const a = addData ? addData[idx + 3] / 255 : 0;
      const eff = Math.min(1, Math.max(0, autoDetect.mask[i] * (1 - e) + a));
      if (eff > 0.12) {
        d[idx] = 200;
        d[idx + 1] = 143;
        d[idx + 2] = 152;
        d[idx + 3] = Math.round(eff * 90);
      }
    }
    octx.putImageData(img, 0, 0);
  }, [brushActive, showMaskTint, autoDetect, hasRefineEdits, maskVersion, ensureMaskCanvases]);

  const handleModeSwitch = (nextMode: ConsultMode) => {
    if (nextMode === mode) return;
    clearRefineBrush();
    setBrushActive(false);
    setFormula(null);
    setFormulaError(null);
    setMode(nextMode);
    if (nextMode === 'nails') {
      setOpacity(78);
      setFinish('chrome');
    } else if (nextMode === 'lip') {
      setOpacity(58);
      setFinish('gloss');
    } else {
      setOpacity(62);
      setFinish('gloss');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const compressed = await compressImageFile(file);
      await applyPhoto(compressed, 'custom');
    } catch (err) {
      setFormulaError(err instanceof Error ? err.message : 'Unable to upload photo.');
    }
  };

  // Refine Touch-Up Brush drawing handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * CONSULT_W,
      y: ((e.clientY - rect.top) / rect.height) * CONSULT_H,
    };
  };

  const paintStroke = (p1: { x: number; y: number }, p2: { x: number; y: number }) => {
    const { addCanvas, eraseCanvas } = ensureMaskCanvases();
    const target = brushTool === 'add' ? addCanvas : eraseCanvas;
    const opposite = brushTool === 'add' ? eraseCanvas : addCanvas;
    const tCtx = target.getContext('2d');
    const oCtx = opposite.getContext('2d');
    if (!tCtx || !oCtx) return;

    const r = brushSize * (CONSULT_W / 320);

    // Paint softly onto active buffer
    tCtx.save();
    tCtx.strokeStyle = 'rgba(200, 143, 152, 1)';
    tCtx.lineWidth = r;
    tCtx.lineCap = 'round';
    tCtx.lineJoin = 'round';
    tCtx.globalCompositeOperation = 'source-over';
    tCtx.beginPath();
    tCtx.moveTo(p1.x, p1.y);
    tCtx.lineTo(p2.x, p2.y);
    tCtx.stroke();
    tCtx.restore();

    // Clear from opposite buffer so strokes naturally override each other
    oCtx.save();
    oCtx.lineWidth = r;
    oCtx.lineCap = 'round';
    oCtx.lineJoin = 'round';
    oCtx.globalCompositeOperation = 'destination-out';
    oCtx.beginPath();
    oCtx.moveTo(p1.x, p1.y);
    oCtx.lineTo(p2.x, p2.y);
    oCtx.stroke();
    oCtx.restore();

    setHasRefineEdits(true);
    setMaskVersion((v) => v + 1);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!normalizedSrc) return;
    if (brushActive) {
      e.preventDefault();
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
      const { addCanvas, eraseCanvas } = ensureMaskCanvases();
      const addCtx = addCanvas.getContext('2d');
      const eraseCtx = eraseCanvas.getContext('2d');
      if (addCtx && eraseCtx) {
        undoStackRef.current.push({
          add: addCtx.getImageData(0, 0, CONSULT_W, CONSULT_H),
          erase: eraseCtx.getImageData(0, 0, CONSULT_W, CONSULT_H),
        });
        if (undoStackRef.current.length > 15) undoStackRef.current.shift();
      }
      const pt = getCanvasPoint(e);
      if (!pt) return;
      isDrawingRef.current = true;
      lastPointRef.current = pt;
      paintStroke(pt, pt);
    } else {
      // Direct drag on split slider
      e.preventDefault();
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
      setIsDraggingSlider(true);
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        setSliderPos(pct);
      }
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (brushActive && isDrawingRef.current) {
      const pt = getCanvasPoint(e);
      if (!pt || !lastPointRef.current) return;
      paintStroke(lastPointRef.current, pt);
      lastPointRef.current = pt;
    } else if (isDraggingSlider) {
      const rect = stageRef.current?.getBoundingClientRect();
      if (rect) {
        const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        setSliderPos(pct);
      }
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDrawingRef.current || isDraggingSlider) {
      try {
        (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    isDrawingRef.current = false;
    lastPointRef.current = null;
    setIsDraggingSlider(false);
  };

  const handleUndoBrush = () => {
    const prev = undoStackRef.current.pop();
    if (!prev) return;
    const { addCanvas, eraseCanvas } = ensureMaskCanvases();
    addCanvas.getContext('2d')?.putImageData(prev.add, 0, 0);
    eraseCanvas.getContext('2d')?.putImageData(prev.erase, 0, 0);
    setHasRefineEdits(undoStackRef.current.length > 0);
    setMaskVersion((v) => v + 1);
  };

  // Call Gemini Vision Face-Shape Match for Hairstyle tab
  const handleAnalyzeHairstyle = useCallback(
    async (preset: HairstylePreset) => {
      if (!normalizedSrc) return;
      setLoadingHairstyle(true);
      setFormulaError(null);
      try {
        const clientImage = normalizedSrc.startsWith('data:')
          ? normalizedSrc
          : await urlToDataUrl(normalizedSrc);
        const res = await fetch('/api/hairstyle-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientImage,
            styleName: preset.name,
            styleFamily: preset.family,
            styleDescription: preset.description,
            salonName,
            city,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not analyze hairstyle match.');
        setHairstyleAnalysis(data.analysis);
      } catch {
        setHairstyleAnalysis(
          buildFallbackHairstyleAnalysis({
            presetName: preset.name,
            family: preset.family,
            city,
          })
        );
      } finally {
        setLoadingHairstyle(false);
      }
    },
    [normalizedSrc, salonName, city]
  );

  // Trigger Gemini Hairstyle Match automatically when picking a hairstyle card on Tab 2
  const handleSelectHairstyle = (preset: HairstylePreset) => {
    setSelectedHairstyle(preset);
    handleAnalyzeHairstyle(preset);
  };

  // Call Gemini Vision Consultation Formula for any tab
  const handleAnalyzeFormula = async () => {
    if (!normalizedSrc) return;
    setLoadingFormula(true);
    setFormulaError(null);
    setFormulaToast(null);
    try {
      const clientImage = normalizedSrc.startsWith('data:')
        ? normalizedSrc
        : await urlToDataUrl(normalizedSrc);
      const res = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientImage,
          mode,
          shadeName: activeShade.name,
          shadeHex: activeShade.hex,
          finish,
          salonName,
          city,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate shade formula.');
      setFormula(data.formula);
    } catch {
      setFormula(
        buildFallbackConsultFormula({
          city,
          mode,
          shadeName: activeShade.name,
          finish,
        })
      );
      setFormulaToast('Studio preset loaded seamlessly.');
    } finally {
      setLoadingFormula(false);
    }
  };

  const handleDownloadCard = async () => {
    if (!normalizedSrc || !previewCanvasRef.current) return;
    setExporting(true);
    try {
      await downloadConsultationCardPng({
        beforeSrc: normalizedSrc,
        previewCanvas: previewCanvasRef.current,
        salonName,
        city,
        shadeName: activeShade.name,
        shadeHex: activeShade.hex,
        finish,
        mode,
        formula,
      });
    } catch (err) {
      setFormulaError(err instanceof Error ? err.message : 'Unable to export card.');
    } finally {
      setExporting(false);
    }
  };

  const effectiveSliderPos = holdOriginal ? 100 : sliderPos;
  const finishLabel =
    finish === 'chrome' ? 'Chrome Pearl' : finish === 'gloss' ? 'Glass Shine' : 'Matte Velvet';

  const currentShades: ConsultShade[] =
    mode === 'hair' ? HAIR_SHADES : mode === 'lip' ? LIP_SHADES : NAIL_SHADES;

  const isMismatchedSample =
    (mode === 'nails' && photoKind === 'portrait') ||
    (mode !== 'nails' && photoKind === 'hand');

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="vintage-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C88F98]">
              Smart Auto-Detect Chair Try-On
            </p>
            <h2 className="font-script mt-1 text-3xl sm:text-4xl text-[#3D2C30]">
              Virtual Chair Previewer
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#634B50]">
              Automatic hair, lip, and nail detection—switch shades instantly with zero manual box dragging.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-vintage inline-flex items-center gap-2 rounded-full bg-[#3D2C30] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F6EFEA] hover:bg-[#523B40]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload {mode === 'nails' ? 'Hand Photo' : 'Client Selfie'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* 4 Clean Sub-Tabs (2x2 on phones, 4-col bar on tablet/desktop) */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-2xl border border-[#B2969B]/60 bg-[#F6EFEA] p-1.5">
          {TABS.map((t) => {
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleModeSwitch(t.id)}
                className={`rounded-xl px-3 py-2.5 text-[11px] sm:text-xs font-semibold tracking-[0.04em] transition ${
                  active
                    ? 'bg-[#C88F98] text-white shadow-sm'
                    : 'text-[#3D2C30] hover:bg-[#DEC6CE]/45'
                }`}
              >
                {t.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gentle contextual helper if user is on Nail Studio with a Portrait or vice versa */}
      {isMismatchedSample && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#C88F98]/70 bg-[#DEC6CE]/35 px-4 py-3 text-xs text-[#3D2C30]">
          <div className="flex items-center gap-2.5">
            {mode === 'nails' ? (
              <Hand className="h-4 w-4 shrink-0 text-[#C88F98]" />
            ) : (
              <UserCheck className="h-4 w-4 shrink-0 text-[#C88F98]" />
            )}
            <span>
              {mode === 'nails'
                ? 'Switch to our studio hand photo or upload a hand shot to auto-detect nail beds.'
                : 'You are viewing the sample hand photo. Switch back to the client portrait for hair & lip previews.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              mode === 'nails'
                ? applyPhoto(ASSETS.sampleHand, 'hand')
                : applyPhoto(ASSETS.bridalBefore, 'portrait')
            }
            className="shrink-0 rounded-full bg-[#C88F98] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#B57B84]"
          >
            {mode === 'nails' ? 'Load Sample Hand Photo' : 'Load Sample Portrait'}
          </button>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: Locked 3:4 Split-Slider Mirror Preview */}
        <div className="lg:col-span-6 space-y-3">
          <div className="vintage-card p-3 sm:p-4">
            {/* Auto-Detection Status Bar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B2969B]/70 bg-[#F6EFEA] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#3D2C30]">
                {isDetecting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-[#C88F98]" />
                    Auto-Detecting…
                  </>
                ) : (
                  <>
                    <Wand2 className="h-3 w-3 text-[#C88F98]" />
                    <span>
                      Auto-Detected: {autoDetect?.regionLabel || 'Subject'}
                    </span>
                    {autoDetect && (
                      <span className="text-[#7D6267]">
                        · {autoDetect.confidence}%
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {mode === 'nails' ? (
                  <button
                    type="button"
                    onClick={() => applyPhoto(ASSETS.sampleHand, 'hand')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#C88F98] bg-[#DEC6CE]/35 px-2.5 py-1 text-[10px] font-semibold text-[#3D2C30] hover:bg-[#DEC6CE]/60"
                  >
                    <Hand className="h-3 w-3 text-[#C88F98]" />
                    Sample Hand
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => applyPhoto(ASSETS.bridalBefore, 'portrait')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-2.5 py-1 text-[10px] font-semibold text-[#3D2C30] hover:bg-[#E3D2C4]/60"
                  >
                    <UserCheck className="h-3 w-3 text-[#C88F98]" />
                    Sample Portrait
                  </button>
                )}

                <button
                  type="button"
                  onPointerDown={() => setHoldOriginal(true)}
                  onPointerUp={() => setHoldOriginal(false)}
                  onPointerLeave={() => setHoldOriginal(false)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-2.5 py-1 text-[10px] font-semibold text-[#3D2C30] hover:bg-[#DEC6CE]/45 select-none"
                  title="Hold to view untouched original"
                >
                  <Eye className="h-3 w-3" />
                  Hold Before
                </button>
              </div>
            </div>

            {/* Locked 3:4 Image Frame — exact clipPath split slider */}
            <div
              ref={stageRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className={`relative mx-auto aspect-[3/4] w-full max-w-[460px] overflow-hidden rounded-2xl border-2 border-[#DEC6CE] bg-[#E3D2C4] select-none touch-none ${
                brushActive ? 'cursor-crosshair' : 'cursor-ew-resize'
              }`}
            >
              {/* BOTTOM LAYER: Live Processed After Canvas */}
              <canvas
                ref={previewCanvasRef}
                width={CONSULT_W}
                height={CONSULT_H}
                className="absolute inset-0 h-full w-full object-cover"
              />

              {/* TOP LAYER: Untouched Original Image clipped by exact clipPath */}
              {normalizedSrc && (
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: `inset(0 ${100 - effectiveSliderPos}% 0 0)`,
                  }}
                >
                  <img
                    src={normalizedSrc}
                    alt="Original client photo"
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Optional Brush Mask Tint Overlay */}
              <canvas
                ref={overlayCanvasRef}
                width={CONSULT_W}
                height={CONSULT_H}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />

              {/* Split Handle Line */}
              {!brushActive && (
                <div
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#F6EFEA] shadow-[0_0_8px_rgba(61,44,48,0.45)]"
                  style={{ left: `${effectiveSliderPos}%` }}
                >
                  <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F6EFEA] bg-[#C88F98] text-white shadow-md">
                    <MoveHorizontal className="h-4 w-4" />
                  </div>
                </div>
              )}

              {/* Corner Labels */}
              <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#3D2C30]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                Before
              </span>
              <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#C88F98]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                {activeShade.name}
              </span>

              {/* Bottom Active Pill */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full border border-[#DEC6CE] bg-[#F6EFEA]/92 px-3 py-1.5 backdrop-blur-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-[#3D2C30]/25"
                    style={{ backgroundColor: activeShade.hex }}
                  />
                  <span className="truncate text-[11px] font-semibold text-[#3D2C30]">
                    {activeShade.name}
                  </span>
                </div>
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C88F98]">
                  {finishLabel}
                </span>
              </div>
            </div>

            {/* Slider Position Fine Control */}
            {!brushActive && (
              <div className="mx-auto mt-3 flex max-w-[460px] items-center gap-3 px-1">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                  Before
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(sliderPos)}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-[#DEC6CE] accent-[#C88F98]"
                />
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C88F98]">
                  After
                </span>
              </div>
            )}

            {/* Optional Refine Touch-Up Brush Accordion (collapsed by default) */}
            <div className="mx-auto mt-3 max-w-[460px] overflow-hidden rounded-xl border border-[#B2969B]/60 bg-[#F6EFEA]">
              <button
                type="button"
                onClick={() => {
                  const next = !showRefineTools;
                  setShowRefineTools(next);
                  if (!next) setBrushActive(false);
                }}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-[#3D2C30] hover:bg-[#DEC6CE]/25"
              >
                <span className="inline-flex items-center gap-2">
                  <Paintbrush className="h-3.5 w-3.5 text-[#C88F98]" />
                  Refine Touch-Up Brush (Optional)
                  {hasRefineEdits && (
                    <span className="rounded-full bg-[#C88F98] px-2 py-0.5 text-[9px] text-white">
                      Edited
                    </span>
                  )}
                </span>
                {showRefineTools ? (
                  <ChevronUp className="h-4 w-4 text-[#7D6267]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#7D6267]" />
                )}
              </button>

              {showRefineTools && (
                <div className="space-y-3 border-t border-[#B2969B]/40 px-3.5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBrushActive(true);
                        setBrushTool('add');
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                        brushActive && brushTool === 'add'
                          ? 'bg-[#C88F98] text-white'
                          : 'border border-[#B2969B] bg-white text-[#3D2C30]'
                      }`}
                    >
                      <Paintbrush className="h-3 w-3" />
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBrushActive(true);
                        setBrushTool('erase');
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                        brushActive && brushTool === 'erase'
                          ? 'bg-[#3D2C30] text-white'
                          : 'border border-[#B2969B] bg-white text-[#3D2C30]'
                      }`}
                    >
                      <Eraser className="h-3 w-3" />
                      Erase
                    </button>
                    {brushActive && (
                      <button
                        type="button"
                        onClick={() => setBrushActive(false)}
                        className="rounded-full border border-[#B2969B] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D6267]"
                      >
                        Done (Drag Slider)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleUndoBrush}
                      disabled={undoStackRef.current.length === 0}
                      className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#3D2C30] disabled:opacity-40"
                    >
                      <Undo2 className="h-3 w-3" />
                      Undo
                    </button>
                    <button
                      type="button"
                      onClick={clearRefineBrush}
                      disabled={!hasRefineEdits}
                      className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#3D2C30] disabled:opacity-40"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D6267]">
                      Brush Size ({brushSize}px)
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={64}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="h-1.5 w-36 accent-[#C88F98]"
                    />
                    <label className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#634B50]">
                      <input
                        type="checkbox"
                        checked={showMaskTint}
                        onChange={(e) => setShowMaskTint(e.target.checked)}
                        className="accent-[#C88F98]"
                      />
                      Show Mask
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary Chair Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleAnalyzeFormula}
              disabled={loadingFormula || !normalizedSrc}
              className="btn-vintage flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#C88F98] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm hover:bg-[#B87D87] disabled:opacity-60"
            >
              {loadingFormula ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {loadingFormula ? 'Analyzing Tone…' : 'Get Chair Formula'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCard}
              disabled={exporting || !normalizedSrc}
              className="btn-vintage inline-flex items-center justify-center gap-2 rounded-full border border-[#3D2C30] bg-[#F6EFEA] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#3D2C30] hover:bg-[#E3D2C4] disabled:opacity-60"
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Save Card PNG
            </button>
          </div>
        </div>

        {/* RIGHT: Swatches / Hairstyle Studio + Intensity + Finish + AI Analysis */}
        <div className="lg:col-span-6 space-y-5">
          {/* Quick Sample Hand Photo Banner directly inside Nail Studio tab */}
          {mode === 'nails' && (
            <div className="vintage-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C88F98]">
                  Gel &amp; Chrome Nail Studio
                </p>
                <p className="mt-0.5 text-xs text-[#634B50]">
                  Test our automatic nail-bed detector on a crisp hand photo or upload your client&apos;s manicure shot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => applyPhoto(ASSETS.sampleHand, 'hand')}
                className="btn-vintage shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#3D2C30] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F6EFEA] hover:bg-[#523B40]"
              >
                <Hand className="h-3.5 w-3.5" />
                Load Sample Hand Photo
              </button>
            </div>
          )}

          {/* Intensity & Finish Controls */}
          <div className="vintage-card p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D2C30]">
                    Intensity
                  </span>
                  <span className="text-xs font-semibold text-[#C88F98]">
                    {opacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={95}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#DEC6CE] accent-[#C88F98]"
                />
              </div>

              <div>
                <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D2C30]">
                  Finish
                </span>
                <div className="grid grid-cols-3 gap-1.5 rounded-full border border-[#B2969B]/60 bg-[#F6EFEA] p-1">
                  {(['matte', 'gloss', 'chrome'] as ConsultFinish[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFinish(f)}
                      className={`rounded-full py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition ${
                        finish === f
                          ? 'bg-[#3D2C30] text-[#F6EFEA] shadow-sm'
                          : 'text-[#634B50] hover:bg-[#DEC6CE]/40'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Subtle Zone Sub-toggle for Hair Color or Bridal Lips */}
            {mode === 'hair' && (
              <div className="flex items-center justify-between border-t border-[#DEC6CE] pt-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                  Target Zone
                </span>
                <div className="inline-flex gap-1.5 rounded-full bg-[#F6EFEA] p-0.5">
                  {([
                    { id: 'full-hair', label: 'Full Hair' },
                    { id: 'ends-gloss', label: 'Mid-Lengths & Ends' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setHairRegion(r.id)}
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold transition ${
                        hairRegion === r.id
                          ? 'bg-[#C88F98] text-white'
                          : 'text-[#634B50] hover:bg-[#DEC6CE]/35'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'lip' && (
              <div className="flex items-center justify-between border-t border-[#DEC6CE] pt-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                  Soft-Glam Blend
                </span>
                <div className="inline-flex gap-1.5 rounded-full bg-[#F6EFEA] p-0.5">
                  {([
                    { id: 'lip-only', label: 'Lips Only' },
                    { id: 'lip-cheek', label: 'Lip & Cheek Tint' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setLipRegion(r.id)}
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold transition ${
                        lipRegion === r.id
                          ? 'bg-[#C88F98] text-white'
                          : 'text-[#634B50] hover:bg-[#DEC6CE]/35'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* TAB 1 / TAB 3 / TAB 4: Shade Swatch Grid */}
          {mode !== 'hairstyle' ? (
            <div className="vintage-card p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[#C88F98]" />
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3D2C30]">
                    {mode === 'hair'
                      ? 'Hair Color & Gloss (10)'
                      : mode === 'lip'
                        ? 'Bridal Lip Combos (10)'
                        : 'Nail Color & Gel (8)'}
                  </h3>
                </div>
                <span className="text-[10px] font-semibold text-[#7D6267]">
                  Tap to try on
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {currentShades.map((shade) => {
                  const selected = shade.id === activeShade.id;
                  return (
                    <button
                      key={shade.id}
                      type="button"
                      onClick={() => {
                        if (mode === 'hair') setSelectedHairShade(shade);
                        else if (mode === 'lip') setSelectedLipShade(shade);
                        else setSelectedNailShade(shade);
                        setFormula(null);
                      }}
                      className={`group flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-[#3D2C30] bg-[#DEC6CE]/45 shadow-sm'
                          : 'border-[#B2969B]/55 bg-[#F6EFEA] hover:border-[#C88F98] hover:bg-white'
                      }`}
                    >
                      <div className="shrink-0">
                        <ScallopedPigmentCircle
                          hex={shade.hex}
                          selected={selected}
                          finish={finish}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-[#3D2C30]">
                          {shade.name}
                        </p>
                        <p className="truncate text-[10px] text-[#7D6267]">
                          {shade.family}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] px-3.5 py-2.5">
                <p className="text-[11px] text-[#634B50]">
                  <span className="font-semibold text-[#3D2C30]">{activeShade.name}:</span>{' '}
                  {activeShade.description}
                </p>
              </div>
            </div>
          ) : (
            /* TAB 2: Hairstyle & Cut Studio (8 Presets) */
            <div className="vintage-card p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Scissors className="h-4 w-4 text-[#C88F98]" />
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3D2C30]">
                    Hairstyle &amp; Cut Studio (8)
                  </h3>
                </div>
                <span className="text-[10px] font-semibold text-[#7D6267]">
                  Tap for contour &amp; match
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HAIRSTYLE_PRESETS.map((preset) => {
                  const selected = preset.id === selectedHairstyle.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectHairstyle(preset)}
                      className={`flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-[#3D2C30] bg-[#DEC6CE]/45 shadow-sm'
                          : 'border-[#B2969B]/55 bg-[#F6EFEA] hover:border-[#C88F98] hover:bg-white'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#3D2C30]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: preset.accentHex }}
                          />
                          {preset.name}
                        </span>
                        {selected && (
                          <span className="rounded-full bg-[#3D2C30] p-0.5 text-white">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#C88F98]">
                        {preset.family}
                      </span>
                      <p className="text-[11px] leading-relaxed text-[#634B50]">
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Gemini Face-Shape Match Card */}
              <div className="rounded-2xl border border-[#C88F98]/70 bg-[#F6EFEA] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#C88F98]" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D2C30]">
                      Stylist Face-Shape Match
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAnalyzeHairstyle(selectedHairstyle)}
                    disabled={loadingHairstyle || !normalizedSrc}
                    className="rounded-full bg-[#3D2C30] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F6EFEA] hover:bg-[#523B40] disabled:opacity-50"
                  >
                    {loadingHairstyle ? 'Analyzing…' : 'Analyze My Face Shape'}
                  </button>
                </div>

                {loadingHairstyle ? (
                  <div className="flex items-center gap-2 py-3 text-xs text-[#634B50]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#C88F98]" />
                    Checking face proportions &amp; styling fit for {selectedHairstyle.name}…
                  </div>
                ) : hairstyleAnalysis ? (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#C88F98] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                        {hairstyleAnalysis.matchScore}% Match
                      </span>
                      <span className="rounded-full border border-[#B2969B] bg-white px-3 py-1 text-[10px] font-semibold text-[#3D2C30]">
                        {hairstyleAnalysis.faceShapeDetected}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#7D6267]">
                        <Clock className="h-3 w-3 text-[#C88F98]" />
                        {hairstyleAnalysis.estimatedChairTime}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#3D2C30]">
                      {hairstyleAnalysis.whyItFlatters}
                    </p>
                    <ul className="space-y-1 text-[11px] text-[#634B50]">
                      {hairstyleAnalysis.stylingTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C88F98]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-[#DEC6CE] pt-2.5 text-[11px]">
                      <div>
                        <span className="font-semibold text-[#3D2C30]">Maintenance: </span>
                        <span className="text-[#634B50]">{hairstyleAnalysis.maintenanceAdvice}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#3D2C30]">Products: </span>
                        <span className="text-[#634B50]">{hairstyleAnalysis.recommendedProducts}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#7D6267]">
                    Select any hairstyle above or tap &ldquo;Analyze My Face Shape&rdquo; for tailored proportion notes and salon styling tips. Live contour preview renders instantly on the portrait.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Error / Toast Feedback */}
          {formulaError && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#C88F98] bg-[#DEC6CE]/45 p-3.5 text-xs text-[#3D2C30]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9B1B30]" />
              <span className="flex-1">{formulaError}</span>
              <button type="button" onClick={() => setFormulaError(null)}>
                <X className="h-3.5 w-3.5 text-[#7D6267]" />
              </button>
            </div>
          )}

          {formulaToast && !formulaError && (
            <div className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2 text-center text-[11px] font-semibold text-[#634B50]">
              {formulaToast}
            </div>
          )}

          {/* Chair-Ready AI Formula Card */}
          {formula && (
            <div className="vintage-card border-2 border-[#C88F98]/80 p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#C59B5F]" />
                  <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3D2C30]">
                    Chair Formula Card
                  </h4>
                </div>
                <span className="rounded-full bg-[#C88F98] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                  {formula.undertoneMatchScore}% Match · {formula.detectedUndertone}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] p-3 text-xs">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D6267]">
                    Recommended Service
                  </span>
                  <span className="font-semibold text-[#3D2C30]">
                    {formula.recommendedService}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7D6267]">
                    Est. Ticket Value
                  </span>
                  <span className="font-semibold text-[#C88F98]">
                    {formula.estimatedTicketValue}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#3D2C30]">
                {formula.stylistNotes}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-[#DEC6CE] pt-3 text-[11px]">
                <div>
                  <span className="font-semibold text-[#3D2C30]">
                    {mode === 'nails' ? 'Technique Pairing: ' : mode === 'lip' ? 'Liner Pairing: ' : 'Toner Pairing: '}
                  </span>
                  <span className="text-[#634B50]">{formula.lipLinerOrTonerPairing}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#3D2C30]">Home Care: </span>
                  <span className="text-[#634B50]">{formula.maintenanceAdvice}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

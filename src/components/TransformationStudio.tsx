import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  X,
  Download,
  Copy,
  Check,
  BookmarkPlus,
  Loader2,
  SlidersHorizontal,
  Columns2,
  AlertCircle,
  Clock,
  Sparkles,
  Film,
  Music2,
  MessageSquareQuote,
  Tag,
} from 'lucide-react';
import type {
  BrandTone,
  ServiceCategory,
  TransformationAnalysis,
  LookbookEntry,
  PostFormat,
  CardShape,
  SalonBrandProfile,
} from '../types';
import { SAMPLE_SETS } from '../data/samples';
import {
  compressImageFile,
  urlToDataUrl,
  downloadBrandedComparisonPng,
} from '../utils/image';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { VirtualConsultationPreviewer } from './VirtualConsultationPreviewer';
import {
  isSupabaseConfigured,
  saveTransformationToSupabase,
} from '../lib/supabase';
import { buildFallbackTransformAnalysis } from '../utils/aiFallbacks';

const BRAND_TONES: BrandTone[] = [
  'Luxury & Editorial',
  'Warm & Friendly',
  'Trendy & Gen-Z',
];

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Hair Color & Balayage',
  'Keratin & Smoothing',
  'Bridal & Party Makeup',
  'Nail Art & Skin',
];

const POST_FORMATS: Array<{ id: PostFormat; label: string; sizeHint: string }> = [
  { id: 'instagram-square', label: 'Instagram Square (1:1)', sizeHint: '1080×1080' },
  { id: 'instagram-story', label: 'Story / Reel Cover (9:16)', sizeHint: '1080×1920' },
  { id: 'whatsapp-status', label: 'WhatsApp Status Card', sizeHint: '1080×1920' },
];

const PROMO_PRESETS = [
  '20% Off First Color Visit',
  'Bridal Slots Open',
  'Book via DM',
  'Free Gloss Finish',
];

type StudioTab = 'create' | 'dashboard' | 'slider' | 'vision' | 'social';

interface TransformationStudioProps {
  onSaveToLookbook: (entry: LookbookEntry) => void;
  brandProfile?: SalonBrandProfile;
  selectedBranch?: string;
  embeddedMode?: 'social-kit' | 'consult';
  onKitGenerated?: () => void;
}

const CopyButton: React.FC<{ text: string; label?: string }> = ({
  text,
  label = 'Copy',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.05em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        copied
          ? 'border-[#C88F98] bg-[#C88F98] text-white'
          : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98] hover:text-[#B37781]'
      }`}
    >
      {copied ? (
        <>
          <Check className="h-3 w-3" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          {label}
        </>
      )}
    </button>
  );
};

interface PhotoDropZoneProps {
  label: string;
  helper: string;
  preview: string | null;
  onSelect: (file: File) => void;
  onClear: () => void;
}

const PhotoDropZone: React.FC<PhotoDropZoneProps> = ({
  label,
  helper,
  preview,
  onSelect,
  onClear,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) return;
    onSelect(file);
  };

  return (
    <div className="flex flex-col">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3D2C30]">
          {label}
        </span>
        {preview && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#7D6267] hover:text-[#3D2C30] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label={`Upload ${label}`}
        className={`group relative flex h-[280px] sm:h-[310px] w-full flex-col items-center justify-center overflow-hidden rounded-[20px] border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88F98] ${
          preview
            ? 'border-[#B2969B] bg-[#E3D2C4]'
            : dragging
            ? 'border-dashed border-[#C88F98] bg-[#DEC6CE]/60'
            : 'border-dashed border-[#B2969B] bg-[#F6EFEA] hover:border-[#C88F98] hover:bg-[#DEC6CE]/35'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {preview ? (
          <>
            <img
              src={preview}
              alt={`${label} preview`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#3D2C30]/80 to-transparent px-4 py-3 text-[12px] text-[#F6EFEA] opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              <span>Click or drop to replace</span>
              <Upload className="h-3.5 w-3.5" />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center px-6 text-center">
            <div className="petal-frame-1 flex h-14 w-14 items-center justify-center border border-[#B2969B] bg-[#DEC6CE]/55 text-[#C88F98] transition-transform duration-150 group-hover:scale-105">
              <Upload className="h-5 w-5 stroke-[1.7]" />
            </div>
            <p className="mt-4 text-[14px] font-semibold text-[#3D2C30]">
              Drag &amp; drop {label.toLowerCase()}
            </p>
            <p className="mt-1 text-[12px] text-[#7D6267]">{helper}</p>
            <span className="mt-4 border-b border-[#C88F98] pb-0.5 text-[12px] font-semibold tracking-[0.04em] uppercase text-[#B37781]">
              Browse phone or laptop
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const TransformationStudio: React.FC<TransformationStudioProps> = ({
  onSaveToLookbook,
  brandProfile,
  selectedBranch,
  embeddedMode,
  onKitGenerated,
}) => {
  const [workspaceMode, setWorkspaceMode] = useState<'social-kit' | 'consult'>(
    embeddedMode ?? 'social-kit'
  );
  const [activeTab, setActiveTab] = useState<StudioTab>('create');
  const [salonName, setSalonName] = useState(
    brandProfile?.salonName || 'Maison Kaur Hair Studio'
  );
  const [instagramHandle, setInstagramHandle] = useState(
    brandProfile?.instagramHandle || '@maisonkaurstudio'
  );
  const [promoSticker, setPromoSticker] = useState('20% Off First Color Visit');
  const [city, setCity] = useState(brandProfile?.city || '');
  const [brandTone, setBrandTone] = useState<BrandTone>(
    brandProfile?.brandTone || 'Luxury & Editorial'
  );
  const [stylistName, setStylistName] = useState(
    brandProfile?.stylists?.[0] || 'Rhea Kaur'
  );
  const [branchName, setBranchName] = useState(
    selectedBranch && selectedBranch !== 'All Branches'
      ? selectedBranch
      : brandProfile?.branches?.[0] || 'Sarabha Nagar Flagship'
  );
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory>(
    'Hair Color & Balayage'
  );
  const [postFormat, setPostFormat] = useState<PostFormat>('instagram-square');

  useEffect(() => {
    if (embeddedMode) setWorkspaceMode(embeddedMode);
  }, [embeddedMode]);

  useEffect(() => {
    if (selectedBranch && selectedBranch !== 'All Branches') {
      setBranchName(selectedBranch);
    }
  }, [selectedBranch]);

  useEffect(() => {
    if (!brandProfile) return;
    if (brandProfile.salonName) setSalonName(brandProfile.salonName);
    if (brandProfile.city) setCity(brandProfile.city);
    if (brandProfile.instagramHandle !== undefined) {
      setInstagramHandle(brandProfile.instagramHandle);
    }
    if (brandProfile.brandTone) setBrandTone(brandProfile.brandTone);
    if (brandProfile.stylists?.[0] && !stylistName) {
      setStylistName(brandProfile.stylists[0]);
    }
  }, [brandProfile, stylistName]);

  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [analysis, setAnalysis] = useState<TransformationAnalysis | null>(null);
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const resolvedCity = city.trim() || 'Ludhiana, Punjab';
  const resolvedSalon = salonName.trim() || 'Atelier Salon';
  const resolvedHandle = instagramHandle.trim()
    ? instagramHandle.trim().startsWith('@')
      ? instagramHandle.trim()
      : `@${instagramHandle.trim()}`
    : '';
  const resolvedPromo = promoSticker.trim();

  const outputRef = useRef<HTMLDivElement | null>(null);

  const handleUploadBefore = async (file: File) => {
    setError(null);
    setSavedFlag(false);
    try {
      const compressed = await compressImageFile(file, 1080, 0.82);
      setBeforeImage(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load before photo.');
    }
  };

  const handleUploadAfter = async (file: File) => {
    setError(null);
    setSavedFlag(false);
    try {
      const compressed = await compressImageFile(file, 1080, 0.82);
      setAfterImage(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load after photo.');
    }
  };

  const handleLoadSample = async (sampleId: string) => {
    const sample = SAMPLE_SETS.find((s) => s.id === sampleId);
    if (!sample) return;
    setError(null);
    setSavedFlag(false);
    setLoadingSample(sampleId);
    try {
      const [beforeUrl, afterUrl] = await Promise.all([
        urlToDataUrl(sample.beforeUrl),
        urlToDataUrl(sample.afterUrl),
      ]);
      setBeforeImage(beforeUrl);
      setAfterImage(afterUrl);
      setServiceCategory(sample.serviceCategory);
      setSalonName(sample.salonName);
      setInstagramHandle(sample.instagramHandle);
      setPromoSticker(sample.promoSticker);
      setCity(sample.city);
    } catch {
      setError('Could not load sample photos. Please upload your own photos.');
    } finally {
      setLoadingSample(null);
    }
  };

  const handleGenerate = async () => {
    if (!beforeImage || !afterImage) {
      setError(
        'Upload both a Before Photo and an After Photo (or load a sample pair) before generating your transformation kit.'
      );
      return;
    }

    setError(null);
    setIsGenerating(true);
    setSavedFlag(false);

    try {
      const res = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonName: resolvedSalon,
          instagramHandle: resolvedHandle,
          promoSticker: resolvedPromo,
          city: resolvedCity,
          brandTone,
          serviceCategory,
          beforeImage,
          afterImage,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.analysis) {
        throw new Error(
          payload?.error || 'Using studio fallback'
        );
      }

      setAnalysis(payload.analysis as TransformationAnalysis);
      onKitGenerated?.();
      setActiveTab('dashboard');
      requestAnimationFrame(() => {
        outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } catch {
      setAnalysis(
        buildFallbackTransformAnalysis({
          salonName: resolvedSalon,
          instagramHandle: resolvedHandle,
          promoSticker: resolvedPromo,
          city: resolvedCity,
          brandTone,
          serviceCategory,
        })
      );
      onKitGenerated?.();
      setActiveTab('dashboard');
      requestAnimationFrame(() => {
        outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPng = async () => {
    if (!beforeImage || !afterImage) return;
    setIsDownloading(true);
    try {
      await downloadBrandedComparisonPng({
        beforeSrc: beforeImage,
        afterSrc: afterImage,
        salonName: resolvedSalon,
        instagramHandle: resolvedHandle,
        promoSticker: resolvedPromo,
        city: resolvedCity,
        serviceCategory,
        title: analysis?.lookbookTitle,
        format: postFormat,
      });
    } catch {
      setError('Could not export PNG collage. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSaveLookbook = async () => {
    if (!analysis || !beforeImage || !afterImage || isSaving) return;
    setSaveError(null);
    const shapes: CardShape[] = ['arch', 'capsule', 'scallop'];
    const randomShape = shapes[Date.now() % shapes.length];
    const title = analysis.lookbookTitle || `${serviceCategory} Transformation`;

    if (!isSupabaseConfigured) {
      setSaveError(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) to permanently save transformations.'
      );
      return;
    }

    setIsSaving(true);
    try {
      const savedEntry = await saveTransformationToSupabase({
        salonName: resolvedSalon,
        city: resolvedCity,
        service: serviceCategory,
        beforeImage,
        afterImage,
        caption: analysis.instagramCaption || title,
        stylistName: stylistName.trim() || 'Senior Stylist',
        branchName,
        title,
        instagramHandle: resolvedHandle,
        promoSticker: resolvedPromo || undefined,
        analysis,
        brandTone,
        shape: randomShape,
      });
      onSaveToLookbook(savedEntry);
      setSavedFlag(true);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Could not save transformation to Supabase. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const fullReelScriptText = analysis
    ? [
        `Trending Audio Hook: ${analysis.trendingAudioHook}`,
        '',
        ...analysis.reelScript.map(
          (s) =>
            `${s.scene} (${s.timing})\nVisual: ${s.visual}\nOn-Screen Text: "${s.textOverlay}"`
        ),
      ].join('\n\n')
    : '';

  const tabs: Array<{ id: StudioTab; label: string; disabled?: boolean }> = [
    { id: 'create', label: 'Studio Setup' },
    { id: 'dashboard', label: 'All Output', disabled: !analysis },
    { id: 'slider', label: 'Collage & Export', disabled: !analysis },
    { id: 'vision', label: 'Vision Notes', disabled: !analysis },
    { id: 'social', label: 'Social & Reel Kit', disabled: !analysis },
  ];

  const previewAspectClass =
    postFormat === 'instagram-square' ? 'aspect-square' : 'aspect-[9/16]';

  const currentFormatMeta =
    POST_FORMATS.find((f) => f.id === postFormat) ?? POST_FORMATS[0];

  const renderComparisonCard = () => {
    if (!beforeImage || !afterImage) return null;
    return (
      <div className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B2969B]/50 pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#C88F98]">
              {currentFormatMeta.label} · {currentFormatMeta.sizeHint}
            </p>
            <h3 className="mt-1 font-script text-[28px] leading-none text-[#3D2C30]">
              {analysis?.lookbookTitle || `${serviceCategory} Transformation`}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Toggle */}
            <div className="inline-flex items-center rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('slider')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'slider'
                    ? 'bg-[#C88F98] text-white shadow-sm'
                    : 'text-[#634B50] hover:text-[#3D2C30]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Slider
              </button>
              <button
                type="button"
                onClick={() => setViewMode('side-by-side')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'side-by-side'
                    ? 'bg-[#C88F98] text-white shadow-sm'
                    : 'text-[#634B50] hover:text-[#3D2C30]'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Side-by-Side
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C88F98] px-5 py-2 text-[11px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] transition-colors hover:bg-[#B37781] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isDownloading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Download Branded Collage (PNG)
            </button>
          </div>
        </div>

        {/* Inline Output Format Selector */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#7D6267]">
            Format:
          </span>
          {POST_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              onClick={() => setPostFormat(fmt.id)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                postFormat === fmt.id
                  ? 'border-[#C88F98] bg-[#C88F98] text-white'
                  : 'border-[#B2969B]/70 bg-[#F6EFEA] text-[#634B50] hover:border-[#C88F98]'
              }`}
            >
              {fmt.label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {viewMode === 'slider' ? (
            <div
              className={`mx-auto ${
                postFormat === 'instagram-square' ? 'max-w-[460px]' : 'max-w-[330px]'
              }`}
            >
              <BeforeAfterSlider
                beforeSrc={beforeImage}
                afterSrc={afterImage}
                beforeAlt="Uploaded before photo"
                afterAlt="Uploaded after photo"
                aspectClassName={previewAspectClass}
                shapeClassName="rounded-[20px] border border-[#B2969B]"
                salonWatermark={{
                  salonName: resolvedSalon,
                  instagramHandle: resolvedHandle || undefined,
                  promoSticker: resolvedPromo || undefined,
                  city: resolvedCity,
                  service: serviceCategory,
                }}
              />
            </div>
          ) : (
            <div
              className={`mx-auto overflow-hidden rounded-[20px] border border-[#B2969B] bg-[#F6EFEA] ${
                postFormat === 'instagram-square' ? 'max-w-[560px]' : 'max-w-[360px]'
              }`}
            >
              <div className="relative grid grid-cols-2 gap-[3px] bg-[#C88F98]">
                <div
                  className={`relative overflow-hidden bg-[#E3D2C4] ${
                    postFormat === 'instagram-square' ? 'aspect-[1/1.6]' : 'aspect-[1/2.8]'
                  }`}
                >
                  <img
                    src={beforeImage}
                    alt="Before salon service"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-[#DEC6CE] bg-[#3D2C30]/78 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-white backdrop-blur-sm">
                    BEFORE
                  </span>
                </div>
                <div
                  className={`relative overflow-hidden bg-[#E3D2C4] ${
                    postFormat === 'instagram-square' ? 'aspect-[1/1.6]' : 'aspect-[1/2.8]'
                  }`}
                >
                  <img
                    src={afterImage}
                    alt="After salon service"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                  <span className="absolute right-3 top-3 rounded-full border border-[#DEC6CE] bg-[#C88F98]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-white backdrop-blur-sm">
                    AFTER
                  </span>
                </div>

                {resolvedPromo && (
                  <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 -rotate-2 rounded-full border-2 border-[#F6EFEA] bg-[#C88F98] px-4 py-1 text-[10px] font-bold tracking-[0.08em] uppercase text-white shadow-md whitespace-nowrap">
                    {resolvedPromo}
                  </div>
                )}
              </div>
              <div className="border-t border-[#B2969B] bg-[#DEC6CE]/65 px-5 py-3.5 text-center">
                <p className="font-script text-[28px] leading-none text-[#3D2C30]">
                  {resolvedSalon}
                </p>
                <p className="mt-1 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#634B50]">
                  {[resolvedHandle, serviceCategory, resolvedCity].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderVisionBreakdown = () => {
    if (!analysis) return null;
    return (
      <div className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#B2969B]/50 pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#C88F98]">
              AI Vision Breakdown
            </p>
            <h3 className="mt-1 font-script text-[28px] leading-none text-[#3D2C30]">
              Technique &amp; Tone Notes
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#634B50] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#C88F98]" />
            Est. {analysis.estimatedDuration}
          </span>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#7D6267]">
              Detected Technique
            </p>
            <p className="mt-1.5 text-[15px] leading-[1.6] text-[#3D2C30]">
              {analysis.technique}
            </p>
          </div>

          <div className="border-t border-[#B2969B]/40 pt-4">
            <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#7D6267]">
              Color Tones &amp; Finish
            </p>
            <p className="mt-2 text-[14px] font-medium leading-[1.7] text-[#3D2C30]">
              {analysis.colorTones.map((tone, idx) => (
                <React.Fragment key={`${tone}-${idx}`}>
                  <span>{tone}</span>
                  {idx < analysis.colorTones.length - 1 && (
                    <span className="mx-2 text-[#C88F98]" aria-hidden="true">
                      ·
                    </span>
                  )}
                </React.Fragment>
              ))}
            </p>
          </div>

          <div className="border-t border-[#B2969B]/40 pt-4">
            <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#7D6267]">
              Visible Improvements
            </p>
            <ul className="mt-2.5 space-y-2.5">
              {analysis.visibleImprovements.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-[14px] leading-[1.6] text-[#634B50]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C88F98]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#B2969B]/40 pt-4">
            <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#7D6267]">
              Stylist Aftercare Note
            </p>
            <p className="mt-1.5 text-[14px] italic leading-[1.6] text-[#634B50]">
              “{analysis.maintenanceTip}”
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderSocialKit = () => {
    if (!analysis) return null;
    return (
      <div className="space-y-5">
        {/* 1. Instagram Carousel Caption */}
        <div className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B2969B]/45 pb-3.5">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#C88F98]">
                Instagram Carousel Caption
              </p>
              <p className="text-[12px] text-[#7D6267]">
                Hook, transformation story &amp; booking CTA
              </p>
            </div>
            <CopyButton text={analysis.instagramCaption} label="Copy Caption" />
          </div>

          <p className="mt-4 font-script text-[24px] leading-snug text-[#3D2C30]">
            “{analysis.instagramHook}”
          </p>
          <p className="mt-3 whitespace-pre-line text-[14px] leading-[1.7] text-[#634B50]">
            {analysis.instagramCaption}
          </p>
        </div>

        {/* 2. 15-Second Instagram Reel Script & Trending Audio Hook */}
        <div className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B2969B]/45 pb-3.5">
            <div className="flex items-center gap-3">
              <div className="petal-frame-2 flex h-10 w-10 items-center justify-center border border-[#B2969B] bg-[#DEC6CE]/65 text-[#C88F98]">
                <Film className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#C88F98]">
                  15-Second Instagram Reel Script
                </p>
                <p className="text-[12px] text-[#7D6267]">
                  3-scene filming plan + trending audio cue
                </p>
              </div>
            </div>
            <CopyButton text={fullReelScriptText} label="Copy Reel Script" />
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-[#B2969B]/60 bg-[#DEC6CE]/40 px-4 py-3 text-[13px] text-[#3D2C30]">
            <Music2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C88F98]" />
            <div>
              <span className="font-semibold uppercase tracking-[0.06em] text-[11px] text-[#7D6267]">
                Trending Audio Hook:{' '}
              </span>
              <span>{analysis.trendingAudioHook}</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {analysis.reelScript.map((scene, i) => (
              <div
                key={i}
                className="rounded-[16px] border border-[#B2969B]/65 bg-[#E3D2C4]/35 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] font-bold tracking-[0.04em] uppercase text-[#3D2C30]">
                    {scene.scene}
                  </p>
                  <span className="rounded-full bg-[#C88F98] px-2.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                    {scene.timing}
                  </span>
                </div>
                <p className="mt-2.5 text-[13px] leading-[1.55] text-[#634B50]">
                  {scene.visual}
                </p>
                <p className="mt-3 border-t border-[#B2969B]/40 pt-2 text-[12px] font-semibold italic text-[#3D2C30]">
                  Overlay: “{scene.textOverlay}”
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Hashtags + WhatsApp + Google Review Reply */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B2969B]/45 pb-3.5">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#C88F98]">
                  15 Localized Hashtags
                </p>
                <p className="text-[12px] text-[#7D6267] tabular-nums">
                  {resolvedCity} · {analysis.hashtags.length} tags
                </p>
              </div>
              <CopyButton text={analysis.hashtags.join(' ')} label="Copy Tags" />
            </div>
            <p className="mt-4 text-[13px] leading-[1.85] text-[#3D2C30]">
              {analysis.hashtags.join('  ')}
            </p>
          </div>

          <div className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B2969B]/45 pb-3.5">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#C88F98]">
                  WhatsApp Status &amp; Broadcast
                </p>
                <p className="text-[12px] text-[#7D6267]">
                  Re-engage past clients to book
                </p>
              </div>
              <CopyButton text={analysis.whatsappPromo} label="Copy WhatsApp" />
            </div>
            <p className="mt-4 text-[14px] leading-[1.7] text-[#634B50]">
              {analysis.whatsappPromo}
            </p>
          </div>
        </div>

        {/* 4. Google Review Reply Template */}
        <div className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B2969B]/45 pb-3.5">
            <div className="flex items-center gap-3">
              <div className="petal-frame-3 flex h-10 w-10 items-center justify-center border border-[#B2969B] bg-[#DEC6CE]/65 text-[#C88F98]">
                <MessageSquareQuote className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#C88F98]">
                  Google Review Reply Template
                </p>
                <p className="text-[12px] text-[#7D6267]">
                  SEO-ready reply tailored for {resolvedCity}
                </p>
              </div>
            </div>
            <CopyButton text={analysis.googleReviewReply} label="Copy Reply" />
          </div>
          <p className="mt-4 text-[14px] italic leading-[1.7] text-[#3D2C30]">
            “{analysis.googleReviewReply}”
          </p>
        </div>
      </div>
    );
  };

  const isEmbedded = Boolean(embeddedMode);
  const WrapperTag = isEmbedded ? 'div' : 'section';

  return (
    <WrapperTag
      id={isEmbedded ? undefined : 'live-studio'}
      className={
        isEmbedded
          ? ''
          : 'border-b border-[#B2969B]/55 bg-[#F6EFEA] py-16 md:py-24'
      }
    >
      <div className={isEmbedded ? '' : 'mx-auto max-w-[1200px] px-6'}>
        {!isEmbedded && (
          <>
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#7D6267]">
                  Live Transformation Studio
                </p>
                <h2 className="mt-2 font-script text-[clamp(2.5rem,3.8vw,3.5rem)] leading-[1.08] text-[#3D2C30]">
                  Craft a client-ready transformation kit
                </h2>
              </div>
              <p className="max-w-[44ch] text-[14px] leading-[1.65] text-[#634B50]">
                Powered by Gemini Vision. Upload your chair photos or click any
                sample pair to test collages, Reel scripts, and offer stamps.
              </p>
            </div>

            {/* Major Studio Mode Switcher: Before & After Social Kit | Virtual Consultation Previewer */}
            <div
              role="tablist"
              aria-label="Studio workspace mode"
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                role="tab"
                aria-selected={workspaceMode === 'social-kit'}
                onClick={() => setWorkspaceMode('social-kit')}
                className={`rounded-full border px-6 py-3 text-[13px] font-semibold tracking-[0.06em] uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  workspaceMode === 'social-kit'
                    ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)]'
                    : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98]'
                }`}
              >
                Before &amp; After Social Kit
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={workspaceMode === 'consult'}
                onClick={() => setWorkspaceMode('consult')}
                className={`rounded-full border px-6 py-3 text-[13px] font-semibold tracking-[0.06em] uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  workspaceMode === 'consult'
                    ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)]'
                    : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98]'
                }`}
              >
                Virtual Consultation Previewer
              </button>
            </div>
          </>
        )}

        {/* Main Ballet Slipper Tabbed Workspace Card */}
        <div
          ref={outputRef}
          className={`vintage-scallop-card overflow-hidden rounded-[26px] bg-[#DEC6CE]/50 ${
            isEmbedded ? '' : 'mt-5'
          }`}
        >
          {workspaceMode === 'consult' ? (
            <div className="p-4 sm:p-8">
              <div className="mb-7 flex flex-col gap-2 border-b border-[#B2969B]/55 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                    In-Chair Consultation Mode · Zero Image-Gen Costs
                  </p>
                  <h3 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
                    Virtual Consultation Previewer
                  </h3>
                </div>
                <p className="max-w-[40ch] text-[13px] text-[#634B50]">
                  Preview hair glosses &amp; bridal lip tints live on mobile or iPad
                  with instant Canvas blending and Gemini undertone pairing.
                </p>
              </div>
              <VirtualConsultationPreviewer
                salonName={resolvedSalon}
                city={resolvedCity}
              />
            </div>
          ) : (
            <>
              {/* Active Pill Tab Bar */}
              <div className="flex items-center gap-2 overflow-x-auto border-b border-[#B2969B]/60 bg-[#F6EFEA] px-5 py-3.5 sm:px-7">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      disabled={tab.disabled}
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-full px-4 py-2 text-[12px] font-semibold tracking-[0.06em] uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                        isActive
                          ? 'bg-[#C88F98] text-white shadow-[0_6px_16px_rgba(200,143,152,0.35)]'
                          : 'text-[#634B50] hover:bg-[#DEC6CE]/55 hover:text-[#3D2C30]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 sm:p-8">
                {activeTab === 'create' && (
              <div className="space-y-8">
                {/* Salon Profile Bar */}
                <div>
                  <h3 className="font-script text-[28px] leading-none text-[#3D2C30]">
                    Salon Profile
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <label
                        htmlFor="salon-name"
                        className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
                      >
                        Salon Name
                      </label>
                      <input
                        id="salon-name"
                        type="text"
                        value={salonName}
                        onChange={(e) => setSalonName(e.target.value)}
                        placeholder="e.g. Maison Kaur Hair Studio"
                        className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="salon-city"
                        className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
                      >
                        City / Neighborhood
                      </label>
                      <input
                        id="salon-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Ludhiana, Punjab"
                        className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="brand-tone"
                        className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
                      >
                        Brand Tone
                      </label>
                      <select
                        id="brand-tone"
                        value={brandTone}
                        onChange={(e) => setBrandTone(e.target.value as BrandTone)}
                        className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98] cursor-pointer"
                      >
                        {BRAND_TONES.map((tone) => (
                          <option key={tone} value={tone}>
                            {tone}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Stylist Attribution & Branch Row */}
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="stylist-name"
                        className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
                      >
                        Stylist Attribution (Leaderboard)
                      </label>
                      <input
                        id="stylist-name"
                        list="salon-stylists-list"
                        type="text"
                        value={stylistName}
                        onChange={(e) => setStylistName(e.target.value)}
                        placeholder="Enter or pick stylist name"
                        className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
                      />
                      <datalist id="salon-stylists-list">
                        {(brandProfile?.stylists ?? ['Rhea Kaur', 'Simran Gill', 'Meera Kapoor']).map(
                          (st) => (
                            <option key={st} value={st} />
                          )
                        )}
                      </datalist>
                    </div>

                    <div>
                      <label
                        htmlFor="branch-name"
                        className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
                      >
                        Branch Location
                      </label>
                      <select
                        id="branch-name"
                        value={branchName}
                        onChange={(e) => setBranchName(e.target.value)}
                        className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98] cursor-pointer"
                      >
                        {(
                          brandProfile?.branches ?? [
                            'Sarabha Nagar Flagship',
                            'Model Town Studio',
                          ]
                        ).map((br) => (
                          <option key={br} value={br}>
                            {br}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Custom Watermark, Offer Stamp & Post Format */}
                <div className="grid grid-cols-1 gap-6 border-t border-[#B2969B]/55 pt-7 lg:grid-cols-12">
                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="font-script text-[26px] leading-none text-[#3D2C30]">
                      Custom Watermark &amp; Offer Stamp
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="ig-handle"
                          className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
                        >
                          Instagram Handle (@yoursalon)
                        </label>
                        <input
                          id="ig-handle"
                          type="text"
                          value={instagramHandle}
                          onChange={(e) => setInstagramHandle(e.target.value)}
                          placeholder="@yoursalon"
                          className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="promo-sticker"
                          className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
                        >
                          Promotional Sticker (Optional)
                        </label>
                        <input
                          id="promo-sticker"
                          type="text"
                          value={promoSticker}
                          onChange={(e) => setPromoSticker(e.target.value)}
                          placeholder="e.g. 20% Off First Color Visit"
                          className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7D6267]">
                        <Tag className="h-3 w-3 text-[#C88F98]" />
                        Presets:
                      </span>
                      {PROMO_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setPromoSticker(promoSticker === preset ? '' : preset)
                          }
                          className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            promoSticker === preset
                              ? 'border-[#C88F98] bg-[#C88F98] text-white'
                              : 'border-[#B2969B]/70 bg-[#F6EFEA] text-[#634B50] hover:border-[#C88F98]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Post Format & Aspect Ratio Selector */}
                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="font-script text-[26px] leading-none text-[#3D2C30]">
                      Post Format &amp; Ratio
                    </h3>
                    <div className="flex flex-col gap-2">
                      {POST_FORMATS.map((fmt) => {
                        const active = postFormat === fmt.id;
                        return (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() => setPostFormat(fmt.id)}
                            className={`flex items-center justify-between rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-all cursor-pointer ${
                              active
                                ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-[0_6px_16px_rgba(200,143,152,0.3)]'
                                : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98]'
                            }`}
                          >
                            <span>{fmt.label}</span>
                            <span
                              className={`text-[11px] tabular-nums ${
                                active ? 'text-white/90' : 'text-[#7D6267]'
                              }`}
                            >
                              {fmt.sizeHint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Service Category & Sample Loaders */}
                <div className="border-t border-[#B2969B]/55 pt-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-script text-[26px] leading-none text-[#3D2C30]">
                      Service Category
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="text-[#7D6267] font-medium">Load sample:</span>
                      {SAMPLE_SETS.map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          disabled={loadingSample !== null}
                          onClick={() => handleLoadSample(sample.id)}
                          className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-3 py-1 text-[11px] font-semibold text-[#3D2C30] hover:border-[#C88F98] hover:text-[#B37781] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          {loadingSample === sample.id ? 'Loading…' : sample.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {SERVICE_CATEGORIES.map((category) => {
                      const active = serviceCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => {
                            setServiceCategory(category);
                            setSavedFlag(false);
                          }}
                          className={`rounded-full border px-4 py-2 text-[12px] font-semibold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'border-[#3D2C30] bg-[#3D2C30] text-[#F6EFEA]'
                              : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50] hover:border-[#C88F98] hover:text-[#3D2C30]'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Before & After Photo Uploaders */}
                <div className="border-t border-[#B2969B]/55 pt-7">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <PhotoDropZone
                      label="Before Photo"
                      helper="JPG, PNG, or WebP · natural chair lighting"
                      preview={beforeImage}
                      onSelect={handleUploadBefore}
                      onClear={() => {
                        setBeforeImage(null);
                        setSavedFlag(false);
                      }}
                    />
                    <PhotoDropZone
                      label="After Photo"
                      helper="JPG, PNG, or WebP · matching angle works best"
                      preview={afterImage}
                      onSelect={handleUploadAfter}
                      onClear={() => {
                        setAfterImage(null);
                        setSavedFlag(false);
                      }}
                    />
                  </div>
                </div>

                {/* Error Alert */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-[16px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Generate CTA */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#B2969B]/55 pt-6">
                  <p className="text-[13px] text-[#634B50]">
                    Generates branded collage, caption, 15 hashtags, 15-second
                    Reel script, WhatsApp promo &amp; Google Review reply.
                  </p>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-8 py-3.5 text-[13px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_28px_rgba(200,143,152,0.42)] transition-all duration-150 hover:bg-[#B37781] whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D2C30] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DEC6CE]"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating Kit…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 stroke-[1.8]" />
                        Generate Transformation Kit
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* ALL OUTPUT DASHBOARD */}
            {activeTab === 'dashboard' && analysis && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B2969B]/55 pb-5">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                      Ready · {resolvedSalon} · {resolvedCity}
                    </p>
                    <h3 className="mt-1 font-script text-[34px] leading-none text-[#3D2C30]">
                      {analysis.lookbookTitle}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('create')}
                      className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-5 py-2.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#3D2C30] hover:border-[#C88F98] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Edit Photos
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveLookbook}
                      disabled={savedFlag || isSaving}
                      className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[12px] font-semibold tracking-[0.06em] uppercase shadow-[0_8px_20px_rgba(200,143,152,0.35)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed ${
                        savedFlag
                          ? 'bg-[#3D2C30] text-[#F6EFEA]'
                          : 'bg-[#C88F98] text-white hover:bg-[#B37781]'
                      }`}
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Uploading &amp; Saving…
                        </>
                      ) : savedFlag ? (
                        <>
                          <Check className="h-4 w-4" />
                          Saved to Lookbook
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-4 w-4" />
                          Save to Public Lookbook
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {saveError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-[16px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{saveError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-6">{renderComparisonCard()}</div>
                  <div className="lg:col-span-6">{renderVisionBreakdown()}</div>
                </div>

                <div>
                  <h4 className="mb-4 font-script text-[30px] leading-none text-[#3D2C30]">
                    Ready-to-Post Social &amp; Reel Kit
                  </h4>
                  {renderSocialKit()}
                </div>
              </div>
            )}

            {activeTab === 'slider' && analysis && (
              <div className="space-y-6">
                {renderComparisonCard()}
                {saveError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-[16px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{saveError}</span>
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveLookbook}
                    disabled={savedFlag || isSaving}
                    className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed ${
                      savedFlag
                        ? 'bg-[#3D2C30] text-[#F6EFEA]'
                        : 'bg-[#C88F98] text-white hover:bg-[#B37781]'
                    }`}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading &amp; Saving…
                      </>
                    ) : savedFlag ? (
                      <>
                        <Check className="h-4 w-4" />
                        Saved to Lookbook
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4" />
                        Save to Public Lookbook
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'vision' && analysis && renderVisionBreakdown()}
            {activeTab === 'social' && analysis && renderSocialKit()}
              </div>
            </>
          )}
        </div>
      </div>
    </WrapperTag>
  );
};

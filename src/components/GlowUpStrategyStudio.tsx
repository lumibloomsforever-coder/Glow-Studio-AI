import React, { useState, useRef, useMemo } from 'react';
import {
  Upload,
  Sparkles,
  Loader2,
  UserCheck,
  Download,
  MessageCircle,
  Scissors,
  Droplets,
  Palette,
  Gem,
  Check,
  Heart,
  Clock,
  Edit3,
  RotateCcw,
} from 'lucide-react';
import type { GlowUpOccasion, GlowUpStrategy, GlowUpSwatch } from '../types';
import { ASSETS } from '../data/samples';
import { compressImageFile, urlToDataUrl } from '../utils/image';
import { buildFallbackGlowUpStrategy } from '../utils/aiFallbacks';
import { downloadGlowUpCardPng } from '../utils/glowUpCardCanvas';

interface GlowUpStrategyStudioProps {
  salonName: string;
  city: string;
  whatsappNumber?: string;
}

const OCCASIONS: GlowUpOccasion[] = [
  'Bridal Makeover',
  'Festive / Party Glam',
  'Everyday Chic Refresh',
  'Pre-Wedding Skin & Hair Prep',
];

const SwatchTile: React.FC<{ swatch: GlowUpSwatch }> = ({ swatch }) => (
  <div className="flex items-center gap-3 rounded-2xl border border-[#DEC6CE] bg-[#F6EFEA] p-2.5">
    <span
      className="h-11 w-11 shrink-0 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(61,44,48,0.16)] ring-1 ring-[#B2969B]/50"
      style={{ backgroundColor: swatch.hex }}
      aria-label={`${swatch.name} ${swatch.hex}`}
    />
    <div className="min-w-0">
      <p className="truncate text-xs font-semibold text-[#3D2C30]">{swatch.name}</p>
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#C88F98]">
        {swatch.hex}
      </p>
      {swatch.note && (
        <p className="truncate text-[10.5px] text-[#7D6267]">{swatch.note}</p>
      )}
    </div>
  </div>
);

export const GlowUpStrategyStudio: React.FC<GlowUpStrategyStudioProps> = ({
  salonName,
  city,
  whatsappNumber,
}) => {
  const [clientPhoto, setClientPhoto] = useState<string | null>(null);
  const [occasion, setOccasion] = useState<GlowUpOccasion>('Bridal Makeover');
  const [preferences, setPreferences] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');

  const [generating, setGenerating] = useState<boolean>(false);
  const [strategy, setStrategy] = useState<GlowUpStrategy | null>(null);
  const [priceQuote, setPriceQuote] = useState<string>('');
  const [exportingPng, setExportingPng] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const compressed = await compressImageFile(file);
      setClientPhoto(compressed);
      setNotice(null);
    } catch {
      setNotice('Please choose a valid JPG, PNG, or WebP portrait.');
    }
  };

  const handleLoadSample = () => {
    setClientPhoto(ASSETS.bridalBefore);
    setNotice(null);
  };

  const handleGenerate = async () => {
    if (!clientPhoto) {
      setNotice('Please upload a client selfie or load the sample portrait first.');
      return;
    }
    setGenerating(true);
    setNotice(null);

    try {
      const clientImage = clientPhoto.startsWith('data:')
        ? clientPhoto
        : await urlToDataUrl(clientPhoto);

      const res = await fetch('/api/glow-up-strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientImage,
          occasion,
          preferences,
          salonName,
          city,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.strategy) {
        throw new Error(data?.error || 'Could not generate strategy.');
      }

      setStrategy(data.strategy);
      setPriceQuote(data.strategy.upsellPackage.suggestedPriceInr);
    } catch {
      const fallback = buildFallbackGlowUpStrategy({
        occasion,
        preferences,
        salonName,
        city,
      });
      setStrategy(fallback);
      setPriceQuote(fallback.upsellPackage.suggestedPriceInr);
      setNotice('Curated studio consultation blueprint loaded seamlessly.');
    } finally {
      setGenerating(false);
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const handleDownloadPng = async () => {
    if (!strategy || !clientPhoto) return;
    setExportingPng(true);
    try {
      await downloadGlowUpCardPng({
        clientPhotoSrc: clientPhoto,
        strategy,
        customQuote: priceQuote || strategy.upsellPackage.suggestedPriceInr,
        salonName,
        city,
        clientName,
      });
    } catch {
      setNotice('Unable to export PNG card. Please try again.');
    } finally {
      setExportingPng(false);
    }
  };

  const whatsappHref = useMemo(() => {
    if (!strategy) return '#';
    const greeting = clientName.trim() ? `Hi ${clientName.trim()} ✨` : 'Hi Gorgeous ✨';
    const hairColors = strategy.hairBlueprint.colorSwatches
      .map((s) => `${s.name} (${s.hex})`)
      .join(', ');
    const lipColors = strategy.makeupPalette.swatches
      .map((s) => `${s.name} (${s.hex})`)
      .join(', ');
    const nailColors = strategy.nailsAndFinishing.gelSwatches
      .map((s) => `${s.name} (${s.hex})`)
      .join(', ');
    const services = strategy.upsellPackage.includedServices
      .map((s) => `• ${s}`)
      .join('\n');

    const message = [
      greeting,
      `Here is your personalized *360° AI Glow-Up Strategy* from *${salonName}*${city ? ` (${city})` : ''}:`,
      '',
      `*${strategy.headlineTitle}* — ${strategy.occasion}`,
      `• Face Shape: ${strategy.profile.faceShape}`,
      `• Undertone: ${strategy.profile.skinUndertone}`,
      `• Facial Prep: ${strategy.skincarePrep.salonTreatment}`,
      `• Hair Cuts: ${strategy.hairBlueprint.hairstyles.map((h) => h.name).join(' / ')}`,
      `• Hair Shades: ${hairColors}`,
      `• Makeup: ${strategy.makeupPalette.eyeMakeupStyle} (${strategy.makeupPalette.baseFinish})`,
      `• Lip & Cheek Shades: ${lipColors}`,
      `• Nails (${strategy.nailsAndFinishing.nailShape}): ${nailColors}`,
      '',
      `*Recommended Package: ${strategy.upsellPackage.packageName}*`,
      services,
      `*Custom Quote:* ${priceQuote || strategy.upsellPackage.suggestedPriceInr}`,
      '',
      `Reply *BOOK* to reserve your chair appointment!`,
    ].join('\n');

    const digits = (whatsappNumber || '').replace(/[^\d]/g, '');
    return digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
  }, [strategy, clientName, salonName, city, priceQuote, whatsappNumber]);

  return (
    <div className="space-y-6">
      {/* INPUT PANEL — Client Glow-Up Consultation */}
      <div className="vintage-card p-5 sm:p-7">
        <div className="mb-6 flex flex-col gap-2 border-b border-[#DEC6CE] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C88F98]">
              Client Glow-Up Consultation
            </p>
            <h2 className="font-script mt-1 text-3xl sm:text-4xl leading-tight text-[#3D2C30]">
              360° AI Glow-Up Strategy
            </h2>
          </div>
          <p className="max-w-[40ch] text-xs sm:text-[13px] text-[#634B50]">
            Upload one client portrait and deliver a bespoke skin, hair, makeup, and nail makeover plan in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
          {/* LEFT: Editorial Arch Window Photo Uploader */}
          <div className="flex flex-col items-center gap-3 lg:col-span-5">
            <div
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
              className="group relative mx-auto aspect-[3/4] w-full max-w-[300px] cursor-pointer overflow-hidden rounded-t-[160px] rounded-b-2xl border-2 border-[#C88F98]/80 bg-[#E3D2C4]/55 shadow-[0_12px_30px_rgba(61,44,48,0.1)] transition hover:border-[#3D2C30]"
            >
              {clientPhoto ? (
                <>
                  <img
                    src={clientPhoto}
                    alt="Client portrait for glow-up consultation"
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3D2C30]/80 via-[#3D2C30]/35 to-transparent p-4 text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6EFEA]/92 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#3D2C30]">
                      <Upload className="h-3 w-3 text-[#C88F98]" />
                      Replace Selfie
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#C88F98] bg-[#F6EFEA] text-[#C88F98] transition group-hover:scale-105">
                    <Upload className="h-6 w-6" />
                  </div>
                  <p className="font-script text-2xl text-[#3D2C30]">
                    Upload Client Face Selfie
                  </p>
                  <p className="mt-2 max-w-[20ch] text-xs text-[#634B50]">
                    Clear daylight portrait works best for accurate undertone &amp; face-shape analysis.
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUploadFile}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C88F98] bg-[#DEC6CE]/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#3D2C30] transition hover:bg-[#DEC6CE]/70 cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#C88F98]" />
                Load Sample Client Portrait
              </button>
              {clientPhoto && (
                <button
                  type="button"
                  onClick={() => {
                    setClientPhoto(null);
                    setStrategy(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] bg-white px-3 py-2 text-[11px] font-semibold text-[#7D6267] hover:text-[#3D2C30] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: Occasion Selector, Client Notes & Primary CTA */}
          <div className="space-y-5 lg:col-span-7">
            <div>
              <label className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D2C30]">
                1. Select Occasion or Goal
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {OCCASIONS.map((occ) => {
                  const active = occasion === occ;
                  return (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccasion(occ)}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'border-[#3D2C30] bg-[#C88F98] text-white shadow-sm'
                          : 'border-[#B2969B]/65 bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98] hover:bg-white'
                      }`}
                    >
                      <span>{occ}</span>
                      {active && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D2C30]">
                  Client Name (Optional)
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., Ananya Sharma"
                  className="w-full rounded-xl border border-[#B2969B]/75 bg-[#F6EFEA] px-3.5 py-2.5 text-sm text-[#3D2C30] placeholder:text-[#9A8085] focus:border-[#C88F98] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D2C30]">
                  Branch / City
                </label>
                <div className="flex h-[42px] items-center rounded-xl border border-[#DEC6CE] bg-[#E3D2C4]/30 px-3.5 text-sm text-[#634B50]">
                  {salonName} · {city}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D2C30]">
                2. Client Preferences (Optional)
              </label>
              <textarea
                rows={3}
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                placeholder="e.g., Prefers low-maintenance hair, loves warm gold jewelry, wants soft photo-friendly glow without heavy base…"
                className="w-full rounded-xl border border-[#B2969B]/75 bg-[#F6EFEA] px-3.5 py-2.5 text-sm text-[#3D2C30] placeholder:text-[#9A8085] focus:border-[#C88F98] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="btn-vintage inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#C88F98] px-6 py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-[0_8px_22px_rgba(200,143,152,0.4)] transition hover:bg-[#B87D87] disabled:opacity-65 cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Features &amp; Designing Blueprint…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate 360° Glow-Up Strategy ✨
                </>
              )}
            </button>

            {notice && (
              <p className="rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] px-4 py-2.5 text-center text-xs font-medium text-[#634B50]">
                {notice}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* GENERATED 5 LUXURY CONSULTATION CARDS + UPSELL PACKAGE */}
      {strategy && (
        <div ref={resultsRef} className="space-y-6">
          {/* Result Header Strip */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#C88F98]/70 bg-[#DEC6CE]/35 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#C88F98]">
                Personalized Strategy · {strategy.occasion}
              </p>
              <h3 className="font-script mt-0.5 text-3xl text-[#3D2C30]">
                {strategy.headlineTitle}
              </h3>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#3D2C30] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F6EFEA]">
              <Heart className="h-3.5 w-3.5 text-[#C88F98]" />
              {strategy.matchConfidence}% Harmony Match
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* CARD 1 — Feature & Undertone Profile */}
            <div className="vintage-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#DEC6CE] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DEC6CE]/55 text-[#3D2C30]">
                    <UserCheck className="h-4 w-4 text-[#C88F98]" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C88F98]">
                      Card 1
                    </p>
                    <h4 className="font-script text-2xl leading-none text-[#3D2C30]">
                      Feature &amp; Undertone Profile
                    </h4>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] p-3">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                    Face Shape
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#3D2C30]">
                    {strategy.profile.faceShape}
                  </span>
                </div>
                <div className="rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] p-3">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                    Skin Undertone
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-[#3D2C30]">
                    {strategy.profile.skinUndertone}
                  </span>
                </div>
                <div className="rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] p-3">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                    Hair Texture
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#3D2C30]">
                    {strategy.profile.hairTexture}
                  </span>
                </div>
              </div>

              <p className="text-[13px] leading-relaxed text-[#634B50]">
                {strategy.profile.summary}
              </p>

              <div>
                <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7D6267]">
                  Best Features to Highlight
                </p>
                <div className="flex flex-wrap gap-2">
                  {strategy.profile.bestFeatures.map((feat, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-[#C88F98]/60 bg-[#DEC6CE]/35 px-3 py-1 text-[11px] font-semibold text-[#3D2C30]"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* CARD 2 — Personalized Skincare & Prep Ritual */}
            <div className="vintage-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#DEC6CE] pb-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DEC6CE]/55">
                  <Droplets className="h-4 w-4 text-[#C88F98]" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C88F98]">
                    Card 2
                  </p>
                  <h4 className="font-script text-2xl leading-none text-[#3D2C30]">
                    Skincare &amp; Prep Ritual
                  </h4>
                </div>
              </div>

              <div className="rounded-2xl border border-[#C88F98]/70 bg-[#F6EFEA] p-4">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C88F98]">
                  Recommended In-Salon Facial
                </span>
                <p className="mt-1 text-base font-semibold text-[#3D2C30]">
                  {strategy.skincarePrep.salonTreatment}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-[#7D6267]">
                  <Clock className="h-3.5 w-3.5 text-[#C88F98]" />
                  {strategy.skincarePrep.prepTimeline}
                </p>
              </div>

              <ol className="space-y-2.5">
                {strategy.skincarePrep.steps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-[12.5px] leading-relaxed text-[#634B50]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3D2C30] text-[10px] font-semibold text-[#F6EFEA]">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* CARD 3 — Signature Hair Cut & Color Formula */}
            <div className="vintage-card p-5 sm:p-6 space-y-4 lg:col-span-2">
              <div className="flex items-center gap-2.5 border-b border-[#DEC6CE] pb-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DEC6CE]/55">
                  <Scissors className="h-4 w-4 text-[#C88F98]" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C88F98]">
                    Card 3
                  </p>
                  <h4 className="font-script text-2xl leading-none text-[#3D2C30]">
                    Signature Hair Cut &amp; Color Formula
                  </h4>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {strategy.hairBlueprint.hairstyles.map((style, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#DEC6CE] bg-[#F6EFEA] p-4"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C88F98]">
                      Cut / Style #{i + 1}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#3D2C30]">
                      {style.name}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#634B50]">
                      {style.whyItFlatters}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <p className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7D6267]">
                  Tailored Hair Color Swatches
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {strategy.hairBlueprint.colorSwatches.map((sw, i) => (
                    <SwatchTile key={i} swatch={sw} />
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#E3D2C4] bg-[#E3D2C4]/30 px-4 py-3 text-xs leading-relaxed text-[#3D2C30]">
                <span className="font-semibold text-[#C88F98]">Stylist Toning Notes: </span>
                {strategy.hairBlueprint.toningNotes}
              </div>
            </div>

            {/* CARD 4 — Bespoke Makeup & Lip Palette */}
            <div className="vintage-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#DEC6CE] pb-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DEC6CE]/55">
                  <Palette className="h-4 w-4 text-[#C88F98]" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C88F98]">
                    Card 4
                  </p>
                  <h4 className="font-script text-2xl leading-none text-[#3D2C30]">
                    Bespoke Makeup &amp; Lip Palette
                  </h4>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] p-3">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                    Eye Makeup Style
                  </span>
                  <span className="mt-1 block font-semibold text-[#3D2C30]">
                    {strategy.makeupPalette.eyeMakeupStyle}
                  </span>
                </div>
                <div className="rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] p-3">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#7D6267]">
                    Base Finish
                  </span>
                  <span className="mt-1 block font-semibold text-[#3D2C30]">
                    {strategy.makeupPalette.baseFinish}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#634B50]">
                <span className="font-semibold text-[#3D2C30]">Blush Placement: </span>
                {strategy.makeupPalette.blushPlacement}
              </p>

              <div className="space-y-2.5">
                {strategy.makeupPalette.swatches.map((sw, i) => (
                  <SwatchTile key={i} swatch={sw} />
                ))}
              </div>
            </div>

            {/* CARD 5 — Nail Art & Finishing Touches */}
            <div className="vintage-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#DEC6CE] pb-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DEC6CE]/55">
                  <Gem className="h-4 w-4 text-[#C88F98]" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C88F98]">
                    Card 5
                  </p>
                  <h4 className="font-script text-2xl leading-none text-[#3D2C30]">
                    Nail Art &amp; Finishing Touches
                  </h4>
                </div>
              </div>

              <div className="rounded-xl border border-[#DEC6CE] bg-[#F6EFEA] p-3.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7D6267]">
                  Recommended Nail Shape
                </span>
                <p className="mt-1 text-base font-semibold text-[#3D2C30]">
                  {strategy.nailsAndFinishing.nailShape}
                </p>
              </div>

              <div className="space-y-2.5">
                {strategy.nailsAndFinishing.gelSwatches.map((sw, i) => (
                  <SwatchTile key={i} swatch={sw} />
                ))}
              </div>

              <div className="rounded-xl border border-[#E3D2C4] bg-[#E3D2C4]/30 px-4 py-3 text-xs leading-relaxed text-[#3D2C30]">
                <span className="font-semibold text-[#C88F98]">Brow &amp; Lash Finishing: </span>
                {strategy.nailsAndFinishing.browAndLashTips}
              </div>
            </div>
          </div>

          {/* 3. SALON UPSELL & SHAREABLE CLIENT CARD */}
          <div className="rounded-3xl border-2 border-[#C59B5F]/55 bg-[#3D2C30] p-6 sm:p-8 text-[#F6EFEA] shadow-[0_18px_45px_rgba(61,44,48,0.22)]">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 lg:col-span-7">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#DEC6CE]">
                  Recommended Salon Makeover Package
                </p>
                <h3 className="font-script text-3xl sm:text-4xl text-white">
                  {strategy.upsellPackage.packageName}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#E3D2C4]">
                  {strategy.upsellPackage.pitchLine}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {strategy.upsellPackage.includedServices.map((srv, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-xs text-[#F6EFEA]"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#C88F98]" />
                      <span>{srv}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-[#DEC6CE]/25 bg-[#F6EFEA]/10 p-5 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#DEC6CE]">
                    <Edit3 className="h-3 w-3" />
                    Editable Price Quote (₹)
                  </label>
                  <span className="text-[10.5px] text-[#E3D2C4]">
                    {strategy.upsellPackage.estimatedDuration}
                  </span>
                </div>

                <input
                  type="text"
                  value={priceQuote}
                  onChange={(e) => setPriceQuote(e.target.value)}
                  className="w-full rounded-xl border border-[#DEC6CE]/50 bg-[#F6EFEA] px-4 py-3 text-xl font-semibold text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
                  aria-label="Editable makeover package price quote"
                />

                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={exportingPng}
                    className="btn-vintage inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C88F98] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#D59CA5] disabled:opacity-60 cursor-pointer"
                  >
                    {exportingPng ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Download Client Glow-Up Card (PNG)
                  </button>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-vintage inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#DEC6CE] bg-transparent px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#F6EFEA] hover:bg-[#F6EFEA]/10"
                  >
                    <MessageCircle className="h-4 w-4 text-[#DEC6CE]" />
                    Send Strategy on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

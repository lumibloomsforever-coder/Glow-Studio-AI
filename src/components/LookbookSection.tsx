import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Download,
  Trash2,
  Clock,
  Film,
  Music2,
  MessageSquareQuote,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type {
  LookbookEntry,
  LookbookFilter,
  CardShape,
  PostFormat,
} from '../types';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { downloadBrandedComparisonPng } from '../utils/image';

const FILTER_OPTIONS: LookbookFilter[] = [
  'All',
  'Hair Color',
  'Bridal Glam',
  'Keratin & Hair',
  'Nails & Skin',
];

const DOWNLOAD_FORMATS: Array<{ id: PostFormat; label: string }> = [
  { id: 'instagram-square', label: '1:1 Square' },
  { id: 'instagram-story', label: '9:16 Story' },
  { id: 'whatsapp-status', label: 'WhatsApp' },
];

function getShapeClasses(shape: CardShape): {
  wrapper: string;
  slider: string;
} {
  if (shape === 'capsule') {
    return {
      wrapper: 'vintage-double-frame rounded-[9999px] bg-[#DEC6CE]/45 p-3',
      slider: 'shape-capsule border border-[#B2969B]/60',
    };
  }
  if (shape === 'scallop') {
    return {
      wrapper: 'vintage-scallop-card rounded-[22px] bg-[#DEC6CE]/40 p-3.5',
      slider: 'rounded-[14px] border border-[#B2969B]/70',
    };
  }
  return {
    wrapper: 'vintage-scallop-card rounded-t-[9999px] rounded-b-[18px] bg-[#DEC6CE]/45 p-3',
    slider: 'shape-arch border border-[#B2969B]/60',
  };
}

interface LookbookSectionProps {
  entries: LookbookEntry[];
  isLoading?: boolean;
  onDeleteEntry: (id: string) => Promise<void> | void;
}

export const LookbookSection: React.FC<LookbookSectionProps> = ({
  entries,
  isLoading = false,
  onDeleteEntry,
}) => {
  const [activeFilter, setActiveFilter] = useState<LookbookFilter>('All');
  const [selected, setSelected] = useState<LookbookEntry | null>(null);
  const [downloadFormat, setDownloadFormat] = useState<PostFormat>('instagram-square');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered =
    activeFilter === 'All'
      ? entries
      : entries.filter((item) => item.filterGroup === activeFilter);

  const handleCopy = async (text: string, key: string) => {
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
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <section
      id="client-lookbook"
      className="bg-[#E3D2C4]/45 py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#7D6267]">
              LumiGlow AI · Client Lookbook
            </p>
            <h2 className="mt-2 font-script text-[clamp(2.5rem,3.8vw,3.5rem)] leading-[1.08] text-[#3D2C30]">
              Public Salon Portfolio Grid
            </h2>
          </div>

          {/* Working Category Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter lookbook by category"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_OPTIONS.map((filter) => {
              const active = activeFilter === filter;
              const label =
                filter === 'All' ? `All (${entries.length})` : filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full border px-4 py-2 text-[12px] font-semibold tracking-[0.05em] uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-[0_6px_16px_rgba(200,143,152,0.35)]'
                      : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50] hover:border-[#C88F98] hover:text-[#3D2C30]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading && (
          <div className="mt-8 flex items-center gap-2 text-[13px] font-medium text-[#7D6267]">
            <Loader2 className="h-4 w-4 animate-spin text-[#C88F98]" />
            <span>Loading saved salon transformations…</span>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="mt-12 rounded-[22px] border border-dashed border-[#B2969B] bg-[#F6EFEA] px-6 py-16 text-center">
            <p className="font-script text-[30px] text-[#3D2C30]">
              No {activeFilter.toLowerCase()} transformations yet
            </p>
            <p className="mt-2 text-[14px] text-[#7D6267]">
              Generate a transformation kit above and save it to feature your work here.
            </p>
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((item) => {
              const shapeStyles = getShapeClasses(item.shape);
              return (
                <article
                  key={item.id}
                  className="flex flex-col"
                >
                  {/* Alternating Arch / Pill Capsule / Vintage Scalloped Postcard Frame with live Before/After slider */}
                  <div className={shapeStyles.wrapper}>
                    <BeforeAfterSlider
                      beforeSrc={item.beforeImage}
                      afterSrc={item.afterImage}
                      beforeAlt={`Before ${item.title}`}
                      afterAlt={`After ${item.title}`}
                      aspectClassName="aspect-[3/4]"
                      shapeClassName={shapeStyles.slider}
                      showDragHintBadge
                      initialPosition={48}
                    />
                  </div>

                  {/* Clean Vintage Caption Underneath */}
                  <div className="mt-5 flex flex-1 flex-col justify-between px-1 text-center">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#7D6267]">
                        <span>{item.filterGroup}</span>
                        <span className="mx-1.5 text-[#C88F98]" aria-hidden="true">·</span>
                        <span>{item.city.split(',')[0]}</span>
                      </p>
                      <h3 className="mt-1.5 font-script text-[26px] leading-[1.12] text-[#3D2C30]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[12px] font-medium text-[#634B50]">
                        {item.salonName}
                        {item.instagramHandle ? ` · ${item.instagramHandle}` : ''}
                      </p>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setDownloadFormat('instagram-square');
                          setSelected(item);
                        }}
                        className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-5 py-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#3D2C30] transition-colors hover:border-[#C88F98] hover:bg-[#C88F98] hover:text-white cursor-pointer"
                      >
                        View Full Kit
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lookbook Inspection Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2C30]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lookbook-modal-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="vintage-scallop-card relative max-h-[90vh] w-full max-w-[1000px] overflow-y-auto rounded-[26px] bg-[#F6EFEA]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#B2969B]/60 bg-[#F6EFEA] px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                  {selected.serviceCategory} · {selected.city}
                </p>
                <h3
                  id="lookbook-modal-title"
                  className="font-script text-[32px] leading-none text-[#3D2C30]"
                >
                  {selected.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {selected.isUserSaved && (
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={async () => {
                      setDeleteError(null);
                      setIsDeleting(true);
                      try {
                        await onDeleteEntry(selected.id);
                        setSelected(null);
                      } catch (err) {
                        setDeleteError(
                          err instanceof Error
                            ? err.message
                            : 'Could not remove this lookbook item.'
                        );
                      } finally {
                        setIsDeleting(false);
                      }
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#B2969B] px-3.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E3545] hover:bg-[#FAF0F2] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Remove
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close lookbook preview"
                  onClick={() => {
                    setDeleteError(null);
                    setSelected(null);
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#B2969B] text-[#3D2C30] hover:bg-[#DEC6CE]/60 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {deleteError && (
              <div
                role="alert"
                className="mx-6 mt-4 flex items-start gap-2 rounded-[14px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-2.5 text-[12px] text-[#6E2330]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12">
              {/* Left visual slider & download */}
              <div className="lg:col-span-5">
                <div className="vintage-double-frame rounded-t-[9999px] rounded-b-[18px] bg-[#DEC6CE]/45 p-3">
                  <BeforeAfterSlider
                    beforeSrc={selected.beforeImage}
                    afterSrc={selected.afterImage}
                    aspectClassName="aspect-[3/4]"
                    shapeClassName="shape-arch"
                    salonWatermark={{
                      salonName: selected.salonName,
                      instagramHandle: selected.instagramHandle,
                      promoSticker: selected.promoSticker,
                      service: selected.serviceCategory,
                      city: selected.city,
                    }}
                  />
                </div>

                {/* Format Switcher + Export */}
                <div className="mt-5 flex items-center justify-center gap-1.5">
                  {DOWNLOAD_FORMATS.map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setDownloadFormat(fmt.id)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        downloadFormat === fmt.id
                          ? 'border-[#C88F98] bg-[#C88F98] text-white'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#634B50]'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    downloadBrandedComparisonPng({
                      beforeSrc: selected.beforeImage,
                      afterSrc: selected.afterImage,
                      salonName: selected.salonName,
                      instagramHandle: selected.instagramHandle,
                      promoSticker: selected.promoSticker,
                      city: selected.city,
                      serviceCategory: selected.serviceCategory,
                      title: selected.title,
                      format: downloadFormat,
                    })
                  }
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C88F98] px-5 py-3 text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] hover:bg-[#B37781] transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Download Branded Collage (PNG)
                </button>
              </div>

              {/* Right full marketing kit */}
              <div className="lg:col-span-7 space-y-5">
                <div className="border-b border-[#B2969B]/50 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#C88F98]">
                      Transformation Details
                    </span>
                    {selected.analysis.estimatedDuration && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#634B50] tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#C88F98]" />
                        {selected.analysis.estimatedDuration}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#3D2C30]">
                    {selected.analysis.technique}
                  </p>
                  {selected.analysis.colorTones?.length > 0 && (
                    <p className="mt-1.5 text-[13px] font-medium text-[#7D6267]">
                      {selected.analysis.colorTones.join(' · ')}
                    </p>
                  )}
                </div>

                {/* Instagram Caption */}
                <div className="border-b border-[#B2969B]/50 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                      Instagram Caption
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(selected.analysis.instagramCaption, 'caption')
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
                    >
                      {copiedKey === 'caption' ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-[13px] leading-[1.65] text-[#634B50]">
                    {selected.analysis.instagramCaption}
                  </p>
                </div>

                {/* 15s Reel Script & Audio */}
                {selected.analysis.reelScript?.length > 0 && (
                  <div className="border-b border-[#B2969B]/50 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                        <Film className="h-3.5 w-3.5 text-[#C88F98]" />
                        15s Reel Script
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            [
                              `Audio: ${selected.analysis.trendingAudioHook}`,
                              ...selected.analysis.reelScript.map(
                                (s) =>
                                  `${s.scene} (${s.timing}): ${s.visual} — Text: "${s.textOverlay}"`
                              ),
                            ].join('\n\n'),
                            'reel'
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
                      >
                        {copiedKey === 'reel' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Script
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 flex items-start gap-1.5 text-[12px] italic text-[#7D6267]">
                      <Music2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C88F98]" />
                      {selected.analysis.trendingAudioHook}
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {selected.analysis.reelScript.map((scene, idx) => (
                        <div
                          key={idx}
                          className="rounded-[12px] border border-[#B2969B]/55 bg-[#DEC6CE]/30 px-3.5 py-2.5 text-[12px]"
                        >
                          <p className="font-bold text-[#3D2C30]">
                            {scene.scene}{' '}
                            <span className="font-medium text-[#7D6267]">
                              ({scene.timing})
                            </span>
                          </p>
                          <p className="mt-0.5 text-[#634B50]">{scene.visual}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hashtags + WhatsApp + Google Review */}
                {selected.analysis.hashtags?.length > 0 && (
                  <div className="border-b border-[#B2969B]/50 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                        15 Localized Hashtags
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(selected.analysis.hashtags.join(' '), 'tags')
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
                      >
                        {copiedKey === 'tags' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy All
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 text-[12px] leading-[1.8] text-[#3D2C30]">
                      {selected.analysis.hashtags.join('  ')}
                    </p>
                  </div>
                )}

                {selected.analysis.googleReviewReply && (
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30]">
                        <MessageSquareQuote className="h-3.5 w-3.5 text-[#C88F98]" />
                        Google Review Reply
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(selected.analysis.googleReviewReply, 'review')
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
                      >
                        {copiedKey === 'review' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 text-[13px] italic leading-[1.6] text-[#634B50]">
                      “{selected.analysis.googleReviewReply}”
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

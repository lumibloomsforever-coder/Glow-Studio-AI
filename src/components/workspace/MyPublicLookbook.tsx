import React, { useState } from 'react';
import {
  Copy,
  Check,
  MessageCircle,
  Trash2,
  Loader2,
  Camera,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import type { LookbookEntry, SalonBrandProfile } from '../../types';
import { BeforeAfterSlider } from '../BeforeAfterSlider';

interface MyPublicLookbookProps {
  brandProfile: SalonBrandProfile;
  savedEntries: LookbookEntry[];
  isLoading: boolean;
  onDeleteEntry: (id: string) => Promise<void>;
  onGoToStudio: () => void;
  onOpenPublicLookbook: () => void;
}

function buildSafeWhatsAppUrl(
  rawPhone: string,
  salonName: string,
  city: string
): string {
  const digits = rawPhone.replace(/\D/g, '');
  const message = encodeURIComponent(
    `Hi ${salonName}! I saw your Public Lookbook (${city}) and would love to book a consultation.`
  );
  if (digits.length >= 8) {
    return `https://wa.me/${digits}?text=${message}`;
  }
  return `https://wa.me/?text=${message}`;
}

export const MyPublicLookbook: React.FC<MyPublicLookbookProps> = ({
  brandProfile,
  savedEntries,
  isLoading,
  onDeleteEntry,
  onGoToStudio,
  onOpenPublicLookbook,
}) => {
  const [copiedBio, setCopiedBio] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const bioUrl = `${window.location.origin}/#client-lookbook`;
  const whatsappUrl = buildSafeWhatsAppUrl(
    brandProfile.whatsappNumber,
    brandProfile.salonName || 'Atelier Salon',
    brandProfile.city || 'Ludhiana, Punjab'
  );

  const handleCopyBioLink = async () => {
    try {
      await navigator.clipboard.writeText(bioUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = bioUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedBio(true);
    setTimeout(() => setCopiedBio(false), 2200);
  };

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    setDeletingId(id);
    try {
      await onDeleteEntry(id);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Unable to remove saved transformation.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Share Bar */}
      <div className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/55 p-4 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267] break-words">
              Live Supabase Portfolio · {brandProfile.salonName}
            </p>
            <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
              My Public Lookbook
            </h2>
            <p className="mt-2 max-w-[52ch] text-[13px] leading-[1.6] text-[#634B50]">
              Put your lookbook link in your Instagram bio and let clients tap
              straight into a WhatsApp booking conversation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleCopyBioLink}
              className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-4 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] hover:bg-[#B37781] transition-colors cursor-pointer"
            >
              {copiedBio ? (
                <>
                  <Check className="h-4 w-4 shrink-0" />
                  Bio Link Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" />
                  Copy Bio Link
                </>
              )}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#3D2C30] bg-[#3D2C30] px-4 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-semibold tracking-[0.06em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] hover:border-[#C88F98] transition-colors"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              Book on WhatsApp
            </a>

            <button
              type="button"
              onClick={onOpenPublicLookbook}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              Preview Public Grid
            </button>
          </div>
        </div>
      </div>

      {deleteError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[14px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{deleteError}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] py-16 text-[14px] text-[#634B50]">
          <Loader2 className="h-5 w-5 animate-spin text-[#C88F98]" />
          Loading saved Supabase transformations…
        </div>
      ) : savedEntries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[#B2969B] bg-[#F6EFEA] px-6 py-16 text-center">
          <div className="petal-frame-1 flex h-14 w-14 items-center justify-center border border-[#B2969B] bg-[#DEC6CE]/55 text-[#C88F98]">
            <Camera className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-script text-[32px] leading-none text-[#3D2C30]">
            Your saved lookbook is waiting
          </h3>
          <p className="mt-2 max-w-[46ch] text-[14px] leading-[1.6] text-[#634B50]">
            Create a transformation in the Before &amp; After Studio and click
            “Save to Public Lookbook” to publish it permanently to Supabase.
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="mt-6 rounded-full bg-[#C88F98] px-6 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] hover:bg-[#B37781] cursor-pointer"
          >
            Go to Before &amp; After Studio
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedEntries.map((item) => (
            <article
              key={item.id}
              className="vintage-double-frame flex flex-col justify-between rounded-[22px] bg-[#F6EFEA] p-4"
            >
              <div>
                <BeforeAfterSlider
                  beforeSrc={item.beforeImage}
                  afterSrc={item.afterImage}
                  beforeAlt={`Before ${item.title}`}
                  afterAlt={`After ${item.title}`}
                  aspectClassName="aspect-[3/4]"
                  shapeClassName="rounded-[16px] border border-[#B2969B]/60"
                  showDragHintBadge
                />
                <div className="mt-4 px-1">
                  <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#7D6267]">
                    {item.filterGroup} · {item.city.split(',')[0]}
                  </p>
                  <h3 className="mt-1 font-script text-[26px] leading-[1.12] text-[#3D2C30]">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-[1.55] text-[#634B50]">
                    {item.analysis.instagramCaption}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#B2969B]/45 pt-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30] hover:text-[#C88F98]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#C88F98]" />
                  Book Preview
                </a>
                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] px-3 py-1 text-[11px] font-semibold uppercase text-[#8E3545] hover:bg-[#FAF0F2] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deletingId === item.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

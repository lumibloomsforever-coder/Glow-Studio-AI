import React, { useState } from 'react';
import {
  Sparkles,
  Loader2,
  Copy,
  Check,
  AlertCircle,
  MessageCircle,
  Smartphone,
  Film,
} from 'lucide-react';
import type { EmptyChairCampaign, SalonBrandProfile } from '../../types';
import { buildFallbackEmptyChairCampaign } from '../../utils/aiFallbacks';

interface EmptyChairCampaignsProps {
  brandProfile: SalonBrandProfile;
  onCampaignGenerated: () => void;
}

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday Morning',
  'Sunday Evening',
];

const SERVICES = [
  'Hair Color & Gloss',
  'Keratin & Smoothing',
  'Bridal Trial Makeup',
  'Gel Nails & Extensions',
  'Glass-Skin Hydra Facial',
  'Haircut & Blow-Dry Ritual',
];

export const EmptyChairCampaigns: React.FC<EmptyChairCampaignsProps> = ({
  brandProfile,
  onCampaignGenerated,
}) => {
  const [slotDay, setSlotDay] = useState('Tuesday');
  const [slotTime, setSlotTime] = useState('11:00 AM – 3:00 PM');
  const [targetService, setTargetService] = useState('Hair Color & Gloss');
  const [offer, setOffer] = useState('Complimentary Olaplex Gloss Finish');
  const [seatsLeft, setSeatsLeft] = useState(2);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [campaign, setCampaign] = useState<EmptyChairCampaign | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/empty-chair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          instagramHandle: brandProfile.instagramHandle,
          brandTone: brandProfile.brandTone,
          slotDay,
          slotTime,
          targetService,
          offer,
          seatsLeft,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.campaign) {
        throw new Error(payload?.error || 'Using studio fallback');
      }
      setCampaign(payload.campaign as EmptyChairCampaign);
      onCampaignGenerated();
    } catch {
      setCampaign(
        buildFallbackEmptyChairCampaign({
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          instagramHandle: brandProfile.instagramHandle,
          brandTone: brandProfile.brandTone,
          slotDay,
          slotTime,
          targetService,
          offer,
          seatsLeft,
        })
      );
      onCampaignGenerated();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-full min-w-0">
      {/* Header + Form Card */}
      <form
        onSubmit={handleGenerate}
        className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/50 p-4 sm:p-8 space-y-6"
      >
        <div className="flex flex-col gap-2 border-b border-[#B2969B]/55 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267] break-words">
              Auto-populated for {brandProfile.salonName} · {brandProfile.city}
            </p>
            <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
              Empty-Chair Fill Campaigns
            </h2>
          </div>
          <span className="text-[12px] font-semibold text-[#634B50]">
            Tone: {brandProfile.brandTone}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="ec-day"
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
            >
              Slow Day
            </label>
            <select
              id="ec-day"
              value={slotDay}
              onChange={(e) => setSlotDay(e.target.value)}
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ec-time"
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
            >
              Time Slot Window
            </label>
            <input
              id="ec-time"
              type="text"
              value={slotTime}
              onChange={(e) => setSlotTime(e.target.value)}
              placeholder="e.g. 11:00 AM – 3:00 PM"
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
            />
          </div>

          <div>
            <label
              htmlFor="ec-seats"
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
            >
              Open Chairs Left
            </label>
            <select
              id="ec-seats"
              value={seatsLeft}
              onChange={(e) => setSeatsLeft(Number(e.target.value))}
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Chair' : 'Chairs'} Open
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ec-service"
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
            >
              Target Service
            </label>
            <select
              id="ec-service"
              value={targetService}
              onChange={(e) => setTargetService(e.target.value)}
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
            >
              {SERVICES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="ec-offer"
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
            >
              Discount or Luxury Bonus Offer
            </label>
            <input
              id="ec-offer"
              type="text"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              placeholder="e.g. 15% Off or Complimentary Gloss & Blow-Dry"
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[14px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#B2969B]/45 pt-4">
          <p className="text-[13px] text-[#634B50]">
            Generates 3 WhatsApp broadcasts, a 3-slide Instagram Story promo script,
            and a scarcity SMS.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#C88F98] px-6 sm:px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)] hover:bg-[#B37781] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Writing Campaign…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Fill-My-Chair Kit
              </>
            )}
          </button>
        </div>
      </form>

      {/* Output */}
      {campaign && (
        <div className="space-y-6">
          {/* 3 WhatsApp Broadcast Templates */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-[#C88F98]" />
              <h3 className="font-script text-[30px] leading-none text-[#3D2C30]">
                3 WhatsApp Broadcast Templates
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {campaign.whatsappBroadcasts.map((b, idx) => {
                const key = `wa-${idx}`;
                return (
                  <article
                    key={key}
                    className="flex flex-col justify-between rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 border-b border-[#B2969B]/45 pb-3">
                        <div>
                          <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#C88F98]">
                            Template {idx + 1} · {b.tone}
                          </p>
                          <h4 className="mt-0.5 text-[15px] font-bold text-[#3D2C30]">
                            {b.title}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(b.message, key)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] px-3 py-1 text-[10px] font-semibold uppercase text-[#3D2C30] hover:border-[#C88F98] hover:text-[#C88F98] shrink-0 cursor-pointer"
                        >
                          {copiedKey === key ? (
                            <>
                              <Check className="h-3 w-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-[13px] leading-[1.65] text-[#634B50]">
                        {b.message}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Instagram Story Script + Scarcity SMS */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 min-w-0 rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-[#B2969B]/45 pb-3.5">
                <div className="flex items-center gap-2">
                  <Film className="h-4 w-4 text-[#C88F98]" />
                  <h3 className="font-script text-[28px] leading-none text-[#3D2C30]">
                    Instagram Story Promo Script
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      campaign.instagramStoryScript
                        .map(
                          (s) =>
                            `${s.frame}\nVisual: ${s.visual}\nText: "${s.textOverlay}"\nSticker: ${s.stickerCta}`
                        )
                        .join('\n\n'),
                      'story'
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] px-3.5 py-1.5 text-[11px] font-semibold uppercase text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
                >
                  {copiedKey === 'story' ? (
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
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {campaign.instagramStoryScript.map((slide, idx) => (
                  <div
                    key={idx}
                    className="rounded-[16px] border border-[#B2969B]/60 bg-[#E3D2C4]/35 p-4"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#C88F98]">
                      {slide.frame}
                    </p>
                    <p className="mt-2 text-[12px] leading-[1.55] text-[#634B50]">
                      {slide.visual}
                    </p>
                    <p className="mt-2.5 text-[12px] font-semibold italic text-[#3D2C30]">
                      “{slide.textOverlay}”
                    </p>
                    <span className="mt-2.5 inline-block rounded-full bg-[#3D2C30] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#F6EFEA]">
                      {slide.stickerCta}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 min-w-0 rounded-[22px] border border-[#B2969B] bg-[#DEC6CE]/50 p-4 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-[#C88F98]" />
                    <h3 className="font-script text-[26px] leading-none text-[#3D2C30]">
                      Scarcity SMS
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-[#7D6267] tabular-nums">
                    {campaign.scarcitySms.length} chars
                  </span>
                </div>
                <p className="mt-4 rounded-[14px] border border-[#B2969B] bg-[#F6EFEA] p-4 text-[14px] leading-[1.6] text-[#3D2C30]">
                  {campaign.scarcitySms}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(campaign.scarcitySms, 'sms')}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#3D2C30] px-4 py-2.5 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] transition-colors cursor-pointer"
              >
                {copiedKey === 'sms' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied SMS
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy SMS
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

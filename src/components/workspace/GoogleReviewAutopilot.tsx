import React, { useState } from 'react';
import {
  Star,
  Sparkles,
  Loader2,
  Copy,
  Check,
  AlertCircle,
  MessageSquareQuote,
  Globe,
} from 'lucide-react';
import type { GoogleReviewResult, SalonBrandProfile } from '../../types';
import { buildFallbackGoogleReviewResult } from '../../utils/aiFallbacks';

interface GoogleReviewAutopilotProps {
  brandProfile: SalonBrandProfile;
  onCampaignGenerated: () => void;
}

const SAMPLE_REVIEW =
  'Booked my caramel balayage and hair gloss before my cousin’s wedding in Ludhiana. The team matched my skin undertone so well, zero brassiness, and my waves still look shiny two weeks later!';

export const GoogleReviewAutopilot: React.FC<GoogleReviewAutopilotProps> = ({
  brandProfile,
  onCampaignGenerated,
}) => {
  const [reviewerName, setReviewerName] = useState('Ananya Sharma');
  const [serviceName, setServiceName] = useState('Caramel Balayage & Gloss');
  const [starRating, setStarRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GoogleReviewResult | null>(null);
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
    if (reviewText.trim().length < 5) {
      setError('Please paste a customer Google review (or click Load Sample Review).');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/google-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          brandTone: brandProfile.brandTone,
          serviceName,
          reviewerName,
          starRating,
          reviewText,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.result) {
        throw new Error(payload?.error || 'Using studio fallback');
      }
      setResult(payload.result as GoogleReviewResult);
      onCampaignGenerated();
    } catch {
      setResult(
        buildFallbackGoogleReviewResult({
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          brandTone: brandProfile.brandTone,
          serviceName: serviceName.trim() || 'Signature Salon Service',
          reviewerName: reviewerName.trim() || 'Valued Guest',
          starRating,
        })
      );
      onCampaignGenerated();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-full min-w-0">
      <form
        onSubmit={handleGenerate}
        className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/50 p-4 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#B2969B]/55 pb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
              Local SEO Reply Engine · {brandProfile.city}
            </p>
            <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
              Google Review Autopilot
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setReviewText(SAMPLE_REVIEW)}
            className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-1.5 text-[11px] font-semibold text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
          >
            Load Sample Review
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="gr-reviewer"
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
            >
              Reviewer Name
            </label>
            <input
              id="gr-reviewer"
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
            />
          </div>

          <div>
            <label
              htmlFor="gr-service"
              className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
            >
              Service Mentioned
            </label>
            <input
              id="gr-service"
              type="text"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]">
              Star Rating
            </span>
            <div className="flex items-center gap-1.5 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
                  onClick={() => setStarRating(star)}
                  className="cursor-pointer transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= starRating
                        ? 'fill-[#C88F98] text-[#C88F98]'
                        : 'text-[#B2969B]'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-auto text-[12px] font-semibold text-[#634B50] tabular-nums">
                {starRating}/5
              </span>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="gr-text"
            className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
          >
            Paste Customer Google Review
          </label>
          <textarea
            id="gr-text"
            rows={4}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Paste the client's Google review here..."
            className="w-full rounded-[20px] border border-[#B2969B] bg-[#F6EFEA] p-4 text-[14px] leading-[1.6] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
          />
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
            Writes a warm SEO-friendly reply, a short alternate reply, and a weekly
            Google Business Profile post.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#C88F98] px-6 sm:px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)] hover:bg-[#B37781] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Drafting Replies…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate SEO Reply &amp; Post
              </>
            )}
          </button>
        </div>
      </form>

      {result && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 min-w-0 space-y-5">
            <article className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B2969B]/45 pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquareQuote className="h-4 w-4 text-[#C88F98]" />
                  <h3 className="font-script text-[28px] leading-none text-[#3D2C30]">
                    SEO-Optimized Google Reply
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(result.seoReply, 'seo')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] px-3.5 py-1.5 text-[11px] font-semibold uppercase text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
                >
                  {copiedKey === 'seo' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Reply
                    </>
                  )}
                </button>
              </div>
              <p className="mt-4 text-[14px] leading-[1.7] text-[#3D2C30]">
                {result.seoReply}
              </p>
            </article>

            <article className="rounded-[22px] border border-[#B2969B] bg-[#E3D2C4]/35 p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[12px] font-bold tracking-[0.08em] uppercase text-[#3D2C30]">
                  Short Alternate Reply
                </h4>
                <button
                  type="button"
                  onClick={() => handleCopy(result.altShortReply, 'short')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
                >
                  {copiedKey === 'short' ? (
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
              <p className="mt-2.5 text-[14px] italic leading-[1.65] text-[#634B50]">
                “{result.altShortReply}”
              </p>
            </article>
          </div>

          <article className="lg:col-span-5 min-w-0 rounded-[22px] border border-[#B2969B] bg-[#DEC6CE]/55 p-4 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#C88F98]">
                <Globe className="h-4 w-4" />
                <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#7D6267]">
                  Weekly Google Business Profile Post
                </span>
              </div>
              <h3 className="mt-2 font-script text-[28px] leading-tight text-[#3D2C30]">
                {result.gbpPost.headline}
              </h3>
              <p className="mt-3 text-[13px] leading-[1.7] text-[#3D2C30]">
                {result.gbpPost.body}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {result.gbpPost.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-2.5 py-0.5 text-[10px] font-semibold text-[#634B50]"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  `${result.gbpPost.headline}\n\n${result.gbpPost.body}\n\nCTA: ${result.gbpPost.ctaText}`,
                  'gbp'
                )
              }
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#3D2C30] px-4 py-2.5 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] transition-colors cursor-pointer"
            >
              {copiedKey === 'gbp' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied Post
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy GBP Post ({result.gbpPost.ctaText})
                </>
              )}
            </button>
          </article>
        </div>
      )}
    </div>
  );
};

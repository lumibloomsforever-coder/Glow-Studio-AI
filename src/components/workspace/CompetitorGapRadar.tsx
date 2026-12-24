import React, { useState } from 'react';
import {
  Radar,
  Sparkles,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  TrendingUp,
} from 'lucide-react';
import type { CompetitorRadarReport, SalonBrandProfile } from '../../types';
import { buildFallbackCompetitorRadar } from '../../utils/aiFallbacks';

interface CompetitorGapRadarProps {
  brandProfile: SalonBrandProfile;
  onCampaignGenerated: () => void;
}

const SAMPLE_COMP_1 =
  'Bio: "Best Discounts in Ludhiana! Flat 40% Off Hair Color & Keratin Every Day. DM for price list."\nReviews: "Affordable but felt rushed during consultation. Color turned slightly brassy after 3 washes and waiting time was 45 mins."';

const SAMPLE_COMP_2 =
  'Bio: "Bridal & Party Makeup Studio | Model Town | Packages starting ₹12,000."\nReviews: "Makeup looked a bit heavy/cakey in daylight. Hard to reach on WhatsApp to ask about trial dates."';

export const CompetitorGapRadar: React.FC<CompetitorGapRadarProps> = ({
  brandProfile,
  onCampaignGenerated,
}) => {
  const [city, setCity] = useState(brandProfile.city || 'Ludhiana, Punjab');
  const [comp1Name, setComp1Name] = useState('Rival Salon A');
  const [comp1Text, setComp1Text] = useState('');
  const [comp2Name, setComp2Name] = useState('Rival Salon B');
  const [comp2Text, setComp2Text] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<CompetitorRadarReport | null>(null);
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

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comp1Text.trim().length < 10 && comp2Text.trim().length < 10) {
      setError('Paste at least one rival salon bio, menu, or review snippet (or load samples).');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/competitor-radar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonName: brandProfile.salonName,
          city,
          competitor1Name: comp1Name,
          competitor1Text: comp1Text,
          competitor2Name: comp2Name,
          competitor2Text: comp2Text,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.report) {
        throw new Error(payload?.error || 'Using studio fallback');
      }
      setReport(payload.report as CompetitorRadarReport);
      onCampaignGenerated();
    } catch {
      setReport(
        buildFallbackCompetitorRadar({
          salonName: brandProfile.salonName,
          city: city.trim() || brandProfile.city || 'Ludhiana, Punjab',
          competitor1Name: comp1Name.trim() || 'Rival Salon A',
          competitor2Name: comp2Name.trim() || 'Rival Salon B',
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
        onSubmit={handleAnalyze}
        className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/50 p-4 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#B2969B]/55 pb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
              Local Market Intelligence · Zero Discounting
            </p>
            <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
              Competitor Gap Radar
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setComp1Name('Glamour Discount Studio');
              setComp1Text(SAMPLE_COMP_1);
              setComp2Name('Classic Bridal Lounge');
              setComp2Text(SAMPLE_COMP_2);
            }}
            className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-1.5 text-[11px] font-semibold text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
          >
            Load Sample Rivals
          </button>
        </div>

        <div className="max-w-[320px]">
          <label
            htmlFor="cr-city"
            className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
          >
            Target City / Market
          </label>
          <input
            id="cr-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <input
              type="text"
              value={comp1Name}
              onChange={(e) => setComp1Name(e.target.value)}
              placeholder="Rival Salon 1 Name"
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2 text-[13px] font-semibold text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
            />
            <textarea
              rows={5}
              value={comp1Text}
              onChange={(e) => setComp1Text(e.target.value)}
              placeholder="Paste Instagram bio, service menu, or Google reviews..."
              className="w-full rounded-[18px] border border-[#B2969B] bg-[#F6EFEA] p-3.5 text-[13px] leading-[1.6] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={comp2Name}
              onChange={(e) => setComp2Name(e.target.value)}
              placeholder="Rival Salon 2 Name (Optional)"
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2 text-[13px] font-semibold text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
            />
            <textarea
              rows={5}
              value={comp2Text}
              onChange={(e) => setComp2Text(e.target.value)}
              placeholder="Paste Instagram bio, service menu, or Google reviews..."
              className="w-full rounded-[18px] border border-[#B2969B] bg-[#F6EFEA] p-3.5 text-[13px] leading-[1.6] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[14px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#B2969B]/45 pt-4">
          <p className="text-[13px] text-[#634B50]">
            Spots pricing blind spots, weaknesses &amp; complaints to build a 3-point
            non-discount Counter-Positioning Strategy.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#C88F98] px-6 sm:px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)] hover:bg-[#B37781] cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scanning Rivals…
              </>
            ) : (
              <>
                <Radar className="h-4 w-4" />
                Run Competitor Radar
              </>
            )}
          </button>
        </div>
      </form>

      {report && (
        <div className="space-y-6">
          {/* 3 Diagnostic Gap Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <article className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5">
              <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                Pricing Gaps
              </p>
              <ul className="mt-3 space-y-2.5 text-[13px] leading-[1.55] text-[#3D2C30]">
                {report.pricingGaps.map((g, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C88F98]" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5">
              <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                Service Weaknesses
              </p>
              <ul className="mt-3 space-y-2.5 text-[13px] leading-[1.55] text-[#3D2C30]">
                {report.serviceWeaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C88F98]" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-5">
              <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                Recurring Complaints
              </p>
              <ul className="mt-3 space-y-2.5 text-[13px] leading-[1.55] text-[#3D2C30]">
                {report.recurringComplaints.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D2C30]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          {/* 3-Point Counter-Positioning Strategy */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#C88F98]" />
              <h3 className="font-script text-[32px] leading-none text-[#3D2C30]">
                3-Point Counter-Positioning Strategy
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {report.counterStrategies.map((strat, idx) => {
                const key = `cs-${idx}`;
                return (
                  <article
                    key={key}
                    className="vintage-double-frame flex flex-col justify-between rounded-[22px] bg-[#DEC6CE]/45 p-5"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6267]">
                        <Sparkles className="h-3 w-3 text-[#C88F98]" />
                        Move {idx + 1} · {strat.angle}
                      </span>
                      <h4 className="mt-1 font-script text-[26px] leading-[1.12] text-[#3D2C30]">
                        {strat.title}
                      </h4>
                      <p className="mt-2.5 text-[13px] leading-[1.6] text-[#3D2C30]">
                        {strat.actionStep}
                      </p>
                      <p className="mt-3 rounded-[12px] border border-[#B2969B]/60 bg-[#F6EFEA] p-3 text-[12px] italic text-[#634B50]">
                        Hook: “{strat.marketingHook}”
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `${strat.title}\n${strat.actionStep}\nMarketing Hook: "${strat.marketingHook}"`,
                          key
                        )
                      }
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#3D2C30] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#F6EFEA] hover:bg-[#C88F98] transition-colors cursor-pointer"
                    >
                      {copiedKey === key ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied Strategy
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Playbook
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Gem,
  Sparkles,
  Loader2,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import type { MenuOptimizerPlan, SalonBrandProfile } from '../../types';

interface MenuOptimizerProps {
  brandProfile: SalonBrandProfile;
  onCampaignGenerated: () => void;
}

const SAMPLE_MENU = `Haircut & Blow-Dry — ₹1,200
Global Hair Color — ₹4,500
Dimensional Balayage — ₹7,500
Keratin Smoothing — ₹6,500
Hydra Glass-Skin Facial — ₹3,200
Party Makeup — ₹4,500
Bridal HD Makeup — ₹18,000
Gel Nail Extensions — ₹2,200
Luxury Manicure & Pedicure — ₹1,800`;

export const MenuOptimizer: React.FC<MenuOptimizerProps> = ({
  brandProfile,
  onCampaignGenerated,
}) => {
  const [priceListText, setPriceListText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<MenuOptimizerPlan | null>(null);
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
    if (priceListText.trim().length < 10) {
      setError('Please paste your current salon services and prices (or load the sample menu).');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/menu-optimizer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          brandTone: brandProfile.brandTone,
          priceListText,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || 'Could not optimize price list.');
      }
      setPlan(payload.plan as MenuOptimizerPlan);
      onCampaignGenerated();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Network error while optimizing menu.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleGenerate}
        className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/50 p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#B2969B]/55 pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
              Average Ticket Booster · {brandProfile.salonName}
            </p>
            <h2 className="mt-1 font-script text-[34px] leading-none text-[#3D2C30]">
              Bridal &amp; Menu Optimizer
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setPriceListText(SAMPLE_MENU)}
            className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-1.5 text-[11px] font-semibold text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
          >
            Load Sample Price List
          </button>
        </div>

        <div>
          <label
            htmlFor="menu-text"
            className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
          >
            Paste Current Salon Services &amp; Prices
          </label>
          <textarea
            id="menu-text"
            rows={7}
            value={priceListText}
            onChange={(e) => setPriceListText(e.target.value)}
            placeholder={`Haircut — ₹1,200\nDimensional Balayage — ₹7,500\nBridal Makeup — ₹18,000...`}
            className="w-full rounded-[20px] border border-[#B2969B] bg-[#F6EFEA] p-4 text-[14px] leading-[1.65] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98]"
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
            Creates 3 high-margin Bridal/Festive combo packages plus upgraded luxury
            service descriptions.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)] hover:bg-[#B37781] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Optimizing Menu…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Bridal Packages
              </>
            )}
          </button>
        </div>
      </form>

      {plan && (
        <div className="space-y-8">
          {/* 3 High-Margin Bridal / Festive Combo Packages */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Gem className="h-5 w-5 text-[#C88F98]" />
              <h3 className="font-script text-[32px] leading-none text-[#3D2C30]">
                3 High-Margin Combo Packages
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {plan.comboPackages.map((pkg, idx) => {
                const key = `pkg-${idx}`;
                const copyText = [
                  `${pkg.name} — ${pkg.comboPrice} (Value: ${pkg.anchorPrice})`,
                  pkg.tagline,
                  '',
                  ...pkg.includedServices.map((s) => `• ${s}`),
                  '',
                  `Savings: ${pkg.savingsNote}`,
                ].join('\n');
                return (
                  <article
                    key={key}
                    className={`flex flex-col justify-between rounded-[24px] p-6 ${
                      idx === 1
                        ? 'vintage-scallop-card bg-[#DEC6CE]/65'
                        : 'vintage-double-frame bg-[#F6EFEA]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                          Package {idx + 1} · {pkg.targetClient}
                        </span>
                      </div>
                      <h4 className="mt-1 font-script text-[28px] leading-[1.12] text-[#3D2C30]">
                        {pkg.name}
                      </h4>
                      <p className="mt-1.5 text-[13px] italic text-[#634B50]">
                        {pkg.tagline}
                      </p>

                      <div className="mt-4 flex flex-wrap items-baseline gap-2 border-y border-[#B2969B]/45 py-3">
                        <span className="font-script text-[36px] leading-none text-[#3D2C30] tabular-nums">
                          {pkg.comboPrice}
                        </span>
                        {pkg.anchorPrice && (
                          <span className="text-[13px] text-[#7D6267] line-through tabular-nums">
                            {pkg.anchorPrice}
                          </span>
                        )}
                      </div>

                      <ul className="mt-4 space-y-1.5 text-[13px] text-[#3D2C30]">
                        {pkg.includedServices.map((srv, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C88F98]" />
                            <span>{srv}</span>
                          </li>
                        ))}
                      </ul>

                      <p className="mt-4 text-[12px] font-semibold text-[#7D6267]">
                        {pkg.savingsNote}
                      </p>
                      <p className="mt-2 rounded-[12px] border border-[#B2969B]/55 bg-[#F6EFEA]/80 px-3 py-2 text-[12px] text-[#634B50]">
                        <span className="font-bold text-[#3D2C30]">Margin tip: </span>
                        {pkg.marginTip}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(copyText, key)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#3D2C30] px-4 py-2.5 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] transition-colors cursor-pointer"
                    >
                      {copiedKey === key ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied Package
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Package Copy
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Upgraded Luxury Service Descriptions */}
          <div className="rounded-[24px] border border-[#B2969B] bg-[#F6EFEA] p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B2969B]/45 pb-4">
              <h3 className="font-script text-[30px] leading-none text-[#3D2C30]">
                Luxury Service Menu Descriptions
              </h3>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    plan.luxuryDescriptions
                      .map((d) => `${d.serviceName}\n${d.luxuryDescription}`)
                      .join('\n\n'),
                    'all-desc'
                  )
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#B2969B] px-4 py-1.5 text-[11px] font-semibold uppercase text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
              >
                {copiedKey === 'all-desc' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied All
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy All Menu Copy
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {plan.luxuryDescriptions.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-[18px] border border-[#B2969B]/60 bg-[#E3D2C4]/30 p-4"
                >
                  <p className="font-script text-[24px] leading-none text-[#3D2C30]">
                    {item.serviceName}
                  </p>
                  <p className="mt-2 text-[13px] leading-[1.6] text-[#634B50]">
                    {item.luxuryDescription}
                  </p>
                  <p className="mt-2.5 text-[12px] font-medium text-[#7D6267]">
                    <span className="font-bold text-[#C88F98]">Chair upsell: </span>
                    {item.upsellHint}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

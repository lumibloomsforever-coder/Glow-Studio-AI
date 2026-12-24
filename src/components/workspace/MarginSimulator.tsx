import React, { useState } from 'react';
import {
  Calculator,
  Sparkles,
  Loader2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import type { MarginBundle, SalonBrandProfile } from '../../types';
import { buildFallbackMarginBundles } from '../../utils/aiFallbacks';

interface MarginSimulatorProps {
  brandProfile: SalonBrandProfile;
  selectedBranch: string;
  onCampaignGenerated: () => void;
}

export const MarginSimulator: React.FC<MarginSimulatorProps> = ({
  brandProfile,
  selectedBranch,
  onCampaignGenerated,
}) => {
  const [serviceName, setServiceName] = useState('Dimensional Balayage');
  const [servicePrice, setServicePrice] = useState<number>(6500);
  const [productCost, setProductCost] = useState<number>(950);
  const [commissionPct, setCommissionPct] = useState<number>(22);
  const [durationHours, setDurationHours] = useState<number>(2.5);
  const [slowDay, setSlowDay] = useState('Tuesday');
  const [slowHours, setSlowHours] = useState('11:00 AM – 3:00 PM');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bundles, setBundles] = useState<MarginBundle[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const safePrice = Math.max(0, servicePrice || 0);
  const safeCost = Math.max(0, productCost || 0);
  const safeCommPct = Math.max(0, Math.min(90, commissionPct || 0));
  const safeHours = Math.max(0.25, durationHours || 1);

  const stylistPayout = (safePrice * safeCommPct) / 100;
  const netProfit = safePrice - safeCost - stylistPayout;
  const marginPct = safePrice > 0 ? Math.round((netProfit / safePrice) * 100) : 0;
  const netProfitPerHour = Math.round(netProfit / safeHours);
  const discount20ProfitHr = Math.round(
    (safePrice * 0.8 - safeCost - (safePrice * 0.8 * safeCommPct) / 100) / safeHours
  );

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

  const handleGenerateBundles = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/margin-bundles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          branchName:
            selectedBranch === 'All Branches'
              ? brandProfile.branches[0] || 'Flagship Studio'
              : selectedBranch,
          serviceName,
          servicePrice: safePrice,
          productCost: safeCost,
          commissionPct: safeCommPct,
          slowDay,
          slowHours,
          netProfitPerHour,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(payload.bundles) || payload.bundles.length === 0) {
        throw new Error(payload?.error || 'Using studio fallback');
      }
      setBundles(payload.bundles);
      onCampaignGenerated();
    } catch {
      setBundles(
        buildFallbackMarginBundles({
          serviceName: serviceName.trim() || 'Dimensional Balayage',
          servicePrice: safePrice,
          productCost: safeCost,
          commissionPct: safeCommPct,
          slowDay: slowDay.trim() || 'Tuesday',
          slowHours: slowHours.trim() || '11:00 AM – 3:00 PM',
          netProfitPerHour,
        })
      );
      onCampaignGenerated();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-full min-w-0">
      <div className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/55 p-4 sm:p-8">
        <div className="border-b border-[#B2969B]/55 pb-4">
          <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267] break-words">
            Protect Profit Per Chair Hour · {selectedBranch}
          </p>
          <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
            Profit-Margin &amp; Dead-Hour Simulator
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calculator Inputs */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4 md:grid-cols-2 min-w-0">
            <div className="md:col-span-2">
              <label
                htmlFor="ms-service"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#634B50]"
              >
                Service Name
              </label>
              <input
                id="ms-service"
                type="text"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ms-price"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#634B50]"
              >
                Service Price (₹)
              </label>
              <input
                id="ms-price"
                type="number"
                min={0}
                value={servicePrice}
                onChange={(e) => setServicePrice(Number(e.target.value))}
                className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] tabular-nums focus:border-[#C88F98] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ms-cost"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#634B50]"
              >
                Product / Consumable Cost (₹)
              </label>
              <input
                id="ms-cost"
                type="number"
                min={0}
                value={productCost}
                onChange={(e) => setProductCost(Number(e.target.value))}
                className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] tabular-nums focus:border-[#C88F98] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ms-comm"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#634B50]"
              >
                Stylist Commission (%)
              </label>
              <input
                id="ms-comm"
                type="number"
                min={0}
                max={90}
                value={commissionPct}
                onChange={(e) => setCommissionPct(Number(e.target.value))}
                className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] tabular-nums focus:border-[#C88F98] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ms-hours"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#634B50]"
              >
                Chair Duration (Hours)
              </label>
              <input
                id="ms-hours"
                type="number"
                min={0.5}
                max={8}
                step={0.5}
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] tabular-nums focus:border-[#C88F98] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ms-day"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#634B50]"
              >
                Slow Day
              </label>
              <input
                id="ms-day"
                type="text"
                value={slowDay}
                onChange={(e) => setSlowDay(e.target.value)}
                className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ms-window"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#634B50]"
              >
                Dead Hours Window
              </label>
              <input
                id="ms-window"
                type="text"
                value={slowHours}
                onChange={(e) => setSlowHours(e.target.value)}
                className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
              />
            </div>
          </div>

          {/* Live Profit Readout Card */}
          <div className="lg:col-span-5 min-w-0 vintage-double-frame flex flex-col justify-between rounded-[22px] bg-[#F6EFEA] p-4 sm:p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#C88F98]">
                <Calculator className="h-4 w-4 shrink-0" />
                <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#7D6267]">
                  Real-Time Chair Economics
                </span>
              </div>

              <div className="border-b border-[#B2969B]/45 pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7D6267]">
                  Net Profit Per Chair Hour
                </p>
                <p className="mt-1 font-script text-[36px] sm:text-[48px] leading-none text-[#3D2C30] tabular-nums break-words">
                  ₹{netProfitPerHour.toLocaleString('en-IN')}
                </p>
              </div>

              <dl className="space-y-2 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-[#634B50]">Stylist Commission ({safeCommPct}%)</dt>
                  <dd className="font-semibold text-[#3D2C30] tabular-nums">
                    −₹{Math.round(stylistPayout).toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#634B50]">Product Cost</dt>
                  <dd className="font-semibold text-[#3D2C30] tabular-nums">
                    −₹{safeCost.toLocaleString('en-IN')}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#B2969B]/45 pt-2">
                  <dt className="font-bold text-[#3D2C30]">Net Profit / Booking</dt>
                  <dd className="font-bold text-[#C88F98] tabular-nums">
                    ₹{Math.round(netProfit).toLocaleString('en-IN')} ({marginPct}%)
                  </dd>
                </div>
              </dl>

              <p className="rounded-[12px] border border-[#B2969B]/55 bg-[#DEC6CE]/35 px-3.5 py-2.5 text-[12px] text-[#634B50]">
                Slashing price by 20% drops your chair hour to{' '}
                <strong className="text-[#3D2C30]">
                  ₹{discount20ProfitHr.toLocaleString('en-IN')}/hr
                </strong>
                . Bundle low-cost luxury add-ons instead!
              </p>
            </div>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleGenerateBundles}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C88F98] px-5 py-3 text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.4)] hover:bg-[#B37781] cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building Bundles…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate 2 Value-Add Bundles
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-[14px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-3 text-[13px] text-[#6E2330]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* 2 High-Margin Value-Add Bundles */}
      {bundles.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {bundles.map((b, idx) => {
            const key = `mb-${idx}`;
            return (
              <article
                key={key}
                className="vintage-double-frame flex flex-col justify-between rounded-[24px] bg-[#F6EFEA] p-4 sm:p-6 min-w-0"
              >
                <div>
                  <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                    Value-Add Bundle {idx + 1} · {slowDay}
                  </p>
                  <h3 className="mt-1 font-script text-[30px] leading-none text-[#3D2C30]">
                    {b.name}
                  </h3>
                  <p className="mt-2 text-[14px] font-semibold text-[#3D2C30]">
                    {b.headlineOffer}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 px-3 py-1 text-[#3D2C30]">
                      Add-on cost: {b.addOnCost}
                    </span>
                    <span className="rounded-full bg-[#3D2C30] px-3 py-1 text-[#F6EFEA]">
                      Perceived value: {b.perceivedValue}
                    </span>
                  </div>
                  <p className="mt-3 text-[13px] text-[#634B50]">
                    <strong className="text-[#3D2C30]">Complimentary ritual: </strong>
                    {b.complimentaryAddOn}
                  </p>
                  <p className="mt-2 text-[13px] italic text-[#634B50]">
                    “{b.pitchLine}”
                  </p>
                  <p className="mt-3 rounded-[12px] border border-[#B2969B]/55 bg-[#E3D2C4]/30 px-3 py-2 text-[12px] text-[#634B50]">
                    {b.marginProtectionNote}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(`${b.name}\n${b.headlineOffer}\n\n${b.pitchLine}`, key)
                  }
                  className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#3D2C30] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#F6EFEA] hover:bg-[#C88F98] transition-colors cursor-pointer"
                >
                  {copiedKey === key ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied Bundle
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Bundle Offer
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

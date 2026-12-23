import React from 'react';
import { Check, ArrowUpRight, Sparkles } from 'lucide-react';

interface PricingSectionProps {
  onSelectPlan: (planName: string) => void;
  standalone?: boolean;
}

interface PricingTier {
  id: string;
  name: string;
  price: string;
  cadence: string;
  description: string;
  popular?: boolean;
  cta: string;
  features: string[];
}

const TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '₹0',
    cadence: '/mo',
    description:
      'Ideal for independent stylists and home studios testing branded lookbooks.',
    cta: 'Start Free',
    features: [
      '5 Transformation Kits per month',
      'Public Lookbook portfolio page',
      'Interactive Before & After sliders',
      '1:1 Instagram Square collage export',
    ],
  },
  {
    id: 'salon-pro',
    name: 'Salon Pro',
    price: '₹999',
    cadence: '/mo',
    description:
      'Built for busy hair salons and bridal artists turning chair moments into repeat bookings.',
    popular: true,
    cta: 'Launch Salon Pro',
    features: [
      'Unlimited Before & After Kits',
      'Virtual Chair Previewer (Hair & Lip)',
      'WhatsApp Empty-Chair Campaigns',
      'Google Review Responder & GBP posts',
      '15-second Reel scripts & audio hooks',
    ],
  },
  {
    id: 'bridal-multi',
    name: 'Bridal & Multi-Chair',
    price: '₹2,499',
    cadence: '/mo',
    description:
      'For luxury salons and multi-artist bridal ateliers scaling high-ticket packages.',
    cta: 'Open Full Atelier Suite',
    features: [
      'Everything in Salon Pro',
      'Multi-stylist accounts & shared studio',
      'Custom Watermark, Handle & Logo stamp',
      'Bridal & Package Menu Optimizer',
      'Priority WhatsApp & Supabase lookbook',
    ],
  },
];

export const PricingSection: React.FC<PricingSectionProps> = ({
  onSelectPlan,
  standalone = false,
}) => {
  return (
    <section
      id="pricing"
      className={`border-b border-[#B2969B]/55 ${
        standalone
          ? 'bg-[#F6EFEA] py-16 md:py-24'
          : 'bg-[#E3D2C4]/40 py-16 md:py-24'
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#7D6267]">
            Transparent Salon Plans
          </p>
          <h2 className="mt-2 font-script text-[clamp(2.6rem,4vw,3.75rem)] leading-[1.06] text-[#3D2C30]">
            Pricing crafted for every chair
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#634B50]">
            Start free with your first transformations, then unlock unlimited AI
            marketing, virtual consultations, and bridal packaging as your calendar fills.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-stretch">
          {TIERS.map((tier) => (
            <article
              key={tier.id}
              className={`relative flex flex-col justify-between rounded-[26px] p-7 sm:p-8 transition-transform duration-200 hover:-translate-y-1 ${
                tier.popular
                  ? 'vintage-scallop-card border-2 border-[#C88F98] bg-[#DEC6CE]/75 shadow-[0_22px_50px_rgba(61,44,48,0.14)] lg:-mt-3 lg:mb-3'
                  : 'vintage-double-frame bg-[#DEC6CE]/35'
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-[#C88F98] px-4 py-1 text-[11px] font-bold tracking-[0.1em] uppercase text-white shadow-[0_8px_18px_rgba(200,143,152,0.45)] whitespace-nowrap">
                  <Sparkles className="h-3 w-3" />
                  Most Popular
                </span>
              )}

              <div>
                <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                  GlowStudio AI Plan
                </p>
                <h3 className="mt-1 font-script text-[36px] leading-none text-[#3D2C30]">
                  {tier.name}
                </h3>

                <div className="mt-5 flex items-baseline gap-1 border-b border-[#B2969B]/55 pb-5">
                  <span className="font-script text-[48px] leading-none text-[#3D2C30] tabular-nums">
                    {tier.price}
                  </span>
                  <span className="text-[14px] font-semibold text-[#7D6267]">
                    {tier.cadence}
                  </span>
                </div>

                <p className="mt-4 text-[14px] leading-[1.6] text-[#634B50]">
                  {tier.description}
                </p>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[14px] leading-[1.5] text-[#3D2C30]"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          tier.popular
                            ? 'bg-[#C88F98] text-white'
                            : 'bg-[#F6EFEA] border border-[#B2969B] text-[#C88F98]'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(tier.name)}
                className={`mt-8 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-6 py-3.5 text-[12px] font-semibold tracking-[0.08em] uppercase transition-all cursor-pointer ${
                  tier.popular
                    ? 'bg-[#C88F98] text-white shadow-[0_10px_24px_rgba(200,143,152,0.42)] hover:bg-[#B37781]'
                    : 'border border-[#3D2C30] bg-[#F6EFEA] text-[#3D2C30] hover:bg-[#3D2C30] hover:text-[#F6EFEA]'
                }`}
              >
                {tier.cta}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

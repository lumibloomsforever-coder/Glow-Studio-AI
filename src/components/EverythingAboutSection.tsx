import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  TrendingUp,
  Building2,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { ASSETS } from '../data/samples';
import type { WorkspaceView } from '../types';

interface EverythingAboutSectionProps {
  onOpenTool: (view: WorkspaceView) => void;
}

const USPS = [
  {
    number: '01',
    title: 'Zero-Effort Social Authority',
    description:
      'Turn raw chair photos into luxury branded sliders, ready-to-post captions, localized hashtags, and 15-second Reel scripts in seconds.',
    image: ASSETS.balayageAfter,
    alt: 'Glossy caramel balayage salon transformation',
    actionLabel: 'Open Before & After Studio',
    view: 'studio' as WorkspaceView,
  },
  {
    number: '02',
    title: 'In-Chair Consultation Closer',
    description:
      'Preview hair colors and bridal lip shades live on the client’s selfie right at the chair to close high-ticket upgrades with confidence.',
    image: ASSETS.bridalAfter,
    alt: 'Soft glam bridal makeup consultation result',
    actionLabel: 'Try Virtual Chair Previewer',
    view: 'virtual-chair' as WorkspaceView,
  },
  {
    number: '03',
    title: '24/7 Bridal & Hair Lead Magnet',
    description:
      'Capture warm WhatsApp leads automatically from your Instagram bio matchmaker quiz—complete with budget, timeline, and goals.',
    image: ASSETS.nailsRoseQuartzAfter,
    alt: 'Rose quartz luxury salon nail art portfolio piece',
    actionLabel: 'Preview Lead Matchmaker Quiz',
    view: 'lead-quiz' as WorkspaceView,
  },
  {
    number: '04',
    title: 'Profit-Protected Growth',
    description:
      'Fill slow weekday chairs using smart value-add bundles instead of margin-killing discounts—protecting profit per chair hour.',
    image: ASSETS.keratinAfter,
    alt: 'Smooth mirror-shine keratin hair finish',
    actionLabel: 'Open Margin Simulator',
    view: 'margin-simulator' as WorkspaceView,
  },
];

type RoleId = 'owners' | 'stylists' | 'front-desk';

const ROLES: Record<
  RoleId,
  {
    tabLabel: string;
    heading: string;
    tagline: string;
    icon: React.ComponentType<{ className?: string }>;
    highlights: Array<{ title: string; detail: string }>;
    ctaLabel: string;
    targetView: WorkspaceView;
  }
> = {
  owners: {
    tabLabel: 'For Salon Owners',
    heading: 'Clear visibility across every chair and branch',
    tagline:
      'Track stylist ROI, protect service profit margins, and manage multiple branches without drowning in spreadsheets.',
    icon: Building2,
    highlights: [
      {
        title: 'Stylist Attribution & Leaderboard',
        detail:
          'See who uploads the most transformations, drives lookbook views, and earns Top Stylist of the Month.',
      },
      {
        title: 'Profit-Per-Hour Margin Protection',
        detail:
          'Simulate consumable costs and commissions so off-peak promotions never eat your net margin.',
      },
      {
        title: 'Multi-Branch Franchise Switcher',
        detail:
          'Toggle between individual studios or view every branch’s lookbook, leads, and output combined.',
      },
    ],
    ctaLabel: 'Open Owner Overview',
    targetView: 'overview',
  },
  stylists: {
    tabLabel: 'For Stylists & Makeup Artists',
    heading: 'Turn every finished look into your signature portfolio',
    tagline:
      'Spend your time behind the chair—not fighting caption templates or editing collages late at night.',
    icon: Sparkles,
    highlights: [
      {
        title: 'Personal Lookbook Attribution',
        detail:
          'Every saved Before & After slider credits your name in the public portfolio and studio leaderboard.',
      },
      {
        title: 'AI Undertone & Formula Advisor',
        detail:
          'Pair a live selfie shade preview with instant toner levels, lip liner pairings, and chair prep notes.',
      },
      {
        title: '10-Second Reels & Carousels',
        detail:
          'Get ready-to-paste Instagram captions, 15 localized hashtags, and 3-scene Reel filming hooks automatically.',
      },
    ],
    ctaLabel: 'Try Virtual Chair Previewer',
    targetView: 'virtual-chair',
  },
  'front-desk': {
    tabLabel: 'For Reception & Front Desk',
    heading: 'Convert inquiries faster and keep weekdays full',
    tagline:
      'Hand your front desk polished replies, WhatsApp broadcasts, and review responses ready to paste in one click.',
    icon: MessageCircle,
    highlights: [
      {
        title: 'Google Maps Review Autopilot',
        detail:
          'Paste any customer review to generate warm, city-specific SEO replies and weekly Business Profile posts.',
      },
      {
        title: 'Warm WhatsApp Lead Conversions',
        detail:
          'Open the Captured Leads Inbox and tap Chat on WhatsApp with a personalized, pre-filled greeting.',
      },
      {
        title: 'Fill Tuesday–Thursday Slow Slots',
        detail:
          'Launch 3 ready-made WhatsApp broadcasts, Story slides, and scarcity SMS copy whenever a chair opens up.',
      },
    ],
    ctaLabel: 'Open Empty-Chair Campaigns',
    targetView: 'empty-chair',
  },
};

const GROWTH_METRICS = [
  {
    label: 'Bridal & Color\nTicket Size',
    value: '+38%',
    heightPct: 68,
    fill: '#C88F98',
    detail: 'Higher close rate via live shade preview',
  },
  {
    label: 'Weekday Chair\nOccupancy',
    value: '+44%',
    heightPct: 80,
    fill: '#3D2C30',
    detail: 'Value-add bundles fill slow afternoons',
  },
  {
    label: 'IG Profile to\nWhatsApp Leads',
    value: '+2.6x',
    heightPct: 96,
    fill: '#C88F98',
    detail: 'Bio-link matchmaker quiz captures intent',
  },
];

export const EverythingAboutSection: React.FC<EverythingAboutSectionProps> = ({
  onOpenTool,
}) => {
  const [activeRole, setActiveRole] = useState<RoleId>('owners');
  const currentRole = ROLES[activeRole];
  const RoleIcon = currentRole.icon;

  return (
    <section
      id="why-glowstudio"
      className="overflow-x-clip border-b border-[#B2969B]/55 bg-[#E3D2C4]/35 py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 space-y-20">
        {/* Section Title */}
        <div className="mx-auto max-w-[700px] text-center">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#7D6267]">
            Why Modern Salons Switch
          </p>
          <h2 className="mt-2 font-script text-[clamp(2.6rem,4.4vw,3.9rem)] leading-[1.06] text-[#3D2C30]">
            Everything About GlowStudio AI
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#634B50]">
            From snapping a transformation at the chair to capturing bridal WhatsApp leads
            and protecting chair-hour margins—every tool feels effortless from day one.
          </p>
        </div>

        {/* PART A: 4 Core USPs Built for Modern Salons (2x2 Editorial Arched Cards) */}
        <div>
          <div className="mb-8 flex flex-col gap-2 text-center sm:text-left sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C88F98]">
                Part A · Core Advantages
              </p>
              <h3 className="mt-1 font-script text-[34px] leading-none text-[#3D2C30]">
                4 Core USPs Built for Modern Salons
              </h3>
            </div>
            <p className="text-[13px] text-[#634B50]">
              Designed specifically for hair salons, bridal artists &amp; luxury spas
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {USPS.map((usp) => (
              <article
                key={usp.number}
                className="vintage-double-frame group flex flex-col sm:flex-row items-stretch gap-5 rounded-[26px] bg-[#F6EFEA] p-5 sm:p-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* Arched Beauty Photo */}
                <div className="relative mx-auto w-full max-w-[190px] sm:mx-0 sm:w-[168px] shrink-0">
                  <div className="shape-arch aspect-[3/4] w-full overflow-hidden border border-[#B2969B]/70 bg-[#DEC6CE]/40">
                    <img
                      src={usp.image}
                      alt={usp.alt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="absolute -left-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F6EFEA] bg-[#C88F98] font-script text-[20px] leading-none text-white shadow-[0_6px_14px_rgba(200,143,152,0.45)]">
                    {usp.number}
                  </span>
                </div>

                {/* Editorial Copy */}
                <div className="flex flex-1 flex-col justify-between text-center sm:text-left">
                  <div>
                    <h4 className="font-script text-[30px] leading-[1.1] text-[#3D2C30]">
                      {usp.title}
                    </h4>
                    <p className="mt-3 text-[14px] leading-[1.68] text-[#634B50]">
                      {usp.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTool(usp.view)}
                    className="mt-5 inline-flex items-center justify-center sm:justify-start gap-1.5 self-center sm:self-start border-b border-[#C88F98] pb-0.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#3D2C30] hover:text-[#C88F98] transition-colors cursor-pointer"
                  >
                    {usp.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* PART B: How GlowStudio Helps Every Area of Your Salon (3-Tab Role Switcher) */}
        <div className="vintage-scallop-card rounded-[28px] bg-[#DEC6CE]/50 p-6 sm:p-10">
          <div className="text-center max-w-[620px] mx-auto">
            <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#7D6267]">
              Part B · Built for the Whole Team
            </p>
            <h3 className="mt-1 font-script text-[34px] sm:text-[38px] leading-[1.08] text-[#3D2C30]">
              How GlowStudio Helps Every Area of Your Salon
            </h3>
          </div>

          {/* 3-Tab Role Switcher Pills */}
          <div
            role="tablist"
            aria-label="Filter benefits by salon role"
            className="mt-7 flex flex-wrap justify-center gap-2.5"
          >
            {(Object.keys(ROLES) as RoleId[]).map((roleKey) => {
              const role = ROLES[roleKey];
              const isActive = activeRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveRole(roleKey)}
                  className={`rounded-full border px-5 py-2.5 text-[12px] font-semibold tracking-[0.04em] uppercase transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-[0_8px_20px_rgba(200,143,152,0.38)]'
                      : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98]'
                  }`}
                >
                  {role.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Active Role Detail Card */}
          <div className="mt-7 rounded-[24px] border border-[#B2969B]/75 bg-[#F6EFEA] p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="petal-frame-2 flex h-14 w-14 items-center justify-center border border-[#B2969B] bg-[#DEC6CE]/55 text-[#C88F98]">
                  <RoleIcon className="h-6 w-6 stroke-[1.7]" />
                </div>
                <h4 className="font-script text-[32px] leading-[1.1] text-[#3D2C30]">
                  {currentRole.heading}
                </h4>
                <p className="text-[14px] leading-[1.68] text-[#634B50]">
                  {currentRole.tagline}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenTool(currentRole.targetView)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#3D2C30] px-6 py-3 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] transition-colors cursor-pointer"
                >
                  {currentRole.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 gap-4">
                {currentRole.highlights.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-[18px] border border-[#B2969B]/55 bg-[#E3D2C4]/30 p-4"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C88F98] text-white">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[#3D2C30]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[13px] leading-[1.55] text-[#634B50]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PART C: Proven Salon Impact & Time-Saved Charts */}
        <div>
          <div className="mb-8 text-center max-w-[660px] mx-auto">
            <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#C88F98]">
              Part C · Measured Results
            </p>
            <h3 className="mt-1 font-script text-[34px] sm:text-[38px] leading-[1.08] text-[#3D2C30]">
              Proven Salon Impact &amp; Time-Saved Charts
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
            {/* Chart 1: Horizontal Comparison Bar Chart */}
            <article className="vintage-double-frame flex flex-col justify-between rounded-[26px] bg-[#F6EFEA] p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#B2969B]/50 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                      Efficiency Benchmark
                    </p>
                    <h4 className="mt-0.5 font-script text-[28px] leading-none text-[#3D2C30]">
                      Weekly Marketing Hours Spent
                    </h4>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B2969B] bg-[#DEC6CE]/55 text-[#3D2C30]">
                    <Clock className="h-4 w-4" />
                  </span>
                </div>

                {/* Custom SVG / CSS Horizontal Bars */}
                <div className="mt-8 space-y-7">
                  <div>
                    <div className="mb-2 flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-semibold text-[#3D2C30]">
                        Traditional Manual Posting
                      </span>
                      <span className="font-bold text-[#3D2C30] tabular-nums">
                        8.5 hrs / week
                      </span>
                    </div>
                    <div className="h-10 w-full overflow-hidden rounded-full bg-[#DEC6CE]/45 p-1">
                      <div
                        className="flex h-full items-center justify-end rounded-full bg-[#3D2C30] px-4 text-[11px] font-semibold text-[#F6EFEA]"
                        style={{ width: '100%' }}
                      >
                        Editing · Captions · Hashtags · DMs
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-semibold text-[#3D2C30]">
                        With GlowStudio AI
                      </span>
                      <span className="font-bold text-[#C88F98] tabular-nums">
                        45 mins / week
                      </span>
                    </div>
                    <div className="relative h-10 w-full overflow-hidden rounded-full bg-[#DEC6CE]/45 p-1">
                      <div
                        className="h-full rounded-full bg-[#C88F98] shadow-[0_6px_16px_rgba(200,143,152,0.45)]"
                        style={{ width: '11%' }}
                        aria-hidden="true"
                      />
                      <span className="absolute left-[14%] top-1/2 -translate-y-1/2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#3D2C30]">
                        91% Faster
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 rounded-[16px] border border-[#B2969B]/60 bg-[#DEC6CE]/35 px-4 py-3 text-center text-[13px] text-[#3D2C30]">
                Reclaims <strong>7.75 hours every week</strong> — time your team can
                spend serving clients behind the chair.
              </div>
            </article>

            {/* Chart 2: Vertical Growth Impact Chart */}
            <article className="vintage-double-frame flex flex-col justify-between rounded-[26px] bg-[#F6EFEA] p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#B2969B]/50 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                      Revenue &amp; Booking Lift
                    </p>
                    <h4 className="mt-0.5 font-script text-[28px] leading-none text-[#3D2C30]">
                      Average Salon Lift in 60 Days
                    </h4>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B2969B] bg-[#DEC6CE]/55 text-[#C88F98]">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                </div>

                {/* Custom Vertical Bar Chart */}
                <div className="mt-8 grid grid-cols-3 gap-4 sm:gap-6 pt-4">
                  {GROWTH_METRICS.map((metric) => (
                    <div
                      key={metric.label}
                      className="flex flex-col items-center text-center"
                    >
                      <div className="flex h-[175px] w-full max-w-[92px] flex-col justify-end rounded-t-[9999px] rounded-b-[14px] bg-[#DEC6CE]/35 p-1.5">
                        <span className="mb-1.5 font-script text-[24px] sm:text-[28px] leading-none text-[#3D2C30] tabular-nums">
                          {metric.value}
                        </span>
                        <div
                          className="w-full rounded-t-[9999px] rounded-b-[10px] shadow-sm transition-all duration-500"
                          style={{
                            height: `${metric.heightPct}%`,
                            backgroundColor: metric.fill,
                          }}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-3 whitespace-pre-line text-[12px] font-bold leading-snug text-[#3D2C30]">
                        {metric.label}
                      </p>
                      <p className="mt-1 hidden sm:block text-[11px] leading-tight text-[#7D6267]">
                        {metric.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 rounded-[16px] border border-[#B2969B]/60 bg-[#E3D2C4]/35 px-4 py-3 text-center text-[13px] text-[#3D2C30]">
                Illustrative benchmarks from partner hair salons &amp; bridal studios
                using weekly transformation kits and bio-link lead quizzes.
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

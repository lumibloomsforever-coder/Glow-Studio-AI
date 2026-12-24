import React from 'react';
import {
  Camera,
  Palette,
  CalendarClock,
  Star,
  UserCheck,
  Trophy,
  Radar,
  Calculator,
  ArrowUpRight,
  Sparkles,
  Eye,
  BookmarkCheck,
} from 'lucide-react';
import type { SalonBrandProfile, WorkspaceView } from '../../types';

interface DashboardHomeProps {
  brandProfile: SalonBrandProfile;
  selectedBranch: string;
  transformationsCount: number;
  lookbookViews: number;
  leadsCount: number;
  savedCampaignsCount: number;
  onNavigate: (view: WorkspaceView) => void;
}

const STRATEGIC_CARDS: Array<{
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  target: WorkspaceView;
}> = [
  {
    title: 'Before & After Studio',
    subtitle: 'Branded collages, stylist tags & Reel scripts',
    icon: Camera,
    target: 'studio',
  },
  {
    title: '360° AI Glow-Up Strategy',
    subtitle: 'Full skin, hair, makeup & nail blueprint',
    icon: Palette,
    target: 'virtual-chair',
  },
  {
    title: 'Empty-Chair Campaigns',
    subtitle: 'Fill slow weekday slots via WhatsApp',
    icon: CalendarClock,
    target: 'empty-chair',
  },
  {
    title: 'Google Review Autopilot',
    subtitle: 'Local SEO replies & Business Profile posts',
    icon: Star,
    target: 'google-review',
  },
  {
    title: 'Bridal & Hair Lead Quiz',
    subtitle: 'Interactive client matchmaker + inbox',
    icon: UserCheck,
    target: 'lead-quiz',
  },
  {
    title: 'Stylist Leaderboard',
    subtitle: 'Attribution, views & Top Stylist award',
    icon: Trophy,
    target: 'leaderboard',
  },
  {
    title: 'Competitor Gap Radar',
    subtitle: 'Counter-position local rivals without discounts',
    icon: Radar,
    target: 'competitor-radar',
  },
  {
    title: 'Margin & Dead-Hour Sim',
    subtitle: 'Net profit per chair hour + AI bundles',
    icon: Calculator,
    target: 'margin-simulator',
  },
];

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  brandProfile,
  selectedBranch,
  transformationsCount,
  lookbookViews,
  leadsCount,
  savedCampaignsCount,
  onNavigate,
}) => {
  return (
    <div className="space-y-7">
      {/* Welcome Banner */}
      <div className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/65 p-4 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#7D6267] break-words">
              {selectedBranch} · {brandProfile.city || 'Ludhiana, Punjab'}
            </p>
            <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
              Owner Command Center
            </h2>
            <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.6] text-[#634B50]">
              Track branch transformations, captured bridal leads, stylist attribution,
              competitor positioning, and chair-hour profitability in one workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#C88F98] px-6 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)] hover:bg-[#B37781] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            + New Transformation
          </button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <article className="vintage-double-frame min-w-0 rounded-[20px] bg-[#F6EFEA] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold tracking-[0.08em] uppercase text-[#7D6267] break-words">
              Transformations
            </span>
            <Camera className="h-4 w-4 shrink-0 text-[#C88F98]" />
          </div>
          <p className="mt-2 font-script text-[32px] sm:text-[38px] leading-none text-[#3D2C30] tabular-nums">
            {transformationsCount}
          </p>
          <p className="mt-1 text-[11px] text-[#634B50] break-words">Scoped to {selectedBranch === 'All Branches' ? 'all branches' : 'this branch'}</p>
        </article>

        <article className="vintage-double-frame min-w-0 rounded-[20px] bg-[#F6EFEA] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold tracking-[0.08em] uppercase text-[#7D6267] break-words">
              Lookbook Views
            </span>
            <Eye className="h-4 w-4 shrink-0 text-[#C88F98]" />
          </div>
          <p className="mt-2 font-script text-[32px] sm:text-[38px] leading-none text-[#3D2C30] tabular-nums">
            {lookbookViews}
          </p>
          <p className="mt-1 text-[11px] text-[#634B50]">Portfolio slider engagements</p>
        </article>

        <article className="vintage-double-frame min-w-0 rounded-[20px] bg-[#F6EFEA] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold tracking-[0.08em] uppercase text-[#7D6267] break-words">
              Captured Leads
            </span>
            <UserCheck className="h-4 w-4 shrink-0 text-[#C88F98]" />
          </div>
          <p className="mt-2 font-script text-[32px] sm:text-[38px] leading-none text-[#3D2C30] tabular-nums">
            {leadsCount}
          </p>
          <p className="mt-1 text-[11px] text-[#634B50]">From Matchmaker Lead Quiz</p>
        </article>

        <article className="vintage-double-frame min-w-0 rounded-[20px] bg-[#F6EFEA] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold tracking-[0.08em] uppercase text-[#7D6267] break-words">
              Saved Campaigns
            </span>
            <BookmarkCheck className="h-4 w-4 shrink-0 text-[#C88F98]" />
          </div>
          <p className="mt-2 font-script text-[32px] sm:text-[38px] leading-none text-[#3D2C30] tabular-nums">
            {savedCampaignsCount}
          </p>
          <p className="mt-1 text-[11px] text-[#634B50]">Broadcasts, radars &amp; bundles</p>
        </article>
      </div>

      {/* 1-Click Quick Action Grid */}
      <div>
        <h3 className="font-script text-[30px] leading-none text-[#3D2C30]">
          Command Center Modules
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STRATEGIC_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.target}
                type="button"
                onClick={() => onNavigate(card.target)}
                className="group flex flex-col justify-between rounded-[20px] border border-[#B2969B] bg-[#E3D2C4]/35 p-4 text-left transition-all hover:border-[#C88F98] hover:bg-[#DEC6CE]/50 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B2969B] bg-[#F6EFEA] text-[#C88F98] group-hover:bg-[#C88F98] group-hover:text-white transition-colors">
                    <Icon className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#7D6267] group-hover:text-[#C88F98]" />
                </div>
                <div className="mt-4">
                  <p className="text-[13px] font-bold text-[#3D2C30]">{card.title}</p>
                  <p className="mt-1 text-[11px] leading-[1.45] text-[#634B50]">
                    {card.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

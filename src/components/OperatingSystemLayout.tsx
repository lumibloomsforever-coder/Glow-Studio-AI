import React, { useState } from 'react';
import {
  Home,
  LayoutDashboard,
  Plus,
  Sparkles,
  BookOpen,
  Camera,
  Palette,
  CalendarClock,
  Star,
  UserCheck,
  Trophy,
  Radar,
  Calculator,
  Settings,
  Menu,
  X,
  Building2,
  Globe,
  Check,
  ArrowRight,
} from 'lucide-react';
import type { SalonBrandProfile, WorkspaceView } from '../types';

interface OperatingSystemLayoutProps {
  activeView: WorkspaceView;
  brandProfile: SalonBrandProfile;
  selectedBranch: string;
  savedCount: number;
  leadsCount: number;
  hasBrandSaved: boolean;
  hasCreatedCard: boolean;
  onBranchChange: (branch: string) => void;
  onSelectView: (view: WorkspaceView) => void;
  onOpenPublicLookbook: () => void;
  onSwitchToMarketing: () => void;
  children: React.ReactNode;
}

const DAILY_GROUP: Array<{
  id: WorkspaceView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'studio', label: 'Before & After Posts', icon: Camera },
  { id: 'virtual-chair', label: 'Live Shade Preview', icon: Palette },
  { id: 'empty-chair', label: 'Fill Slow Days', icon: CalendarClock },
  { id: 'google-review', label: 'Google Review Replies', icon: Star },
];

const STRATEGY_GROUP: Array<{
  id: WorkspaceView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'leads';
}> = [
  {
    id: 'lead-quiz',
    label: 'Lead Quiz & Inbox',
    icon: UserCheck,
    badgeKey: 'leads',
  },
  { id: 'leaderboard', label: 'Team Leaderboard', icon: Trophy },
  { id: 'competitor-radar', label: 'Competitor Radar', icon: Radar },
  { id: 'margin-simulator', label: 'Profit Calculator', icon: Calculator },
  { id: 'settings', label: 'Brand & Branches', icon: Settings },
];

const VIEW_META: Record<WorkspaceView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Owner Overview',
    subtitle:
      'See how your transformations, lookbook views, leads, and campaigns are performing across branches.',
  },
  studio: {
    title: 'Before & After Posts',
    subtitle:
      'Turn two phone photos into a branded Instagram post, Reel script, and lookbook card in 10 seconds.',
  },
  'virtual-chair': {
    title: 'Live Shade Preview',
    subtitle:
      'Let clients try hair glosses and bridal lip shades on their selfie right at the chair—zero extra API cost.',
  },
  'empty-chair': {
    title: 'Fill Slow Days',
    subtitle:
      'Pick a quiet day and open slot to write 3 WhatsApp broadcasts, a Story script, and a quick SMS.',
  },
  'google-review': {
    title: 'Google Review Replies',
    subtitle:
      'Paste any customer review to write a warm, city-specific SEO reply plus a weekly Google Maps post.',
  },
  'lead-quiz': {
    title: 'Lead Quiz & Inbox',
    subtitle:
      'Preview your Instagram bio matchmaker quiz and reply to captured WhatsApp leads in one tap.',
  },
  leaderboard: {
    title: 'Team Leaderboard',
    subtitle:
      'Credit every uploaded transformation to your stylists and celebrate your Top Stylist of the Month.',
  },
  'competitor-radar': {
    title: 'Competitor Radar',
    subtitle:
      'Paste 1–2 rival salon bios or reviews to spot pricing gaps and win local clients without discounting.',
  },
  'margin-simulator': {
    title: 'Profit Calculator',
    subtitle:
      'Check your real net profit per chair hour and generate 2 high-margin complimentary value-add bundles.',
  },
  'my-lookbook': {
    title: 'My Public Lookbook',
    subtitle:
      'Manage your saved Supabase portfolio cards, copy your Instagram bio link, and preview WhatsApp bookings.',
  },
  settings: {
    title: 'Brand & Branches',
    subtitle:
      'Save your salon name, city, handle, WhatsApp number, branches, and stylists so every tool auto-fills.',
  },
};

export const OperatingSystemLayout: React.FC<OperatingSystemLayoutProps> = ({
  activeView,
  brandProfile,
  selectedBranch,
  savedCount,
  leadsCount,
  hasBrandSaved,
  hasCreatedCard,
  onBranchChange,
  onSelectView,
  onOpenPublicLookbook,
  onSwitchToMarketing,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const branchOptions = ['All Branches', ...brandProfile.branches];
  const currentMeta = VIEW_META[activeView];

  const handleSelectTool = (view: WorkspaceView) => {
    setDrawerOpen(false);
    onSelectView(view);
  };

  const quickStartSteps: Array<{
    num: string;
    label: string;
    done: boolean;
    target: WorkspaceView;
  }> = [
    {
      num: '1',
      label: 'Set Your Salon Brand',
      done: hasBrandSaved,
      target: 'settings',
    },
    {
      num: '2',
      label: 'Create First Before/After Card',
      done: hasCreatedCard,
      target: 'studio',
    },
    {
      num: '3',
      label: 'Share Your Lead Quiz',
      done: leadsCount > 0,
      target: 'lead-quiz',
    },
  ];

  const renderRightSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6 px-3.5 py-5">
        {/* Group 1: Daily Marketing & Chair */}
        <div>
          <p className="px-3 text-[10px] font-bold tracking-[0.14em] uppercase text-[#7D6267]">
            Daily Chair &amp; Posts
          </p>
          <nav aria-label="Daily marketing tools" className="mt-2.5 space-y-1">
            {DAILY_GROUP.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTool(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-[13px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#C88F98] text-white shadow-[0_8px_18px_rgba(200,143,152,0.35)]'
                      : 'text-[#3D2C30] hover:bg-[#F6EFEA]/85'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-[#C88F98]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Group 2: Growth & Insights */}
        <div className="border-t border-[#B2969B]/50 pt-5">
          <p className="px-3 text-[10px] font-bold tracking-[0.14em] uppercase text-[#7D6267]">
            Leads, Team &amp; Profit
          </p>
          <nav aria-label="Owner strategy tools" className="mt-2.5 space-y-1">
            {STRATEGY_GROUP.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTool(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-full px-3.5 py-2.5 text-left text-[13px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#C88F98] text-white shadow-[0_8px_18px_rgba(200,143,152,0.35)]'
                      : 'text-[#3D2C30] hover:bg-[#F6EFEA]/85'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-[#C88F98]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeKey === 'leads' && leadsCount > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'border border-[#B2969B]/60 bg-[#F6EFEA] text-[#3D2C30]'
                      }`}
                    >
                      {leadsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom compact scope card */}
      <div className="border-t border-[#B2969B]/50 p-4">
        <div className="rounded-[16px] border border-[#B2969B]/70 bg-[#F6EFEA] p-3.5 text-[11px]">
          <p className="font-bold uppercase tracking-[0.08em] text-[#7D6267]">
            Viewing Branch
          </p>
          <p className="mt-1 truncate text-[13px] font-semibold text-[#3D2C30]">
            {selectedBranch}
          </p>
          <p className="mt-0.5 text-[#7D6267]">
            {savedCount} saved post{savedCount === 1 ? '' : 's'} · {leadsCount} lead
            {leadsCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F6EFEA] text-[#3D2C30] flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-[#B2969B]/60 bg-[#F6EFEA]/96 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Salon Brand */}
          <button
            type="button"
            onClick={() => handleSelectTool('overview')}
            className="min-w-0 max-w-[140px] sm:max-w-none font-script text-[24px] sm:text-[30px] leading-none text-[#3D2C30] truncate cursor-pointer text-left"
          >
            {brandProfile.salonName || 'GlowStudio AI'}
          </button>

          {/* Branch Switcher + Return to Website + Drawer trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="relative inline-flex items-center">
              <Building2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#C88F98]" />
              <select
                aria-label="Choose salon branch"
                value={selectedBranch}
                onChange={(e) => onBranchChange(e.target.value)}
                className="max-w-[145px] sm:max-w-none truncate rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 py-1.5 pl-8 pr-6 text-[11px] sm:text-[12px] font-semibold text-[#3D2C30] focus:border-[#C88F98] focus:outline-none cursor-pointer"
              >
                {branchOptions.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onSwitchToMarketing}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#3D2C30] bg-[#3D2C30] px-4 py-1.5 text-[11px] font-semibold tracking-[0.05em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] hover:border-[#C88F98] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              Back to Website
            </button>

            <button
              type="button"
              aria-label="Open studio tools menu"
              onClick={() => setDrawerOpen(true)}
              className="xl:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:bg-[#DEC6CE]/50 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 3-COLUMN WORKSPACE */}
      <div className="flex flex-1 min-w-0 pb-20 lg:pb-0">
        {/* LEFT QUICK-ACTION RAIL */}
        <aside
          aria-label="Quick actions"
          className="hidden lg:flex lg:w-[88px] lg:shrink-0 lg:flex-col lg:items-center lg:gap-2.5 lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] border-r border-[#B2969B]/55 bg-[#E3D2C4]/45 py-5 px-2"
        >
          <button
            type="button"
            title="Website Home"
            onClick={onSwitchToMarketing}
            className="flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold text-[#634B50] hover:bg-[#F6EFEA] hover:text-[#3D2C30] transition-colors cursor-pointer"
          >
            <Home className="h-4 w-4 text-[#C88F98]" />
            <span className="text-center leading-tight">Website</span>
          </button>

          <button
            type="button"
            title="Owner Overview"
            onClick={() => handleSelectTool('overview')}
            className={`flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold transition-all cursor-pointer ${
              activeView === 'overview'
                ? 'bg-[#C88F98] text-white shadow-[0_6px_14px_rgba(200,143,152,0.4)]'
                : 'text-[#634B50] hover:bg-[#F6EFEA] hover:text-[#3D2C30]'
            }`}
          >
            <LayoutDashboard
              className={`h-4 w-4 ${
                activeView === 'overview' ? 'text-white' : 'text-[#C88F98]'
              }`}
            />
            <span className="text-center leading-tight">Home</span>
          </button>

          <button
            type="button"
            title="New Before & After Post"
            onClick={() => handleSelectTool('studio')}
            className={`flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold transition-all cursor-pointer ${
              activeView === 'studio'
                ? 'bg-[#3D2C30] text-[#F6EFEA] shadow-md'
                : 'border border-[#C88F98] bg-[#DEC6CE]/65 text-[#3D2C30] hover:bg-[#C88F98] hover:text-white'
            }`}
          >
            <Plus className="h-5 w-5 stroke-[2.2]" />
            <span className="text-center leading-tight">New Post</span>
          </button>

          <button
            type="button"
            title="Lead Quiz"
            onClick={() => handleSelectTool('lead-quiz')}
            className={`flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold transition-all cursor-pointer ${
              activeView === 'lead-quiz'
                ? 'bg-[#C88F98] text-white shadow-[0_6px_14px_rgba(200,143,152,0.4)]'
                : 'text-[#634B50] hover:bg-[#F6EFEA] hover:text-[#3D2C30]'
            }`}
          >
            <Sparkles
              className={`h-4 w-4 ${
                activeView === 'lead-quiz' ? 'text-white' : 'text-[#C88F98]'
              }`}
            />
            <span className="text-center leading-tight">Quiz</span>
          </button>

          <button
            type="button"
            title="My Saved Lookbook"
            onClick={() => handleSelectTool('my-lookbook')}
            className={`flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold transition-all cursor-pointer ${
              activeView === 'my-lookbook'
                ? 'bg-[#C88F98] text-white shadow-[0_6px_14px_rgba(200,143,152,0.4)]'
                : 'text-[#634B50] hover:bg-[#F6EFEA] hover:text-[#3D2C30]'
            }`}
          >
            <BookOpen
              className={`h-4 w-4 ${
                activeView === 'my-lookbook' ? 'text-white' : 'text-[#C88F98]'
              }`}
            />
            <span className="text-center leading-tight">Lookbook</span>
          </button>
        </aside>

        {/* CENTER WORKSPACE */}
        <main className="w-full max-w-full min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1040px] min-w-0 space-y-6">
            {/* Friendly 3-Step Quick Start Bar */}
            <div className="rounded-[20px] border border-[#B2969B]/65 bg-[#E3D2C4]/40 px-4 py-3.5 sm:px-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#7D6267] whitespace-nowrap">
                  3-Step Quick Start
                </span>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  {quickStartSteps.map((step, idx) => {
                    const isCurrent = activeView === step.target;
                    return (
                      <React.Fragment key={step.num}>
                        <button
                          type="button"
                          onClick={() => handleSelectTool(step.target)}
                          className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-[12px] font-semibold text-left transition-all cursor-pointer ${
                            isCurrent
                              ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-sm'
                              : step.done
                              ? 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30]'
                              : 'border-[#B2969B]/80 bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98]'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              isCurrent
                                ? 'bg-white/25 text-white'
                                : step.done
                                ? 'bg-[#C88F98] text-white'
                                : 'bg-[#DEC6CE] text-[#3D2C30]'
                            }`}
                          >
                            {step.done ? (
                              <Check className="h-3 w-3 stroke-[2.6]" />
                            ) : (
                              step.num
                            )}
                          </span>
                          <span className="sm:whitespace-nowrap break-words">{step.label}</span>
                        </button>
                        {idx < quickStartSteps.length - 1 && (
                          <ArrowRight
                            className="hidden sm:inline h-3.5 w-3.5 shrink-0 text-[#B2969B]"
                            aria-hidden="true"
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Plain-English Tool Header & 1-Line Helper Subtitle */}
            <div className="flex flex-col gap-1 border-b border-[#B2969B]/45 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
                  {currentMeta.title}
                </h1>
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[#634B50]">
                  {currentMeta.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenPublicLookbook}
                className="self-start sm:self-end text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C88F98] hover:text-[#3D2C30] whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Public Grid →
              </button>
            </div>

            {/* Active Tool Body */}
            <div className="min-w-0">{children}</div>
          </div>
        </main>

        {/* RIGHT SIDEBAR (Desktop) */}
        <aside
          aria-label="Salon studio tools"
          className="hidden xl:flex xl:w-[260px] xl:shrink-0 xl:flex-col xl:sticky xl:top-[57px] xl:h-[calc(100vh-57px)] border-l border-[#B2969B]/55 bg-[#DEC6CE]/40 overflow-y-auto"
        >
          {renderRightSidebarContent()}
        </aside>
      </div>

      {/* MOBILE DRAWER */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Salon studio menu"
        >
          <div
            className="fixed inset-0 bg-[#3D2C30]/55 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-[285px] max-w-[86vw] border-l border-[#B2969B] bg-[#DEC6CE] shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#B2969B]/55 px-5 py-4">
              <span className="font-script text-[26px] leading-none text-[#3D2C30]">
                Studio Tools
              </span>
              <button
                type="button"
                aria-label="Close drawer"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderRightSidebarContent()}
          </aside>
        </div>
      )}

      {/* MOBILE BOTTOM QUICK-ACTION BAR */}
      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#B2969B]/70 bg-[#F6EFEA]/97 px-1 py-2 backdrop-blur-md lg:hidden"
      >
        <button
          type="button"
          onClick={onSwitchToMarketing}
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-[#634B50]"
        >
          <Home className="h-4 w-4 text-[#C88F98]" />
          <span>Website</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectTool('overview')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            activeView === 'overview' ? 'text-[#C88F98]' : 'text-[#634B50]'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectTool('studio')}
          className="flex flex-col items-center gap-0.5 text-[10px] font-bold text-[#3D2C30]"
        >
          <span className="flex h-7 w-7 -mt-3 items-center justify-center rounded-full bg-[#C88F98] text-white shadow-md">
            <Plus className="h-4 w-4" />
          </span>
          <span>New</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectTool('lead-quiz')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            activeView === 'lead-quiz' ? 'text-[#C88F98]' : 'text-[#634B50]'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Quiz</span>
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-[#634B50]"
        >
          <Menu className="h-4 w-4 text-[#C88F98]" />
          <span>Tools</span>
        </button>
      </nav>
    </div>
  );
};

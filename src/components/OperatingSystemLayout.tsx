import React, { useState } from 'react';
import {
  Home,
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
  FolderHeart,
  Grid2X2,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { UserProfileAvatar } from './UserProfileAvatar';
import { GreetingBanner } from './GreetingBanner';
import { PWAInstallButton } from './PWAInstallButton';
import {
  TopLeftWorkspaceDock,
  type LastWorkRecord,
} from './TopLeftWorkspaceDock';
import type { SalonAuthUser } from '../lib/supabase';
import type { SalonBrandProfile, WorkspaceView } from '../types';

interface OperatingSystemLayoutProps {
  user: SalonAuthUser;
  activeView: WorkspaceView;
  brandProfile: SalonBrandProfile;
  selectedBranch: string;
  savedCount: number;
  leadsCount: number;
  vaultCount: number;
  lastWork: LastWorkRecord | null;
  hasBrandSaved: boolean;
  hasCreatedCard: boolean;
  onBranchChange: (branch: string) => void;
  onSelectView: (view: WorkspaceView) => void;
  onOpenPublicLookbook: () => void;
  onOpenVault: () => void;
  onSwitchToMarketing: () => void;
  onSignOut: () => void;
  onStartTour: () => void;
  children: React.ReactNode;
}

const DAILY_GROUP: Array<{
  id: WorkspaceView;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'studio',
    label: 'Before & After Posts',
    description: 'Branded collages, captions & Reel scripts in 10s.',
    icon: Camera,
  },
  {
    id: 'virtual-chair',
    label: '360° AI Glow-Up',
    description: 'Full skin, hair, makeup & nail blueprint from one selfie.',
    icon: Palette,
  },
  {
    id: 'empty-chair',
    label: 'Fill Slow Days',
    description: 'WhatsApp broadcasts & Story scripts for open slots.',
    icon: CalendarClock,
  },
  {
    id: 'google-review',
    label: 'Google Review Replies',
    description: 'Warm local SEO replies & weekly Maps posts.',
    icon: Star,
  },
];

const STRATEGY_GROUP: Array<{
  id: WorkspaceView;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'leads';
}> = [
  {
    id: 'lead-quiz',
    label: 'Lead Quiz & Inbox',
    description: 'Instagram bio matchmaker quiz & WhatsApp leads.',
    icon: UserCheck,
    badgeKey: 'leads',
  },
  {
    id: 'leaderboard',
    label: 'Team Leaderboard',
    description: 'Credit transformations & celebrate top stylists.',
    icon: Trophy,
  },
  {
    id: 'competitor-radar',
    label: 'Competitor Radar',
    description: 'Spot rival gaps and win clients without discounts.',
    icon: Radar,
  },
  {
    id: 'margin-simulator',
    label: 'Profit Calculator',
    description: 'Real profit per chair hour & value-add bundles.',
    icon: Calculator,
  },
];

const WORKSPACE_UTIL_GROUP: Array<{
  id: WorkspaceView;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'settings',
    label: 'Brand & Branches',
    description: 'Salon name, city, handle, branches & stylists.',
    icon: Settings,
  },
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
    title: '360° AI Glow-Up Strategy',
    subtitle:
      'Analyze any client portrait to deliver a complete skincare, hair, makeup, and nail makeover blueprint with custom INR package quote.',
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
  user,
  activeView,
  brandProfile,
  selectedBranch,
  savedCount,
  leadsCount,
  vaultCount,
  lastWork,
  hasBrandSaved,
  hasCreatedCard,
  onBranchChange,
  onSelectView,
  onOpenPublicLookbook,
  onOpenVault,
  onSwitchToMarketing,
  onSignOut,
  onStartTour,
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
                  data-tour={
                    item.id === 'studio'
                      ? 'tab-studio-right'
                      : item.id === 'virtual-chair'
                      ? 'tab-glowup-right'
                      : undefined
                  }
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
            {[...STRATEGY_GROUP, ...WORKSPACE_UTIL_GROUP].map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const hasLeadsBadge = 'badgeKey' in item && item.badgeKey === 'leads';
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
                  {hasLeadsBadge && leadsCount > 0 && (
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
      <div className="border-t border-[#B2969B]/50 p-4 space-y-3">
        <PWAInstallButton variant="mobile-menu" className="xl:hidden" />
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

  const renderMobileDrawerContent = () => (
    <div className="flex flex-1 flex-col gap-5 px-4 py-5 pb-8">
      {/* Branch Switcher */}
      <div className="rounded-[18px] border border-[#B2969B]/70 bg-[#F6EFEA] p-3.5">
        <label
          htmlFor="mobile-branch-select"
          className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6267]"
        >
          <Building2 className="h-3.5 w-3.5 text-[#C88F98]" />
          Active Branch
        </label>
        <select
          id="mobile-branch-select"
          value={selectedBranch}
          onChange={(e) => onBranchChange(e.target.value)}
          className="w-full rounded-full border border-[#B2969B] bg-[#DEC6CE]/35 px-4 py-2 text-[13px] font-semibold text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
        >
          {branchOptions.map((branch) => (
            <option key={branch} value={branch}>
              {branch}
            </option>
          ))}
        </select>
      </div>

      {/* Saved Projects Vault & Resume Last Work */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onOpenVault();
          }}
          className="flex w-full items-center justify-between gap-3 rounded-[18px] border border-[#C88F98]/70 bg-[#F6EFEA] px-4 py-3 text-left shadow-xs active:scale-[0.99] cursor-pointer"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DEC6CE]/70 text-[#C88F98]">
              <FolderHeart className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-[#3D2C30]">
                Saved Projects Vault
              </span>
              <span className="block truncate text-[11px] text-[#7D6267]">
                Saved lookbook cards &amp; captured leads
              </span>
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-[#3D2C30] px-2.5 py-0.5 text-[10px] font-bold text-[#F6EFEA] tabular-nums">
            {vaultCount}
          </span>
        </button>

        <PWAInstallButton variant="mobile-menu" />

        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onStartTour();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#B2969B]/80 bg-[#F6EFEA] px-4 py-2.5 text-[12px] font-semibold text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
        >
          <HelpCircle className="h-4 w-4 text-[#C88F98]" />
          Quick Tour
        </button>
      </div>

      {/* Group 1: Daily Chair & Posts (4 Tools) */}
      <div>
        <p className="px-2 text-[10px] font-bold tracking-[0.14em] uppercase text-[#7D6267]">
          Daily Chair &amp; Posts
        </p>
        <nav aria-label="Daily chair and posts tools" className="mt-2 space-y-1.5">
          {DAILY_GROUP.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTool(item.id)}
                className={`flex w-full items-start gap-3 rounded-[16px] px-3.5 py-3 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#C88F98] text-white shadow-[0_8px_18px_rgba(200,143,152,0.35)]'
                    : 'bg-[#F6EFEA]/90 text-[#3D2C30] border border-[#B2969B]/45 hover:border-[#C88F98]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-[#DEC6CE]/60 text-[#C88F98]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold leading-snug">
                    {item.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-[11px] leading-snug ${
                      isActive ? 'text-white/85' : 'text-[#634B50]'
                    }`}
                  >
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Group 2: Leads, Team & Profit (4 Tools) */}
      <div className="border-t border-[#B2969B]/45 pt-4">
        <p className="px-2 text-[10px] font-bold tracking-[0.14em] uppercase text-[#7D6267]">
          Leads, Team &amp; Profit
        </p>
        <nav aria-label="Leads, team and profit tools" className="mt-2 space-y-1.5">
          {STRATEGY_GROUP.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTool(item.id)}
                className={`flex w-full items-start gap-3 rounded-[16px] px-3.5 py-3 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#C88F98] text-white shadow-[0_8px_18px_rgba(200,143,152,0.35)]'
                    : 'bg-[#F6EFEA]/90 text-[#3D2C30] border border-[#B2969B]/45 hover:border-[#C88F98]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-[#DEC6CE]/60 text-[#C88F98]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-bold leading-snug">
                      {item.label}
                    </span>
                    {item.badgeKey === 'leads' && leadsCount > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                          isActive
                            ? 'bg-white/25 text-white'
                            : 'bg-[#DEC6CE]/70 text-[#3D2C30]'
                        }`}
                      >
                        {leadsCount}
                      </span>
                    )}
                  </span>
                  <span
                    className={`mt-0.5 block text-[11px] leading-snug ${
                      isActive ? 'text-white/85' : 'text-[#634B50]'
                    }`}
                  >
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Studio Shortcuts */}
      <div className="border-t border-[#B2969B]/45 pt-4 space-y-2">
        <button
          type="button"
          onClick={() => handleSelectTool('settings')}
          className="flex w-full items-center gap-2.5 rounded-full border border-[#B2969B]/70 bg-[#F6EFEA] px-4 py-2.5 text-[12.5px] font-semibold text-[#3D2C30] cursor-pointer"
        >
          <Settings className="h-4 w-4 text-[#C88F98]" />
          Brand &amp; Branches Settings
        </button>

        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onOpenPublicLookbook();
          }}
          className="flex w-full items-center gap-2.5 rounded-full border border-[#B2969B]/70 bg-[#F6EFEA] px-4 py-2.5 text-[12.5px] font-semibold text-[#3D2C30] cursor-pointer"
        >
          <BookOpen className="h-4 w-4 text-[#C88F98]" />
          View Public Lookbook
        </button>

        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onSwitchToMarketing();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#3D2C30] px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#F6EFEA] cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5" />
          Back to Website
        </button>
      </div>
    </div>
  );

  const isDrawerTriggerHighlighted =
    activeView !== 'overview' &&
    activeView !== 'studio' &&
    activeView !== 'virtual-chair';

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F6EFEA] text-[#3D2C30] flex flex-col">
      {/* SIMPLIFIED MOBILE TOP BAR (< 768px) */}
      <header className="sticky top-0 z-40 border-b border-[#DEC6CE] bg-[#F6EFEA]/96 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0" data-tour="salon-hq-mobile">
            <UserProfileAvatar
              user={user}
              onOpenSettings={() => handleSelectTool('settings')}
              onSignOut={onSignOut}
            />
            <button
              type="button"
              onClick={() => handleSelectTool('overview')}
              className="min-w-0 text-left cursor-pointer"
            >
              <span className="block font-script text-[24px] leading-none text-[#3D2C30] truncate">
                Hi, {user.firstName}!
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Replay Quick Tour"
              onClick={onStartTour}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B2969B]/80 bg-[#F6EFEA] text-[13px] font-bold text-[#3D2C30] hover:border-[#C88F98] hover:bg-[#DEC6CE]/40 transition-colors cursor-pointer"
            >
              ?
            </button>
            <button
              type="button"
              aria-label="Open all studio tools menu"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C88F98] px-4 py-2 text-[12px] font-bold tracking-[0.04em] text-white shadow-[0_6px_16px_rgba(200,143,152,0.4)] hover:bg-[#B37781] active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>Tools</span>
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* DESKTOP & TABLET TOP BAR (md: and up) */}
      <header className="hidden md:block sticky top-0 z-40 border-b border-[#B2969B]/60 bg-[#F6EFEA]/96 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3 px-6 py-3">
          {/* Top-Left User Profile Avatar + Salon Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <UserProfileAvatar
              user={user}
              onOpenSettings={() => handleSelectTool('settings')}
              onSignOut={onSignOut}
            />
            <button
              type="button"
              onClick={() => handleSelectTool('overview')}
              className="min-w-0 cursor-pointer text-left"
            >
              <span className="block font-script text-[28px] leading-none text-[#3D2C30] truncate">
                {brandProfile.salonName || 'LumiGlow AI'}
              </span>
              <span className="block mt-0.5 text-[9px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                LumiGlow AI · Luxury Salon Growth &amp; Marketing OS
              </span>
            </button>
          </div>

          {/* Branch Switcher + Return to Website + Drawer trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative inline-flex items-center">
              <Building2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#C88F98]" />
              <select
                aria-label="Choose salon branch"
                value={selectedBranch}
                onChange={(e) => onBranchChange(e.target.value)}
                className="truncate rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 py-1.5 pl-8 pr-6 text-[12px] font-semibold text-[#3D2C30] focus:border-[#C88F98] focus:outline-none cursor-pointer"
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
              onClick={onStartTour}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#B2969B]/80 bg-[#F6EFEA] px-3.5 py-1.5 text-[11.5px] font-semibold text-[#3D2C30] hover:border-[#C88F98] hover:bg-[#DEC6CE]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#C88F98]" />
              <span>Quick Tour</span>
            </button>

            <PWAInstallButton variant="header" />

            <button
              type="button"
              onClick={onSwitchToMarketing}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3D2C30] bg-[#3D2C30] px-4 py-1.5 text-[11px] font-semibold tracking-[0.05em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] hover:border-[#C88F98] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

      {/* 3-COLUMN WORKSPACE (Desktop intact on md+/lg+/xl+) */}
      <div className="flex flex-1 flex-col lg:flex-row min-w-0">
        {/* EXPANDED TOP-LEFT PROFILE & "CONTINUE YOUR WORK" NAVIGATION STACK */}
        <TopLeftWorkspaceDock
          activeView={activeView}
          lastWork={lastWork}
          vaultCount={vaultCount}
          onNavigateView={handleSelectTool}
          onOpenPublicLookbook={onOpenPublicLookbook}
          onOpenVault={onOpenVault}
        />

        {/* CENTER WORKSPACE */}
        <main className="w-full max-w-full min-w-0 flex-1 overflow-x-hidden px-4 pt-4 pb-24 sm:px-6 md:py-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1040px] min-w-0 space-y-5 md:space-y-6">
            {/* Personalized Greeting & Rotating Salon Punchlines (Desktop/Tablet) */}
            <div className="hidden md:block">
              <GreetingBanner firstName={user.firstName} compact />
            </div>

            {/* Friendly 3-Step Quick Start Bar */}
            <div className="rounded-[20px] border border-[#B2969B]/65 bg-[#E3D2C4]/40 p-4 sm:px-5 sm:py-3.5">
              <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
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
                          <span className="sm:whitespace-nowrap break-words">
                            {step.label}
                          </span>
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
                <h1 className="font-script text-[28px] sm:text-4xl leading-tight break-words text-[#3D2C30]">
                  {currentMeta.title}
                </h1>
                <p className="mt-1 text-[13.5px] sm:text-[14px] leading-[1.55] text-[#634B50]">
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
          data-tour="right-sidebar"
          aria-label="Salon studio tools"
          className="hidden xl:flex xl:w-[260px] xl:shrink-0 xl:flex-col xl:sticky xl:top-[57px] xl:h-[calc(100vh-57px)] border-l border-[#B2969B]/55 bg-[#DEC6CE]/40 overflow-y-auto"
        >
          {renderRightSidebarContent()}
        </aside>
      </div>

      {/* SLIDE-OVER "TOOLS" DRAWER (Full-height on mobile/tablet) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Salon studio tools menu"
        >
          <div
            className="fixed inset-0 bg-[#3D2C30]/55 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[320px] max-w-[90vw] flex-col border-l border-[#B2969B] bg-[#DEC6CE] shadow-2xl overflow-y-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#B2969B]/55 bg-[#DEC6CE]/96 px-5 py-4 backdrop-blur-sm">
              <div className="min-w-0">
                <span className="block font-script text-[26px] leading-none text-[#3D2C30]">
                  LumiGlow Tools
                </span>
                <span className="mt-0.5 block truncate text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6267]">
                  {brandProfile.salonName}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close tools menu"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderMobileDrawerContent()}
          </aside>
        </div>
      )}

      {/* NATIVE MOBILE BOTTOM TAB BAR (< 768px) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-4 border-t border-[#DEC6CE] bg-[#F6EFEA]/97 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-[0_-8px_24px_rgba(61,44,48,0.06)] md:hidden"
      >
        <button
          type="button"
          onClick={() => handleSelectTool('overview')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
            activeView === 'overview' ? 'text-[#C88F98]' : 'text-[#634B50]'
          }`}
        >
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              activeView === 'overview' ? 'bg-[#DEC6CE]/60' : ''
            }`}
          >
            <Home className="h-[18px] w-[18px]" />
          </span>
          <span className="leading-none">Home</span>
        </button>

        <button
          type="button"
          data-tour="tab-studio-mobile"
          onClick={() => handleSelectTool('studio')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
            activeView === 'studio' ? 'text-[#C88F98]' : 'text-[#634B50]'
          }`}
        >
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              activeView === 'studio' ? 'bg-[#DEC6CE]/60' : ''
            }`}
          >
            <Camera className="h-[18px] w-[18px]" />
          </span>
          <span className="leading-none">Before/After</span>
        </button>

        <button
          type="button"
          data-tour="tab-glowup-mobile"
          onClick={() => handleSelectTool('virtual-chair')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
            activeView === 'virtual-chair' ? 'text-[#C88F98]' : 'text-[#634B50]'
          }`}
        >
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              activeView === 'virtual-chair' ? 'bg-[#DEC6CE]/60' : ''
            }`}
          >
            <Palette className="h-[18px] w-[18px]" />
          </span>
          <span className="leading-none">360° Glow-Up</span>
        </button>

        <button
          type="button"
          data-tour="more-tools-mobile"
          onClick={() => setDrawerOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
            isDrawerTriggerHighlighted ? 'text-[#C88F98]' : 'text-[#634B50]'
          }`}
        >
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              isDrawerTriggerHighlighted ? 'bg-[#DEC6CE]/60' : ''
            }`}
          >
            <Grid2X2 className="h-[18px] w-[18px]" />
          </span>
          <span className="leading-none">More Tools</span>
        </button>
      </nav>
    </div>
  );
};

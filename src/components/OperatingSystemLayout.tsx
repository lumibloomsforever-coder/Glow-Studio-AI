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
} from 'lucide-react';
import type { SalonBrandProfile, WorkspaceView } from '../types';

interface OperatingSystemLayoutProps {
  activeView: WorkspaceView;
  brandProfile: SalonBrandProfile;
  selectedBranch: string;
  savedCount: number;
  leadsCount: number;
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
  { id: 'studio', label: 'Before & After Studio', icon: Camera },
  { id: 'virtual-chair', label: 'Virtual Chair Previewer', icon: Palette },
  { id: 'empty-chair', label: 'Empty-Chair Campaigns', icon: CalendarClock },
  { id: 'google-review', label: 'Google Review Autopilot', icon: Star },
];

const STRATEGY_GROUP: Array<{
  id: WorkspaceView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'leads';
}> = [
  {
    id: 'lead-quiz',
    label: 'Lead Quiz & Captured Leads',
    icon: UserCheck,
    badgeKey: 'leads',
  },
  { id: 'leaderboard', label: 'Stylist Leaderboard', icon: Trophy },
  { id: 'competitor-radar', label: 'Competitor Gap Radar', icon: Radar },
  { id: 'margin-simulator', label: 'Margin & Dead-Hour Simulator', icon: Calculator },
  { id: 'settings', label: 'Brand & Branch Settings', icon: Settings },
];

const ALL_VIEW_LABELS: Record<WorkspaceView, string> = {
  overview: 'Owner Overview',
  studio: 'Before & After Studio',
  'virtual-chair': 'Virtual Chair Previewer',
  'empty-chair': 'Empty-Chair Campaigns',
  'google-review': 'Google Review Autopilot',
  'lead-quiz': 'Lead Quiz & Captured Leads',
  leaderboard: 'Stylist Leaderboard',
  'competitor-radar': 'Competitor Gap Radar',
  'margin-simulator': 'Margin & Dead-Hour Simulator',
  'my-lookbook': 'My Public Lookbook',
  settings: 'Brand & Branch Settings',
};

export const OperatingSystemLayout: React.FC<OperatingSystemLayoutProps> = ({
  activeView,
  brandProfile,
  selectedBranch,
  savedCount,
  leadsCount,
  onBranchChange,
  onSelectView,
  onOpenPublicLookbook,
  onSwitchToMarketing,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const branchOptions = ['All Branches', ...brandProfile.branches];

  const handleSelectTool = (view: WorkspaceView) => {
    setDrawerOpen(false);
    onSelectView(view);
  };

  const renderRightSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6 px-3.5 py-5">
        {/* Group 1: Daily Marketing & Chair */}
        <div>
          <p className="px-3 text-[10px] font-bold tracking-[0.14em] uppercase text-[#7D6267]">
            Daily Marketing &amp; Chair
          </p>
          <nav
            aria-label="Daily marketing tools"
            className="mt-2.5 space-y-1"
          >
            {DAILY_GROUP.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTool(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-[12px] font-semibold transition-all cursor-pointer ${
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

        {/* Group 2: Owner Strategy & Intelligence */}
        <div className="border-t border-[#B2969B]/50 pt-5">
          <p className="px-3 text-[10px] font-bold tracking-[0.14em] uppercase text-[#7D6267]">
            Owner Strategy &amp; Intelligence
          </p>
          <nav
            aria-label="Owner strategy and intelligence tools"
            className="mt-2.5 space-y-1"
          >
            {STRATEGY_GROUP.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTool(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-full px-3.5 py-2.5 text-left text-[12px] font-semibold transition-all cursor-pointer ${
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
                          : 'bg-[#F6EFEA] text-[#3D2C30] border border-[#B2969B]/60'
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

      {/* Bottom quick branch summary */}
      <div className="border-t border-[#B2969B]/50 p-4">
        <div className="rounded-[16px] border border-[#B2969B]/70 bg-[#F6EFEA] p-3 text-[11px]">
          <p className="font-bold uppercase tracking-[0.08em] text-[#7D6267]">
            Active Scope
          </p>
          <p className="mt-1 truncate font-semibold text-[#3D2C30]">
            {selectedBranch}
          </p>
          <p className="mt-0.5 text-[#7D6267]">
            {savedCount} lookbook · {leadsCount} leads
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6EFEA] text-[#3D2C30] flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-[#B2969B]/60 bg-[#F6EFEA]/96 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Left: Salon Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => handleSelectTool('overview')}
              className="font-script text-[26px] sm:text-[30px] leading-none text-[#3D2C30] truncate cursor-pointer"
            >
              {brandProfile.salonName || 'GlowStudio AI'}
            </button>
            <span className="hidden md:inline-block h-5 w-[1px] bg-[#B2969B]/60" />
            <span className="hidden md:inline-block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#7D6267] truncate">
              {ALL_VIEW_LABELS[activeView]}
            </span>
          </div>

          {/* Center & Right: Multi-Branch Franchise Switcher + Mode Toggle + Mobile Strategic Menu */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Multi-Branch Franchise Switcher */}
            <div className="relative inline-flex items-center">
              <Building2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#C88F98]" />
              <select
                aria-label="Multi-Branch Franchise Switcher"
                value={selectedBranch}
                onChange={(e) => onBranchChange(e.target.value)}
                className="rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 py-1.5 pl-8 pr-7 text-[11px] sm:text-[12px] font-semibold text-[#3D2C30] focus:border-[#C88F98] focus:outline-none focus:ring-1 focus:ring-[#C88F98] cursor-pointer"
              >
                {branchOptions.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            {/* Mode Toggle Button */}
            <button
              type="button"
              onClick={onSwitchToMarketing}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3D2C30] bg-[#3D2C30] px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.05em] uppercase text-[#F6EFEA] hover:bg-[#C88F98] hover:border-[#C88F98] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Public Marketing Website</span>
              <span className="sm:hidden">Website</span>
            </button>

            {/* Mobile Strategic Sidebar Drawer Trigger */}
            <button
              type="button"
              aria-label="Open strategy & tools menu"
              onClick={() => setDrawerOpen(true)}
              className="xl:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:bg-[#DEC6CE]/50 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 3-COLUMN OPERATING SYSTEM BODY */}
      <div className="flex flex-1 min-h-0 pb-20 lg:pb-0">
        {/* 1) LEFT QUICK-ACTION RAIL (Desktop Slim Vertical Shortcut Dock) */}
        <aside
          aria-label="Quick actions"
          className="hidden lg:flex lg:w-[88px] lg:shrink-0 lg:flex-col lg:items-center lg:gap-3 lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] border-r border-[#B2969B]/55 bg-[#E3D2C4]/45 py-5 px-2"
        >
          <button
            type="button"
            title="Marketing Home"
            onClick={onSwitchToMarketing}
            className="flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold text-[#634B50] hover:bg-[#F6EFEA] hover:text-[#3D2C30] transition-colors cursor-pointer"
          >
            <Home className="h-4 w-4 text-[#C88F98]" />
            <span className="text-center leading-tight">Marketing Home</span>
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
            <span className="text-center leading-tight">Owner Overview</span>
          </button>

          <button
            type="button"
            title="New Transformation"
            onClick={() => handleSelectTool('studio')}
            className={`flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold transition-all cursor-pointer ${
              activeView === 'studio'
                ? 'bg-[#3D2C30] text-[#F6EFEA] shadow-md'
                : 'border border-[#C88F98] bg-[#DEC6CE]/65 text-[#3D2C30] hover:bg-[#C88F98] hover:text-white'
            }`}
          >
            <Plus className="h-5 w-5 stroke-[2.2]" />
            <span className="text-center leading-tight">+ New</span>
          </button>

          <button
            type="button"
            title="Client Lead Quiz"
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
            <span className="text-center leading-tight">Lead Quiz</span>
          </button>

          <button
            type="button"
            title="Public Lookbook"
            onClick={onOpenPublicLookbook}
            className="flex w-full flex-col items-center gap-1 rounded-[16px] px-1 py-2.5 text-[10px] font-semibold text-[#634B50] hover:bg-[#F6EFEA] hover:text-[#3D2C30] transition-colors cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#C88F98]" />
            <span className="text-center leading-tight">Public Lookbook</span>
          </button>
        </aside>

        {/* 2) CENTER WORKSPACE */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1060px]">{children}</div>
        </main>

        {/* 3) RIGHT STRATEGIC SIDEBAR (Desktop Fixed Column) */}
        <aside
          aria-label="Command center modules"
          className="hidden xl:flex xl:w-[274px] xl:shrink-0 xl:flex-col xl:sticky xl:top-[61px] xl:h-[calc(100vh-61px)] border-l border-[#B2969B]/55 bg-[#DEC6CE]/40 overflow-y-auto"
        >
          {renderRightSidebarContent()}
        </aside>
      </div>

      {/* MOBILE/TABLET SLIDE-OVER DRAWER FOR STRATEGIC SIDEBAR */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Command center menu"
        >
          <div
            className="fixed inset-0 bg-[#3D2C30]/55 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-[290px] max-w-[86vw] border-l border-[#B2969B] bg-[#DEC6CE] shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#B2969B]/55 px-5 py-4">
              <span className="font-script text-[26px] leading-none text-[#3D2C30]">
                Command Center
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
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectTool('overview')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold ${
            activeView === 'overview' ? 'text-[#C88F98]' : 'text-[#634B50]'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Overview</span>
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

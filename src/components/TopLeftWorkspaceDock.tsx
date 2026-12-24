import React, { useState } from 'react';
import {
  LayoutDashboard,
  Plus,
  Palette,
  Sparkles,
  CalendarClock,
  BookOpen,
  History,
  FolderHeart,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import type { WorkspaceView } from '../types';

export interface LastWorkRecord {
  view: WorkspaceView;
  label: string;
  updatedAt: string;
}

interface TopLeftWorkspaceDockProps {
  activeView?: WorkspaceView;
  lastWork: LastWorkRecord | null;
  vaultCount: number;
  onNavigateView: (view: WorkspaceView) => void;
  onOpenPublicLookbook: () => void;
  onOpenVault: () => void;
  compactMobileOnly?: boolean;
}

const QUICK_NAV_ITEMS: Array<{
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  view?: WorkspaceView;
  isPublicLookbook?: boolean;
  highlight?: boolean;
}> = [
  { id: 'overview', label: 'Executive Home', icon: LayoutDashboard, view: 'overview' },
  {
    id: 'studio',
    label: '+ New Before/After',
    icon: Plus,
    view: 'studio',
    highlight: true,
  },
  {
    id: 'virtual-chair',
    label: '360° AI Glow-Up',
    icon: Palette,
    view: 'virtual-chair',
  },
  {
    id: 'lead-quiz',
    label: 'Bridal Lead Quiz',
    icon: Sparkles,
    view: 'lead-quiz',
  },
  {
    id: 'empty-chair',
    label: 'Empty-Chair Promos',
    icon: CalendarClock,
    view: 'empty-chair',
  },
  {
    id: 'public-lookbook',
    label: 'Public Bio Lookbook',
    icon: BookOpen,
    isPublicLookbook: true,
  },
];

function formatRelativeTime(iso: string): string {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return 'Just now';
  const diffMin = Math.floor((Date.now() - then) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(then).toLocaleDateString();
}

export const TopLeftWorkspaceDock: React.FC<TopLeftWorkspaceDockProps> = ({
  activeView,
  lastWork,
  vaultCount,
  onNavigateView,
  onOpenPublicLookbook,
  onOpenVault,
  compactMobileOnly = false,
}) => {
  const [expanded, setExpanded] = useState(false);

  const handleQuickClick = (item: (typeof QUICK_NAV_ITEMS)[number]) => {
    setExpanded(false);
    if (item.isPublicLookbook) {
      onOpenPublicLookbook();
    } else if (item.view) {
      onNavigateView(item.view);
    }
  };

  const resumeTarget: WorkspaceView = lastWork?.view ?? 'studio';
  const resumeLabel = lastWork?.label ?? 'Before & After Studio';

  // Tablet / Medium Compact Strip (hidden on <768px phones since all items live in the Tools drawer)
  const mobileBar = (
    <div className="hidden md:block lg:hidden border-b border-[#B2969B]/50 bg-[#E3D2C4]/35 px-4 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigateView(resumeTarget)}
          className="inline-flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[#C88F98]/70 bg-[#F6EFEA] px-3 py-1.5 text-[11px] font-semibold text-[#3D2C30] cursor-pointer"
        >
          <History className="h-3.5 w-3.5 shrink-0 text-[#C88F98]" />
          <span className="truncate">Resume: {resumeLabel}</span>
          <ArrowRight className="h-3 w-3 shrink-0 text-[#C88F98]" />
        </button>

        <button
          type="button"
          onClick={onOpenVault}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#B2969B] bg-[#DEC6CE]/65 px-3 py-1.5 text-[11px] font-semibold text-[#3D2C30] cursor-pointer"
        >
          <FolderHeart className="h-3.5 w-3.5 text-[#C88F98]" />
          Vault
          <span className="rounded-full bg-[#3D2C30] px-1.5 py-0.5 text-[9.5px] font-bold text-[#F6EFEA] tabular-nums leading-none">
            {vaultCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#B2969B]/80 bg-[#F6EFEA] px-2.5 py-1.5 text-[11px] font-semibold text-[#634B50] cursor-pointer"
        >
          Quick Nav
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {QUICK_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.view && activeView === item.view;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleQuickClick(item)}
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-left text-[11.5px] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#C88F98] text-white'
                    : 'border border-[#B2969B]/60 bg-[#F6EFEA] text-[#3D2C30]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? 'text-white' : 'text-[#C88F98]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (compactMobileOnly) {
    return mobileBar;
  }

  return (
    <>
      {mobileBar}

      {/* Desktop Compact Top-Left Navigation & Workspace Dock */}
      <aside
        data-tour="salon-hq-desktop"
        aria-label="Continue your work and quick navigation"
        className="hidden lg:flex lg:w-[244px] lg:shrink-0 lg:flex-col lg:sticky lg:top-[65px] lg:h-[calc(100vh-65px)] border-r border-[#B2969B]/55 bg-[#E3D2C4]/35 px-3.5 py-4 overflow-y-auto space-y-4"
      >
        {/* 1. Continue Your Work Highlight Card */}
        <div className="rounded-[20px] border border-[#C88F98]/70 bg-gradient-to-br from-[#F6EFEA] via-[#DEC6CE]/45 to-[#E3D2C4]/55 p-3.5 shadow-[0_8px_22px_rgba(61,44,48,0.08)]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#C88F98]">
              <History className="h-3 w-3" />
              Continue Your Work
            </span>
            {lastWork && (
              <span className="text-[10px] font-medium text-[#7D6267]">
                {formatRelativeTime(lastWork.updatedAt)}
              </span>
            )}
          </div>
          <p className="mt-1.5 truncate text-[13px] font-bold text-[#3D2C30]">
            {resumeLabel}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#634B50]">
            {lastWork
              ? 'Jump right back to your last opened studio tool.'
              : 'Start your first salon transformation kit.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigateView(resumeTarget)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#C88F98] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-white shadow-[0_6px_16px_rgba(200,143,152,0.4)] hover:bg-[#B37781] transition-colors cursor-pointer"
          >
            Resume
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 2. Saved Projects Vault Button */}
        <button
          type="button"
          onClick={onOpenVault}
          className="group flex w-full items-center justify-between gap-2 rounded-[18px] border border-[#B2969B]/80 bg-[#F6EFEA] px-3.5 py-3 text-left transition-all hover:border-[#C88F98] hover:shadow-sm cursor-pointer"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DEC6CE]/65 text-[#C88F98] group-hover:bg-[#C88F98] group-hover:text-white transition-colors">
              <FolderHeart className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-bold text-[#3D2C30]">
                Saved Projects Vault
              </span>
              <span className="block truncate text-[10.5px] text-[#7D6267]">
                Lookbook &amp; Leads
              </span>
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-[#3D2C30] px-2 py-0.5 text-[10px] font-bold text-[#F6EFEA] tabular-nums">
            {vaultCount}
          </span>
        </button>

        {/* 3. Quick Navigate Stacked Pills */}
        <div className="border-t border-[#B2969B]/45 pt-3.5">
          <p className="px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#7D6267]">
            Quick Navigate
          </p>
          <nav aria-label="Quick navigate" className="mt-2 space-y-1.5">
            {QUICK_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.view && activeView === item.view;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-tour={
                    item.view === 'studio'
                      ? 'tab-studio-quick'
                      : item.view === 'virtual-chair'
                      ? 'tab-glowup-quick'
                      : undefined
                  }
                  onClick={() => handleQuickClick(item)}
                  className={`flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-[12.5px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#C88F98] text-white shadow-[0_6px_16px_rgba(200,143,152,0.38)]'
                      : item.highlight
                      ? 'border border-[#C88F98]/85 bg-[#DEC6CE]/55 text-[#3D2C30] hover:bg-[#C88F98] hover:text-white'
                      : 'text-[#3D2C30] hover:bg-[#F6EFEA]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-white' : 'text-[#C88F98]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* 4. Get Mobile App (PWA Install) */}
        <div className="mt-auto border-t border-[#B2969B]/45 pt-3.5">
          <PWAInstallButton variant="dock" />
        </div>
      </aside>
    </>
  );
};

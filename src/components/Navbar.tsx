import React, { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import type { AppMode, MarketingPage } from '../types';

interface NavbarProps {
  mode: AppMode;
  activePage: MarketingPage;
  onModeChange: (mode: AppMode) => void;
  onSelectPage: (page: MarketingPage) => void;
  onOpenDashboard: () => void;
}

const NAV_LINKS: Array<{ id: MarketingPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'lookbook', label: 'Public Lookbook' },
];

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  activePage,
  onModeChange,
  onSelectPage,
  onOpenDashboard,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (page: MarketingPage) => {
    setMobileOpen(false);
    onSelectPage(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#B2969B]/60 bg-[#F6EFEA]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        {/* Left: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-script text-[30px] sm:text-[32px] leading-none text-[#3D2C30] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88F98] rounded-sm"
        >
          GlowStudio AI
        </button>

        {/* Center: Mode toggle pill (desktop) */}
        <div
          role="group"
          aria-label="Switch between marketing website and salon workspace"
          className="hidden xl:inline-flex items-center rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 p-1"
        >
          <button
            type="button"
            onClick={() => onModeChange('marketing')}
            className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.05em] uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'marketing'
                ? 'bg-[#3D2C30] text-[#F6EFEA] shadow-sm'
                : 'text-[#634B50] hover:text-[#3D2C30]'
            }`}
          >
            Marketing Site
          </button>
          <button
            type="button"
            onClick={() => onModeChange('workspace')}
            className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.05em] uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'workspace'
                ? 'bg-[#C88F98] text-white shadow-sm'
                : 'text-[#634B50] hover:text-[#3D2C30]'
            }`}
          >
            Salon App Workspace
          </button>
        </div>

        {/* Center-Right: Public site nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-[13px] font-medium tracking-[0.04em] text-[#634B50]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#C88F98] after:transition-all after:duration-200 cursor-pointer ${
                  isActive
                    ? 'font-semibold text-[#3D2C30] after:w-full'
                    : 'text-[#634B50] hover:text-[#3D2C30] after:w-0 hover:after:w-full'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Primary Warm Blush Rose CTA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenDashboard}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C88F98] px-5 py-2.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.38)] transition-all duration-150 hover:bg-[#B37781] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D2C30] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EFEA]"
          >
            Open Salon Dashboard
            <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.2]" />
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#B2969B] text-[#3D2C30] hover:bg-[#DEC6CE]/50 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Tablet subtle toggle bar (visible on lg only where xl toggle is hidden) */}
      <div className="hidden lg:flex xl:hidden justify-center border-t border-[#B2969B]/35 bg-[#E3D2C4]/30 py-1.5">
        <div className="inline-flex items-center rounded-full border border-[#B2969B] bg-[#F6EFEA] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('marketing')}
            className={`rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer ${
              mode === 'marketing'
                ? 'bg-[#3D2C30] text-[#F6EFEA]'
                : 'text-[#634B50]'
            }`}
          >
            Marketing Site
          </button>
          <button
            type="button"
            onClick={() => onModeChange('workspace')}
            className={`rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer ${
              mode === 'workspace'
                ? 'bg-[#C88F98] text-white'
                : 'text-[#634B50]'
            }`}
          >
            Salon App Workspace
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#B2969B]/50 bg-[#F6EFEA] px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 p-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onModeChange('marketing');
              }}
              className={`rounded-full py-2 text-[11px] font-semibold uppercase tracking-[0.05em] cursor-pointer ${
                mode === 'marketing'
                  ? 'bg-[#3D2C30] text-[#F6EFEA]'
                  : 'text-[#634B50]'
              }`}
            >
              Marketing Site
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onModeChange('workspace');
              }}
              className={`rounded-full py-2 text-[11px] font-semibold uppercase tracking-[0.05em] cursor-pointer ${
                mode === 'workspace'
                  ? 'bg-[#C88F98] text-white'
                  : 'text-[#634B50]'
              }`}
            >
              Salon App Workspace
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`rounded-full px-4 py-2.5 text-left text-[14px] font-medium transition-colors cursor-pointer ${
                  activePage === link.id
                    ? 'bg-[#DEC6CE]/60 font-semibold text-[#3D2C30]'
                    : 'text-[#3D2C30] hover:bg-[#DEC6CE]/35'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenDashboard();
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#C88F98] px-5 py-3 text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] hover:bg-[#B37781] transition-colors cursor-pointer"
          >
            Open Salon Dashboard
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </header>
  );
};

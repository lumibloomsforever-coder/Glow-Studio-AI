import React, { useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';
import { UserProfileAvatar } from './UserProfileAvatar';
import { PWAInstallButton } from './PWAInstallButton';
import type { SalonAuthUser } from '../lib/supabase';
import type { MarketingPage } from '../types';

interface NavbarProps {
  user: SalonAuthUser;
  activePage: MarketingPage;
  onSelectPage: (page: MarketingPage) => void;
  onOpenStudio: () => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
}

const NAV_LINKS: Array<{ id: MarketingPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Why LumiGlow' },
  { id: 'lookbook', label: 'Live Lookbook' },
  { id: 'pricing', label: 'Pricing' },
];

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activePage,
  onSelectPage,
  onOpenStudio,
  onOpenSettings,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (page: MarketingPage) => {
    setMobileOpen(false);
    onSelectPage(page);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#B2969B]/55 bg-[#F6EFEA]/96 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 sm:gap-6 px-4 py-3.5 sm:px-6 sm:py-4">
        {/* Top-Left User Profile Avatar + Brand Wordmark */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <UserProfileAvatar
            user={user}
            onOpenSettings={onOpenSettings}
            onSignOut={onSignOut}
          />
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88F98] rounded-sm"
          >
            <span className="block font-script text-[26px] sm:text-[32px] leading-none text-[#3D2C30]">
              LumiGlow AI
            </span>
            <span className="hidden sm:block mt-0.5 text-[9px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
              Luxury Salon Growth &amp; Marketing OS
            </span>
          </button>
        </div>

        {/* 4 Clean Desktop Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[14px] font-medium tracking-[0.03em] text-[#634B50]"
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

        {/* Install App + Single Warm Blush Rose CTA */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-6 py-2.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_22px_rgba(200,143,152,0.4)] transition-all duration-150 hover:bg-[#B37781] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D2C30] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EFEA]"
          >
            Open Salon Studio
            <ArrowRight className="h-3.5 w-3.5 stroke-[2.2]" />
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#B2969B] text-[#3D2C30] hover:bg-[#DEC6CE]/50 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#B2969B]/50 bg-[#F6EFEA] px-5 py-4 space-y-3">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className={`rounded-full px-4 py-2.5 text-left text-[15px] font-medium transition-colors cursor-pointer ${
                  activePage === link.id
                    ? 'bg-[#DEC6CE]/60 font-semibold text-[#3D2C30]'
                    : 'text-[#3D2C30] hover:bg-[#DEC6CE]/35'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <PWAInstallButton variant="mobile-menu" />

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenStudio();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C88F98] px-5 py-3 text-[12px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] hover:bg-[#B37781] transition-colors cursor-pointer"
          >
            Open Salon Studio
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </header>
  );
};

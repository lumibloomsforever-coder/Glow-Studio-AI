import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onTryStudio: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onTryStudio }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Live Studio', href: '#live-studio' },
    { label: 'Client Lookbook', href: '#client-lookbook' },
  ];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#B2969B]/60 bg-[#F6EFEA]/94 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Retro Brush-Script Brand Wordmark */}
        <a
          href="#top"
          className="font-script text-[32px] leading-none text-[#3D2C30] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88F98] rounded-sm"
        >
          GlowStudio AI
        </a>

        {/* Zone 2: Clean Josefin Sans Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[14px] font-medium tracking-[0.04em] text-[#634B50]"
        >
          {navLinks.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => handleNavClick(link.href)}
              className="relative py-1 text-[#634B50] hover:text-[#3D2C30] transition-colors whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#C88F98] after:transition-all after:duration-200 hover:after:w-full cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Warm Blush Rose CTA */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={onTryStudio}
            className="rounded-full bg-[#C88F98] px-6 py-2.5 text-[13px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] transition-all duration-150 hover:bg-[#B37781] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D2C30] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EFEA]"
          >
            Try Free Studio
          </button>
        </div>

        {/* Mobile menu trigger */}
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
        <div className="md:hidden border-t border-[#B2969B]/50 bg-[#F6EFEA] px-6 py-4">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => handleNavClick(link.href)}
                className="py-2 text-left text-[15px] font-medium tracking-[0.03em] text-[#3D2C30] hover:text-[#C88F98] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onTryStudio();
              }}
              className="mt-2 rounded-full bg-[#C88F98] px-5 py-3 text-center text-[13px] font-semibold tracking-[0.06em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.35)] hover:bg-[#B37781] transition-colors cursor-pointer"
            >
              Try Free Studio
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

import React, { useEffect, useId, useRef, useState } from 'react';
import { Settings, LogOut, LogIn, Sparkles } from 'lucide-react';
import type { SalonAuthUser } from '../lib/supabase';

interface UserProfileAvatarProps {
  user: SalonAuthUser;
  onOpenSettings: () => void;
  onSignOut: () => void;
}

const AvatarEmblem: React.FC<{ initials: string; size?: 'sm' | 'md' }> = ({
  initials,
  size = 'md',
}) => {
  const gradId = useId();
  const dimensions =
    size === 'sm' ? 'h-10 w-10 text-[13px]' : 'h-10 w-10 sm:h-11 sm:w-11 text-[13px] sm:text-[14px]';

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ring-2 ring-[#C88F98] ring-offset-2 ring-offset-[#F6EFEA] shadow-[0_6px_16px_rgba(200,143,152,0.35)] ${dimensions}`}
    >
      {/* Decorative botanical monogram gradient background */}
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="h-full w-full rounded-full"
      >
        <defs>
          <radialGradient id={gradId} cx="32%" cy="28%" r="76%">
            <stop offset="0%" stopColor="#F6EFEA" />
            <stop offset="38%" stopColor="#DEC6CE" />
            <stop offset="78%" stopColor="#C88F98" />
            <stop offset="100%" stopColor="#7C4E56" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill={`url(#${gradId})`} />
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="#F6EFEA"
          strokeOpacity="0.65"
          strokeWidth="1.2"
          strokeDasharray="2.5 2.5"
        />
        {/* Delicate 4-petal botanical accents */}
        <path
          d="M32 6 C35 12, 35 16, 32 19 C29 16, 29 12, 32 6 Z"
          fill="#F6EFEA"
          fillOpacity="0.45"
        />
        <path
          d="M32 58 C35 52, 35 48, 32 45 C29 48, 29 52, 32 58 Z"
          fill="#F6EFEA"
          fillOpacity="0.45"
        />
        <path
          d="M6 32 C12 29, 16 29, 19 32 C16 35, 12 35, 6 32 Z"
          fill="#F6EFEA"
          fillOpacity="0.45"
        />
        <path
          d="M58 32 C52 29, 48 29, 45 32 C48 35, 52 35, 58 32 Z"
          fill="#F6EFEA"
          fillOpacity="0.45"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-bold tracking-[0.06em] text-[#3D2C30] drop-shadow-[0_1px_1px_rgba(246,239,234,0.85)]">
        {initials}
      </span>
    </span>
  );
};

export const UserProfileAvatar: React.FC<UserProfileAvatarProps> = ({
  user,
  onOpenSettings,
  onSignOut,
}) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={`Open profile menu for ${user.fullName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="group inline-flex items-center justify-center rounded-full p-0.5 transition-transform duration-150 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D2C30] cursor-pointer"
      >
        <AvatarEmblem initials={user.initials} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Member profile"
          className="absolute left-0 top-[calc(100%+12px)] z-50 w-[276px] max-w-[calc(100vw-2rem)] rounded-[22px] border border-[#B2969B] bg-[#F6EFEA] p-4 shadow-[0_20px_50px_rgba(61,44,48,0.2)] ring-1 ring-[#DEC6CE]"
        >
          {/* User Identity Card */}
          <div className="flex items-center gap-3 border-b border-[#B2969B]/45 pb-3.5">
            <AvatarEmblem initials={user.initials} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-bold text-[#3D2C30]">
                {user.fullName}
              </p>
              <p className="truncate text-[12px] font-medium text-[#C88F98]">
                {user.salonName}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#7D6267]">
                {user.email || (user.isGuest ? 'Guest Preview Session' : '')}
              </p>
            </div>
          </div>

          {user.isGuest && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#DEC6CE] bg-[#DEC6CE]/35 px-3 py-2 text-[11px] font-medium text-[#634B50]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C88F98]" />
              <span>Previewing as Guest Stylist</span>
            </div>
          )}

          {/* Actions */}
          <div className="mt-3 space-y-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenSettings();
              }}
              className="flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-[#3D2C30] transition-colors hover:bg-[#DEC6CE]/55 cursor-pointer"
            >
              <Settings className="h-4 w-4 text-[#C88F98]" />
              Salon Brand Settings
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-[#7A1828] transition-colors hover:bg-[#DEC6CE]/55 cursor-pointer"
            >
              {user.isGuest ? (
                <>
                  <LogIn className="h-4 w-4 text-[#C88F98]" />
                  Sign In / Create Pass
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4 text-[#9B1B30]" />
                  Sign Out
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Palette,
  CalendarCheck2,
  Camera,
  TrendingUp,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import salonMoodboardArch from '../assets/images/salon_moodboard_arch_1798111044431.jpg';
import bridalAfterThumb from '../assets/images/bridal_after_1798054473958.jpg';
import balayageAfterThumb from '../assets/images/balayage_after_1798054474237.jpg';
import { PWAInstallButton } from './PWAInstallButton';
import {
  signInSalonMember,
  signUpSalonMember,
  isSupabaseConfigured,
  type SalonAuthUser,
} from '../lib/supabase';

interface SalonMemberPassProps {
  onAuthenticated: (user: SalonAuthUser) => void;
  onGuestAccess: () => void;
}

type AuthTab = 'signup' | 'signin';

export const SalonMemberPass: React.FC<SalonMemberPassProps> = ({
  onAuthenticated,
  onGuestAccess,
}) => {
  const [activeTab, setActiveTab] = useState<AuthTab>('signup');
  const [fullName, setFullName] = useState('');
  const [salonName, setSalonName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const [activePreview, setActivePreview] = useState<'lead' | 'reel' | 'revenue' | null>(null);

  const VALUE_PILLARS = [
    {
      icon: Sparkles,
      title: '10-Second Social Kits:',
      desc: 'Turn chair photos into branded collages, Reel scripts & local hashtags.',
    },
    {
      icon: Palette,
      title: 'In-Chair Shade Previews:',
      desc: 'Help hesitant clients say yes to hair color & bridal upgrades.',
    },
    {
      icon: CalendarCheck2,
      title: '24/7 Lead & Slot Engine:',
      desc: 'Capture bridal WhatsApp leads and fill slow weekday chairs.',
    },
  ];

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorMessage(null);
    setConfirmationEmail(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setConfirmationEmail(null);
    setIsSubmitting(true);

    try {
      if (activeTab === 'signup') {
        const result = await signUpSalonMember({
          fullName,
          salonName,
          email,
          password,
        });

        if (result.error) {
          setErrorMessage(result.error);
          return;
        }

        if (result.needsEmailConfirmation) {
          setConfirmationEmail(email.trim().toLowerCase());
          return;
        }

        if (result.user) {
          onAuthenticated(result.user);
        } else {
          setErrorMessage(
            'Your account was created, but we could not start your session. Please try signing in.'
          );
        }
      } else {
        const result = await signInSalonMember({ email, password });
        if (result.error) {
          setErrorMessage(result.error);
          return;
        }
        if (result.user) {
          onAuthenticated(result.user);
        } else {
          setErrorMessage('Sign in failed. Please check your credentials and try again.');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F6EFEA] text-[#3D2C30]">
      {/* Soft Champagne Linen ambient bands */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full bg-[#E3D2C4]/70 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-[460px] w-[460px] rounded-full bg-[#DEC6CE]/55 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              'radial-gradient(#B2969B 0.7px, transparent 0.7px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1220px] flex-col justify-center px-5 pb-10 pt-5 sm:px-8 lg:py-8">
        {/* Top Utility Bar with Install App */}
        <div className="mb-6 flex items-center justify-end">
          <PWAInstallButton variant="header" />
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-12">
          {/* LEFT COLUMN: Catchy Brief, 3-Pillar Value Prop & Salon Suite Sneak Peek */}
          <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#B2969B]">
              <span className="h-px w-7 bg-[#C88F98]" aria-hidden="true" />
              The Salon Member Pass
              <span className="h-px w-7 bg-[#C88F98]" aria-hidden="true" />
            </p>

            <h1 className="mt-2.5 font-script text-[52px] sm:text-[64px] leading-[0.95] tracking-[-0.01em] text-[#3D2C30]">
              LumiGlow AI
            </h1>
            <p className="mt-1 text-[11px] font-bold tracking-[0.16em] uppercase text-[#C88F98]">
              Luxury Salon Growth &amp; Marketing OS
            </p>

            <p className="mt-2.5 max-w-[500px] text-[16px] sm:text-[18px] font-semibold leading-[1.45] text-[#3D2C30]">
              The AI Growth &amp; Marketing Suite Built for Salons, Spas &amp; Bridal Studios.
            </p>

            {/* 3 Clean Scannable Value Pillars */}
            <ul className="mt-4 w-full max-w-[520px] space-y-2.5 text-left">
              {VALUE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <li
                    key={pillar.title}
                    className="flex items-start gap-3 rounded-2xl border border-[#B2969B]/45 bg-[#F6EFEA]/75 px-3.5 py-2.5 backdrop-blur-xs transition-colors hover:border-[#C88F98]/80 hover:bg-[#F6EFEA]"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DEC6CE]/65 text-[#C88F98] ring-1 ring-[#C88F98]/35">
                      <Icon className="h-3.5 w-3.5 stroke-[2.2]" />
                    </span>
                    <p className="text-[13px] sm:text-[13.5px] leading-[1.45] text-[#634B50]">
                      <span className="font-bold text-[#3D2C30]">{pillar.title}</span>{' '}
                      {pillar.desc}
                    </p>
                  </li>
                );
              })}
            </ul>

            {/* Interactive Arched Editorial Salon Moodboard & Live Product Sneak Peek */}
            <div className="relative mt-7 w-full max-w-[340px] sm:max-w-[390px] lg:ml-6">
              <div className="vintage-double-frame shape-arch bg-[#E3D2C4]/75 p-2.5 shadow-[0_24px_56px_rgba(61,44,48,0.16)]">
                <div className="relative aspect-[3/4] w-full shape-arch overflow-hidden bg-[#E3D2C4]">
                  {/* Editorial Beauty Salon Moodboard Photo */}
                  <img
                    src={salonMoodboardArch}
                    alt="Warm luxury beauty salon vanity with champagne linen, blush rose pigment swatches, and brass hand mirror"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03]"
                  />

                  {/* Subtle Champagne Linen & Ballet Slipper atmosphere wash */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(227,210,196,0.28) 0%, rgba(222,198,206,0.12) 48%, rgba(61,44,48,0.24) 100%)',
                    }}
                  />

                  {/* Subtle Sneak Peek Caption inside arch base */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                    <span className="rounded-full border border-[#F6EFEA]/65 bg-[#3D2C30]/55 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F6EFEA] backdrop-blur-md">
                      Salon Suite Sneak Peek
                    </span>
                  </div>
                </div>
              </div>

              {/* 1. Top-Left Floating Glassmorphic Card: New Bridal Quiz Lead */}
              <button
                type="button"
                onClick={() =>
                  setActivePreview((prev) => (prev === 'lead' ? null : 'lead'))
                }
                onMouseEnter={() => setActivePreview('lead')}
                onMouseLeave={() => setActivePreview(null)}
                className={`animate-float-gentle absolute left-1 sm:-left-9 top-[12%] z-20 w-[212px] sm:w-[238px] rounded-2xl border bg-[#F6EFEA]/88 p-3 text-left shadow-[0_14px_34px_rgba(61,44,48,0.16)] backdrop-blur-md transition-all duration-200 cursor-pointer ${
                  activePreview === 'lead'
                    ? 'scale-[1.04] border-[#C88F98] bg-[#F6EFEA]/96'
                    : 'border-white/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#3D2C30]">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C88F98] text-white">
                      <Sparkles className="h-2.5 w-2.5 stroke-[2.4]" />
                    </span>
                    New Bridal Quiz Lead
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#3A8F5E] ring-4 ring-[#3A8F5E]/20" />
                </div>
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#DEC6CE]/80 bg-[#DEC6CE]/35 px-2 py-1.5">
                  <img
                    src={bridalAfterThumb}
                    alt=""
                    className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-[#C88F98]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10.5px] font-semibold leading-tight text-[#3D2C30]">
                      Rhea K. • Bridal Glow Package
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#2E754C]">
                      <MessageCircle className="h-2.5 w-2.5" />
                      WhatsApp Ready
                    </p>
                  </div>
                </div>
              </button>

              {/* 2. Center-Right Floating Glassmorphic Card: Instant Reel & Caption Ready */}
              <button
                type="button"
                onClick={() =>
                  setActivePreview((prev) => (prev === 'reel' ? null : 'reel'))
                }
                onMouseEnter={() => setActivePreview('reel')}
                onMouseLeave={() => setActivePreview(null)}
                className={`animate-float-gentle-delay absolute right-1 sm:-right-10 top-[42%] z-20 w-[206px] sm:w-[228px] rounded-2xl border bg-[#F6EFEA]/88 p-2.5 text-left shadow-[0_14px_34px_rgba(61,44,48,0.16)] backdrop-blur-md transition-all duration-200 cursor-pointer ${
                  activePreview === 'reel'
                    ? 'scale-[1.04] border-[#C88F98] bg-[#F6EFEA]/96'
                    : 'border-white/75'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#3D2C30]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3D2C30] text-[#F6EFEA]">
                    <Camera className="h-2.5 w-2.5 stroke-[2.2]" />
                  </span>
                  <span className="truncate">Instant Reel &amp; Caption Ready</span>
                </div>

                <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#B2969B]/45 bg-white/65 p-1.5">
                  <img
                    src={balayageAfterThumb}
                    alt=""
                    className="h-12 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-script text-[14px] leading-none text-[#3D2C30] truncate">
                      Maison Kaur
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-[#DEC6CE]/85" />
                    <div className="h-1.5 w-3/4 rounded-full bg-[#E3D2C4]" />
                    <span className="inline-block rounded-full bg-[#C88F98] px-2 py-0.5 text-[9.5px] font-bold tracking-[0.02em] text-white">
                      +2.6x Profile Saves
                    </span>
                  </div>
                </div>
              </button>

              {/* 3. Bottom-Left Floating Glassmorphic Card: Tuesday Dead-Hours Filled */}
              <button
                type="button"
                onClick={() =>
                  setActivePreview((prev) => (prev === 'revenue' ? null : 'revenue'))
                }
                onMouseEnter={() => setActivePreview('revenue')}
                onMouseLeave={() => setActivePreview(null)}
                className={`animate-float-gentle-slow absolute left-1 sm:-left-7 bottom-[11%] z-20 w-[218px] sm:w-[244px] rounded-2xl border bg-[#F6EFEA]/90 p-3 text-left shadow-[0_14px_34px_rgba(61,44,48,0.16)] backdrop-blur-md transition-all duration-200 cursor-pointer ${
                  activePreview === 'revenue'
                    ? 'scale-[1.04] border-[#C88F98] bg-[#F6EFEA]/96'
                    : 'border-white/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#3D2C30]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DEC6CE] text-[#3D2C30]">
                      <TrendingUp className="h-2.5 w-2.5 stroke-[2.4] text-[#C88F98]" />
                    </span>
                    Tuesday Dead-Hours Filled
                  </span>
                </div>

                {/* Mini SVG Sparkline Chart */}
                <div className="mt-1.5 h-8 w-full">
                  <svg
                    viewBox="0 0 180 34"
                    className="h-full w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="passSparkFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C88F98" stopOpacity="0.42" />
                        <stop offset="100%" stopColor="#C88F98" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M2 29 C22 28, 34 21, 52 22 C70 23, 82 14, 102 15 C120 16, 134 7, 152 8 C163 9, 170 4, 178 3 L178 33 L2 33 Z"
                      fill="url(#passSparkFill)"
                    />
                    <path
                      d="M2 29 C22 28, 34 21, 52 22 C70 23, 82 14, 102 15 C120 16, 134 7, 152 8 C163 9, 170 4, 178 3"
                      fill="none"
                      stroke="#C88F98"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <circle cx="178" cy="3" r="3" fill="#3D2C30" stroke="#F6EFEA" strokeWidth="1.5" />
                  </svg>
                </div>

                <p className="mt-1 text-[11px] font-bold leading-tight text-[#3D2C30]">
                  +₹18,000{' '}
                  <span className="font-medium text-[#634B50]">
                    Extra Weekly Chair Revenue
                  </span>
                </p>
              </button>
            </div>
          </section>

          {/* RIGHT COLUMN: Scalloped Vintage Invitation Card */}
          <section className="mx-auto w-full max-w-[490px]">
            <div className="vintage-scallop-card rounded-[30px] border border-[#B2969B] bg-[#DEC6CE]/60 p-5 sm:p-8 shadow-[0_24px_60px_rgba(61,44,48,0.13)] backdrop-blur-xs">
              {/* Invitation Monogram Header */}
              <div className="text-center">
                <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C88F98] bg-[#F6EFEA] ring-2 ring-[#C88F98]/40 ring-offset-2 ring-offset-[#DEC6CE]/40">
                  <span className="font-script text-[20px] leading-none text-[#3D2C30]">
                    G
                  </span>
                </div>
                <h2 className="mt-3 font-script text-[32px] sm:text-[36px] leading-tight text-[#3D2C30]">
                  {activeTab === 'signup'
                    ? 'Claim Your Studio Pass'
                    : 'Welcome Back, Artist'}
                </h2>
                <p className="mt-1 text-[13px] text-[#634B50]">
                  {activeTab === 'signup'
                    ? 'Create your salon pass to save lookbooks, leads & branch settings.'
                    : 'Sign in to resume where you left off behind the chair.'}
                </p>
              </div>

              {/* Tab Switcher */}
              <div
                role="tablist"
                aria-label="Member access mode"
                className="mt-6 grid grid-cols-2 gap-1.5 rounded-full border border-[#B2969B]/80 bg-[#F6EFEA]/85 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'signup'}
                  onClick={() => switchTab('signup')}
                  className={`rounded-full px-2.5 py-2.5 text-[11px] sm:text-[12px] font-semibold tracking-[0.03em] transition-all cursor-pointer leading-tight ${
                    activeTab === 'signup'
                      ? 'bg-[#C88F98] text-white shadow-[0_6px_16px_rgba(200,143,152,0.42)]'
                      : 'text-[#634B50] hover:text-[#3D2C30]'
                  }`}
                >
                  Create Salon Pass (Sign Up)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'signin'}
                  onClick={() => switchTab('signin')}
                  className={`rounded-full px-2.5 py-2.5 text-[11px] sm:text-[12px] font-semibold tracking-[0.03em] transition-all cursor-pointer leading-tight ${
                    activeTab === 'signin'
                      ? 'bg-[#C88F98] text-white shadow-[0_6px_16px_rgba(200,143,152,0.42)]'
                      : 'text-[#634B50] hover:text-[#3D2C30]'
                  }`}
                >
                  Member Sign In
                </button>
              </div>

              {/* Error Alert */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#9B1B30]/30 bg-[#F6EFEA] px-4 py-3 text-[13px] leading-[1.45] text-[#7A1828]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9B1B30]" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Email Confirmation Success State */}
              {confirmationEmail && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#C88F98] bg-[#F6EFEA] px-4 py-3.5 text-[13px] leading-[1.5] text-[#3D2C30]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C88F98]" />
                  <div>
                    <p className="font-semibold">Check your inbox to verify</p>
                    <p className="mt-0.5 text-[#634B50]">
                      We sent a confirmation link to{' '}
                      <span className="font-semibold text-[#3D2C30]">
                        {confirmationEmail}
                      </span>
                      . Once confirmed, switch to Member Sign In to enter your studio.
                    </p>
                  </div>
                </div>
              )}

              {/* Auth Form */}
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {activeTab === 'signup' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pass-full-name"
                        className="block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#3D2C30]"
                      >
                        Your Full Name
                      </label>
                      <input
                        id="pass-full-name"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={80}
                        placeholder="Rhea Kaur"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#B2969B] bg-[#F6EFEA] px-3.5 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-2 focus:ring-[#C88F98]/30"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pass-salon-name"
                        className="block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#3D2C30]"
                      >
                        Salon Name
                      </label>
                      <input
                        id="pass-salon-name"
                        type="text"
                        autoComplete="organization"
                        required
                        maxLength={80}
                        placeholder="Maison Kaur Studio"
                        value={salonName}
                        onChange={(e) => setSalonName(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#B2969B] bg-[#F6EFEA] px-3.5 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-2 focus:ring-[#C88F98]/30"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="pass-email"
                    className="block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#3D2C30]"
                  >
                    Email Address
                  </label>
                  <input
                    id="pass-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@yoursalon.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#B2969B] bg-[#F6EFEA] px-3.5 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-2 focus:ring-[#C88F98]/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pass-password"
                    className="block text-[11px] font-semibold tracking-[0.1em] uppercase text-[#3D2C30]"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="pass-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={
                        activeTab === 'signup' ? 'new-password' : 'current-password'
                      }
                      required
                      minLength={6}
                      placeholder={
                        activeTab === 'signup'
                          ? 'At least 6 characters'
                          : 'Enter your password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#B2969B] bg-[#F6EFEA] py-2.5 pl-3.5 pr-11 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-2 focus:ring-[#C88F98]/30"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#7D6267] hover:text-[#3D2C30] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#C88F98] px-6 py-3 text-[13px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_12px_28px_rgba(200,143,152,0.45)] transition-all hover:bg-[#B37781] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D2C30] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DEC6CE]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {activeTab === 'signup'
                        ? 'Issuing Salon Pass...'
                        : 'Unlocking Studio...'}
                    </>
                  ) : (
                    <>
                      {activeTab === 'signup'
                        ? 'Create Salon Pass'
                        : 'Enter My Studio'}
                      <ArrowRight className="h-4 w-4 stroke-[2.2]" />
                    </>
                  )}
                </button>
              </form>

              {!isSupabaseConfigured && (
                <p className="mt-4 text-center text-[12px] leading-[1.45] text-[#634B50]">
                  Member accounts require Supabase credentials. You can preview the
                  entire studio immediately below.
                </p>
              )}

              <p className="mt-4 text-center text-[11px] tracking-[0.06em] uppercase text-[#7D6267]">
                Secured by Supabase Auth · Returning members auto-enter
              </p>
            </div>

            {/* Subtle Guest Preview Action Below Card */}
            <div className="mt-5 flex flex-col items-center">
              <button
                type="button"
                onClick={onGuestAccess}
                className="group inline-flex items-center gap-2 rounded-full border border-[#B2969B]/75 bg-transparent px-5 py-2 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#634B50] transition-all hover:border-[#C88F98] hover:bg-[#DEC6CE]/35 hover:text-[#3D2C30] cursor-pointer"
              >
                Explore Guest Preview
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

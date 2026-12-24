import React, { useEffect, useState } from 'react';

interface GreetingBannerProps {
  firstName: string;
  compact?: boolean;
}

const SALON_PUNCHLINES = [
  "Empty chairs don't pay rent — let's fill today's slots.",
  'Your best bridal work deserves more than a dusty camera roll.',
  "Ready to turn today's transformations into tomorrow's bookings?",
  'Warning: May cause sudden spikes in Instagram DMs.',
  'Less time writing captions, more time behind the chair.',
];

export const GreetingBanner: React.FC<GreetingBannerProps> = ({
  firstName,
  compact = false,
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SALON_PUNCHLINES.length);
    }, 4000);
    return () => window.clearInterval(interval);
  }, []);

  const greetingName = firstName.trim() || 'Stylist';

  if (compact) {
    return (
      <div className="flex flex-col gap-0.5 rounded-[20px] border border-[#B2969B]/55 bg-[#DEC6CE]/35 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
        <p className="font-script text-[26px] sm:text-[30px] leading-tight text-[#3D2C30] shrink-0">
          Hi, {greetingName}!
        </p>
        <p
          key={index}
          className="animate-punchline text-[13px] sm:text-[14px] font-medium text-[#634B50] sm:text-right min-h-[20px]"
        >
          {SALON_PUNCHLINES[index]}
        </p>
      </div>
    );
  }

  return (
    <div className="border-b border-[#B2969B]/40 bg-[#E3D2C4]/40">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-center gap-1 px-5 py-3.5 text-center sm:flex-row sm:gap-4 sm:px-6">
        <p className="font-script text-[26px] sm:text-[30px] leading-tight text-[#3D2C30] whitespace-nowrap">
          Hi, {greetingName}!
        </p>
        <span
          aria-hidden="true"
          className="hidden sm:inline-block h-4 w-px bg-[#B2969B]/70"
        />
        <p
          key={index}
          className="animate-punchline text-[13px] sm:text-[14px] font-medium tracking-[0.01em] text-[#634B50] min-h-[20px]"
        >
          {SALON_PUNCHLINES[index]}
        </p>
      </div>
    </div>
  );
};

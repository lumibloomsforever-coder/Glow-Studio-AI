import React from 'react';
import { Camera, ScanEye, Share2 } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Snap & Upload',
    description:
      'Drop two raw phone photos straight from your salon chair, choose your post size (Square, Story, or WhatsApp Status), and add your handle or promo offer.',
    detail: 'Hair, bridal, keratin, nails & skin',
    icon: Camera,
    petalClass: 'petal-frame-1',
  },
  {
    number: '02',
    title: 'AI Vision & Copy',
    description:
      'Gemini Vision reads the exact color shift, finish, and technique to write captions, 15 city hashtags, a 3-scene Reel script, and a Google Review reply.',
    detail: 'Tailored to your chosen brand tone',
    icon: ScanEye,
    petalClass: 'petal-frame-2',
  },
  {
    number: '03',
    title: 'Share Lookbook',
    description:
      'Download a crisp branded collage stamped with your Instagram handle and offer sticker, then publish it directly to your public transformation grid.',
    detail: 'One-click PNG export & copy buttons',
    icon: Share2,
    petalClass: 'petal-frame-3',
  },
];

export const ValueSteps: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="border-b border-[#B2969B]/55 bg-[#E3D2C4]/55 py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[540px]">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#7D6267]">
              How it works
            </p>
            <h2 className="mt-2 font-script text-[clamp(2.4rem,3.6vw,3.3rem)] leading-[1.1] text-[#3D2C30]">
              Effortless elegance between clients
            </h2>
          </div>
          <p className="max-w-[40ch] text-[14px] leading-[1.65] text-[#634B50]">
            Crafted for modern salons that want vintage-editorial polish without
            spending an hour editing photos or writing captions.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="vintage-scallop-card flex flex-col justify-between rounded-[22px] bg-[#DEC6CE]/55 p-7 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    {/* Organic oval / petal icon frame */}
                    <div
                      className={`${step.petalClass} flex h-14 w-14 items-center justify-center border border-[#B2969B] bg-[#F6EFEA] text-[#C88F98] shadow-[0_6px_16px_rgba(61,44,48,0.08)]`}
                    >
                      <Icon className="h-5 w-5 stroke-[1.75]" />
                    </div>
                    <span className="font-script text-[30px] leading-none text-[#B2969B] tabular-nums">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 font-script text-[30px] leading-tight text-[#3D2C30]">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-[14px] leading-[1.68] text-[#634B50]">
                    {step.description}
                  </p>
                </div>

                <p className="mt-7 border-t border-[#B2969B]/55 pt-4 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#7D6267]">
                  {step.detail}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

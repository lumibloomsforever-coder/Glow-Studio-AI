import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { ASSETS } from '../data/samples';

interface HeroSectionProps {
  onLaunchStudio: () => void;
  onExploreLookbook: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onLaunchStudio,
  onExploreLookbook,
}) => {
  return (
    <section
      id="top"
      className="relative overflow-x-clip border-b border-[#B2969B]/55 bg-[#F6EFEA]"
    >
      <div className="mx-auto max-w-[1200px] px-6 pb-16 pt-12 md:pb-24 md:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column: Vintage romantic headline & conversion CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#7D6267]">
              For hair salons, bridal artists &amp; beauty ateliers
            </p>

            <h1 className="mt-4 font-script text-[clamp(2.9rem,5vw,4.6rem)] leading-[1.05] text-[#3D2C30] [text-wrap:balance]">
              Turn Every Salon Chair Transformation Into Bookings
            </h1>

            <p className="mt-6 max-w-[54ch] text-[16px] leading-[1.7] text-[#634B50]">
              Upload raw before-and-after phone photos and instantly receive
              editorial comparison collages, custom offer stamps, localized
              Instagram captions, 15-second Reel scripts, and a shareable
              client lookbook.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onLaunchStudio}
                className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-8 py-3.5 text-[13px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_28px_rgba(200,143,152,0.4)] transition-all duration-150 hover:bg-[#B37781] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D2C30] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6EFEA]"
              >
                Launch Studio
                <ArrowDownRight className="h-4 w-4 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={onExploreLookbook}
                className="border-b border-[#B2969B] pb-1 text-[13px] font-semibold tracking-[0.06em] uppercase text-[#3D2C30] transition-colors hover:border-[#C88F98] hover:text-[#B37781] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore 4 Transformations
              </button>
            </div>

            {/* Quiet romantic proof strip */}
            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-[#B2969B]/55 pt-6">
              <div>
                <p className="font-script text-[30px] leading-none text-[#C88F98] tabular-nums">
                  10 sec
                </p>
                <p className="mt-1.5 text-[12px] tracking-[0.03em] text-[#7D6267]">
                  Chair photo to post kit
                </p>
              </div>
              <div>
                <p className="font-script text-[30px] leading-none text-[#C88F98] tabular-nums">
                  3 sizes
                </p>
                <p className="mt-1.5 text-[12px] tracking-[0.03em] text-[#7D6267]">
                  Square, Story &amp; Status
                </p>
              </div>
              <div>
                <p className="font-script text-[30px] leading-none text-[#C88F98] tabular-nums">
                  15 sec
                </p>
                <p className="mt-1.5 text-[12px] tracking-[0.03em] text-[#7D6267]">
                  Reel script included
                </p>
              </div>
            </div>
          </div>

          {/* Right column: Tall Luxury Arch Window Before/After Slider */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-[460px] lg:ml-auto">
              {/* Outer Vintage Scalloped Postcard Accent Backing */}
              <div className="vintage-scallop-card rounded-t-[9999px] rounded-b-[22px] p-4 sm:p-5">
                <BeforeAfterSlider
                  beforeSrc={ASSETS.balayageBefore}
                  afterSrc={ASSETS.balayageAfter}
                  beforeAlt="Hair before dimensional caramel balayage"
                  afterAlt="Hair after glossy dimensional caramel balayage waves"
                  initialPosition={48}
                  aspectClassName="aspect-[3/4]"
                  shapeClassName="shape-arch border border-[#B2969B]/60"
                  showDragHintBadge
                  salonWatermark={{
                    salonName: 'Maison Kaur Hair Studio',
                    instagramHandle: '@maisonkaurstudio',
                    service: 'Hair Color & Balayage',
                    city: 'Ludhiana',
                  }}
                />
              </div>

              {/* Floating Blush Save Badge */}
              <div className="vintage-double-frame absolute -left-3 top-14 sm:-left-7 sm:top-20 z-20 rounded-full bg-[#DEC6CE] px-5 py-3 text-center shadow-[0_14px_32px_rgba(61,44,48,0.16)]">
                <p className="font-script text-[25px] leading-none text-[#3D2C30] tabular-nums">
                  2.4x More
                </p>
                <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#634B50]">
                  Instagram Saves
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

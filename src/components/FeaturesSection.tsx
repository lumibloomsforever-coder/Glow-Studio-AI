import React from 'react';
import {
  Camera,
  Palette,
  CalendarClock,
  Star,
  Gem,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react';
import type { WorkspaceView } from '../types';

interface FeaturesSectionProps {
  onOpenTool: (view: WorkspaceView) => void;
}

const FEATURES: Array<{
  title: string;
  eyebrow: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  view: WorkspaceView;
  shape: string;
}> = [
  {
    eyebrow: 'Social Kit Engine',
    title: 'Before & After Studio',
    description:
      'Turn chair photos into 1:1, 9:16, or WhatsApp Status collages stamped with your handle, promo badge, captions, hashtags, and 15-second Reel scripts.',
    icon: Camera,
    view: 'studio',
    shape: 'petal-frame-1',
  },
  {
    eyebrow: 'In-Chair Consultation',
    title: '360° AI Glow-Up Strategy',
    description:
      'Analyze any client selfie to deliver a 5-card skincare, hair cut & color, makeup, and nail makeover blueprint with shareable PNG card and WhatsApp quote.',
    icon: Palette,
    view: 'virtual-chair',
    shape: 'petal-frame-2',
  },
  {
    eyebrow: 'Revenue Recovery',
    title: 'Empty-Chair Campaigns',
    description:
      'Fill slow Tuesday or afternoon openings with 3 tailored WhatsApp broadcasts, a 3-slide Instagram Story script, and a crisp scarcity SMS.',
    icon: CalendarClock,
    view: 'empty-chair',
    shape: 'petal-frame-3',
  },
  {
    eyebrow: 'Google Maps SEO',
    title: 'Google Review Autopilot',
    description:
      'Paste client reviews to receive warm, city-specific SEO responses and a weekly Google Business Profile update post in seconds.',
    icon: Star,
    view: 'google-review',
    shape: 'petal-frame-1',
  },
  {
    eyebrow: 'Higher Margins',
    title: 'Margin & Dead-Hour Simulator',
    description:
      'Calculate real-time net profit per chair hour and generate 2 high-margin value-add bundles without slashing your service prices.',
    icon: Gem,
    view: 'margin-simulator',
    shape: 'petal-frame-2',
  },
  {
    eyebrow: 'Permanent Portfolio',
    title: 'Supabase Public Lookbook',
    description:
      'Publish transformations straight to your public bio-link portfolio with interactive drag sliders and one-tap WhatsApp booking links.',
    icon: BookOpen,
    view: 'my-lookbook',
    shape: 'petal-frame-3',
  },
];

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  onOpenTool,
}) => {
  return (
    <section
      id="features"
      className="border-b border-[#B2969B]/55 bg-[#F6EFEA] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#7D6267]">
            Complete Salon Growth Suite
          </p>
          <h2 className="mt-2 font-script text-[clamp(2.5rem,3.9vw,3.6rem)] leading-[1.08] text-[#3D2C30]">
            Six studio tools built for luxury ateliers
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#634B50]">
            Every tool inside your Salon App Workspace inherits your saved brand name,
            city, Instagram handle, WhatsApp booking number, and tone automatically.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.title}
                className="vintage-double-frame flex flex-col justify-between rounded-[24px] bg-[#DEC6CE]/35 p-6 transition-transform duration-150 hover:-translate-y-1"
              >
                <div>
                  <div
                    className={`${feat.shape} flex h-14 w-14 items-center justify-center border border-[#B2969B] bg-[#F6EFEA] text-[#C88F98]`}
                  >
                    <Icon className="h-5 w-5 stroke-[1.7]" />
                  </div>
                  <p className="mt-5 text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                    {feat.eyebrow}
                  </p>
                  <h3 className="mt-1 font-script text-[30px] leading-[1.1] text-[#3D2C30]">
                    {feat.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-[#634B50]">
                    {feat.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenTool(feat.view)}
                  className="mt-5 inline-flex items-center gap-1 self-start border-b border-[#C88F98] pb-0.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#3D2C30] hover:text-[#C88F98] cursor-pointer"
                >
                  Open in Workspace
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

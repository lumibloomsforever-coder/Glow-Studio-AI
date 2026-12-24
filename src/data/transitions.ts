import type { WorkspaceView } from '../types';

export interface TransitionConfig {
  id: string;
  title: string;
  subtitle: string;
  quote: string;
  durationMs: number;
}

export const WELCOME_QUOTES: string[] = [
  "Great hair doesn't happen by chance—it happens by appointment.",
  'Your artistry transforms clients; your brand makes sure the whole city sees it.',
  'Behind every thriving salon is magic at the chair and smart marketing after hours.',
  "Luxury is never built on discounts—it's built on unforgettable transformations.",
];

export function createWelcomeTransition(firstName: string): TransitionConfig {
  const safeName = firstName.trim() || 'Stylist';
  const quote =
    WELCOME_QUOTES[Math.floor(Math.random() * WELCOME_QUOTES.length)] ??
    WELCOME_QUOTES[0];
  return {
    id: `welcome-${Date.now()}`,
    title: `Welcome to Your Studio, ${safeName}...`,
    subtitle: 'Setting up your chairs, lookbooks & AI growth tools',
    quote,
    durationMs: 2200,
  };
}

export type TransitionSectionKey = WorkspaceView | 'public-lookbook';

const SECTION_TRANSITIONS: Record<
  TransitionSectionKey,
  { title: string; subtitle: string; quote: string }
> = {
  studio: {
    title: 'Opening Before & After Studio',
    subtitle:
      'Turning raw chair photos into editorial collages, Reel scripts & bookings.',
    quote: 'Every transformation is a walking billboard for your artistry.',
  },
  'virtual-chair': {
    title: 'Opening 360° AI Glow-Up Studio',
    subtitle:
      'Building complete skin, hair, makeup & nail makeover blueprints from a single selfie.',
    quote: 'When clients see their whole glow-up plan, saying yes becomes effortless.',
  },
  'competitor-radar': {
    title: 'Opening Competitor Gap Radar',
    subtitle:
      'Uncovering local market opportunities so you lead without discounting.',
    quote: 'Focus on signature artistry, and let competitors chase price wars.',
  },
  'lead-quiz': {
    title: 'Opening Bridal Matchmaker Quiz',
    subtitle: 'Capturing warm bridal & styling leads straight from your bio link.',
    quote: 'The best bridal seasons are booked months before the wedding bells.',
  },
  'margin-simulator': {
    title: 'Opening Profit-Margin Simulator',
    subtitle: 'Filling quiet weekday slots with high-margin value-add bundles.',
    quote: 'Smart pricing protects your craft and rewards every chair hour.',
  },
  'empty-chair': {
    title: 'Opening Empty-Chair Campaigns',
    subtitle:
      'Crafting high-converting WhatsApp & Story promos to fill open slots fast.',
    quote: 'An empty chair is an opportunity waiting for the right invitation.',
  },
  'google-review': {
    title: 'Opening Google Review Autopilot',
    subtitle:
      'Turning happy client feedback into top local Google Maps rankings.',
    quote: 'Five-star artistry deserves a five-star reputation across your city.',
  },
  'public-lookbook': {
    title: 'Opening Public Salon Lookbook',
    subtitle:
      'Showcasing your finest transformations in a shareable client portfolio.',
    quote: 'Let your best work speak before a client even steps through the door.',
  },
  'my-lookbook': {
    title: 'Opening Public Salon Lookbook',
    subtitle:
      'Showcasing your finest transformations in a shareable client portfolio.',
    quote: 'Let your best work speak before a client even steps through the door.',
  },
  overview: {
    title: 'Opening Salon Command Center',
    subtitle: 'Your daily pulse on leads, stylist performance & salon growth.',
    quote: 'Lead with vision, style with passion.',
  },
  leaderboard: {
    title: 'Opening Team Leaderboard',
    subtitle: 'Celebrating top stylists and crediting every studio transformation.',
    quote: 'When artists feel seen, every chair delivers five-star excellence.',
  },
  settings: {
    title: 'Opening Brand & Branches',
    subtitle: 'Keeping your salon name, city, WhatsApp & branches in sync.',
    quote: 'A cohesive signature brand turns first-time guests into regulars.',
  },
};

export function createSectionTransition(
  section: TransitionSectionKey
): TransitionConfig {
  const entry = SECTION_TRANSITIONS[section] ?? SECTION_TRANSITIONS.overview;
  return {
    id: `section-${section}-${Date.now()}`,
    title: entry.title,
    subtitle: entry.subtitle,
    quote: entry.quote,
    durationMs: 1200,
  };
}

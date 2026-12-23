export type BrandTone =
  | 'Luxury & Editorial'
  | 'Warm & Friendly'
  | 'Trendy & Gen-Z';

export type ServiceCategory =
  | 'Hair Color & Balayage'
  | 'Keratin & Smoothing'
  | 'Bridal & Party Makeup'
  | 'Nail Art & Skin';

export type LookbookFilter =
  | 'All'
  | 'Hair Color'
  | 'Bridal Glam'
  | 'Keratin & Hair'
  | 'Nails & Skin';

export type PostFormat =
  | 'instagram-square'
  | 'instagram-story'
  | 'whatsapp-status';

export type CardShape = 'arch' | 'capsule' | 'scallop';

export interface ReelScene {
  scene: string;
  timing: string;
  visual: string;
  textOverlay: string;
}

export interface TransformationAnalysis {
  lookbookTitle: string;
  technique: string;
  colorTones: string[];
  visibleImprovements: string[];
  maintenanceTip: string;
  estimatedDuration: string;
  instagramHook: string;
  instagramCaption: string;
  hashtags: string[];
  whatsappPromo: string;
  trendingAudioHook: string;
  reelScript: ReelScene[];
  googleReviewReply: string;
}

export interface LookbookEntry {
  id: string;
  salonName: string;
  instagramHandle: string;
  promoSticker?: string;
  city: string;
  brandTone: BrandTone;
  serviceCategory: ServiceCategory;
  filterGroup: Exclude<LookbookFilter, 'All'>;
  title: string;
  beforeImage: string;
  afterImage: string;
  shape: CardShape;
  analysis: TransformationAnalysis;
  createdAt: string;
  isUserSaved?: boolean;
  isSupabase?: boolean;
}

export function mapServiceToFilter(
  service: ServiceCategory
): Exclude<LookbookFilter, 'All'> {
  switch (service) {
    case 'Hair Color & Balayage':
      return 'Hair Color';
    case 'Bridal & Party Makeup':
      return 'Bridal Glam';
    case 'Keratin & Smoothing':
      return 'Keratin & Hair';
    case 'Nail Art & Skin':
      return 'Nails & Skin';
  }
}

export type ConsultMode = 'hair' | 'lip';
export type ConsultFinish = 'matte' | 'gloss';
export type HairRegion = 'full-hair' | 'top-tones';
export type LipRegion = 'lip-cheek' | 'lip-only';

export interface ConsultShade {
  id: string;
  name: string;
  hex: string;
  family: string;
  description: string;
  defaultPos: {
    x: number; // 0..100 percent
    y: number; // 0..100 percent
    scale: number; // 0.5..1.6
  };
}

export interface ConsultFormula {
  undertoneMatchScore: number;
  undertoneMatchLabel: string;
  detectedUndertone: string;
  recommendedService: string;
  estimatedTicketValue: string;
  stylistNotes: string;
  lipLinerOrTonerPairing: string;
  maintenanceAdvice: string;
}


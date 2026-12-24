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
  stylistName?: string;
  branchName?: string;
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

export type ConsultMode = 'hair' | 'hairstyle' | 'lip' | 'nails';
export type ConsultFinish = 'matte' | 'gloss' | 'chrome';
export type HairRegion = 'full-hair' | 'top-tones' | 'ends-gloss';
export type LipRegion = 'lip-cheek' | 'lip-only';

export type HairstyleContourStyle =
  | 'curtain-bangs'
  | 'butterfly-cut'
  | 'bridal-waves'
  | 'glass-straight'
  | 'long-bob'
  | 'hollywood-curls'
  | 'bridal-updo'
  | 'feathered-shoulder';

export interface HairstylePreset {
  id: string;
  name: string;
  family: string;
  description: string;
  contourStyle: HairstyleContourStyle;
  accentHex: string;
  previewTint: string;
}

export interface HairstyleAnalysis {
  faceShapeDetected: string;
  matchScore: number;
  whyItFlatters: string;
  stylingTips: string[];
  maintenanceAdvice: string;
  recommendedProducts: string;
  estimatedChairTime: string;
}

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

export type AppMode = 'marketing' | 'workspace';

export type MarketingPage = 'home' | 'features' | 'pricing' | 'lookbook';

export type WorkspaceView =
  | 'overview'
  | 'studio'
  | 'virtual-chair'
  | 'empty-chair'
  | 'google-review'
  | 'lead-quiz'
  | 'leaderboard'
  | 'competitor-radar'
  | 'margin-simulator'
  | 'my-lookbook'
  | 'settings';

export interface SalonBrandProfile {
  salonName: string;
  city: string;
  instagramHandle: string;
  whatsappNumber: string;
  brandTone: BrandTone;
  branches: string[];
  stylists: string[];
}

export interface SalonLead {
  id: string;
  name: string;
  whatsappNumber: string;
  quizType: 'hair' | 'bridal';
  goals: string[];
  recommendedPackage: string;
  budgetRange: string;
  eventTimeline: string;
  branchName: string;
  createdAt: string;
  isSupabase?: boolean;
}

export interface QuizRecommendation {
  packageName: string;
  tagline: string;
  includedServices: string[];
  estimatedBudget: string;
  bookingTip: string;
}

export interface CompetitorStrategy {
  title: string;
  angle: string;
  actionStep: string;
  marketingHook: string;
}

export interface CompetitorRadarReport {
  pricingGaps: string[];
  serviceWeaknesses: string[];
  recurringComplaints: string[];
  counterStrategies: CompetitorStrategy[];
}

export interface MarginBundle {
  name: string;
  complimentaryAddOn: string;
  addOnCost: string;
  perceivedValue: string;
  headlineOffer: string;
  pitchLine: string;
  marginProtectionNote: string;
}

export interface EmptyChairBroadcast {
  title: string;
  tone: string;
  message: string;
}

export interface StorySlideScript {
  frame: string;
  visual: string;
  textOverlay: string;
  stickerCta: string;
}

export interface EmptyChairCampaign {
  whatsappBroadcasts: EmptyChairBroadcast[];
  instagramStoryScript: StorySlideScript[];
  scarcitySms: string;
}

export interface GoogleReviewResult {
  seoReply: string;
  altShortReply: string;
  gbpPost: {
    headline: string;
    body: string;
    ctaText: string;
    keywords: string[];
  };
}

export interface ComboPackage {
  name: string;
  tagline: string;
  includedServices: string[];
  anchorPrice: string;
  comboPrice: string;
  savingsNote: string;
  targetClient: string;
  marginTip: string;
}

export interface LuxuryServiceDescription {
  serviceName: string;
  luxuryDescription: string;
  upsellHint: string;
}

export interface MenuOptimizerPlan {
  comboPackages: ComboPackage[];
  luxuryDescriptions: LuxuryServiceDescription[];
}

export type GlowUpOccasion =
  | 'Bridal Makeover'
  | 'Festive / Party Glam'
  | 'Everyday Chic Refresh'
  | 'Pre-Wedding Skin & Hair Prep';

export interface GlowUpSwatch {
  name: string;
  hex: string;
  note?: string;
}

export interface GlowUpStrategy {
  headlineTitle: string;
  occasion: GlowUpOccasion;
  matchConfidence: number;
  profile: {
    faceShape: string;
    skinUndertone: string;
    hairTexture: string;
    bestFeatures: string[];
    summary: string;
  };
  skincarePrep: {
    salonTreatment: string;
    prepTimeline: string;
    steps: string[];
  };
  hairBlueprint: {
    hairstyles: { name: string; whyItFlatters: string }[];
    colorSwatches: GlowUpSwatch[];
    toningNotes: string;
  };
  makeupPalette: {
    eyeMakeupStyle: string;
    baseFinish: string;
    blushPlacement: string;
    swatches: GlowUpSwatch[];
  };
  nailsAndFinishing: {
    nailShape: string;
    gelSwatches: GlowUpSwatch[];
    browAndLashTips: string;
  };
  upsellPackage: {
    packageName: string;
    includedServices: string[];
    suggestedPriceInr: string;
    estimatedDuration: string;
    pitchLine: string;
  };
}



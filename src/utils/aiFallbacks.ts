import type {
  BrandTone,
  CompetitorRadarReport,
  ConsultFinish,
  ConsultFormula,
  ConsultMode,
  EmptyChairCampaign,
  GlowUpOccasion,
  GlowUpStrategy,
  GoogleReviewResult,
  HairstyleAnalysis,
  MarginBundle,
  QuizRecommendation,
  ServiceCategory,
  TransformationAnalysis,
} from '../types';

export function buildFallbackQuizRecommendation(params: {
  salonName: string;
  city: string;
  branchName: string;
  quizType: 'hair' | 'bridal';
  goals: string[];
  eventTimeline: string;
  budgetRange: string;
}): QuizRecommendation {
  const { salonName, branchName, quizType, goals, eventTimeline, budgetRange } = params;
  const primaryGoal = goals[0] || (quizType === 'bridal' ? 'Soft-Glam Bridal Glow' : 'Caramel Balayage');

  if (quizType === 'bridal') {
    const curatedServices = [
      'Private Bridal Undertone & Lip-Shade Consultation',
      goals.includes('Dewy Glass-Skin Prep')
        ? 'Glass-Skin Hydration & Radiance Prep Ritual'
        : 'Luminous Pre-Bridal Skin Polish & Barrier Prep',
      goals.includes('Reception / Sangeet Glam')
        ? 'HD Bridal + Sangeet Soft-Glam Look Design'
        : 'Waterproof HD Bridal Makeup & Lash Styling',
      goals.includes('Bridal Hair & Draping Trial')
        ? 'Custom Bridal Hair Styling & Dupatta Draping Trial'
        : 'Signature Bridal Hair Architecture & Setting',
    ];
    return {
      packageName: 'Royal Bridal Atelier Ritual',
      tagline: `Tailored for ${primaryGoal.toLowerCase()} with effortless, camera-ready radiance at ${branchName}.`,
      includedServices: curatedServices,
      estimatedBudget: budgetRange || '₹15,000 – ₹28,000',
      bookingTip: `With your timeline (${eventTimeline}), reserve your trial slot at ${salonName} early to lock preferred bridal dates.`,
    };
  }

  return {
    packageName: 'Signature Silk & Gloss Ritual',
    tagline: `Designed around ${primaryGoal.toLowerCase()} for mirror-like movement and zero brassiness.`,
    includedServices: [
      'In-Chair Skin-Tone & Hair Porosity Consultation',
      goals.includes('Frizz-Free Glass Keratin')
        ? 'Smooth Glass Keratin & Humidity-Shield Finish'
        : 'Custom Dimensional Placement & Seamlessly Blended Gloss',
      'Bond-Building Repair Mask & Cooling Scalp Massage',
      'Editorial Blow-Dry & Heat-Protectant Aftercare Plan',
    ],
    estimatedBudget: budgetRange || '₹8,000 – ₹15,000',
    bookingTip: `Aim to visit ${branchName} ${
      eventTimeline === 'This Week' ? 'as soon as possible for a weekday chair slot' : '7–10 days before your event for peak gloss shine'
    }.`,
  };
}

export function buildFallbackMarginBundles(params: {
  serviceName: string;
  servicePrice: number;
  productCost: number;
  commissionPct: number;
  slowDay: string;
  slowHours: string;
  netProfitPerHour: number;
}): MarginBundle[] {
  const { serviceName, servicePrice, slowDay, slowHours, netProfitPerHour } = params;
  const priceLabel = `₹${Math.round(servicePrice).toLocaleString('en-IN')}`;
  const hrLabel = `₹${Math.max(0, Math.round(netProfitPerHour)).toLocaleString('en-IN')}`;

  return [
    {
      name: `The ${slowDay} Glass-Gloss Upgrade`,
      complimentaryAddOn: 'Botanical Hair Spa Shot + Signature Gloss Blow-Dry',
      addOnCost: '₹220',
      perceivedValue: '₹1,600',
      headlineOffer: `Book ${serviceName} (${slowHours}) at ${priceLabel} — receive a ₹1,600 Glass-Gloss Finish on us`,
      pitchLine: `Skip weekday rush and enjoy an unhurried ${serviceName} appointment paired with our complimentary Glass-Gloss Finish — full editorial results at zero discount pressure.`,
      marginProtectionNote: `Costs just ₹220 in consumables so you keep your core ${hrLabel}/hr net chair profit intact while creating ₹1,600 in perceived luxury.`,
    },
    {
      name: 'Quiet-Hour VIP Care Suite',
      complimentaryAddOn: 'Express Under-Eye Glow Patch + Bond-Shield Scalp Massage',
      addOnCost: '₹165',
      perceivedValue: '₹1,250',
      headlineOffer: `Limited ${slowDay} Seats: ${serviceName} + Complimentary Relaxing Scalp & Glow Ritual`,
      pitchLine: `Reserve one of our calm ${slowDay} ${slowHours} chairs for ${serviceName} and unwind with a complimentary scalp massage and under-eye glow treatment.`,
      marginProtectionNote: `Protects 100% of your base service pricing (${priceLabel}) and preserves stylist commission fairness without cutting ticket value.`,
    },
  ];
}

export function buildFallbackCompetitorRadar(params: {
  salonName: string;
  city: string;
  competitor1Name: string;
  competitor2Name: string;
}): CompetitorRadarReport {
  const { salonName, city, competitor1Name, competitor2Name } = params;
  const cityShort = city.split(',')[0].trim() || 'your area';
  const rivals = [competitor1Name, competitor2Name].filter(Boolean).join(' & ') || 'local rivals';

  return {
    pricingGaps: [
      `${rivals} lead with flat percentage discounts, training clients to wait for promos rather than booking at full value.`,
      'Missing mid-to-high bridal & color tiers bundled with bond repair or gloss finishes—leaving easy ticket-size lift on the table.',
      'No transparent value-add consultation menu to justify premium pricing over bargain competitors.',
    ],
    serviceWeaknesses: [
      'Discount-heavy positioning signals rushed appointments and standardized formulas rather than customized undertone matching.',
      'Weak before-and-after proof and limited stylist spotlighting make it harder for discerning brides to build trust online.',
      'Slow DM/WhatsApp response flows lose high-intent inquiries from brides comparing 2–3 studios at once.',
    ],
    recurringComplaints: [
      'Inconsistent tone longevity (brassiness or fading) caused by skipping proper gloss/bond protection.',
      'Long chair waiting times and rushed consultations during peak hours.',
      'Opaque package pricing and slow replies when asking about trial dates or bridal customization.',
    ],
    counterStrategies: [
      {
        title: 'Lead With Consultation Proof',
        angle: 'Authority over Discounts',
        actionStep: `Offer a 10-minute Live Shade Preview at ${salonName} before every color or bridal booking so clients see their exact finish first.`,
        marketingHook: `Don’t gamble on 40% off color in ${cityShort}—preview your exact shade match before we mix a drop.`,
      },
      {
        title: 'Guarantee Unhurried Luxury',
        angle: 'Calm Chair Experience',
        actionStep:
          'Limit peak bookings per stylist and pair every full-price service with a complimentary bond-seal or cooling scalp ritual during quiet hours.',
        marketingHook: `Zero waiting room rush. Zero rushed consultations. Just signature ${cityShort} artistry at ${salonName}.`,
      },
      {
        title: 'Instant WhatsApp Booking Concierge',
        angle: 'Speed-to-Lead Conversion',
        actionStep:
          'Pin your Bridal & Hair Matchmaker Quiz link in your Instagram bio so prospective clients get a tailored package and direct WhatsApp reservation in 60 seconds.',
        marketingHook: `Planning a wedding or color refresh in ${cityShort}? Get your custom package & priority dates in 60 seconds.`,
      },
    ],
  };
}

export function buildFallbackEmptyChairCampaign(params: {
  salonName: string;
  city: string;
  instagramHandle: string;
  brandTone: BrandTone;
  slotDay: string;
  slotTime: string;
  targetService: string;
  offer: string;
  seatsLeft: number;
}): EmptyChairCampaign {
  const {
    salonName,
    city,
    instagramHandle,
    brandTone,
    slotDay,
    slotTime,
    targetService,
    offer,
    seatsLeft,
  } = params;
  const cityShort = city.split(',')[0].trim() || city;
  const seatWord = seatsLeft === 1 ? '1 chair' : `${seatsLeft} chairs`;

  return {
    whatsappBroadcasts: [
      {
        title: 'VIP Past Clients Note',
        tone: brandTone,
        message: `Hi love! A quiet opening just appeared at ${salonName} (${cityShort}) this ${slotDay}, ${slotTime}. We’re holding ${seatWord} for ${targetService} with a complimentary ${offer}. Reply "VIP" to claim your preferred time before we open it to Instagram.`,
      },
      {
        title: 'Warm Scarcity Reminder',
        tone: brandTone,
        message: `Quick update from ${salonName}: only ${seatWord} remaining for our calm ${slotDay} ${slotTime} window. Book ${targetService} and enjoy ${offer} included. Message us here to lock your spot.`,
      },
      {
        title: 'Friendly Last-Minute Slot',
        tone: brandTone,
        message: `Need a midweek glow refresh in ${cityShort}? Our team at ${salonName} has ${seatWord} open on ${slotDay} (${slotTime}) for ${targetService} — complete with ${offer}. Reply "GLOW" and we’ll reserve it for you!`,
      },
    ],
    instagramStoryScript: [
      {
        frame: 'Frame 1 · Soft Hook',
        visual: `Sunlit slow pan of an empty styled salon chair & fresh coffee tray at ${salonName}.`,
        textOverlay: `${seatWord} just opened this ${slotDay} (${slotTime})`,
        stickerCta: 'Tap for Details',
      },
      {
        frame: 'Frame 2 · Value Offer',
        visual: 'Split-screen or quick clip of a glossy finished transformation result.',
        textOverlay: `${targetService} + ${offer} included`,
        stickerCta: 'DM "BOOK"',
      },
      {
        frame: 'Frame 3 · Easy Booking',
        visual: `Branded card showing ${instagramHandle || salonName} in ${cityShort} with WhatsApp reply prompt.`,
        textOverlay: `Claim ${slotDay} before seats fill`,
        stickerCta: 'Poll: Morning / Afternoon?',
      },
    ],
    scarcitySms: `${salonName}: ${seatWord} open ${slotDay} ${slotTime} for ${targetService} + ${offer}. Reply BOOK to reserve!`.slice(
      0,
      158
    ),
  };
}

export function buildFallbackGoogleReviewResult(params: {
  salonName: string;
  city: string;
  brandTone: BrandTone;
  serviceName: string;
  reviewerName: string;
  starRating: number;
}): GoogleReviewResult {
  const { salonName, city, serviceName, reviewerName, starRating } = params;
  const cityShort = city.split(',')[0].trim() || city;
  const isPositive = starRating >= 4;

  return {
    seoReply: isPositive
      ? `Thank you so much, ${reviewerName}, for your wonderful ${starRating}-star review of ${salonName}! We are thrilled you loved your ${serviceName} experience with our team in ${cityShort}. Creating lasting shine and unhurried luxury for every guest is what we care about most—we can’t wait to welcome you back to the chair soon.`
      : `Thank you for sharing your honest feedback, ${reviewerName}. We are truly sorry that your recent ${serviceName} visit at ${salonName} fell short of the experience we strive to deliver in ${cityShort}. Please reach out to our studio manager directly on WhatsApp so we can listen carefully and make this right for you.`,
    altShortReply: isPositive
      ? `So grateful for your kind words, ${reviewerName}! Thrilled you loved your ${serviceName} at ${salonName}—see you again soon.`
      : `Thank you for letting us know, ${reviewerName}. Please contact ${salonName} privately so we can take care of this right away.`,
    gbpPost: {
      headline: `Signature ${serviceName} at ${salonName}`,
      body: `Looking for tailored ${serviceName} in ${cityShort}? At ${salonName}, every appointment starts with an unhurried undertone & care consultation so your finish looks luminous in every light. Weekday and bridal preview chairs are open for booking this week.`,
      ctaText: 'Book Now',
      keywords: [
        `${serviceName} ${cityShort}`,
        `Best Salon in ${cityShort}`,
        `${salonName} ${cityShort}`,
        `Luxury Hair & Bridal ${cityShort}`,
      ],
    },
  };
}

export function buildFallbackTransformAnalysis(params: {
  salonName: string;
  instagramHandle: string;
  promoSticker: string;
  city: string;
  brandTone: BrandTone;
  serviceCategory: ServiceCategory;
}): TransformationAnalysis {
  const { salonName, instagramHandle, promoSticker, city, serviceCategory } = params;
  const cityShort = city.split(',')[0].trim() || 'Local';
  const cityTag = cityShort.replace(/[^a-zA-Z0-9]/g, '') || 'Local';

  return {
    lookbookTitle: `Luminous ${serviceCategory.split('&')[0].trim()} Finish`,
    technique: `Precision undertone balancing and tailored ${serviceCategory.toLowerCase()} blending crafted for soft movement and natural dimension.`,
    colorTones: ['Soft Champagne Sheen', 'Warm Neutral Undertone', 'Silk Gloss Reflect', 'Luminous Natural Depth'],
    visibleImprovements: [
      'Noticeably smoother surface reflection and richer luminosity from mid-lengths through ends',
      'More balanced tone harmony complementing natural skin undertone in daylight',
      'Polished, camera-ready finish designed for effortless everyday wear',
    ],
    maintenanceTip:
      'Use a sulfate-free hydrating cleanser and book a quick refresh gloss every 6–8 weeks to lock in mirror-like shine.',
    estimatedDuration: '2 – 3 hours',
    instagramHook: `Proof that subtle refinement creates the biggest glow-up in ${cityShort}.`,
    instagramCaption: `From raw daylight “before” to luminous perfection.\n\nSwipe to explore the finish we crafted during this ${serviceCategory.toLowerCase()} session at ${salonName} — customized for natural movement, long-lasting sheen, and effortless grace.\n\n${
      promoSticker ? `Current Studio Offer: ${promoSticker}.\n\n` : ''
    }Ready for your own chair transformation in ${cityShort}? Tap the link in bio or send us a DM ${
      instagramHandle ? `at ${instagramHandle}` : ''
    } to reserve your consultation slot.`,
    hashtags: [
      `#${cityTag}Salon`,
      `#${cityTag}Beauty`,
      `#${cityTag}Hair`,
      `#${cityTag}Bridal`,
      '#BeforeAndAfterSalon',
      '#HairTransformation',
      '#LuxurySalonExperience',
      '#GlossyFinish',
      '#HealthyHairJourney',
      '#DimensionalColor',
      '#SalonReels',
      '#BridalGlowUp',
      '#ClientLookbook',
      '#LumiGlow',
      '#BookYourChair',
    ],
    whatsappPromo: `Fresh transformation from the chair at ${salonName} (${cityShort})! Swipe our latest ${serviceCategory} result${
      promoSticker ? ` — ${promoSticker}` : ''
    }. Reply "BOOK" to check this week’s consultation slots.`,
    trendingAudioHook:
      'Slow acoustic luxe beat drop — hold the raw Before for 3 seconds, then snap cleanly to the glossy After on the bass shift.',
    reelScript: [
      {
        scene: 'Scene 1: Hook Shot',
        timing: '0–4s',
        visual: 'Natural-light Before clip with a gentle movement pass showing starting texture.',
        textOverlay: `Wait for this ${cityShort} transformation…`,
      },
      {
        scene: 'Scene 2: Transition Reveal',
        timing: '4–10s',
        visual: 'Brush or hand-swipe transition into crisp slow-motion glossy After reveal.',
        textOverlay: `${serviceCategory} · Tailored Finish`,
      },
      {
        scene: 'Scene 3: Call to Action',
        timing: '10–15s',
        visual: `Close-up luminous finish with ${salonName} logo frame and booking prompt.`,
        textOverlay: promoSticker || 'DM "BOOK" for chair slots',
      },
    ],
    googleReviewReply: `Thank you so much for trusting ${salonName} in ${cityShort} with your ${serviceCategory.toLowerCase()} appointment! We loved crafting a soft, luminous finish tailored just for you and can’t wait to welcome you back soon.`,
  };
}

export function buildFallbackConsultFormula(params: {
  city: string;
  mode: ConsultMode;
  shadeName: string;
  finish: ConsultFinish;
}): ConsultFormula {
  const { city, mode, shadeName, finish } = params;
  const finishLabel =
    finish === 'chrome'
      ? 'Chrome Pearl'
      : finish === 'gloss'
        ? 'Glass Shine'
        : 'Matte Velvet';
  const isDelhiOrMumbai =
    city.toLowerCase().includes('delhi') || city.toLowerCase().includes('mumbai');

  if (mode === 'nails') {
    return {
      undertoneMatchScore: 95,
      undertoneMatchLabel: `95% Match — ${shadeName} (${finishLabel})`,
      detectedUndertone: 'Warm-Neutral',
      recommendedService: `Russian BIAB Gel Manicure · ${finishLabel}`,
      estimatedTicketValue: isDelhiOrMumbai ? '₹2,200 – ₹3,800' : '₹1,600 – ₹2,800',
      stylistNotes: `Prep cuticle plate cleanly, apply a sheer builder base for crisp apex strength, and layer two ultra-thin coats of ${shadeName}. Seal with a ${finishLabel.toLowerCase()} top coat and cure 60s under LED.`,
      lipLinerOrTonerPairing:
        finish === 'chrome'
          ? 'Buff fine white-pearl mirror powder over non-wipe top coat before final double seal.'
          : 'Pair with warm champagne cuticle oil and matching almond tip shaping.',
      maintenanceAdvice:
        'Apply nourishing cuticle oil nightly and wear gloves during water-heavy tasks for 3–4 weeks of chip-free wear.',
    };
  }

  if (mode === 'lip') {
    return {
      undertoneMatchScore: 93,
      undertoneMatchLabel: `93% Match — ${shadeName} (${finishLabel})`,
      detectedUndertone: 'Warm-Neutral',
      recommendedService: 'Bridal Soft-Glam Lip & Cheek Consultation',
      estimatedTicketValue: isDelhiOrMumbai ? '₹6,500 – ₹10,500' : '₹5,000 – ₹8,500',
      stylistNotes: `Prep lips with hydrating balm 10 minutes prior, blot gently, and feather ${shadeName} slightly toward the center for a plush, photo-friendly ${finishLabel.toLowerCase()} finish that holds across indoor and daylight settings.`,
      lipLinerOrTonerPairing:
        'Pair with a soft rose-brown neutral lip liner softly diffused at the cupid’s bow.',
      maintenanceAdvice:
        'Carry a tinted balm with similar undertone for effortless touch-ups between functions.',
    };
  }

  return {
    undertoneMatchScore: 93,
    undertoneMatchLabel: `93% Match — ${shadeName} (${finishLabel})`,
    detectedUndertone: 'Warm-Neutral',
    recommendedService:
      mode === 'hairstyle'
        ? 'Signature Cut, Blowout & Gloss Ritual'
        : 'Dimensional Gloss + Bond Repair Ritual',
    estimatedTicketValue: isDelhiOrMumbai ? '₹6,500 – ₹10,500' : '₹5,000 – ₹8,500',
    stylistNotes: `Formulate ${shadeName} as a demi-permanent glaze with bond-building protection to enhance shine without harsh lift. Maintain soft depth at the root area for effortless grow-out.`,
    lipLinerOrTonerPairing:
      'Pair with a balanced warm-neutral demi toner at level 7–8 for zero brassiness.',
    maintenanceAdvice:
      'Use sulfate-free color-safe shampoo and cool-water rinses to keep gloss luminosity lasting 6–8 weeks.',
  };
}

export function buildFallbackHairstyleAnalysis(params: {
  presetName: string;
  family: string;
  city: string;
}): HairstyleAnalysis {
  const { presetName, family } = params;
  return {
    faceShapeDetected: 'Oval / Soft Heart',
    matchScore: 94,
    whyItFlatters: `${presetName} creates balanced vertical framing and soft cheekbone lift, working harmoniously with your natural proportions while adding editorial ${family.toLowerCase()} movement.`,
    stylingTips: [
      'Blow-dry the front framing sections away from the face with a medium round brush.',
      'Lock in bounce with a cool-shot pass and lightweight humidity-shielding shine mist.',
      'Finish mid-lengths with one drop of camellia oil for mirror-soft separation.',
    ],
    maintenanceAdvice:
      'Schedule a light framing trim every 6–8 weeks to keep layers feather-soft and balanced.',
    recommendedProducts:
      'Volumizing root mist, heat-protectant silk serum & flexible bridal finish spray',
    estimatedChairTime: presetName.toLowerCase().includes('updo') || presetName.toLowerCase().includes('bridal')
      ? '60 – 90 mins'
      : '45 – 75 mins',
  };
}

export function buildFallbackGlowUpStrategy(params: {
  occasion: GlowUpOccasion;
  preferences: string;
  salonName: string;
  city: string;
}): GlowUpStrategy {
  const { occasion, preferences, salonName } = params;
  const prefNote = preferences.trim()
    ? ` Tailored around your note: “${preferences.trim()}”.`
    : '';

  if (occasion === 'Bridal Makeover') {
    return {
      headlineTitle: 'Royal Soft-Glam Bridal Glow-Up',
      occasion,
      matchConfidence: 96,
      profile: {
        faceShape: 'Oval / Soft Heart',
        skinUndertone: 'Warm Golden-Neutral',
        hairTexture: 'Silky Medium-Thick with Soft Volume',
        bestFeatures: ['Defined cheekbones', 'Expressive almond eyes', 'Balanced jawline'],
        summary: `A luminous bridal palette built to harmonize with warm golden lighting and heirloom jewelry.${prefNote}`,
      },
      skincarePrep: {
        salonTreatment: 'Hydra-Glow Bridal Facial + Barrier Repair',
        prepTimeline: 'Start 14 days prior; final glass-skin veil 48 hours before ceremony',
        steps: [
          'Gentle enzyme polish + lactic glow mask to refine visible skin texture without sensitivity.',
          'Deep hyaluronic infusion & ceramide barrier seal for crease-free bridal foundation.',
          'Lymphatic ice-globe sculpting + peptide eye patch right before makeup prep.',
        ],
      },
      hairBlueprint: {
        hairstyles: [
          {
            name: 'Voluminous Bridal Waves',
            whyItFlatters: 'Creates soft frame fullness beside the cheekbones and catches gold highlights effortlessly.',
          },
          {
            name: 'Romantic Low Chignon Updo',
            whyItFlatters: 'Elevates neckline proportions and spotlights statement earrings and maang tikka.',
          },
        ],
        colorSwatches: [
          { name: 'Honey Caramel Balayage', hex: '#C68B59', note: 'Face-framing ribbons' },
          { name: 'Espresso Gloss', hex: '#3B231A', note: 'Mirror-shine root depth' },
          { name: 'Cinnamon Sheen', hex: '#9F5A3B', note: 'Warm bridal dimension' },
        ],
        toningNotes:
          'Formulate with ammonia-free demi gloss + bond builder; keep roots softly shadowed at level 4 for seamless photos and zero brassiness.',
      },
      makeupPalette: {
        eyeMakeupStyle: 'Soft Bronze Halo Eye with Champagne Inner Corner',
        baseFinish: 'Luminous Dewy Silk',
        blushPlacement: 'High-cheek upward sweep blending toward temples for sculpted lift',
        swatches: [
          { name: 'Royal Bridal Crimson', hex: '#9B1B30', note: 'Ceremony lip' },
          { name: 'Spiced Chai Nude', hex: '#A87260', note: 'Soft reception lip' },
          { name: 'Warm Blush Rose', hex: '#C88F98', note: 'Velvet cheek drape' },
        ],
      },
      nailsAndFinishing: {
        nailShape: 'Soft Almond',
        gelSwatches: [
          { name: 'Rose Quartz Chrome', hex: '#E3B7C0', note: 'Daylight pearlescent glaze' },
          { name: 'Bridal Maroon', hex: '#6D1B2B', note: 'Matching lehenga jewel' },
        ],
        browAndLashTips:
          'Feather brows softly upward with clear lamination gel and pair wispy corner clusters for lifted eye definition.',
      },
      upsellPackage: {
        packageName: 'Signature Bridal 360° Couture Suite',
        includedServices: [
          'Hydra-Glow Facial + Barrier Repair',
          'Dimensional Gloss & Bond Repair Ritual',
          'Soft-Glam Bridal Trial + Ceremony Look',
          'Russian BIAB Rose Quartz Chrome Nails',
          'Brow Lamination & Wispy Lash Lift',
        ],
        suggestedPriceInr: '₹28,500',
        estimatedDuration: '2 Visits · ~5.5 hrs total',
        pitchLine: `Designed exclusively by ${salonName} so skin, hair, makeup, and nails photograph seamlessly from daylight portraits to midnight lights.`,
      },
    };
  }

  if (occasion === 'Festive / Party Glam') {
    return {
      headlineTitle: 'Candlelit Festive Radiance Edit',
      occasion,
      matchConfidence: 95,
      profile: {
        faceShape: 'Oval / Soft Heart',
        skinUndertone: 'Warm Olive-Neutral',
        hairTexture: 'Medium Density with Natural Movement',
        bestFeatures: ['High cheekbones', 'Warm eye depth', 'Balanced lip symmetry'],
        summary: `Rich jewel tones and liquid-glass shine calibrated to glow under festive chandelier light.${prefNote}`,
      },
      skincarePrep: {
        salonTreatment: 'Instant Champagne Radiance Facial + Gua Sha Lift',
        prepTimeline: 'Book 2–4 days before the event for peak luminosity',
        steps: [
          'Micro-exfoliating rosewater peel to clear dullness around cheeks and nose.',
          'Niacinamide + vitamin C glow serum layered under a chilled sheet mask.',
          'Sculpting jawline massage for crisp side-profile definition.',
        ],
      },
      hairBlueprint: {
        hairstyles: [
          {
            name: 'Hollywood Vintage Curls',
            whyItFlatters: 'Draws attention diagonally across the cheekbones for red-carpet symmetry.',
          },
          {
            name: 'Layered Butterfly Blowout',
            whyItFlatters: 'Adds airy crown lift and glamorous movement for evening dancing.',
          },
        ],
        colorSwatches: [
          { name: 'Cherry Cola Gloss', hex: '#5D1E28', note: 'Subtle jewel sheen' },
          { name: 'Chocolate Truffle', hex: '#4E2E22', note: 'Rich satin base' },
          { name: 'Copper Auburn Ribbons', hex: '#A84A28', note: 'Lit-from-within warmth' },
        ],
        toningNotes:
          'Layer a reflective sheer copper-chocolate glaze with cool-water final seal for maximum flash reflection.',
      },
      makeupPalette: {
        eyeMakeupStyle: 'Smoky Cocoa Wing with Liquid Gold Shimmer Center',
        baseFinish: 'Satin-Glow Velvet',
        blushPlacement: 'Mid-cheek apple flush softly diffused into warm bronzer',
        swatches: [
          { name: 'Berry Velvet', hex: '#7A2848', note: 'Evening statement lip' },
          { name: 'Terracotta Nude', hex: '#B86B58', note: 'Effortless warm lip' },
          { name: 'Champagne Rose', hex: '#D49EA6', note: 'Dewy cheekbone blush' },
        ],
      },
      nailsAndFinishing: {
        nailShape: 'Tapered Squoval',
        gelSwatches: [
          { name: 'Champagne Shimmer', hex: '#DFC49C', note: 'Festive metallic sheen' },
          { name: 'Emerald Velvet', hex: '#1D5444', note: 'Deep cat-eye contrast' },
        ],
        browAndLashTips:
          'Define outer brows with a soft taupe micro-pencil and tightline upper lashes in espresso brown.',
      },
      upsellPackage: {
        packageName: 'Festive Red-Carpet Glow Package',
        includedServices: [
          'Instant Champagne Radiance Facial',
          'Glass-Shine Gloss & Blowout Styling',
          'Candlelit Party Glam Makeup',
          'Gel Chrome Manicure & Cuticle Ritual',
        ],
        suggestedPriceInr: '₹14,900',
        estimatedDuration: '1 Visit · ~3.5 hrs',
        pitchLine: `Your one-appointment festive transformation at ${salonName} — walk out camera-ready from crown to fingertips.`,
      },
    };
  }

  if (occasion === 'Pre-Wedding Skin & Hair Prep') {
    return {
      headlineTitle: '6-Week Pre-Wedding Luminosity Plan',
      occasion,
      matchConfidence: 96,
      profile: {
        faceShape: 'Balanced Oval',
        skinUndertone: 'Warm-Neutral',
        hairTexture: 'Healthy Lengths Ready for Gloss & Repair',
        bestFeatures: ['Natural skin glow', 'Expressive brow arch', 'Balanced mid-face'],
        summary: `A calm, progressive salon prep calendar that protects barrier strength and builds mirror-smooth hair density before wedding week.${prefNote}`,
      },
      skincarePrep: {
        salonTreatment: 'Hydra-Glow Facial + Ceramide Barrier Reset (Series of 3)',
        prepTimeline: 'Bi-weekly sessions starting 6 weeks prior to wedding week',
        steps: [
          'Weeks 6–4: Gentle clarifying hydra-polish + deep scalp detox ritual.',
          'Weeks 3–2: Peptide collagen infusion + targeted under-eye brightening mask.',
          'Week 1: Ultra-soothing barrier repair veil + SPF discipline for luminous makeup grip.',
        ],
      },
      hairBlueprint: {
        hairstyles: [
          {
            name: 'Soft Curtain Bangs',
            whyItFlatters: 'Frames every pre-wedding shoot softly and grows gracefully for bridal updos.',
          },
          {
            name: 'Feathered Shoulder Layers',
            whyItFlatters: 'Adds natural movement while preserving dense ends for bridal styling.',
          },
        ],
        colorSwatches: [
          { name: 'Honey Caramel Melt', hex: '#C68B59', note: 'Soft sunlit lift' },
          { name: 'Smoky Ash Brown', hex: '#6E6058', note: 'Zero-brass toning' },
          { name: 'Espresso Gloss', hex: '#3B231A', note: 'Sealing silk shine' },
        ],
        toningNotes:
          'Complete primary dimension 3 weeks out, followed by a clear bond-building mirror gloss 5 days before the first function.',
      },
      makeupPalette: {
        eyeMakeupStyle: 'Barely-There Rose-Bronze Tint & Defined Lash Line',
        baseFinish: 'Fresh Hydrated Dewy',
        blushPlacement: 'Sun-kissed bridge-and-cheek warmth for effortless daytime shoots',
        swatches: [
          { name: 'Petal Pink', hex: '#D89BA6', note: 'Soft daytime lip' },
          { name: 'Peachy Coral', hex: '#D97A68', note: 'Haldi / Mehendi glow' },
          { name: 'Dusty Mauve', hex: '#9E6B74', note: 'Subtle tint & blush' },
        ],
      },
      nailsAndFinishing: {
        nailShape: 'Almond Builder Overlay',
        gelSwatches: [
          { name: 'Milky French Glaze', hex: '#F3ECE7', note: 'Clean strengthening BIAB' },
          { name: 'Glazed Donut Pearl', hex: '#EFE6DF', note: 'Timeless bridal shine' },
        ],
        browAndLashTips:
          'Start nightly castor-peptide brow/lash conditioning 4 weeks out; book gentle brow sculpting 3 days prior.',
      },
      upsellPackage: {
        packageName: 'Pre-Wedding Radiance Countdown Club',
        includedServices: [
          '3-Session Hydra-Glow & Barrier Facial Series',
          'Keratin Bond-Repair Hair Spa + Precision Trim',
          'Dimension Gloss Refresh & Toning',
          'Strengthening BIAB Nail Overlay Prep',
        ],
        suggestedPriceInr: '₹22,500',
        estimatedDuration: '3 Scheduled Visits',
        pitchLine: `Build effortless, camera-ready glow gradually at ${salonName} so wedding week feels calm, radiant, and stress-free.`,
      },
    };
  }

  return {
    headlineTitle: 'Everyday Chic Effortless Refresh',
    occasion,
    matchConfidence: 94,
    profile: {
      faceShape: 'Oval / Soft Heart',
      skinUndertone: 'Warm-Neutral',
      hairTexture: 'Easy-Style Natural Flow',
      bestFeatures: ['Clean cheekbone line', 'Bright eyes', 'Soft facial symmetry'],
      summary: `An elevated, low-maintenance beauty blueprint crafted to look polished in under 10 minutes each morning.${prefNote}`,
    },
    skincarePrep: {
      salonTreatment: 'Hydra-Glow Express Facial + Oxygen Mist',
      prepTimeline: 'Monthly maintenance ritual for consistently fresh texture',
      steps: [
        'Mild amino-acid cleanse + ultrasonic pore refresh for breathable clarity.',
        'Lightweight hyaluronic + squalane hydration mist for smooth skin bounce.',
        'Sheer tinted mineral barrier finish that doubles as a daily primer.',
      ],
    },
    hairBlueprint: {
      hairstyles: [
        {
          name: 'Textured Long Bob',
          whyItFlatters: 'Sharpens the jawline softly and air-dries cleanly with zero heat effort.',
        },
        {
          name: 'Soft Curtain Bangs',
          whyItFlatters: 'Opens up the eyes instantly and gives ponytail days an editorial finish.',
        },
      ],
      colorSwatches: [
        { name: 'Chocolate Truffle', hex: '#4E2E22', note: 'Low-maintenance gloss' },
        { name: 'Honey Caramel Face Frame', hex: '#C68B59', note: 'Subtle brightening' },
        { name: 'Rose Gold Tint', hex: '#D48C94', note: 'Sheer modern warmth' },
      ],
      toningNotes:
        'Keep soft melted roots with delicate micro-ribbons around the temples so grow-out looks effortless for 10–12 weeks.',
    },
    makeupPalette: {
      eyeMakeupStyle: 'Soft Taupe Wash & Curled Glossy Lashes',
      baseFinish: 'Breathable Satin Dew',
      blushPlacement: 'High-apple cream blush tapped gently upward toward the outer eye',
      swatches: [
        { name: 'Warm Blush Rose', hex: '#C88F98', note: 'Signature daily lip' },
        { name: 'Dusty Mauve', hex: '#9E6B74', note: 'Work-to-dinner mauve' },
        { name: 'Almond Nude', hex: '#CFA895', note: 'Cream cheek tint' },
      ],
    },
    nailsAndFinishing: {
      nailShape: 'Short Squoval',
      gelSwatches: [
        { name: 'Almond Nude', hex: '#CFA895', note: 'Timeless polished hands' },
        { name: 'Milky French Glaze', hex: '#F3ECE7', note: 'Sheer clean manicure' },
      ],
      browAndLashTips:
        'Book a 20-minute lash tint & soft brow clean-up to wake up looking groomed every day.',
    },
    upsellPackage: {
      packageName: 'Signature Everyday Chic Refresh',
      includedServices: [
        'Hydra-Glow Express Facial',
        'Precision Cut + Gloss Blowout',
        'Lash Lift & Brow Shaping',
        'Minimalist Gel Polish Manicure',
      ],
      suggestedPriceInr: '₹8,900',
      estimatedDuration: '1 Visit · ~2.5 hrs',
      pitchLine: `Walk out of ${salonName} with an effortlessly polished routine designed to flatter your features all month long.`,
    },
  };
}



import type {
  BrandTone,
  CompetitorRadarReport,
  ConsultFinish,
  ConsultFormula,
  ConsultMode,
  EmptyChairCampaign,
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


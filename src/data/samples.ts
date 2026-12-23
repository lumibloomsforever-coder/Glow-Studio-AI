import type { LookbookEntry, ServiceCategory } from '../types';

export const ASSETS = {
  balayageBefore: '/src/assets/images/balayage_before_1798054472659.jpg',
  balayageAfter: '/src/assets/images/balayage_after_1798054474237.jpg',
  bridalBefore: '/src/assets/images/bridal_before_1798054474898.jpg',
  bridalAfter: '/src/assets/images/bridal_after_1798054473958.jpg',
  keratinBefore: '/src/assets/images/keratin_before_1798055892182.jpg',
  keratinAfter: '/src/assets/images/keratin_after_1798055892651.jpg',
  nailsBefore: '/src/assets/images/nails_before_1798055893158.jpg',
  nailsRoseQuartzAfter: '/src/assets/images/nails_rose_quartz_after_1798055893410.jpg',
};

export const SAMPLE_SETS: Array<{
  id: string;
  label: string;
  serviceCategory: ServiceCategory;
  salonName: string;
  instagramHandle: string;
  promoSticker: string;
  city: string;
  beforeUrl: string;
  afterUrl: string;
}> = [
  {
    id: 'balayage',
    label: 'Balayage',
    serviceCategory: 'Hair Color & Balayage',
    salonName: 'Maison Kaur Hair Studio',
    instagramHandle: '@maisonkaurstudio',
    promoSticker: '20% Off First Color Visit',
    city: 'Ludhiana, Punjab',
    beforeUrl: ASSETS.balayageBefore,
    afterUrl: ASSETS.balayageAfter,
  },
  {
    id: 'bridal',
    label: 'Bridal Glam',
    serviceCategory: 'Bridal & Party Makeup',
    salonName: 'Noor Bridal Atelier',
    instagramHandle: '@noorbridalatelier',
    promoSticker: 'Bridal Slots Open',
    city: 'Chandigarh, Sector 17',
    beforeUrl: ASSETS.bridalBefore,
    afterUrl: ASSETS.bridalAfter,
  },
  {
    id: 'keratin',
    label: 'Keratin',
    serviceCategory: 'Keratin & Smoothing',
    salonName: 'Loom & Gloss Salon',
    instagramHandle: '@loomandgloss',
    promoSticker: 'Free Gloss Finish',
    city: 'South Delhi, GK II',
    beforeUrl: ASSETS.keratinBefore,
    afterUrl: ASSETS.keratinAfter,
  },
  {
    id: 'nails',
    label: 'Chrome Nails',
    serviceCategory: 'Nail Art & Skin',
    salonName: 'Velvet Rose Nail Bar',
    instagramHandle: '@velvetrosenails',
    promoSticker: 'Book via DM',
    city: 'Mumbai, Bandra West',
    beforeUrl: ASSETS.nailsBefore,
    afterUrl: ASSETS.nailsRoseQuartzAfter,
  },
];

export const SEED_LOOKBOOK: LookbookEntry[] = [
  {
    id: 'seed-balayage-01',
    salonName: 'Maison Kaur Hair Studio',
    instagramHandle: '@maisonkaurstudio',
    promoSticker: '20% Off First Color Visit',
    city: 'Ludhiana, Punjab',
    brandTone: 'Luxury & Editorial',
    serviceCategory: 'Hair Color & Balayage',
    filterGroup: 'Hair Color',
    title: 'Dimensional Caramel Balayage',
    shape: 'arch',
    beforeImage: ASSETS.balayageBefore,
    afterImage: ASSETS.balayageAfter,
    createdAt: '2026-12-20',
    analysis: {
      lookbookTitle: 'Dimensional Caramel Balayage',
      technique: 'Hand-painted open-air caramel balayage with soft espresso root melt and shine gloss',
      colorTones: ['Espresso Root', 'Warm Caramel', 'Toasted Honey', 'Champagne Veil'],
      visibleImprovements: [
        'Replaced flat grown-out lengths with flowing multi-tonal movement',
        'Neutralized uneven brassiness into a cohesive warm caramel sheen',
        'Sealed dry ends with a silk blowout and refined perimeter shaping',
      ],
      maintenanceTip: 'Book a quick toning gloss every 8 weeks and wash with sulfate-free care to keep warmth rich.',
      estimatedDuration: '3.0 – 3.5 hours',
      instagramHook: 'From flat brassy grow-out to glossy caramel waves in one chair session.',
      instagramCaption:
        'From flat brassy grow-out to glossy caramel waves in one chair session.\n\nAt Maison Kaur Hair Studio, we hand-painted fine honey-caramel ribbons off a seamless root melt so her grow-out looks effortless for months.\n\nSwipe left for the untouched before photo.\n\nDM @maisonkaurstudio or book your consultation in Ludhiana—mention "20% Off First Color Visit" this month.',
      hashtags: [
        '#LudhianaHair',
        '#LudhianaSalon',
        '#SarabhaNagarStyle',
        '#PunjabSalon',
        '#CaramelBalayage',
        '#DimensionalBrunette',
        '#HoneyBalayage',
        '#HairTransformation',
        '#RootMelt',
        '#GlossyWaves',
        '#LuxurySalonIndia',
        '#BalayageSpecialist',
        '#BeforeAndAfterHair',
        '#HealthyHairColor',
        '#MaisonKaurStudio',
      ],
      whatsappPromo:
        'Hello from Maison Kaur Hair Studio, Ludhiana! We just opened two weekend chairs for our Dimensional Caramel Balayage with 20% off first color visits. Reply "GLOW" to hold your time.',
      trendingAudioHook:
        'Soft sped-up R&B acoustic beat with a crisp snap transition on the 4-second beat drop.',
      reelScript: [
        {
          scene: 'Scene 1: Hook Shot',
          timing: '0–4s',
          visual: 'Slow pan behind the chair showing dull grown-out hair before parting sections.',
          textOverlay: 'Wait until you see the brass disappear…',
        },
        {
          scene: 'Scene 2: Transition Reveal',
          timing: '4–10s',
          visual: 'Hand wave over the lens cutting cleanly into glossy caramel waves catching window light.',
          textOverlay: 'Dimensional Caramel Balayage · 3 hrs',
        },
        {
          scene: 'Scene 3: Call to Action',
          timing: '10–15s',
          visual: 'Gentle hair bounce close-up fading into salon handle & city card.',
          textOverlay: 'DM @maisonkaurstudio · Ludhiana',
        },
      ],
      googleReviewReply:
        'Thank you so much for trusting Maison Kaur Hair Studio with your hair color in Ludhiana! It was a joy crafting your Dimensional Caramel Balayage, and we cannot wait to welcome you back for your next shine gloss.',
    },
  },
  {
    id: 'seed-bridal-01',
    salonName: 'Noor Bridal Atelier',
    instagramHandle: '@noorbridalatelier',
    promoSticker: 'Bridal Slots Open',
    city: 'Chandigarh, Sector 17',
    brandTone: 'Luxury & Editorial',
    serviceCategory: 'Bridal & Party Makeup',
    filterGroup: 'Bridal Glam',
    title: 'Soft Glam South Asian Bridal Makeover',
    shape: 'capsule',
    beforeImage: ASSETS.bridalBefore,
    afterImage: ASSETS.bridalAfter,
    createdAt: '2026-12-18',
    analysis: {
      lookbookTitle: 'Soft Glam South Asian Bridal Makeover',
      technique: 'Hydrating skin-prep airbrush base with champagne-bronze eyes, winged liner & satin lip',
      colorTones: ['Luminous Dew', 'Champagne Gold', 'Warm Bronze', 'Rose Nude'],
      visibleImprovements: [
        'Evened natural complexion while maintaining breathable, real-skin luminosity',
        'Sculpted and lifted eye contour with soft bronze shadow and fine liner',
        'Balanced cheeks and lips with timeless rose-nude warmth and gold accents',
      ],
      maintenanceTip: 'Blot gently with rice papers between wedding portraits instead of layering extra powder.',
      estimatedDuration: '2.0 – 2.5 hours',
      instagramHook: 'Bridal skin that stays luminous and real—even under unfiltered daylight.',
      instagramCaption:
        'Bridal skin that stays luminous and real—even under unfiltered daylight.\n\nOur bride requested effortless romance without heavy caking. We paired hydrating skin prep with champagne-gold accents, softly winged eyes, and a satin rose-nude lip.\n\nSwipe to view the bare-skin before.\n\n2027 bridal dates are filling at @noorbridalatelier in Sector 17, Chandigarh—DM us to reserve your trial.',
      hashtags: [
        '#ChandigarhBridal',
        '#ChandigarhMakeupArtist',
        '#SoftGlamBride',
        '#SouthAsianBride',
        '#PunjabiBride',
        '#DewyBridalSkin',
        '#Sector17Chandigarh',
        '#BridalMakeoverIndia',
        '#EditorialBridal',
        '#BeforeAndAfterMakeup',
        '#NaturalBridalGlam',
        '#LuxuryMUA',
        '#WeddingSeasonIndia',
        '#GoldAccentMakeup',
        '#NoorBridalAtelier',
      ],
      whatsappPromo:
        'Warm greetings from Noor Bridal Atelier, Chandigarh! Our bridal slots for the upcoming season are officially open. Reply "BRIDE" for our private consultation brochure and trial availability.',
      trendingAudioHook:
        'Dreamy instrumental violin cover of a classic romantic ballad, swelling gently at 0:05.',
      reelScript: [
        {
          scene: 'Scene 1: Hook Shot',
          timing: '0–4s',
          visual: 'Natural daylight portrait of bare-skin bride smiling quietly in her silk robe.',
          textOverlay: 'She asked for “skin that still looks like skin.”',
        },
        {
          scene: 'Scene 2: Transition Reveal',
          timing: '4–10s',
          visual: 'Makeup brush swipe across camera opening onto full luminous bridal glam turning toward the window.',
          textOverlay: 'Soft Glam Bridal · Dewy & Timeless',
        },
        {
          scene: 'Scene 3: Call to Action',
          timing: '10–15s',
          visual: 'Close-up of champagne eye shimmer & earrings with booking sticker overlay.',
          textOverlay: 'Bridal Slots Open · @noorbridalatelier',
        },
      ],
      googleReviewReply:
        'Thank you for choosing Noor Bridal Atelier for your special celebration in Chandigarh! Creating your Soft Glam South Asian Bridal Makeover was an absolute honor—wishing you a lifetime of joy and glowing memories.',
    },
  },
  {
    id: 'seed-keratin-01',
    salonName: 'Loom & Gloss Salon',
    instagramHandle: '@loomandgloss',
    promoSticker: 'Free Gloss Finish',
    city: 'South Delhi, GK II',
    brandTone: 'Warm & Friendly',
    serviceCategory: 'Keratin & Smoothing',
    filterGroup: 'Keratin & Hair',
    title: 'Frizz-Free Glass Hair Keratin',
    shape: 'scallop',
    beforeImage: ASSETS.keratinBefore,
    afterImage: ASSETS.keratinAfter,
    createdAt: '2026-12-16',
    analysis: {
      lookbookTitle: 'Frizz-Free Glass Hair Keratin',
      technique: 'Amino-keratin smoothing infusion sealed with micro-plate pass and cold shine gloss',
      colorTones: ['Espresso Mirror', 'Silken Charcoal', 'High-Gloss Reflection'],
      visibleImprovements: [
        'Transformed puffy, frizz-prone curls into fluid mirror-sleek strands',
        'Cut daily styling time in half with humidity-resistant cuticle sealing',
        'Created razor-clean, healthy-looking perimeter ends with zero breakage',
      ],
      maintenanceTip: 'Wait 48 hours before tying hair up and use sodium-chloride-free shampoo for 4-month smoothness.',
      estimatedDuration: '2.5 – 3.0 hours',
      instagramHook: 'Humidity does not stand a chance against this glass-hair mirror finish.',
      instagramCaption:
        'Humidity does not stand a chance against this glass-hair mirror finish.\n\nOur client came in battling dry, puffy curls and spent 45 minutes flat-ironing every morning. After one amino-keratin infusion at Loom & Gloss Salon, her hair flows like liquid silk.\n\nDrag or swipe to compare the transformation.\n\nReady to simplify your mornings? Book at @loomandgloss in GK II, South Delhi.',
      hashtags: [
        '#DelhiHairSalon',
        '#GKIISalon',
        '#GlassHair',
        '#KeratinTreatmentDelhi',
        '#FrizzFreeHair',
        '#HairSmoothing',
        '#LiquidHair',
        '#SouthDelhiBeauty',
        '#BeforeAndAfterHair',
        '#HealthyShine',
        '#KeratinTransformation',
        '#SilkHair',
        '#HumidityProofHair',
        '#LuxuryHairCare',
        '#LoomAndGlossSalon',
      ],
      whatsappPromo:
        'Hi from Loom & Gloss Salon, GK II! Fighting frizz this season? Book our Frizz-Free Glass Hair Keratin this week and receive a complimentary cold shine gloss finish. Reply "SILK" to reserve.',
      trendingAudioHook:
        'Crisp lo-fi beat with an ASMR hair-brush glide sound fading into an upbeat chic pop loop.',
      reelScript: [
        {
          scene: 'Scene 1: Hook Shot',
          timing: '0–4s',
          visual: 'Natural light clip lifting dry, frizzy wavy lengths to show volume and puffiness.',
          textOverlay: 'Tired of 45-minute morning straightening?',
        },
        {
          scene: 'Scene 2: Transition Reveal',
          timing: '4–10s',
          visual: 'Wide-tooth comb gliding straight down revealing liquid mirror-shine keratin hair swinging gently.',
          textOverlay: 'Frizz-Free Glass Hair Keratin',
        },
        {
          scene: 'Scene 3: Call to Action',
          timing: '10–15s',
          visual: 'Close-up of glossy ends reflecting light with handle and offer tag.',
          textOverlay: 'Free Gloss Finish · @loomandgloss',
        },
      ],
      googleReviewReply:
        'Thank you for sharing such kind words about your Keratin & Smoothing visit at Loom & Gloss Salon in GK II, South Delhi! We are thrilled you love your frizz-free glass hair shine and look forward to seeing you again soon.',
    },
  },
  {
    id: 'seed-nails-01',
    salonName: 'Velvet Rose Nail Bar',
    instagramHandle: '@velvetrosenails',
    promoSticker: 'Book via DM',
    city: 'Mumbai, Bandra West',
    brandTone: 'Trendy & Gen-Z',
    serviceCategory: 'Nail Art & Skin',
    filterGroup: 'Nails & Skin',
    title: 'Rose Quartz Chrome Nail Extensions',
    shape: 'arch',
    beforeImage: ASSETS.nailsBefore,
    afterImage: ASSETS.nailsRoseQuartzAfter,
    createdAt: '2026-12-14',
    analysis: {
      lookbookTitle: 'Rose Quartz Chrome Nail Extensions',
      technique: 'Structured almond soft-gel extensions topped with pearlescent rose-quartz chrome glaze',
      colorTones: ['Ballet Pink', 'Rose Quartz Pearl', 'Iridescent Mirror Glaze'],
      visibleImprovements: [
        'Extended short bare nails into balanced, flattering almond proportions',
        'Detailed and hydrated dry cuticles for crisp editorial framing',
        'Layered ultra-fine pearl chrome for luminous glass reflection in every angle',
      ],
      maintenanceTip: 'Massage botanical cuticle oil around nail beds nightly to keep extensions glossy for 4 weeks.',
      estimatedDuration: '1.5 – 2.0 hours',
      instagramHook: 'From short bare nails to pearlescent rose-quartz perfection.',
      instagramCaption:
        'From short bare nails to pearlescent rose-quartz perfection.\n\nWe transformed unpolished natural nails into sculpted almond extensions finished with sheer ballet-pink chrome glaze—soft, glossy, and obsessively photogenic.\n\nSwipe to see the bare-nail before.\n\nBook via DM at @velvetrosenails in Bandra West, Mumbai before weekend slots disappear.',
      hashtags: [
        '#MumbaiNailArt',
        '#BandraWestNails',
        '#RoseQuartzNails',
        '#ChromeNailsIndia',
        '#AlmondExtensions',
        '#BalletPinkNails',
        '#GlazedNails',
        '#NailTransformation',
        '#LuxuryNailBar',
        '#BandraSalon',
        '#BeforeAndAfterNails',
        '#CleanGirlNails',
        '#SoftGelExtensions',
        '#BridalNailInspo',
        '#VelvetRoseNailBar',
      ],
      whatsappPromo:
        'Hey gorgeous! Velvet Rose Nail Bar Bandra West has 3 slots left this week for our viral Rose Quartz Chrome Extensions. Reply "CHROME" to lock your chair before Friday fills up.',
      trendingAudioHook:
        'Airy dreamy synth-pop chime loop synced to finger taps showing off the pearl glaze shimmer.',
      reelScript: [
        {
          scene: 'Scene 1: Hook Shot',
          timing: '0–4s',
          visual: 'Top-down frame of bare natural short nails resting on cream linen.',
          textOverlay: 'Day 0: Short, bare & ready for magic',
        },
        {
          scene: 'Scene 2: Transition Reveal',
          timing: '4–10s',
          visual: 'Hands drop below frame and rise into sunlight sparkling with almond rose-quartz chrome nails.',
          textOverlay: 'Rose Quartz Chrome Extensions',
        },
        {
          scene: 'Scene 3: Call to Action',
          timing: '10–15s',
          visual: 'Slow hand roll over travertine stone showing glossy mirror reflections.',
          textOverlay: 'Book via DM · @velvetrosenails',
        },
      ],
      googleReviewReply:
        'We appreciate your lovely review of Velvet Rose Nail Bar in Bandra West! Creating your Rose Quartz Chrome Nail Extensions was so much fun—see you in 4 weeks for your next glossy refresh.',
    },
  },
];

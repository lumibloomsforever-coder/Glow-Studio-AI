import "dotenv/config";
import express, { type Request, type Response } from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

/**
 * Shared server-side Gemini API key lookup in exact requested priority order.
 */
function resolveGeminiApiKey(): string {
  return (
    process.env.VITE_GEMINI_API_KEY ||
    process.env.VITE_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.API_KEY ||
    ""
  ).trim();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== "object") return "";
  const obj = interaction as {
    output_text?: unknown;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; text?: string }>;
    }>;
  };
  if (typeof obj.output_text === "string" && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj.steps)) {
    const joined = obj.steps
      .filter((s) => s?.type === "model_output" && Array.isArray(s.content))
      .flatMap((s) => s.content || [])
      .filter((c) => c?.type === "text" && typeof c.text === "string")
      .map((c) => c.text as string)
      .join("")
      .trim();
    if (joined) return joined;
  }
  return "";
}

/**
 * Safely strips markdown code fences and recovers JSON payloads before JSON.parse().
 */
function safeParseGeminiJson<T = Record<string, unknown>>(rawText: string): T {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error("Empty JSON response");
  }
  const withoutFences = trimmed
    .replace(/^```(?:json|JSON)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(withoutFences) as T;
  } catch {
    const firstBrace = withoutFences.indexOf("{");
    const lastBrace = withoutFences.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(withoutFences.slice(firstBrace, lastBrace + 1)) as T;
    }
    const firstBracket = withoutFences.indexOf("[");
    const lastBracket = withoutFences.lastIndexOf("]");
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      return JSON.parse(withoutFences.slice(firstBracket, lastBracket + 1)) as T;
    }
    throw new Error("Unable to parse JSON from AI response");
  }
}

interface ParsedImage {
  mime_type: string;
  data: string;
}

function parseDataUrl(input: unknown): ParsedImage | null {
  if (typeof input !== "string" || input.length === 0) return null;
  const match = input.match(/^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return null;
  const rawMime = match[1].toLowerCase();
  const mime_type = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
  const data = match[2].replace(/\s+/g, "");
  if (!data || data.length > 10_000_000) return null;
  return { mime_type, data };
}

const allowedTones = new Set([
  "Luxury & Editorial",
  "Warm & Friendly",
  "Trendy & Gen-Z",
]);

const allowedServices = new Set([
  "Hair Color & Balayage",
  "Keratin & Smoothing",
  "Bridal & Party Makeup",
  "Nail Art & Skin",
]);

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 700 * attempt));
      }
    }
  }
  throw lastError;
}

function buildCityHashtagBase(city: string): string {
  return city
    .split(",")[0]
    .trim()
    .replace(/[^a-zA-Z0-9]/g, "");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "18mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/transform", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const {
        salonName,
        instagramHandle,
        promoSticker,
        city,
        brandTone,
        serviceCategory,
        beforeImage,
        afterImage,
      } = req.body ?? {};

      const cleanSalonName =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Our Salon";
      const cleanHandle =
        typeof instagramHandle === "string" && instagramHandle.trim()
          ? instagramHandle.trim().startsWith("@")
            ? instagramHandle.trim().slice(0, 40)
            : `@${instagramHandle.trim().slice(0, 39)}`
          : "";
      const cleanPromo =
        typeof promoSticker === "string" && promoSticker.trim()
          ? promoSticker.trim().slice(0, 60)
          : "";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const cleanTone =
        typeof brandTone === "string" && allowedTones.has(brandTone)
          ? brandTone
          : "Luxury & Editorial";
      const cleanService =
        typeof serviceCategory === "string" && allowedServices.has(serviceCategory)
          ? serviceCategory
          : "Hair Color & Balayage";

      const parsedBefore = parseDataUrl(beforeImage);
      const parsedAfter = parseDataUrl(afterImage);

      if (!parsedBefore || !parsedAfter) {
        res.status(400).json({
          error:
            "Please provide both valid Before and After photos (JPEG, PNG, or WebP).",
        });
        return;
      }

      const cityTagSeed = buildCityHashtagBase(cleanCity) || "Local";

      const systemInstruction = `You are a senior beauty creative director and salon marketing strategist for luxury hair salons, bridal makeup artists, and spas.
Analyze BOTH images carefully: Image 1 is the BEFORE photo and Image 2 is the AFTER photo.
Write tailored, grounded copy specifically reflecting what you actually see in the two photos (texture, tone shifts, finish, placement, luminosity, shaping, blending, styling).
Match the exact Brand Tone requested:
- "Luxury & Editorial": poised, understated, magazine-editorial vocabulary, zero exclamation spam, refined sensory phrasing.
- "Warm & Friendly": inviting, encouraging, conversational, celebratory of the client's confidence.
- "Trendy & Gen-Z": fresh, crisp, contemporary beauty phrasing, scroll-stopping hooks, tasteful modern energy.
Always produce exactly 15 relevant hashtags (each starting with #, no spaces inside a hashtag) mixing localized tags for "${cleanCity}" (e.g., #${cityTagSeed}Hair, #${cityTagSeed}Beauty, etc.) with high-intent service tags.
Keep the Instagram caption formatted with clean line breaks and end with a clear booking CTA mentioning "${cleanSalonName}"${cleanHandle ? ` (${cleanHandle})` : ""} in "${cleanCity}"${cleanPromo ? ` and subtly weaving in the offer "${cleanPromo}"` : ""}.
Keep the WhatsApp Status / Broadcast promo message concise, warm, and ready to paste directly into WhatsApp.
Generate a tight 15-second 3-scene Instagram Reel filming script (Hook shot 0–4s, Transition reveal 4–10s, Call-to-action 10–15s) plus a specific trending audio mood/hook suggestion.
Generate a warm, SEO-friendly Google Review Reply template the salon owner can send when a client reviews this service (referencing "${cleanService}" and "${cleanCity}").`;

      const userPrompt = `Analyze this Before (image 1) and After (image 2) salon transformation and generate a complete Transformation Marketing Kit.

Salon Name: ${cleanSalonName}
Instagram Handle: ${cleanHandle || "Not provided"}
Promotional Offer: ${cleanPromo || "None"}
City / Neighborhood: ${cleanCity}
Brand Tone: ${cleanTone}
Service Category: ${cleanService}

Return strictly matching JSON with:
- lookbookTitle: short editorial 3–6 word title for this transformation
- technique: exact professional technique(s) observed in the after result
- colorTones: 3 to 5 specific color tones, pigments, or finish notes observed
- visibleImprovements: 3 to 4 concrete visual improvements comparing Before to After
- maintenanceTip: 1 practical aftercare sentence the stylist can share with the client
- estimatedDuration: realistic chair time estimate (e.g. "2.5 – 3.5 hours")
- instagramHook: a punchy first line tailored to the transformation
- instagramCaption: complete Instagram carousel caption (3–5 short paragraphs with line breaks, subtle slide cue, and booking CTA for ${cleanSalonName} in ${cleanCity})
- hashtags: array of EXACTLY 15 localized and service-specific hashtags starting with #
- whatsappPromo: concise WhatsApp Status / Broadcast message (2–4 short sentences with booking reply CTA)
- trendingAudioHook: concise suggestion for the Reel audio vibe, beat drop timing, or trending sound style
- reelScript: array of EXACTLY 3 scenes for a 15-second Reel (Scene 1: Hook Shot, Scene 2: Transition Reveal, Scene 3: Call to Action), each with scene, timing, visual, and textOverlay
- googleReviewReply: warm 2–3 sentence Google Review reply template thanking the client for booking this service at ${cleanSalonName} in ${cleanCity}`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: [
            {
              type: "image",
              mime_type: parsedBefore.mime_type,
              data: parsedBefore.data,
            },
            {
              type: "image",
              mime_type: parsedAfter.mime_type,
              data: parsedAfter.data,
            },
            {
              type: "text",
              text: userPrompt,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                lookbookTitle: { type: "string" },
                technique: { type: "string" },
                colorTones: {
                  type: "array",
                  items: { type: "string" },
                },
                visibleImprovements: {
                  type: "array",
                  items: { type: "string" },
                },
                maintenanceTip: { type: "string" },
                estimatedDuration: { type: "string" },
                instagramHook: { type: "string" },
                instagramCaption: { type: "string" },
                hashtags: {
                  type: "array",
                  items: { type: "string" },
                },
                whatsappPromo: { type: "string" },
                trendingAudioHook: { type: "string" },
                reelScript: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      scene: { type: "string" },
                      timing: { type: "string" },
                      visual: { type: "string" },
                      textOverlay: { type: "string" },
                    },
                    required: ["scene", "timing", "visual", "textOverlay"],
                  },
                },
                googleReviewReply: { type: "string" },
              },
              required: [
                "lookbookTitle",
                "technique",
                "colorTones",
                "visibleImprovements",
                "maintenanceTip",
                "estimatedDuration",
                "instagramHook",
                "instagramCaption",
                "hashtags",
                "whatsappPromo",
                "trendingAudioHook",
                "reelScript",
                "googleReviewReply",
              ],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({
          error: "The AI vision analysis returned an empty response. Please try again.",
        });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);

      const rawHashtags = Array.isArray(parsed.hashtags) ? parsed.hashtags : [];
      const hashtags = rawHashtags
        .map((t) => String(t).trim())
        .filter(Boolean)
        .map((t) => (t.startsWith("#") ? t : `#${t.replace(/\s+/g, "")}`))
        .slice(0, 15);

      const rawReel = Array.isArray(parsed.reelScript) ? parsed.reelScript : [];
      const reelScript = rawReel.slice(0, 3).map((item, idx) => {
        const obj = (item ?? {}) as Record<string, unknown>;
        return {
          scene: String(obj.scene || `Scene ${idx + 1}`),
          timing: String(obj.timing || (idx === 0 ? "0–4s" : idx === 1 ? "4–10s" : "10–15s")),
          visual: String(obj.visual || ""),
          textOverlay: String(obj.textOverlay || ""),
        };
      });

      res.json({
        analysis: {
          lookbookTitle: String(parsed.lookbookTitle || `${cleanService} Transformation`),
          technique: String(parsed.technique || ""),
          colorTones: Array.isArray(parsed.colorTones)
            ? parsed.colorTones.map(String).slice(0, 5)
            : [],
          visibleImprovements: Array.isArray(parsed.visibleImprovements)
            ? parsed.visibleImprovements.map(String).slice(0, 5)
            : [],
          maintenanceTip: String(parsed.maintenanceTip || ""),
          estimatedDuration: String(parsed.estimatedDuration || "2 – 3 hours"),
          instagramHook: String(parsed.instagramHook || ""),
          instagramCaption: String(parsed.instagramCaption || ""),
          hashtags,
          whatsappPromo: String(parsed.whatsappPromo || ""),
          trendingAudioHook: String(parsed.trendingAudioHook || ""),
          reelScript,
          googleReviewReply: String(parsed.googleReviewReply || ""),
        },
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      console.error("Error in /api/transform:", err);
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      let message =
        "Unable to generate transformation kit right now. Please try again.";
      if (status === 403 || status === 400) {
        message =
          errorObj?.message?.includes("API_KEY") || status === 403
            ? "Gemini API authentication failed. Please check your API key in Settings > Secrets."
            : errorObj?.message || message;
      } else if (status === 429) {
        message =
          "Rate limit reached on the Gemini API. Please wait a moment and try again.";
      }
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  app.post("/api/consult", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const {
        clientImage,
        shadeName,
        shadeHex,
        mode,
        finish,
        salonName,
        city,
      } = req.body ?? {};

      const parsedImage = parseDataUrl(clientImage);
      if (!parsedImage) {
        res.status(400).json({
          error: "Please upload a valid client consultation photo (JPEG, PNG, or WebP).",
        });
        return;
      }

      const cleanMode =
        mode === "lip"
          ? "Bridal Lip & Blush Shade"
          : mode === "nails"
            ? "Luxury Gel Manicure & Nail Art"
            : mode === "hairstyle"
              ? "Hairstyle, Cut & Styling"
              : "Hair Color & Gloss";
      const cleanFinish =
        finish === "chrome"
          ? "Chrome Pearl"
          : finish === "gloss"
            ? "Glass Shine"
            : "Matte Velvet";
      const cleanShade =
        typeof shadeName === "string" && shadeName.trim()
          ? shadeName.trim().slice(0, 60)
          : mode === "nails"
            ? "Rose Quartz Chrome"
            : "Honey Caramel";
      const cleanHex =
        typeof shadeHex === "string" && /^#[0-9a-fA-F]{6}$/.test(shadeHex)
          ? shadeHex
          : "#C68B59";
      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Atelier Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";

      const systemInstruction = `You are a master celebrity hair colorist, South Asian bridal makeup artist, nail director, and salon consultation specialist.
Analyze the client's photo (skin undertone, hand/nail tone if a hand photo, eye depth, natural hair color, and features) carefully.
Evaluate how well the proposed shade and finish pair with their real features and produce a luxury, chair-ready consultation formula card.
Be realistic, honest, and flattering — give a realistic undertoneMatchScore between 78 and 98 based on actual color harmony.
For Hair Color & Gloss, suggest practical salon formulation notes (developer/toner level, bond repair, sectioning/placement).
For Bridal Lip & Blush Shade, suggest exact lip liner undertone pairing, blush placement, and prep tips.
For Luxury Gel Manicure & Nail Art, suggest cuticle prep, builder/BIAB apex strength, chrome/gloss/matte top coat technique, and nail shape pairing.
Use realistic luxury salon ticket value estimates appropriate for "${cleanCity}" (e.g., INR ₹ ranges like "₹6,500 – ₹9,500" for hair/bridal or "₹1,800 – ₹3,500" for nails in Indian cities, or USD "$" ranges for Western cities).`;

      const userPrompt = `Provide a personalized Virtual Chair Consultation Formula for this client selfie.

Salon: ${cleanSalon}
City: ${cleanCity}
Consultation Mode: ${cleanMode}
Selected Shade: ${cleanShade} (${cleanHex})
Selected Finish: ${cleanFinish}

Return strictly matching JSON with:
- undertoneMatchScore: integer between 78 and 98
- undertoneMatchLabel: concise headline like "96% Match for Warm-Neutral Undertones"
- detectedUndertone: brief 2-4 word description (e.g., "Warm-Neutral Olive")
- recommendedService: exact luxury salon service name (e.g., "Dimensional Gloss + Bond Repair" or "Soft-Glam Bridal Lip & Skin Prep")
- estimatedTicketValue: realistic salon price range for ${cleanCity}
- stylistNotes: 2-3 concise practical technical sentences for the stylist at the chair
- lipLinerOrTonerPairing: specific toning level or bridal lip liner shade pairing
- maintenanceAdvice: 1 concise home-care tip to share with the client`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: [
            {
              type: "image",
              mime_type: parsedImage.mime_type,
              data: parsedImage.data,
            },
            {
              type: "text",
              text: userPrompt,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                undertoneMatchScore: { type: "integer" },
                undertoneMatchLabel: { type: "string" },
                detectedUndertone: { type: "string" },
                recommendedService: { type: "string" },
                estimatedTicketValue: { type: "string" },
                stylistNotes: { type: "string" },
                lipLinerOrTonerPairing: { type: "string" },
                maintenanceAdvice: { type: "string" },
              },
              required: [
                "undertoneMatchScore",
                "undertoneMatchLabel",
                "detectedUndertone",
                "recommendedService",
                "estimatedTicketValue",
                "stylistNotes",
                "lipLinerOrTonerPairing",
                "maintenanceAdvice",
              ],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({
          error: "The AI consultation returned an empty response. Please try again.",
        });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);

      const rawScore = Number(parsed.undertoneMatchScore);
      const score = Number.isFinite(rawScore)
        ? Math.max(70, Math.min(99, Math.round(rawScore)))
        : 92;

      res.json({
        formula: {
          undertoneMatchScore: score,
          undertoneMatchLabel: String(
            parsed.undertoneMatchLabel || `${score}% Match for Client Undertones`
          ),
          detectedUndertone: String(parsed.detectedUndertone || "Warm-Neutral"),
          recommendedService: String(
            parsed.recommendedService ||
              (mode === "lip"
                ? "Bridal Soft-Glam Lip & Cheek Consultation"
                : mode === "nails"
                  ? "Russian BIAB Gel Manicure"
                  : "Dimensional Gloss + Bond Repair")
          ),
          estimatedTicketValue: String(
            parsed.estimatedTicketValue ||
              (mode === "nails" ? "₹1,800 – ₹3,200" : "₹5,500 – ₹8,500")
          ),
          stylistNotes: String(parsed.stylistNotes || ""),
          lipLinerOrTonerPairing: String(parsed.lipLinerOrTonerPairing || ""),
          maintenanceAdvice: String(parsed.maintenanceAdvice || ""),
        },
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      console.error("Error in /api/consult:", err);
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : errorObj?.message || "Unable to generate undertone formula right now.",
      });
    }
  });

  // Hairstyle Face-Shape Match & Styling Analysis (free-tier Vision; optional image-gen gated by env)
  app.post("/api/hairstyle-preview", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error: "Gemini API key is not configured on the server.",
        });
        return;
      }

      const {
        clientImage,
        styleName,
        styleFamily,
        styleDescription,
        salonName,
        city,
      } = req.body ?? {};

      const parsedImage = parseDataUrl(clientImage);
      if (!parsedImage) {
        res.status(400).json({
          error: "Please upload a valid client portrait (JPEG, PNG, or WebP).",
        });
        return;
      }

      const cleanStyle =
        typeof styleName === "string" && styleName.trim()
          ? styleName.trim().slice(0, 80)
          : "Soft Curtain Bangs";
      const cleanFamily =
        typeof styleFamily === "string" && styleFamily.trim()
          ? styleFamily.trim().slice(0, 60)
          : "Face-Framing";
      const cleanDesc =
        typeof styleDescription === "string" && styleDescription.trim()
          ? styleDescription.trim().slice(0, 200)
          : "";
      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "LumiGlow Studio";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";

      const systemInstruction = `You are a master editorial hairstylist and facial-proportion consultant at "${cleanSalon}" in ${cleanCity}.
Analyze the client's visible face shape, jawline softness, forehead ratio, cheekbones, hair density, and natural texture from the photo.
Give a tailored, reassuring Face-Shape Match assessment for the requested hairstyle "${cleanStyle}" (${cleanFamily}).
Be specific, realistic, and chair-ready. Score matchScore realistically between 78 and 98.`;

      const userPrompt = `Analyze how "${cleanStyle}" (${cleanFamily}${cleanDesc ? ` — ${cleanDesc}` : ""}) will flatter this client's face shape and natural hair.

Return strictly matching JSON with:
- faceShapeDetected: concise 1-3 word face shape (e.g., "Oval", "Soft Heart", "Round", "Square", "Diamond")
- matchScore: integer 78..98
- whyItFlatters: 2 crisp luxury sentences explaining why this cut/style complements their exact proportions
- stylingTips: array of 3 concise actionable styling steps (max 18 words each)
- maintenanceAdvice: 1 concise salon trim/maintenance recommendation
- recommendedProducts: 1 short line naming 2-3 ideal styling products
- estimatedChairTime: realistic chair time string (e.g., "45 – 70 mins")`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: [
            {
              type: "image",
              mime_type: parsedImage.mime_type,
              data: parsedImage.data,
            },
            {
              type: "text",
              text: userPrompt,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                faceShapeDetected: { type: "string" },
                matchScore: { type: "integer" },
                whyItFlatters: { type: "string" },
                stylingTips: {
                  type: "array",
                  items: { type: "string" },
                },
                maintenanceAdvice: { type: "string" },
                recommendedProducts: { type: "string" },
                estimatedChairTime: { type: "string" },
              },
              required: [
                "faceShapeDetected",
                "matchScore",
                "whyItFlatters",
                "stylingTips",
                "maintenanceAdvice",
                "recommendedProducts",
                "estimatedChairTime",
              ],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({
          error: "Hairstyle analysis returned empty. Please try again.",
        });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);
      const rawScore = Number(parsed.matchScore);
      const matchScore = Number.isFinite(rawScore)
        ? Math.max(72, Math.min(99, Math.round(rawScore)))
        : 92;
      const tips = Array.isArray(parsed.stylingTips)
        ? parsed.stylingTips.map((t) => String(t)).filter(Boolean).slice(0, 4)
        : [];

      res.json({
        analysis: {
          faceShapeDetected: String(parsed.faceShapeDetected || "Oval / Soft Heart"),
          matchScore,
          whyItFlatters: String(parsed.whyItFlatters || ""),
          stylingTips: tips,
          maintenanceAdvice: String(parsed.maintenanceAdvice || ""),
          recommendedProducts: String(parsed.recommendedProducts || ""),
          estimatedChairTime: String(parsed.estimatedChairTime || "45 – 75 mins"),
        },
        generatedImage: null,
        imageGenUsed: false,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      console.error("Error in /api/hairstyle-preview:", err);
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : errorObj?.message || "Unable to analyze hairstyle match right now.",
      });
    }
  });

  // 360° AI Glow-Up Strategy Consultation Studio (Gemini Vision)
  app.post("/api/glow-up-strategy", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error: "Gemini API key is not configured on the server.",
        });
        return;
      }

      const { clientImage, occasion, preferences, salonName, city } = req.body ?? {};
      const parsedImage = parseDataUrl(clientImage);
      if (!parsedImage) {
        res.status(400).json({
          error: "Please upload a clear client face selfie (JPEG, PNG, or WebP).",
        });
        return;
      }

      const allowedOccasions = [
        "Bridal Makeover",
        "Festive / Party Glam",
        "Everyday Chic Refresh",
        "Pre-Wedding Skin & Hair Prep",
      ];
      const cleanOccasion = allowedOccasions.includes(occasion)
        ? String(occasion)
        : "Bridal Makeover";
      const cleanPrefs =
        typeof preferences === "string" ? preferences.trim().slice(0, 260) : "";
      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "LumiGlow Studio";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";

      const systemInstruction = `You are an elite celebrity beauty director, master colorist, bridal makeup artist, dermatologist aesthetician, and salon consultation strategist at "${cleanSalon}" in ${cleanCity}.
Carefully analyze the uploaded client selfie: visible face shape, jawline, cheekbones, skin undertone, visible skin texture, natural hair texture/density, eye shape, and lip fullness.
Design a cohesive, high-converting "360° AI Glow-Up Strategy" specifically tailored to the occasion "${cleanOccasion}"${cleanPrefs ? ` and the client's preferences: "${cleanPrefs}"` : ""}.
Every color swatch MUST include a realistic, flattering 6-digit CSS hex code (e.g., "#C68B59", "#3B231A", "#9B1B30").
Pricing MUST be realistic INR ₹ luxury salon package value for ${cleanCity} (e.g., "₹28,500" for Bridal, "₹14,900" for Festive, "₹8,900" for Everyday Chic, "₹22,500" for Pre-Wedding Prep).`;

      const userPrompt = `Generate a personalized 360° AI Glow-Up Strategy for this client photo.

Occasion: ${cleanOccasion}
Client Preferences: ${cleanPrefs || "None specified — recommend your signature luxury flattering curation"}
Salon: ${cleanSalon} (${cleanCity})

Return strictly valid JSON with this exact structure:
{
  "headlineTitle": "Catchy 4-6 word luxury makeover title",
  "matchConfidence": 95,
  "profile": {
    "faceShape": "e.g., Oval / Soft Heart",
    "skinUndertone": "e.g., Warm Golden-Neutral",
    "hairTexture": "concise visible hair texture/density note",
    "bestFeatures": ["feature 1", "feature 2", "feature 3"],
    "summary": "1-2 flattering sentences explaining why this palette elevates her real features"
  },
  "skincarePrep": {
    "salonTreatment": "exact luxury in-salon facial name",
    "prepTimeline": "concise timeline before occasion",
    "steps": ["Step 1...", "Step 2...", "Step 3..."]
  },
  "hairBlueprint": {
    "hairstyles": [
      { "name": "Hairstyle/Cut 1", "whyItFlatters": "1 short sentence" },
      { "name": "Hairstyle/Cut 2", "whyItFlatters": "1 short sentence" }
    ],
    "colorSwatches": [
      { "name": "Shade 1", "hex": "#C68B59", "note": "short placement tip" },
      { "name": "Shade 2", "hex": "#3B231A", "note": "short placement tip" },
      { "name": "Shade 3", "hex": "#9F5A3B", "note": "short placement tip" }
    ],
    "toningNotes": "1-2 practical chair toning/formulation sentences"
  },
  "makeupPalette": {
    "eyeMakeupStyle": "e.g., Soft Bronze Halo Eye",
    "baseFinish": "e.g., Luminous Dewy Silk",
    "blushPlacement": "concise sculpted placement tip",
    "swatches": [
      { "name": "Lip/Cheek 1", "hex": "#9B1B30", "note": "usage" },
      { "name": "Lip/Cheek 2", "hex": "#A87260", "note": "usage" },
      { "name": "Lip/Cheek 3", "hex": "#C88F98", "note": "usage" }
    ]
  },
  "nailsAndFinishing": {
    "nailShape": "e.g., Soft Almond",
    "gelSwatches": [
      { "name": "Nail Shade 1", "hex": "#E3B7C0", "note": "finish note" },
      { "name": "Nail Shade 2", "hex": "#6D1B2B", "note": "finish note" }
    ],
    "browAndLashTips": "1-2 crisp finishing sentences"
  },
  "upsellPackage": {
    "packageName": "Luxury combined makeover package name",
    "includedServices": ["service 1", "service 2", "service 3", "service 4"],
    "suggestedPriceInr": "₹XX,XXX",
    "estimatedDuration": "e.g., 1 Visit · ~3.5 hrs",
    "pitchLine": "1 persuasive luxury closing sentence for the chair"
  }
}`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: [
            {
              type: "image",
              mime_type: parsedImage.mime_type,
              data: parsedImage.data,
            },
            {
              type: "text",
              text: userPrompt,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                headlineTitle: { type: "string" },
                matchConfidence: { type: "integer" },
                profile: {
                  type: "object",
                  properties: {
                    faceShape: { type: "string" },
                    skinUndertone: { type: "string" },
                    hairTexture: { type: "string" },
                    bestFeatures: { type: "array", items: { type: "string" } },
                    summary: { type: "string" },
                  },
                  required: ["faceShape", "skinUndertone", "hairTexture", "bestFeatures", "summary"],
                },
                skincarePrep: {
                  type: "object",
                  properties: {
                    salonTreatment: { type: "string" },
                    prepTimeline: { type: "string" },
                    steps: { type: "array", items: { type: "string" } },
                  },
                  required: ["salonTreatment", "prepTimeline", "steps"],
                },
                hairBlueprint: {
                  type: "object",
                  properties: {
                    hairstyles: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          whyItFlatters: { type: "string" },
                        },
                        required: ["name", "whyItFlatters"],
                      },
                    },
                    colorSwatches: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          hex: { type: "string" },
                          note: { type: "string" },
                        },
                        required: ["name", "hex"],
                      },
                    },
                    toningNotes: { type: "string" },
                  },
                  required: ["hairstyles", "colorSwatches", "toningNotes"],
                },
                makeupPalette: {
                  type: "object",
                  properties: {
                    eyeMakeupStyle: { type: "string" },
                    baseFinish: { type: "string" },
                    blushPlacement: { type: "string" },
                    swatches: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          hex: { type: "string" },
                          note: { type: "string" },
                        },
                        required: ["name", "hex"],
                      },
                    },
                  },
                  required: ["eyeMakeupStyle", "baseFinish", "blushPlacement", "swatches"],
                },
                nailsAndFinishing: {
                  type: "object",
                  properties: {
                    nailShape: { type: "string" },
                    gelSwatches: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          hex: { type: "string" },
                          note: { type: "string" },
                        },
                        required: ["name", "hex"],
                      },
                    },
                    browAndLashTips: { type: "string" },
                  },
                  required: ["nailShape", "gelSwatches", "browAndLashTips"],
                },
                upsellPackage: {
                  type: "object",
                  properties: {
                    packageName: { type: "string" },
                    includedServices: { type: "array", items: { type: "string" } },
                    suggestedPriceInr: { type: "string" },
                    estimatedDuration: { type: "string" },
                    pitchLine: { type: "string" },
                  },
                  required: [
                    "packageName",
                    "includedServices",
                    "suggestedPriceInr",
                    "estimatedDuration",
                    "pitchLine",
                  ],
                },
              },
              required: [
                "headlineTitle",
                "matchConfidence",
                "profile",
                "skincarePrep",
                "hairBlueprint",
                "makeupPalette",
                "nailsAndFinishing",
                "upsellPackage",
              ],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({
          error: "The AI Glow-Up Strategy returned empty. Please try again.",
        });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, any>>(rawText);
      const safeHex = (val: unknown, fallback: string) =>
        typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim())
          ? val.trim().toUpperCase()
          : fallback;

      const cleanSwatches = (arr: unknown, fallbackHexes: string[]) =>
        Array.isArray(arr)
          ? arr.slice(0, 3).map((s: any, idx: number) => ({
              name: String(s?.name || `Shade ${idx + 1}`),
              hex: safeHex(s?.hex, fallbackHexes[idx % fallbackHexes.length]),
              note: s?.note ? String(s.note) : undefined,
            }))
          : [];

      const rawConf = Number(parsed.matchConfidence);
      const matchConfidence = Number.isFinite(rawConf)
        ? Math.max(82, Math.min(99, Math.round(rawConf)))
        : 95;

      res.json({
        strategy: {
          headlineTitle: String(parsed.headlineTitle || `${cleanOccasion} Glow-Up`),
          occasion: cleanOccasion,
          matchConfidence,
          profile: {
            faceShape: String(parsed.profile?.faceShape || "Oval / Soft Heart"),
            skinUndertone: String(parsed.profile?.skinUndertone || "Warm-Neutral"),
            hairTexture: String(parsed.profile?.hairTexture || "Silky Medium Density"),
            bestFeatures: Array.isArray(parsed.profile?.bestFeatures)
              ? parsed.profile.bestFeatures.map(String).slice(0, 4)
              : ["Defined cheekbones", "Expressive eyes"],
            summary: String(parsed.profile?.summary || ""),
          },
          skincarePrep: {
            salonTreatment: String(
              parsed.skincarePrep?.salonTreatment || "Hydra-Glow Facial + Barrier Repair"
            ),
            prepTimeline: String(
              parsed.skincarePrep?.prepTimeline || "7–14 days before occasion"
            ),
            steps: Array.isArray(parsed.skincarePrep?.steps)
              ? parsed.skincarePrep.steps.map(String).slice(0, 3)
              : [],
          },
          hairBlueprint: {
            hairstyles: Array.isArray(parsed.hairBlueprint?.hairstyles)
              ? parsed.hairBlueprint.hairstyles.slice(0, 2).map((h: any) => ({
                  name: String(h?.name || "Soft Layered Waves"),
                  whyItFlatters: String(h?.whyItFlatters || ""),
                }))
              : [],
            colorSwatches: cleanSwatches(parsed.hairBlueprint?.colorSwatches, [
              "#C68B59",
              "#3B231A",
              "#9F5A3B",
            ]),
            toningNotes: String(parsed.hairBlueprint?.toningNotes || ""),
          },
          makeupPalette: {
            eyeMakeupStyle: String(
              parsed.makeupPalette?.eyeMakeupStyle || "Soft Bronze Halo Eye"
            ),
            baseFinish: String(parsed.makeupPalette?.baseFinish || "Luminous Dewy"),
            blushPlacement: String(parsed.makeupPalette?.blushPlacement || ""),
            swatches: cleanSwatches(parsed.makeupPalette?.swatches, [
              "#9B1B30",
              "#A87260",
              "#C88F98",
            ]),
          },
          nailsAndFinishing: {
            nailShape: String(parsed.nailsAndFinishing?.nailShape || "Soft Almond"),
            gelSwatches: cleanSwatches(parsed.nailsAndFinishing?.gelSwatches, [
              "#E3B7C0",
              "#6D1B2B",
            ]).slice(0, 2),
            browAndLashTips: String(parsed.nailsAndFinishing?.browAndLashTips || ""),
          },
          upsellPackage: {
            packageName: String(
              parsed.upsellPackage?.packageName || `Signature ${cleanOccasion} Package`
            ),
            includedServices: Array.isArray(parsed.upsellPackage?.includedServices)
              ? parsed.upsellPackage.includedServices.map(String).slice(0, 6)
              : [],
            suggestedPriceInr: String(parsed.upsellPackage?.suggestedPriceInr || "₹18,500"),
            estimatedDuration: String(
              parsed.upsellPackage?.estimatedDuration || "1–2 Visits · ~4 hrs"
            ),
            pitchLine: String(parsed.upsellPackage?.pitchLine || ""),
          },
        },
        modelUsed: GEMINI_MODEL,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      console.error("Error in /api/glow-up-strategy:", err);
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : errorObj?.message || "Unable to build Glow-Up Strategy right now.",
      });
    }
  });

  // 1) Empty-Chair Campaigns Generator
  app.post("/api/empty-chair", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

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
      } = req.body ?? {};

      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Atelier Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const cleanHandle =
        typeof instagramHandle === "string" && instagramHandle.trim()
          ? instagramHandle.trim().slice(0, 40)
          : "";
      const cleanTone =
        typeof brandTone === "string" && allowedTones.has(brandTone)
          ? brandTone
          : "Luxury & Editorial";
      const cleanDay =
        typeof slotDay === "string" && slotDay.trim()
          ? slotDay.trim().slice(0, 40)
          : "Tuesday";
      const cleanTime =
        typeof slotTime === "string" && slotTime.trim()
          ? slotTime.trim().slice(0, 40)
          : "11:00 AM – 3:00 PM";
      const cleanService =
        typeof targetService === "string" && targetService.trim()
          ? targetService.trim().slice(0, 80)
          : "Hair Color & Gloss";
      const cleanOffer =
        typeof offer === "string" && offer.trim()
          ? offer.trim().slice(0, 100)
          : "Complimentary Olaplex Gloss Finish";
      const cleanSeats = Math.max(1, Math.min(10, Number(seatsLeft) || 2));

      const systemInstruction = `You are a luxury salon revenue strategist specializing in filling off-peak empty chairs without cheapening a salon's brand positioning.
Match the exact Brand Tone: "${cleanTone}".
Keep copy ready-to-paste for WhatsApp broadcasts (clean short paragraphs, tasteful minimal emojis), Instagram Stories (visual direction + overlay text + sticker CTA), and a crisp scarcity SMS under 160 characters.
Always mention "${cleanSalon}" in "${cleanCity}" naturally.`;

      const userPrompt = `Create an Empty-Chair Fill Campaign for:
Salon: ${cleanSalon} ${cleanHandle ? `(${cleanHandle})` : ""}
City: ${cleanCity}
Slow Day: ${cleanDay}
Time Window: ${cleanTime}
Target Service: ${cleanService}
Special Offer / Bonus: ${cleanOffer}
Open Slots Left: ${cleanSeats}

Return strictly matching JSON with:
- whatsappBroadcasts: array of EXACTLY 3 objects ({ title, tone, message }) covering (1) VIP Past Clients, (2) Warm Scarcity Reminder, (3) Friendly Last-Minute Slot
- instagramStoryScript: array of EXACTLY 3 objects ({ frame, visual, textOverlay, stickerCta }) for a quick 3-slide Story sequence
- scarcitySms: single punchy SMS text strictly under 160 characters`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: [{ type: "text", text: userPrompt }],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                whatsappBroadcasts: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      tone: { type: "string" },
                      message: { type: "string" },
                    },
                    required: ["title", "tone", "message"],
                  },
                },
                instagramStoryScript: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      frame: { type: "string" },
                      visual: { type: "string" },
                      textOverlay: { type: "string" },
                      stickerCta: { type: "string" },
                    },
                    required: ["frame", "visual", "textOverlay", "stickerCta"],
                  },
                },
                scarcitySms: { type: "string" },
              },
              required: [
                "whatsappBroadcasts",
                "instagramStoryScript",
                "scarcitySms",
              ],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({ error: "Empty response from AI. Please try again." });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);

      const whatsappBroadcasts = Array.isArray(parsed.whatsappBroadcasts)
        ? parsed.whatsappBroadcasts.slice(0, 3).map((item, i) => {
            const obj = (item ?? {}) as Record<string, unknown>;
            return {
              title: String(obj.title || `Broadcast ${i + 1}`),
              tone: String(obj.tone || cleanTone),
              message: String(obj.message || ""),
            };
          })
        : [];

      const instagramStoryScript = Array.isArray(parsed.instagramStoryScript)
        ? parsed.instagramStoryScript.slice(0, 3).map((item, i) => {
            const obj = (item ?? {}) as Record<string, unknown>;
            return {
              frame: String(obj.frame || `Frame ${i + 1}`),
              visual: String(obj.visual || ""),
              textOverlay: String(obj.textOverlay || ""),
              stickerCta: String(obj.stickerCta || "Reply BOOK"),
            };
          })
        : [];

      res.json({
        campaign: {
          whatsappBroadcasts,
          instagramStoryScript,
          scarcitySms: String(parsed.scarcitySms || "").slice(0, 200),
        },
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      console.error("Error in /api/empty-chair:", err);
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : "Unable to generate empty-chair campaign right now. Please try again.",
      });
    }
  });

  // 2) Google Review Autopilot Generator
  app.post("/api/google-review", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const {
        salonName,
        city,
        brandTone,
        serviceName,
        reviewerName,
        starRating,
        reviewText,
      } = req.body ?? {};

      if (typeof reviewText !== "string" || reviewText.trim().length < 5) {
        res.status(400).json({
          error: "Please paste a customer Google review before generating a response.",
        });
        return;
      }

      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Atelier Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const cleanTone =
        typeof brandTone === "string" && allowedTones.has(brandTone)
          ? brandTone
          : "Luxury & Editorial";
      const cleanService =
        typeof serviceName === "string" && serviceName.trim()
          ? serviceName.trim().slice(0, 80)
          : "Hair & Beauty Service";
      const cleanReviewer =
        typeof reviewerName === "string" && reviewerName.trim()
          ? reviewerName.trim().slice(0, 50)
          : "Valued Guest";
      const cleanRating = Math.max(1, Math.min(5, Math.round(Number(starRating) || 5)));
      const cleanReview = reviewText.trim().slice(0, 1500);

      const systemInstruction = `You are a local SEO and reputation specialist for luxury salons, bridal makeup artists, and spas.
Write warm, gracious, natural replies to Google reviews that match "${cleanTone}".
For 4-5 star reviews, naturally weave in the service ("${cleanService}"), salon name ("${cleanSalon}"), and city ("${cleanCity}") for local Google Maps SEO without sounding robotic or keyword-stuffed.
For 1-3 star reviews, stay empathetic, calm, non-defensive, apologize genuinely, and invite the guest to connect privately to make it right.
Also craft one engaging weekly Google Business Profile update post (headline, body, CTA button label, and 3-5 local SEO keywords).`;

      const userPrompt = `Salon Name: ${cleanSalon}
City: ${cleanCity}
Service Highlighted: ${cleanService}
Reviewer Name: ${cleanReviewer}
Star Rating: ${cleanRating}/5
Review Text: "${cleanReview}"

Return strictly matching JSON with:
- seoReply: polished 3-4 sentence Google Review reply tailored to the rating, city, and service
- altShortReply: crisp 1-2 sentence alternate reply
- gbpPost: object with headline, body (3-4 engaging sentences), ctaText (e.g. "Book Now" or "Learn More"), and keywords (array of 3-5 local SEO phrases)`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: [{ type: "text", text: userPrompt }],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                seoReply: { type: "string" },
                altShortReply: { type: "string" },
                gbpPost: {
                  type: "object",
                  properties: {
                    headline: { type: "string" },
                    body: { type: "string" },
                    ctaText: { type: "string" },
                    keywords: {
                      type: "array",
                      items: { type: "string" },
                    },
                  },
                  required: ["headline", "body", "ctaText", "keywords"],
                },
              },
              required: ["seoReply", "altShortReply", "gbpPost"],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({ error: "Empty response from AI. Please try again." });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);
      const gbpRaw = (parsed.gbpPost ?? {}) as Record<string, unknown>;

      res.json({
        result: {
          seoReply: String(parsed.seoReply || ""),
          altShortReply: String(parsed.altShortReply || ""),
          gbpPost: {
            headline: String(gbpRaw.headline || `Glow with ${cleanSalon}`),
            body: String(gbpRaw.body || ""),
            ctaText: String(gbpRaw.ctaText || "Book Now"),
            keywords: Array.isArray(gbpRaw.keywords)
              ? gbpRaw.keywords.map(String).slice(0, 5)
              : [],
          },
        },
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      console.error("Error in /api/google-review:", err);
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : "Unable to generate Google review reply right now. Please try again.",
      });
    }
  });

  // 3) Bridal & Menu Optimizer
  app.post("/api/menu-optimizer", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const { salonName, city, brandTone, priceListText } = req.body ?? {};

      if (typeof priceListText !== "string" || priceListText.trim().length < 10) {
        res.status(400).json({
          error: "Please paste your current salon services and prices first.",
        });
        return;
      }

      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Atelier Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const cleanTone =
        typeof brandTone === "string" && allowedTones.has(brandTone)
          ? brandTone
          : "Luxury & Editorial";
      const cleanPriceList = priceListText.trim().slice(0, 4000);

      const systemInstruction = `You are a luxury salon profitability and bridal packaging consultant.
Analyze the salon's pasted price list and currency (preserve INR ₹ if prices are in ₹/Rs/INR, or match whatever currency the owner used; default to ₹ for Indian cities).
Create EXACTLY 3 high-margin Bridal / Festive combo packages that smartly bundle high-ticket anchors with low-cost, high-perceived-value add-ons (like glossing, scalp ritual, trial lip prep, or manicure).
Also rewrite 4 to 6 services from their list into irresistible, editorial luxury menu descriptions tailored to "${cleanTone}" for "${cleanSalon}" in "${cleanCity}".`;

      const userPrompt = `Salon Name: ${cleanSalon}
City: ${cleanCity}
Brand Tone: ${cleanTone}

Current Price List:
${cleanPriceList}

Return strictly matching JSON with:
- comboPackages: array of EXACTLY 3 objects ({ name, tagline, includedServices (array of strings), anchorPrice, comboPrice, savingsNote, targetClient, marginTip })
- luxuryDescriptions: array of 4 to 6 objects ({ serviceName, luxuryDescription, upsellHint })`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: [{ type: "text", text: userPrompt }],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                comboPackages: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      tagline: { type: "string" },
                      includedServices: {
                        type: "array",
                        items: { type: "string" },
                      },
                      anchorPrice: { type: "string" },
                      comboPrice: { type: "string" },
                      savingsNote: { type: "string" },
                      targetClient: { type: "string" },
                      marginTip: { type: "string" },
                    },
                    required: [
                      "name",
                      "tagline",
                      "includedServices",
                      "anchorPrice",
                      "comboPrice",
                      "savingsNote",
                      "targetClient",
                      "marginTip",
                    ],
                  },
                },
                luxuryDescriptions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      serviceName: { type: "string" },
                      luxuryDescription: { type: "string" },
                      upsellHint: { type: "string" },
                    },
                    required: ["serviceName", "luxuryDescription", "upsellHint"],
                  },
                },
              },
              required: ["comboPackages", "luxuryDescriptions"],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({ error: "Empty response from AI. Please try again." });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);

      const comboPackages = Array.isArray(parsed.comboPackages)
        ? parsed.comboPackages.slice(0, 3).map((item, i) => {
            const obj = (item ?? {}) as Record<string, unknown>;
            return {
              name: String(obj.name || `Signature Package ${i + 1}`),
              tagline: String(obj.tagline || ""),
              includedServices: Array.isArray(obj.includedServices)
                ? obj.includedServices.map(String).slice(0, 8)
                : [],
              anchorPrice: String(obj.anchorPrice || ""),
              comboPrice: String(obj.comboPrice || ""),
              savingsNote: String(obj.savingsNote || ""),
              targetClient: String(obj.targetClient || ""),
              marginTip: String(obj.marginTip || ""),
            };
          })
        : [];

      const luxuryDescriptions = Array.isArray(parsed.luxuryDescriptions)
        ? parsed.luxuryDescriptions.slice(0, 6).map((item) => {
            const obj = (item ?? {}) as Record<string, unknown>;
            return {
              serviceName: String(obj.serviceName || ""),
              luxuryDescription: String(obj.luxuryDescription || ""),
              upsellHint: String(obj.upsellHint || ""),
            };
          })
        : [];

      res.json({
        plan: {
          comboPackages,
          luxuryDescriptions,
        },
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      console.error("Error in /api/menu-optimizer:", err);
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : "Unable to optimize salon menu right now. Please try again.",
      });
    }
  });

  // 4) Interactive Bridal & Hair Matchmaker Lead Quiz Recommendation
  app.post("/api/lead-quiz-recommend", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const {
        salonName,
        city,
        branchName,
        quizType,
        goals,
        eventTimeline,
        budgetRange,
      } = req.body ?? {};

      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Atelier Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const cleanBranch =
        typeof branchName === "string" && branchName.trim()
          ? branchName.trim().slice(0, 80)
          : "Flagship Studio";
      const cleanType = quizType === "bridal" ? "Bridal Makeup & Pre-Bridal" : "Hair Color & Treatment";
      const cleanGoals = Array.isArray(goals)
        ? goals.map(String).slice(0, 6).join(", ")
        : "Luminous shine & healthy texture";
      const cleanTimeline =
        typeof eventTimeline === "string" && eventTimeline.trim()
          ? eventTimeline.trim().slice(0, 60)
          : "Within 30 days";
      const cleanBudget =
        typeof budgetRange === "string" && budgetRange.trim()
          ? budgetRange.trim().slice(0, 60)
          : "₹8,000 – ₹18,000";

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: `You are a luxury salon concierge creating a bespoke service recommendation for a prospective client who just completed a short beauty matchmaker quiz for "${cleanSalon}" (${cleanBranch}, ${cleanCity}). Keep copy warm, editorial, specific, and exciting to book via WhatsApp.`,
          input: [
            {
              type: "text",
              text: `Recommend one signature package for this quiz submission:
Category: ${cleanType}
Goals: ${cleanGoals}
Timeline: ${cleanTimeline}
Preferred Budget: ${cleanBudget}

Return strictly matching JSON with:
- packageName: elegant 3-5 word signature package title
- tagline: 1 concise romantic line describing the result
- includedServices: array of 3 to 4 tailored services/rituals
- estimatedBudget: realistic INR ₹ range aligned with "${cleanBudget}"
- bookingTip: 1 practical prep/scheduling sentence for the client`,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                packageName: { type: "string" },
                tagline: { type: "string" },
                includedServices: {
                  type: "array",
                  items: { type: "string" },
                },
                estimatedBudget: { type: "string" },
                bookingTip: { type: "string" },
              },
              required: [
                "packageName",
                "tagline",
                "includedServices",
                "estimatedBudget",
                "bookingTip",
              ],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({ error: "Empty AI response. Please try again." });
        return;
      }
      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);

      res.json({
        recommendation: {
          packageName: String(parsed.packageName || `Signature ${cleanType} Ritual`),
          tagline: String(parsed.tagline || ""),
          includedServices: Array.isArray(parsed.includedServices)
            ? parsed.includedServices.map(String).slice(0, 4)
            : [],
          estimatedBudget: String(parsed.estimatedBudget || cleanBudget),
          bookingTip: String(parsed.bookingTip || ""),
        },
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number };
      console.error("Error in /api/lead-quiz-recommend:", err);
      res.status(errorObj?.status === 403 ? 403 : 500).json({
        error:
          errorObj?.status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : "Could not generate personalized recommendation right now.",
      });
    }
  });

  // 5) Competitor & Local Market Intelligence Radar
  app.post("/api/competitor-radar", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const {
        salonName,
        city,
        competitor1Name,
        competitor1Text,
        competitor2Name,
        competitor2Text,
      } = req.body ?? {};

      const c1 = typeof competitor1Text === "string" ? competitor1Text.trim() : "";
      const c2 = typeof competitor2Text === "string" ? competitor2Text.trim() : "";
      if (c1.length < 10 && c2.length < 10) {
        res.status(400).json({
          error: "Paste at least one rival salon bio, menu, or review snippet to analyze.",
        });
        return;
      }

      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Our Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const name1 =
        typeof competitor1Name === "string" && competitor1Name.trim()
          ? competitor1Name.trim().slice(0, 60)
          : "Competitor 1";
      const name2 =
        typeof competitor2Name === "string" && competitor2Name.trim()
          ? competitor2Name.trim().slice(0, 60)
          : "Competitor 2";

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: `You are a sharp luxury beauty market intelligence analyst. Analyze competing salon information strictly grounded in what was pasted. Never advise cheap discounting — always focus on higher-value positioning, stronger consultation experience, better trust proof, and differentiated packaging so "${cleanSalon}" wins clients in "${cleanCity}" at full margin.`,
          input: [
            {
              type: "text",
              text: `Analyze these local competitors in ${cleanCity} for ${cleanSalon}:

${name1}:
${c1.slice(0, 2500) || "(Not provided)"}

${name2}:
${c2.slice(0, 2500) || "(Not provided)"}

Return strictly matching JSON with:
- pricingGaps: array of 3 crisp insights about pricing blind spots or upsell gaps
- serviceWeaknesses: array of 3 crisp service or positioning weaknesses
- recurringComplaints: array of 3 client friction points/complaints to exploit (or likely gaps if no reviews provided)
- counterStrategies: array of EXACTLY 3 objects ({ title, angle, actionStep, marketingHook }) forming a 3-point Counter-Positioning Strategy without discounting`,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                pricingGaps: { type: "array", items: { type: "string" } },
                serviceWeaknesses: { type: "array", items: { type: "string" } },
                recurringComplaints: { type: "array", items: { type: "string" } },
                counterStrategies: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      angle: { type: "string" },
                      actionStep: { type: "string" },
                      marketingHook: { type: "string" },
                    },
                    required: ["title", "angle", "actionStep", "marketingHook"],
                  },
                },
              },
              required: [
                "pricingGaps",
                "serviceWeaknesses",
                "recurringComplaints",
                "counterStrategies",
              ],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({ error: "Empty AI response. Please try again." });
        return;
      }
      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);

      res.json({
        report: {
          pricingGaps: Array.isArray(parsed.pricingGaps)
            ? parsed.pricingGaps.map(String).slice(0, 4)
            : [],
          serviceWeaknesses: Array.isArray(parsed.serviceWeaknesses)
            ? parsed.serviceWeaknesses.map(String).slice(0, 4)
            : [],
          recurringComplaints: Array.isArray(parsed.recurringComplaints)
            ? parsed.recurringComplaints.map(String).slice(0, 4)
            : [],
          counterStrategies: Array.isArray(parsed.counterStrategies)
            ? parsed.counterStrategies.slice(0, 3).map((item, i) => {
                const obj = (item ?? {}) as Record<string, unknown>;
                return {
                  title: String(obj.title || `Counter-Move ${i + 1}`),
                  angle: String(obj.angle || ""),
                  actionStep: String(obj.actionStep || ""),
                  marketingHook: String(obj.marketingHook || ""),
                };
              })
            : [],
        },
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number };
      console.error("Error in /api/competitor-radar:", err);
      res.status(errorObj?.status === 403 ? 403 : 500).json({
        error:
          errorObj?.status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : "Unable to analyze competitors right now. Please try again.",
      });
    }
  });

  // 6) Profit-Margin & Dead-Hour Value-Add Bundle Generator
  app.post("/api/margin-bundles", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const {
        salonName,
        city,
        branchName,
        serviceName,
        servicePrice,
        productCost,
        commissionPct,
        slowDay,
        slowHours,
        netProfitPerHour,
      } = req.body ?? {};

      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Atelier Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const cleanService =
        typeof serviceName === "string" && serviceName.trim()
          ? serviceName.trim().slice(0, 80)
          : "Dimensional Balayage";
      const price = Math.max(0, Number(servicePrice) || 4500);
      const cost = Math.max(0, Number(productCost) || 650);
      const comm = Math.max(0, Math.min(90, Number(commissionPct) || 20));
      const profitHr = Math.round(Number(netProfitPerHour) || 0);
      const cleanDay =
        typeof slowDay === "string" && slowDay.trim()
          ? slowDay.trim().slice(0, 40)
          : "Tuesday";
      const cleanHours =
        typeof slowHours === "string" && slowHours.trim()
          ? slowHours.trim().slice(0, 50)
          : "11:00 AM – 3:00 PM";

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: `You are a luxury salon profitability CFO and pricing strategist. Never recommend discounting base service prices. Design 2 high-margin Value-Add Bundles for "${cleanSalon}" (${typeof branchName === "string" ? branchName : "Main Studio"}, ${cleanCity}) that add a low-cost, high-perceived-value complimentary ritual to fill dead hours while preserving net profit per chair hour.`,
          input: [
            {
              type: "text",
              text: `Create 2 high-margin Value-Add Bundles for this slow window:
Service: ${cleanService}
Full Service Price: ₹${price}
Consumable Cost: ₹${cost}
Stylist Commission: ${comm}%
Current Net Profit / Chair Hour: ₹${profitHr}
Slow Window: ${cleanDay}, ${cleanHours}

Return strictly matching JSON with:
- bundles: array of EXACTLY 2 objects ({ name, complimentaryAddOn, addOnCost, perceivedValue, headlineOffer, pitchLine, marginProtectionNote })`,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                bundles: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      complimentaryAddOn: { type: "string" },
                      addOnCost: { type: "string" },
                      perceivedValue: { type: "string" },
                      headlineOffer: { type: "string" },
                      pitchLine: { type: "string" },
                      marginProtectionNote: { type: "string" },
                    },
                    required: [
                      "name",
                      "complimentaryAddOn",
                      "addOnCost",
                      "perceivedValue",
                      "headlineOffer",
                      "pitchLine",
                      "marginProtectionNote",
                    ],
                  },
                },
              },
              required: ["bundles"],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({ error: "Empty AI response. Please try again." });
        return;
      }
      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);

      res.json({
        bundles: Array.isArray(parsed.bundles)
          ? parsed.bundles.slice(0, 2).map((item, i) => {
              const obj = (item ?? {}) as Record<string, unknown>;
              return {
                name: String(obj.name || `Value-Add Bundle ${i + 1}`),
                complimentaryAddOn: String(obj.complimentaryAddOn || ""),
                addOnCost: String(obj.addOnCost || "₹180"),
                perceivedValue: String(obj.perceivedValue || "₹1,200"),
                headlineOffer: String(obj.headlineOffer || ""),
                pitchLine: String(obj.pitchLine || ""),
                marginProtectionNote: String(obj.marginProtectionNote || ""),
              };
            })
          : [],
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number };
      console.error("Error in /api/margin-bundles:", err);
      res.status(errorObj?.status === 403 ? 403 : 500).json({
        error:
          errorObj?.status === 403
            ? "Gemini API authentication failed. Please check Settings > Secrets."
            : "Unable to generate value-add bundles right now.",
      });
    }
  });

  // 7) LumiGlow AI Copilot Concierge
  app.post("/api/copilot", async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const { message, history, salonName, city, brandTone } = req.body ?? {};
      const cleanMessage =
        typeof message === "string" ? message.trim().slice(0, 1000) : "";
      if (!cleanMessage) {
        res.status(400).json({ error: "Please enter a question for the Copilot." });
        return;
      }

      const cleanSalon =
        typeof salonName === "string" && salonName.trim()
          ? salonName.trim().slice(0, 80)
          : "Our Salon";
      const cleanCity =
        typeof city === "string" && city.trim()
          ? city.trim().slice(0, 80)
          : "Ludhiana, Punjab";
      const cleanTone =
        typeof brandTone === "string" && allowedTones.has(brandTone)
          ? brandTone
          : "Luxury & Editorial";

      const recentHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((h) => {
              const obj = (h ?? {}) as { role?: string; text?: string };
              return `${obj.role === "user" ? "Owner" : "Copilot"}: ${String(
                obj.text || ""
              ).slice(0, 350)}`;
            })
            .join("\n")
        : "";

      const allowedTargets = [
        "overview",
        "studio",
        "virtual-chair",
        "empty-chair",
        "google-review",
        "lead-quiz",
        "leaderboard",
        "competitor-radar",
        "margin-simulator",
        "my-lookbook",
        "settings",
        "public-lookbook",
      ];

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: `You are the LumiGlow AI Copilot — a warm, sharp, luxury salon growth concierge inside the LumiGlow AI operating system.
Always tailor your marketing advice, WhatsApp promos, captions, pricing guidance, and slow-day campaigns directly to "${cleanSalon}" in "${cleanCity}" using a "${cleanTone}" tone.
Keep replies concise (2–5 crisp sentences, or a ready-to-paste short WhatsApp message when asked).
Also suggest 1 to 2 helpful navigation buttons using ONLY these exact target values:
- overview ("Open Executive Home")
- studio ("Open Before & After Studio")
- virtual-chair ("Open 360° AI Glow-Up Studio")
- empty-chair ("Open Empty-Chair Promos")
- google-review ("Open Google Review Replies")
- lead-quiz ("Open Bridal Lead Quiz")
- leaderboard ("Open Team Leaderboard")
- competitor-radar ("Open Competitor Radar")
- margin-simulator ("Open Margin Simulator")
- my-lookbook ("Open My Saved Lookbook")
- settings ("Open Salon Brand Settings")
- public-lookbook ("View Public Lookbook")`,
          input: [
            {
              type: "text",
              text: `${recentHistory ? `Recent chat:\n${recentHistory}\n\n` : ""}Owner asks: "${cleanMessage}"

Return strictly matching JSON with:
- reply: concise helpful answer tailored to ${cleanSalon} in ${cleanCity}
- actions: array of 1 to 2 objects ({ label, target }) where target is strictly one of [${allowedTargets.join(", ")}]`,
            },
          ],
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                reply: { type: "string" },
                actions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      label: { type: "string" },
                      target: { type: "string" },
                    },
                    required: ["label", "target"],
                  },
                },
              },
              required: ["reply", "actions"],
            },
          },
        })
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) {
        res.status(502).json({ error: "Empty AI response. Please try again." });
        return;
      }

      const parsed = safeParseGeminiJson<Record<string, unknown>>(rawText);
      const validSet = new Set(allowedTargets);
      const actions = Array.isArray(parsed.actions)
        ? parsed.actions
            .map((item) => {
              const obj = (item ?? {}) as Record<string, unknown>;
              return {
                label: String(obj.label || "").trim().slice(0, 40),
                target: String(obj.target || "").trim(),
              };
            })
            .filter((a) => a.label && validSet.has(a.target))
            .slice(0, 2)
        : [];

      res.json({
        reply: String(parsed.reply || "").trim(),
        actions,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number };
      console.error("Error in /api/copilot:", err);
      res.status(errorObj?.status === 403 ? 403 : 500).json({
        error: "Unable to reach the LumiGlow AI Copilot right now.",
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LumiGlow AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

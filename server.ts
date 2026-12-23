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

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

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
      if (!process.env.GEMINI_API_KEY) {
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
          model: "gemini-helium",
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

      const rawText =
        "output_text" in interaction && typeof interaction.output_text === "string"
          ? interaction.output_text.trim()
          : "";
      if (!rawText) {
        res.status(502).json({
          error: "The AI vision analysis returned an empty response. Please try again.",
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        const cleaned = rawText
          .replace(/^```json\s*/i, "")
          .replace(/```\s*$/, "")
          .trim();
        parsed = JSON.parse(cleaned);
      }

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
      if (!process.env.GEMINI_API_KEY) {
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

      const cleanMode = mode === "lip" ? "Bridal Lip & Blush Shade" : "Hair Color & Gloss";
      const cleanFinish = finish === "gloss" ? "Glass Shine" : "Matte Velvet";
      const cleanShade =
        typeof shadeName === "string" && shadeName.trim()
          ? shadeName.trim().slice(0, 60)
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

      const systemInstruction = `You are a master celebrity hair colorist, South Asian bridal makeup artist, and salon consultation director.
Analyze the client's natural skin undertone, eye depth, natural hair color, and features from the selfie carefully.
Evaluate how well the proposed shade pairs with their real features and produce a luxury, chair-ready consultation formula card.
Be realistic, honest, and flattering — give a realistic undertoneMatchScore between 78 and 98 based on actual color harmony.
For Hair Color & Gloss, suggest practical salon formulation notes (developer/toner level, bond repair, sectioning/placement).
For Bridal Lip & Blush Shade, suggest exact lip liner undertone pairing, blush placement, and prep tips.
Use realistic luxury salon ticket value estimates appropriate for "${cleanCity}" (e.g., INR ₹ ranges like "₹6,500 – ₹9,500" for Indian cities, or USD "$" ranges for Western cities).`;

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
          model: "gemini-helium",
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

      const rawText =
        "output_text" in interaction && typeof interaction.output_text === "string"
          ? interaction.output_text.trim()
          : "";
      if (!rawText) {
        res.status(502).json({
          error: "The AI consultation returned an empty response. Please try again.",
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        const cleaned = rawText
          .replace(/^```json\s*/i, "")
          .replace(/```\s*$/, "")
          .trim();
        parsed = JSON.parse(cleaned);
      }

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
                : "Dimensional Gloss + Bond Repair")
          ),
          estimatedTicketValue: String(
            parsed.estimatedTicketValue || "₹5,500 – ₹8,500"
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
    console.log(`GlowStudio AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

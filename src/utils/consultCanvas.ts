import type {
  ConsultMode,
  ConsultFinish,
  HairRegion,
  LipRegion,
  ConsultFormula,
} from '../types';

export const CONSULT_W = 600;
export const CONSULT_H = 800; // Exact 3:4 canonical coordinate space

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load consultation image.'));
    img.src = src;
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '');
  const num = parseInt(
    cleaned.length === 3 ? cleaned.replace(/(.)/g, '$1$1') : cleaned,
    16
  );
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hueToRgb(p: number, q: number, t: number): number {
  let tn = t;
  if (tn < 0) tn += 1;
  if (tn > 1) tn -= 1;
  if (tn < 1 / 6) return p + (q - p) * 6 * tn;
  if (tn < 1 / 2) return q;
  if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
  return p;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hueToRgb(p, q, h + 1 / 3) * 255),
    Math.round(hueToRgb(p, q, h) * 255),
    Math.round(hueToRgb(p, q, h - 1 / 3) * 255),
  ];
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const imgRatio = img.width / img.height;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * 0.22;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Renders any uploaded selfie into a canonical 600x800 (3:4) JPEG data URL so
 * the Original <img>, Processed <canvas>, and Paint Mask share 0.00px exact alignment.
 */
export async function normalizeSelfieTo3x4(src: string): Promise<{
  dataUrl: string;
  imageData: ImageData;
}> {
  const img = await loadImg(src);
  const canvas = document.createElement('canvas');
  canvas.width = CONSULT_W;
  canvas.height = CONSULT_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable.');
  ctx.fillStyle = '#F6EFEA';
  ctx.fillRect(0, 0, CONSULT_W, CONSULT_H);
  drawCover(ctx, img, 0, 0, CONSULT_W, CONSULT_H);
  const imageData = ctx.getImageData(0, 0, CONSULT_W, CONSULT_H);
  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.92),
    imageData,
  };
}

/**
 * Heuristic skin-tone suppression for automatic Hair oval mode so foreheads,
 * cheeks, and neck stay crisp when the user hasn't hand-painted a mask yet.
 */
function skinFactor(r: number, g: number, b: number, l: number): number {
  if (l < 0.2 || l > 0.92) return 0;
  const rg = r - g;
  const rb = r - b;
  // Classic warm/olive/tan skin band
  if (r > g && g > b && rg > 10 && rb > 22 && r > 95) {
    const warmth = Math.min(1, (rg - 10) / 30);
    const bright = Math.min(1, (l - 0.2) / 0.2);
    return Math.min(1, warmth * bright * 1.15);
  }
  return 0;
}

export interface ConsultCanvasRenderParams {
  targetCanvas: HTMLCanvasElement;
  baseImageData: ImageData;
  customMaskData: Uint8ClampedArray | null; // alpha channel from painted maskCanvas
  hasCustomMask: boolean;
  mode: ConsultMode;
  hex: string;
  opacity: number; // 0.10 .. 0.85
  finish: ConsultFinish;
  hairRegion: HairRegion;
  lipRegion: LipRegion;
  posX: number; // 0..100
  posY: number; // 0..100
  scale: number; // 0.5..1.6
}

/**
 * Luminance-preserving HSL + soft-light pixel renderer targeting ONLY the
 * painted brush mask OR the adjustable focus oval (never the entire photo).
 */
export function renderConsultToCanvas(params: ConsultCanvasRenderParams): void {
  const {
    targetCanvas,
    baseImageData,
    customMaskData,
    hasCustomMask,
    mode,
    hex,
    opacity,
    finish,
    hairRegion,
    lipRegion,
    posX,
    posY,
    scale,
  } = params;

  const w = CONSULT_W;
  const h = CONSULT_H;
  if (targetCanvas.width !== w) targetCanvas.width = w;
  if (targetCanvas.height !== h) targetCanvas.height = h;
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  const src = baseImageData.data;
  const out = new ImageData(new Uint8ClampedArray(src), w, h);
  const dst = out.data;

  const [tr, tg, tb] = hexToRgb(hex);
  const [th, ts, tl] = rgbToHsl(tr, tg, tb);

  const cx = (posX / 100) * w;
  const cy = (posY / 100) * h;

  // Define oval focus bounds for smart default masking
  const rx =
    mode === 'hair'
      ? (hairRegion === 'full-hair' ? 0.34 : 0.25) * w * scale
      : 0.088 * w * scale;
  const ry =
    mode === 'hair'
      ? (hairRegion === 'full-hair' ? 0.32 : 0.16) * h * scale
      : 0.032 * h * scale;

  for (let y = 0; y < h; y++) {
    const dyNorm = (y - cy) / ry;
    const rowOff = y * w;

    for (let x = 0; x < w; x++) {
      const pIdx = rowOff + x;
      const idx = pIdx * 4;

      let regionAlpha = 0;

      if (hasCustomMask && customMaskData) {
        // Strictly honor the stylist's painted brush mask alpha
        regionAlpha = customMaskData[idx + 3] / 255;
        if (regionAlpha <= 0.01) continue;
      } else {
        // Smart adjustable oval focus mask
        const dxNorm = (x - cx) / rx;
        const distSq = dxNorm * dxNorm + dyNorm * dyNorm;
        if (distSq > 1.2) continue;

        const rad = Math.max(0, 1 - Math.sqrt(distSq) / 1.1);
        regionAlpha = rad * rad * (3 - 2 * rad);
        if (regionAlpha <= 0.01) continue;
      }

      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const [, sl, l] = rgbToHsl(r, g, b);

      if (mode === 'hair') {
        // When using the auto oval (not hand-painted), exclude bright walls & skin tones
        let hairWeight = 1;
        if (!hasCustomMask) {
          if (l > 0.72) continue;
          const lumMask = Math.max(0, Math.min(1, (0.68 - l) / 0.38));
          const skinBlock = 1 - skinFactor(r, g, b, l);
          // Protect central lower face area inside full-hair oval
          const faceDx = (x - cx) / (w * 0.12 * scale);
          const faceDy = (y - (cy + ry * 0.25)) / (h * 0.135 * scale);
          const faceDist = faceDx * faceDx + faceDy * faceDy;
          const faceKeepOut =
            hairRegion === 'full-hair' && faceDist < 0.92
              ? Math.max(0, (faceDist - 0.55) / 0.37)
              : 1;
          hairWeight = lumMask * skinBlock * faceKeepOut;
          if (hairWeight <= 0.02) continue;
        } else {
          // Even inside custom brush mask, gently protect ultra-white specular wall pixels
          hairWeight = l > 0.88 ? Math.max(0, (0.96 - l) / 0.08) : 1;
        }

        // Preserve strand shadows & micro-highlights while shifting Hue/Sat & lifting target lightness
        const targetLift =
          tl > l
            ? l + (tl - l) * Math.min(0.68, opacity * 0.82) * (0.35 + Math.sin(l * Math.PI) * 0.65)
            : l * 0.78 + tl * 0.22;
        const glossL =
          finish === 'gloss'
            ? Math.min(0.92, targetLift + (l > 0.22 && l < 0.62 ? 0.065 : 0.015))
            : targetLift * 0.96;

        const targetSat = Math.min(0.92, Math.max(sl * 0.3, ts * (finish === 'gloss' ? 1.08 : 0.88)));
        const [hr, hg, hb] = hslToRgb(th, targetSat, glossL);

        // Soft-light blend blended with HSL color result for natural hair fiber look
        const sr = tr / 255;
        const sg = tg / 255;
        const sb = tb / 255;
        const softR = ((1 - 2 * sr) * (r / 255) ** 2 + 2 * sr * (r / 255)) * 255;
        const softG = ((1 - 2 * sg) * (g / 255) ** 2 + 2 * sg * (g / 255)) * 255;
        const softB = ((1 - 2 * sb) * (b / 255) ** 2 + 2 * sb * (b / 255)) * 255;

        const combinedR = hr * 0.74 + softR * 0.26;
        const combinedG = hg * 0.74 + softG * 0.26;
        const combinedB = hb * 0.74 + softB * 0.26;

        const alpha = Math.min(0.92, opacity * 1.15 * regionAlpha * hairWeight);
        dst[idx] = clampByte(r * (1 - alpha) + combinedR * alpha);
        dst[idx + 1] = clampByte(g * (1 - alpha) + combinedG * alpha);
        dst[idx + 2] = clampByte(b * (1 - alpha) + combinedB * alpha);
      } else {
        // Bridal Lip Mode: luminance-preserving HSL + multiply keeps natural lip creases visible
        const lipLight =
          l * (tl < 0.45 ? 0.62 : 0.78) + tl * (tl < 0.45 ? 0.38 : 0.22);
        const targetSat = Math.min(0.95, Math.max(0.22, ts * (finish === 'gloss' ? 1.05 : 0.92)));
        const [lr, lg, lb] = hslToRgb(th, targetSat, finish === 'gloss' ? Math.min(0.88, lipLight + 0.03) : lipLight);

        const multR = (r * tr) / 255;
        const multG = (g * tg) / 255;
        const multB = (b * tb) / 255;

        const finalR = lr * 0.65 + multR * 0.35;
        const finalG = lg * 0.65 + multG * 0.35;
        const finalB = lb * 0.65 + multB * 0.35;

        // Emphasize mid-lip texture so edges blend cleanly into skin
        const alpha = Math.min(0.9, opacity * 1.08 * regionAlpha);
        dst[idx] = clampByte(r * (1 - alpha) + finalR * alpha);
        dst[idx + 1] = clampByte(g * (1 - alpha) + finalG * alpha);
        dst[idx + 2] = clampByte(b * (1 - alpha) + finalB * alpha);
      }
    }
  }

  ctx.putImageData(out, 0, 0);

  // Subtle cheek blush tint when in lip-cheek mode without hand-painted override
  if (mode === 'lip' && lipRegion === 'lip-cheek' && !hasCustomMask) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const blushAlpha = Math.min(0.24, opacity * 0.28);
    const drawBlush = (bx: number, by: number) => {
      const brx = w * 0.092 * scale;
      const bry = h * 0.048 * scale;
      const grad = ctx.createRadialGradient(bx, by, 2, bx, by, Math.max(brx, bry));
      grad.addColorStop(0, `rgba(${tr}, ${tg}, ${tb}, ${blushAlpha})`);
      grad.addColorStop(0.6, `rgba(${tr}, ${tg}, ${tb}, ${blushAlpha * 0.32})`);
      grad.addColorStop(1, `rgba(${tr}, ${tg}, ${tb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(bx, by, brx, bry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawBlush(cx - w * 0.115 * scale, cy - h * 0.068 * scale);
    drawBlush(cx + w * 0.11 * scale, cy - h * 0.068 * scale);
    ctx.restore();
  }

  // Gloss specular finish for Bridal Lip
  if (mode === 'lip' && finish === 'gloss') {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glossGrad = ctx.createRadialGradient(
      cx,
      cy + ry * 0.32,
      1,
      cx,
      cy + ry * 0.32,
      rx * 0.45
    );
    glossGrad.addColorStop(0, `rgba(255, 250, 248, ${Math.min(0.48, opacity * 0.55)})`);
    glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glossGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.32, rx * 0.42, ry * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export async function downloadConsultationCardPng(options: {
  beforeSrc: string;
  previewCanvas: HTMLCanvasElement;
  salonName: string;
  city: string;
  shadeName: string;
  shadeHex: string;
  finish: ConsultFinish;
  mode: ConsultMode;
  formula?: ConsultFormula | null;
}) {
  const {
    beforeSrc,
    previewCanvas,
    salonName,
    city,
    shadeName,
    shadeHex,
    finish,
    mode,
    formula,
  } = options;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // ignore
  }

  const beforeImg = await loadImg(beforeSrc);
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#F6EFEA';
  ctx.fillRect(0, 0, width, height);

  // Double-line dusty rose border
  ctx.strokeStyle = '#B2969B';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, width - 44, height - 44);
  ctx.lineWidth = 1;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  ctx.fillStyle = '#7D6267';
  ctx.font = '600 16px "Josefin Sans", -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    mode === 'hair'
      ? 'VIRTUAL HAIR COLOR CONSULTATION'
      : 'VIRTUAL BRIDAL SHADE CONSULTATION',
    width / 2,
    78
  );

  ctx.fillStyle = '#3D2C30';
  ctx.font = '400 56px "Yellowtail", Georgia, cursive';
  ctx.fillText(salonName.trim() || 'Atelier Salon', width / 2, 134);

  const pad = 52;
  const imgTop = 186;
  const imgH = 820;
  const dividerW = 5;
  const panelW = (width - pad * 2 - dividerW) / 2;

  ctx.fillStyle = '#E3D2C4';
  ctx.fillRect(pad - 8, imgTop - 8, width - pad * 2 + 16, imgH + 16);

  drawCover(ctx, beforeImg, pad, imgTop, panelW, imgH);
  // Draw preview canvas cleanly using aspect-preserving cover crop
  const pRatio = previewCanvas.width / previewCanvas.height;
  const bRatio = panelW / imgH;
  let sx = 0;
  let sy = 0;
  let sw = previewCanvas.width;
  let sh = previewCanvas.height;
  if (pRatio > bRatio) {
    sw = previewCanvas.height * bRatio;
    sx = (previewCanvas.width - sw) / 2;
  } else {
    sh = previewCanvas.width / bRatio;
    sy = (previewCanvas.height - sh) * 0.22;
  }
  ctx.drawImage(previewCanvas, sx, sy, sw, sh, pad + panelW + dividerW, imgTop, panelW, imgH);

  ctx.fillStyle = '#C88F98';
  ctx.fillRect(pad + panelW, imgTop, dividerW, imgH);

  const drawBadge = (text: string, bx: number, bg: string) => {
    ctx.font = '600 15px "Josefin Sans", -apple-system, sans-serif';
    const tw = ctx.measureText(text).width + 32;
    ctx.beginPath();
    ctx.roundRect(bx, imgTop + 20, tw, 34, 17);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = '#DEC6CE';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.fillText(text, bx + 16, imgTop + 38);
  };
  drawBadge('ORIGINAL', pad + 18, 'rgba(61,44,48,0.84)');
  drawBadge('VIRTUAL PREVIEW', width - pad - 188, 'rgba(200,143,152,0.92)');

  const footerTop = imgTop + imgH + 40;
  ctx.fillStyle = '#DEC6CE';
  ctx.fillRect(pad, footerTop, width - pad * 2, 166);
  ctx.strokeStyle = '#B2969B';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, footerTop, width - pad * 2, 166);

  ctx.beginPath();
  ctx.arc(pad + 86, footerTop + 83, 46, 0, Math.PI * 2);
  ctx.fillStyle = shadeHex;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#F6EFEA';
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#B2969B';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#3D2C30';
  ctx.font = '400 42px "Yellowtail", Georgia, cursive';
  ctx.fillText(shadeName, pad + 158, footerTop + 62);

  ctx.fillStyle = '#634B50';
  ctx.font = '600 18px "Josefin Sans", -apple-system, sans-serif';
  const finishLabel = finish === 'gloss' ? 'Glass Shine Finish' : 'Matte Velvet Finish';
  ctx.fillText(`${shadeHex.toUpperCase()}  ·  ${finishLabel}`, pad + 158, footerTop + 106);

  if (formula?.undertoneMatchLabel) {
    ctx.fillStyle = '#C88F98';
    ctx.font = '600 16px "Josefin Sans", -apple-system, sans-serif';
    ctx.fillText(formula.undertoneMatchLabel.toUpperCase(), pad + 158, footerTop + 138);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3D2C30';
  ctx.font = '600 19px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(
    `RESERVE YOUR ${mode === 'hair' ? 'COLOR' : 'BRIDAL'} APPOINTMENT${city ? `  ·  ${city.toUpperCase()}` : ''}`,
    width / 2,
    height - 76
  );

  ctx.fillStyle = '#C88F98';
  ctx.font = '600 15px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('Created with GlowStudio AI Virtual Consultation', width / 2, height - 46);

  const link = document.createElement('a');
  const slug = (salonName.trim() || 'glowstudio')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.download = `${slug}-${shadeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-consultation.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

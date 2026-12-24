import type {
  ConsultMode,
  ConsultFinish,
  HairRegion,
  LipRegion,
  ConsultFormula,
  HairstyleContourStyle,
} from '../types';

export const CONSULT_W = 600;
export const CONSULT_H = 800; // Exact 3:4 canonical coordinate space

export interface AutoDetectResult {
  mask: Float32Array;
  coveragePct: number;
  regionLabel: string;
  confidence: number;
  meta: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    faceCx?: number;
    faceCy?: number;
    faceRx?: number;
    faceRy?: number;
    count?: number;
  };
}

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

function rgbToYCbCr(r: number, g: number, b: number): [number, number, number] {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return [y, cb, cr];
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n;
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
 * Fast separable box blur on a Float32Array mask in-place-safe fashion.
 */
function blurMask(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  if (radius <= 0) return src;
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const size = radius * 2 + 1;

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = src[row] * radius;
    for (let k = 0; k <= radius; k++) {
      sum += src[row + Math.min(w - 1, k)];
    }
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / size;
      const outIdx = Math.max(0, x - radius);
      const inIdx = Math.min(w - 1, x + radius + 1);
      sum += src[row + inIdx] - src[row + outIdx];
    }
  }

  // Vertical pass
  for (let x = 0; x < w; x++) {
    let sum = tmp[x] * radius;
    for (let k = 0; k <= radius; k++) {
      sum += tmp[Math.min(h - 1, k) * w + x];
    }
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / size;
      const outY = Math.max(0, y - radius);
      const inY = Math.min(h - 1, y + radius + 1);
      sum += tmp[inY * w + x] - tmp[outY * w + x];
    }
  }
  return dst;
}

/**
 * Estimate average border/corner background RGB so walls & studio linen stay excluded.
 */
function sampleBackgroundStats(src: Uint8ClampedArray, w: number, h: number) {
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let cnt = 0;

  const sampleBox = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y < y1; y += 3) {
      const row = y * w;
      for (let x = x0; x < x1; x += 3) {
        const idx = (row + x) * 4;
        rSum += src[idx];
        gSum += src[idx + 1];
        bSum += src[idx + 2];
        cnt++;
      }
    }
  };

  sampleBox(0, 0, Math.round(w * 0.16), Math.round(h * 0.12));
  sampleBox(Math.round(w * 0.84), 0, w, Math.round(h * 0.12));
  sampleBox(0, Math.round(h * 0.12), Math.round(w * 0.08), Math.round(h * 0.35));
  sampleBox(Math.round(w * 0.92), Math.round(h * 0.12), w, Math.round(h * 0.35));

  const bgR = cnt ? rSum / cnt : 235;
  const bgG = cnt ? gSum / cnt : 225;
  const bgB = cnt ? bSum / cnt : 216;
  const bgL = (0.299 * bgR + 0.587 * bgG + 0.114 * bgB) / 255;

  return { bgR, bgG, bgB, bgL };
}

function skinProbability(r: number, g: number, b: number): number {
  const [y, cb, cr] = rgbToYCbCr(r, g, b);
  if (y < 42 || y > 246) return 0;
  // Wide inclusive YCbCr human skin range (fair, golden, olive, deep brown)
  const cbDist = Math.abs(cb - 109);
  const crDist = Math.abs(cr - 151);
  if (cb < 74 || cb > 130 || cr < 131 || cr > 176) return 0;
  const cbScore = clamp01(1 - (cbDist - 8) / 26);
  const crScore = clamp01(1 - (crDist - 8) / 22);
  const warmGuard = r > g - 4 && r > b + 12 ? 1 : 0.35;
  return cbScore * crScore * warmGuard;
}

/**
 * Estimate primary portrait face bounds from YCbCr skin pixels in upper/mid frame.
 */
function estimateFaceBounds(src: Uint8ClampedArray, w: number, h: number) {
  let sumX = 0;
  let sumY = 0;
  let wSum = 0;
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  let skinR = 0;
  let skinG = 0;
  let skinB = 0;
  let skinCr = 0;
  let skinCount = 0;

  const yStart = Math.round(h * 0.1);
  const yEnd = Math.round(h * 0.62);
  const xStart = Math.round(w * 0.18);
  const xEnd = Math.round(w * 0.82);

  for (let y = yStart; y < yEnd; y += 2) {
    const row = y * w;
    for (let x = xStart; x < xEnd; x += 2) {
      const idx = (row + x) * 4;
      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const p = skinProbability(r, g, b);
      if (p > 0.48) {
        const weight = p * (1 - Math.abs(x / w - 0.5) * 0.65);
        sumX += x * weight;
        sumY += y * weight;
        wSum += weight;
        skinR += r;
        skinG += g;
        skinB += b;
        skinCr += rgbToYCbCr(r, g, b)[2];
        skinCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (skinCount < 350 || wSum <= 0) {
    return {
      detected: false,
      cx: w * 0.5,
      cy: h * 0.34,
      rx: w * 0.14,
      ry: h * 0.15,
      skinR: 196,
      skinG: 148,
      skinB: 120,
      skinCr: 150,
    };
  }

  const cx = sumX / wSum;
  const cy = Math.min(h * 0.46, Math.max(h * 0.22, sumY / wSum));
  const rawW = Math.min(w * 0.42, Math.max(w * 0.18, maxX - minX));
  const rawH = Math.min(h * 0.36, Math.max(h * 0.18, maxY - minY));

  return {
    detected: true,
    cx,
    cy,
    rx: rawW * 0.39,
    ry: rawH * 0.42,
    skinR: skinR / skinCount,
    skinG: skinG / skinCount,
    skinB: skinB / skinCount,
    skinCr: skinCr / skinCount,
  };
}

/**
 * Automatic Hair Crown & Lengths segmentation: combines background exclusion,
 * YCbCr skin-tone exclusion, luminance/texture clustering, and dynamic face keep-out.
 */
function detectHairMask(baseImageData: ImageData, hairRegion: HairRegion): AutoDetectResult {
  const w = baseImageData.width;
  const h = baseImageData.height;
  const src = baseImageData.data;
  const { bgR, bgG, bgB, bgL } = sampleBackgroundStats(src, w, h);
  const face = estimateFaceBounds(src, w, h);

  const raw = new Float32Array(w * h);

  const crownTop = Math.max(0, Math.round(face.cy - face.ry * 2.55));
  const hairBottom =
    hairRegion === 'ends-gloss'
      ? Math.round(Math.min(h * 0.86, face.cy + face.ry * 2.6))
      : Math.round(Math.min(h * 0.84, face.cy + face.ry * 2.5));
  const endsStart = Math.round(face.cy + face.ry * 0.65);

  for (let y = crownTop; y < hairBottom; y++) {
    const row = y * w;
    // Slight vertical envelope around head & shoulders
    const yNorm = (y - (face.cy - face.ry * 0.1)) / (face.ry * 2.5);
    const endsFade =
      hairRegion === 'ends-gloss'
        ? clamp01((y - endsStart) / Math.max(1, face.ry * 0.6))
        : 1;
    if (endsFade <= 0.01) continue;

    for (let x = 0; x < w; x++) {
      const pIdx = row + x;
      const idx = pIdx * 4;
      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Distance from estimated studio background
      const bgDist = Math.hypot(r - bgR, g - bgG, b - bgB);
      const isBg = bgDist < 42 && Math.abs(lum - bgL) < 0.16;
      if (isBg) continue;

      // Exclude bright walls/highlights
      if (lum > 0.78 && bgDist < 85) continue;

      // Exclude skin tones strictly
      const skinP = skinProbability(r, g, b);
      const skinBlock = clamp01(1 - skinP * 1.45);
      if (skinBlock <= 0.05) continue;

      // Dynamic inner face oval keep-out (protects forehead, brows, eyes, nose, lips)
      const fdx = (x - face.cx) / (face.rx * 0.96);
      const fdy = (y - (face.cy + face.ry * 0.06)) / (face.ry * 1.04);
      const faceDistSq = fdx * fdx + fdy * fdy;
      const faceKeepOut =
        faceDistSq < 1.05 ? clamp01((faceDistSq - 0.58) / 0.47) : 1;
      if (faceKeepOut <= 0.02) continue;

      // Keep hair inside a generous head + flowing shoulder envelope
      const hEnvRx = y < face.cy ? face.rx * 2.25 : face.rx * 2.7;
      const dxEnv = Math.abs(x - face.cx) / hEnvRx;
      if (dxEnv > 1.08) continue;
      const envFade = clamp01(1 - Math.max(0, dxEnv - 0.72) / 0.36);

      // Protect lower-center neck/clothing chest area below chin
      let chestKeepOut = 1;
      if (y > face.cy + face.ry * 0.95) {
        const neckDx = Math.abs(x - face.cx) / (face.rx * 0.85);
        if (neckDx < 1.05 && lum > 0.24) {
          chestKeepOut = clamp01((neckDx - 0.55) / 0.5);
        }
      }

      // Compute subtle horizontal strand texture energy
      const leftIdx = (row + Math.max(0, x - 3)) * 4;
      const rightIdx = (row + Math.min(w - 1, x + 3)) * 4;
      const lL = (src[leftIdx] + src[leftIdx + 1] + src[leftIdx + 2]) / 765;
      const lR = (src[rightIdx] + src[rightIdx + 1] + src[rightIdx + 2]) / 765;
      const textureBoost = Math.min(0.28, (Math.abs(lum - lL) + Math.abs(lum - lR)) * 2.2);

      // Hair luminance score: rich dark-to-medium tones strongly favored; blonde boosted by texture & bgDist
      const darkHairScore = clamp01((0.68 - lum) / 0.38);
      const bgContrast = clamp01((bgDist - 36) / 68);
      const crownSoftness = yNorm < -0.78 ? clamp01((yNorm + 1.05) / 0.27) : 1;

      const score =
        clamp01(darkHairScore * 0.82 + textureBoost + bgContrast * 0.22) *
        skinBlock *
        faceKeepOut *
        chestKeepOut *
        envFade *
        endsFade *
        crownSoftness;

      if (score > 0.18) {
        raw[pIdx] = clamp01((score - 0.16) / 0.72);
      }
    }
  }

  const smoothed = blurMask(raw, w, h, 5);
  let active = 0;
  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < smoothed.length; i++) {
    const v = smoothed[i];
    if (v > 0.22) {
      active++;
      if ((i & 7) === 0) {
        sumX += i % w;
        sumY += Math.floor(i / w);
      }
    }
  }
  const coveragePct = Math.round((active / (w * h)) * 1000) / 10;
  const cx = active > 100 ? sumX / (active / 8) : face.cx;
  const cy = active > 100 ? sumY / (active / 8) : Math.max(h * 0.2, face.cy - face.ry * 0.7);

  return {
    mask: smoothed,
    coveragePct,
    regionLabel: hairRegion === 'ends-gloss' ? 'Hair Mid-Lengths & Ends' : 'Hair Crown & Lengths',
    confidence: Math.min(97, Math.max(76, Math.round(78 + Math.min(18, coveragePct * 0.9)))),
    meta: {
      cx,
      cy,
      rx: face.rx * 1.9,
      ry: face.ry * 1.8,
      faceCx: face.cx,
      faceCy: face.cy,
      faceRx: face.rx,
      faceRy: face.ry,
    },
  };
}

/**
 * Automatic Lip Detection: locates face bounds, scans lower-center face zone for
 * lip redness/saturation contrast relative to cheek/chin skin, clusters & feathers.
 */
function detectLipMask(baseImageData: ImageData): AutoDetectResult {
  const w = baseImageData.width;
  const h = baseImageData.height;
  const src = baseImageData.data;
  const face = estimateFaceBounds(src, w, h);

  const searchX0 = Math.max(0, Math.round(face.cx - face.rx * 0.56));
  const searchX1 = Math.min(w - 1, Math.round(face.cx + face.rx * 0.56));
  const searchY0 = Math.max(0, Math.round(face.cy + face.ry * 0.16));
  const searchY1 = Math.min(h - 1, Math.round(face.cy + face.ry * 0.98));

  const raw = new Float32Array(w * h);
  let bestScore = 0;
  let wSum = 0;
  let peakX = 0;
  let peakY = 0;
  const skinRedness = face.skinR - (face.skinG + face.skinB) * 0.5;
  const skinLum = (0.299 * face.skinR + 0.587 * face.skinG + 0.114 * face.skinB) / 255;

  // First pass: score lip-color contrast inside lower-center face zone
  for (let y = searchY0; y <= searchY1; y++) {
    const row = y * w;
    const ny = (y - (searchY0 + (searchY1 - searchY0) * 0.44)) / Math.max(1, (searchY1 - searchY0) * 0.52);
    for (let x = searchX0; x <= searchX1; x++) {
      const idx = (row + x) * 4;
      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const [, , cr] = rgbToYCbCr(r, g, b);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      const redness = r - (g + b) * 0.5;
      const redDelta = redness - skinRedness;
      const crDelta = cr - face.skinCr;
      const darkerThanSkin = Math.max(0, skinLum - lum);
      const rgDiff = r - g;

      // Exclude dark mouth shadows/teeth/beards while favoring lush pink/red/berry lip tone
      if (r < 75 || rgDiff < 16 || lum > 0.84) continue;
      if (b > r - 8) continue;

      const nx = (x - face.cx) / Math.max(1, face.rx * 0.52);
      const spatialPrior = Math.max(0, 1 - (nx * nx * 0.72 + ny * ny * 0.58));
      if (spatialPrior <= 0.05) continue;

      const lipSignal =
        clamp01((redDelta + 2) / 30) * 0.5 +
        clamp01((crDelta + 2) / 18) * 0.35 +
        clamp01(darkerThanSkin / 0.24) * 0.15;

      const score = lipSignal * spatialPrior;
      if (score > 0.24) {
        raw[row + x] = score;
        if (score > bestScore) bestScore = score;
        if (score > 0.38) {
          const wt = score * score;
          peakX += x * wt;
          peakY += y * wt;
          wSum += wt;
        }
      }
    }
  }

  const lipCx = wSum > 8 ? peakX / wSum : face.cx;
  const lipCy = wSum > 8 ? peakY / wSum : face.cy + face.ry * 0.5;
  const lipRx = Math.max(26, face.rx * 0.38);
  const lipRy = Math.max(12, face.ry * 0.18);

  // Refine tightly around detected lip centroid ellipse so chin/nostrils stay clean
  const refined = new Float32Array(w * h);
  if (bestScore > 0.28 && wSum > 18) {
    for (let y = Math.max(0, Math.round(lipCy - lipRy * 1.45)); y <= Math.min(h - 1, Math.round(lipCy + lipRy * 1.45)); y++) {
      const row = y * w;
      for (let x = Math.max(0, Math.round(lipCx - lipRx * 1.35)); x <= Math.min(w - 1, Math.round(lipCx + lipRx * 1.35)); x++) {
        const dx = (x - lipCx) / (lipRx * 1.18);
        const dy = (y - lipCy) / (lipRy * 1.15);
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.2) continue;
        const gate = clamp01(1 - Math.max(0, d2 - 0.5) / 0.7);
        const norm = clamp01((raw[row + x] - 0.22) / Math.max(0.18, bestScore - 0.2));
        refined[row + x] = norm * gate;
      }
    }
  } else {
    // Graceful fallback ellipse at lower-center face position
    for (let y = Math.max(0, Math.round(lipCy - lipRy)); y <= Math.min(h - 1, Math.round(lipCy + lipRy)); y++) {
      const row = y * w;
      for (let x = Math.max(0, Math.round(lipCx - lipRx)); x <= Math.min(w - 1, Math.round(lipCx + lipRx)); x++) {
        const dx = (x - lipCx) / lipRx;
        const dy = (y - lipCy) / lipRy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 1) {
          const rad = 1 - d;
          refined[row + x] = rad * rad * (3 - 2 * rad) * 0.9;
        }
      }
    }
  }

  const smoothed = blurMask(refined, w, h, 3);
  let active = 0;
  for (let i = 0; i < smoothed.length; i++) {
    if (smoothed[i] > 0.2) active++;
  }
  const coveragePct = Math.round((active / (w * h)) * 1000) / 10;

  return {
    mask: smoothed,
    coveragePct,
    regionLabel: 'Natural Lip Contour',
    confidence: wSum > 25 ? 95 : 86,
    meta: {
      cx: lipCx,
      cy: lipCy,
      rx: lipRx,
      ry: lipRy,
      faceCx: face.cx,
      faceCy: face.cy,
      faceRx: face.rx,
      faceRy: face.ry,
    },
  };
}

/**
 * Automatic Nail-Bed Detection for hand photos:
 * - Excludes studio background using border sampling
 * - Builds YCbCr hand-skin mask + smoothed fingertip proximity map
 * - Detects glossy nail plates via brightness/cool-pink contrast vs adjacent finger skin
 *   OR distinctly painted nail polish saturation
 */
function detectNailMask(baseImageData: ImageData): AutoDetectResult {
  const w = baseImageData.width;
  const h = baseImageData.height;
  const src = baseImageData.data;
  const { bgR, bgG, bgB, bgL } = sampleBackgroundStats(src, w, h);

  // Build hand skin mask & compute finger-skin color median proxy
  const skinRaw = new Float32Array(w * h);
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let sCr = 0;
  let sLum = 0;
  let sCnt = 0;

  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const pIdx = row + x;
      const idx = pIdx * 4;
      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const bgDist = Math.hypot(r - bgR, g - bgG, b - bgB);
      if (bgDist < 28) continue;

      const p = skinProbability(r, g, b);
      if (p > 0.42) {
        skinRaw[pIdx] = p;
        if ((pIdx & 3) === 0) {
          sr += r;
          sg += g;
          sb += b;
          sCr += rgbToYCbCr(r, g, b)[2];
          sLum += (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          sCnt++;
        }
      }
    }
  }

  const skinR = sCnt ? sr / sCnt : 194;
  const skinG = sCnt ? sg / sCnt : 150;
  const skinB = sCnt ? sb / sCnt : 122;
  const skinCr = sCnt ? sCr / sCnt : 149;
  const skinL = sCnt ? sLum / sCnt : 0.62;
  const skinWarmth = skinR - skinB;

  // Smoothed skin proximity ensures we only accept nail plates bordered by fingers (not linen background!)
  const skinProx = blurMask(skinRaw, w, h, 8);
  // Strict tight inner skin mask helps distinguish the nail edge from the outer background halo
  const localSkin = blurMask(skinRaw, w, h, 2);

  const raw = new Float32Array(w * h);
  let sumX = 0;
  let sumY = 0;
  let activeRaw = 0;

  for (let y = Math.round(h * 0.04); y < Math.round(h * 0.88); y++) {
    const row = y * w;
    for (let x = Math.round(w * 0.04); x < Math.round(w * 0.96); x++) {
      const pIdx = row + x;
      const prox = skinProx[pIdx];
      if (prox < 0.24) continue;

      const idx = pIdx * 4;
      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const bgDist = Math.hypot(r - bgR, g - bgG, b - bgB);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Reject pure studio linen/background pixels leaking near fingertip edges
      if (bgDist < 34 && Math.abs(lum - bgL) < 0.12 && localSkin[pIdx] < 0.28) continue;

      const [, , cr] = rgbToYCbCr(r, g, b);
      const [, sat] = rgbToHsl(r, g, b);

      // Measure bare glossy nail cues relative to finger skin:
      // 1) Slightly brighter or specular glossy sheen
      const brighterCue = clamp01((lum - (skinL + 0.025)) / 0.19);
      // 2) Cooler / rosier undertone (less yellow-brown than finger skin)
      const warmthDrop = clamp01(((skinR - skinB) - (r - b) - 4) / 34);
      const crShift = clamp01((Math.abs(cr - skinCr) - 2.5) / 14);
      // 3) Distinct color away from skin (works great for pre-painted nails too!)
      const colorDist = Math.hypot(r - skinR, g - skinG, b - skinB);
      const paintedCue =
        sat > 0.24 && colorDist > 36 && bgDist > 42
          ? clamp01((colorDist - 32) / 55)
          : 0;
      // 4) Pinkish nail plate bias (r >= g && b near g)
      const pinkPlate = r > g - 2 && b >= g - 16 && (r - g) > 8 && lum > 0.52 ? 0.35 : 0;

      // Avoid dark shadows / creases between fingers
      if (lum < 0.22 && paintedCue < 0.3) continue;
      // Avoid flat bright skin highlights on back of hand (too warm like regular skin)
      const isWarmRegularSkin =
        skinRaw[pIdx] > 0.65 &&
        warmthDrop < 0.18 &&
        brighterCue < 0.35 &&
        Math.abs(r - skinR) < 20 &&
        paintedCue < 0.2;
      if (isWarmRegularSkin) continue;

      // Require fingertip/nail plate brightness+cool-pink OR painted cue
      const bareNailScore =
        clamp01(brighterCue * 0.48 + warmthDrop * 0.36 + crShift * 0.22 + pinkPlate) *
        clamp01((bgDist - 24) / 28);
      const score = Math.max(bareNailScore, paintedCue) * clamp01((prox - 0.16) / 0.42);

      // Guard against wide bright wrist/palm patches far from cool-pink tone
      const excessWarm = r - b > skinWarmth + 8 && paintedCue < 0.25;
      if (!excessWarm && score > 0.42) {
        raw[pIdx] = clamp01((score - 0.38) / 0.5);
        sumX += x;
        sumY += y;
        activeRaw++;
      }
    }
  }

  // Smooth to form clean almond nail islands & eliminate stray speckles
  const pass1 = blurMask(raw, w, h, 3);
  const refined = new Float32Array(w * h);
  let active = 0;
  for (let i = 0; i < pass1.length; i++) {
    const v = pass1[i];
    if (v > 0.28) {
      const stretched = clamp01((v - 0.26) / 0.52);
      refined[i] = stretched;
      if (stretched > 0.25) active++;
    }
  }

  const coveragePct = Math.round((active / (w * h)) * 1000) / 10;
  const cx = activeRaw > 40 ? sumX / activeRaw : w * 0.5;
  const cy = activeRaw > 40 ? sumY / activeRaw : h * 0.42;

  return {
    mask: refined,
    coveragePct,
    regionLabel: coveragePct >= 0.4 ? 'Detected Nail Beds' : 'Fingertip Nail Zone',
    confidence: coveragePct >= 0.4 && coveragePct <= 14 ? 94 : 84,
    meta: {
      cx,
      cy,
      rx: w * 0.22,
      ry: h * 0.14,
      count: Math.max(1, Math.min(5, Math.round(coveragePct / 0.85))),
    },
  };
}

/**
 * Unified automatic region detector — zero manual box dragging needed.
 */
export function computeAutoRegionMask(
  baseImageData: ImageData,
  mode: ConsultMode,
  hairRegion: HairRegion = 'full-hair'
): AutoDetectResult {
  if (mode === 'lip') return detectLipMask(baseImageData);
  if (mode === 'nails') return detectNailMask(baseImageData);
  return detectHairMask(baseImageData, hairRegion);
}

/**
 * Renders any uploaded selfie or hand photo into a canonical 600x800 (3:4) JPEG data URL so
 * Original <img>, Processed <canvas>, and Touch-Up Brush share 0.00px exact alignment.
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
 * Draws an artistic, realistic hairstyle contour/volume/sheen preview tailored to each preset
 * directly onto the normalized portrait canvas (instant client-side fallback for Tab 2).
 */
function renderHairstyleContourFallback(
  ctx: CanvasRenderingContext2D,
  autoMeta: AutoDetectResult['meta'],
  contourStyle: HairstyleContourStyle,
  accentHex: string,
  previewTint: string,
  opacity: number,
  finish: ConsultFinish
) {
  const w = CONSULT_W;
  const h = CONSULT_H;
  const faceCx = autoMeta.faceCx ?? w * 0.5;
  const faceCy = autoMeta.faceCy ?? h * 0.34;
  const faceRx = autoMeta.faceRx ?? w * 0.14;
  const faceRy = autoMeta.faceRy ?? h * 0.15;
  const [tr, tg, tb] = hexToRgb(previewTint);
  const [ar, ag, ab] = hexToRgb(accentHex);

  const strandAlpha = Math.min(0.55, 0.22 + opacity * 0.38);
  const shineBoost = finish === 'chrome' ? 0.36 : finish === 'gloss' ? 0.26 : 0.1;

  ctx.save();

  // Helper to paint soft sculpted hair shadow/framing strands
  const drawStrandRibbon = (
    x0: number,
    y0: number,
    cp1x: number,
    cp1y: number,
    cp2x: number,
    cp2y: number,
    x1: number,
    y1: number,
    width: number,
    color: string,
    alpha: number
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.filter = 'blur(5px)';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x1, y1);
    ctx.stroke();
    ctx.restore();
  };

  if (contourStyle === 'curtain-bangs') {
    // Wispy cheekbone-grazing parted curtain bangs
    const partY = faceCy - faceRy * 0.92;
    drawStrandRibbon(
      faceCx - 6, partY,
      faceCx - faceRx * 0.72, partY + faceRy * 0.25,
      faceCx - faceRx * 1.05, faceCy - faceRy * 0.08,
      faceCx - faceRx * 1.08, faceCy + faceRy * 0.38,
      faceRx * 0.34, `rgb(${tr},${tg},${tb})`, strandAlpha * 1.15
    );
    drawStrandRibbon(
      faceCx + 6, partY,
      faceCx + faceRx * 0.72, partY + faceRy * 0.25,
      faceCx + faceRx * 1.05, faceCy - faceRy * 0.08,
      faceCx + faceRx * 1.08, faceCy + faceRy * 0.38,
      faceRx * 0.34, `rgb(${tr},${tg},${tb})`, strandAlpha * 1.15
    );
    // Highlight feather wisps
    drawStrandRibbon(
      faceCx - 4, partY + 8,
      faceCx - faceRx * 0.56, partY + faceRy * 0.3,
      faceCx - faceRx * 0.85, faceCy - faceRy * 0.05,
      faceCx - faceRx * 0.92, faceCy + faceRy * 0.25,
      10, `rgba(255,244,234,0.8)`, shineBoost
    );
    drawStrandRibbon(
      faceCx + 4, partY + 8,
      faceCx + faceRx * 0.56, partY + faceRy * 0.3,
      faceCx + faceRx * 0.85, faceCy - faceRy * 0.05,
      faceCx + faceRx * 0.92, faceCy + faceRy * 0.25,
      10, `rgba(255,244,234,0.8)`, shineBoost
    );
  } else if (contourStyle === 'butterfly-cut') {
    // High crown volume + sweeping feathered wing layers outward
    drawStrandRibbon(
      faceCx - faceRx * 0.8, faceCy - faceRy * 1.05,
      faceCx - faceRx * 1.55, faceCy - faceRy * 0.6,
      faceCx - faceRx * 1.75, faceCy + faceRy * 0.35,
      faceCx - faceRx * 1.95, faceCy + faceRy * 1.15,
      faceRx * 0.42, `rgb(${tr},${tg},${tb})`, strandAlpha
    );
    drawStrandRibbon(
      faceCx + faceRx * 0.8, faceCy - faceRy * 1.05,
      faceCx + faceRx * 1.55, faceCy - faceRy * 0.6,
      faceCx + faceRx * 1.75, faceCy + faceRy * 0.35,
      faceCx + faceRx * 1.95, faceCy + faceRy * 1.15,
      faceRx * 0.42, `rgb(${tr},${tg},${tb})`, strandAlpha
    );
    // Outward wing sheen
    drawStrandRibbon(
      faceCx - faceRx * 1.1, faceCy - faceRy * 0.15,
      faceCx - faceRx * 1.5, faceCy + faceRy * 0.1,
      faceCx - faceRx * 1.65, faceCy + faceRy * 0.42,
      faceCx - faceRx * 1.9, faceCy + faceRy * 0.72,
      14, `rgba(255,242,230,0.85)`, shineBoost * 1.15
    );
    drawStrandRibbon(
      faceCx + faceRx * 1.1, faceCy - faceRy * 0.15,
      faceCx + faceRx * 1.5, faceCy + faceRy * 0.1,
      faceCx + faceRx * 1.65, faceCy + faceRy * 0.42,
      faceCx + faceRx * 1.9, faceCy + faceRy * 0.72,
      14, `rgba(255,242,230,0.85)`, shineBoost * 1.15
    );
  } else if (contourStyle === 'bridal-waves' || contourStyle === 'hollywood-curls') {
    // Plush sculpted S-wave highlights & valleys along both sides
    const waveAmp = contourStyle === 'hollywood-curls' ? 24 : 18;
    for (let side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const yBase = faceCy - faceRy * 0.25 + i * (faceRy * 0.56);
        const xBase = faceCx + side * (faceRx * 1.24 + (i % 2) * waveAmp * 0.45);
        drawStrandRibbon(
          xBase, yBase,
          xBase + side * waveAmp, yBase + faceRy * 0.18,
          xBase - side * waveAmp * 0.65, yBase + faceRy * 0.36,
          xBase + side * waveAmp * 0.3, yBase + faceRy * 0.54,
          14,
          i % 2 === 0 ? `rgba(255,246,232,0.82)` : `rgb(${ar},${ag},${ab})`,
          i % 2 === 0 ? shineBoost * 1.15 : strandAlpha * 0.65
        );
      }
    }
    // Deep glamorous side-part sweep for Hollywood curls
    if (contourStyle === 'hollywood-curls') {
      drawStrandRibbon(
        faceCx - faceRx * 0.42, faceCy - faceRy * 1.18,
        faceCx + faceRx * 0.25, faceCy - faceRy * 1.25,
        faceCx + faceRx * 0.95, faceCy - faceRy * 0.78,
        faceCx + faceRx * 1.22, faceCy - faceRy * 0.05,
        faceRx * 0.36, `rgb(${tr},${tg},${tb})`, strandAlpha * 0.95
      );
    }
  } else if (contourStyle === 'glass-straight') {
    // Horizontal mirror-glass sheen band across mid-crown & straight vertical framing lines
    const grad = ctx.createLinearGradient(0, faceCy - faceRy * 0.9, 0, faceCy - faceRy * 0.4);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, `rgba(255,248,242,${Math.min(0.45, shineBoost * 1.35)})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(faceCx - faceRx * 1.65, faceCy - faceRy * 0.92, faceRx * 3.3, faceRy * 0.5);

    drawStrandRibbon(
      faceCx - faceRx * 1.15, faceCy - faceRy * 0.5,
      faceCx - faceRx * 1.18, faceCy + faceRy * 0.4,
      faceCx - faceRx * 1.16, faceCy + faceRy * 1.2,
      faceCx - faceRx * 1.14, faceCy + faceRy * 2.0,
      18, `rgb(${tr},${tg},${tb})`, strandAlpha * 0.75
    );
    drawStrandRibbon(
      faceCx + faceRx * 1.15, faceCy - faceRy * 0.5,
      faceCx + faceRx * 1.18, faceCy + faceRy * 0.4,
      faceCx + faceRx * 1.16, faceCy + faceRy * 1.2,
      faceCx + faceRx * 1.14, faceCy + faceRy * 2.0,
      18, `rgb(${tr},${tg},${tb})`, strandAlpha * 0.75
    );
  } else if (contourStyle === 'long-bob' || contourStyle === 'feathered-shoulder') {
    // Soft luminous inward/outward collarbone contour arc
    const endY = contourStyle === 'long-bob' ? faceCy + faceRy * 1.48 : faceCy + faceRy * 1.62;
    const flick = contourStyle === 'long-bob' ? -faceRx * 0.25 : faceRx * 0.35;
    drawStrandRibbon(
      faceCx - faceRx * 1.12, faceCy - faceRy * 0.2,
      faceCx - faceRx * 1.26, faceCy + faceRy * 0.65,
      faceCx - faceRx * 1.32, endY - faceRy * 0.28,
      faceCx - faceRx * 1.05 + flick, endY,
      faceRx * 0.28, `rgb(${tr},${tg},${tb})`, strandAlpha * 0.9
    );
    drawStrandRibbon(
      faceCx + faceRx * 1.12, faceCy - faceRy * 0.2,
      faceCx + faceRx * 1.26, faceCy + faceRy * 0.65,
      faceCx + faceRx * 1.32, endY - faceRy * 0.28,
      faceCx + faceRx * 1.05 - flick, endY,
      faceRx * 0.28, `rgb(${tr},${tg},${tb})`, strandAlpha * 0.9
    );
    // Subtle feathered shimmer arc
    drawStrandRibbon(
      faceCx - faceRx * 1.25, endY - faceRy * 0.35,
      faceCx - faceRx * 1.15, endY - faceRy * 0.08,
      faceCx - faceRx * 0.95, endY,
      faceCx - faceRx * 0.85, endY + 4,
      11, `rgba(255,244,232,0.85)`, shineBoost
    );
    drawStrandRibbon(
      faceCx + faceRx * 1.25, endY - faceRy * 0.35,
      faceCx + faceRx * 1.15, endY - faceRy * 0.08,
      faceCx + faceRx * 0.95, endY,
      faceCx + faceRx * 0.85, endY + 4,
      11, `rgba(255,244,232,0.85)`, shineBoost
    );
  } else if (contourStyle === 'bridal-updo') {
    // Soft luminous crown lift + delicate romantic face tendrils + pearly updo halo
    drawStrandRibbon(
      faceCx - faceRx * 0.85, faceCy - faceRy * 0.95,
      faceCx - faceRx * 0.3, faceCy - faceRy * 1.48,
      faceCx + faceRx * 0.3, faceCy - faceRy * 1.48,
      faceCx + faceRx * 0.85, faceCy - faceRy * 0.95,
      faceRx * 0.32, `rgba(255,245,235,0.65)`, shineBoost
    );
    // Delicate curling cheek tendrils
    drawStrandRibbon(
      faceCx - faceRx * 0.92, faceCy - faceRy * 0.38,
      faceCx - faceRx * 1.12, faceCy + faceRy * 0.02,
      faceCx - faceRx * 0.88, faceCy + faceRy * 0.38,
      faceCx - faceRx * 0.98, faceCy + faceRy * 0.68,
      8, `rgb(${tr},${tg},${tb})`, strandAlpha * 0.95
    );
    drawStrandRibbon(
      faceCx + faceRx * 0.92, faceCy - faceRy * 0.38,
      faceCx + faceRx * 1.12, faceCy + faceRy * 0.02,
      faceCx + faceRx * 0.88, faceCy + faceRy * 0.38,
      faceCx + faceRx * 0.98, faceCy + faceRy * 0.68,
      8, `rgb(${tr},${tg},${tb})`, strandAlpha * 0.95
    );
    // Subtle bridal pearl shimmer dots near crown sides
    ctx.fillStyle = 'rgba(255, 248, 240, 0.72)';
    const pearls = [
      [faceCx - faceRx * 0.78, faceCy - faceRy * 0.92],
      [faceCx + faceRx * 0.78, faceCy - faceRy * 0.92],
      [faceCx, faceCy - faceRy * 1.28],
    ];
    for (const [px, py] of pearls) {
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export interface ConsultCanvasRenderParams {
  targetCanvas: HTMLCanvasElement;
  baseImageData: ImageData;
  autoMask: Float32Array | null;
  autoMeta?: AutoDetectResult['meta'] | null;
  customAddMaskData?: Uint8ClampedArray | null; // alpha channel from Refine "Add" brush
  customEraseMaskData?: Uint8ClampedArray | null; // alpha channel from Refine "Erase" brush
  mode: ConsultMode;
  hex: string;
  opacity: number; // 0.10 .. 0.95
  finish: ConsultFinish;
  lipRegion: LipRegion;
  hairstyleContour?: HairstyleContourStyle;
  hairstyleAccentHex?: string;
}

/**
 * Luminance-preserving HSL + soft-light/lacquer pixel renderer targeting ONLY the
 * auto-detected region (plus optional fine-tune Add/Erase touch-up brush).
 */
export function renderConsultToCanvas(params: ConsultCanvasRenderParams): void {
  const {
    targetCanvas,
    baseImageData,
    autoMask,
    autoMeta,
    customAddMaskData,
    customEraseMaskData,
    mode,
    hex,
    opacity,
    finish,
    lipRegion,
    hairstyleContour,
    hairstyleAccentHex,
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

  // Subtle pearlescent tint for Chrome finish
  const chromeHighlight = finish === 'chrome';
  const glossBoost = finish === 'gloss';

  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const pIdx = rowOff + x;
      const idx = pIdx * 4;

      const baseAlpha = autoMask ? autoMask[pIdx] : 0;
      const eraseAlpha = customEraseMaskData ? customEraseMaskData[idx + 3] / 255 : 0;
      const addAlpha = customAddMaskData ? customAddMaskData[idx + 3] / 255 : 0;

      const regionAlpha = clamp01(baseAlpha * (1 - eraseAlpha) + addAlpha);
      if (regionAlpha <= 0.015) continue;

      const r = src[idx];
      const g = src[idx + 1];
      const b = src[idx + 2];
      const [, sl, l] = rgbToHsl(r, g, b);

      if (mode === 'hair' || mode === 'hairstyle') {
        const effOpacity = mode === 'hairstyle' ? opacity * 0.42 : opacity;
        const targetLift =
          tl > l
            ? l + (tl - l) * Math.min(0.72, effOpacity * 0.85) * (0.35 + Math.sin(l * Math.PI) * 0.65)
            : l * 0.78 + tl * 0.22;

        const finishL = chromeHighlight
          ? Math.min(0.95, targetLift + (l > 0.2 && l < 0.68 ? 0.1 : 0.03))
          : glossBoost
            ? Math.min(0.92, targetLift + (l > 0.22 && l < 0.62 ? 0.068 : 0.015))
            : targetLift * 0.96;

        const targetSat = Math.min(
          0.92,
          Math.max(sl * 0.28, ts * (chromeHighlight ? 0.92 : glossBoost ? 1.1 : 0.86))
        );
        const [hr, hg, hb] = hslToRgb(th, targetSat, finishL);

        const sr = tr / 255;
        const sg = tg / 255;
        const sb = tb / 255;
        const softR = ((1 - 2 * sr) * (r / 255) ** 2 + 2 * sr * (r / 255)) * 255;
        const softG = ((1 - 2 * sg) * (g / 255) ** 2 + 2 * sg * (g / 255)) * 255;
        const softB = ((1 - 2 * sb) * (b / 255) ** 2 + 2 * sb * (b / 255)) * 255;

        let combinedR = hr * 0.74 + softR * 0.26;
        let combinedG = hg * 0.74 + softG * 0.26;
        let combinedB = hb * 0.74 + softB * 0.26;

        if (chromeHighlight && l > 0.28 && l < 0.74) {
          const sheen = Math.sin(((x + y * 0.5) / 38) * Math.PI) * 0.5 + 0.5;
          const pearl = sheen * 28;
          combinedR = Math.min(255, combinedR + pearl * 1.05);
          combinedG = Math.min(255, combinedG + pearl * 0.98);
          combinedB = Math.min(255, combinedB + pearl * 1.08);
        }

        const alpha = Math.min(0.92, effOpacity * 1.15 * regionAlpha);
        dst[idx] = clampByte(r * (1 - alpha) + combinedR * alpha);
        dst[idx + 1] = clampByte(g * (1 - alpha) + combinedG * alpha);
        dst[idx + 2] = clampByte(b * (1 - alpha) + combinedB * alpha);
      } else if (mode === 'lip') {
        const lipLight = l * (tl < 0.45 ? 0.62 : 0.78) + tl * (tl < 0.45 ? 0.38 : 0.22);
        const targetSat = Math.min(
          0.95,
          Math.max(0.22, ts * (chromeHighlight ? 0.94 : glossBoost ? 1.06 : 0.92))
        );
        const adjL = chromeHighlight
          ? Math.min(0.9, lipLight + 0.06)
          : glossBoost
            ? Math.min(0.88, lipLight + 0.03)
            : lipLight;
        const [lr, lg, lb] = hslToRgb(th, targetSat, adjL);

        const multR = (r * tr) / 255;
        const multG = (g * tg) / 255;
        const multB = (b * tb) / 255;

        let finalR = lr * 0.65 + multR * 0.35;
        let finalG = lg * 0.65 + multG * 0.35;
        let finalB = lb * 0.65 + multB * 0.35;

        if (chromeHighlight && l > 0.4) {
          const pearl = 22 * ((l - 0.4) / 0.5);
          finalR = Math.min(255, finalR + pearl * 1.08);
          finalG = Math.min(255, finalG + pearl * 0.95);
          finalB = Math.min(255, finalB + pearl * 1.12);
        }

        const alpha = Math.min(0.9, opacity * 1.08 * regionAlpha);
        dst[idx] = clampByte(r * (1 - alpha) + finalR * alpha);
        dst[idx + 1] = clampByte(g * (1 - alpha) + finalG * alpha);
        dst[idx + 2] = clampByte(b * (1 - alpha) + finalB * alpha);
      } else {
        // Nail Gel Lacquer Studio: preserves natural nail curvature highlights & cuticle shadows
        const curveShade = clamp01((l - 0.15) / 0.72);
        const lacquerL =
          tl > 0.72
            ? Math.min(0.96, tl * (0.72 + curveShade * 0.34))
            : Math.min(0.92, tl * (0.58 + curveShade * 0.62) + (glossBoost ? 0.04 : 0));
        const lacquerSat = Math.min(
          0.95,
          ts * (chromeHighlight ? 0.85 : glossBoost ? 1.06 : 0.92)
        );
        const [nr, ng, nb] = hslToRgb(th, lacquerSat, lacquerL);

        let finalR = nr * 0.82 + ((r * tr) / 255) * 0.18;
        let finalG = ng * 0.82 + ((g * tg) / 255) * 0.18;
        let finalB = nb * 0.82 + ((b * tb) / 255) * 0.18;

        if (glossBoost && l > 0.56) {
          const spec = clamp01((l - 0.56) / 0.32) * 58;
          finalR = Math.min(255, finalR + spec);
          finalG = Math.min(255, finalG + spec);
          finalB = Math.min(255, finalB + spec);
        } else if (chromeHighlight) {
          const irid = Math.sin(((x * 0.9 - y * 0.7) / 22) * Math.PI) * 0.5 + 0.5;
          const spec = clamp01((l - 0.35) / 0.45) * 38;
          finalR = Math.min(255, finalR + spec * 0.95 + irid * 22);
          finalG = Math.min(255, finalG + spec * 0.92 + irid * 16);
          finalB = Math.min(255, finalB + spec * 1.08 + irid * 26);
        } else {
          // Soft velvety matte finish
          finalR = finalR * 0.94 + 240 * 0.04;
          finalG = finalG * 0.94 + 234 * 0.04;
          finalB = finalB * 0.94 + 230 * 0.04;
        }

        const alpha = Math.min(0.92, Math.max(0.28, opacity * 1.12) * regionAlpha);
        dst[idx] = clampByte(r * (1 - alpha) + finalR * alpha);
        dst[idx + 1] = clampByte(g * (1 - alpha) + finalG * alpha);
        dst[idx + 2] = clampByte(b * (1 - alpha) + finalB * alpha);
      }
    }
  }

  ctx.putImageData(out, 0, 0);

  // Hairstyle contour overlay for Tab 2
  if (mode === 'hairstyle' && hairstyleContour && autoMeta) {
    renderHairstyleContourFallback(
      ctx,
      autoMeta,
      hairstyleContour,
      hairstyleAccentHex || '#C88F98',
      hex,
      opacity,
      finish
    );
  }

  // Subtle cheek blush tint when in lip-cheek mode
  if (mode === 'lip' && lipRegion === 'lip-cheek' && autoMeta) {
    const cx = autoMeta.cx;
    const cy = autoMeta.cy;
    const scaleX = (autoMeta.faceRx ?? w * 0.14) / (w * 0.14);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const blushAlpha = Math.min(0.22, opacity * 0.25);
    const drawBlush = (bx: number, by: number) => {
      const brx = w * 0.088 * scaleX;
      const bry = h * 0.045 * scaleX;
      const grad = ctx.createRadialGradient(bx, by, 2, bx, by, Math.max(brx, bry));
      grad.addColorStop(0, `rgba(${tr}, ${tg}, ${tb}, ${blushAlpha})`);
      grad.addColorStop(0.6, `rgba(${tr}, ${tg}, ${tb}, ${blushAlpha * 0.32})`);
      grad.addColorStop(1, `rgba(${tr}, ${tg}, ${tb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(bx, by, brx, bry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawBlush(cx - w * 0.11 * scaleX, cy - h * 0.068 * scaleX);
    drawBlush(cx + w * 0.11 * scaleX, cy - h * 0.068 * scaleX);
    ctx.restore();
  }

  // Gloss or Chrome specular highlight on auto-detected lip center
  if (mode === 'lip' && (finish === 'gloss' || finish === 'chrome') && autoMeta) {
    const cx = autoMeta.cx;
    const cy = autoMeta.cy;
    const rx = autoMeta.rx;
    const ry = autoMeta.ry;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glossGrad = ctx.createRadialGradient(cx, cy + ry * 0.28, 1, cx, cy + ry * 0.28, rx * 0.48);
    const a0 = finish === 'chrome' ? Math.min(0.58, opacity * 0.65) : Math.min(0.45, opacity * 0.52);
    glossGrad.addColorStop(0, finish === 'chrome' ? `rgba(255, 244, 252, ${a0})` : `rgba(255, 250, 248, ${a0})`);
    glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glossGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.28, rx * 0.44, ry * 0.26, 0, 0, Math.PI * 2);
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

  ctx.strokeStyle = '#B2969B';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, width - 44, height - 44);
  ctx.lineWidth = 1;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  const headerTitle =
    mode === 'hair'
      ? 'VIRTUAL HAIR COLOR CONSULTATION'
      : mode === 'hairstyle'
        ? 'VIRTUAL HAIRSTYLE & CUT CONSULTATION'
        : mode === 'nails'
          ? 'VIRTUAL NAIL & GEL STUDIO CONSULTATION'
          : 'VIRTUAL BRIDAL SHADE CONSULTATION';

  ctx.fillStyle = '#7D6267';
  ctx.font = '600 16px "Josefin Sans", -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headerTitle, width / 2, 78);

  ctx.fillStyle = '#3D2C30';
  ctx.font = '400 56px "Yellowtail", Georgia, cursive';
  ctx.fillText(salonName.trim() || 'LumiGlow Studio', width / 2, 134);

  const pad = 52;
  const imgTop = 186;
  const imgH = 820;
  const dividerW = 5;
  const panelW = (width - pad * 2 - dividerW) / 2;

  ctx.fillStyle = '#E3D2C4';
  ctx.fillRect(pad - 8, imgTop - 8, width - pad * 2 + 16, imgH + 16);

  drawCover(ctx, beforeImg, pad, imgTop, panelW, imgH);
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
  const finishLabel =
    finish === 'chrome'
      ? 'Chrome Pearl Finish'
      : finish === 'gloss'
        ? 'Glass Shine Finish'
        : 'Matte Velvet Finish';
  ctx.fillText(`${shadeHex.toUpperCase()}  ·  ${finishLabel}`, pad + 158, footerTop + 106);

  if (formula?.undertoneMatchLabel) {
    ctx.fillStyle = '#C88F98';
    ctx.font = '600 16px "Josefin Sans", -apple-system, sans-serif';
    ctx.fillText(formula.undertoneMatchLabel.toUpperCase(), pad + 158, footerTop + 138);
  }

  const apptLabel =
    mode === 'hair'
      ? 'COLOR'
      : mode === 'hairstyle'
        ? 'HAIRSTYLE'
        : mode === 'nails'
          ? 'NAIL STUDIO'
          : 'BRIDAL';

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3D2C30';
  ctx.font = '600 19px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(
    `RESERVE YOUR ${apptLabel} APPOINTMENT${city ? `  ·  ${city.toUpperCase()}` : ''}`,
    width / 2,
    height - 76
  );

  ctx.fillStyle = '#C88F98';
  ctx.font = '600 15px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('Created with LumiGlow AI Virtual Consultation', width / 2, height - 46);

  const link = document.createElement('a');
  const slug = (salonName.trim() || 'lumiglow')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.download = `${slug}-${shadeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-consultation.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

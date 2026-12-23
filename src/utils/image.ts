import type { PostFormat } from '../types';

export function compressImageFile(
  file: File,
  maxWidth = 1080,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.fillStyle = '#F6EFEA';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export async function urlToDataUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load sample image.');
  }
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not process sample image.'));
    reader.onloadend = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for export.'));
    img.src = src;
  });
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
    sy = (img.height - sh) * 0.25;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawPillBadge(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  options?: { bg?: string; border?: string; text?: string; fontSize?: number }
) {
  ctx.save();
  const fontSize = options?.fontSize ?? 17;
  ctx.font = `600 ${fontSize}px "Josefin Sans", -apple-system, sans-serif`;
  const metrics = ctx.measureText(label);
  const padX = Math.round(fontSize * 1.15);
  const height = Math.round(fontSize * 2.25);
  const width = metrics.width + padX * 2;
  const radius = height / 2;

  drawRoundedRectPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = options?.bg ?? 'rgba(61, 44, 48, 0.78)';
  ctx.fill();
  ctx.strokeStyle = options?.border ?? 'rgba(200, 143, 152, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = options?.text ?? '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + padX, y + height / 2 + 1);
  ctx.restore();
  return width;
}

function drawPromoStamp(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  fontSize = 22
) {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(-0.04);
  ctx.font = `600 ${fontSize}px "Josefin Sans", -apple-system, sans-serif`;
  const metrics = ctx.measureText(text.toUpperCase());
  const padX = 28;
  const height = fontSize * 2.35;
  const width = metrics.width + padX * 2;
  const x = -width / 2;
  const y = -height / 2;

  // Soft shadow
  ctx.shadowColor = 'rgba(61, 44, 48, 0.25)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;

  drawRoundedRectPath(ctx, x, y, width, height, height / 2);
  ctx.fillStyle = '#C88F98';
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#F6EFEA';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, x + 4, y + 4, width - 8, height - 8, (height - 8) / 2);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 0, 1);
  ctx.restore();
}

export async function downloadBrandedComparisonPng(options: {
  beforeSrc: string;
  afterSrc: string;
  salonName: string;
  instagramHandle?: string;
  promoSticker?: string;
  city: string;
  serviceCategory: string;
  title?: string;
  format?: PostFormat;
}) {
  const {
    beforeSrc,
    afterSrc,
    salonName,
    instagramHandle = '',
    promoSticker = '',
    city,
    serviceCategory,
    title,
    format = 'instagram-square',
  } = options;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Proceed even if font readiness API is unavailable
  }

  const [beforeImg, afterImg] = await Promise.all([
    loadImage(beforeSrc),
    loadImage(afterSrc),
  ]);

  const isVertical = format === 'instagram-story' || format === 'whatsapp-status';
  const width = 1080;
  const height = isVertical ? 1920 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Vintage Soft Champagne Linen background
  ctx.fillStyle = '#F6EFEA';
  ctx.fillRect(0, 0, width, height);

  // Subtle double-line dusty rose outer frame
  ctx.strokeStyle = '#B2969B';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, width - 40, height - 40);
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  const safeSalonName = salonName.trim() || 'Atelier Salon';
  const cleanHandle = instagramHandle.trim()
    ? instagramHandle.trim().startsWith('@')
      ? instagramHandle.trim()
      : `@${instagramHandle.trim()}`
    : '';
  const centerX = width / 2;

  if (!isVertical) {
    // 1080x1080 Instagram Square Collage
    const pad = 42;
    const footerH = 166;
    const dividerW = 5;
    const imgTop = pad;
    const imgH = height - pad - footerH;
    const panelW = (width - pad * 2 - dividerW) / 2;

    drawCover(ctx, beforeImg, pad, imgTop, panelW, imgH);
    drawCover(ctx, afterImg, pad + panelW + dividerW, imgTop, panelW, imgH);

    // Warm Blush Rose vertical divider seam
    ctx.fillStyle = '#C88F98';
    ctx.fillRect(pad + panelW, imgTop, dividerW, imgH);

    // Top pill badges
    drawPillBadge(ctx, 'BEFORE', pad + 20, imgTop + 20);
    ctx.font = '600 17px "Josefin Sans", -apple-system, sans-serif';
    const afterW = ctx.measureText('AFTER').width + 38;
    drawPillBadge(ctx, 'AFTER', width - pad - afterW - 20, imgTop + 20);

    // Promotional sticker centered near seam bottom
    if (promoSticker.trim()) {
      drawPromoStamp(ctx, promoSticker.trim(), centerX, imgTop + imgH - 46, 18);
    }

    // Bottom brand bar with Yellowtail Salon Name & handle
    ctx.fillStyle = '#DEC6CE';
    ctx.fillRect(pad, imgTop + imgH, width - pad * 2, footerH - 32);

    ctx.strokeStyle = '#B2969B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, imgTop + imgH, width - pad * 2, footerH - 32);

    ctx.fillStyle = '#3D2C30';
    ctx.font = '400 50px "Yellowtail", Georgia, cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(safeSalonName, centerX, imgTop + imgH + 46);

    ctx.fillStyle = '#634B50';
    ctx.font = '600 16px "Josefin Sans", -apple-system, sans-serif';
    const subParts = [cleanHandle, serviceCategory, city.trim()].filter(Boolean);
    ctx.fillText(subParts.join('  ·  ').toUpperCase(), centerX, imgTop + imgH + 98);
  } else {
    // 1080x1920 Instagram Story / Reel Cover OR WhatsApp Status Card
    const isWhatsApp = format === 'whatsapp-status';
    const headerY = 128;

    // Header band
    ctx.fillStyle = '#C88F98';
    ctx.font = '600 18px "Josefin Sans", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      isWhatsApp ? 'WHATSAPP STATUS EXCLUSIVE' : 'TRANSFORMATION REVEAL',
      centerX,
      headerY - 46
    );

    ctx.fillStyle = '#3D2C30';
    ctx.font = '400 72px "Yellowtail", Georgia, cursive';
    ctx.fillText(title || safeSalonName, centerX, headerY + 22);

    // Side-by-side or stacked editorial photo window
    const pad = 54;
    const imgTop = 248;
    const imgH = 1280;
    const dividerW = 6;
    const panelW = (width - pad * 2 - dividerW) / 2;

    // Subtle backing blush frame
    ctx.fillStyle = '#DEC6CE';
    ctx.fillRect(pad - 10, imgTop - 10, width - pad * 2 + 20, imgH + 20);

    drawCover(ctx, beforeImg, pad, imgTop, panelW, imgH);
    drawCover(ctx, afterImg, pad + panelW + dividerW, imgTop, panelW, imgH);

    // Blush rose center divider
    ctx.fillStyle = '#C88F98';
    ctx.fillRect(pad + panelW, imgTop, dividerW, imgH);

    drawPillBadge(ctx, 'BEFORE', pad + 24, imgTop + 26, { fontSize: 20 });
    ctx.font = '600 20px "Josefin Sans", -apple-system, sans-serif';
    const afterW = ctx.measureText('AFTER').width + 46;
    drawPillBadge(ctx, 'AFTER', width - pad - afterW - 24, imgTop + 26, { fontSize: 20 });

    if (promoSticker.trim()) {
      drawPromoStamp(ctx, promoSticker.trim(), centerX, imgTop + imgH - 60, 24);
    }

    // Bottom brand footer
    const footerTop = imgTop + imgH + 54;
    ctx.fillStyle = '#3D2C30';
    ctx.font = '400 62px "Yellowtail", Georgia, cursive';
    ctx.textAlign = 'center';
    ctx.fillText(safeSalonName, centerX, footerTop + 56);

    ctx.fillStyle = '#634B50';
    ctx.font = '600 20px "Josefin Sans", -apple-system, sans-serif';
    ctx.fillText(
      [cleanHandle, serviceCategory, city.trim()].filter(Boolean).join('  ·  ').toUpperCase(),
      centerX,
      footerTop + 124
    );

    ctx.fillStyle = '#C88F98';
    ctx.font = '600 20px "Josefin Sans", -apple-system, sans-serif';
    ctx.fillText(
      isWhatsApp
        ? 'REPLY "GLOW" ON WHATSAPP TO RESERVE YOUR SLOT'
        : 'DM OR TAP LINK IN BIO TO BOOK YOUR CHAIR',
      centerX,
      footerTop + 186
    );
  }

  const suffix =
    format === 'instagram-square'
      ? 'instagram-1080x1080'
      : format === 'instagram-story'
      ? 'story-1080x1920'
      : 'whatsapp-status-1080x1920';

  const link = document.createElement('a');
  const slug = safeSalonName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.download = `${slug}-${suffix}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

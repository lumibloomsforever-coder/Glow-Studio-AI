import type { GlowUpStrategy } from '../types';

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load client photo for PNG export.'));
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
    sy = (img.height - sh) * 0.18;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = text.split(/\s+/).filter(Boolean);
  let line = '';
  let currY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      if (linesDrawn + 1 >= maxLines) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, currY);
        return currY + lineHeight;
      }
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
      linesDrawn++;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

function drawSwatchRow(
  ctx: CanvasRenderingContext2D,
  swatches: { name: string; hex: string }[],
  x: number,
  y: number,
  width: number
) {
  const count = Math.max(1, swatches.length);
  const gap = 14;
  const colW = (width - gap * (count - 1)) / count;

  swatches.forEach((sw, i) => {
    const cx = x + i * (colW + gap) + 22;
    const cy = y + 20;

    // Outer rose ring
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = sw.hex;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#F6EFEA';
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#B2969B';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#3D2C30';
    ctx.font = '600 13px "Josefin Sans", -apple-system, sans-serif';
    const shortName = sw.name.length > 18 ? `${sw.name.slice(0, 17)}…` : sw.name;
    ctx.fillText(shortName, cx + 28, cy - 4);

    ctx.fillStyle = '#7D6267';
    ctx.font = '600 12px "Josefin Sans", -apple-system, sans-serif';
    ctx.fillText(sw.hex.toUpperCase(), cx + 28, cy + 13);
  });
}

export async function downloadGlowUpCardPng(params: {
  clientPhotoSrc: string;
  strategy: GlowUpStrategy;
  customQuote: string;
  salonName: string;
  city: string;
  clientName?: string;
}) {
  const { clientPhotoSrc, strategy, customQuote, salonName, city, clientName } = params;

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // ignore
  }

  const width = 1080;
  const height = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background Soft Champagne Linen
  ctx.fillStyle = '#F6EFEA';
  ctx.fillRect(0, 0, width, height);

  // Double vintage rose border
  ctx.strokeStyle = '#B2969B';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, width - 48, height - 48);
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, width - 68, height - 68);

  // Header eyebrow
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#C88F98';
  ctx.font = '600 15px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('360° AI GLOW-UP CONSULTATION BLUEPRINT', width / 2, 74);

  // Salon name in Yellowtail script
  ctx.fillStyle = '#3D2C30';
  ctx.font = '400 54px "Yellowtail", Georgia, cursive';
  ctx.fillText(salonName.trim() || 'LumiGlow AI Studio', width / 2, 128);

  // Strategy headline + occasion
  ctx.fillStyle = '#634B50';
  ctx.font = '600 18px "Josefin Sans", -apple-system, sans-serif';
  const subTitle = clientName?.trim()
    ? `PREPARED FOR ${clientName.trim().toUpperCase()}  ·  ${strategy.occasion.toUpperCase()}`
    : `${strategy.headlineTitle.toUpperCase()}  ·  ${strategy.occasion.toUpperCase()}`;
  ctx.fillText(subTitle, width / 2, 174);

  // Divider line
  ctx.strokeStyle = '#DEC6CE';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(84, 200);
  ctx.lineTo(width - 84, 200);
  ctx.stroke();

  const pad = 64;

  // TOP SECTION: Arched Client Portrait + Card 1 Feature Profile
  const archX = pad;
  const archY = 226;
  const archW = 300;
  const archH = 380;

  try {
    const img = await loadImg(clientPhotoSrc);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(archX, archY + archH);
    ctx.lineTo(archX, archY + archW / 2);
    ctx.arc(archX + archW / 2, archY + archW / 2, archW / 2, Math.PI, 0, false);
    ctx.lineTo(archX + archW, archY + archH);
    ctx.closePath();
    ctx.fillStyle = '#E3D2C4';
    ctx.fill();
    ctx.clip();
    drawCover(ctx, img, archX, archY, archW, archH);
    ctx.restore();

    // Arch outline
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(archX, archY + archH);
    ctx.lineTo(archX, archY + archW / 2);
    ctx.arc(archX + archW / 2, archY + archW / 2, archW / 2, Math.PI, 0, false);
    ctx.lineTo(archX + archW, archY + archH);
    ctx.closePath();
    ctx.strokeStyle = '#C88F98';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  } catch {
    ctx.fillStyle = '#E3D2C4';
    ctx.fillRect(archX, archY, archW, archH);
  }

  // Feature Profile Box on right of portrait
  const profX = archX + archW + 34;
  const profW = width - pad - profX;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(profX, archY, profW, archH, 24);
  ctx.fill();
  ctx.strokeStyle = '#DEC6CE';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#C88F98';
  ctx.font = '600 13px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('01 · FEATURE & UNDERTONE PROFILE', profX + 28, archY + 38);

  ctx.fillStyle = '#3D2C30';
  ctx.font = '400 32px "Yellowtail", Georgia, cursive';
  ctx.fillText(strategy.headlineTitle.slice(0, 36), profX + 28, archY + 78);

  const infoRows: [string, string][] = [
    ['FACE SHAPE', strategy.profile.faceShape],
    ['UNDERTONE', strategy.profile.skinUndertone],
    ['HAIR TEXTURE', strategy.profile.hairTexture],
  ];
  let rowY = archY + 132;
  for (const [label, val] of infoRows) {
    ctx.fillStyle = '#7D6267';
    ctx.font = '600 12px "Josefin Sans", -apple-system, sans-serif';
    ctx.fillText(label, profX + 28, rowY);
    ctx.fillStyle = '#3D2C30';
    ctx.font = '600 17px "Josefin Sans", -apple-system, sans-serif';
    wrapText(ctx, val, profX + 28, rowY + 24, profW - 56, 22, 1);
    rowY += 56;
  }

  ctx.fillStyle = '#7D6267';
  ctx.font = '600 12px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('KEY HIGHLIGHTS', profX + 28, rowY + 4);
  ctx.fillStyle = '#634B50';
  ctx.font = '500 15px "Josefin Sans", -apple-system, sans-serif';
  wrapText(
    ctx,
    strategy.profile.bestFeatures.join('  •  '),
    profX + 28,
    rowY + 28,
    profW - 56,
    20,
    2
  );

  // CARD 2: Skincare & Prep
  const card2Y = 636;
  const fullW = width - pad * 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(pad, card2Y, fullW, 134, 22);
  ctx.fill();
  ctx.strokeStyle = '#DEC6CE';
  ctx.stroke();

  ctx.fillStyle = '#C88F98';
  ctx.font = '600 13px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('02 · SKINCARE & IN-SALON PREP RITUAL', pad + 28, card2Y + 32);

  ctx.fillStyle = '#3D2C30';
  ctx.font = '600 20px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(strategy.skincarePrep.salonTreatment, pad + 28, card2Y + 62);

  ctx.fillStyle = '#634B50';
  ctx.font = '500 14px "Josefin Sans", -apple-system, sans-serif';
  wrapText(
    ctx,
    `${strategy.skincarePrep.prepTimeline}  —  ${strategy.skincarePrep.steps[0] || ''}`,
    pad + 28,
    card2Y + 94,
    fullW - 56,
    20,
    2
  );

  // CARD 3: Hair Cut & Color Swatches
  const card3Y = 794;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(pad, card3Y, fullW, 168, 22);
  ctx.fill();
  ctx.strokeStyle = '#DEC6CE';
  ctx.stroke();

  ctx.fillStyle = '#C88F98';
  ctx.font = '600 13px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('03 · SIGNATURE HAIR CUT & COLOR FORMULA', pad + 28, card3Y + 32);

  ctx.fillStyle = '#3D2C30';
  ctx.font = '600 17px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(
    strategy.hairBlueprint.hairstyles.map((h) => h.name).join('   ·   '),
    pad + 28,
    card3Y + 62
  );

  drawSwatchRow(ctx, strategy.hairBlueprint.colorSwatches, pad + 28, card3Y + 84, fullW - 56);

  ctx.fillStyle = '#7D6267';
  ctx.font = '500 13px "Josefin Sans", -apple-system, sans-serif';
  wrapText(ctx, strategy.hairBlueprint.toningNotes, pad + 28, card3Y + 146, fullW - 56, 17, 1);

  // CARD 4: Makeup & Lip Palette
  const card4Y = 986;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(pad, card4Y, fullW, 162, 22);
  ctx.fill();
  ctx.strokeStyle = '#DEC6CE';
  ctx.stroke();

  ctx.fillStyle = '#C88F98';
  ctx.font = '600 13px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('04 · BESPOKE MAKEUP & LIP PALETTE', pad + 28, card4Y + 32);

  ctx.fillStyle = '#3D2C30';
  ctx.font = '600 16px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(
    `${strategy.makeupPalette.eyeMakeupStyle}   ·   ${strategy.makeupPalette.baseFinish}`,
    pad + 28,
    card4Y + 60
  );

  drawSwatchRow(ctx, strategy.makeupPalette.swatches, pad + 28, card4Y + 80, fullW - 56);

  ctx.fillStyle = '#7D6267';
  ctx.font = '500 13px "Josefin Sans", -apple-system, sans-serif';
  wrapText(
    ctx,
    `Blush: ${strategy.makeupPalette.blushPlacement}`,
    pad + 28,
    card4Y + 142,
    fullW - 56,
    17,
    1
  );

  // CARD 5: Nail Art & Finishing Touches
  const card5Y = 1172;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(pad, card5Y, fullW, 128, 22);
  ctx.fill();
  ctx.strokeStyle = '#DEC6CE';
  ctx.stroke();

  ctx.fillStyle = '#C88F98';
  ctx.font = '600 13px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(
    `05 · NAIL ART (${strategy.nailsAndFinishing.nailShape.toUpperCase()}) & FINISHING`,
    pad + 28,
    card5Y + 32
  );

  drawSwatchRow(ctx, strategy.nailsAndFinishing.gelSwatches, pad + 28, card5Y + 52, fullW - 56);

  ctx.fillStyle = '#634B50';
  ctx.font = '500 13px "Josefin Sans", -apple-system, sans-serif';
  wrapText(
    ctx,
    strategy.nailsAndFinishing.browAndLashTips,
    pad + 28,
    card5Y + 108,
    fullW - 56,
    17,
    1
  );

  // BOTTOM UPSELL PACKAGE STRIP
  const pkgY = 1324;
  ctx.fillStyle = '#3D2C30';
  ctx.beginPath();
  ctx.roundRect(pad, pkgY, fullW, 118, 22);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#DEC6CE';
  ctx.font = '600 12px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('RECOMMENDED SALON MAKEOVER PACKAGE', pad + 30, pkgY + 32);

  ctx.fillStyle = '#F6EFEA';
  ctx.font = '400 32px "Yellowtail", Georgia, cursive';
  ctx.fillText(strategy.upsellPackage.packageName.slice(0, 42), pad + 30, pkgY + 70);

  ctx.fillStyle = '#E3D2C4';
  ctx.font = '500 14px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(
    strategy.upsellPackage.includedServices.slice(0, 3).join('  ·  '),
    pad + 30,
    pkgY + 98
  );

  // Quote badge on right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#C88F98';
  ctx.font = '600 12px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText('CUSTOM QUOTE', width - pad - 30, pkgY + 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 36px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(customQuote || strategy.upsellPackage.suggestedPriceInr, width - pad - 30, pkgY + 74);

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7D6267';
  ctx.font = '600 13px "Josefin Sans", -apple-system, sans-serif';
  ctx.fillText(
    `CREATED WITH LUMIGLOW AI${city ? `  ·  ${city.toUpperCase()}` : ''}`,
    width / 2,
    height - 46
  );

  const link = document.createElement('a');
  const slug = (salonName.trim() || 'lumiglow')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.download = `${slug}-360-glow-up-card.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

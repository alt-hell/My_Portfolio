import { FEATURED_PROJECTS, HERO_METRICS, PROFILE } from '../data/portfolio';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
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

/**
 * Generates and downloads a crisp 1080x1350 shareable Builder Passport PNG card
 * containing Sohail Ansari's portrait, headline metrics, featured projects, and contact info.
 */
export async function downloadBuilderPassportPng(): Promise<void> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070910');
  bg.addColorStop(0.5, '#0E1324');
  bg.addColorStop(1, '#090D18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Atmospheric accent glows
  const g1 = ctx.createRadialGradient(200, 220, 0, 200, 220, 560);
  g1.addColorStop(0, 'rgba(110, 168, 254, 0.28)');
  g1.addColorStop(1, 'rgba(7, 9, 16, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(880, 1080, 0, 880, 1080, 520);
  g2.addColorStop(0, 'rgba(167, 139, 250, 0.24)');
  g2.addColorStop(1, 'rgba(7, 9, 16, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let x = 60; x < W; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 60; y < H; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer card frame
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 36);
  ctx.fillStyle = 'rgba(14, 19, 34, 0.88)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.stroke();

  // Top passport header
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = '#6EA8FE';
  ctx.fillText('BUILDER PASSPORT · 2026', 112, 136);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8C96B2';
  ctx.fillText(`@${PROFILE.handle}`, W - 112, 136);
  ctx.textAlign = 'left';

  // Header divider
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(112, 168);
  ctx.lineTo(W - 112, 168);
  ctx.stroke();

  // Portrait image (4:5 rounded crop)
  const avatar = await loadImage(PROFILE.avatarUrl);
  if (avatar) {
    ctx.save();
    drawRoundedRect(ctx, 112, 224, 248, 310, 24);
    ctx.clip();
    const imgRatio = avatar.width / avatar.height;
    const boxRatio = 248 / 310;
    let dw = 248;
    let dh = 310;
    let dx = 112;
    let dy = 224;
    if (imgRatio > boxRatio) {
      dw = 310 * imgRatio;
      dx = 112 - (dw - 248) / 2;
    } else {
      dh = 248 / imgRatio;
      dy = 224 - (dh - 310) * 0.35;
    }
    ctx.drawImage(avatar, dx, dy, dw, dh);
    ctx.restore();
    drawRoundedRect(ctx, 112, 224, 248, 310, 24);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Identity block
  ctx.fillStyle = '#F5F7FA';
  ctx.font = '700 62px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(PROFILE.name, 404, 294);

  ctx.fillStyle = '#6EA8FE';
  ctx.font = '500 28px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(PROFILE.role, 404, 344);

  ctx.fillStyle = '#C7CEE0';
  ctx.font = '400 23px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText(PROFILE.organization, 404, 396);
  ctx.fillStyle = '#8C96B2';
  ctx.fillText(`${PROFILE.location}  ·  ${PROFILE.experience}  ·  ${PROFILE.education}`, 404, 434);

  ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('"Curiosity is the interface. Data is the language."', 404, 502);

  // Metrics grid
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(112, 594);
  ctx.lineTo(W - 112, 594);
  ctx.stroke();

  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#8C96B2';
  ctx.fillText('HEADLINE IMPACT', 112, 646);

  HERO_METRICS.forEach((metric, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 112 + col * 448;
    const y = 708 + row * 124;

    drawRoundedRect(ctx, x, y - 34, 408, 102, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#F5F7FA';
    ctx.font = '700 42px "JetBrains Mono", monospace';
    ctx.fillText(metric.value, x + 26, y + 18);

    ctx.fillStyle = '#9BA5BE';
    ctx.font = '400 19px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.fillText(metric.label, x + 26, y + 50);
  });

  // Flagship Projects section
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#8C96B2';
  ctx.fillText('FLAGSHIP SYSTEMS', 112, 962);

  FEATURED_PROJECTS.forEach((project, idx) => {
    const y = 1012 + idx * 46;
    ctx.fillStyle = '#6EA8FE';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText(`0${idx + 1}`, 112, y);

    ctx.fillStyle = '#F5F7FA';
    ctx.font = '600 24px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.fillText(project.title, 158, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9BA5BE';
    ctx.font = '400 19px "JetBrains Mono", monospace';
    ctx.fillText(project.impactLabel || project.language, W - 112, y);
    ctx.textAlign = 'left';
  });

  // Footer contact strip
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(112, 1212);
  ctx.lineTo(W - 112, 1212);
  ctx.stroke();

  ctx.fillStyle = '#F5F7FA';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(PROFILE.email, 112, 1262);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#6EA8FE';
  ctx.fillText('github.com/alt-hell', W - 112, 1262);
  ctx.textAlign = 'left';

  const link = document.createElement('a');
  link.download = 'sohail-ansari-builder-passport-2026.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

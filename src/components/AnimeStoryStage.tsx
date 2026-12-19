import { useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';

export interface StoryChapter {
  id: string;
  progress: number;
  time: string;
  label: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  { id: 'dawn', progress: 0.0, time: '06:15', label: 'Morning' },
  { id: 'day', progress: 0.24, time: '10:00', label: 'Clear Sky' },
  { id: 'golden', progress: 0.48, time: '17:15', label: 'Golden Hour' },
  { id: 'dusk', progress: 0.68, time: '19:00', label: 'Twilight' },
  { id: 'blue', progress: 0.85, time: '20:45', label: 'Blue Hour' },
  { id: 'night', progress: 1.0, time: '23:30', label: 'Midnight' },
];

type RGB = [number, number, number];

interface SkyKeyframe {
  t: number;
  zenith: RGB;
  mid: RGB;
  horizon: RGB;
  cloudLit: RGB;
  cloudShade: RGB;
  mtnFar: RGB;
  mtnMid: RGB;
  mtnNear: RGB;
  sunColor: RGB;
  petal: RGB;
  waterTint: RGB;
  accent: RGB;
  accentInk: RGB;
  lantern: number;
  stars: number;
  birds: number;
  fireflies: number;
  rayStrength: number;
}

const KEYFRAMES: SkyKeyframe[] = [
  {
    t: 0.0,
    zenith: [92, 166, 224],
    mid: [182, 221, 248],
    horizon: [255, 227, 204],
    cloudLit: [255, 250, 242],
    cloudShade: [179, 198, 226],
    mtnFar: [148, 178, 212],
    mtnMid: [106, 138, 178],
    mtnNear: [54, 79, 118],
    sunColor: [255, 236, 186],
    petal: [255, 214, 222],
    waterTint: [130, 184, 224],
    accent: [217, 83, 56],
    accentInk: [255, 252, 248],
    lantern: 0.0,
    stars: 0.0,
    birds: 1.0,
    fireflies: 0.0,
    rayStrength: 0.22,
  },
  {
    t: 0.24,
    zenith: [35, 119, 204],
    mid: [110, 193, 247],
    horizon: [224, 243, 255],
    cloudLit: [255, 255, 255],
    cloudShade: [164, 198, 232],
    mtnFar: [122, 172, 214],
    mtnMid: [76, 128, 176],
    mtnNear: [38, 76, 118],
    sunColor: [255, 250, 220],
    petal: [255, 224, 232],
    waterTint: [82, 162, 224],
    accent: [26, 102, 204],
    accentInk: [255, 255, 255],
    lantern: 0.0,
    stars: 0.0,
    birds: 1.0,
    fireflies: 0.0,
    rayStrength: 0.25,
  },
  {
    t: 0.48,
    zenith: [66, 98, 152],
    mid: [219, 146, 107],
    horizon: [255, 224, 162],
    cloudLit: [255, 236, 196],
    cloudShade: [148, 104, 112],
    mtnFar: [128, 100, 118],
    mtnMid: [86, 63, 88],
    mtnNear: [44, 33, 52],
    sunColor: [255, 198, 110],
    petal: [255, 210, 186],
    waterTint: [176, 124, 104],
    accent: [204, 88, 38],
    accentInk: [255, 250, 244],
    lantern: 0.35,
    stars: 0.12,
    birds: 0.72,
    fireflies: 0.08,
    rayStrength: 0.32,
  },
  {
    t: 0.68,
    zenith: [26, 31, 78],
    mid: [94, 58, 116],
    horizon: [232, 116, 96],
    cloudLit: [255, 162, 128],
    cloudShade: [58, 42, 86],
    mtnFar: [56, 44, 88],
    mtnMid: [34, 28, 62],
    mtnNear: [18, 18, 40],
    sunColor: [255, 142, 102],
    petal: [255, 186, 184],
    waterTint: [76, 56, 98],
    accent: [255, 122, 89],
    accentInk: [11, 16, 34],
    lantern: 0.9,
    stars: 0.58,
    birds: 0.18,
    fireflies: 0.35,
    rayStrength: 0.16,
  },
  {
    t: 0.85,
    zenith: [10, 18, 44],
    mid: [29, 44, 94],
    horizon: [74, 82, 134],
    cloudLit: [130, 152, 204],
    cloudShade: [22, 30, 62],
    mtnFar: [28, 38, 72],
    mtnMid: [18, 25, 50],
    mtnNear: [10, 14, 30],
    sunColor: [184, 210, 248],
    petal: [212, 224, 246],
    waterTint: [26, 40, 76],
    accent: [126, 200, 227],
    accentInk: [9, 13, 30],
    lantern: 1.0,
    stars: 0.92,
    birds: 0.0,
    fireflies: 0.85,
    rayStrength: 0.12,
  },
  {
    t: 1.0,
    zenith: [4, 7, 19],
    mid: [13, 22, 51],
    horizon: [31, 48, 93],
    cloudLit: [108, 132, 178],
    cloudShade: [14, 20, 42],
    mtnFar: [16, 24, 52],
    mtnMid: [10, 15, 34],
    mtnNear: [6, 9, 20],
    sunColor: [218, 232, 255],
    petal: [200, 216, 244],
    waterTint: [14, 22, 48],
    accent: [246, 185, 110],
    accentInk: [10, 13, 26],
    lantern: 1.0,
    stars: 1.0,
    birds: 0.0,
    fireflies: 1.0,
    rayStrength: 0.14,
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function rgbStr(c: RGB, alpha = 1): string {
  return alpha >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return k * k * (3 - 2 * k);
}

function sampleState(tRaw: number): SkyKeyframe {
  const t = Math.max(0, Math.min(1, tRaw));
  let a = KEYFRAMES[0];
  let b = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (t >= KEYFRAMES[i].t && t <= KEYFRAMES[i + 1].t) {
      a = KEYFRAMES[i];
      b = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, b.t - a.t);
  // Subtle ease makes each sky band linger beautifully then glide gracefully into the next
  const u = (t - a.t) / span;
  const k = u * u * (3 - 2 * u);

  return {
    t,
    zenith: lerpRgb(a.zenith, b.zenith, k),
    mid: lerpRgb(a.mid, b.mid, k),
    horizon: lerpRgb(a.horizon, b.horizon, k),
    cloudLit: lerpRgb(a.cloudLit, b.cloudLit, k),
    cloudShade: lerpRgb(a.cloudShade, b.cloudShade, k),
    mtnFar: lerpRgb(a.mtnFar, b.mtnFar, k),
    mtnMid: lerpRgb(a.mtnMid, b.mtnMid, k),
    mtnNear: lerpRgb(a.mtnNear, b.mtnNear, k),
    sunColor: lerpRgb(a.sunColor, b.sunColor, k),
    petal: lerpRgb(a.petal, b.petal, k),
    waterTint: lerpRgb(a.waterTint, b.waterTint, k),
    accent: lerpRgb(a.accent, b.accent, k),
    accentInk: lerpRgb(a.accentInk, b.accentInk, k),
    lantern: lerp(a.lantern, b.lantern, k),
    stars: lerp(a.stars, b.stars, k),
    birds: lerp(a.birds, b.birds, k),
    fireflies: lerp(a.fireflies, b.fireflies, k),
    rayStrength: lerp(a.rayStrength, b.rayStrength, k),
  };
}

/** Sync live story theme colors directly onto :root CSS variables (zero React re-renders!) */
function applyRootThemeVars(t: number, st: SkyKeyframe) {
  const root = document.documentElement.style;
  // Crisp readable transition from bright airy morning paper -> deep twilight/midnight ink
  const nightMix = smoothstep(0.49, 0.61, t);

  const ink = lerpRgb([18, 30, 56], [247, 243, 236], nightMix);
  const inkSoft = lerpRgb([48, 62, 92], [220, 216, 230], nightMix);
  const muted = lerpRgb([78, 92, 122], [190, 186, 206], nightMix);
  const panelRgb = lerpRgb([255, 252, 247], [11, 15, 32], nightMix);
  const surfaceRgb = lerpRgb([255, 255, 255], [15, 20, 42], nightMix);
  const headerRgb = lerpRgb([250, 252, 255], [9, 13, 30], nightMix);
  const chipBg = lerpRgb([236, 242, 250], [22, 28, 56], nightMix);
  const borderRgb = lerpRgb([18, 32, 62], [247, 243, 236], nightMix);
  const panelAlpha = lerp(0.84, 0.82, nightMix);
  const surfaceAlpha = lerp(0.9, 0.89, nightMix);
  const borderAlpha = lerp(0.14, 0.16, nightMix);
  const shadowAlpha = lerp(0.14, 0.52, nightMix);

  root.setProperty('--story-bg', rgbStr(st.mid));
  root.setProperty('--story-ink', rgbStr(ink));
  root.setProperty('--story-ink-soft', rgbStr(inkSoft));
  root.setProperty('--story-muted', rgbStr(muted));
  root.setProperty('--story-panel', rgbStr(panelRgb, panelAlpha));
  root.setProperty('--story-surface', rgbStr(surfaceRgb, surfaceAlpha));
  root.setProperty('--story-header', rgbStr(headerRgb, 0.82));
  root.setProperty('--story-chip', rgbStr(chipBg, 0.92));
  root.setProperty('--story-border', rgbStr(borderRgb, borderAlpha));
  root.setProperty('--story-border-strong', rgbStr(borderRgb, borderAlpha * 1.65));
  root.setProperty('--story-accent', rgbStr(st.accent));
  root.setProperty('--story-accent-soft', rgbStr(st.accent, 0.16));
  root.setProperty('--story-accent-ink', rgbStr(st.accentInk));
  root.setProperty('--story-shadow', `0 22px 54px rgba(10, 14, 34, ${shadowAlpha.toFixed(3)})`);
  root.setProperty('--story-hero-shadow', nightMix > 0.5 ? '0 3px 28px rgba(5,8,20,0.8)' : '0 2px 18px rgba(255,255,255,0.45)');
}

function drawMountainRange(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  amp: number,
  seed: number,
  fill: string,
  rimColor: string,
  rimAlpha: number,
  parallaxX: number,
) {
  const segs = 68;
  ctx.beginPath();
  ctx.moveTo(-40, baseY + amp + 140);
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const x = f * (w + 80) - 40 + parallaxX;
    const ridge =
      Math.sin(f * Math.PI * 3.1 + seed) * 0.48 +
      Math.sin(f * Math.PI * 6.8 + seed * 1.7) * 0.24 +
      Math.cos(f * Math.PI * 11.5 + seed * 0.6) * 0.11 +
      Math.exp(-Math.pow((f - (seed > 2 ? 0.72 : 0.28)) * 5.0, 2)) * 0.92;
    const y = baseY - ridge * amp;
    pts.push({ x, y });
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w + 60, baseY + amp + 140);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  if (rimAlpha > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = rimAlpha;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }
}

function drawAnimeCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  litColor: string,
  shadeColor: string,
  alpha: number,
) {
  const puffs = [
    { x: -1.4, y: 0.16, r: 0.46 },
    { x: -0.78, y: -0.06, r: 0.62 },
    { x: -0.1, y: -0.26, r: 0.8 },
    { x: 0.62, y: -0.08, r: 0.64 },
    { x: 1.28, y: 0.15, r: 0.48 },
    { x: 0.0, y: 0.22, r: 0.52 },
  ];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale * 0.62);

  // Soft underside shadow pass
  ctx.fillStyle = shadeColor;
  ctx.beginPath();
  puffs.forEach((p) => {
    ctx.moveTo(p.x * 64 + p.r * 64, p.y * 64 + 11);
    ctx.arc(p.x * 64, p.y * 64 + 11, p.r * 64, 0, Math.PI * 2);
  });
  ctx.fill();

  // Sunlit fluffy anime highlight crown
  ctx.fillStyle = litColor;
  ctx.beginPath();
  puffs.forEach((p) => {
    ctx.moveTo(p.x * 64 + p.r * 62, p.y * 64);
    ctx.arc(p.x * 64, p.y * 64, p.r * 62, 0, Math.PI * 2);
  });
  ctx.fill();

  ctx.restore();
}

function drawToriiShrine(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  lanternPower: number,
  nightTint: number,
) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  const woodColor = nightTint > 0.6 ? '#2C1822' : nightTint > 0.35 ? '#7A2A24' : '#B93C2C';
  const capColor = nightTint > 0.6 ? '#171122' : '#2C2230';

  // Pillars
  ctx.fillStyle = woodColor;
  ctx.fillRect(-30, -78, 8, 82);
  ctx.fillRect(22, -78, 8, 82);

  // Crossbeam (nuki)
  ctx.fillRect(-44, -62, 88, 7);

  // Center strut
  ctx.fillRect(-5, -80, 10, 20);

  // Upper curved beam (kasagi)
  ctx.fillStyle = capColor;
  ctx.beginPath();
  ctx.moveTo(-58, -86);
  ctx.quadraticCurveTo(0, -74, 58, -86);
  ctx.lineTo(54, -77);
  ctx.quadraticCurveTo(0, -68, -54, -77);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = woodColor;
  ctx.fillRect(-49, -77, 98, 5);

  // Hanging paper lanterns that glow warmly as twilight arrives!
  const lanterns = [
    { lx: -24, ly: -52 },
    { lx: 24, ly: -52 },
  ];
  lanterns.forEach(({ lx, ly }) => {
    ctx.strokeStyle = capColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(lx, -56);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    if (lanternPower > 0.05) {
      const glow = ctx.createRadialGradient(lx, ly + 4, 1, lx, ly + 4, 24 + lanternPower * 16);
      glow.addColorStop(0, `rgba(255, 224, 138, ${(lanternPower * 0.85).toFixed(3)})`);
      glow.addColorStop(0.4, `rgba(255, 146, 72, ${(lanternPower * 0.36).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly + 4, 24 + lanternPower * 16, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = lanternPower > 0.2 ? '#FFE39E' : '#F4E5CE';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 4, 3.8, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function AnimeStoryStage({
  onProgressTick,
}: {
  onProgressTick?: (ratio: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressCbRef = useRef(onProgressTick);
  progressCbRef.current = onProgressTick;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Seed ambient scenery elements
    const stars = Array.from({ length: 130 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.65 + Math.random() * 1.75,
      phase: Math.random() * Math.PI * 2,
      speed: 0.001 + Math.random() * 0.0026,
    }));

    const clouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * 1.35 - 0.15,
      y: 0.18 + (i % 4) * 0.11 + Math.random() * 0.04,
      scale: 0.72 + (i % 3) * 0.42,
      speed: 0.0045 + (i % 3) * 0.0026,
      alpha: 0.56 + (i % 2) * 0.22,
    }));

    const petals = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 3.5 + Math.random() * 4.2,
      speedY: 0.025 + Math.random() * 0.035,
      speedX: -0.015 - Math.random() * 0.02,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
    }));

    const fireflies = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: 0.55 + Math.random() * 0.42,
      r: 1.5 + Math.random() * 2.2,
      speedY: 0.008 + Math.random() * 0.016,
      phase: Math.random() * Math.PI * 2,
    }));

    const birds = Array.from({ length: 6 }, (_, i) => ({
      x: 0.08 + i * 0.16,
      y: 0.2 + (i % 3) * 0.09,
      speed: 0.014 + (i % 2) * 0.006,
      flap: i * 1.3,
      scale: 0.7 + (i % 3) * 0.22,
    }));

    let targetScroll = 0;
    let smoothScroll = 0;
    let mouseTargetX = 0;
    let mouseTargetY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let lastReportMs = 0;

    const syncScrollTarget = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      soundEngine.setScrollRatio(targetScroll);
    };
    const onPointerMove = (e: PointerEvent) => {
      mouseTargetX = e.clientX / Math.max(1, width) - 0.5;
      mouseTargetY = e.clientY / Math.max(1, height) - 0.5;
    };

    syncScrollTarget();
    smoothScroll = targetScroll;
    applyRootThemeVars(smoothScroll, sampleState(smoothScroll));

    window.addEventListener('scroll', syncScrollTarget, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Bake subtle crater texture for the rising anime moon
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 160;
    moonCanvas.height = 160;
    const mctx = moonCanvas.getContext('2d');
    if (mctx) {
      const g = mctx.createRadialGradient(64, 60, 8, 80, 80, 70);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.65, '#E4EEFC');
      g.addColorStop(1, '#9EB4D8');
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(80, 80, 68, 0, Math.PI * 2);
      mctx.fill();
      mctx.save();
      mctx.beginPath();
      mctx.arc(80, 80, 68, 0, Math.PI * 2);
      mctx.clip();
      const maria = [
        [62, 62, 22, 0.14],
        [98, 72, 18, 0.12],
        [76, 102, 24, 0.12],
        [106, 102, 15, 0.1],
      ];
      maria.forEach(([mx, my, mr, a]) => {
        const mg = mctx.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, `rgba(42, 58, 92, ${a})`);
        mg.addColorStop(1, 'rgba(42, 58, 92, 0)');
        mctx.fillStyle = mg;
        mctx.beginPath();
        mctx.arc(mx, my, mr, 0, Math.PI * 2);
        mctx.fill();
      });
      mctx.restore();
    }

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += prefersReduced ? dt * 0.2 : dt;

      // Ultra-smooth exponential damping for scroll story & cursor parallax!
      const scrollEase = 1 - Math.exp(-dt * 4.5);
      smoothScroll += (targetScroll - smoothScroll) * scrollEase;
      const mouseEase = 1 - Math.exp(-dt * 4.0);
      mouseX += (mouseTargetX - mouseX) * mouseEase;
      mouseY += (mouseTargetY - mouseY) * mouseEase;

      const st = sampleState(smoothScroll);
      applyRootThemeVars(smoothScroll, st);

      if (now - lastReportMs > 90) {
        lastReportMs = now;
        progressCbRef.current?.(smoothScroll);
      }

      // 1. Atmospheric 3-stop Anime Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, rgbStr(st.zenith));
      sky.addColorStop(0.52, rgbStr(st.mid));
      sky.addColorStop(1, rgbStr(st.horizon));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 2. Twinkling Starfield (blossoms smoothly from Twilight through Midnight!)
      if (st.stars > 0.02) {
        ctx.save();
        stars.forEach((s) => {
          const sx = ((s.x * width - mouseX * 18) + width) % width;
          const sy = s.y * height - mouseY * 10;
          const tw = 0.45 + 0.55 * Math.sin(now * s.speed + s.phase);
          ctx.globalAlpha = st.stars * tw * 0.92;
          ctx.fillStyle = '#FFFDF8';
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Iconic Makoto Shinkai shooting comet gliding diagonally in dusk/night
        const cometCycle = (elapsed * 0.14) % 1;
        if (cometCycle < 0.34 && st.stars > 0.32) {
          const u = cometCycle / 0.34;
          const cx = width * (1.08 - u * 0.72);
          const cy = height * (0.04 + u * 0.34);
          const len = 140;
          const cg = ctx.createLinearGradient(cx, cy, cx + len, cy - len * 0.45);
          const fade = Math.sin(u * Math.PI) * st.stars;
          cg.addColorStop(0, `rgba(255,255,255,${fade.toFixed(3)})`);
          cg.addColorStop(0.35, `rgba(186,218,255,${(fade * 0.65).toFixed(3)})`);
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = cg;
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + len, cy - len * 0.45);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Parabolic Sun Journey (rises left-low Morning -> high Midday -> sets right-low Twilight!)
      const sunProgress = Math.min(1, smoothScroll / 0.74);
      const sunVisible = smoothScroll < 0.78 ? 1 - smoothstep(0.64, 0.78, smoothScroll) : 0;
      const sunX = width * lerp(0.16, 0.84, sunProgress) - mouseX * 22;
      const sunY = height * (0.72 - Math.sin(sunProgress * Math.PI) * 0.52) - mouseY * 14;

      if (sunVisible > 0.01) {
        ctx.save();
        ctx.globalAlpha = sunVisible;
        const sunR = Math.min(width, height) * 0.085;
        const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.25, sunX, sunY, sunR * 4.2);
        halo.addColorStop(0, rgbStr(st.sunColor, 0.92));
        halo.addColorStop(0.28, rgbStr(st.horizon, 0.45));
        halo.addColorStop(1, rgbStr(st.horizon, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 4.2, 0, Math.PI * 2);
        ctx.fill();

        // Diagonal anime sun god-rays
        ctx.save();
        for (let r = -2; r <= 2; r++) {
          const a = Math.PI * 0.5 + r * 0.22;
          const rg = ctx.createLinearGradient(sunX, sunY, sunX + Math.cos(a) * height * 0.85, sunY + Math.sin(a) * height * 0.85);
          rg.addColorStop(0, rgbStr(st.sunColor, st.rayStrength * 0.85));
          rg.addColorStop(1, rgbStr(st.sunColor, 0));
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(sunX - 18, sunY);
          ctx.lineTo(sunX + Math.cos(a - 0.06) * height * 0.9, sunY + Math.sin(a - 0.06) * height * 0.9);
          ctx.lineTo(sunX + Math.cos(a + 0.06) * height * 0.9, sunY + Math.sin(a + 0.06) * height * 0.9);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        ctx.fillStyle = '#FFFDF7';
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Rising Detailed Cratered Anime Moon (emerges cleanly from Twilight -> Midnight!)
      const moonVisible = smoothstep(0.62, 0.78, smoothScroll);
      if (moonVisible > 0.01) {
        const mProg = Math.max(0, Math.min(1, (smoothScroll - 0.62) / 0.38));
        const moonX = width * lerp(0.82, 0.71, mProg) - mouseX * 26;
        const moonY = height * lerp(0.56, 0.22, smoothstep(0, 1, mProg)) - mouseY * 14;
        const moonR = Math.min(width, height) * 0.09;

        ctx.save();
        ctx.globalAlpha = moonVisible;
        const mHalo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 3.8);
        mHalo.addColorStop(0, 'rgba(220, 236, 255, 0.56)');
        mHalo.addColorStop(0.35, 'rgba(126, 200, 227, 0.22)');
        mHalo.addColorStop(1, 'rgba(126, 200, 227, 0)');
        ctx.fillStyle = mHalo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR * 3.8, 0, Math.PI * 2);
        ctx.fill();

        const drawS = moonR * 2.35;
        ctx.drawImage(moonCanvas, moonX - drawS * 0.5, moonY - drawS * 0.5, drawS, drawS);
        ctx.restore();
      }

      // 5. Painterly Drifting Anime Cumulus Clouds
      clouds.forEach((c) => {
        const cx = ((c.x + elapsed * c.speed) % 1.45 - 0.22) * width - mouseX * 28;
        const cy = c.y * height - mouseY * 10;
        drawAnimeCloud(
          ctx,
          cx,
          cy,
          c.scale * (width > 900 ? 1.0 : 0.72),
          rgbStr(st.cloudLit),
          rgbStr(st.cloudShade),
          c.alpha,
        );
      });

      // 6. Gliding Distant Birds in Morning & Golden Hour
      if (st.birds > 0.04) {
        ctx.save();
        ctx.strokeStyle = smoothScroll > 0.4 ? 'rgba(54,32,42,0.58)' : 'rgba(24,48,84,0.48)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.globalAlpha = st.birds;
        birds.forEach((b) => {
          const bx = ((b.x + elapsed * b.speed) % 1.2 - 0.1) * width;
          const by = b.y * height + Math.sin(elapsed * 1.4 + b.flap) * 8;
          const wing = Math.sin(elapsed * 5.2 + b.flap) * 5.5 * b.scale;
          const span = 10 * b.scale;
          ctx.beginPath();
          ctx.moveTo(bx - span, by + wing);
          ctx.quadraticCurveTo(bx - span * 0.4, by - 4 * b.scale, bx, by);
          ctx.quadraticCurveTo(bx + span * 0.4, by - 4 * b.scale, bx + span, by + wing);
          ctx.stroke();
        });
        ctx.restore();
      }

      // 7. Three Parallax Layered Anime Mountain Ridges + Atmospheric Rim Lighting
      const baseHorizon = height * 0.8;
      drawMountainRange(
        ctx,
        width,
        baseHorizon - 36,
        Math.min(180, height * 0.22),
        0.5,
        rgbStr(st.mtnFar),
        rgbStr(st.horizon),
        0.38,
        -mouseX * 14,
      );
      drawMountainRange(
        ctx,
        width,
        baseHorizon + 6,
        Math.min(130, height * 0.16),
        2.6,
        rgbStr(st.mtnMid),
        rgbStr(st.sunColor),
        0.28,
        -mouseX * 26,
      );

      // Iconic vermilion Torii Gate perched on mid hillside with glowing dusk/night lanterns!
      const toriiX = width * 0.18 - mouseX * 30;
      const toriiY = baseHorizon + 12;
      drawToriiShrine(ctx, toriiX, toriiY, Math.max(0.7, Math.min(1.15, width / 1250)), st.lantern, smoothScroll);

      drawMountainRange(
        ctx,
        width,
        baseHorizon + 46,
        Math.min(92, height * 0.11),
        4.4,
        rgbStr(st.mtnNear),
        rgbStr(st.horizon),
        0.16,
        -mouseX * 38,
      );

      // 8. Shimmering Reflective Lakeside Band along lower viewport edge
      const lakeY = height * 0.87;
      const lakeGrad = ctx.createLinearGradient(0, lakeY, 0, height);
      lakeGrad.addColorStop(0, rgbStr(st.waterTint, 0.82));
      lakeGrad.addColorStop(1, rgbStr(st.mtnNear, 0.96));
      ctx.fillStyle = lakeGrad;
      ctx.fillRect(0, lakeY, width, height - lakeY);

      // Subtle shimmering water reflection stripes under sun or moon
      const reflectX = moonVisible > 0.2 ? width * lerp(0.82, 0.71, (smoothScroll - 0.62) / 0.38) : sunX;
      ctx.save();
      ctx.fillStyle = moonVisible > 0.2 ? 'rgba(220,236,255,0.28)' : rgbStr(st.sunColor, 0.34);
      for (let i = 0; i < 8; i++) {
        const ry = lakeY + 8 + i * ((height - lakeY) / 8.5);
        const rw = (36 + i * 24) * (0.85 + 0.15 * Math.sin(elapsed * 2.2 + i * 1.4));
        const rx = reflectX + Math.sin(elapsed * 1.5 + i * 2.0) * 14;
        ctx.fillRect(rx - rw * 0.5, ry, rw, 2.2);
      }
      ctx.restore();

      // 9. Fluttering Sakura Petals catching daylight & moonlit glow
      ctx.save();
      ctx.fillStyle = rgbStr(st.petal, 0.82);
      petals.forEach((p) => {
        const px = (((p.x + elapsed * p.speedX) % 1) + 1) % 1;
        const py = (((p.y + elapsed * p.speedY) % 1) + 1) % 1;
        const x = px * width + Math.sin(elapsed * 1.3 + p.sway) * 18;
        const y = py * height;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.rot + elapsed * 1.2);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();

      // 10. Rising Warm Fireflies from Twilight through Midnight
      if (st.fireflies > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        fireflies.forEach((f) => {
          const fy = ((f.y - elapsed * f.speedY) % 0.52 + 0.52) % 0.52 + 0.45;
          const fx = f.x * width + Math.sin(elapsed * 0.9 + f.phase) * 20;
          const glow = 0.25 + 0.75 * Math.abs(Math.sin(elapsed * 2.4 + f.phase));
          ctx.globalAlpha = st.fireflies * glow * 0.85;
          const fg = ctx.createRadialGradient(fx, fy * height, 0.5, fx, fy * height, f.r * 5.2);
          fg.addColorStop(0, '#FFF6C2');
          fg.addColorStop(0.35, 'rgba(246, 185, 110, 0.55)');
          fg.addColorStop(1, 'rgba(246, 185, 110, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy * height, f.r * 5.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncScrollTarget);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
}

import { useEffect, useRef } from 'react';

export interface WrappedPalette {
  bg: string;
  glowA: string;
  glowB: string;
  accent: string;
  accentSoft: string;
  accentInk: string;
}

interface WrappedBackdropProps {
  palette: WrappedPalette;
  slideIndex: number;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/** Smooth ambient canvas background that cross-fades gradient glows & stars between Wrapped chapters */
export function WrappedBackdrop({ palette, slideIndex }: WrappedBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef<{ a: [number, number, number]; b: [number, number, number]; idx: number }>({
    a: hexToRgb(palette.glowA),
    b: hexToRgb(palette.glowB),
    idx: slideIndex,
  });

  useEffect(() => {
    targetRef.current = {
      a: hexToRgb(palette.glowA),
      b: hexToRgb(palette.glowB),
      idx: slideIndex,
    };
  }, [palette.glowA, palette.glowB, slideIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    let curA: [number, number, number] = [...targetRef.current.a];
    let curB: [number, number, number] = [...targetRef.current.b];

    const particles: Particle[] = Array.from({ length: 54 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41 + 17) % 100) / 100,
      r: 0.7 + ((i * 19) % 10) * 0.14,
      vx: (((i % 7) - 3) * 0.00004),
      vy: -0.00003 - ((i % 5) * 0.000015),
      alpha: 0.16 + ((i * 13) % 10) * 0.032,
      phase: i * 0.7,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      const target = targetRef.current;
      const ease = reducedMotion ? 1 : 0.045;
      for (let i = 0; i < 3; i++) {
        curA[i] += (target.a[i] - curA[i]) * ease;
        curB[i] += (target.b[i] - curB[i]) * ease;
      }

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.025)';
      ctx.lineWidth = 1;
      const step = 72;
      ctx.beginPath();
      for (let x = step; x < width; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = step; y < height; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // Atmospheric shifting radial glow A (drifts gently with slideIndex)
      const drift = reducedMotion ? 0 : t * 0.00022;
      const ax = width * (0.22 + 0.12 * Math.sin(drift + target.idx * 0.9));
      const ay = height * (0.28 + 0.1 * Math.cos(drift * 0.8 + target.idx * 0.7));
      const radA = Math.max(width, height) * 0.52;
      const gA = ctx.createRadialGradient(ax, ay, 0, ax, ay, radA);
      gA.addColorStop(0, `rgba(${curA[0] | 0}, ${curA[1] | 0}, ${curA[2] | 0}, 0.24)`);
      gA.addColorStop(0.45, `rgba(${curA[0] | 0}, ${curA[1] | 0}, ${curA[2] | 0}, 0.07)`);
      gA.addColorStop(1, 'rgba(7, 9, 16, 0)');
      ctx.fillStyle = gA;
      ctx.fillRect(0, 0, width, height);

      // Atmospheric shifting radial glow B
      const bx = width * (0.78 + 0.1 * Math.cos(drift * 0.75 + target.idx * 1.1));
      const by = height * (0.74 + 0.1 * Math.sin(drift * 0.9 + target.idx * 0.6));
      const radB = Math.max(width, height) * 0.48;
      const gB = ctx.createRadialGradient(bx, by, 0, bx, by, radB);
      gB.addColorStop(0, `rgba(${curB[0] | 0}, ${curB[1] | 0}, ${curB[2] | 0}, 0.2)`);
      gB.addColorStop(0.45, `rgba(${curB[0] | 0}, ${curB[1] | 0}, ${curB[2] | 0}, 0.06)`);
      gB.addColorStop(1, 'rgba(7, 9, 16, 0)');
      ctx.fillStyle = gB;
      ctx.fillRect(0, 0, width, height);

      // Delicate drifting star specks
      for (const p of particles) {
        if (!reducedMotion) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
        const twinkle = reducedMotion ? 1 : 0.6 + 0.4 * Math.sin(t * 0.0014 + p.phase);
        ctx.fillStyle = `rgba(245, 247, 250, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [palette.bg]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}

import { useEffect, useRef } from 'react';

interface InkPoint {
  x: number;
  y: number;
  age: number;
  width: number;
}

interface GoldSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

/**
 * Full-viewport royal fountain-pen ink trail & gold nib pointer effect.
 * Glides smoothly across the emerald desk and cream passport pages leaving a
 * tapered archival ink ribbon and subtle gold-leaf flecks on click.
 */
export function RoyalPenInkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nibRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    document.body.classList.add('has-custom-cursor');

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = 0;
    let mouseX = -100;
    let mouseY = -100;
    let lastX = -100;
    let lastY = -100;
    let penX = -100;
    let penY = -100;
    let angle = -24;
    let visible = false;
    let overPaper = false;
    let overInteractive = false;

    const trail: InkPoint[] = [];
    const sparks: GoldSpark[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnSparks = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 0.8 + Math.random() * 2.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 0.5,
          life: 1,
          size: 1.4 + Math.random() * 2.2,
        });
      }
    };

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const el = e.target instanceof Element ? e.target : null;
      overPaper = !!el?.closest('.passport-paper');
      overInteractive = !!el?.closest('a, button, [role="button"], input, textarea');

      if (!visible) {
        visible = true;
        penX = mouseX;
        penY = mouseY;
        lastX = mouseX;
        lastY = mouseY;
      }

      const dist = Math.hypot(mouseX - lastX, mouseY - lastY);
      if (dist > 3) {
        const width = Math.max(1.2, Math.min(4.2, 4.6 - dist * 0.08));
        trail.push({ x: mouseX, y: mouseY, age: 0, width });
        if (trail.length > 42) trail.shift();
        const rawTilt = Math.max(-42, Math.min(8, -22 + (mouseX - lastX) * 0.45));
        angle += (rawTilt - angle) * 0.2;
        lastX = mouseX;
        lastY = mouseY;
      }
    };

    const onDown = (e: PointerEvent) => {
      spawnSparks(e.clientX, e.clientY, 12);
    };

    const onLeave = () => {
      visible = false;
      if (nibRef.current) nibRef.current.style.opacity = '0';
    };

    const loop = () => {
      ctx.clearRect(0, 0, w, h);

      // Tapered calligraphic ink ribbon
      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const fade = Math.max(0, 1 - p1.age / 28);
          if (fade <= 0.01) continue;

          ctx.strokeStyle = overPaper
            ? `rgba(28, 36, 62, ${(fade * 0.34).toFixed(3)})`
            : `rgba(223, 190, 118, ${(fade * 0.42).toFixed(3)})`;
          ctx.lineWidth = p1.width * fade;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += 1;
        if (trail[i].age > 28) trail.splice(i, 1);
      }

      // Delicate gold-leaf click sparkles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.life -= 0.035;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = overPaper
          ? `rgba(182, 61, 46, ${(s.life * 0.65).toFixed(3)})`
          : `rgba(240, 217, 155, ${(s.life * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth spring-tracked royal fountain pen nib
      if (visible && nibRef.current) {
        penX += (mouseX - penX) * 0.36;
        penY += (mouseY - penY) * 0.36;
        const scale = overInteractive ? 1.15 : 1;
        nibRef.current.style.opacity = '1';
        nibRef.current.style.transform = `translate3d(${penX.toFixed(1)}px, ${penY.toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg) scale(${scale})`;
      }

      rafId = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="hidden md:block fixed inset-0 z-[88] h-full w-full pointer-events-none"
      />
      <div
        ref={nibRef}
        aria-hidden="true"
        className="hidden md:block fixed top-0 left-0 z-[92] pointer-events-none opacity-0 will-change-transform"
        style={{ transformOrigin: '0px 0px' }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          className="-mt-[1px] -ml-[1px]"
          style={{ filter: 'drop-shadow(1px 3px 4px rgba(0,0,0,0.34))' }}
        >
          <defs>
            <linearGradient id="cursorNibGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F7E4AA" />
              <stop offset="50%" stopColor="#D9B462" />
              <stop offset="100%" stopColor="#9C7125" />
            </linearGradient>
          </defs>
          {/* Nib tip anchored cleanly at (1,1) */}
          <path d="M 1 1 L 12 4 L 22 14 L 14 22 L 4 12 Z" fill="url(#cursorNibGold)" stroke="#5E4212" strokeWidth="0.8" />
          <line x1="1" y1="1" x2="11" y2="11" stroke="#2D200B" strokeWidth="0.8" />
          <circle cx="11.2" cy="11.2" r="1.5" fill="#2D200B" />
          <path d="M 14 22 L 22 14 L 34 26 L 26 34 Z" fill="#1E1A18" stroke="#D9B462" strokeWidth="0.7" />
        </svg>
      </div>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const TRAIL_COUNT = 6;

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || reducedMotion) return;

    setActive(true);
    document.body.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let vx = 0;
    let vy = 0;
    let scale = 1;
    let targetScale = 1;
    let hoveredText = '';
    let lastInteractive: Element | null = null;
    let rafId = 0;
    let visible = false;

    const trailPos = Array.from({ length: TRAIL_COUNT }, () => ({ x: -100, y: -100 }));

    const updateInteractive = (target: EventTarget | null) => {
      const el =
        target instanceof Element ? target.closest('a, button, [data-cursor], [role="button"]') : null;
      if (el !== lastInteractive) {
        lastInteractive = el;
        if (el) {
          hoveredText = el.getAttribute('data-cursor') || '';
          targetScale = hoveredText ? 2.25 : 1.55;
          soundEngine.playHover();
        } else {
          hoveredText = '';
          targetScale = 1;
        }
        if (labelRef.current) {
          labelRef.current.textContent = hoveredText;
          labelRef.current.style.opacity = hoveredText ? '1' : '0';
        }
        if (ringRef.current) {
          ringRef.current.style.borderColor = el
            ? 'var(--story-accent)'
            : 'var(--story-border-strong)';
          ringRef.current.style.backgroundColor = hoveredText
            ? 'var(--story-accent-soft)'
            : 'transparent';
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        for (let i = 0; i < TRAIL_COUNT; i++) {
          trailPos[i].x = mouseX;
          trailPos[i].y = mouseY;
        }
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        dotRef.current.style.opacity = '1';
      }
      updateInteractive(e.target);
    };

    const onDown = (e: PointerEvent) => {
      targetScale = hoveredText ? 1.85 : 0.72;
      if (rippleRef.current) {
        rippleRef.current.style.transition = 'none';
        rippleRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(0.28)`;
        rippleRef.current.style.opacity = '0.9';
        void rippleRef.current.offsetWidth;
        rippleRef.current.style.transition =
          'transform 560ms cubic-bezier(0.16, 1, 0.3, 1), opacity 560ms ease-out';
        rippleRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(3.2)`;
        rippleRef.current.style.opacity = '0';
      }
    };

    const onUp = () => {
      targetScale = lastInteractive ? (hoveredText ? 2.25 : 1.55) : 1;
    };

    const onLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const el = trailRefs.current[i];
        if (el) el.style.opacity = '0';
      }
      visible = false;
    };

    const loop = () => {
      if (visible) {
        // Second-order spring physics on the primary outer ring
        const dx = mouseX - ringX;
        const dy = mouseY - ringY;
        vx = (vx + dx * 0.2) * 0.68;
        vy = (vy + dy * 0.2) * 0.68;
        ringX += vx;
        ringY += vy;

        const speed = Math.hypot(vx, vy);
        const stretch = hoveredText ? 0 : Math.min(0.32, speed * 0.012);
        const angle = Math.atan2(vy, vx) * (180 / Math.PI);
        scale += (targetScale - scale) * 0.2;

        if (ringRef.current) {
          ringRef.current.style.opacity = '1';
          if (stretch > 0.015) {
            ringRef.current.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${(scale + stretch).toFixed(3)}, ${(scale - stretch * 0.55).toFixed(3)})`;
          } else {
            ringRef.current.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          }
        }

        // Staggered trailing comet beads following each previous bead
        for (let i = 0; i < TRAIL_COUNT; i++) {
          const leaderX = i === 0 ? ringX : trailPos[i - 1].x;
          const leaderY = i === 0 ? ringY : trailPos[i - 1].y;
          const ease = 0.34 - i * 0.032;
          trailPos[i].x += (leaderX - trailPos[i].x) * ease;
          trailPos[i].y += (leaderY - trailPos[i].y) * ease;

          const bead = trailRefs.current[i];
          if (bead) {
            const distFromHead = Math.hypot(mouseX - trailPos[i].x, mouseY - trailPos[i].y);
            const alpha = Math.min(0.55, (distFromHead / 80) * 0.45) * (1 - i / TRAIL_COUNT);
            const beadScale = Math.max(0.28, 1 - i * 0.13);
            bead.style.opacity = alpha.toFixed(3);
            bead.style.transform = `translate3d(${trailPos[i].x.toFixed(1)}px, ${trailPos[i].y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${beadScale.toFixed(2)})`;
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!active) return null;

  return (
    <>
      <div
        ref={rippleRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[90] h-10 w-10 rounded-full border pointer-events-none opacity-0"
        style={{ borderColor: 'var(--story-accent)' }}
      />
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          aria-hidden="true"
          className="fixed top-0 left-0 z-[89] h-2 w-2 rounded-full pointer-events-none opacity-0"
          style={{ backgroundColor: 'var(--story-accent)' }}
        />
      ))}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[91] flex h-9 w-9 items-center justify-center rounded-full border pointer-events-none opacity-0 transition-[border-color,background-color] duration-150"
        style={{ borderColor: 'var(--story-border-strong)' }}
      >
        <span
          ref={labelRef}
          className="text-[6.5px] font-medium tracking-[0.06em] opacity-0 transition-opacity duration-150 select-none"
          style={{ color: 'var(--story-ink)' }}
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[92] h-1.5 w-1.5 rounded-full pointer-events-none opacity-0"
        style={{ backgroundColor: 'var(--story-accent)' }}
      />
    </>
  );
}

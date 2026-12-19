import { useEffect, useRef } from 'react';

interface RoyalPenRuleProps {
  delayMs?: number;
  color?: string;
  className?: string;
}

/**
 * Animated page-wide royal calligraphy flourish line drawn by a gliding gold nib
 * whenever a passport page turns into view.
 */
export function RoyalPenRule({ delayMs = 200, color = '#9F6D1F', className = '' }: RoyalPenRuleProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const nibRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const nib = nibRef.current;
    if (!path || !nib) return;

    const len = path.getTotalLength();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = '0';
      nib.style.opacity = '0';
      return;
    }

    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    nib.style.opacity = '0';

    let rafId = 0;
    const timer = window.setTimeout(() => {
      const dur = 980;
      const t0 = performance.now();
      const tick = (now: number) => {
        const raw = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - raw, 3);
        const dist = len * eased;
        path.style.strokeDashoffset = `${Math.max(0, len - dist)}`;
        const pt = path.getPointAtLength(dist);
        nib.style.opacity = raw < 0.96 ? '1' : '0';
        nib.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(-16)`);
        if (raw < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
    };
  }, [delayMs]);

  return (
    <div className={`relative h-5 w-full overflow-visible ${className}`} aria-hidden="true">
      <svg viewBox="0 0 360 18" preserveAspectRatio="none" className="h-full w-full overflow-visible">
        <path
          ref={pathRef}
          d="M 2 10 Q 90 5, 180 10 T 348 8 C 355 7.5, 358 12, 351 13"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <g ref={nibRef} opacity="0">
          <path d="M 0 0 L 7 -10 L 11 -6 Z" fill="#DFBE76" stroke="#6E4E16" strokeWidth="0.6" />
          <path d="M 7 -10 L 11 -6 L 20 -15 L 16 -19 Z" fill="#1C1917" />
        </g>
      </svg>
    </div>
  );
}

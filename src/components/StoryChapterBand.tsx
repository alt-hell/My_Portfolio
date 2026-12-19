import { useEffect, useRef, useState } from 'react';

interface StoryChapterBandProps {
  numeral: string;
  time: string;
  chapter: string;
  line: string;
  align?: 'left' | 'center';
}

/**
 * Clean, animated section-by-section story divider that sweeps a hairline horizon
 * across the viewport and reveals the chapter's time of day and one-line beat.
 */
export function StoryChapterBand({
  numeral,
  time,
  chapter,
  line,
  align = 'left',
}: StoryChapterBandProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25, rootMargin: '0px 0px -30px 0px' },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const centered = align === 'center';

  return (
    <div
      ref={ref}
      className={`reading-panel rounded-2xl px-6 sm:px-8 py-5 sm:py-6 mb-8 overflow-hidden ${
        centered ? 'text-center' : 'text-left'
      }`}
    >
      <div
        className={`flex flex-wrap items-baseline gap-2.5 text-xs font-mono tabular-nums transition-[opacity,transform] duration-700 ${
          centered ? 'justify-center' : 'justify-start'
        } ${active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
        style={{
          color: 'var(--story-muted)',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <span style={{ color: 'var(--story-accent)' }}>Chapter {numeral}</span>
        <span aria-hidden="true">·</span>
        <span>{time}</span>
        <span aria-hidden="true">·</span>
        <span style={{ color: 'var(--story-ink)' }}>{chapter}</span>
      </div>

      {/* Animated horizon line drawing left-to-right */}
      <div
        aria-hidden="true"
        className="my-3 h-px w-full origin-left transition-transform duration-1000"
        style={{
          background:
            'linear-gradient(90deg, var(--story-accent) 0%, var(--story-border-strong) 55%, transparent 100%)',
          transform: active ? 'scaleX(1)' : 'scaleX(0)',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          transitionDelay: '100ms',
        }}
      />

      <p
        className={`font-serif italic text-xl sm:text-2xl leading-snug transition-[opacity,transform] duration-700 ${
          active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{
          color: 'var(--story-ink)',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          transitionDelay: '180ms',
        }}
      >
        {line}
      </p>
    </div>
  );
}

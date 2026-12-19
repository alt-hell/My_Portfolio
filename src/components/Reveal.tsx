import { type ReactNode, useEffect, useRef, useState } from 'react';

export type RevealVariant = 'up' | 'left' | 'right' | 'scale';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
}

const HIDDEN_TRANSFORM: Record<RevealVariant, string> = {
  up: 'translate-y-7',
  left: '-translate-x-7',
  right: 'translate-x-7',
  scale: 'scale-[0.96] translate-y-4',
};

const VISIBLE_TRANSFORM: Record<RevealVariant, string> = {
  up: 'translate-y-0',
  left: 'translate-x-0',
  right: 'translate-x-0',
  scale: 'scale-100 translate-y-0',
};

export function Reveal({ children, className = '', delay = 0, variant = 'up' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -48px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`transition-[opacity,transform] duration-700 will-change-transform ${
        shown ? `opacity-100 ${VISIBLE_TRANSFORM[variant]}` : `opacity-0 ${HIDDEN_TRANSFORM[variant]}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

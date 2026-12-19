import { type ReactNode, useRef } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  cursorLabel?: string;
  role?: string;
  tabIndex?: number;
  maxTilt?: number;
}

/**
 * Interactive cursor-reactive 3D tilt card with a soft GPU-composited radial
 * spotlight glow tracking pointer position in real time.
 */
export function SpotlightCard({
  children,
  className = '',
  onClick,
  onKeyDown,
  cursorLabel = 'View',
  role,
  tabIndex,
  maxTilt = 7,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;

    card.style.transform = `perspective(1000px) rotateY(${(px * maxTilt).toFixed(2)}deg) rotateX(${(-py * maxTilt).toFixed(2)}deg) translate3d(0, -4px, 0)`;

    if (glowRef.current) {
      glowRef.current.style.opacity = '1';
      glowRef.current.style.transform = `translate3d(${(x - 190).toFixed(1)}px, ${(y - 190).toFixed(1)}px, 0)`;
    }
  };

  const handleLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translate3d(0, 0, 0)';
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={role}
      tabIndex={tabIndex}
      data-cursor={cursorLabel}
      className={`relative overflow-hidden transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 h-[380px] w-[380px] rounded-full opacity-0 transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 122, 89, 0.24) 0%, rgba(255, 122, 89, 0.07) 38%, transparent 70%)',
        }}
      />
      <div className="relative z-20 flex h-full flex-col">{children}</div>
    </div>
  );
}

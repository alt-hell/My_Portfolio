import type { CSSProperties } from 'react';

interface PageStickerProps {
  label: string;
  sub?: string;
  bg: string;
  fg?: string;
  shape?: 'pill' | 'circle' | 'ticket';
  rot?: number;
  delayMs?: number;
  className?: string;
}

/**
 * Die-cut vinyl & archival travel sticker pasted cleanly directly inside the cream
 * passport pages with a crisp white edge, soft paper shadow, and playful peel settle.
 */
export function PageSticker({
  label,
  sub,
  bg,
  fg = '#FAF5E8',
  shape = 'pill',
  rot = -8,
  delayMs = 260,
  className = '',
}: PageStickerProps) {
  const shapeCls =
    shape === 'circle'
      ? 'h-16 w-16 rounded-full flex flex-col items-center justify-center text-center'
      : shape === 'ticket'
        ? 'px-3 py-1.5 rounded-md'
        : 'px-3.5 py-1.5 rounded-full';

  return (
    <div
      style={
        {
          backgroundColor: bg,
          color: fg,
          borderColor: '#FFFDF8',
          '--sticker-rot': `${rot}deg`,
          animationDelay: `${delayMs}ms`,
        } as CSSProperties
      }
      className={`sticker-pop inline-flex flex-col items-center justify-center border-[3px] font-mono select-none shadow-[0_5px_12px_rgba(24,20,12,0.22)] pointer-events-none ${shapeCls} ${className}`}
    >
      <span className="text-[9.5px] font-semibold tracking-[0.09em] leading-none whitespace-nowrap">
        {label}
      </span>
      {sub && (
        <span className="text-[7px] tracking-[0.1em] opacity-85 leading-none mt-1 whitespace-nowrap">
          {sub}
        </span>
      )}
    </div>
  );
}

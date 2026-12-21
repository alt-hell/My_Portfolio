import { type CSSProperties, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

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
 * Interactive die-cut vinyl & archival travel sticker inside the cream passport
 * pages. Hover lifts it slightly; clicking pops it with a tactile bounce & tick.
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
  const [bounced, setBounced] = useState(0);
  const [angle, setAngle] = useState(rot);

  const shapeCls =
    shape === 'circle'
      ? 'h-16 w-16 rounded-full flex flex-col items-center justify-center text-center'
      : shape === 'ticket'
        ? 'px-3 py-1.5 rounded-md'
        : 'px-3.5 py-1.5 rounded-full';

  const handleTap = () => {
    soundEngine.playStickerTick(true);
    setAngle((a) => (a === rot ? rot + (rot >= 0 ? -7 : 7) : rot));
    setBounced((b) => b + 1);
  };

  return (
    <button
      key={bounced}
      type="button"
      onClick={handleTap}
      data-cursor="Pop"
      title="Tap sticker"
      aria-label={`${label} sticker`}
      style={
        {
          backgroundColor: bg,
          color: fg,
          borderColor: '#FFFDF8',
          '--sticker-rot': `${angle}deg`,
          animationDelay: bounced === 0 ? `${delayMs}ms` : '0ms',
        } as CSSProperties
      }
      className={`${
        bounced === 0 ? 'sticker-pop' : 'sticker-bounce'
      } inline-flex flex-col items-center justify-center border-[3px] font-mono select-none shadow-[0_5px_12px_rgba(24,20,12,0.22)] hover:shadow-[0_10px_20px_rgba(24,20,12,0.32)] transition-shadow ${shapeCls} ${className}`}
    >
      <span className="text-[9.5px] font-semibold tracking-[0.09em] leading-none whitespace-nowrap">
        {label}
      </span>
      {sub && (
        <span className="text-[7px] tracking-[0.1em] opacity-85 leading-none mt-1 whitespace-nowrap">
          {sub}
        </span>
      )}
    </button>
  );
}

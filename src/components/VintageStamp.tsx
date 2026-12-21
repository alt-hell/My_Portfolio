import { type CSSProperties, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

export type StampShape = 'circle' | 'oval' | 'hex' | 'rect';
export type StampColor = 'vermilion' | 'teal' | 'indigo' | 'ochre' | 'olive' | 'plum';

const COLOR_MAP: Record<StampColor, string> = {
  vermilion: '#B63D2E',
  teal: '#1E6B68',
  indigo: '#2B4278',
  ochre: '#9F6D1F',
  olive: '#2F5D3A',
  plum: '#6B3A5E',
};

interface VintageStampProps {
  top: string;
  center: string;
  bottom: string;
  shape?: StampShape;
  color?: StampColor;
  rotation?: number;
  delayMs?: number;
  className?: string;
}

/**
 * Interactive archival passport rubber-ink stamp. Click any stamp to re-ink and
 * thump it onto the parchment with a subtle angle shift, ripple ring, and foley sound.
 */
export function VintageStamp({
  top,
  center,
  bottom,
  shape = 'circle',
  color = 'vermilion',
  rotation = -8,
  delayMs = 220,
  className = '',
}: VintageStampProps) {
  const [pressKey, setPressKey] = useState(0);
  const [tiltOffset, setTiltOffset] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);

  const ink = COLOR_MAP[color];
  const style = {
    color: ink,
    borderColor: ink,
    '--stamp-rot': `${rotation + tiltOffset}deg`,
    animationDelay: pressKey === 0 ? `${delayMs}ms` : '0ms',
  } as CSSProperties;

  const handleRestamp = () => {
    soundEngine.playStampThump();
    setTiltOffset(Math.round((Math.random() - 0.5) * 14));
    setPressKey((k) => k + 1);
    setRippleKey((k) => k + 1);
  };

  const renderShape = () => {
    if (shape === 'hex') {
      return (
        <div className="relative inline-flex flex-col items-center justify-center">
          <svg viewBox="0 0 132 116" className="w-28 h-24 overflow-visible" aria-hidden="true">
            <polygon
              points="34,4 98,4 128,58 98,112 34,112 4,58"
              fill="none"
              stroke={ink}
              strokeWidth="2.4"
              strokeDasharray="10 1.5 6 1"
            />
            <polygon
              points="38,11 94,11 120,58 94,105 38,105 12,58"
              fill="none"
              stroke={ink}
              strokeWidth="1.2"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 leading-tight font-mono">
            <span className="text-[7.5px] tracking-[0.14em] uppercase">{top}</span>
            <span className="my-0.5 text-[11px] font-semibold tracking-[0.06em]">{center}</span>
            <span className="text-[7.5px] tracking-[0.12em] uppercase opacity-90">{bottom}</span>
          </div>
        </div>
      );
    }

    if (shape === 'oval') {
      return (
        <div
          className="inline-flex flex-col items-center justify-center rounded-full border-2 border-dashed px-4 py-2.5 text-center"
          style={{ borderColor: ink }}
        >
          <div className="rounded-full border px-3 py-1.5 leading-tight font-mono" style={{ borderColor: ink }}>
            <p className="text-[7.5px] tracking-[0.16em] uppercase">{top}</p>
            <p className="my-0.5 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap">{center}</p>
            <p className="text-[7.5px] tracking-[0.12em] uppercase opacity-90">{bottom}</p>
          </div>
        </div>
      );
    }

    if (shape === 'rect') {
      return (
        <div
          className="inline-flex flex-col items-center justify-center rounded-sm border-2 p-0.5 text-center"
          style={{ borderColor: ink }}
        >
          <div className="rounded-sm border border-dashed px-3.5 py-2 leading-tight font-mono" style={{ borderColor: ink }}>
            <p className="text-[7.5px] tracking-[0.16em] uppercase border-b pb-0.5" style={{ borderColor: `${ink}66` }}>
              {top}
            </p>
            <p className="my-1 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap">{center}</p>
            <p className="text-[7.5px] tracking-[0.12em] uppercase border-t pt-0.5" style={{ borderColor: `${ink}66` }}>
              {bottom}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        className="inline-flex h-24 w-24 items-center justify-center rounded-full border-2 p-1 text-center"
        style={{ borderColor: ink }}
      >
        <div
          className="flex h-full w-full flex-col items-center justify-center rounded-full border border-dashed px-2 leading-tight font-mono"
          style={{ borderColor: ink }}
        >
          <span className="text-[7.5px] tracking-[0.14em] uppercase">{top}</span>
          <span className="my-1 h-px w-10" style={{ backgroundColor: `${ink}88` }} aria-hidden="true" />
          <span className="text-[10.5px] font-semibold tracking-[0.05em]">{center}</span>
          <span className="my-1 h-px w-10" style={{ backgroundColor: `${ink}88` }} aria-hidden="true" />
          <span className="text-[7.5px] tracking-[0.12em] uppercase opacity-90">{bottom}</span>
        </div>
      </div>
    );
  };

  return (
    <button
      key={pressKey}
      type="button"
      onClick={handleRestamp}
      data-cursor="Stamp"
      title="Click to re-stamp"
      aria-label={`${center} stamp — click to re-stamp`}
      style={style}
      className={`stamp-thump relative inline-flex items-center justify-center select-none transition-transform hover:scale-105 active:scale-95 ${className}`}
    >
      {rippleKey > 0 && (
        <span
          key={rippleKey}
          aria-hidden="true"
          className="stamp-ripple pointer-events-none absolute inset-0 rounded-full border-2"
          style={{ borderColor: ink }}
        />
      )}
      {renderShape()}
    </button>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface RoyalPenSignatureProps {
  label?: string;
  inkColor?: string;
  compact?: boolean;
  delayMs?: number;
  className?: string;
}

// Elegant single-stroke royal calligraphy path approximating "Sohail Ansari" + flourish underline
const SIGNATURE_PATH =
  'M 14 48 C 4 40, 12 20, 30 18 C 42 17, 46 28, 34 36 C 24 43, 18 46, 30 52 C 42 57, 48 44, 52 38 C 56 32, 63 32, 64 42 C 65 50, 56 54, 53 45 C 51 39, 60 35, 68 38 C 72 40, 74 16, 78 14 C 81 12, 76 46, 78 49 C 80 51, 88 34, 94 35 C 99 36, 94 49, 100 50 C 106 51, 114 34, 118 35 C 122 36, 114 49, 122 49 C 128 49, 134 36, 138 35 C 141 34, 136 50, 144 49 C 150 48, 158 24, 162 15 C 165 9, 158 49, 168 48 ' +
  'M 186 48 C 194 28, 206 14, 212 16 C 218 18, 208 42, 206 49 C 204 54, 212 40, 218 36 C 224 32, 224 48, 232 48 C 238 48, 242 35, 248 35 C 254 35, 250 49, 258 49 C 266 49, 272 34, 278 36 C 283 38, 276 49, 286 48 C 294 47, 298 35, 304 36 C 310 37, 306 49, 314 49 C 322 49, 326 36, 330 35 C 334 34, 332 49, 340 48';

const FLOURISH_PATH = 'M 10 62 C 95 56, 210 53, 354 57 C 366 57.5, 372 52, 362 51';

/**
 * Animated royal gold fountain pen writing Sohail Ansari's cursive signature
 * in archival ink directly onto the cream passport page. Click to replay.
 */
export function RoyalPenSignature({
  label = "Holder's Signature",
  inkColor = '#1E2A4A',
  compact = false,
  delayMs = 420,
  className = '',
}: RoyalPenSignatureProps) {
  const sigRef = useRef<SVGPathElement>(null);
  const flourRef = useRef<SVGPathElement>(null);
  const penRef = useRef<SVGGElement>(null);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [signing, setSigning] = useState(false);

  const stopAnim = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    const sig = sigRef.current;
    const flour = flourRef.current;
    const pen = penRef.current;
    if (!sig || !flour || !pen) return;

    const sigLen = sig.getTotalLength();
    const flourLen = flour.getTotalLength();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      sig.style.strokeDasharray = `${sigLen}`;
      sig.style.strokeDashoffset = '0';
      flour.style.strokeDasharray = `${flourLen}`;
      flour.style.strokeDashoffset = '0';
      pen.style.opacity = '0';
      setSigning(false);
      return;
    }

    sig.style.strokeDasharray = `${sigLen}`;
    sig.style.strokeDashoffset = `${sigLen}`;
    flour.style.strokeDasharray = `${flourLen}`;
    flour.style.strokeDashoffset = `${flourLen}`;
    pen.style.opacity = '0';

    const start = () => {
      setSigning(true);
      soundEngine.playPenScratch();
      const sigDuration = 1650;
      const flourDuration = 520;
      const t0 = performance.now();

      const frame = (now: number) => {
        const elapsed = now - t0;

        if (elapsed <= sigDuration) {
          const raw = Math.min(1, elapsed / sigDuration);
          const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          const dist = sigLen * eased;
          sig.style.strokeDashoffset = `${Math.max(0, sigLen - dist)}`;

          const pt = sig.getPointAtLength(dist);
          const prevPt = sig.getPointAtLength(Math.max(0, dist - 2));
          const slopeTilt = Math.max(-10, Math.min(10, (pt.y - prevPt.y) * 1.6));
          pen.style.opacity = '1';
          pen.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${(-18 + slopeTilt).toFixed(1)})`);
          rafRef.current = requestAnimationFrame(frame);
          return;
        }

        sig.style.strokeDashoffset = '0';
        const fElapsed = elapsed - sigDuration;
        if (fElapsed <= flourDuration) {
          const raw = Math.min(1, fElapsed / flourDuration);
          const eased = 1 - Math.pow(1 - raw, 3);
          const dist = flourLen * eased;
          flour.style.strokeDashoffset = `${Math.max(0, flourLen - dist)}`;

          const pt = flour.getPointAtLength(dist);
          pen.style.opacity = '1';
          pen.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(-12)`);
          rafRef.current = requestAnimationFrame(frame);
          return;
        }

        flour.style.strokeDashoffset = '0';
        pen.style.opacity = '0';
        setSigning(false);
        rafRef.current = null;
      };

      rafRef.current = requestAnimationFrame(frame);
    };

    timeoutRef.current = window.setTimeout(start, replayKey === 0 ? delayMs : 60);
    return stopAnim;
  }, [delayMs, replayKey, stopAnim]);

  const handleReplay = () => {
    stopAnim();
    setReplayKey((k) => k + 1);
  };

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-[#656054]">
          {label}
        </span>
        <button
          type="button"
          onClick={handleReplay}
          data-cursor="Sign"
          title="Replay royal pen signature"
          className="font-mono text-[8.5px] tracking-[0.1em] uppercase text-[#9F6D1F] hover:text-[#B63D2E] transition-colors whitespace-nowrap"
        >
          {signing ? 'Signing…' : 'Sign Again'}
        </button>
      </div>

      <button
        type="button"
        onClick={handleReplay}
        data-cursor="Sign"
        aria-label="Replay Sohail Ansari royal pen signature animation"
        className={`relative block w-full text-left rounded-sm border-b border-[#1F2421]/30 ${
          compact ? 'h-12' : 'h-14 sm:h-16'
        }`}
      >
        <svg
          viewBox="0 0 385 74"
          preserveAspectRatio="xMinYMid meet"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="royalNibGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5E2A6" />
              <stop offset="50%" stopColor="#D7B160" />
              <stop offset="100%" stopColor="#9B7228" />
            </linearGradient>
            <linearGradient id="royalBarrel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1B1918" />
              <stop offset="45%" stopColor="#322C29" />
              <stop offset="100%" stopColor="#141211" />
            </linearGradient>
          </defs>

          {/* Archival ink signature curve */}
          <path
            ref={sigRef}
            d={SIGNATURE_PATH}
            fill="none"
            stroke={inkColor}
            strokeWidth="2.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle royal gold-ink flourish underline */}
          <path
            ref={flourRef}
            d={FLOURISH_PATH}
            fill="none"
            stroke="#9F6D1F"
            strokeWidth="1.65"
            strokeLinecap="round"
          />

          {/* Tiny calligraphy accent dot over the 'i's */}
          <circle cx="139" cy="24" r="1.4" fill={inkColor} opacity={signing ? 0.2 : 0.9} />
          <circle cx="331" cy="25" r="1.4" fill={inkColor} opacity={signing ? 0.2 : 0.9} />

          {/* Ornate moving royal fountain pen anchored directly at the writing nib tip (0,0) */}
          <g ref={penRef} opacity="0" style={{ filter: 'drop-shadow(2px 4px 4px rgba(0,0,0,0.28))' }}>
            {/* Gold fountain nib */}
            <path
              d="M 0 0 L 11 -16 L 17 -10 Z"
              fill="url(#royalNibGold)"
              stroke="#6E4E16"
              strokeWidth="0.6"
            />
            <line x1="0" y1="0" x2="10.5" y2="-10.5" stroke="#3D2B0D" strokeWidth="0.55" />
            <circle cx="9.8" cy="-9.8" r="1.1" fill="#3D2B0D" />
            {/* Collar gold band */}
            <path d="M 11 -16 L 17 -10 L 22 -15 L 16 -21 Z" fill="url(#royalNibGold)" />
            {/* Lacquered obsidian barrel */}
            <path d="M 16 -21 L 22 -15 L 54 -47 L 48 -53 Z" fill="url(#royalBarrel)" />
            {/* Gold finial crown cap */}
            <path d="M 48 -53 L 54 -47 L 59 -52 L 53 -58 Z" fill="url(#royalNibGold)" />
            {/* Subtle highlight along pen barrel */}
            <line x1="19" y1="-19" x2="50" y2="-50" stroke="rgba(255,238,195,0.35)" strokeWidth="0.9" />
          </g>
        </svg>
      </button>
    </div>
  );
}

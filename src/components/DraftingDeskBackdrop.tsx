import { useEffect, useState } from 'react';
import type { BookMode } from './PassportBook';

interface DeskTheme {
  id: string;
  base: string;
  glow: string;
  deep: string;
  accent: string;
  inkStroke: string;
  inkBloomA: string;
  inkBloomB: string;
  rulerLabel: string;
}

const DESK_THEMES: Record<string, DeskTheme> = {
  cover: {
    id: 'cover',
    base: '#14523A',
    glow: 'rgba(46, 136, 98, 0.50)',
    deep: 'rgba(7, 30, 21, 0.90)',
    accent: '#DFBE76',
    inkStroke: 'rgba(223, 190, 118, 0.24)',
    inkBloomA: 'rgba(223, 190, 118, 0.14)',
    inkBloomB: 'rgba(40, 160, 115, 0.18)',
    rulerLabel: '00 · COVER',
  },
  s0: {
    id: 's0',
    base: '#124B3D',
    glow: 'rgba(34, 128, 104, 0.48)',
    deep: 'rgba(6, 26, 22, 0.90)',
    accent: '#E2C37E',
    inkStroke: 'rgba(226, 195, 126, 0.22)',
    inkBloomA: 'rgba(182, 61, 46, 0.16)',
    inkBloomB: 'rgba(46, 168, 146, 0.18)',
    rulerLabel: '01 · BIO-DATA',
  },
  s1: {
    id: 's1',
    base: '#10414B',
    glow: 'rgba(34, 118, 134, 0.48)',
    deep: 'rgba(5, 22, 28, 0.92)',
    accent: '#D9C58B',
    inkStroke: 'rgba(146, 212, 222, 0.24)',
    inkBloomA: 'rgba(56, 162, 184, 0.22)',
    inkBloomB: 'rgba(217, 197, 139, 0.13)',
    rulerLabel: '02 · FLAGSHIP I–II',
  },
  s2: {
    id: 's2',
    base: '#1A3450',
    glow: 'rgba(54, 96, 148, 0.46)',
    deep: 'rgba(8, 16, 30, 0.92)',
    accent: '#E5CA88',
    inkStroke: 'rgba(229, 202, 136, 0.22)',
    inkBloomA: 'rgba(116, 152, 214, 0.20)',
    inkBloomB: 'rgba(159, 109, 31, 0.16)',
    rulerLabel: '03 · FLAGSHIP III–IV',
  },
  s3: {
    id: 's3',
    base: '#123D3A',
    glow: 'rgba(38, 114, 106, 0.48)',
    deep: 'rgba(6, 22, 21, 0.92)',
    accent: '#DEC178',
    inkStroke: 'rgba(176, 224, 212, 0.24)',
    inkBloomA: 'rgba(47, 138, 114, 0.20)',
    inkBloomB: 'rgba(222, 193, 120, 0.14)',
    rulerLabel: '04 · BLUEPRINTS',
  },
  s4: {
    id: 's4',
    base: '#253F29',
    glow: 'rgba(72, 118, 72, 0.46)',
    deep: 'rgba(11, 22, 13, 0.92)',
    accent: '#E6CB84',
    inkStroke: 'rgba(230, 203, 132, 0.24)',
    inkBloomA: 'rgba(148, 178, 86, 0.18)',
    inkBloomB: 'rgba(182, 122, 46, 0.14)',
    rulerLabel: '05 · VAULT',
  },
  s5: {
    id: 's5',
    base: '#3A2327',
    glow: 'rgba(114, 58, 66, 0.44)',
    deep: 'rgba(20, 10, 13, 0.92)',
    accent: '#E3C37D',
    inkStroke: 'rgba(227, 195, 125, 0.24)',
    inkBloomA: 'rgba(182, 61, 46, 0.22)',
    inkBloomB: 'rgba(107, 58, 94, 0.20)',
    rulerLabel: '06 · EXPERIENCE',
  },
  s6: {
    id: 's6',
    base: '#134B39',
    glow: 'rgba(46, 134, 98, 0.50)',
    deep: 'rgba(6, 26, 20, 0.90)',
    accent: '#F0D58D',
    inkStroke: 'rgba(240, 213, 141, 0.26)',
    inkBloomA: 'rgba(240, 213, 141, 0.18)',
    inkBloomB: 'rgba(30, 134, 124, 0.18)',
    rulerLabel: '07 · CONTACT',
  },
  back: {
    id: 'back',
    base: '#0E3A2A',
    glow: 'rgba(28, 98, 72, 0.44)',
    deep: 'rgba(4, 18, 13, 0.94)',
    accent: '#DFBE76',
    inkStroke: 'rgba(223, 190, 118, 0.22)',
    inkBloomA: 'rgba(223, 190, 118, 0.12)',
    inkBloomB: 'rgba(20, 88, 66, 0.18)',
    rulerLabel: 'END · ARCHIVE',
  },
};

const HORIZONTAL_TICKS = Array.from({ length: 161 }, (_, i) => i);
const VERTICAL_TICKS = Array.from({ length: 81 }, (_, i) => i);

interface DraftingDeskBackdropProps {
  mode: BookMode;
  spreadIndex: number;
  mobilePageIndex: number;
  isDesktop: boolean;
}

/**
 * Animated cartographer / architect drafting mat behind the passport book.
 * Shifts desk surface hue on every page turn while sliding brass rulers,
 * vertical vernier scales, a rotating protractor compass, a drafting set-square,
 * and organic ink waves move gently across the felt.
 */
export function DraftingDeskBackdrop({
  mode,
  spreadIndex,
  mobilePageIndex,
  isDesktop,
}: DraftingDeskBackdropProps) {
  const themeKey = mode === 'cover' ? 'cover' : mode === 'back' ? 'back' : `s${spreadIndex}`;
  const theme = DESK_THEMES[themeKey] || DESK_THEMES.cover;

  // Normalized progression 0..8 across cover -> spreads -> back
  const stepValue =
    mode === 'cover'
      ? 0
      : mode === 'back'
        ? 8
        : isDesktop
          ? spreadIndex + 1
          : 1 + mobilePageIndex * 0.5;

  const [inkPulse, setInkPulse] = useState(false);

  useEffect(() => {
    setInkPulse(true);
    const id = window.setTimeout(() => setInkPulse(false), 780);
    return () => window.clearTimeout(id);
  }, [themeKey, mobilePageIndex]);

  const topRulerOffset = -stepValue * 58;
  const bottomRulerOffset = stepValue * 46 - 240;
  const sideScaleOffset = -stepValue * 34;
  const compassAngle = stepValue * 36;
  const setSquareX = (stepValue - 4) * 32;
  const setSquareY = Math.sin(stepValue * 0.8) * 18;
  const setSquareRot = -14 + stepValue * 4.5;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        backgroundColor: theme.base,
        transition: 'background-color 900ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Woven felt micro-texture + dynamic desk lamp radial illumination */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 78% 68% at 50% 42%, ${theme.glow} 0%, transparent 62%, ${theme.deep} 100%),
            repeating-linear-gradient(45deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 4px),
            repeating-linear-gradient(-45deg, rgba(0,0,0,0.032) 0px, rgba(0,0,0,0.032) 1px, transparent 1px, transparent 4px)
          `,
        }}
      />

      {/* Subtle architect drafting cutting-mat grid that drifts slightly per spread */}
      <div
        className="absolute -inset-24 opacity-[0.14] will-change-transform"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${theme.accent} 1px, transparent 1px),
            linear-gradient(to bottom, ${theme.accent} 1px, transparent 1px),
            linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)
          `,
          backgroundSize: '120px 120px, 120px 120px, 24px 24px, 24px 24px',
          transform: `translate3d(${(-stepValue * 18).toFixed(1)}px, ${(stepValue * 9).toFixed(1)}px, 0)`,
          transition: 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Moving organic ink blooms drifting slowly behind the book */}
      <div
        className={`ink-bloom-a absolute -top-24 -left-24 h-[460px] w-[460px] rounded-full blur-3xl will-change-transform ${
          inkPulse ? 'opacity-100 scale-110' : 'opacity-80 scale-100'
        }`}
        style={{
          background: `radial-gradient(circle, ${theme.inkBloomA} 0%, transparent 70%)`,
          transition: 'opacity 700ms ease, transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <div
        className={`ink-bloom-b absolute -bottom-28 -right-20 h-[520px] w-[520px] rounded-full blur-3xl will-change-transform ${
          inkPulse ? 'opacity-100 scale-110' : 'opacity-80 scale-100'
        }`}
        style={{
          background: `radial-gradient(circle, ${theme.inkBloomB} 0%, transparent 72%)`,
          transition: 'opacity 700ms ease, transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Flowing calligraphic ink ribbon arcs drifting across the mat */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-90"
      >
        <g
          className="ink-wave-drift"
          style={{
            transform: `translate3d(${(-stepValue * 22).toFixed(1)}px, ${(Math.cos(stepValue) * 14).toFixed(1)}px, 0)`,
            transition: 'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <path
            d="M -160 260 C 120 140, 380 390, 720 220 S 1260 110, 1620 260"
            fill="none"
            stroke={theme.inkStroke}
            strokeWidth="2.2"
          />
          <path
            d="M -180 680 C 180 540, 480 790, 840 620 S 1300 500, 1640 690"
            fill="none"
            stroke={theme.inkStroke}
            strokeWidth="1.6"
            strokeDasharray="10 8"
          />
          <path
            d="M -120 460 C 260 360, 520 560, 900 410 S 1340 310, 1600 490"
            fill="none"
            stroke={theme.inkStroke}
            strokeWidth="1"
          />
        </g>

        {/* Subtle ink droplet cluster shifting per spread */}
        <g
          style={{
            fill: theme.accent,
            opacity: inkPulse ? 0.34 : 0.16,
            transform: `translate3d(${(stepValue * 16).toFixed(1)}px, ${(-stepValue * 8).toFixed(1)}px, 0)`,
            transition: 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease',
          }}
        >
          <circle cx="210" cy="185" r="3" />
          <circle cx="222" cy="196" r="1.5" />
          <circle cx="1235" cy="705" r="3.5" />
          <circle cx="1218" cy="720" r="1.8" />
          <circle cx="1285" cy="215" r="2.2" />
          <circle cx="145" cy="735" r="2.5" />
        </g>
      </svg>

      {/* Rotating Brass Protractor / Compass Rose behind upper-right corner */}
      <div
        className="hidden sm:block absolute -right-28 -top-24 h-[410px] w-[410px] opacity-[0.22] will-change-transform"
        style={{
          transform: `rotate(${compassAngle}deg)`,
          transition: 'transform 1000ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <svg viewBox="0 0 360 360" className="h-full w-full">
          <circle cx="180" cy="180" r="168" fill="none" stroke={theme.accent} strokeWidth="1.4" />
          <circle cx="180" cy="180" r="144" fill="none" stroke={theme.accent} strokeWidth="0.9" strokeDasharray="4 6" />
          <circle cx="180" cy="180" r="112" fill="none" stroke={theme.accent} strokeWidth="0.7" />
          <line x1="180" y1="6" x2="180" y2="354" stroke={theme.accent} strokeWidth="0.7" />
          <line x1="6" y1="180" x2="354" y2="180" stroke={theme.accent} strokeWidth="0.7" />
          {Array.from({ length: 36 }, (_, i) => {
            const ang = (i * 10 * Math.PI) / 180;
            const r1 = i % 3 === 0 ? 152 : 160;
            const r2 = 168;
            return (
              <line
                key={i}
                x1={180 + Math.cos(ang) * r1}
                y1={180 + Math.sin(ang) * r1}
                x2={180 + Math.cos(ang) * r2}
                y2={180 + Math.sin(ang) * r2}
                stroke={theme.accent}
                strokeWidth={i % 3 === 0 ? '1.3' : '0.8'}
              />
            );
          })}
          <polygon points="180,32 188,180 180,196 172,180" fill={theme.accent} opacity="0.5" />
        </svg>
      </div>

      {/* Sliding Drafting Set-Square / Architect Triangle behind lower-left */}
      <div
        className="hidden sm:block absolute -left-16 bottom-6 w-[290px] h-[290px] opacity-[0.19] will-change-transform"
        style={{
          transform: `translate3d(${setSquareX}px, ${setSquareY}px, 0) rotate(${setSquareRot}deg)`,
          transition: 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <svg viewBox="0 0 260 260" className="h-full w-full">
          <polygon
            points="16,244 244,244 16,16"
            fill="rgba(255,248,225,0.04)"
            stroke={theme.accent}
            strokeWidth="1.6"
          />
          <polygon
            points="52,208 158,208 52,102"
            fill="none"
            stroke={theme.accent}
            strokeWidth="1"
          />
          {Array.from({ length: 18 }, (_, i) => (
            <line
              key={i}
              x1={28 + i * 12}
              y1="244"
              x2={28 + i * 12}
              y2={i % 2 === 0 ? '230' : '236'}
              stroke={theme.accent}
              strokeWidth="1"
            />
          ))}
        </svg>
      </div>

      {/* Top Sliding Brass Ruler (under header bar) */}
      <div className="absolute top-12 left-0 right-0 h-6 overflow-hidden border-b border-[#DFBE76]/15 opacity-55">
        <div
          className="flex items-end h-full w-[2600px] will-change-transform"
          style={{
            transform: `translate3d(${topRulerOffset}px, 0, 0)`,
            transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {HORIZONTAL_TICKS.map((tick) => {
            const major = tick % 10 === 0;
            const mid = tick % 5 === 0 && !major;
            return (
              <div key={tick} className="relative flex-none w-4 h-full flex flex-col justify-end items-start">
                {major && (
                  <span
                    className="font-mono text-[8px] leading-none mb-0.5 tabular-nums"
                    style={{ color: theme.accent }}
                  >
                    {tick}
                  </span>
                )}
                <span
                  className="block w-px"
                  style={{
                    height: major ? '11px' : mid ? '7px' : '4px',
                    backgroundColor: theme.accent,
                    opacity: major ? 0.9 : 0.45,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Sliding Brass Scale Bar */}
      <div className="absolute bottom-9 left-0 right-0 h-5 overflow-hidden border-t border-[#DFBE76]/15 opacity-50">
        <div
          className="flex items-start h-full w-[2600px] will-change-transform"
          style={{
            transform: `translate3d(${bottomRulerOffset}px, 0, 0)`,
            transition: 'transform 860ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {HORIZONTAL_TICKS.map((tick) => {
            const major = tick % 10 === 0;
            const mid = tick % 5 === 0 && !major;
            return (
              <div key={tick} className="relative flex-none w-4 h-full flex flex-col justify-start items-start">
                <span
                  className="block w-px"
                  style={{
                    height: major ? '10px' : mid ? '6px' : '3.5px',
                    backgroundColor: theme.accent,
                    opacity: major ? 0.85 : 0.4,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Left Vertical Vernier Scale */}
      <div className="hidden md:block absolute top-20 bottom-16 left-2 w-6 overflow-hidden opacity-45">
        <div
          className="flex flex-col will-change-transform"
          style={{
            transform: `translate3d(0, ${sideScaleOffset}px, 0)`,
            transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {VERTICAL_TICKS.map((tick) => {
            const major = tick % 10 === 0;
            const mid = tick % 5 === 0 && !major;
            return (
              <div key={tick} className="h-4 flex items-center gap-1">
                <span
                  className="block h-px"
                  style={{
                    width: major ? '12px' : mid ? '8px' : '4px',
                    backgroundColor: theme.accent,
                    opacity: major ? 0.9 : 0.45,
                  }}
                />
                {major && (
                  <span
                    className="font-mono text-[7px] tabular-nums leading-none"
                    style={{ color: theme.accent }}
                  >
                    {tick}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Vertical Vernier Scale (mirrored) */}
      <div className="hidden md:block absolute top-20 bottom-16 right-2 w-6 overflow-hidden opacity-45">
        <div
          className="flex flex-col items-end will-change-transform"
          style={{
            transform: `translate3d(0, ${(-sideScaleOffset - 90).toFixed(1)}px, 0)`,
            transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {VERTICAL_TICKS.map((tick) => {
            const major = tick % 10 === 0;
            const mid = tick % 5 === 0 && !major;
            return (
              <div key={tick} className="h-4 flex items-center justify-end gap-1">
                {major && (
                  <span
                    className="font-mono text-[7px] tabular-nums leading-none"
                    style={{ color: theme.accent }}
                  >
                    {tick}
                  </span>
                )}
                <span
                  className="block h-px"
                  style={{
                    width: major ? '12px' : mid ? '8px' : '4px',
                    backgroundColor: theme.accent,
                    opacity: major ? 0.9 : 0.45,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

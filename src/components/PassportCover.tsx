import { ArrowRight, RotateCcw } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface PassportCoverProps {
  side: 'front' | 'back';
  onAction: () => void;
}

/**
 * Embossed dark stitched leather cover (front & back) featuring warm gold-foil
 * typography, concentric filigree frame, emblem crest, and Sohail Ansari's details.
 */
export function PassportCover({ side, onAction }: PassportCoverProps) {
  if (side === 'back') {
    return (
      <div
        onClick={onAction}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onAction();
          }
        }}
        data-cursor="Reopen"
        className="passport-leather relative h-full w-full rounded-l-[18px] rounded-r-[6px] p-3.5 sm:p-5 select-none cursor-pointer overflow-hidden"
      >
        <div className="leather-stitch-frame relative h-full w-full rounded-l-[12px] rounded-r-[4px] flex flex-col items-center justify-between py-10 px-6 text-center">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#C8A860]/75 uppercase">
            Issued · 2026 Edition
          </p>

          <div className="space-y-5 flex flex-col items-center">
            <svg viewBox="0 0 96 96" className="w-20 h-20 opacity-85" aria-hidden="true">
              <circle cx="48" cy="48" r="42" fill="none" stroke="#DFBE76" strokeWidth="1.2" strokeDasharray="3 3" />
              <circle cx="48" cy="48" r="34" fill="none" stroke="#DFBE76" strokeWidth="1.4" />
              <ellipse cx="48" cy="48" rx="16" ry="34" fill="none" stroke="#DFBE76" strokeWidth="1" />
              <line x1="14" y1="48" x2="82" y2="48" stroke="#DFBE76" strokeWidth="1" />
              <line x1="18" y1="32" x2="78" y2="32" stroke="#DFBE76" strokeWidth="0.8" opacity="0.7" />
              <line x1="18" y1="64" x2="78" y2="64" stroke="#DFBE76" strokeWidth="0.8" opacity="0.7" />
            </svg>
            <p className="font-serif italic text-xl text-[#E8CF92]/90 max-w-[260px] leading-snug">
              &ldquo;Learn deeply. Build boldly. Share generously.&rdquo;
            </p>
            <p className="font-mono text-[11px] text-[#C8A860]/80">
              {PROFILE.email}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAction();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#DFBE76]/45 text-xs font-mono tracking-[0.1em] text-[#E8CF92] hover:bg-[#DFBE76]/12 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reopen Passport</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onAction}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onAction();
        }
      }}
      data-cursor="Open"
      className="passport-leather relative h-full w-full rounded-r-[18px] rounded-l-[6px] p-3.5 sm:p-5 select-none cursor-pointer overflow-hidden group"
    >
      {/* Left spine crease shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/60 via-black/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-5 w-px bg-[#DFBE76]/12"
      />

      {/* Inner dashed gold stitching */}
      <div className="leather-stitch-frame relative h-full w-full rounded-r-[12px] rounded-l-[4px] p-2 sm:p-3 flex flex-col">
        {/* Solid thin embossed foil frame */}
        <div className="leather-emboss-line relative flex-1 w-full rounded-r-[8px] rounded-l-[2px] flex flex-col items-center justify-between py-7 sm:py-9 px-6 sm:px-8 text-center">
          {/* Top passport classification */}
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.26em] text-[#E0C178]/85 uppercase">
              2026 Portfolio Edition
            </p>
            <h1 className="foil-gold-text font-serif text-3xl sm:text-4xl font-semibold tracking-[0.06em] uppercase leading-none">
              Passport
            </h1>
            <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#C8A860]/75 uppercase">
              @{PROFILE.handle} · IND-2026-SA
            </p>
          </div>

          {/* Center gold-foil embossed emblem crest */}
          <div className="relative flex flex-col items-center gap-4 my-2">
            <svg
              viewBox="0 0 120 120"
              className="w-24 h-24 sm:w-28 sm:h-28 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="foilCrest" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F2DC9F" />
                  <stop offset="50%" stopColor="#D7B46A" />
                  <stop offset="100%" stopColor="#A97F36" />
                </linearGradient>
              </defs>
              <circle cx="60" cy="60" r="54" fill="none" stroke="url(#foilCrest)" strokeWidth="1.2" strokeDasharray="2.5 3" />
              <circle cx="60" cy="60" r="46" fill="none" stroke="url(#foilCrest)" strokeWidth="1.6" />
              <ellipse cx="60" cy="60" rx="22" ry="46" fill="none" stroke="url(#foilCrest)" strokeWidth="1.1" />
              <ellipse cx="60" cy="60" rx="36" ry="46" fill="none" stroke="url(#foilCrest)" strokeWidth="0.8" opacity="0.65" />
              <line x1="14" y1="60" x2="106" y2="60" stroke="url(#foilCrest)" strokeWidth="1" />
              <line x1="20" y1="38" x2="100" y2="38" stroke="url(#foilCrest)" strokeWidth="0.8" opacity="0.7" />
              <line x1="20" y1="82" x2="100" y2="82" stroke="url(#foilCrest)" strokeWidth="0.8" opacity="0.7" />
              <circle cx="60" cy="60" r="16" fill="#191614" stroke="url(#foilCrest)" strokeWidth="1.4" />
              <text
                x="60"
                y="65"
                textAnchor="middle"
                fill="url(#foilCrest)"
                fontFamily="Fraunces, Georgia, serif"
                fontSize="14"
                fontWeight="600"
                letterSpacing="1"
              >
                SA
              </text>
            </svg>

            <div className="space-y-1.5">
              <p className="foil-gold-text font-serif text-2xl sm:text-[1.75rem] font-semibold tracking-[0.04em] leading-tight">
                {PROFILE.name}
              </p>
              <p className="font-mono text-[10.5px] sm:text-[11px] tracking-[0.08em] text-[#E6CD90]/85">
                {PROFILE.role}
              </p>
              <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#C8A860]/70 uppercase">
                {PROFILE.location}
              </p>
            </div>
          </div>

          {/* Bottom biometric passport emblem + Open CTA */}
          <div className="w-full flex flex-col items-center gap-3.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAction();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#DFBE76]/55 bg-[#DFBE76]/10 text-xs font-mono tracking-[0.12em] uppercase text-[#F0D99B] group-hover:bg-[#DFBE76]/20 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Passport</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>

            {/* Iconic biometric e-passport bottom mark */}
            <svg viewBox="0 0 42 22" className="w-9 h-5 opacity-75" aria-hidden="true">
              <rect x="2" y="2" width="38" height="18" rx="1.5" fill="none" stroke="#DFBE76" strokeWidth="1.5" />
              <line x1="2" y1="11" x2="14" y2="11" stroke="#DFBE76" strokeWidth="1.5" />
              <line x1="28" y1="11" x2="40" y2="11" stroke="#DFBE76" strokeWidth="1.5" />
              <circle cx="21" cy="11" r="5.5" fill="none" stroke="#DFBE76" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

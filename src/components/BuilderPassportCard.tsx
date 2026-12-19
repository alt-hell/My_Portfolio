import { type PointerEvent, useRef, useState } from 'react';
import { HERO_METRICS, PROFILE } from '../data/portfolio';

interface BuilderPassportCardProps {
  compact?: boolean;
  className?: string;
}

/**
 * Iconic 3D-tilting holographic Builder Passport card inspired by AI Studio Wrapped.
 * Tracks pointer tilt + dynamic rainbow foil sheen using compositor-only transforms.
 */
export function BuilderPassportCard({ compact = false, className = '' }: BuilderPassportCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const rx = (0.5 - py) * 14;
    const ry = (px - 0.5) * 16;
    el.style.transition = 'transform 90ms ease-out';
    el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015,1.015,1.015)`;
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(460px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(110,168,254,0.22), rgba(167,139,250,0.12) 34%, rgba(52,211,153,0.06) 56%, transparent 72%)`;
    }
  };

  const onLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.transition = 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      data-cursor="Passport"
      className={`relative rounded-3xl overflow-hidden passport-card-surface select-none will-change-transform ${className}`}
    >
      {/* Subtle coordinate grid inside card */}
      <div aria-hidden="true" className="absolute inset-0 passport-grid-pattern opacity-60 pointer-events-none" />

      {/* Dynamic pointer-tracked holographic foil sweep */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 z-20"
      />

      <div className={`relative z-10 flex flex-col gap-5 ${compact ? 'p-6' : 'p-6 sm:p-7'}`}>
        {/* Top passport strip */}
        <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-white/12">
          <span className="font-mono text-[11px] tracking-[0.08em] text-[#6EA8FE] whitespace-nowrap">
            Builder Passport · 2026
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[#8C96B2] whitespace-nowrap">
            @{PROFILE.handle}
          </span>
        </div>

        {/* Identity Row */}
        <div className="flex items-start gap-4 sm:gap-5">
          <div className="relative w-24 sm:w-28 aspect-[4/5] rounded-2xl overflow-hidden border border-white/20 shrink-0 bg-[#101628]">
            {!imgFailed ? (
              <img
                src={PROFILE.avatarUrl}
                alt={`${PROFILE.name} portrait`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-[50%_38%]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-mono text-lg text-white/60">
                SA
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2 pt-0.5">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-[#F5F7FA]">
              {PROFILE.name}
            </h2>
            <p className="text-sm font-medium text-[#6EA8FE] leading-snug">
              {PROFILE.role}
            </p>
            <p className="text-xs leading-relaxed text-[#9BA5BE]">
              {PROFILE.organization}
              <br />
              {PROFILE.location}
            </p>
          </div>
        </div>

        {/* Passport fields */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-4 border-t border-white/12 text-xs">
          <div>
            <p className="font-mono text-[10px] text-[#8C96B2]">Experience</p>
            <p className="mt-0.5 font-medium text-[#F5F7FA]">{PROFILE.experience}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] text-[#8C96B2]">Education</p>
            <p className="mt-0.5 font-medium text-[#F5F7FA]">{PROFILE.education}</p>
          </div>
          <div className="col-span-2">
            <p className="font-mono text-[10px] text-[#8C96B2]">Focus Stamps</p>
            <p className="mt-0.5 font-mono text-[11px] text-[#C7CEE0]">
              Python · ML · Computer Vision · GenAI · SQL
            </p>
          </div>
        </div>

        {/* Compact impact strip on card */}
        <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/12">
          {HERO_METRICS.slice(0, compact ? 4 : 2).map((m) => (
            <div key={m.label} className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5">
              <p className="font-mono text-lg font-semibold tabular-nums text-[#F5F7FA]">{m.value}</p>
              <p className="text-[11px] leading-snug text-[#9BA5BE]">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Passport bottom MRZ-style strip */}
        <div className="flex items-center justify-between gap-2 pt-2 font-mono text-[10px] tracking-[0.14em] text-white/35">
          <span className="truncate">IND&lt;&lt;ANSARI&lt;&lt;SOHAIL&lt;&lt;AI&lt;ML</span>
          <span className="shrink-0">2026</span>
        </div>
      </div>
    </div>
  );
}

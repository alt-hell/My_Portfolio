import { useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';

interface TiltPortraitProps {
  className?: string;
  caption?: string;
  showFrameMeta?: boolean;
}

export function TiltPortrait({ className = '', caption, showFrameMeta = true }: TiltPortraitProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string>(PROFILE.avatarUrl);
  const [failed, setFailed] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${(px * 9).toFixed(2)}deg) rotateX(${(-py * 9).toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
  };

  const handleLeave = () => {
    if (!frameRef.current) return;
    frameRef.current.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)';
  };

  const handleError = () => {
    if (src !== PROFILE.githubAvatarFallback) {
      setSrc(PROFILE.githubAvatarFallback);
    } else {
      setFailed(true);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={frameRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        data-cursor="Profile"
        className="group relative overflow-hidden rounded-2xl transition-transform duration-200 ease-out will-change-transform"
        style={{
          backgroundColor: 'var(--story-surface)',
          border: '1px solid var(--story-border-strong)',
          boxShadow: 'var(--story-shadow)',
        }}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#111730]">
          {!failed ? (
            <img
              src={src}
              alt="Sohail Ansari — portrait"
              referrerPolicy="no-referrer"
              onError={handleError}
              className="h-full w-full object-cover object-[50%_38%] contrast-[1.03] saturate-[1.05] transition-transform duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#111730] text-[#F7F3EC]">
              <span className="text-4xl font-semibold tracking-tight">SA</span>
              <span className="mt-2 text-xs text-[#C6C2D4] font-mono">@{PROFILE.handle}</span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090D1E]/90 via-[#090D1E]/18 to-transparent" />
          <div className="pointer-events-none absolute inset-0 film-grain opacity-30" />

          {showFrameMeta && (
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
              <div>
                <p className="text-sm font-medium text-[#F7F3EC]">{PROFILE.name}</p>
                <p className="text-xs text-[#E4E0EC]">
                  {caption || `${PROFILE.role} · ${PROFILE.location}`}
                </p>
              </div>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--story-accent)' }}>
                @{PROFILE.handle}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { PassportCover } from './PassportCover';
import {
  type LabState,
  type PageTurnNav,
  type PassportBookStateProps,
  renderPassportPage,
} from './PassportPages';

export type BookMode = 'cover' | 'open' | 'back';

interface FlipAnim {
  dir: 'forward' | 'backward';
  fromSpread: number;
  toSpread: number;
}

interface PassportBookProps {
  mode: BookMode;
  spreadIndex: number;
  mobilePageIndex: number;
  isDesktop: boolean;
  lab: LabState;
  handlers: PassportBookStateProps;
  onOpenFromCover: () => void;
  onReopenFromBack: () => void;
  onTurnSpread: (nextSpread: number | 'cover' | 'back') => void;
  onTurnMobilePage: (nextPage: number | 'cover' | 'back') => void;
  flipRequest?: { id: number; dir: 'next' | 'prev' } | null;
}

const TOTAL_SPREADS = 7;
const TOTAL_PAGES = 14;
const FLIP_MS = 780;

/**
 * Large physical 3D Passport Book with bowed curved page-curl transitions,
 * dynamic corner-peel hover dog-ears, gentle cursor-reactive 3D tilt,
 * drag-to-flip interaction, and realistic page-flip foley.
 */
export function PassportBook({
  mode,
  spreadIndex,
  mobilePageIndex,
  isDesktop,
  lab,
  handlers,
  onOpenFromCover,
  onReopenFromBack,
  onTurnSpread,
  onTurnMobilePage,
  flipRequest,
}: PassportBookProps) {
  const [flip, setFlip] = useState<FlipAnim | null>(null);
  const [mobileDir, setMobileDir] = useState<'next' | 'prev'>('next');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const prevMobilePageRef = useRef<number>(mobilePageIndex);
  const timerRef = useRef<number | null>(null);
  const lastFlipReqRef = useRef<number>(0);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (mobilePageIndex !== prevMobilePageRef.current) {
      setMobileDir(mobilePageIndex > prevMobilePageRef.current ? 'next' : 'prev');
      prevMobilePageRef.current = mobilePageIndex;
    }
  }, [mobilePageIndex]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerDesktopFlip = (target: number | 'cover' | 'back') => {
    if (flip) return;
    if (target === 'cover') {
      soundEngine.playCoverFlip(false);
      onTurnSpread('cover');
      return;
    }
    if (target === 'back') {
      soundEngine.playCoverFlip(false);
      onTurnSpread('back');
      return;
    }
    if (target === spreadIndex) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      soundEngine.playPageTurn(target > spreadIndex ? 1 : -1);
      onTurnSpread(target);
      return;
    }

    const dir: 'forward' | 'backward' = target > spreadIndex ? 'forward' : 'backward';
    soundEngine.playPageTurn(dir === 'forward' ? 1 : -1);
    setTilt({ rx: 0, ry: 0 });
    setFlip({ dir, fromSpread: spreadIndex, toSpread: target });

    timerRef.current = window.setTimeout(() => {
      onTurnSpread(target);
      setFlip(null);
    }, FLIP_MS);
  };

  useEffect(() => {
    if (!flipRequest || flipRequest.id === lastFlipReqRef.current) return;
    lastFlipReqRef.current = flipRequest.id;
    if (mode !== 'open' || !isDesktop || flip) return;
    if (flipRequest.dir === 'next') {
      triggerDesktopFlip(spreadIndex >= TOTAL_SPREADS - 1 ? 'back' : spreadIndex + 1);
    } else {
      triggerDesktopFlip(spreadIndex <= 0 ? 'cover' : spreadIndex - 1);
    }
  });

  const handleBookPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDesktop || flip) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -(ny * 3.4), ry: nx * 3.8 });
  };

  const handleBookPointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    dragStartRef.current = null;
  };

  const handleBookPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button, a, iframe')) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleBookPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start || !isDesktop || flip || mode !== 'open') return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) triggerDesktopFlip(spreadIndex >= TOTAL_SPREADS - 1 ? 'back' : spreadIndex + 1);
      else triggerDesktopFlip(spreadIndex <= 0 ? 'cover' : spreadIndex - 1);
    }
  };

  const tiltStyle = {
    transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
    transition: flip
      ? 'transform 260ms ease'
      : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
  };

  // Closed Front Cover (generously scaled)
  if (mode === 'cover') {
    return (
      <div className="book-perspective relative flex items-center justify-center">
        <div
          onPointerMove={handleBookPointerMove}
          onPointerLeave={handleBookPointerLeave}
          style={tiltStyle}
          className="cover-settle relative w-[min(90vw,495px)] h-[min(79dvh,695px)] will-change-transform"
        >
          <div
            aria-hidden="true"
            className="book-edge-right absolute top-3 bottom-3 -right-3 w-3.5 rounded-r-[5px] shadow-md"
          />
          <PassportCover side="front" onAction={onOpenFromCover} />
        </div>
      </div>
    );
  }

  // Closed Back Leather Cover (generously scaled)
  if (mode === 'back') {
    return (
      <div className="book-perspective relative flex items-center justify-center">
        <div
          onPointerMove={handleBookPointerMove}
          onPointerLeave={handleBookPointerLeave}
          style={tiltStyle}
          className="cover-settle relative w-[min(90vw,495px)] h-[min(79dvh,695px)] will-change-transform"
        >
          <div
            aria-hidden="true"
            className="book-edge-left absolute top-3 bottom-3 -left-3 w-3.5 rounded-l-[5px] shadow-md"
          />
          <PassportCover side="back" onAction={onReopenFromBack} />
        </div>
      </div>
    );
  }

  // Mobile Single-Page Curved 3D Flip View
  if (!isDesktop) {
    const pageContent = renderPassportPage(mobilePageIndex, lab, handlers);

    return (
      <div className="flex flex-col items-center gap-2.5 w-full px-2">
        <div className="book-perspective passport-leather rounded-2xl p-2 w-[min(95vw,450px)] h-[min(72dvh,645px)]">
          <div
            key={`mobile-p-${mobilePageIndex}`}
            className={`relative h-full w-full rounded-xl overflow-hidden shadow-inner ${
              mobileDir === 'next' ? 'single-enter-next' : 'single-enter-prev'
            }`}
          >
            {pageContent}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onTurnMobilePage(mobilePageIndex <= 0 ? 'cover' : mobilePageIndex - 1)}
            className="inline-flex h-9 items-center gap-1 px-3.5 rounded-lg border border-[#DFBE76]/35 bg-[#09281D]/90 text-xs font-mono text-[#F5EFE0] whitespace-nowrap active:scale-95 transition-transform"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>{mobilePageIndex <= 0 ? 'Cover' : 'Prev'}</span>
          </button>
          <span className="font-mono text-[11px] tabular-nums text-[#E8CF92]/90">
            {String(mobilePageIndex + 1).padStart(2, '0')} / {TOTAL_PAGES}
          </span>
          <button
            type="button"
            onClick={() => onTurnMobilePage(mobilePageIndex >= TOTAL_PAGES - 1 ? 'back' : mobilePageIndex + 1)}
            className="inline-flex h-9 items-center gap-1 px-3.5 rounded-lg border border-[#DFBE76]/35 bg-[#09281D]/90 text-xs font-mono text-[#F5EFE0] whitespace-nowrap active:scale-95 transition-transform"
          >
            <span>{mobilePageIndex >= TOTAL_PAGES - 1 ? 'Back' : 'Next'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Desktop Large Two-Page Open Spread with Bowed Curved 3D Leaf, Corner-Peel Dog-Ears & Tilt
  const prevTarget: number | 'cover' = spreadIndex === 0 ? 'cover' : spreadIndex - 1;
  const nextTarget: number | 'back' = spreadIndex >= TOTAL_SPREADS - 1 ? 'back' : spreadIndex + 1;

  const leftNav: PageTurnNav = {
    onPrev: () => triggerDesktopFlip(prevTarget),
    prevLabel: spreadIndex === 0 ? 'Cover' : 'Prev',
    disabled: !!flip,
  };
  const rightNav: PageTurnNav = {
    onNext: () => triggerDesktopFlip(nextTarget),
    nextLabel: spreadIndex >= TOTAL_SPREADS - 1 ? 'Back Cover' : 'Turn Page',
    disabled: !!flip,
  };

  let baseLeftNode: ReactNode;
  let baseRightNode: ReactNode;
  let leafFrontNode: ReactNode = null;
  let leafBackNode: ReactNode = null;

  if (flip) {
    if (flip.dir === 'forward') {
      baseLeftNode = renderPassportPage(flip.fromSpread * 2, lab, handlers);
      baseRightNode = renderPassportPage(flip.toSpread * 2 + 1, lab, handlers);
      leafFrontNode = renderPassportPage(flip.fromSpread * 2 + 1, lab, handlers);
      leafBackNode = renderPassportPage(flip.toSpread * 2, lab, handlers);
    } else {
      baseLeftNode = renderPassportPage(flip.toSpread * 2, lab, handlers);
      baseRightNode = renderPassportPage(flip.fromSpread * 2 + 1, lab, handlers);
      leafFrontNode = renderPassportPage(flip.fromSpread * 2, lab, handlers);
      leafBackNode = renderPassportPage(flip.toSpread * 2 + 1, lab, handlers);
    }
  } else {
    baseLeftNode = renderPassportPage(spreadIndex * 2, lab, handlers, leftNav);
    baseRightNode = renderPassportPage(spreadIndex * 2 + 1, lab, handlers, rightNav);
  }

  return (
    <div className="book-perspective relative flex items-center justify-center w-full px-3 sm:px-5">
      {/* Subtle desk-edge navigation chevrons */}
      <button
        type="button"
        onClick={() => triggerDesktopFlip(prevTarget)}
        disabled={!!flip}
        aria-label={spreadIndex === 0 ? 'Close to front cover' : 'Turn to previous spread'}
        data-cursor="Prev"
        className="hidden xl:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full border border-[#DFBE76]/40 bg-[#0A261D]/88 text-[#F5EFE0] hover:border-[#DFBE76] hover:bg-[#144B36] hover:scale-105 active:scale-95 transition-all disabled:opacity-40"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => triggerDesktopFlip(nextTarget)}
        disabled={!!flip}
        aria-label={spreadIndex >= TOTAL_SPREADS - 1 ? 'Close to back cover' : 'Turn to next spread'}
        data-cursor="Turn"
        className="hidden xl:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full border border-[#DFBE76]/40 bg-[#0A261D]/88 text-[#F5EFE0] hover:border-[#DFBE76] hover:bg-[#144B36] hover:scale-105 active:scale-95 transition-all disabled:opacity-40"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Large stitched leather passport frame with gentle cursor-reactive 3D tilt */}
      <div
        onPointerMove={handleBookPointerMove}
        onPointerLeave={handleBookPointerLeave}
        onPointerDown={handleBookPointerDown}
        onPointerUp={handleBookPointerUp}
        style={tiltStyle}
        className="passport-leather relative rounded-[24px] p-2.5 sm:p-3.5 w-[min(93vw,1220px)] h-[min(82dvh,725px)] will-change-transform"
      >
        <div aria-hidden="true" className="book-edge-left absolute top-5 bottom-5 left-1.5 w-2.5 rounded-l-sm opacity-95" />
        <div aria-hidden="true" className="book-edge-right absolute top-5 bottom-5 right-1.5 w-2.5 rounded-r-sm opacity-95" />

        {/* Two-page spread interior */}
        <div className="book-perspective relative grid grid-cols-2 h-full w-full rounded-[10px] overflow-hidden shadow-inner">
          <div className="relative h-full w-full overflow-hidden border-r border-[#2B2214]/25">
            {baseLeftNode}
            {/* Interactive curved bottom-left dog-ear corner peel */}
            {!flip && (
              <button
                type="button"
                onClick={() => triggerDesktopFlip(prevTarget)}
                aria-label="Peel corner to turn back"
                title="Click to turn back"
                data-cursor="Peel"
                className="corner-peel-left absolute bottom-0 left-0 z-30 opacity-85 hover:opacity-100"
              />
            )}
          </div>

          <div className="relative h-full w-full overflow-hidden">
            {baseRightNode}
            {/* Interactive curved bottom-right dog-ear corner peel */}
            {!flip && (
              <button
                type="button"
                onClick={() => triggerDesktopFlip(nextTarget)}
                aria-label="Peel corner to turn page"
                title="Click to turn page"
                data-cursor="Peel"
                className="corner-peel-right absolute bottom-0 right-0 z-30 opacity-85 hover:opacity-100"
              />
            )}
          </div>

          {/* Realistic dark stitched center spine shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-7 z-20"
            style={{
              background:
                'linear-gradient(90deg, rgba(25,20,12,0) 0%, rgba(25,20,12,0.18) 42%, rgba(25,20,12,0.38) 50%, rgba(25,20,12,0.18) 58%, rgba(25,20,12,0) 100%)',
            }}
          />

          {/* Sweeping cast shadow + arched ribbon shadow beneath the curved turning page */}
          {flip && (
            <>
              <div
                aria-hidden="true"
                className="flip-shadow-active pointer-events-none absolute inset-0 z-30 bg-[#1B140C]"
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 left-1/4 w-1/2 z-30 blur-xl bg-gradient-to-r from-transparent via-[#120C06]/65 to-transparent ${
                  flip.dir === 'forward' ? 'curl-cast-forward' : 'curl-cast-backward'
                }`}
              />
            </>
          )}

          {/* True Bowed Curved 3D Turning Leaf with Dynamic Cylindrical Shading */}
          {flip && (
            <div
              className={`absolute top-0 bottom-0 w-1/2 z-40 pointer-events-none ${
                flip.dir === 'forward' ? 'left-1/2 flip-leaf-forward' : 'left-0 flip-leaf-backward'
              }`}
            >
              <div className="flip-face absolute inset-0 overflow-hidden bg-[#F5EFE0] shadow-2xl">
                {leafFrontNode}
                {/* Curved paper cylinder shading wrapping light over the bend */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      flip.dir === 'forward'
                        ? 'linear-gradient(90deg, rgba(28,20,12,0.22) 0%, rgba(255,252,244,0.18) 28%, rgba(255,255,255,0.42) 52%, rgba(30,22,12,0.18) 88%, rgba(20,14,8,0.34) 100%)'
                        : 'linear-gradient(270deg, rgba(28,20,12,0.22) 0%, rgba(255,252,244,0.18) 28%, rgba(255,255,255,0.42) 52%, rgba(30,22,12,0.18) 88%, rgba(20,14,8,0.34) 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/55 to-black/20 ${
                    flip.dir === 'forward' ? 'leaf-sheen-forward' : 'leaf-sheen-backward'
                  }`}
                />
              </div>

              <div className="flip-face flip-face-back absolute inset-0 overflow-hidden bg-[#F5EFE0] shadow-2xl">
                {leafBackNode}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      flip.dir === 'forward'
                        ? 'linear-gradient(270deg, rgba(28,20,12,0.22) 0%, rgba(255,252,244,0.18) 28%, rgba(255,255,255,0.42) 52%, rgba(30,22,12,0.18) 88%, rgba(20,14,8,0.34) 100%)'
                        : 'linear-gradient(90deg, rgba(28,20,12,0.22) 0%, rgba(255,252,244,0.18) 28%, rgba(255,255,255,0.42) 52%, rgba(30,22,12,0.18) 88%, rgba(20,14,8,0.34) 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-white/55 to-black/20 ${
                    flip.dir === 'forward' ? 'leaf-sheen-forward' : 'leaf-sheen-backward'
                  }`}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { PassportCover } from './PassportCover';
import { type LabState, type PassportBookStateProps, renderPassportPage } from './PassportPages';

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
const FLIP_MS = 760;

/**
 * Physical 3D Passport Book supporting true two-page cream parchment spreads with
 * a rotating 3D leaf & sweeping spine shadow on desktop, plus single-page flip on mobile.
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
  const prevMobilePageRef = useRef<number>(mobilePageIndex);
  const timerRef = useRef<number | null>(null);
  const lastFlipReqRef = useRef<number>(0);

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
      onTurnSpread(target);
      return;
    }

    const dir: 'forward' | 'backward' = target > spreadIndex ? 'forward' : 'backward';
    soundEngine.playPageTurn(dir === 'forward' ? 1 : -1);
    setFlip({ dir, fromSpread: spreadIndex, toSpread: target });

    timerRef.current = window.setTimeout(() => {
      onTurnSpread(target);
      setFlip(null);
      soundEngine.playStampThump();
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

  // Closed Front Cover
  if (mode === 'cover') {
    return (
      <div className="book-perspective relative flex items-center justify-center">
        <div className="relative w-[min(90vw,440px)] h-[min(76dvh,610px)]">
          {/* Subtle stacked cream page edges visible on right edge of closed passport */}
          <div
            aria-hidden="true"
            className="book-edge-right absolute top-3 bottom-3 -right-2.5 w-3 rounded-r-[4px] shadow-md"
          />
          <PassportCover side="front" onAction={onOpenFromCover} />
        </div>
      </div>
    );
  }

  // Closed Back Leather Cover
  if (mode === 'back') {
    return (
      <div className="book-perspective relative flex items-center justify-center">
        <div className="relative w-[min(90vw,440px)] h-[min(76dvh,610px)]">
          <div
            aria-hidden="true"
            className="book-edge-left absolute top-3 bottom-3 -left-2.5 w-3 rounded-l-[4px] shadow-md"
          />
          <PassportCover side="back" onAction={onReopenFromBack} />
        </div>
      </div>
    );
  }

  // Mobile Single-Page Passport View
  if (!isDesktop) {
    const canPrev = true;
    const canNext = true;
    const pageContent = renderPassportPage(mobilePageIndex, lab, handlers);

    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="passport-leather rounded-2xl p-2 sm:p-2.5 w-[min(94vw,430px)] h-[min(73dvh,590px)]">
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
            disabled={!canPrev}
            onClick={() => onTurnMobilePage(mobilePageIndex <= 0 ? 'cover' : mobilePageIndex - 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#DFBE76]/35 bg-[#0C3526]/90 text-xs font-mono text-[#F5EFE0] whitespace-nowrap"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>{mobilePageIndex <= 0 ? 'Cover' : 'Prev'}</span>
          </button>
          <span className="font-mono text-[11px] tabular-nums text-[#E8CF92]/90">
            {String(mobilePageIndex + 1).padStart(2, '0')} / {TOTAL_PAGES}
          </span>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onTurnMobilePage(mobilePageIndex >= TOTAL_PAGES - 1 ? 'back' : mobilePageIndex + 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#DFBE76]/35 bg-[#0C3526]/90 text-xs font-mono text-[#F5EFE0] whitespace-nowrap"
          >
            <span>{mobilePageIndex >= TOTAL_PAGES - 1 ? 'Back' : 'Next'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Desktop Two-Page Open Spread with True 3D Page-Curl Flip Overlay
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
    baseLeftNode = renderPassportPage(spreadIndex * 2, lab, handlers);
    baseRightNode = renderPassportPage(spreadIndex * 2 + 1, lab, handlers);
  }

  const prevTarget: number | 'cover' = spreadIndex === 0 ? 'cover' : spreadIndex - 1;
  const nextTarget: number | 'back' = spreadIndex >= TOTAL_SPREADS - 1 ? 'back' : spreadIndex + 1;

  return (
    <div className="book-perspective relative flex items-center justify-center w-full px-4">
      {/* Subtle desk-edge navigation chevrons */}
      <button
        type="button"
        onClick={() => triggerDesktopFlip(prevTarget)}
        disabled={!!flip}
        aria-label={spreadIndex === 0 ? 'Close to front cover' : 'Turn to previous spread'}
        data-cursor="Prev"
        className="hidden xl:flex absolute left-6 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full border border-[#DFBE76]/35 bg-[#0C3526]/90 text-[#F5EFE0] hover:border-[#DFBE76]/75 hover:bg-[#144B36] transition-colors disabled:opacity-40"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => triggerDesktopFlip(nextTarget)}
        disabled={!!flip}
        aria-label={spreadIndex >= TOTAL_SPREADS - 1 ? 'Close to back cover' : 'Turn to next spread'}
        data-cursor="Turn"
        className="hidden xl:flex absolute right-6 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full border border-[#DFBE76]/35 bg-[#0C3526]/90 text-[#F5EFE0] hover:border-[#DFBE76]/75 hover:bg-[#144B36] transition-colors disabled:opacity-40"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Leather outer binding shell — generously proportioned so large editorial type breathes */}
      <div className="passport-leather relative rounded-[22px] p-2.5 sm:p-3.5 w-[min(89vw,1060px)] h-[min(78dvh,645px)]">
        {/* Stacked parchment edges showing physical thickness */}
        <div aria-hidden="true" className="book-edge-left absolute top-5 bottom-5 left-1.5 w-2 rounded-l-sm opacity-90" />
        <div aria-hidden="true" className="book-edge-right absolute top-5 bottom-5 right-1.5 w-2 rounded-r-sm opacity-90" />

        {/* Two-page spread interior */}
        <div className="book-perspective relative grid grid-cols-2 h-full w-full rounded-[10px] overflow-hidden shadow-inner">
          {/* Base Left Page */}
          <div className="relative h-full w-full overflow-hidden border-r border-[#2B2214]/25">
            {baseLeftNode}
            {/* Subtle bottom-left corner curl affordance */}
            {!flip && (
              <button
                type="button"
                onClick={() => triggerDesktopFlip(prevTarget)}
                aria-label="Turn page back"
                data-cursor="Prev"
                className="absolute bottom-2 left-2 z-30 inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono text-[#656054] hover:text-[#B63D2E] hover:bg-[#E6DAC0]/80 transition-colors"
              >
                <ChevronLeft className="h-3 w-3" />
                <span>{spreadIndex === 0 ? 'Cover' : 'Prev'}</span>
              </button>
            )}
          </div>

          {/* Base Right Page */}
          <div className="relative h-full w-full overflow-hidden">
            {baseRightNode}
            {/* Subtle bottom-right corner curl affordance */}
            {!flip && (
              <button
                type="button"
                onClick={() => triggerDesktopFlip(nextTarget)}
                aria-label="Turn page forward"
                data-cursor="Turn"
                className="absolute bottom-2 right-2 z-30 inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono text-[#656054] hover:text-[#B63D2E] hover:bg-[#E6DAC0]/80 transition-colors"
              >
                <span>{spreadIndex >= TOTAL_SPREADS - 1 ? 'Back Cover' : 'Turn Page'}</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Realistic dark stitched center spine shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 z-20"
            style={{
              background:
                'linear-gradient(90deg, rgba(25,20,12,0) 0%, rgba(25,20,12,0.18) 45%, rgba(25,20,12,0.34) 50%, rgba(25,20,12,0.18) 55%, rgba(25,20,12,0) 100%)',
            }}
          />

          {/* Sweeping cast shadow overlay while a leaf curls */}
          {flip && (
            <div
              aria-hidden="true"
              className="flip-shadow-active pointer-events-none absolute inset-0 z-30 bg-[#1B140C]"
            />
          )}

          {/* True 3D Rotating Turning Leaf */}
          {flip && (
            <div
              className={`absolute top-0 bottom-0 w-1/2 z-40 pointer-events-none ${
                flip.dir === 'forward' ? 'left-1/2 flip-leaf-forward' : 'left-0 flip-leaf-backward'
              }`}
            >
              <div className="flip-face absolute inset-0 overflow-hidden bg-[#F5EFE0] shadow-2xl">
                {leafFrontNode}
              </div>
              <div className="flip-face flip-face-back absolute inset-0 overflow-hidden bg-[#F5EFE0] shadow-2xl">
                {leafBackNode}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

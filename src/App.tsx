import {
  BookOpen,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { DraftingDeskBackdrop } from './components/DraftingDeskBackdrop';
import { type BookMode, PassportBook } from './components/PassportBook';
import { SPREAD_META, usePassportLabState } from './components/PassportPages';
import { ProjectLightbox } from './components/ProjectLightbox';
import { RoyalPenInkCanvas } from './components/RoyalPenInkCanvas';
import { StickerLayer } from './components/StickerLayer';
import { PROFILE, type ProjectItem } from './data/portfolio';

const TOTAL_SPREADS = SPREAD_META.length;
const TOTAL_PAGES = TOTAL_SPREADS * 2;

export default function App() {
  const [mode, setMode] = useState<BookMode>('cover');
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [mobilePageIndex, setMobilePageIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [audioOn, setAudioOn] = useState(false);
  const [stickersVisible, setStickersVisible] = useState(true);
  const [stickerResetCount, setStickerResetCount] = useState(0);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [flipRequest, setFlipRequest] = useState<{ id: number; dir: 'next' | 'prev' } | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const wheelLockRef = useRef<number>(0);
  const flipSeqRef = useRef<number>(0);
  const lab = usePassportLabState();

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Auto-unlock crisp page-flip sound on first pointer/key gesture unless the user mutes it
  useEffect(() => {
    const unlock = async () => {
      const active = await soundEngine.unlockOnGesture();
      if (active) setAudioOn(true);
    };
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });
    window.addEventListener('keydown', unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    return () => {
      soundEngine.dispose();
    };
  }, []);

  const openFromCover = useCallback(() => {
    soundEngine.unlockOnGesture().then((ok) => {
      if (ok) setAudioOn(true);
      soundEngine.playCoverFlip(true);
    });
    setSpreadIndex(0);
    setMobilePageIndex(0);
    setMode('open');
  }, []);

  const reopenFromBack = useCallback(() => {
    soundEngine.playCoverFlip(true);
    setSpreadIndex(0);
    setMobilePageIndex(0);
    setMode('open');
  }, []);

  const handleTurnSpread = useCallback((target: number | 'cover' | 'back') => {
    if (target === 'cover') {
      setMode('cover');
      return;
    }
    if (target === 'back') {
      setMode('back');
      return;
    }
    const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, target));
    setSpreadIndex(clamped);
    setMobilePageIndex(clamped * 2);
    setMode('open');
  }, []);

  const handleTurnMobilePage = useCallback((target: number | 'cover' | 'back') => {
    if (target === 'cover') {
      soundEngine.playCoverFlip(false);
      setMode('cover');
      return;
    }
    if (target === 'back') {
      soundEngine.playCoverFlip(false);
      setMode('back');
      return;
    }
    const clamped = Math.max(0, Math.min(TOTAL_PAGES - 1, target));
    soundEngine.playPageTurn(clamped > mobilePageIndex ? 1 : -1);
    setMobilePageIndex(clamped);
    setSpreadIndex(Math.floor(clamped / 2));
    setMode('open');
  }, [mobilePageIndex]);

  const jumpToSpread = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, idx));
    soundEngine.playPageTurn(1);
    setSpreadIndex(clamped);
    setMobilePageIndex(clamped * 2);
    setMode('open');
    setContentsOpen(false);
  }, []);

  const stepNext = useCallback(() => {
    if (mode === 'cover') {
      openFromCover();
    } else if (mode === 'open') {
      if (isDesktop) {
        flipSeqRef.current += 1;
        setFlipRequest({ id: flipSeqRef.current, dir: 'next' });
      } else {
        handleTurnMobilePage(mobilePageIndex >= TOTAL_PAGES - 1 ? 'back' : mobilePageIndex + 1);
      }
    }
  }, [handleTurnMobilePage, isDesktop, mobilePageIndex, mode, openFromCover]);

  const stepPrev = useCallback(() => {
    if (mode === 'back') {
      soundEngine.playCoverFlip(true);
      setSpreadIndex(TOTAL_SPREADS - 1);
      setMobilePageIndex(TOTAL_PAGES - 1);
      setMode('open');
    } else if (mode === 'open') {
      if (isDesktop) {
        flipSeqRef.current += 1;
        setFlipRequest({ id: flipSeqRef.current, dir: 'prev' });
      } else {
        handleTurnMobilePage(mobilePageIndex <= 0 ? 'cover' : mobilePageIndex - 1);
      }
    }
  }, [handleTurnMobilePage, isDesktop, mobilePageIndex, mode]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProject) return;
      if (e.key === 'Escape' && contentsOpen) {
        setContentsOpen(false);
        return;
      }
      if (contentsOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        stepNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        stepPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contentsOpen, selectedProject, stepNext, stepPrev]);

  // Smooth scroll-wheel / trackpad page turning — zero inner scrolling, every scroll flips a page
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (selectedProject || contentsOpen) return;
      const now = Date.now();
      if (now - wheelLockRef.current < 780) return;

      const deltaY = e.deltaY;
      const deltaX = e.deltaX;
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 24) {
        wheelLockRef.current = now;
        if (deltaX > 0) stepNext();
        else stepPrev();
        return;
      }

      if (Math.abs(deltaY) < 22) return;

      wheelLockRef.current = now;
      if (deltaY > 0) stepNext();
      else stepPrev();
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [contentsOpen, selectedProject, stepNext, stepPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t || contentsOpen || selectedProject) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        if (mode === 'cover') openFromCover();
        else if (mode === 'open') {
          handleTurnMobilePage(mobilePageIndex >= TOTAL_PAGES - 1 ? 'back' : mobilePageIndex + 1);
        }
      } else {
        if (mode === 'back') {
          setMobilePageIndex(TOTAL_PAGES - 1);
          setSpreadIndex(TOTAL_SPREADS - 1);
          setMode('open');
        } else if (mode === 'open') {
          handleTurnMobilePage(mobilePageIndex <= 0 ? 'cover' : mobilePageIndex - 1);
        }
      }
    }
  };

  const handleToggleAudio = useCallback(async () => {
    const next = await soundEngine.toggle();
    setAudioOn(next);
  }, []);

  const openProject = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
    soundEngine.playStampThump();
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
    soundEngine.playPageTurn(-1);
  }, []);

  const statusText =
    mode === 'cover'
      ? 'Front Cover'
      : mode === 'back'
        ? 'Back Cover'
        : isDesktop
          ? `Pages ${SPREAD_META[spreadIndex].pageRange} · ${SPREAD_META[spreadIndex].label}`
          : `Page ${String(mobilePageIndex + 1).padStart(2, '0')} / ${TOTAL_PAGES}`;

  return (
    <div
      className="relative h-[100dvh] w-screen overflow-hidden flex flex-col select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Dynamic drafting desk changing color per page with sliding rulers, scales & moving ink */}
      <DraftingDeskBackdrop
        mode={mode}
        spreadIndex={spreadIndex}
        mobilePageIndex={mobilePageIndex}
        isDesktop={isDesktop}
      />

      {/* Full-page royal fountain pen ink ribbon & gold nib cursor */}
      <RoyalPenInkCanvas />

      {/* Playful draggable die-cut stickers resting around the emerald felt desk */}
      <StickerLayer visible={stickersVisible} resetSignal={stickerResetCount} />

      {/* Minimal Top Bar resting quietly above the sliding brass ruler */}
      <header className="relative z-30 shrink-0 h-12 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-[#DFBE76]/15">
        <button
          type="button"
          onClick={() => {
            soundEngine.playCoverFlip(false);
            setMode('cover');
          }}
          data-cursor="Cover"
          className="font-serif text-base sm:text-lg font-medium tracking-tight text-[#F5EFE0] whitespace-nowrap shrink-0"
        >
          {PROFILE.name}
        </button>

        <p className="hidden sm:block font-mono text-[11px] tabular-nums text-[#E8CF92]/85 truncate">
          {statusText}
        </p>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setContentsOpen(true)}
            data-cursor="Contents"
            className="inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg border border-[#DFBE76]/30 bg-[#0B3123]/80 text-xs font-medium text-[#F5EFE0] hover:bg-[#144B36] transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#DFBE76]" />
            <span className="hidden sm:inline">Contents</span>
          </button>

          <button
            type="button"
            onClick={() => setStickersVisible((v) => !v)}
            title={stickersVisible ? 'Hide desk stickers' : 'Show desk stickers'}
            aria-label={stickersVisible ? 'Hide desk stickers' : 'Show desk stickers'}
            data-cursor="Stickers"
            className={`hidden md:inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              stickersVisible
                ? 'border-[#DFBE76]/45 bg-[#DFBE76]/15 text-[#F5EFE0]'
                : 'border-[#DFBE76]/20 bg-[#0B3123]/70 text-[#E8CF92]/70'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#DFBE76]" />
            <span>Stickers</span>
          </button>

          {stickersVisible && (
            <button
              type="button"
              onClick={() => setStickerResetCount((c) => c + 1)}
              title="Reset sticker positions"
              aria-label="Reset sticker positions"
              data-cursor="Reset"
              className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFBE76]/25 bg-[#0B3123]/70 text-[#E8CF92]/80 hover:bg-[#144B36] transition-colors shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioOn ? 'Mute page-flip sound effects' : 'Enable page-flip sound effects'}
            title={audioOn ? 'Mute flip sounds' : 'Enable flip sounds'}
            data-cursor={audioOn ? 'Mute' : 'Sound'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFBE76]/30 bg-[#0B3123]/80 text-[#F5EFE0] hover:bg-[#144B36] transition-colors shrink-0"
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5 text-[#DFBE76]" /> : <VolumeX className="h-3.5 w-3.5 opacity-80" />}
          </button>
        </div>
      </header>

      {/* Main Centered Large Physical Passport Book */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center py-2 sm:py-3">
        <PassportBook
          mode={mode}
          spreadIndex={spreadIndex}
          mobilePageIndex={mobilePageIndex}
          isDesktop={isDesktop}
          lab={lab}
          handlers={{
            onOpenProject: openProject,
            onJumpToCover: () => {
              soundEngine.playCoverFlip(false);
              setMode('cover');
            },
            onOpenIndex: () => setContentsOpen(true),
          }}
          onOpenFromCover={openFromCover}
          onReopenFromBack={reopenFromBack}
          onTurnSpread={handleTurnSpread}
          onTurnMobilePage={handleTurnMobilePage}
          flipRequest={flipRequest}
        />
      </main>

      {/* Quiet Bottom Spread Indicator Strip */}
      <footer className="relative z-30 shrink-0 h-9 px-4 sm:px-6 flex items-center justify-center gap-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Passport spreads">
          <button
            type="button"
            onClick={() => {
              soundEngine.playCoverFlip(false);
              setMode('cover');
            }}
            aria-label="Front Cover"
            className={`h-2 rounded-full transition-all ${
              mode === 'cover' ? 'w-6 bg-[#DFBE76]' : 'w-2 bg-[#F5EFE0]/35 hover:bg-[#F5EFE0]/65'
            }`}
          />
          {SPREAD_META.map((s) => {
            const active = mode === 'open' && spreadIndex === s.index;
            return (
              <button
                key={s.index}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Pages ${s.pageRange}: ${s.label}`}
                title={`Pages ${s.pageRange} · ${s.label}`}
                onClick={() => jumpToSpread(s.index)}
                className={`h-2 rounded-full transition-all ${
                  active ? 'w-6 bg-[#DFBE76]' : 'w-2 bg-[#F5EFE0]/35 hover:bg-[#F5EFE0]/65'
                }`}
              />
            );
          })}
          <button
            type="button"
            onClick={() => {
              soundEngine.playCoverFlip(false);
              setMode('back');
            }}
            aria-label="Back Cover"
            className={`h-2 rounded-full transition-all ${
              mode === 'back' ? 'w-6 bg-[#DFBE76]' : 'w-2 bg-[#F5EFE0]/35 hover:bg-[#F5EFE0]/65'
            }`}
          />
        </div>
      </footer>

      {/* Cream Parchment Table of Contents Modal */}
      {contentsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Passport table of contents"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#051B12]/80"
          onClick={() => setContentsOpen(false)}
        >
          <div
            className="passport-paper relative w-full max-w-2xl max-h-[85vh] overflow-y-auto paper-scroll rounded-2xl border-2 border-[#191614]/25 shadow-2xl p-6 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-dashed border-[#1F2421]/25">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#B63D2E]">
                  2026 Builder Passport
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421]">
                  Table of Contents
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setContentsOpen(false)}
                aria-label="Close table of contents"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1F2421]/25 text-[#1F2421] hover:bg-[#EAE0C8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="divide-y divide-dashed divide-[#1F2421]/20">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoverFlip(false);
                  setMode('cover');
                  setContentsOpen(false);
                }}
                className="flex w-full items-baseline justify-between gap-4 py-3 text-left hover:bg-[#EAE0C8] px-2 -mx-2 rounded transition-colors"
              >
                <span className="font-serif text-base font-medium text-[#1F2421]">
                  Front Leather Cover
                </span>
                <span className="font-mono text-[11px] text-[#656054]">Cover</span>
              </button>

              {SPREAD_META.map((s) => {
                const active = mode === 'open' && spreadIndex === s.index;
                return (
                  <button
                    key={s.index}
                    type="button"
                    onClick={() => jumpToSpread(s.index)}
                    className={`flex w-full items-baseline justify-between gap-4 py-3 text-left px-2 -mx-2 rounded transition-colors ${
                      active ? 'bg-[#E6DAC0]' : 'hover:bg-[#EAE0C8]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-serif text-base font-semibold text-[#1F2421]">{s.label}</p>
                      <p className="text-xs text-[#5C584D] truncate">
                        {s.leftTitle} · {s.rightTitle}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#B63D2E] shrink-0">
                      P.{s.pageRange}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  soundEngine.playCoverFlip(false);
                  setMode('back');
                  setContentsOpen(false);
                }}
                className="flex w-full items-baseline justify-between gap-4 py-3 text-left hover:bg-[#EAE0C8] px-2 -mx-2 rounded transition-colors"
              >
                <span className="font-serif text-base font-medium text-[#1F2421]">
                  Back Leather Cover
                </span>
                <span className="font-mono text-[11px] text-[#656054]">End</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Cream Parchment Case Study Dossier Modal */}
      <ProjectLightbox project={selectedProject} onClose={closeProject} />
    </div>
  );
}

import { ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';
import { useEffect } from 'react';
import { STORY_CHAPTERS } from './AnimeStoryStage';

interface SceneDockProps {
  storyProgress: number;
  onJumpChapter: (progress: number) => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

function formatClock(progress: number): string {
  // Smoothly map scroll 0..1 across 06:15 -> 23:30
  const startMin = 6 * 60 + 15;
  const endMin = 23 * 60 + 30;
  const total = Math.round(startMin + Math.max(0, Math.min(1, progress)) * (endMin - startMin));
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function SceneDock({
  storyProgress,
  onJumpChapter,
  audioOn,
  onToggleAudio,
  collapsed,
  onToggleCollapsed,
}: SceneDockProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        onToggleCollapsed();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleCollapsed]);

  const activeChapter = STORY_CHAPTERS.reduce((best, ch) =>
    Math.abs(ch.progress - storyProgress) < Math.abs(best.progress - storyProgress) ? ch : best,
  );

  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 flex flex-col items-center max-w-[96vw]">
      <button
        type="button"
        onClick={onToggleCollapsed}
        data-cursor="Story"
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show story controls' : 'Hide story controls'}
        className="mb-1.5 flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium rounded-t-lg transition-colors whitespace-nowrap shrink-0"
        style={{
          backgroundColor: 'var(--story-header)',
          border: '1px solid var(--story-border)',
          color: 'var(--story-ink-soft)',
        }}
      >
        {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        <span className="font-mono tabular-nums">{formatClock(storyProgress)}</span>
        <span aria-hidden="true">·</span>
        <span>{activeChapter.label}</span>
      </button>

      <div
        className={`transition-all duration-200 ease-out origin-bottom ${
          collapsed ? 'pointer-events-none opacity-0 translate-y-4 h-0 overflow-hidden' : 'opacity-100 translate-y-0'
        }`}
      >
        <div
          className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-2.5 px-3 py-2 rounded-xl"
          style={{
            backgroundColor: 'var(--story-header)',
            border: '1px solid var(--story-border)',
            boxShadow: 'var(--story-shadow)',
          }}
        >
          {/* Clickable Morning-to-Midnight Chapter Scrubber */}
          <div
            className="flex items-center gap-1 p-0.5 rounded-lg"
            style={{ backgroundColor: 'var(--story-chip)' }}
            role="group"
            aria-label="Story time chapters"
          >
            {STORY_CHAPTERS.map((ch) => {
              const active = ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpChapter(ch.progress)}
                  data-cursor={ch.time}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                  style={
                    active
                      ? { backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }
                      : { color: 'var(--story-muted)' }
                  }
                >
                  {ch.label}
                </button>
              );
            })}
          </div>

          <span className="hidden sm:block h-5 w-px" style={{ backgroundColor: 'var(--story-border)' }} aria-hidden="true" />

          {/* Procedural Ambient Audio Toggle */}
          <button
            type="button"
            onClick={onToggleAudio}
            data-cursor="Sound"
            aria-pressed={audioOn}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            style={
              audioOn
                ? { backgroundColor: 'var(--story-ink)', color: 'var(--story-surface)' }
                : { backgroundColor: 'var(--story-chip)', color: 'var(--story-ink)' }
            }
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{audioOn ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

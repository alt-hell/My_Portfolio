import { STORY_CHAPTERS } from './AnimeStoryStage';

interface StoryChapterRailProps {
  storyProgress: number;
  onJumpChapter: (progress: number) => void;
}

/** Minimal vertical chapter progress rail anchored on the right edge on wide screens */
export function StoryChapterRail({ storyProgress, onJumpChapter }: StoryChapterRailProps) {
  const activeChapter = STORY_CHAPTERS.reduce((best, ch) =>
    Math.abs(ch.progress - storyProgress) < Math.abs(best.progress - storyProgress) ? ch : best,
  );

  return (
    <nav
      aria-label="Story chapters"
      className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
    >
      {STORY_CHAPTERS.map((ch) => {
        const active = ch.id === activeChapter.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => onJumpChapter(ch.progress)}
            data-cursor={ch.label}
            aria-label={`Jump to ${ch.time} ${ch.label}`}
            className="group flex items-center gap-3 py-0.5 focus-visible:outline-offset-4"
          >
            <span
              className={`text-[11px] font-mono tabular-nums transition-[opacity,transform] duration-200 whitespace-nowrap ${
                active ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 group-hover:opacity-90 group-hover:translate-x-0'
              }`}
              style={{ color: active ? 'var(--story-accent)' : 'var(--story-ink-soft)' }}
            >
              {ch.time} · {ch.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${active ? 'h-5 w-1.5' : 'h-2 w-1.5 opacity-45 group-hover:opacity-90'}`}
              style={{
                backgroundColor: active ? 'var(--story-accent)' : 'var(--story-ink)',
              }}
            />
          </button>
        );
      })}
    </nav>
  );
}

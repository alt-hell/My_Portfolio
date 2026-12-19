import { ArrowUpRight, Github, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectLightbox({ project, onClose }: ProjectLightboxProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#090D1E]/75"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl surface-plate"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b"
          style={{
            backgroundColor: 'var(--story-header)',
            borderColor: 'var(--story-border)',
          }}
        >
          <div className="flex items-center gap-2 text-xs font-mono tabular-nums min-w-0" style={{ color: 'var(--story-muted)' }}>
            <span className="truncate">{project.category}</span>
            {project.impactLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate" style={{ color: 'var(--story-accent)' }}>{project.impactLabel}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            data-cursor="Close"
            className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors shrink-0"
            style={{
              borderColor: 'var(--story-border-strong)',
              color: 'var(--story-ink)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Media Plate */}
        {project.image && !imgFailed ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A0F24]">
            <img
              src={project.image}
              alt={`${project.title} visual showcase`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div
            className="flex items-end px-6 sm:px-10 py-10 border-b"
            style={{ borderColor: 'var(--story-border)', backgroundColor: 'var(--story-chip)' }}
          >
            <p className="font-mono text-xs" style={{ color: 'var(--story-muted)' }}>{project.repoName}</p>
          </div>
        )}

        {/* Content */}
        <div className="px-6 sm:px-10 py-8 space-y-8">
          <div className="space-y-3">
            <h2 id="lightbox-title" className="text-3xl sm:text-4xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
              {project.title}
            </h2>
            <p className="text-base leading-relaxed max-w-2xl" style={{ color: 'var(--story-ink-soft)' }}>
              {project.details}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t" style={{ borderColor: 'var(--story-border)' }}>
            <div className="space-y-3">
              <h3 className="text-sm font-medium" style={{ color: 'var(--story-ink)' }}>Key Engineering Highlights</h3>
              <ul className="space-y-2.5 text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--story-accent)' }} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium" style={{ color: 'var(--story-ink)' }}>Technology Stack</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                {project.stack.join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-6 border-t" style={{ borderColor: 'var(--story-border)' }}>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="Open"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--story-accent)',
                color: 'var(--story-accent-ink)',
              }}
            >
              <Github className="h-4 w-4" />
              <span>View Repository</span>
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="Open"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                style={{
                  borderColor: 'var(--story-border-strong)',
                  color: 'var(--story-ink)',
                }}
              >
                <span>Live Demo</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

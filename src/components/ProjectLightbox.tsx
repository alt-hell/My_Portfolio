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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#090D1E]/92"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F152D] border border-[#F7F3EC]/16 shadow-[0_32px_90px_rgba(4,6,18,0.82)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#0F152D]/96 border-b border-[#F7F3EC]/12">
          <div className="flex items-center gap-2 text-xs text-[#C6C2D4] font-mono tabular-nums min-w-0">
            <span className="truncate">{project.category}</span>
            {project.impactLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#FF7A59] truncate">{project.impactLabel}</span>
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
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F7F3EC]/20 text-[#F7F3EC] hover:border-[#FF7A59] hover:text-[#FF7A59] transition-colors shrink-0"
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
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F152D] via-transparent to-transparent opacity-82" />
          </div>
        ) : (
          <div
            className="flex items-end px-6 sm:px-10 py-10 border-b border-[#F7F3EC]/12"
            style={{
              background:
                'radial-gradient(circle at 80% 25%, rgba(255, 122, 89, 0.2), transparent 52%), #0B1022',
            }}
          >
            <p className="font-mono text-xs text-[#C6C2D4]">{project.repoName}</p>
          </div>
        )}

        {/* Content */}
        <div className="px-6 sm:px-10 py-8 space-y-8">
          <div className="space-y-3">
            <h2 id="lightbox-title" className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#F7F3EC]">
              {project.title}
            </h2>
            <p className="text-base leading-relaxed text-[#E3E0EA] max-w-2xl">{project.details}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#F7F3EC]/12">
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-[#F7F3EC]">Key Engineering Highlights</h3>
              <ul className="space-y-2.5 text-sm text-[#D6D2E0] leading-relaxed">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 rounded-full bg-[#FF7A59] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-[#F7F3EC]">Technology Stack</h3>
              <p className="text-sm text-[#D6D2E0] leading-relaxed">{project.stack.join(' · ')}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-[#F7F3EC]/12">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="Open"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#F7F3EC] text-[#0B1022] hover:bg-[#FF7A59] hover:text-[#0B1022] transition-colors whitespace-nowrap shrink-0"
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
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-[#F7F3EC]/24 text-[#F7F3EC] hover:border-[#FF7A59] hover:text-[#FF7A59] transition-colors whitespace-nowrap shrink-0"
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

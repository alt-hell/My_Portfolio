import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  ARCHIVE_PROJECTS,
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  FEATURED_PROJECTS,
  HERO_METRICS,
  MARQUEE_TERMS,
  PROFILE,
  type ProjectCategory,
  type ProjectItem,
  ROADMAP_PILLARS,
  TECH_GROUPS,
} from '../data/portfolio';
import { downloadBuilderPassportPng } from '../utils/exportPassportPng';
import { BuilderPassportCard } from './BuilderPassportCard';
import { WrappedArchitectureLab } from './WrappedArchitectureLab';
import type { WrappedPalette } from './WrappedBackdrop';

export interface WrappedSlideMeta {
  id: string;
  label: string;
  kicker: string;
  palette: WrappedPalette;
}

export const WRAPPED_SLIDES: WrappedSlideMeta[] = [
  {
    id: 'passport',
    label: 'Builder Passport',
    kicker: '01 · Welcome',
    palette: {
      bg: '#070910',
      glowA: '#4F8CFF',
      glowB: '#8B5CF6',
      accent: '#6EA8FE',
      accentSoft: 'rgba(110, 168, 254, 0.16)',
      accentInk: '#070910',
    },
  },
  {
    id: 'impact',
    label: 'Headline Impact',
    kicker: '02 · Impact Recap',
    palette: {
      bg: '#070A10',
      glowA: '#10B981',
      glowB: '#3B82F6',
      accent: '#34D399',
      accentSoft: 'rgba(52, 211, 153, 0.16)',
      accentInk: '#06130E',
    },
  },
  {
    id: 'persona',
    label: 'Builder Persona',
    kicker: '03 · Manifesto & Bio',
    palette: {
      bg: '#090812',
      glowA: '#A78BFA',
      glowB: '#F472B6',
      accent: '#C4B5FD',
      accentSoft: 'rgba(196, 181, 253, 0.16)',
      accentInk: '#0C0818',
    },
  },
  {
    id: 'sentine-vision',
    label: 'Sentine Vision',
    kicker: '04 · Flagship 01 / 04',
    palette: {
      bg: '#090A12',
      glowA: '#F59E0B',
      glowB: '#3B82F6',
      accent: '#FBBF24',
      accentSoft: 'rgba(251, 191, 36, 0.16)',
      accentInk: '#140E02',
    },
  },
  {
    id: 'dl-cv-studio',
    label: 'Deep Learning & CV Studio',
    kicker: '05 · Flagship 02 / 04',
    palette: {
      bg: '#060B12',
      glowA: '#06B6D4',
      glowB: '#3B82F6',
      accent: '#22D3EE',
      accentSoft: 'rgba(34, 211, 238, 0.16)',
      accentInk: '#041216',
    },
  },
  {
    id: 'aceify',
    label: 'Aceify',
    kicker: '06 · Flagship 03 / 04',
    palette: {
      bg: '#0D080B',
      glowA: '#FB7185',
      glowB: '#F59E0B',
      accent: '#FB923C',
      accentSoft: 'rgba(251, 146, 60, 0.16)',
      accentInk: '#180B04',
    },
  },
  {
    id: 'interview-iq',
    label: 'InterviewIQ',
    kicker: '07 · Flagship 04 / 04',
    palette: {
      bg: '#070914',
      glowA: '#6366F1',
      glowB: '#EC4899',
      accent: '#A5B4FC',
      accentSoft: 'rgba(165, 180, 252, 0.16)',
      accentInk: '#080B1A',
    },
  },
  {
    id: 'architecture',
    label: 'Architecture Lab',
    kicker: '08 · Deep Dive',
    palette: {
      bg: '#070B10',
      glowA: '#34D399',
      glowB: '#06B6D4',
      accent: '#34D399',
      accentSoft: 'rgba(52, 211, 153, 0.16)',
      accentInk: '#06130E',
    },
  },
  {
    id: 'archive',
    label: 'Project Vault',
    kicker: '09 · All 10 Archive Systems',
    palette: {
      bg: '#080912',
      glowA: '#60A5FA',
      glowB: '#A78BFA',
      accent: '#93C5FD',
      accentSoft: 'rgba(147, 197, 253, 0.16)',
      accentInk: '#070E1A',
    },
  },
  {
    id: 'passport-stamps',
    label: 'Career & Education',
    kicker: '10 · Experience Stamps',
    palette: {
      bg: '#0A0910',
      glowA: '#F59E0B',
      glowB: '#A78BFA',
      accent: '#FCD34D',
      accentSoft: 'rgba(252, 211, 77, 0.15)',
      accentInk: '#161002',
    },
  },
  {
    id: 'stack',
    label: 'Technical Universe',
    kicker: '11 · Stack DNA',
    palette: {
      bg: '#060A12',
      glowA: '#38BDF8',
      glowB: '#818CF8',
      accent: '#38BDF8',
      accentSoft: 'rgba(56, 189, 248, 0.16)',
      accentInk: '#04111A',
    },
  },
  {
    id: 'finale',
    label: 'Share & Hire',
    kicker: '12 · Your Passport Summary',
    palette: {
      bg: '#070910',
      glowA: '#6EA8FE',
      glowB: '#34D399',
      accent: '#6EA8FE',
      accentSoft: 'rgba(110, 168, 254, 0.16)',
      accentInk: '#070910',
    },
  },
];

const CATEGORIES: ProjectCategory[] = ['All', 'AI & Vision', 'Data & ML', 'Full-Stack', 'SQL & BI'];

interface SlideProps {
  slideId: string;
  onNext: () => void;
  onJump: (index: number) => void;
  onOpenProject: (project: ProjectItem) => void;
}

function FeaturedProjectSlide({
  project,
  indexLabel,
  onOpenProject,
  onNext,
}: {
  project: ProjectItem;
  indexLabel: string;
  onOpenProject: (project: ProjectItem) => void;
  onNext: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      {/* Media frame with Pinterest anime artwork */}
      <div className="lg:col-span-6 space-y-3 wrapped-rise">
        <button
          type="button"
          onClick={() => onOpenProject(project)}
          data-cursor="Expand"
          className="group relative block w-full overflow-hidden rounded-3xl border border-white/15 bg-[#0D1322] shadow-2xl text-left"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            {project.image && !imgFailed ? (
              <img
                src={project.image}
                alt={`${project.title} anime scenery artwork`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg font-medium text-[#C7CEE0]">
                {project.title}
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070910]/85 via-[#070910]/30 to-transparent"
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 font-mono text-xs text-[#E2E8F0]">
              <span>{project.impactLabel || project.language}</span>
              <span>{project.year}</span>
            </div>
          </div>
        </button>
      </div>

      {/* Rich Wrapped Details */}
      <div className="lg:col-span-6 space-y-6 wrapped-rise" style={{ animationDelay: '90ms' }}>
        <div className="space-y-2.5">
          <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
            {indexLabel} · {project.category} · {project.language}
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05] text-[#F5F7FA]">
            {project.title}
          </h2>
          <p className="text-base leading-relaxed text-[#C7CEE0]">{project.summary}</p>
        </div>

        <p className="text-sm leading-relaxed text-[#9BA5BE]">{project.details}</p>

        <ul className="space-y-2 pt-3 border-t border-white/10 text-sm text-[#DCE3F2]">
          {project.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--story-accent)' }}
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="font-mono text-xs text-[#8C96B2]">{project.stack.join(' · ')}</p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => soundEngine.playClick()}
            data-cursor="Source"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }}
          >
            <Github className="h-4 w-4" />
            <span>View Source</span>
          </a>
          <button
            type="button"
            onClick={() => onOpenProject(project)}
            data-cursor="Case Study"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-white/20 text-[#F5F7FA] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Full Case Study</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            data-cursor="Next"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-mono text-[#9BA5BE] hover:text-[#F5F7FA] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Next Slide</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function ArchiveVaultSlide({ onOpenProject }: { onOpenProject: (project: ProjectItem) => void }) {
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [includeFeatured, setIncludeFeatured] = useState(false);

  const items = useMemo(() => {
    const pool = includeFeatured ? [...FEATURED_PROJECTS, ...ARCHIVE_PROJECTS] : ARCHIVE_PROJECTS;
    if (category === 'All') return pool;
    return pool.filter((p) => p.category === category);
  }, [category, includeFeatured]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
            Complete Systems &amp; Research Vault
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA]">
            Every system shipped, indexed.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl border"
            style={{ backgroundColor: 'var(--story-chip)', borderColor: 'var(--story-border)' }}
            role="tablist"
            aria-label="Filter projects by category"
          >
            {CATEGORIES.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(item);
                    soundEngine.playFilterSwitch();
                  }}
                  data-cursor="Filter"
                  className="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                  style={
                    active
                      ? { backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }
                      : { color: '#9BA5BE' }
                  }
                >
                  {item}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setIncludeFeatured((v) => !v);
              soundEngine.playFilterSwitch();
            }}
            className="px-3 py-2 text-xs font-mono rounded-xl border border-white/15 text-[#C7CEE0] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
          >
            {includeFeatured ? 'Archive Only' : 'Include Flagship'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl surface-plate px-5 sm:px-7 divide-y divide-white/10">
        {items.length === 0 ? (
          <p className="py-12 text-sm text-[#8C96B2]">No systems match this category filter.</p>
        ) : (
          items.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project)}
              data-cursor="Open"
              className="group grid w-full grid-cols-1 md:grid-cols-12 items-baseline gap-2 md:gap-5 py-4 text-left hover:bg-white/[0.025] px-2 -mx-2 rounded-lg transition-colors"
            >
              <span className="md:col-span-4 flex items-baseline gap-3 min-w-0">
                <span className="font-mono text-[11px] tabular-nums text-[#8C96B2] shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm sm:text-base font-medium text-[#F5F7FA] truncate">
                  {project.title}
                </span>
              </span>
              <span className="md:col-span-5 text-xs sm:text-sm text-[#9BA5BE] line-clamp-1">
                {project.summary}
              </span>
              <span className="md:col-span-3 flex items-center md:justify-end gap-2 font-mono text-[11px] tabular-nums text-[#C7CEE0] whitespace-nowrap">
                <span className="truncate">{project.impactLabel || project.language}</span>
                {project.liveUrl && (
                  <ExternalLink className="h-3 w-3 shrink-0" style={{ color: 'var(--story-accent)' }} />
                )}
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--story-accent)' }} />
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

function FinalePassportSlide({ onReplay }: { onReplay: () => void }) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      soundEngine.playClick();
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    soundEngine.playClick();
    try {
      await downloadBuilderPassportPng();
    } finally {
      window.setTimeout(() => setDownloading(false), 600);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      <div className="lg:col-span-7 space-y-7 wrapped-rise">
        <div className="space-y-4">
          <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
            Builder Passport Complete · {PROFILE.availability}
          </p>
          <h2 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.03] text-[#F5F7FA]">
            Ready to build{' '}
            <span className="font-serif italic font-normal" style={{ color: 'var(--story-accent)' }}>
              high-impact
            </span>{' '}
            AI systems together?
          </h2>
          <p className="text-base sm:text-lg leading-relaxed max-w-xl text-[#C7CEE0]">
            Available for Data Scientist, AI/ML Engineer, and Applied GenAI roles—plus technical workshops and consulting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            data-cursor="Copy"
            className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-medium rounded-xl transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
            <span>{copied ? 'Email Copied' : PROFILE.email}</span>
            {!copied && <Copy className="h-3.5 w-3.5 opacity-75" />}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            data-cursor="Save PNG"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-xl border border-white/20 text-[#F5F7FA] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>{downloading ? 'Saving Card...' : 'Download Passport PNG'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => soundEngine.playClick()}
            data-cursor="LinkedIn"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-white/15 bg-white/[0.04] text-[#F5F7FA] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
          >
            <Linkedin className="h-4 w-4" />
            <span>LinkedIn</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => soundEngine.playClick()}
            data-cursor="GitHub"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-white/15 bg-white/[0.04] text-[#F5F7FA] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
          >
            <Github className="h-4 w-4" />
            <span>GitHub</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onReplay}
            data-cursor="Replay"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl text-[#9BA5BE] hover:text-[#F5F7FA] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay Wrapped</span>
          </button>
        </div>

        <footer className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8C96B2]">
          <p>&copy; {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}</p>
          <p>Learn deeply. Build boldly. Share generously.</p>
        </footer>
      </div>

      <div className="lg:col-span-5 flex lg:justify-end wrapped-rise" style={{ animationDelay: '100ms' }}>
        <BuilderPassportCard compact className="w-full max-w-[390px]" />
      </div>
    </div>
  );
}

export function WrappedSlideContent({ slideId, onNext, onJump, onOpenProject }: SlideProps) {
  switch (slideId) {
    case 'passport':
      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-7 wrapped-rise">
            <p className="font-mono text-xs tracking-[0.04em]" style={{ color: 'var(--story-accent)' }}>
              2026 Portfolio Wrapped · {PROFILE.location}
            </p>
            <h1 className="text-[clamp(2.6rem,5.2vw,4.7rem)] font-semibold leading-[1.01] tracking-[-0.03em] text-[#F5F7FA]">
              Turning raw data into{' '}
              <span className="font-serif italic font-normal" style={{ color: 'var(--story-accent)' }}>
                measurable
              </span>{' '}
              intelligence.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed max-w-xl text-[#C7CEE0]">
              {PROFILE.heroLead}
            </p>
            <p className="text-xs font-mono text-[#8C96B2]">
              {PROFILE.availability}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onNext}
                data-cursor="Start"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium rounded-xl transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{ backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }}
              >
                <span>Open My Wrapped</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onJump(8)}
                data-cursor="Vault"
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium rounded-xl border border-white/20 text-[#F5F7FA] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Jump to All Projects</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end wrapped-rise" style={{ animationDelay: '100ms' }}>
            <BuilderPassportCard className="w-full max-w-[395px]" />
          </div>
        </div>
      );

    case 'impact':
      return (
        <div className="space-y-10">
          <div className="max-w-2xl space-y-3 wrapped-rise">
            <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
              Impact Highlights
            </p>
            <h2 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.04] text-[#F5F7FA]">
              Numbers that moved out of notebooks.
            </h2>
            <p className="text-base leading-relaxed text-[#C7CEE0]">
              Measured outcomes delivered across Sophos Knowledge Services, Red &amp; White Skill Education, and end-to-end applied AI systems.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HERO_METRICS.map((metric, idx) => (
              <div
                key={metric.label}
                className="rounded-3xl surface-plate p-7 space-y-3 wrapped-rise"
                style={{ animationDelay: `${idx * 70}ms` }}
              >
                <p className="font-mono text-[11px] text-[#8C96B2]">0{idx + 1}</p>
                <p
                  className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums"
                  style={{ color: idx % 2 === 0 ? 'var(--story-accent)' : '#F5F7FA' }}
                >
                  {metric.value}
                </p>
                <p className="text-sm leading-snug text-[#C7CEE0]">{metric.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl reading-panel p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 wrapped-rise" style={{ animationDelay: '300ms' }}>
            <p className="text-sm leading-relaxed text-[#C7CEE0] max-w-2xl">
              Replacing manual spreadsheet workflows and mean/median imputation with trained-model pipelines lifted accuracy by 12–15% while cutting analyst setup time by 4+ hours per workflow.
            </p>
            <button
              type="button"
              onClick={onNext}
              data-cursor="Next"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl border border-white/20 text-[#F5F7FA] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <span>Meet the Builder</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      );

    case 'persona':
      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex flex-col items-start lg:items-center text-left lg:text-center gap-6 wrapped-rise">
            <div className="relative flex h-56 w-56 sm:h-64 sm:w-64 items-center justify-center rounded-full border border-white/15 bg-white/[0.025]">
              <div
                aria-hidden="true"
                className="wrapped-stamp-ring absolute inset-3 rounded-full border border-dashed"
                style={{ borderColor: 'var(--story-accent)' }}
              />
              <div className="space-y-1.5 px-6">
                <p className="font-mono text-[11px] text-[#8C96B2]">Builder Archetype</p>
                <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F7FA]">
                  Systems Architect &amp; Educator
                </p>
                <p className="font-mono text-[11px]" style={{ color: 'var(--story-accent)' }}>
                  {PROFILE.experience} · {PROFILE.education}
                </p>
              </div>
            </div>
            <p className="font-mono text-xs text-[#8C96B2]">
              {PROFILE.organization} · {PROFILE.location}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6 rounded-3xl reading-panel p-7 sm:p-10 wrapped-rise" style={{ animationDelay: '90ms' }}>
            <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
              Manifesto &amp; Practice
            </p>
            <blockquote className="font-serif italic text-3xl sm:text-4xl leading-snug text-[#F5F7FA]">
              &ldquo;{PROFILE.manifesto}&rdquo;
            </blockquote>
            <div className="space-y-4 pt-4 border-t border-white/10 text-sm sm:text-base leading-relaxed text-[#C7CEE0]">
              {PROFILE.aboutParagraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      );

    case 'sentine-vision':
      return (
        <FeaturedProjectSlide
          project={FEATURED_PROJECTS[0]}
          indexLabel="Flagship 01 of 04"
          onOpenProject={onOpenProject}
          onNext={onNext}
        />
      );

    case 'dl-cv-studio':
      return (
        <FeaturedProjectSlide
          project={FEATURED_PROJECTS[1]}
          indexLabel="Flagship 02 of 04"
          onOpenProject={onOpenProject}
          onNext={onNext}
        />
      );

    case 'aceify':
      return (
        <FeaturedProjectSlide
          project={FEATURED_PROJECTS[2]}
          indexLabel="Flagship 03 of 04"
          onOpenProject={onOpenProject}
          onNext={onNext}
        />
      );

    case 'interview-iq':
      return (
        <FeaturedProjectSlide
          project={FEATURED_PROJECTS[3]}
          indexLabel="Flagship 04 of 04"
          onOpenProject={onOpenProject}
          onNext={onNext}
        />
      );

    case 'architecture':
      return <WrappedArchitectureLab />;

    case 'archive':
      return <ArchiveVaultSlide onOpenProject={onOpenProject} />;

    case 'passport-stamps':
      return (
        <div className="space-y-7">
          <div className="space-y-2 wrapped-rise">
            <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
              Career &amp; Education Passport Stamps
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA]">
              Track record across industry and instruction.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {EXPERIENCE_ITEMS.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-2xl surface-plate p-6 sm:p-7 space-y-4 wrapped-rise"
                style={{ animationDelay: `${idx * 70}ms` }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <h3 className="text-xl font-semibold text-[#F5F7FA]">{exp.role}</h3>
                    <p className="text-sm text-[#9BA5BE]">{exp.organization} · {exp.location}</p>
                  </div>
                  <span className="font-mono text-xs tabular-nums" style={{ color: 'var(--story-accent)' }}>
                    {exp.period}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#E2E8F0]">{exp.summary}</p>
                <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-[#C7CEE0]">
                  {exp.achievements.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--story-accent)' }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="font-mono text-[11px] text-[#8C96B2]">{exp.stack.join(' · ')}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {EDUCATION_ITEMS.map((edu) => (
                <div key={edu.id} className="rounded-2xl reading-panel p-5 space-y-1.5">
                  <p className="font-mono text-[11px] tabular-nums text-[#8C96B2]">{edu.period}</p>
                  <h4 className="text-base font-semibold text-[#F5F7FA]">{edu.degree}</h4>
                  <p className="text-xs font-medium" style={{ color: 'var(--story-accent)' }}>{edu.institution}</p>
                  <p className="text-xs leading-relaxed text-[#9BA5BE]">{edu.note}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-6 rounded-2xl reading-panel p-5 sm:p-6 space-y-3">
              <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
                Current Research Focus
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ROADMAP_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="space-y-1">
                    <p className="font-mono text-[10px] text-[#8C96B2]">{pillar.index}</p>
                    <h4 className="text-sm font-semibold text-[#F5F7FA]">{pillar.title}</h4>
                    <p className="text-xs leading-relaxed text-[#9BA5BE]">{pillar.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    case 'stack':
      return (
        <div className="space-y-7">
          <div className="space-y-2 wrapped-rise">
            <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
              Technical Universe &amp; Stack DNA
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA]">
              Tools are the medium. Thinking is the craft.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TECH_GROUPS.map((group, idx) => {
              const barPct = Math.min(100, Math.round((group.items.length / 9) * 100));
              return (
                <div
                  key={group.index}
                  className="flex flex-col justify-between gap-4 rounded-2xl surface-plate p-6 wrapped-rise"
                  style={{ animationDelay: `${idx * 55}ms` }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span style={{ color: 'var(--story-accent)' }}>{group.index}</span>
                      <span className="text-[#8C96B2] tabular-nums">{group.items.length} tools</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#F5F7FA]">{group.title}</h3>
                    <p className="text-xs text-[#9BA5BE]">{group.caption}</p>
                    <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden pt-0">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${barPct}%`, backgroundColor: 'var(--story-accent)' }}
                      />
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#C7CEE0]">
                    {group.items.join(' · ')}
                  </p>
                </div>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="marquee-wrapper overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] py-3"
          >
            <div className="marquee-track">
              {[...MARQUEE_TERMS, ...MARQUEE_TERMS].map((term, i) => (
                <span
                  key={`${term}-${i}`}
                  className="inline-flex items-center gap-6 px-4 text-sm font-serif italic text-[#C7CEE0] whitespace-nowrap"
                >
                  <span>{term}</span>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--story-accent)' }} />
                </span>
              ))}
            </div>
          </div>
        </div>
      );

    case 'finale':
    default:
      return <FinalePassportSlide onReplay={() => onJump(0)} />;
  }
}

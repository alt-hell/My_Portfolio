import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Layers,
  Linkedin,
  Mail,
  RotateCcw,
} from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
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
import { PageSticker } from './PageSticker';
import { RoyalPenRule } from './RoyalPenRule';
import { RoyalPenSignature } from './RoyalPenSignature';
import { type StampColor, type StampShape, VintageStamp } from './VintageStamp';

export interface SpreadMeta {
  index: number;
  label: string;
  leftTitle: string;
  rightTitle: string;
  pageRange: string;
}

export const SPREAD_META: SpreadMeta[] = [
  { index: 0, label: 'Bio-Data & Impact', leftTitle: 'Official Bio-Data ID', rightTitle: 'Manifesto & Impact', pageRange: '01–02' },
  { index: 1, label: 'Flagship Visas I & II', leftTitle: 'Sentine Vision', rightTitle: 'Deep Learning & CV Studio', pageRange: '03–04' },
  { index: 2, label: 'Flagship Visas III & IV', leftTitle: 'Aceify', rightTitle: 'InterviewIQ', pageRange: '05–06' },
  { index: 3, label: 'Architecture Lab', leftTitle: 'System Blueprints', rightTitle: 'Pipeline & HTML Sheet', pageRange: '07–08' },
  { index: 4, label: 'Project Vault', leftTitle: 'Manifest Part I', rightTitle: 'Manifest Part II', pageRange: '09–10' },
  { index: 5, label: 'Career & Education', leftTitle: 'Experience Seals', rightTitle: 'Education & Research', pageRange: '11–12' },
  { index: 6, label: 'Stack & Contact', leftTitle: 'Technical Universe', rightTitle: 'Departure & Hire', pageRange: '13–14' },
];

export interface DeepDiveSpec {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  impact: string;
  challenge: string;
  solution: string;
  pipeline: string[];
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
}

export const DEEP_DIVES: DeepDiveSpec[] = [
  {
    id: 'sentine',
    index: '01',
    title: 'Sentine Vision',
    subtitle: 'CPU-only edge video intelligence',
    category: 'Edge Vision',
    impact: 'Real-time ONNX inference on CPUs',
    challenge: 'Continuous detection across camera streams saturates CPU-only hardware with latency spikes.',
    solution: 'Motion-gated frame filtering ahead of quantized YOLOv8n/YuNet ONNX models with YAML rules and FastAPI alerts.',
    pipeline: ['Motion Gate', 'ONNX YOLOv8n', 'Track', 'YAML Rules', 'Alerts'],
    stack: ['Python', 'ONNX Runtime', 'YOLOv8n', 'YuNet', 'OpenCV', 'FastAPI'],
    githubUrl: 'https://github.com/alt-hell/Sentine-Vision',
  },
  {
    id: 'skillsync',
    index: '02',
    title: 'SkillSync Resume AI',
    subtitle: 'NLP skill normalization & role match',
    category: 'Applied NLP',
    impact: '~85% accuracy across 500+ resumes',
    challenge: 'Unstructured resumes are hard to map cleanly against real technical job requirements.',
    solution: 'spaCy parser extracting 50+ normalized skills with TF-IDF similarity and XGBoost domain classification.',
    pipeline: ['Parse', 'spaCy NLP', 'TF-IDF', 'XGBoost', 'Gap Plan'],
    stack: ['Python', 'spaCy', 'XGBoost', 'FastAPI', 'MongoDB', 'React'],
    githubUrl: 'https://github.com/alt-hell/ai-resume-recommendation-system',
    liveUrl: 'https://ai-resume-recommendation-system.vercel.app',
  },
  {
    id: 'interview-iq',
    index: '03',
    title: 'InterviewIQ',
    subtitle: 'Schema-validated voice mock interviews',
    category: 'Generative AI',
    impact: '40% fewer malformed outputs (60+ tests)',
    challenge: 'Unconstrained LLM evaluation prompts break structured feedback dashboards.',
    solution: 'Strict output-schema prompting with LangChain and voice capture for deterministic scoring.',
    pipeline: ['Resume', 'Prompts', 'Voice', 'Schema Judge', 'Report'],
    stack: ['LangChain', 'LLMs', 'Prompt Eng.', 'Speech API', 'FastAPI'],
    githubUrl: 'https://github.com/alt-hell/InterviewIQ',
  },
  {
    id: 'no-code-eda',
    index: '04',
    title: 'Automated Analytics',
    subtitle: 'Self-serve platform at Sophos',
    category: 'Production ML',
    impact: '60% less effort · 12–15% accuracy lift',
    challenge: 'Analysts spent hours on repetitive data cleaning, outlier removal, and EDA notebooks.',
    solution: 'Automated EDA, visuals, and trained-model imputation saving 4+ hours per workflow.',
    pipeline: ['Ingest', 'Clean', 'Impute', 'Auto EDA', 'Forecast'],
    stack: ['Python', 'Scikit-learn', 'Pandas', 'SQL'],
    githubUrl: 'https://github.com/alt-hell/Data_Processing_Complete_Workflow',
  },
];

const CATEGORIES: ProjectCategory[] = ['All', 'AI & Vision', 'Data & ML', 'Full-Stack', 'SQL & BI'];

function buildParchmentHtmlPreview(spec: DeepDiveSpec): string {
  const pipelineHtml = spec.pipeline
    .map(
      (step, idx) =>
        `<div class="step"><span class="num">0${idx + 1}</span><span>${step}</span></div>${
          idx < spec.pipeline.length - 1 ? '<span class="arrow">&rarr;</span>' : ''
        }`,
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #F5EFE0; color: #1F2421; font-family: ui-sans-serif, system-ui, sans-serif; padding: 16px; height: 100vh; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; overflow: hidden; }
  .meta { font-size: 10px; letter-spacing: 0.08em; color: #B63D2E; font-family: ui-monospace, monospace; text-transform: uppercase; }
  h1 { font-size: 20px; font-weight: 700; margin-top: 3px; font-family: Georgia, serif; }
  .sub { font-size: 11.5px; color: #5C584D; margin-top: 2px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; border-top: 1px dashed rgba(31,36,33,0.22); padding-top: 10px; }
  h2 { font-size: 9.5px; color: #1E6B68; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 3px; font-family: ui-monospace, monospace; }
  p { font-size: 11.5px; color: #3D413C; line-height: 1.42; }
  .flow { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; padding-top: 10px; border-top: 1px dashed rgba(31,36,33,0.22); }
  .step { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; background: #EBE1CA; border-radius: 5px; font-size: 10.5px; }
  .num { color: #B63D2E; font-family: ui-monospace, monospace; font-size: 9.5px; }
  .arrow { color: #B63D2E; font-size: 11px; }
  .foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; font-size: 10px; color: #5C584D; border-top: 1px solid rgba(31,36,33,0.16); padding-top: 8px; font-family: ui-monospace, monospace; }
</style>
</head>
<body>
  <div>
    <div class="meta">${spec.index} · ${spec.category}</div>
    <h1>${spec.title}</h1>
    <div class="sub">${spec.subtitle}</div>
  </div>
  <div class="grid">
    <div><h2>Problem</h2><p>${spec.challenge}</p></div>
    <div><h2>Solution</h2><p>${spec.solution}</p></div>
  </div>
  <div class="flow">${pipelineHtml}</div>
  <div class="foot"><strong>${spec.impact}</strong><span>${spec.stack.slice(0, 4).join(' · ')}</span></div>
</body>
</html>`;
}

export interface PageTurnNav {
  onPrev?: () => void;
  prevLabel?: string;
  onNext?: () => void;
  nextLabel?: string;
  disabled?: boolean;
}

/**
 * Zero-scroll cream parchment page frame with identical aligned header, content,
 * and running footer across every single spread (no overlapping floating corner buttons).
 */
function PageShell({
  pageNumber,
  sectionLabel,
  side,
  nav,
  children,
}: {
  pageNumber: string;
  sectionLabel: string;
  side: 'left' | 'right';
  nav?: PageTurnNav;
  children: ReactNode;
}) {
  const showPrev = side === 'left' && nav?.onPrev;
  const showNext = side === 'right' && nav?.onNext;

  return (
    <div className="passport-paper relative h-full w-full flex flex-col justify-between overflow-hidden px-5 sm:px-8 py-4 sm:py-5">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-9 z-10 ${
          side === 'left' ? 'right-0 passport-page-left-shadow' : 'left-0 passport-page-right-shadow'
        }`}
      />

      {/* Uniform running header */}
      <div className="relative z-20 h-6 flex items-center justify-between gap-2 border-b border-[#1F2421]/10 pb-1.5 shrink-0">
        <span className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.15em] uppercase text-[#656054] truncate">
          {sectionLabel}
        </span>
        <span className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.14em] text-[#656054] tabular-nums shrink-0">
          P.{pageNumber}
        </span>
      </div>

      {/* Strictly non-scrolling balanced editorial viewport */}
      <div className="ink-fade-up relative z-20 flex-1 min-h-0 flex flex-col justify-between overflow-hidden py-3 sm:py-4">
        {children}
      </div>

      {/* Uniform running footer with inline Prev / Turn Page controls (clear of corner-peel dog-ears) */}
      <div
        className={`relative z-20 h-7 flex items-center justify-between gap-2 border-t border-[#1F2421]/12 pt-1.5 text-[9.5px] font-mono text-[#656054] shrink-0 ${
          side === 'left' ? 'pl-5' : 'pr-5'
        }`}
      >
        {showPrev ? (
          <button
            type="button"
            disabled={nav.disabled}
            onClick={nav.onPrev}
            data-cursor="Prev"
            aria-label="Turn to previous spread"
            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-mono text-[#4C4B42] hover:text-[#B63D2E] hover:bg-[#E6DAC0] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="h-3 w-3" />
            <span>{nav.prevLabel || 'Prev'}</span>
          </button>
        ) : (
          <span className="tabular-nums shrink-0 text-[#656054]/80">{pageNumber}</span>
        )}

        <span className="truncate text-[#656054]/75 tracking-[0.06em]">
          @{PROFILE.handle} · IND-2026
        </span>

        {showNext ? (
          <button
            type="button"
            disabled={nav.disabled}
            onClick={nav.onNext}
            data-cursor="Flip"
            aria-label="Turn to next spread"
            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-mono text-[#4C4B42] hover:text-[#B63D2E] hover:bg-[#E6DAC0] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <span>{nav.nextLabel || 'Turn Page'}</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        ) : (
          <span className="tabular-nums shrink-0 text-[#656054]/80">{pageNumber}</span>
        )}
      </div>
    </div>
  );
}

function FlagshipVisaPage({
  project,
  pageNumber,
  side,
  stamp,
  sticker,
  nav,
  onOpenProject,
}: {
  project: ProjectItem;
  pageNumber: string;
  side: 'left' | 'right';
  stamp: { top: string; center: string; bottom: string; shape: StampShape; color: StampColor; rot: number };
  sticker: { label: string; sub?: string; bg: string; fg?: string; shape?: 'pill' | 'circle' | 'ticket'; rot: number };
  nav?: PageTurnNav;
  onOpenProject: (p: ProjectItem) => void;
}) {
  return (
    <PageShell pageNumber={pageNumber} sectionLabel={`Flagship · ${project.category}`} side={side} nav={nav}>
      <div className="flex flex-col h-full justify-between gap-3">
        <div className="space-y-2.5 sm:space-y-3 min-h-0">
          <div className="flex items-start justify-between gap-2.5">
            <div className="space-y-1 min-w-0">
              <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#B63D2E]">
                {project.language} · {project.year}
              </p>
              <h2 className="font-serif text-[1.75rem] sm:text-[2.15rem] font-semibold leading-[1.03] tracking-tight text-[#1F2421]">
                {project.title}
              </h2>
            </div>
            <VintageStamp
              top={stamp.top}
              center={stamp.center}
              bottom={stamp.bottom}
              shape={stamp.shape}
              color={stamp.color}
              rotation={stamp.rot}
              className="shrink-0 -mt-1 -mr-1 scale-[0.76] sm:scale-[0.82] origin-top-right"
            />
          </div>

          <RoyalPenRule delayMs={180} color="#9F6D1F" />

          {project.impactLabel && (
            <p className="font-serif italic text-base sm:text-lg leading-snug text-[#1E6B68]">
              {project.impactLabel}
            </p>
          )}

          <p className="text-[12.5px] sm:text-[13.5px] leading-[1.48] text-[#2A2E2B] line-clamp-4">
            {project.summary}
          </p>

          <ul className="space-y-1.5 text-[11.5px] sm:text-[12.5px] leading-[1.35] text-[#46463E]">
            {project.highlights.slice(0, 2).map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-[#B63D2E] shrink-0" aria-hidden="true" />
                <span className="line-clamp-2">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[9.5px] sm:text-[10px] leading-snug text-[#656054] line-clamp-2">
              {project.stack.join(' · ')}
            </p>
            <PageSticker
              label={sticker.label}
              sub={sticker.sub}
              bg={sticker.bg}
              fg={sticker.fg}
              shape={sticker.shape}
              rot={sticker.rot}
              delayMs={320}
              className="shrink-0 scale-[0.88] origin-right"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-2.5 border-t border-[#1F2421]/12">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundEngine.playClick()}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#1F2421] text-[#F5EFE0] text-xs font-medium hover:bg-[#333A35] transition-colors whitespace-nowrap"
            >
              <Github className="h-3.5 w-3.5" />
              <span>View Source</span>
            </a>
            <button
              type="button"
              onClick={() => onOpenProject(project)}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1 px-4 py-2 rounded-md border border-[#1F2421]/30 text-[#1F2421] text-xs font-medium hover:bg-[#E8DDC6] transition-colors whitespace-nowrap"
            >
              <span>Full Dossier</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export interface PassportBookStateProps {
  onOpenProject: (project: ProjectItem) => void;
  onJumpToCover: () => void;
  onOpenIndex: () => void;
}

export function usePassportLabState() {
  const [activeDeepDiveId, setActiveDeepDiveId] = useState<string>(DEEP_DIVES[0].id);
  const [labMode, setLabMode] = useState<'pipeline' | 'html'>('pipeline');
  const [archiveCategory, setArchiveCategory] = useState<ProjectCategory>('All');
  const [includeFlagship, setIncludeFlagship] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const filteredArchive = useMemo(() => {
    const pool = includeFlagship ? [...FEATURED_PROJECTS, ...ARCHIVE_PROJECTS] : ARCHIVE_PROJECTS;
    if (archiveCategory === 'All') return pool;
    return pool.filter((p) => p.category === archiveCategory);
  }, [archiveCategory, includeFlagship]);

  const activeSpec = useMemo(
    () => DEEP_DIVES.find((d) => d.id === activeDeepDiveId) || DEEP_DIVES[0],
    [activeDeepDiveId],
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      soundEngine.playStampThump();
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return {
    activeDeepDiveId,
    setActiveDeepDiveId,
    activeSpec,
    labMode,
    setLabMode,
    archiveCategory,
    setArchiveCategory,
    includeFlagship,
    setIncludeFlagship,
    filteredArchive,
    copiedEmail,
    copyEmail,
  };
}

export type LabState = ReturnType<typeof usePassportLabState>;

export function renderPassportPage(
  pageIndex: number,
  lab: LabState,
  handlers: PassportBookStateProps,
  nav?: PageTurnNav,
): ReactNode {
  const { onOpenProject, onJumpToCover, onOpenIndex } = handlers;

  switch (pageIndex) {
    // PAGE 01 — Official Bio-Data ID
    case 0:
      return (
        <PageShell pageNumber="01" sectionLabel="Official Bio-Data ID" side="left" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="flex items-start gap-4">
              <div className="relative w-24 sm:w-[7.2rem] aspect-[4/5] rounded-lg overflow-hidden border-2 border-[#1F2421]/25 bg-[#E6DAC0] shrink-0 shadow-md">
                <img
                  src={PROFILE.avatarUrl}
                  alt={`${PROFILE.name} official passport portrait`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-[50%_38%]"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
                <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#B63D2E]">
                  Builder · 2026
                </p>
                <h2 className="font-serif text-[1.95rem] sm:text-[2.35rem] font-semibold tracking-tight leading-[0.98] text-[#1F2421]">
                  {PROFILE.name}
                </h2>
                <p className="text-[13px] font-medium text-[#1E6B68] leading-snug">
                  {PROFILE.role}
                </p>
                <p className="text-[11px] text-[#656054]">
                  {PROFILE.location} · {PROFILE.experience}
                </p>
              </div>
            </div>

            <RoyalPenRule delayMs={200} />

            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-[13px] font-semibold text-[#1F2421] truncate">{PROFILE.organization}</p>
                <p className="text-[11px] text-[#5C584D] leading-snug">
                  {PROFILE.education} · {PROFILE.availability}
                </p>
              </div>
              <PageSticker
                label="IND · IN"
                sub="2026"
                bg="#1E6B68"
                shape="circle"
                rot={-9}
                delayMs={360}
                className="shrink-0 scale-[0.84]"
              />
            </div>

            <RoyalPenSignature label="Holder's Signature" compact delayMs={420} />

            <div className="rounded bg-[#EAE0C8] px-3 py-1.5 font-mono text-[9px] sm:text-[9.5px] tracking-[0.15em] text-[#4C4B42] select-all overflow-hidden shrink-0">
              <p className="truncate">P&lt;INDANSARI&lt;&lt;SOHAIL&lt;&lt;AI&lt;ML&lt;DATA&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
            </div>
          </div>
        </PageShell>
      );

    // PAGE 02 — Manifesto & Impact
    case 1:
      return (
        <PageShell pageNumber="02" sectionLabel="Manifesto & Impact" side="right" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="space-y-2.5 min-h-0">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#B63D2E]">
                  Manifesto
                </p>
                <PageSticker label="DATA × AI" bg="#B63D2E" rot={7} delayMs={300} className="scale-[0.88] origin-right" />
              </div>
              <blockquote className="font-serif italic text-[1.35rem] sm:text-[1.6rem] leading-[1.18] text-[#1F2421]">
                &ldquo;{PROFILE.manifesto}&rdquo;
              </blockquote>
              <RoyalPenRule delayMs={240} color="#B63D2E" />
              <p className="text-[12px] sm:text-[12.5px] leading-[1.46] text-[#3D413C] line-clamp-4">
                {PROFILE.aboutParagraphs[0]}
              </p>
              <p className="text-[12px] sm:text-[12.5px] leading-[1.46] text-[#3D413C] line-clamp-3">
                {PROFILE.aboutParagraphs[1]}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-3 pt-3 border-t border-[#1F2421]/14 shrink-0">
              {HERO_METRICS.map((m, idx) => {
                const inks = ['#B63D2E', '#1E6B68', '#2B4278', '#2F5D3A'];
                return (
                  <div key={m.label}>
                    <p
                      className="font-serif text-[1.75rem] sm:text-[2.15rem] font-semibold tabular-nums leading-none"
                      style={{ color: inks[idx] }}
                    >
                      {m.value}
                    </p>
                    <p className="text-[10.5px] text-[#5C584D] mt-1 leading-tight">{m.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </PageShell>
      );

    // PAGE 03 — Sentine Vision
    case 2:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[0]}
          pageNumber="03"
          side="left"
          stamp={{ top: 'Edge AI', center: 'ONNX CV', bottom: '2026', shape: 'hex', color: 'teal', rot: -9 }}
          sticker={{ label: 'YOLOv8n', sub: 'CPU ONLY', bg: '#2B4278', shape: 'ticket', rot: -7 }}
          nav={nav}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 04 — Deep Learning & CV Studio
    case 3:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[1]}
          pageNumber="04"
          side="right"
          stamp={{ top: 'Neural Lab', center: 'MULTI-ARCH', bottom: '2026', shape: 'circle', color: 'indigo', rot: 9 }}
          sticker={{ label: 'PYTORCH', bg: '#B63D2E', rot: 8 }}
          nav={nav}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 05 — Aceify
    case 4:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[2]}
          pageNumber="05"
          side="left"
          stamp={{ top: 'Desktop AI', center: 'REAL-TIME', bottom: '2026', shape: 'rect', color: 'ochre', rot: -6 }}
          sticker={{ label: 'WINDOWS', sub: 'OVERLAY', bg: '#9F6D1F', shape: 'ticket', rot: 6 }}
          nav={nav}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 06 — InterviewIQ
    case 5:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[3]}
          pageNumber="06"
          side="right"
          stamp={{ top: 'Schema LLM', center: '-40% ERR', bottom: '60+ TESTS', shape: 'oval', color: 'plum', rot: 8 }}
          sticker={{ label: 'GEN AI', sub: 'LANGCHAIN', bg: '#6B3A5E', shape: 'circle', rot: -8 }}
          nav={nav}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 07 — Architecture Lab Index
    case 6:
      return (
        <PageShell pageNumber="07" sectionLabel="Architecture Lab" side="left" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="space-y-2.5 min-h-0">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-[1.75rem] sm:text-[2.05rem] font-semibold leading-[1.05] text-[#1F2421]">
                  System Blueprints
                </h2>
                <PageSticker label="LIVE LAB" bg="#2F5D3A" rot={7} delayMs={300} className="scale-[0.86] origin-right shrink-0" />
              </div>

              <RoyalPenRule delayMs={180} color="#2F5D3A" />

              <div className="divide-y divide-[#1F2421]/14">
                {DEEP_DIVES.map((spec) => {
                  const active = spec.id === lab.activeDeepDiveId;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => {
                        lab.setActiveDeepDiveId(spec.id);
                        soundEngine.playStampThump();
                      }}
                      className={`flex w-full items-center justify-between gap-3 py-2.5 px-2.5 -mx-2.5 rounded-lg text-left transition-colors ${
                        active ? 'bg-[#E6DAC0]' : 'hover:bg-[#EDE3CE]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-base sm:text-lg font-semibold text-[#1F2421] truncate leading-tight">
                          {spec.title}
                        </p>
                        <p className="font-mono text-[9.5px] text-[#656054] mt-0.5">
                          {spec.index} · {spec.category}
                        </p>
                      </div>
                      <ArrowUpRight className={`h-4 w-4 shrink-0 ${active ? 'text-[#B63D2E]' : 'text-[#656054]'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-[12px] sm:text-[13px] leading-[1.45] text-[#4C4B42] pt-2.5 border-t border-[#1F2421]/12 shrink-0 line-clamp-2">
              {lab.activeSpec.solution}
            </p>
          </div>
        </PageShell>
      );

    // PAGE 08 — Architecture Pipeline & Embedded HTML Sheet
    case 7: {
      const previewHtml = buildParchmentHtmlPreview(lab.activeSpec);
      return (
        <PageShell pageNumber="08" sectionLabel="Pipeline & Sheet" side="right" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="flex items-center justify-between gap-2 shrink-0">
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1F2421] truncate">
                {lab.activeSpec.title}
              </h3>
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[#1F2421]/20 bg-[#EAE0C8] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    lab.setLabMode('pipeline');
                    soundEngine.playFilterSwitch();
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    lab.labMode === 'pipeline' ? 'bg-[#1F2421] text-[#F5EFE0]' : 'text-[#4C4B42]'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  <span>Flow</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    lab.setLabMode('html');
                    soundEngine.playFilterSwitch();
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    lab.labMode === 'html' ? 'bg-[#B63D2E] text-[#FAF5E8]' : 'text-[#4C4B42]'
                  }`}
                >
                  <Code2 className="h-3 w-3" />
                  <span>HTML</span>
                </button>
              </div>
            </div>

            {lab.labMode === 'pipeline' ? (
              <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5">
                {lab.activeSpec.pipeline.map((step, idx) => (
                  <div key={`${lab.activeSpec.id}-${step}`} className="flex items-center gap-3.5">
                    <span className="font-serif text-lg sm:text-xl font-semibold text-[#B63D2E] w-7 shrink-0 tabular-nums">
                      0{idx + 1}
                    </span>
                    <div className="flex-1 border-b border-[#1F2421]/18 pb-2 text-sm sm:text-base font-medium text-[#1F2421]">
                      {step}
                    </div>
                  </div>
                ))}
                <p className="font-serif italic text-base sm:text-lg text-[#1E6B68] pt-1">
                  {lab.activeSpec.impact}
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-hidden rounded-lg border border-[#1F2421]/20 bg-[#F5EFE0]">
                <iframe
                  title={`${lab.activeSpec.title} embedded dossier`}
                  srcDoc={previewHtml}
                  sandbox="allow-scripts"
                  className="w-full h-full border-0 bg-[#F5EFE0]"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#1F2421]/12 shrink-0">
              <span className="font-mono text-[9.5px] text-[#656054] truncate">
                {lab.activeSpec.stack.join(' · ')}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={lab.activeSpec.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playClick()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1F2421] text-[#F5EFE0] text-xs font-medium whitespace-nowrap"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>Source</span>
                </a>
                {lab.activeSpec.liveUrl && (
                  <a
                    href={lab.activeSpec.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1E6B68] text-[#FAF5E8] text-xs font-medium whitespace-nowrap"
                  >
                    <span>Live</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </PageShell>
      );
    }

    // PAGE 09 — Project Vault Part I (zero scroll even with + Flagship enabled)
    case 8: {
      const half = Math.ceil(lab.filteredArchive.length / 2);
      const slice = lab.filteredArchive.slice(0, half);
      const compact = slice.length > 5;
      return (
        <PageShell pageNumber="09" sectionLabel="Project Vault · I" side="left" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-2.5">
            <div className="space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-[1.75rem] sm:text-[2.05rem] font-semibold leading-none text-[#1F2421]">
                  Project Vault
                </h2>
                <PageSticker
                  label={`${lab.filteredArchive.length} BUILT`}
                  bg="#DFBE76"
                  fg="#191614"
                  rot={-7}
                  delayMs={300}
                  className="scale-[0.86] origin-right shrink-0"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {CATEGORIES.map((cat) => {
                  const active = lab.archiveCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        lab.setArchiveCategory(cat);
                        soundEngine.playFilterSwitch();
                      }}
                      className={`px-2 py-1 text-[10.5px] font-medium rounded-md transition-colors whitespace-nowrap ${
                        active ? 'bg-[#1F2421] text-[#F5EFE0]' : 'text-[#5C584D] hover:bg-[#E6DAC0]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    lab.setIncludeFlagship((v) => !v);
                    soundEngine.playFilterSwitch();
                  }}
                  className="px-1.5 py-1 text-[10px] font-mono text-[#B63D2E] hover:underline whitespace-nowrap"
                >
                  {lab.includeFlagship ? 'Archive' : '+ Flagship'}
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col justify-center divide-y divide-[#1F2421]/14 border-t border-[#1F2421]/14">
              {slice.length === 0 ? (
                <p className="py-6 text-sm text-[#656054]">No entries match this filter.</p>
              ) : (
                slice.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className={`group flex w-full items-center justify-between gap-3 px-2 -mx-2 rounded-lg text-left hover:bg-[#EAE0C8] transition-colors ${
                      compact ? 'py-1.5' : 'py-2.5'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className={`font-serif font-semibold text-[#1F2421] truncate leading-tight ${compact ? 'text-[15px]' : 'text-[17px]'}`}>
                        {project.title}
                      </p>
                      <p className="font-mono text-[9.5px] text-[#656054] mt-0.5 truncate">
                        {String(idx + 1).padStart(2, '0')} · {project.impactLabel || project.language}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#B63D2E]" />
                  </button>
                ))
              )}
            </div>
          </div>
        </PageShell>
      );
    }

    // PAGE 10 — Project Vault Part II
    case 9: {
      const half = Math.ceil(lab.filteredArchive.length / 2);
      const slice = lab.filteredArchive.slice(half);
      const compact = slice.length > 5;
      return (
        <PageShell pageNumber="10" sectionLabel="Project Vault · II" side="right" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-2.5">
            <div className="flex items-start justify-between gap-2 shrink-0">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#656054]">
                  Continued Manifest
                </p>
                <p className="font-serif italic text-base sm:text-lg text-[#1E6B68] mt-0.5 leading-snug">
                  Tap any row to open full dossier
                </p>
              </div>
              <VintageStamp
                top="Index"
                center="VERIFIED"
                bottom="2025–26"
                shape="rect"
                color="olive"
                rotation={6}
                delayMs={240}
                className="scale-[0.7] origin-top-right shrink-0 -mt-1 -mr-1"
              />
            </div>

            <div className="flex-1 min-h-0 flex flex-col justify-center divide-y divide-[#1F2421]/14 border-t border-[#1F2421]/14">
              {slice.length === 0 ? (
                <p className="py-6 text-sm text-[#656054]">
                  All matching entries are listed on Page 09.
                </p>
              ) : (
                slice.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className={`group flex w-full items-center justify-between gap-3 px-2 -mx-2 rounded-lg text-left hover:bg-[#EAE0C8] transition-colors ${
                      compact ? 'py-1.5' : 'py-2.5'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className={`font-serif font-semibold text-[#1F2421] truncate leading-tight ${compact ? 'text-[15px]' : 'text-[17px]'}`}>
                        {project.title}
                      </p>
                      <p className="font-mono text-[9.5px] text-[#656054] mt-0.5 truncate">
                        {String(half + idx + 1).padStart(2, '0')} · {project.impactLabel || project.language}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#1E6B68]" />
                  </button>
                ))
              )}
            </div>

            <div className="flex justify-end shrink-0">
              <PageSticker label="SQL · ML" sub="PYTHON" bg="#1E6B68" shape="ticket" rot={5} delayMs={360} className="scale-[0.86] origin-right" />
            </div>
          </div>
        </PageShell>
      );
    }

    // PAGE 11 — Experience Seals
    case 10:
      return (
        <PageShell pageNumber="11" sectionLabel="Experience Seals" side="left" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-[1.8rem] sm:text-[2.15rem] font-semibold leading-none text-[#1F2421]">
                  Experience
                </h2>
                <PageSticker label="3+ YEARS" bg="#B63D2E" rot={-8} delayMs={300} className="scale-[0.86] origin-right shrink-0" />
              </div>
              <RoyalPenRule delayMs={180} />
            </div>

            <div className="flex-1 min-h-0 flex flex-col justify-evenly">
              {EXPERIENCE_ITEMS.map((exp, idx) => (
                <div
                  key={exp.id}
                  className={idx > 0 ? 'pt-3.5 border-t border-dashed border-[#1F2421]/20 space-y-1.5' : 'space-y-1.5'}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1F2421] leading-tight">
                      {exp.role}
                    </h3>
                    <span className="font-mono text-[9.5px] text-[#656054] tabular-nums whitespace-nowrap shrink-0">
                      {exp.period}
                    </span>
                  </div>
                  <p className="text-[11.5px] font-medium" style={{ color: idx === 0 ? '#B63D2E' : '#1E6B68' }}>
                    {exp.organization} · {exp.location}
                  </p>
                  <p className="text-[12px] sm:text-[12.5px] leading-[1.42] text-[#3D413C] line-clamp-3">
                    {exp.summary}
                  </p>
                  <p className="font-mono text-[9.5px] text-[#656054] truncate">
                    {exp.stack.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </PageShell>
      );

    // PAGE 12 — Education & Research Focus
    case 11:
      return (
        <PageShell pageNumber="12" sectionLabel="Education & Focus" side="right" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="space-y-3 min-h-0">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-serif text-[1.8rem] sm:text-[2.15rem] font-semibold leading-none text-[#1F2421]">
                  Education
                </h2>
                <VintageStamp
                  top="Academic"
                  center="VERIFIED"
                  bottom="2018–25"
                  shape="circle"
                  color="indigo"
                  rotation={9}
                  delayMs={240}
                  className="scale-[0.7] origin-top-right shrink-0 -mt-1 -mr-1"
                />
              </div>

              <div className="space-y-3">
                {EDUCATION_ITEMS.map((edu) => (
                  <div key={edu.id} className="space-y-0.5">
                    <p className="font-serif text-base sm:text-lg font-semibold text-[#1F2421] leading-snug">
                      {edu.degree}
                    </p>
                    <p className="text-[11.5px] font-medium text-[#2B4278]">{edu.institution}</p>
                    <p className="font-mono text-[9.5px] text-[#656054]">{edu.period}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-dashed border-[#1F2421]/20 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#B63D2E]">
                  Current Focus
                </p>
                <PageSticker label="MLOPS" bg="#2B4278" shape="ticket" rot={6} delayMs={340} className="scale-[0.84] origin-right" />
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                {ROADMAP_PILLARS.map((pillar) => (
                  <div key={pillar.index}>
                    <p className="font-serif text-sm sm:text-[15px] font-semibold text-[#1F2421] leading-tight">
                      {pillar.title}
                    </p>
                    <p className="text-[10.5px] leading-snug text-[#5C584D] mt-0.5 line-clamp-2">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PageShell>
      );

    // PAGE 13 — Technical Universe
    case 12:
      return (
        <PageShell pageNumber="13" sectionLabel="Technical Universe" side="left" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="space-y-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-[1.8rem] sm:text-[2.15rem] font-semibold leading-none text-[#1F2421]">
                  Stack DNA
                </h2>
                <PageSticker label="PYTHON" sub="CORE" bg="#1E6B68" shape="ticket" rot={-7} delayMs={300} className="scale-[0.86] origin-right shrink-0" />
              </div>
              <RoyalPenRule delayMs={180} color="#1E6B68" />
            </div>

            <div className="grid grid-cols-2 gap-x-4 sm:gap-x-5 gap-y-3 flex-1 min-h-0 content-center">
              {TECH_GROUPS.map((group) => (
                <div key={group.index} className="space-y-0.5">
                  <p className="font-serif text-[14.5px] sm:text-[15.5px] font-semibold text-[#1F2421] leading-tight">
                    <span className="font-mono text-[9.5px] text-[#B63D2E] mr-1">{group.index}</span>
                    {group.title}
                  </p>
                  <p className="text-[11px] leading-[1.38] text-[#4C4B42]">
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>

            <div
              aria-hidden="true"
              className="marquee-wrapper overflow-hidden border-y border-dashed border-[#1F2421]/18 py-2 shrink-0"
            >
              <div className="marquee-track">
                {[...MARQUEE_TERMS, ...MARQUEE_TERMS].map((term, i) => (
                  <span
                    key={`${term}-${i}`}
                    className="inline-flex items-center gap-3 px-3 font-serif italic text-[13px] text-[#3D413C] whitespace-nowrap"
                  >
                    <span>{term}</span>
                    <span className="h-1 w-1 rounded-full bg-[#B63D2E]" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </PageShell>
      );

    // PAGE 14 — Departure & Direct Dispatch
    case 13:
    default:
      return (
        <PageShell pageNumber="14" sectionLabel="Departure & Contact" side="right" nav={nav}>
          <div className="flex flex-col h-full justify-between gap-2.5">
            <div className="space-y-2.5 min-h-0">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-serif text-[2rem] sm:text-[2.45rem] font-semibold leading-[0.98] tracking-tight text-[#1F2421]">
                  Let&rsquo;s build together.
                </h2>
                <VintageStamp
                  top="Open To"
                  center="HIRE 2026"
                  bottom="AI / DATA"
                  shape="oval"
                  color="vermilion"
                  rotation={-10}
                  delayMs={240}
                  className="scale-[0.74] origin-top-right shrink-0"
                />
              </div>

              <RoyalPenRule delayMs={200} color="#B63D2E" />

              <p className="text-[12.5px] sm:text-[13px] leading-[1.45] text-[#3D413C]">
                Available for Data Scientist, AI/ML Engineer, and Applied GenAI roles—plus workshops and consulting.
              </p>

              <div className="space-y-2 pt-0.5">
                <button
                  type="button"
                  onClick={lab.copyEmail}
                  className="flex w-full items-center justify-between gap-2 rounded-lg bg-[#B63D2E] px-4 py-2.5 text-sm font-medium text-[#FAF5E8] hover:bg-[#9D3225] transition-colors"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    {lab.copiedEmail ? <Check className="h-4 w-4 shrink-0" /> : <Mail className="h-4 w-4 shrink-0" />}
                    <span className="truncate">{lab.copiedEmail ? 'Email Copied!' : PROFILE.email}</span>
                  </span>
                  {!lab.copiedEmail && <Copy className="h-4 w-4 shrink-0 opacity-85" />}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2421]/28 bg-[#EAE0C8] px-3 py-2 text-xs font-medium text-[#1F2421] hover:bg-[#E1D4B6] transition-colors whitespace-nowrap"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1F2421]/28 bg-[#EAE0C8] px-3 py-2 text-xs font-medium text-[#1F2421] hover:bg-[#E1D4B6] transition-colors whitespace-nowrap"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-dashed border-[#1F2421]/20 shrink-0">
              <div className="flex items-end justify-between gap-3">
                <RoyalPenSignature label="Authorized Sign-Off" inkColor="#1F2421" compact delayMs={400} className="flex-1 min-w-0" />
                <PageSticker label="OPEN" sub="TO WORK" bg="#2F5D3A" shape="circle" rot={8} delayMs={440} className="shrink-0 scale-[0.82] origin-bottom-right" />
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <button type="button" onClick={onOpenIndex} className="text-[#1E6B68] hover:underline whitespace-nowrap">
                  Table of Contents
                </button>
                <button
                  type="button"
                  onClick={onJumpToCover}
                  className="inline-flex items-center gap-1 text-[#656054] hover:text-[#1F2421] whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Close to Cover</span>
                </button>
              </div>
            </div>
          </div>
        </PageShell>
      );
  }
}

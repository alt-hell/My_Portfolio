import {
  ArrowUpRight,
  Check,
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
  { index: 3, label: 'Architecture Lab', leftTitle: 'Deep-Dive Index', rightTitle: 'Pipeline & HTML Sheet', pageRange: '07–08' },
  { index: 4, label: 'Project Vault', leftTitle: 'Systems Manifest I', rightTitle: 'Systems Manifest II', pageRange: '09–10' },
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
    subtitle: 'CPU-only edge video intelligence without dedicated GPUs',
    category: 'Edge Computer Vision',
    impact: 'Real-time ONNX inference on commodity CPUs',
    challenge:
      'Continuous object detection across camera streams quickly saturates CPU-only edge hardware, creating latency spikes and dropped events.',
    solution:
      'Implemented motion-gated frame filtering ahead of quantized YOLOv8n and YuNet ONNX Runtime models, feeding appearance-aware tracking into a declarative YAML rule engine and FastAPI alert console.',
    pipeline: ['Motion Gate', 'ONNX YOLOv8n', 'Appearance Track', 'YAML Rules', 'FastAPI Alerts'],
    stack: ['Python', 'ONNX Runtime', 'YOLOv8n', 'YuNet', 'OpenCV', 'FastAPI'],
    githubUrl: 'https://github.com/alt-hell/Sentine-Vision',
  },
  {
    id: 'skillsync',
    index: '02',
    title: 'SkillSync Resume AI',
    subtitle: 'NLP skill normalization & role classification engine',
    category: 'Applied NLP & ML',
    impact: '~85% accuracy across 500+ test resumes',
    challenge:
      'Recruiters and candidates struggle to map unstructured resumes against real job descriptions and pinpoint missing technical competencies.',
    solution:
      'Built a spaCy NLP parser extracting 50+ normalized skill indicators, paired with TF-IDF cosine similarity scoring, XGBoost career-domain classification, and personalized upskilling paths deployed via FastAPI + React.',
    pipeline: ['Resume Parse', 'spaCy Entities', 'TF-IDF Score', 'XGBoost Match', 'Gap Insights'],
    stack: ['Python', 'spaCy', 'XGBoost', 'FastAPI', 'MongoDB', 'React'],
    githubUrl: 'https://github.com/alt-hell/ai-resume-recommendation-system',
    liveUrl: 'https://ai-resume-recommendation-system.vercel.app',
  },
  {
    id: 'interview-iq',
    index: '03',
    title: 'InterviewIQ',
    subtitle: 'Schema-validated voice mock interview evaluator',
    category: 'Generative AI & LLMs',
    impact: '40% fewer malformed LLM outputs across 60+ sessions',
    challenge:
      'Unconstrained LLM evaluation prompts often return inconsistent grading formats that break downstream feedback dashboards.',
    solution:
      'Designed structured output-schema prompting with LangChain and voice transcription so every spoken answer receives deterministic scores for technical accuracy, clarity, and relevance.',
    pipeline: ['Resume Context', 'Role Prompts', 'Voice Capture', 'Schema Judge', 'Score Report'],
    stack: ['LangChain', 'LLMs', 'Prompt Engineering', 'Speech API', 'FastAPI'],
    githubUrl: 'https://github.com/alt-hell/InterviewIQ',
  },
  {
    id: 'no-code-eda',
    index: '04',
    title: 'Automated Analytics Platform',
    subtitle: 'Built at Sophos Knowledge Services for non-technical teams',
    category: 'Production Analytics',
    impact: '60% manual effort reduced · 12–15% accuracy lift',
    challenge:
      'Business analysts spent hours manually cleaning missing values, spotting outliers, and running repetitive EDA notebooks before modeling.',
    solution:
      'Created a self-serve analytics workflow automating EDA, visualizations, and trained-model imputation—cutting workflow setup time by 4+ hours while outperforming mean/median baselines.',
    pipeline: ['CSV / SQL Load', 'Outlier Clean', 'Model Impute', 'Auto EDA', 'ML Forecast'],
    stack: ['Python', 'Scikit-learn', 'Pandas', 'SQL', 'Automated EDA'],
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
  body {
    background: #F5EFE0;
    color: #1F2421;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    padding: 18px;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 14px;
  }
  .meta { font-size: 10px; letter-spacing: 0.08em; color: #B63D2E; font-family: ui-monospace, monospace; text-transform: uppercase; }
  h1 { font-size: 22px; font-weight: 700; margin-top: 4px; color: #1F2421; font-family: Georgia, serif; }
  .sub { font-size: 12px; color: #5C584D; margin-top: 4px; line-height: 1.45; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; border-top: 1px dashed rgba(31,36,33,0.22); padding-top: 12px; }
  @media (max-width: 520px) { .grid { grid-template-columns: 1fr; } }
  h2 { font-size: 10px; color: #1E6B68; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; font-family: ui-monospace, monospace; }
  p { font-size: 11.5px; color: #3D413C; line-height: 1.5; }
  .flow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-top: 10px; border-top: 1px dashed rgba(31,36,33,0.22); }
  .step { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; background: #EBE1CA; border: 1px solid rgba(31,36,33,0.22); border-radius: 4px; font-size: 10.5px; color: #1F2421; }
  .num { color: #B63D2E; font-family: ui-monospace, monospace; font-size: 9.5px; }
  .arrow { color: #B63D2E; font-size: 11px; }
  .foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 10px; color: #5C584D; border-top: 1px solid rgba(31,36,33,0.16); padding-top: 10px; font-family: ui-monospace, monospace; }
  .impact { color: #1F2421; font-weight: 600; }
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
    <div><h2>Architecture</h2><p>${spec.solution}</p></div>
  </div>
  <div class="flow">${pipelineHtml}</div>
  <div class="foot">
    <span class="impact">${spec.impact}</span>
    <span>${spec.stack.join(' · ')}</span>
  </div>
</body>
</html>`;
}

/** Shared cream passport page wrapper with header rule, corner page number & subtle spine shadow */
function PageShell({
  pageNumber,
  sectionLabel,
  side,
  children,
}: {
  pageNumber: string;
  sectionLabel: string;
  side: 'left' | 'right';
  children: ReactNode;
}) {
  return (
    <div className="passport-paper relative h-full w-full flex flex-col justify-between overflow-hidden px-5 sm:px-7 py-5 sm:py-6">
      {/* Subtle spine depth gradient */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-10 z-10 ${
          side === 'left' ? 'right-0 passport-page-left-shadow' : 'left-0 passport-page-right-shadow'
        }`}
      />

      {/* Delicate corner registration marks */}
      <div className="relative z-20 flex items-center justify-between gap-2 pb-2.5 border-b border-dashed border-[#1F2421]/20 shrink-0">
        <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#656054] truncate">
          {sectionLabel}
        </span>
        <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#656054] tabular-nums shrink-0">
          IND-2026-SA · P.{pageNumber}
        </span>
      </div>

      {/* Scrollable interior body */}
      <div className="paper-scroll relative z-20 flex-1 min-h-0 overflow-y-auto py-4 pr-1">
        {children}
      </div>

      {/* Quiet bottom passport footer */}
      <div className="relative z-20 flex items-center justify-between gap-2 pt-2 border-t border-[#1F2421]/12 text-[9px] font-mono text-[#656054]/85 shrink-0">
        <span className="truncate">{PROFILE.name} · @{PROFILE.handle}</span>
        <span className="tabular-nums shrink-0">{pageNumber}</span>
      </div>
    </div>
  );
}

function FlagshipVisaPage({
  project,
  pageNumber,
  side,
  stamp,
  onOpenProject,
}: {
  project: ProjectItem;
  pageNumber: string;
  side: 'left' | 'right';
  stamp: { top: string; center: string; bottom: string; shape: StampShape; color: StampColor; rot: number };
  onOpenProject: (p: ProjectItem) => void;
}) {
  return (
    <PageShell pageNumber={pageNumber} sectionLabel={`Visa · ${project.category}`} side={side}>
      <div className="flex flex-col h-full justify-between gap-4">
        <div className="space-y-3.5">
          {/* Header with vintage ink stamp */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#B63D2E]">
                {project.language} · {project.year}
              </p>
              <h2 className="font-serif text-2xl sm:text-[1.85rem] font-semibold leading-[1.08] tracking-tight text-[#1F2421]">
                {project.title}
              </h2>
              {project.impactLabel && (
                <p className="font-mono text-[10.5px] font-medium text-[#1E6B68]">
                  {project.impactLabel}
                </p>
              )}
            </div>
            <VintageStamp
              top={stamp.top}
              center={stamp.center}
              bottom={stamp.bottom}
              shape={stamp.shape}
              color={stamp.color}
              rotation={stamp.rot}
              className="shrink-0 -mt-1 -mr-1 scale-[0.82] sm:scale-[0.9] origin-top-right"
            />
          </div>

          <p className="text-[13px] leading-relaxed text-[#2D322E] font-medium">
            {project.summary}
          </p>

          <p className="text-xs leading-relaxed text-[#4C4B42]">
            {project.details}
          </p>

          <div className="pt-2.5 border-t border-dashed border-[#1F2421]/18 space-y-2">
            <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#656054]">
              Verified Engineering Notes
            </p>
            <ul className="space-y-1.5 text-xs leading-snug text-[#2D322E]">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#B63D2E] shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-[#1F2421]/15">
          <p className="font-mono text-[10px] leading-relaxed text-[#5C584D]">
            {project.stack.join(' · ')}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => soundEngine.playClick()}
              data-cursor="Source"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1F2421] text-[#F5EFE0] text-xs font-medium hover:bg-[#333A35] transition-colors whitespace-nowrap shrink-0"
            >
              <Github className="h-3.5 w-3.5" />
              <span>View Source</span>
            </a>
            <button
              type="button"
              onClick={() => onOpenProject(project)}
              data-cursor="Inspect"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#1F2421]/30 text-[#1F2421] text-xs font-medium hover:bg-[#1F2421]/6 transition-colors whitespace-nowrap shrink-0"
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

/** Hook storing interactive Lab & Vault filters cleanly across spreads */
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

/** Renders any individual passport page (0..13) for desktop 2-page spread or mobile single-page view */
export function renderPassportPage(
  pageIndex: number,
  lab: LabState,
  handlers: PassportBookStateProps,
): ReactNode {
  const { onOpenProject, onJumpToCover, onOpenIndex } = handlers;

  switch (pageIndex) {
    // PAGE 01 — Official Bio-Data ID
    case 0:
      return (
        <PageShell pageNumber="01" sectionLabel="Official Bio-Data ID" side="left">
          <div className="flex flex-col h-full justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-24 sm:w-28 aspect-[4/5] rounded-md overflow-hidden border-2 border-[#1F2421]/25 bg-[#E6DAC0] shrink-0 shadow-sm">
                <img
                  src={PROFILE.avatarUrl}
                  alt={`${PROFILE.name} official passport portrait`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-[50%_38%]"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-2.5 pt-0.5">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#656054]">
                    Surname / Given Name
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight leading-none text-[#1F2421] mt-0.5">
                    {PROFILE.name}
                  </h2>
                </div>
                <div>
                  <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#656054]">
                    Profession
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#1E6B68] mt-0.5">
                    {PROFILE.role}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#656054]">
                    Handle · Status
                  </p>
                  <p className="font-mono text-[11px] text-[#1F2421] mt-0.5">
                    @{PROFILE.handle} · Active 2026
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-3 border-t border-dashed border-[#1F2421]/20 text-xs">
              <div>
                <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#656054]">Organization</p>
                <p className="font-medium text-[#1F2421] mt-0.5">{PROFILE.organization}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#656054]">Home Base</p>
                <p className="font-medium text-[#1F2421] mt-0.5">{PROFILE.location}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#656054]">Experience</p>
                <p className="font-medium text-[#1F2421] mt-0.5">{PROFILE.experience}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#656054]">Education</p>
                <p className="font-medium text-[#1F2421] mt-0.5">{PROFILE.education}</p>
              </div>
              <div className="col-span-2 flex items-end justify-between gap-3 pt-1">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#656054]">Availability</p>
                  <p className="text-xs font-medium text-[#B63D2E] mt-0.5">{PROFILE.availability}</p>
                </div>
                <VintageStamp
                  top="Verified"
                  center="2026"
                  bottom="Builder"
                  shape="circle"
                  color="teal"
                  rotation={-11}
                  delayMs={260}
                  className="scale-[0.72] origin-bottom-right -mb-2 -mr-2 shrink-0"
                />
              </div>
            </div>

            {/* Animated Royal Pen Holder's Signature */}
            <RoyalPenSignature label="Holder's Signature" compact delayMs={380} />

            {/* Official MRZ machine-readable footer block */}
            <div className="rounded-sm bg-[#EAE0C8] border border-[#1F2421]/14 px-3 py-2 font-mono text-[8.5px] sm:text-[9.5px] tracking-[0.16em] text-[#3D413C] leading-relaxed select-all overflow-hidden">
              <p className="truncate">P&lt;INDANSARI&lt;&lt;SOHAIL&lt;&lt;DATA&lt;AI&lt;ML&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
              <p className="truncate">SA2026IND09&lt;OPEN&lt;TO&lt;HIRE&lt;SURAT&lt;INDORE&lt;&lt;26</p>
            </div>
          </div>
        </PageShell>
      );

    // PAGE 02 — Manifesto & Headline Impact Stamps
    case 1:
      return (
        <PageShell pageNumber="02" sectionLabel="Manifesto & Impact" side="right">
          <div className="flex flex-col h-full justify-between gap-4">
            <div className="space-y-3">
              <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#B63D2E]">
                Builder Manifesto
              </p>
              <blockquote className="font-serif italic text-xl sm:text-[1.45rem] leading-snug text-[#1F2421]">
                &ldquo;{PROFILE.manifesto}&rdquo;
              </blockquote>
              <div className="space-y-2.5 text-xs leading-relaxed text-[#3D413C] pt-1">
                {PROFILE.aboutParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-dashed border-[#1F2421]/20">
              <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#656054]">
                Headline Impact Stamps
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {HERO_METRICS.map((m, idx) => {
                  const inks = ['#B63D2E', '#1E6B68', '#2B4278', '#2F5D3A'];
                  return (
                    <div
                      key={m.label}
                      className="rounded-md border border-dashed px-3 py-2.5 bg-[#EFE6D2]/60"
                      style={{ borderColor: `${inks[idx]}66` }}
                    >
                      <p
                        className="font-mono text-xl sm:text-2xl font-semibold tabular-nums leading-none"
                        style={{ color: inks[idx] }}
                      >
                        {m.value}
                      </p>
                      <p className="text-[10.5px] leading-snug text-[#3D413C] mt-1">{m.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </PageShell>
      );

    // PAGE 03 — Flagship Visa 01: Sentine Vision
    case 2:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[0]}
          pageNumber="03"
          side="left"
          stamp={{ top: 'Edge AI', center: 'ONNX CV', bottom: '2026', shape: 'hex', color: 'teal', rot: -9 }}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 04 — Flagship Visa 02: Deep Learning & CV Studio
    case 3:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[1]}
          pageNumber="04"
          side="right"
          stamp={{ top: 'Neural Lab', center: 'MULTI-ARCH', bottom: '2026', shape: 'circle', color: 'indigo', rot: 10 }}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 05 — Flagship Visa 03: Aceify
    case 4:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[2]}
          pageNumber="05"
          side="left"
          stamp={{ top: 'Desktop AI', center: 'REAL-TIME', bottom: '2026', shape: 'rect', color: 'ochre', rot: -6 }}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 06 — Flagship Visa 04: InterviewIQ
    case 5:
      return (
        <FlagshipVisaPage
          project={FEATURED_PROJECTS[3]}
          pageNumber="06"
          side="right"
          stamp={{ top: 'Schema LLM', center: '-40% ERR', bottom: '60+ TESTS', shape: 'oval', color: 'plum', rot: 8 }}
          onOpenProject={onOpenProject}
        />
      );

    // PAGE 07 — Architecture Lab Index
    case 6:
      return (
        <PageShell pageNumber="07" sectionLabel="Architecture Lab · Index" side="left">
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#B63D2E]">
                System Blueprints
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
                Inside how the systems are built.
              </h2>
            </div>

            <div className="divide-y divide-dashed divide-[#1F2421]/20 border-y border-dashed border-[#1F2421]/20">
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
                    data-cursor="Select"
                    className={`flex w-full items-start justify-between gap-3 py-3 px-2 -mx-2 rounded-md text-left transition-colors ${
                      active ? 'bg-[#E6DAC0]' : 'hover:bg-[#EDE3CE]'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-mono text-[9.5px] text-[#656054]">
                        <span className={active ? 'text-[#B63D2E] font-semibold' : ''}>{spec.index}</span> · {spec.category}
                      </p>
                      <p className="text-sm font-semibold text-[#1F2421] truncate">{spec.title}</p>
                      <p className="text-[11px] text-[#4C4B42] line-clamp-1">{spec.subtitle}</p>
                    </div>
                    <ArrowUpRight className={`h-4 w-4 shrink-0 mt-1 ${active ? 'text-[#B63D2E]' : 'text-[#656054]'}`} />
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#1E6B68]">Problem</p>
                <p className="text-[#3D413C] leading-relaxed mt-0.5">{lab.activeSpec.challenge}</p>
              </div>
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.12em] uppercase text-[#B63D2E]">Approach</p>
                <p className="text-[#3D413C] leading-relaxed mt-0.5">{lab.activeSpec.solution}</p>
              </div>
            </div>
          </div>
        </PageShell>
      );

    // PAGE 08 — Architecture Pipeline & Embedded HTML Preview
    case 7: {
      const previewHtml = buildParchmentHtmlPreview(lab.activeSpec);
      return (
        <PageShell pageNumber="08" sectionLabel="Pipeline & HTML Dossier" side="right">
          <div className="flex flex-col h-full justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[9.5px] text-[#656054] truncate">
                  {lab.activeSpec.index} · {lab.activeSpec.title}
                </p>
              </div>
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-md border border-[#1F2421]/20 bg-[#EAE0C8]">
                <button
                  type="button"
                  onClick={() => {
                    lab.setLabMode('pipeline');
                    soundEngine.playFilterSwitch();
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap ${
                    lab.labMode === 'pipeline' ? 'bg-[#1F2421] text-[#F5EFE0]' : 'text-[#4C4B42]'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  <span>Pipeline</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    lab.setLabMode('html');
                    soundEngine.playFilterSwitch();
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap ${
                    lab.labMode === 'html' ? 'bg-[#B63D2E] text-[#FAF5E8]' : 'text-[#4C4B42]'
                  }`}
                >
                  <Code2 className="h-3 w-3" />
                  <span>HTML Sheet</span>
                </button>
              </div>
            </div>

            {lab.labMode === 'pipeline' ? (
              <div className="flex-1 flex flex-col justify-center gap-4">
                <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#656054]">
                  Execution Flow
                </p>
                <div className="space-y-2">
                  {lab.activeSpec.pipeline.map((step, idx) => (
                    <div key={`${lab.activeSpec.id}-${step}`} className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] text-[#B63D2E] w-5 shrink-0 tabular-nums">
                        0{idx + 1}
                      </span>
                      <div className="flex-1 rounded-md border border-[#1F2421]/20 bg-[#EDE3CE] px-3 py-2 text-xs font-medium text-[#1F2421]">
                        {step}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[10.5px] font-medium text-[#1E6B68] pt-1">
                  {lab.activeSpec.impact}
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-[250px] overflow-hidden rounded-md border border-[#1F2421]/22 bg-[#F5EFE0]">
                <iframe
                  title={`${lab.activeSpec.title} embedded dossier`}
                  srcDoc={previewHtml}
                  sandbox="allow-scripts"
                  className="w-full h-full min-h-[250px] border-0 bg-[#F5EFE0]"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#1F2421]/15">
              <span className="font-mono text-[9.5px] text-[#5C584D] truncate max-w-[200px]">
                {lab.activeSpec.stack.join(' · ')}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={lab.activeSpec.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playClick()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#1F2421] text-[#F5EFE0] text-[11px] font-medium whitespace-nowrap"
                >
                  <Github className="h-3 w-3" />
                  <span>Source</span>
                </a>
                {lab.activeSpec.liveUrl && (
                  <a
                    href={lab.activeSpec.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#1E6B68] text-[#FAF5E8] text-[11px] font-medium whitespace-nowrap"
                  >
                    <span>Live</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </PageShell>
      );
    }

    // PAGE 09 — Project Vault Manifest I (Filters + First Half)
    case 8: {
      const half = Math.ceil(lab.filteredArchive.length / 2);
      const slice = lab.filteredArchive.slice(0, half);
      return (
        <PageShell pageNumber="09" sectionLabel="Customs Manifest · Part I" side="left">
          <div className="space-y-3.5">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
                Project Vault
              </h2>
              <p className="text-[11px] text-[#5C584D]">
                Filter systems by category or tap any row for its full dossier.
              </p>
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
                    className={`px-2 py-1 text-[10px] font-medium rounded border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1F2421] text-[#F5EFE0] border-[#1F2421]'
                        : 'border-[#1F2421]/20 text-[#4C4B42] hover:bg-[#E6DAC0]'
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
                className="px-2 py-1 text-[10px] font-mono rounded border border-dashed border-[#B63D2E]/50 text-[#B63D2E] hover:bg-[#B63D2E]/8 whitespace-nowrap"
              >
                {lab.includeFlagship ? 'Archive Only' : '+ Flagship'}
              </button>
            </div>

            <div className="divide-y divide-dashed divide-[#1F2421]/20 border-t border-dashed border-[#1F2421]/20">
              {slice.length === 0 ? (
                <p className="py-8 text-xs text-[#656054]">No entries match this filter.</p>
              ) : (
                slice.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProject(project)}
                    data-cursor="Open"
                    className="group flex w-full items-start justify-between gap-2.5 py-2.5 px-1.5 -mx-1.5 rounded text-left hover:bg-[#EAE0C8] transition-colors"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-mono text-[9.5px] text-[#656054]">
                        {String(idx + 1).padStart(2, '0')} · {project.category} · {project.year}
                      </p>
                      <p className="text-xs sm:text-[13px] font-semibold text-[#1F2421] leading-snug">
                        {project.title}
                      </p>
                      <p className="text-[10.5px] text-[#4C4B42] line-clamp-1">{project.summary}</p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 mt-1 text-[#B63D2E]" />
                  </button>
                ))
              )}
            </div>
          </div>
        </PageShell>
      );
    }

    // PAGE 10 — Project Vault Manifest II (Second Half)
    case 9: {
      const half = Math.ceil(lab.filteredArchive.length / 2);
      const slice = lab.filteredArchive.slice(half);
      return (
        <PageShell pageNumber="10" sectionLabel="Customs Manifest · Part II" side="right">
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#656054]">
                    Continued Entries
                  </p>
                  <p className="text-xs text-[#4C4B42] mt-0.5">
                    Showing {lab.filteredArchive.length} indexed systems ({lab.archiveCategory}).
                  </p>
                </div>
                <VintageStamp
                  top="Catalog"
                  center={`${lab.filteredArchive.length} BUILT`}
                  bottom="2025–26"
                  shape="rect"
                  color="olive"
                  rotation={6}
                  delayMs={240}
                  className="scale-[0.72] origin-top-right shrink-0 -mt-1 -mr-1"
                />
              </div>

              <div className="divide-y divide-dashed divide-[#1F2421]/20 border-t border-dashed border-[#1F2421]/20">
                {slice.length === 0 ? (
                  <p className="py-8 text-xs text-[#656054]">
                    All matching entries are displayed on Page 09.
                  </p>
                ) : (
                  slice.map((project, idx) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => onOpenProject(project)}
                      data-cursor="Open"
                      className="group flex w-full items-start justify-between gap-2.5 py-2.5 px-1.5 -mx-1.5 rounded text-left hover:bg-[#EAE0C8] transition-colors"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-mono text-[9.5px] text-[#656054]">
                          {String(half + idx + 1).padStart(2, '0')} · {project.impactLabel || project.language}
                        </p>
                        <p className="text-xs sm:text-[13px] font-semibold text-[#1F2421] leading-snug">
                          {project.title}
                        </p>
                        <p className="text-[10.5px] text-[#4C4B42] line-clamp-1">{project.summary}</p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 mt-1 text-[#1E6B68]" />
                    </button>
                  ))
                )}
              </div>
            </div>

            <p className="font-mono text-[9.5px] text-[#656054]">
              Click any manifest line to inspect full engineering details, highlights &amp; links.
            </p>
          </div>
        </PageShell>
      );
    }

    // PAGE 11 — Official Employment Endorsements
    case 10:
      return (
        <PageShell pageNumber="11" sectionLabel="Employment Endorsements" side="left">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
              Experience Seals
            </h2>
            <div className="space-y-4">
              {EXPERIENCE_ITEMS.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="rounded-md border border-dashed border-[#1F2421]/25 bg-[#EFE6D2]/60 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#1F2421]">{exp.role}</p>
                      <p className="text-[11px] font-medium" style={{ color: idx === 0 ? '#B63D2E' : '#1E6B68' }}>
                        {exp.organization} · {exp.location}
                      </p>
                    </div>
                    <span className="font-mono text-[9.5px] text-[#656054] tabular-nums whitespace-nowrap shrink-0">
                      {exp.period}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#3D413C]">{exp.summary}</p>
                  <ul className="space-y-1 text-[10.5px] leading-snug text-[#2D322E]">
                    {exp.achievements.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-[#B63D2E] shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="font-mono text-[9.5px] text-[#656054]">{exp.stack.join(' · ')}</p>
                </div>
              ))}
            </div>
          </div>
        </PageShell>
      );

    // PAGE 12 — Academic Seals & Research Focus
    case 11:
      return (
        <PageShell pageNumber="12" sectionLabel="Academic Seals & Focus" side="right">
          <div className="flex flex-col h-full justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">Education</h2>
                <VintageStamp
                  top="Academic"
                  center="VERIFIED"
                  bottom="2018–25"
                  shape="circle"
                  color="indigo"
                  rotation={9}
                  delayMs={240}
                  className="scale-[0.7] origin-top-right -mt-2 -mr-2 shrink-0"
                />
              </div>

              <div className="space-y-2.5">
                {EDUCATION_ITEMS.map((edu) => (
                  <div
                    key={edu.id}
                    className="rounded-md border border-[#1F2421]/18 bg-[#EDE3CE]/70 p-3 space-y-1"
                  >
                    <p className="font-mono text-[9.5px] tabular-nums text-[#656054]">{edu.period}</p>
                    <p className="text-sm font-semibold text-[#1F2421]">{edu.degree}</p>
                    <p className="text-[11px] font-medium text-[#2B4278]">{edu.institution}</p>
                    <p className="text-[10.5px] leading-snug text-[#4C4B42]">{edu.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-dashed border-[#1F2421]/20">
              <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#B63D2E]">
                Current Research Focus
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {ROADMAP_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="space-y-0.5">
                    <p className="font-mono text-[9px] text-[#656054]">{pillar.index}</p>
                    <p className="text-xs font-semibold text-[#1F2421]">{pillar.title}</p>
                    <p className="text-[10px] leading-snug text-[#4C4B42]">{pillar.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PageShell>
      );

    // PAGE 13 — Technical Universe & Stack DNA
    case 12:
      return (
        <PageShell pageNumber="13" sectionLabel="Technical Universe" side="left">
          <div className="flex flex-col h-full justify-between gap-3">
            <div className="space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421]">
                Tools are the medium.
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TECH_GROUPS.map((group) => (
                  <div
                    key={group.index}
                    className="rounded-md border border-[#1F2421]/16 bg-[#EFE6D2]/65 p-2.5 space-y-1"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-[#1F2421]">{group.title}</p>
                      <span className="font-mono text-[9px] text-[#B63D2E]">{group.index}</span>
                    </div>
                    <p className="text-[10px] leading-snug text-[#4C4B42]">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              aria-hidden="true"
              className="marquee-wrapper overflow-hidden border-y border-dashed border-[#1F2421]/20 py-2"
            >
              <div className="marquee-track">
                {[...MARQUEE_TERMS, ...MARQUEE_TERMS].map((term, i) => (
                  <span
                    key={`${term}-${i}`}
                    className="inline-flex items-center gap-4 px-2.5 font-serif italic text-xs text-[#3D413C] whitespace-nowrap"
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

    // PAGE 14 — Departure & Direct Hiring Dispatch
    case 13:
    default:
      return (
        <PageShell pageNumber="14" sectionLabel="Departure & Contact" side="right">
          <div className="flex flex-col h-full justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#B63D2E]">
                    Direct Dispatch
                  </p>
                  <h2 className="font-serif text-3xl font-semibold leading-[1.06] text-[#1F2421]">
                    Let&rsquo;s build something meaningful.
                  </h2>
                </div>
                <VintageStamp
                  top="Open To"
                  center="HIRE 2026"
                  bottom="AI / DATA"
                  shape="oval"
                  color="vermilion"
                  rotation={-10}
                  delayMs={240}
                  className="scale-[0.76] origin-top-right shrink-0"
                />
              </div>

              <p className="text-xs sm:text-[13px] leading-relaxed text-[#3D413C]">
                Available for Data Scientist, AI/ML Engineer, and Applied GenAI roles—plus technical workshops and consulting.
              </p>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={lab.copyEmail}
                  data-cursor="Copy"
                  className="flex w-full items-center justify-between gap-2 rounded-md bg-[#B63D2E] px-4 py-3 text-xs sm:text-sm font-medium text-[#FAF5E8] hover:bg-[#9D3225] transition-colors"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    {lab.copiedEmail ? <Check className="h-4 w-4 shrink-0" /> : <Mail className="h-4 w-4 shrink-0" />}
                    <span className="truncate">{lab.copiedEmail ? 'Email Copied!' : PROFILE.email}</span>
                  </span>
                  {!lab.copiedEmail && <Copy className="h-3.5 w-3.5 shrink-0 opacity-85" />}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    data-cursor="LinkedIn"
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#1F2421]/28 bg-[#EAE0C8] px-3 py-2.5 text-xs font-medium text-[#1F2421] hover:bg-[#E1D4B6] transition-colors whitespace-nowrap"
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
                    data-cursor="GitHub"
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#1F2421]/28 bg-[#EAE0C8] px-3 py-2.5 text-xs font-medium text-[#1F2421] hover:bg-[#E1D4B6] transition-colors whitespace-nowrap"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-dashed border-[#1F2421]/20">
              <RoyalPenSignature label="Authorized Sign-Off" inkColor="#1F2421" compact delayMs={420} />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={onOpenIndex}
                  className="text-xs font-mono text-[#1E6B68] hover:underline whitespace-nowrap"
                >
                  Table of Contents
                </button>
                <button
                  type="button"
                  onClick={onJumpToCover}
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#656054] hover:text-[#1F2421] whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Close to Cover</span>
                </button>
              </div>
              <p className="font-serif italic text-xs text-[#656054]">
                &ldquo;Learn deeply. Build boldly. Share generously.&rdquo;
              </p>
            </div>
          </div>
        </PageShell>
      );
  }
}

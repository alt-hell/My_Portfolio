import { ArrowUpRight, Code2, ExternalLink, Github, Layers } from 'lucide-react';
import { useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { PROFILE } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SpotlightCard } from './SpotlightCard';
import { StoryChapterBand } from './StoryChapterBand';

interface DeepDiveSpec {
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

const DEEP_DIVES: DeepDiveSpec[] = [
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

function buildEmbeddedHtmlPreview(spec: DeepDiveSpec): string {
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
    background: linear-gradient(155deg, #0d1633 0%, #1a2950 100%);
    color: #f7f3ec;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    padding: 28px;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 22px;
  }
  .meta { font-size: 11px; letter-spacing: 0.04em; color: #f6b96e; font-family: ui-monospace, monospace; }
  h1 { font-size: 28px; font-weight: 600; letter-spacing: -0.025em; margin-top: 6px; color: #f7f3ec; }
  .sub { font-size: 14px; color: #d6d2e0; margin-top: 6px; max-width: 580px; line-height: 1.5; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; border-top: 1px solid rgba(247,243,236,0.14); padding-top: 18px; }
  @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
  h2 { font-size: 12px; color: #c2bed0; font-weight: 500; margin-bottom: 6px; }
  p { font-size: 13px; color: #e6e2ee; line-height: 1.55; }
  .flow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 16px; border-top: 1px solid rgba(247,243,236,0.14); }
  .step { display: inline-flex; align-items: center; gap: 7px; padding: 7px 11px; background: rgba(247,243,236,0.06); border: 1px solid rgba(247,243,236,0.16); border-radius: 8px; font-size: 12px; color: #f7f3ec; }
  .num { color: #f6b96e; font-family: ui-monospace, monospace; font-size: 10px; }
  .arrow { color: #f6b96e; font-size: 13px; }
  .foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; font-size: 12px; color: #c2bed0; border-top: 1px solid rgba(247,243,236,0.14); padding-top: 14px; }
  .impact { color: #f7f3ec; font-weight: 600; }
</style>
</head>
<body>
  <div>
    <div class="meta">${spec.index} · ${spec.category}</div>
    <h1>${spec.title}</h1>
    <div class="sub">${spec.subtitle}</div>
  </div>
  <div class="grid">
    <div><h2>Problem Statement</h2><p>${spec.challenge}</p></div>
    <div><h2>Engineering Solution</h2><p>${spec.solution}</p></div>
  </div>
  <div class="flow">${pipelineHtml}</div>
  <div class="foot">
    <span class="impact">${spec.impact}</span>
    <span>${spec.stack.join(' · ')}</span>
  </div>
</body>
</html>`;
}

export function ProjectDeepDive() {
  const [activeId, setActiveId] = useState<string>(DEEP_DIVES[0].id);
  const [previewMode, setPreviewMode] = useState<'architecture' | 'html'>('architecture');

  const activeSpec = useMemo(
    () => DEEP_DIVES.find((item) => item.id === activeId) || DEEP_DIVES[0],
    [activeId],
  );

  const previewHtml = useMemo(() => buildEmbeddedHtmlPreview(activeSpec), [activeSpec]);

  const handleSelect = (id: string) => {
    setActiveId(id);
    soundEngine.playTransition(1);
  };

  return (
    <section
      id="deep-dive"
      className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 border-t story-divider space-y-14"
    >
      <StoryChapterBand
        numeral="II"
        time="17:15"
        chapter="Golden Hour"
        line="When the afternoon softens, architecture tells the real story inside each system."
      />
      <Reveal variant="up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 reading-panel rounded-2xl p-7 sm:p-9">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>
            02. Architecture &amp; Interactive HTML Lab
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
            Inside how the systems are built.
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
            Hover across projects to expand their data pipelines, or switch to the embedded live HTML case-study sheet.
          </p>
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-xl self-start border"
          style={{ backgroundColor: 'var(--story-chip)', borderColor: 'var(--story-border)' }}
        >
          <button
            type="button"
            onClick={() => {
              setPreviewMode('architecture');
              soundEngine.playFilterSwitch();
            }}
            data-cursor="Flow"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            style={
              previewMode === 'architecture'
                ? { backgroundColor: 'var(--story-ink)', color: 'var(--story-surface)' }
                : { color: 'var(--story-muted)' }
            }
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Pipeline View</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPreviewMode('html');
              soundEngine.playFilterSwitch();
            }}
            data-cursor="HTML"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            style={
              previewMode === 'html'
                ? { backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }
                : { color: 'var(--story-muted)' }
            }
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Embedded HTML</span>
          </button>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 reading-panel rounded-2xl px-6 sm:px-7 divide-y" style={{ borderColor: 'var(--story-border)' }}>
          {DEEP_DIVES.map((spec) => {
            const isActive = spec.id === activeId;
            return (
              <div
                key={spec.id}
                onMouseEnter={() => {
                  if (spec.id !== activeId) {
                    setActiveId(spec.id);
                    soundEngine.playHover();
                  }
                }}
                style={{ borderColor: 'var(--story-border)' }}
                className="group"
              >
                <button
                  type="button"
                  onClick={() => handleSelect(spec.id)}
                  data-cursor="Inspect"
                  className="flex w-full items-start justify-between gap-4 py-6 text-left transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                      <span style={{ color: isActive ? 'var(--story-accent)' : 'var(--story-muted)' }}>
                        {spec.index}
                      </span>
                      <span aria-hidden="true" style={{ color: 'var(--story-muted)' }}>·</span>
                      <span style={{ color: 'var(--story-muted)' }}>{spec.category}</span>
                    </div>
                    <h3
                      className={`text-xl font-semibold tracking-tight transition-transform duration-200 ${
                        isActive ? 'translate-x-1.5' : ''
                      }`}
                      style={{ color: isActive ? 'var(--story-ink)' : 'var(--story-ink-soft)' }}
                    >
                      {spec.title}
                    </h3>
                  </div>
                  <ArrowUpRight
                    className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isActive ? 'translate-x-0.5 -translate-y-0.5' : ''
                    }`}
                    style={{ color: isActive ? 'var(--story-accent)' : 'var(--story-muted)' }}
                  />
                </button>

                <div
                  className={`overflow-hidden transition-[max-height,opacity,transform] duration-300 ease-out ${
                    isActive ? 'max-h-40 opacity-100 translate-y-0 pb-6' : 'max-h-0 opacity-0 -translate-y-2'
                  }`}
                >
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                    {spec.subtitle}
                  </p>
                  <p className="mt-2.5 text-xs font-mono" style={{ color: 'var(--story-accent)' }}>
                    {spec.impact}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          {previewMode === 'architecture' ? (
            <SpotlightCard
              maxTilt={5.5}
              cursorLabel="Explore"
              className="rounded-2xl surface-plate p-7 sm:p-9 space-y-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>
                    {activeSpec.index} · {activeSpec.category}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
                    {activeSpec.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={activeSpec.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    data-cursor="Source"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                    style={{ borderColor: 'var(--story-border-strong)', color: 'var(--story-ink)' }}
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Source</span>
                  </a>
                  {activeSpec.liveUrl && (
                    <a
                      href={activeSpec.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playClick()}
                      data-cursor="Launch"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                      style={{ backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }}
                    >
                      <span>Live App</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t" style={{ borderColor: 'var(--story-border)' }}>
                <div className="space-y-2">
                  <h4 className="text-xs font-medium" style={{ color: 'var(--story-muted)' }}>Problem</h4>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                    {activeSpec.challenge}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-xs font-medium" style={{ color: 'var(--story-muted)' }}>Architecture Approach</h4>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                    {activeSpec.solution}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-6 border-t" style={{ borderColor: 'var(--story-border)' }}>
                <h4 className="text-xs font-medium" style={{ color: 'var(--story-muted)' }}>Execution Flow</h4>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSpec.pipeline.map((node, i) => (
                    <div key={`${activeSpec.id}-${node}`} className="flex items-center gap-2">
                      <div
                        className="flex items-center gap-2 px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: 'var(--story-chip)', borderColor: 'var(--story-border)' }}
                      >
                        <span className="font-mono text-[10px] tabular-nums" style={{ color: 'var(--story-accent)' }}>
                          0{i + 1}
                        </span>
                        <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--story-ink)' }}>
                          {node}
                        </span>
                      </div>
                      {i < activeSpec.pipeline.length - 1 && (
                        <span aria-hidden="true" className="text-xs" style={{ color: 'var(--story-accent)' }}>
                          &rarr;
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t text-xs" style={{ borderColor: 'var(--story-border)' }}>
                <span className="font-mono" style={{ color: 'var(--story-ink)' }}>{activeSpec.impact}</span>
                <span style={{ color: 'var(--story-muted)' }}>{activeSpec.stack.join(' · ')}</span>
              </div>
            </SpotlightCard>
          ) : (
            <div className="overflow-hidden rounded-2xl surface-plate">
              <div
                className="flex items-center justify-between gap-4 px-5 py-3 border-b"
                style={{ borderColor: 'var(--story-border)', backgroundColor: 'var(--story-chip)' }}
              >
                <span className="font-mono text-xs truncate" style={{ color: 'var(--story-muted)' }}>
                  {activeSpec.id}.case-study.html
                </span>
                <a
                  href={activeSpec.liveUrl || activeSpec.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playClick()}
                  data-cursor="Open"
                  className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0"
                  style={{ color: 'var(--story-accent)' }}
                >
                  <span>{activeSpec.liveUrl ? 'Open Live Deployment' : 'Open on GitHub'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <iframe
                title={`${activeSpec.title} interactive HTML preview`}
                srcDoc={previewHtml}
                sandbox="allow-scripts"
                className="w-full h-[390px] bg-[#0d1633] border-0"
              />
            </div>
          )}
        </div>
      </div>

      <Reveal className="pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SpotlightCard maxTilt={4.5} cursorLabel="Launch" className="rounded-2xl surface-plate p-6 sm:p-7">
            <a
              href="https://ai-resume-recommendation-system.vercel.app"
              target="_blank"
              rel="noreferrer"
              onClick={() => soundEngine.playClick()}
              className="flex items-start justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>Live Web Deployment</p>
                <h3 className="text-xl font-semibold" style={{ color: 'var(--story-ink)' }}>SkillSync Resume Analyzer</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                  Open the deployed interactive React + FastAPI career matching platform directly in your browser.
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0" style={{ color: 'var(--story-accent)' }} />
            </a>
          </SpotlightCard>

          <SpotlightCard maxTilt={4.5} cursorLabel="Launch" className="rounded-2xl surface-plate p-6 sm:p-7">
            <a
              href={`mailto:${PROFILE.email}?subject=AI%20%2F%20Data%20Science%20Opportunity`}
              onClick={() => soundEngine.playClick()}
              className="flex items-start justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>Direct Portfolio Inquiry</p>
                <h3 className="text-xl font-semibold" style={{ color: 'var(--story-ink)' }}>Schedule an Interview</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                  Reach {PROFILE.email} directly for Data Scientist, AI/ML Engineer, or Generative AI roles.
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0" style={{ color: 'var(--story-accent)' }} />
            </a>
          </SpotlightCard>
        </div>
      </Reveal>
    </section>
  );
}

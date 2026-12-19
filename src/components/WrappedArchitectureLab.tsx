import { ArrowUpRight, Code2, ExternalLink, Github, Layers } from 'lucide-react';
import { useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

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
    background: linear-gradient(155deg, #0b1020 0%, #16203a 100%);
    color: #f5f7fa;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    padding: 26px;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 20px;
  }
  .meta { font-size: 11px; letter-spacing: 0.04em; color: #34d399; font-family: ui-monospace, monospace; }
  h1 { font-size: 26px; font-weight: 600; letter-spacing: -0.025em; margin-top: 6px; color: #f5f7fa; }
  .sub { font-size: 13px; color: #c7cee0; margin-top: 6px; max-width: 580px; line-height: 1.5; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 16px; }
  @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
  h2 { font-size: 11px; color: #8c96b2; font-weight: 500; margin-bottom: 6px; }
  p { font-size: 12.5px; color: #e2e8f0; line-height: 1.55; }
  .flow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.12); }
  .step { display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); border-radius: 8px; font-size: 12px; color: #f5f7fa; }
  .num { color: #34d399; font-family: ui-monospace, monospace; font-size: 10px; }
  .arrow { color: #34d399; font-size: 13px; }
  .foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; font-size: 11.5px; color: #8c96b2; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 12px; }
  .impact { color: #f5f7fa; font-weight: 600; }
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

/** Interactive Architecture Deep Dive & Embedded HTML Lab designed for Wrapped Slide 08 */
export function WrappedArchitectureLab() {
  const [activeId, setActiveId] = useState<string>(DEEP_DIVES[0].id);
  const [previewMode, setPreviewMode] = useState<'architecture' | 'html'>('architecture');

  const activeSpec = useMemo(
    () => DEEP_DIVES.find((item) => item.id === activeId) || DEEP_DIVES[0],
    [activeId],
  );
  const previewHtml = useMemo(() => buildEmbeddedHtmlPreview(activeSpec), [activeSpec]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
            Architecture &amp; Pipeline Lab
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F7FA]">
            Inside how the systems are built.
          </h2>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl border self-start"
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
                ? { backgroundColor: 'var(--story-accent)', color: 'var(--story-accent-ink)' }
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className="lg:col-span-4 rounded-2xl surface-plate px-5 divide-y"
          style={{ borderColor: 'var(--story-border)' }}
        >
          {DEEP_DIVES.map((spec) => {
            const active = spec.id === activeId;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => {
                  setActiveId(spec.id);
                  soundEngine.playTransition(1);
                }}
                data-cursor="Inspect"
                className="flex w-full items-start justify-between gap-3 py-4 text-left transition-opacity hover:opacity-100"
                style={{ borderColor: 'var(--story-border)' }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span style={{ color: active ? 'var(--story-accent)' : 'var(--story-muted)' }}>
                      {spec.index}
                    </span>
                    <span aria-hidden="true" style={{ color: 'var(--story-muted)' }}>·</span>
                    <span style={{ color: 'var(--story-muted)' }}>{spec.category}</span>
                  </div>
                  <p
                    className="text-base font-semibold tracking-tight"
                    style={{ color: active ? '#F5F7FA' : '#9BA5BE' }}
                  >
                    {spec.title}
                  </p>
                  {active && (
                    <p className="text-xs leading-relaxed text-[#9BA5BE] pt-0.5">
                      {spec.impact}
                    </p>
                  )}
                </div>
                <ArrowUpRight
                  className="mt-1 h-4 w-4 shrink-0"
                  style={{ color: active ? 'var(--story-accent)' : 'var(--story-muted)' }}
                />
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8">
          {previewMode === 'architecture' ? (
            <div className="rounded-2xl surface-plate p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-mono text-xs" style={{ color: 'var(--story-accent)' }}>
                    {activeSpec.index} · {activeSpec.category}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-[#F5F7FA]">
                    {activeSpec.title}
                  </h3>
                  <p className="text-sm text-[#9BA5BE]">{activeSpec.subtitle}</p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={activeSpec.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    data-cursor="Source"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                    style={{ borderColor: 'var(--story-border-strong)', color: '#F5F7FA' }}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-white/10">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-medium text-[#8C96B2]">Problem</h4>
                  <p className="text-sm leading-relaxed text-[#C7CEE0]">{activeSpec.challenge}</p>
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xs font-medium text-[#8C96B2]">Architecture Approach</h4>
                  <p className="text-sm leading-relaxed text-[#C7CEE0]">{activeSpec.solution}</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-5 border-t border-white/10">
                <h4 className="text-xs font-medium text-[#8C96B2]">Execution Flow</h4>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSpec.pipeline.map((node, i) => (
                    <div key={`${activeSpec.id}-${node}`} className="flex items-center gap-2">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/12">
                        <span className="font-mono text-[10px]" style={{ color: 'var(--story-accent)' }}>
                          0{i + 1}
                        </span>
                        <span className="text-xs font-medium text-[#F5F7FA] whitespace-nowrap">{node}</span>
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs">
                <span className="font-mono text-[#F5F7FA]">{activeSpec.impact}</span>
                <span className="text-[#8C96B2]">{activeSpec.stack.join(' · ')}</span>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl surface-plate">
              <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-white/10 bg-white/[0.03]">
                <span className="font-mono text-xs text-[#8C96B2] truncate">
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
                className="w-full h-[350px] bg-[#0b1020] border-0"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

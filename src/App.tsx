import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { CustomCursor } from './components/CustomCursor';
import { Magnetic } from './components/Magnetic';
import { ProjectDeepDive } from './components/ProjectDeepDive';
import { ProjectLightbox } from './components/ProjectLightbox';
import { Reveal } from './components/Reveal';
import { SceneDock } from './components/SceneDock';
import { SpotlightCard } from './components/SpotlightCard';
import { TiltPortrait } from './components/TiltPortrait';
import { type FormationMode, type ShaderMood, WebGLStage } from './components/WebGLStage';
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
} from './data/portfolio';

const CATEGORIES: ProjectCategory[] = ['All', 'AI & Vision', 'Data & ML', 'Full-Stack', 'SQL & BI'];
const SECTION_IDS = ['top', 'work', 'deep-dive', 'experience', 'about', 'stack', 'contact'];

export default function App() {
  const [formation, setFormation] = useState<FormationMode>('gaussian');
  const [mood, setMood] = useState<ShaderMood>('ember');
  const [audioOn, setAudioOn] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [brokenCards, setBrokenCards] = useState<Record<string, boolean>>({});
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeSectionRef = useRef<string>('top');

  // Track scroll progress & play subtle section-transition sweep when crossing chapters
  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id && entry.target.id !== activeSectionRef.current) {
            const prevIdx = SECTION_IDS.indexOf(activeSectionRef.current);
            const nextIdx = SECTION_IDS.indexOf(entry.target.id);
            activeSectionRef.current = entry.target.id;
            if (prevIdx !== -1 && nextIdx !== -1) {
              soundEngine.playTransition(nextIdx > prevIdx ? 1 : -1);
            }
          }
        });
      },
      { threshold: 0.35 },
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  useEffect(() => {
    return () => {
      soundEngine.dispose();
    };
  }, []);

  const handleToggleAudio = useCallback(async () => {
    const next = await soundEngine.toggle();
    setAudioOn(next);
  }, []);

  const handleFormationChange = useCallback((mode: FormationMode) => {
    setFormation(mode);
    setPulseCount((c) => c + 1);
    soundEngine.playTransition(1);
  }, []);

  const handleMoodChange = useCallback((nextMood: ShaderMood) => {
    setMood(nextMood);
    soundEngine.playFilterSwitch();
  }, []);

  const handlePulse = useCallback(() => {
    setPulseCount((c) => c + 1);
    soundEngine.playPulse(0.95);
  }, []);

  const handleNavClick = useCallback((direction = 1) => {
    soundEngine.playTransition(direction);
    setPulseCount((c) => c + 1);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      soundEngine.playClick();
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }, []);

  const openProject = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
    soundEngine.playTransition(1);
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
    soundEngine.playTransition(-1);
  }, []);

  const allArchive = useMemo(() => {
    if (category === 'All') return ARCHIVE_PROJECTS;
    return ARCHIVE_PROJECTS.filter((p) => p.category === category);
  }, [category]);

  const filteredFeatured = useMemo(() => {
    if (category === 'All') return FEATURED_PROJECTS;
    return FEATURED_PROJECTS.filter((p) => p.category === category);
  }, [category]);

  return (
    <div className="relative min-h-screen bg-[#0B1022] text-[#F7F3EC] selection:bg-[#FF7A59] selection:text-[#0B1022]">
      {/* Fixed 3D anime twilight sky, parallax mountains, sakura petals, math glyphs & shatter-destruction relic */}
      <WebGLStage formation={formation} mood={mood} pulseCount={pulseCount} />

      {/* Measured vertical readability scrim preventing sky/cloud glare behind scrolled copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,12,28,0.42) 0%, rgba(8,12,28,0.22) 38%, rgba(8,12,28,0.58) 100%)',
        }}
      />

      {/* Custom trailing-physics magnetic cursor */}
      <CustomCursor />

      {/* Top Bar Contract: exactly 3 zones (wordmark — 4 nav links — 1 primary action) */}
      <header className="fixed inset-x-0 top-0 z-30 h-16 bg-[#090D1E]/90 border-b border-[#F7F3EC]/14">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-6">
          <a
            href="#top"
            onClick={() => handleNavClick(-1)}
            data-cursor="Home"
            className="text-lg font-semibold tracking-tight text-[#F7F3EC] whitespace-nowrap shrink-0"
          >
            {PROFILE.name}
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#D1CDDC]" aria-label="Primary navigation">
            <a
              href="#work"
              onClick={() => handleNavClick(1)}
              className="hover:text-[#F7F3EC] transition-colors whitespace-nowrap shrink-0"
            >
              Work
            </a>
            <a
              href="#deep-dive"
              onClick={() => handleNavClick(1)}
              className="hover:text-[#F7F3EC] transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <a
              href="#experience"
              onClick={() => handleNavClick(1)}
              className="hover:text-[#F7F3EC] transition-colors whitespace-nowrap shrink-0"
            >
              Experience
            </a>
            <a
              href="#stack"
              onClick={() => handleNavClick(1)}
              className="hover:text-[#F7F3EC] transition-colors whitespace-nowrap shrink-0"
            >
              Stack
            </a>
          </nav>

          <a
            href="#contact"
            onClick={() => handleNavClick(1)}
            data-cursor="Hire"
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#FF7A59] text-[#0B1022] hover:bg-[#F7F3EC] transition-colors whitespace-nowrap shrink-0"
          >
            Hire Me
          </a>
        </div>
        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="absolute bottom-[-1px] left-0 h-[1px] w-full bg-[#FF7A59] origin-left"
          style={{ transform: 'scaleX(0)' }}
        />
      </header>

      <main className="relative z-10 pt-16">
        {/* Hero Section */}
        <section id="top" className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1200px] flex-col justify-between px-6 pt-12 pb-24 lg:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8 my-auto">
            <div className="lg:col-span-7 space-y-7 reading-panel rounded-2xl p-7 sm:p-10">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D1CDDC]">
                <span>{PROFILE.availability}</span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE.location}</span>
              </div>

              <h1 className="text-[clamp(2.5rem,5vw,4.35rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#F7F3EC] max-w-2xl">
                Turning raw data into{' '}
                <span className="font-serif italic font-normal text-[#FF7A59]">measurable</span> intelligence.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#E3E0EA] max-w-xl">
                {PROFILE.heroLead}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Magnetic strength={0.22}>
                  <a
                    href="#work"
                    onClick={() => handleNavClick(1)}
                    data-cursor="Explore"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg bg-[#F7F3EC] text-[#0B1022] hover:bg-[#FF7A59] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore Case Studies</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Magnetic>
                <Magnetic strength={0.18}>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playClick()}
                    data-cursor="LinkedIn"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border border-[#F7F3EC]/26 bg-[#0B1022]/85 text-[#F7F3EC] hover:border-[#FF7A59] hover:text-[#FF7A59] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>Connect on LinkedIn</span>
                  </a>
                </Magnetic>
              </div>
            </div>

            <div className="lg:col-span-5 flex lg:justify-end">
              <TiltPortrait
                className="w-full max-w-[290px] sm:max-w-[310px]"
                caption={`${PROFILE.role}`}
              />
            </div>
          </div>

          {/* Full-width verified impact metric strip inside high-contrast twilight panel */}
          <div className="mt-12 reading-panel rounded-2xl px-6 sm:px-9 py-7 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F7F3EC] font-mono tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs text-[#C6C2D4]">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Subtle Mathematical Marquee Ribbon */}
        <div
          aria-hidden="true"
          className="marquee-wrapper overflow-hidden border-y border-[#F7F3EC]/16 bg-[#090D1E]/90 py-4"
        >
          <div className="marquee-track">
            {[...MARQUEE_TERMS, ...MARQUEE_TERMS].map((term, idx) => (
              <span
                key={`${term}-${idx}`}
                className="inline-flex items-center gap-8 px-4 text-sm sm:text-base font-serif italic text-[#E2DFEB] whitespace-nowrap"
              >
                <span>{term}</span>
                <span className="h-1 w-1 rounded-full bg-[#FF7A59]" />
              </span>
            ))}
          </div>
        </div>

        {/* 01. Selected Case Studies */}
        <section id="work" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 space-y-12">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 reading-panel rounded-2xl p-7 sm:p-9">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-mono text-[#FF7A59]">01. Selected Case Studies</p>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F3EC]">
                Engineered for real-world impact.
              </h2>
              <p className="text-sm sm:text-base text-[#D6D2E0] leading-relaxed">
                Production computer vision, NLP pipelines, voice LLM platforms, and analytical systems built end to end.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-[#141A36] border border-[#F7F3EC]/16 rounded-xl self-start"
              role="tablist"
              aria-label="Filter case studies"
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
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'bg-[#F7F3EC] text-[#0B1022]' : 'text-[#C6C2D4] hover:text-[#F7F3EC]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </Reveal>

          {filteredFeatured.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFeatured.map((project, idx) => {
                const isWide = category === 'All' && idx === 0;
                const imgBroken = brokenCards[project.id];
                return (
                  <Reveal key={project.id} delay={idx * 65} className={isWide ? 'lg:col-span-2' : ''}>
                    <SpotlightCard
                      onClick={() => openProject(project)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openProject(project);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      cursorLabel="View"
                      maxTilt={6}
                      className="group h-full rounded-2xl surface-plate hover:border-[#FF7A59]/65 transition-colors"
                    >
                      <div
                        className={`relative w-full overflow-hidden bg-[#0A0F24] ${
                          isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'
                        }`}
                      >
                        {project.image && !imgBroken ? (
                          <img
                            src={project.image}
                            alt={`${project.title} showcase artwork`}
                            referrerPolicy="no-referrer"
                            onError={() => setBrokenCards((prev) => ({ ...prev, [project.id]: true }))}
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#141A36] text-lg font-medium text-[#C6C2D4]">
                            {project.title}
                          </div>
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F20] via-transparent to-transparent opacity-72" />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-4">
                            <h3 className="text-xl font-semibold tracking-tight text-[#F7F3EC] group-hover:text-[#FF7A59] transition-colors">
                              {project.title}
                            </h3>
                            <ArrowUpRight className="h-4 w-4 text-[#C6C2D4] group-hover:text-[#FF7A59] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                          </div>
                          <p className="text-sm leading-relaxed text-[#D8D4E2]">{project.summary}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#C2BED0] font-mono tabular-nums">
                          {project.impactLabel && (
                            <>
                              <span className="text-[#FF7A59]">{project.impactLabel}</span>
                              <span aria-hidden="true">·</span>
                            </>
                          )}
                          <span>{project.language}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.year}</span>
                        </div>
                      </div>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>
          )}

          {/* Hairline-Ruled Additional Case Studies inside crisp reading plate */}
          <Reveal className="reading-panel rounded-2xl p-6 sm:p-8">
            <div className="flex items-end justify-between pb-4 border-b border-[#F7F3EC]/14">
              <h3 className="text-lg font-medium text-[#F7F3EC]">Additional Systems &amp; Research</h3>
              <span className="text-xs font-mono text-[#C6C2D4]">{category === 'All' ? 'Selected Index' : category}</span>
            </div>

            {allArchive.length === 0 ? (
              <p className="py-12 text-sm text-[#C6C2D4]">No case studies match this filter.</p>
            ) : (
              <div className="divide-y divide-[#F7F3EC]/12">
                {allArchive.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => openProject(project)}
                    data-cursor="Inspect"
                    className="group grid w-full grid-cols-1 md:grid-cols-12 items-baseline gap-2 md:gap-6 py-5 text-left hover:bg-[#F7F3EC]/[0.05] px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <span className="md:col-span-4 text-base font-medium text-[#F7F3EC] group-hover:text-[#FF7A59] transition-colors">
                      {project.title}
                    </span>
                    <span className="md:col-span-5 text-sm text-[#D2CEDC] line-clamp-2 md:line-clamp-1">
                      {project.summary}
                    </span>
                    <span className="md:col-span-3 flex items-center md:justify-end gap-2 text-xs text-[#C6C2D4] font-mono tabular-nums whitespace-nowrap">
                      <span>{project.impactLabel || project.language}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#C6C2D4] group-hover:text-[#FF7A59] transition-colors shrink-0" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Reveal>
        </section>

        {/* 02. Interactive Project Architecture & Embedded HTML Lab */}
        <ProjectDeepDive />

        {/* 03. Experience & Education — Recruiter Focus */}
        <section id="experience" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 border-t border-[#F7F3EC]/14 space-y-12">
          <Reveal className="space-y-3 max-w-2xl reading-panel rounded-2xl p-7 sm:p-8">
            <p className="text-xs font-mono text-[#FF7A59]">03. Experience &amp; Education</p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F3EC]">
              Track record across industry and instruction.
            </h2>
          </Reveal>

          <div className="reading-panel rounded-2xl px-6 sm:px-10 divide-y divide-[#F7F3EC]/12">
            {EXPERIENCE_ITEMS.map((exp, idx) => (
              <Reveal key={exp.id} delay={idx * 75}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 py-10">
                  <div className="lg:col-span-4 space-y-1.5">
                    <p className="text-xs font-mono text-[#FF7A59] tabular-nums">{exp.period}</p>
                    <h3 className="text-xl font-semibold text-[#F7F3EC]">{exp.role}</h3>
                    <p className="text-sm text-[#D2CEDC]">
                      {exp.organization} · {exp.location}
                    </p>
                  </div>

                  <div className="lg:col-span-8 space-y-5">
                    <p className="text-base leading-relaxed text-[#E9E5F0]">{exp.summary}</p>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-[#D8D4E2]">
                      {exp.achievements.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="mt-2 h-1 w-1 rounded-full bg-[#FF7A59] shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="pt-1 text-xs font-mono text-[#C2BED0]">{exp.stack.join(' · ')}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {EDUCATION_ITEMS.map((edu) => (
              <div key={edu.id} className="reading-panel rounded-2xl p-7 space-y-2">
                <p className="text-xs font-mono text-[#C6C2D4] tabular-nums">{edu.period}</p>
                <h3 className="text-lg font-semibold text-[#F7F3EC]">{edu.degree}</h3>
                <p className="text-sm text-[#FF7A59]">{edu.institution}</p>
                <p className="text-sm text-[#D6D2E0] leading-relaxed">{edu.note}</p>
              </div>
            ))}
          </Reveal>
        </section>

        {/* 04. About & Practice */}
        <section id="about" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 border-t border-[#F7F3EC]/14">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-12 lg:gap-16">
            <Reveal className="lg:col-span-5 lg:sticky lg:top-28">
              <TiltPortrait className="w-full max-w-[380px]" caption={`${PROFILE.education} · ${PROFILE.experience}`} />
            </Reveal>

            <Reveal className="lg:col-span-7 reading-panel rounded-2xl p-7 sm:p-10 space-y-10" delay={90}>
              <div className="space-y-4">
                <p className="text-xs font-mono text-[#FF7A59]">04. About &amp; Practice</p>
                <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F3EC]">
                  The person behind the models.
                </h2>
                <blockquote className="pt-2 font-serif italic text-2xl sm:text-3xl leading-snug text-[#FFF2E6]">
                  &ldquo;{PROFILE.manifesto}&rdquo;
                </blockquote>
              </div>

              <div className="space-y-5 text-base leading-relaxed text-[#E3E0EA] max-w-2xl">
                {PROFILE.aboutParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <div className="pt-8 border-t border-[#F7F3EC]/14 space-y-6">
                <h3 className="text-lg font-medium text-[#F7F3EC]">Current Research Focus</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
                  {ROADMAP_PILLARS.map((pillar) => (
                    <div key={pillar.index} className="space-y-1.5">
                      <p className="text-xs font-mono text-[#FF7A59] tabular-nums">{pillar.index}</p>
                      <h4 className="text-base font-semibold text-[#F7F3EC]">{pillar.title}</h4>
                      <p className="text-sm text-[#D6D2E0] leading-relaxed">{pillar.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 05. Technical Universe */}
        <section id="stack" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 border-t border-[#F7F3EC]/14 space-y-12">
          <Reveal className="space-y-3 max-w-2xl reading-panel rounded-2xl p-7 sm:p-8">
            <p className="text-xs font-mono text-[#FF7A59]">05. Technical Universe</p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F3EC]">
              Tools are the medium. Thinking is the craft.
            </h2>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 rounded-2xl overflow-hidden border border-[#F7F3EC]/15 bg-[#0A0E1E]/90 shadow-[0_20px_55px_rgba(4,6,16,0.5)]">
              {TECH_GROUPS.map((group) => (
                <div
                  key={group.index}
                  className="flex flex-col justify-between gap-6 p-7 sm:p-8 border-r border-b border-[#F7F3EC]/12"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs text-[#FF7A59] tabular-nums">{group.index}</span>
                    <h3 className="text-xl font-semibold tracking-tight text-[#F7F3EC]">{group.title}</h3>
                    <p className="text-xs text-[#C6C2D4]">{group.caption}</p>
                  </div>
                  <p className="text-sm leading-relaxed text-[#E3E0EA]">{group.items.join(' · ')}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 06. Contact / Hire Me */}
        <section
          id="contact"
          className="mx-auto max-w-[1200px] px-6 pt-24 pb-36 sm:pt-32 sm:pb-40 border-t border-[#F7F3EC]/14"
        >
          <Reveal className="reading-panel rounded-2xl p-8 sm:p-12 space-y-10">
            <div className="max-w-3xl space-y-5">
              <p className="text-xs font-mono text-[#FF7A59]">06. Hire &amp; Collaborate</p>
              <h2 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05] text-[#F7F3EC]">
                Ready to build{' '}
                <span className="font-serif italic font-normal text-[#FF7A59]">high-impact</span> AI systems together?
              </h2>
              <p className="text-base sm:text-lg text-[#DCD8E6] max-w-xl leading-relaxed">
                Available for Data Scientist, AI/ML Engineer, and Applied GenAI roles—plus technical workshops and consulting.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="Copy"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium rounded-lg bg-[#FF7A59] text-[#0B1022] hover:bg-[#F7F3EC] transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedEmail ? <Check className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                  <span>{copiedEmail ? 'Email Copied' : PROFILE.email}</span>
                  {!copiedEmail && <Copy className="h-3.5 w-3.5 opacity-70" />}
                </button>
              </Magnetic>
              <Magnetic strength={0.18}>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playClick()}
                  data-cursor="LinkedIn"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium rounded-lg border border-[#F7F3EC]/24 bg-[#0B1022]/85 text-[#F7F3EC] hover:border-[#FF7A59] hover:text-[#FF7A59] transition-colors whitespace-nowrap shrink-0"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </Magnetic>
              <Magnetic strength={0.18}>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playClick()}
                  data-cursor="GitHub"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium rounded-lg border border-[#F7F3EC]/24 bg-[#0B1022]/85 text-[#F7F3EC] hover:border-[#FF7A59] hover:text-[#FF7A59] transition-colors whitespace-nowrap shrink-0"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </Magnetic>
            </div>

            <footer className="pt-8 border-t border-[#F7F3EC]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#C6C2D4]">
              <p>
                &copy; {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
              </p>
              <p>Learn deeply. Build boldly. Share generously.</p>
            </footer>
          </Reveal>
        </section>
      </main>

      {/* Collapsible Bottom Control Dock for Math Particle Manifolds, Shaders & Web Audio */}
      <SceneDock
        formation={formation}
        onFormationChange={handleFormationChange}
        mood={mood}
        onMoodChange={handleMoodChange}
        audioOn={audioOn}
        onToggleAudio={handleToggleAudio}
        onPulse={handlePulse}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((c) => !c)}
      />

      {/* Fullscreen Case Study Modal */}
      <ProjectLightbox project={selectedProject} onClose={closeProject} />
    </div>
  );
}

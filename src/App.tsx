import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { AnimeStoryStage } from './components/AnimeStoryStage';
import { CustomCursor } from './components/CustomCursor';
import { Magnetic } from './components/Magnetic';
import { ProjectDeepDive } from './components/ProjectDeepDive';
import { ProjectLightbox } from './components/ProjectLightbox';
import { Reveal } from './components/Reveal';
import { SceneDock } from './components/SceneDock';
import { SpotlightCard } from './components/SpotlightCard';
import { StoryChapterBand } from './components/StoryChapterBand';
import { StoryChapterRail } from './components/StoryChapterRail';
import { TiltPortrait } from './components/TiltPortrait';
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
  const [audioOn, setAudioOn] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [brokenCards, setBrokenCards] = useState<Record<string, boolean>>({});
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeSectionRef = useRef<string>('top');

  // Track scroll progress bar & subtle section-transition chime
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

  const handleStoryProgress = useCallback((ratio: number) => {
    setStoryProgress((prev) => (Math.abs(prev - ratio) > 0.008 ? ratio : prev));
  }, []);

  const handleJumpChapter = useCallback((progress: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: Math.round(maxScroll * progress), behavior: 'smooth' });
    soundEngine.playFilterSwitch();
  }, []);

  const handleToggleAudio = useCallback(async () => {
    const next = await soundEngine.toggle();
    setAudioOn(next);
  }, []);

  const handleNavClick = useCallback((direction = 1) => {
    soundEngine.playTransition(direction);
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
    <div className="relative min-h-screen" style={{ color: 'var(--story-ink)' }}>
      {/* Continuous Morning -> Clear Sky -> Golden Hour -> Twilight -> Blue Hour -> Midnight Anime Scenery */}
      <AnimeStoryStage onProgressTick={handleStoryProgress} />

      {/* Custom trailing-physics magnetic cursor */}
      <CustomCursor />

      {/* Top Bar Contract: exactly 3 zones (wordmark — 4 nav links — 1 primary action) */}
      <header className="fixed inset-x-0 top-0 z-30 h-16 story-header">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-6">
          <a
            href="#top"
            onClick={() => handleNavClick(-1)}
            data-cursor="Home"
            className="text-lg font-semibold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--story-ink)' }}
          >
            {PROFILE.name}
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm"
            style={{ color: 'var(--story-muted)' }}
            aria-label="Primary navigation"
          >
            <a
              href="#work"
              onClick={() => handleNavClick(1)}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0"
              style={{ color: 'var(--story-ink-soft)' }}
            >
              Work
            </a>
            <a
              href="#deep-dive"
              onClick={() => handleNavClick(1)}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0"
              style={{ color: 'var(--story-ink-soft)' }}
            >
              Architecture
            </a>
            <a
              href="#experience"
              onClick={() => handleNavClick(1)}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0"
              style={{ color: 'var(--story-ink-soft)' }}
            >
              Experience
            </a>
            <a
              href="#stack"
              onClick={() => handleNavClick(1)}
              className="hover:opacity-100 opacity-85 transition-opacity whitespace-nowrap shrink-0"
              style={{ color: 'var(--story-ink-soft)' }}
            >
              Stack
            </a>
          </nav>

          <a
            href="#contact"
            onClick={() => handleNavClick(1)}
            data-cursor="Hire"
            className="px-4 py-2 text-xs font-medium rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--story-accent)',
              color: 'var(--story-accent-ink)',
            }}
          >
            Hire Me
          </a>
        </div>
        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="absolute bottom-[-1px] left-0 h-[2px] w-full origin-left"
          style={{ backgroundColor: 'var(--story-accent)', transform: 'scaleX(0)' }}
        />
      </header>

      <main className="relative z-10 pt-16">
        {/* Morning Arrival / Hero Section */}
        <section
          id="top"
          className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1200px] flex-col justify-between px-6 pt-12 pb-24 lg:pt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8 my-auto">
            <div className="lg:col-span-7 space-y-7 reading-panel rounded-2xl p-7 sm:p-10">
              <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--story-muted)' }}>
                <span className="font-mono" style={{ color: 'var(--story-accent)' }}>06:15 · Morning</span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE.availability}</span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE.location}</span>
              </div>

              <h1
                className="text-[clamp(2.5rem,5vw,4.35rem)] font-semibold leading-[1.04] tracking-[-0.03em] max-w-2xl"
                style={{ color: 'var(--story-ink)' }}
              >
                Turning raw data into{' '}
                <span className="font-serif italic font-normal" style={{ color: 'var(--story-accent)' }}>
                  measurable
                </span>{' '}
                intelligence.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed max-w-xl" style={{ color: 'var(--story-ink-soft)' }}>
                {PROFILE.heroLead}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Magnetic strength={0.22}>
                  <a
                    href="#work"
                    onClick={() => handleNavClick(1)}
                    data-cursor="Explore"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: 'var(--story-ink)',
                      color: 'var(--story-surface)',
                    }}
                  >
                    <span>Explore Case Studies</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Magnetic>
                <Magnetic strength={0.18}>
                  <a
                    href="#deep-dive"
                    onClick={() => handleNavClick(1)}
                    data-cursor="Inspect"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                    style={{
                      borderColor: 'var(--story-border-strong)',
                      backgroundColor: 'var(--story-chip)',
                      color: 'var(--story-ink)',
                    }}
                  >
                    <span>Architecture Lab</span>
                    <ArrowUpRight className="h-4 w-4" />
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

          <div className="mt-12 reading-panel rounded-2xl px-6 sm:px-9 py-7 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p
                  className="text-2xl sm:text-3xl font-semibold tracking-tight font-mono tabular-nums"
                  style={{ color: 'var(--story-ink)' }}
                >
                  {metric.value}
                </p>
                <p className="text-xs" style={{ color: 'var(--story-muted)' }}>{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Adaptive Marquee Ribbon */}
        <div
          aria-hidden="true"
          className="marquee-wrapper overflow-hidden border-y py-4"
          style={{
            backgroundColor: 'var(--story-header)',
            borderColor: 'var(--story-border)',
          }}
        >
          <div className="marquee-track">
            {[...MARQUEE_TERMS, ...MARQUEE_TERMS].map((term, idx) => (
              <span
                key={`${term}-${idx}`}
                className="inline-flex items-center gap-8 px-4 text-sm sm:text-base font-serif italic whitespace-nowrap"
                style={{ color: 'var(--story-ink-soft)' }}
              >
                <span>{term}</span>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--story-accent)' }} />
              </span>
            ))}
          </div>
        </div>

        {/* 01. Selected Case Studies (Clear Morning Sky) */}
        <section id="work" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 space-y-12">
          <StoryChapterBand
            numeral="I"
            time="10:00"
            chapter="Clear Sky"
            line="Every system starts with raw data—and a question worth measuring clearly."
          />
          <Reveal variant="up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 reading-panel rounded-2xl p-7 sm:p-9">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>
                01. Selected Case Studies
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
                Engineered for real-world impact.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                Production machine learning, NLP pipelines, voice LLM platforms, and analytical systems built end to end.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 border rounded-xl self-start"
              style={{ backgroundColor: 'var(--story-chip)', borderColor: 'var(--story-border)' }}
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
                    className="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                    style={
                      active
                        ? { backgroundColor: 'var(--story-ink)', color: 'var(--story-surface)' }
                        : { color: 'var(--story-muted)' }
                    }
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
                  <Reveal key={project.id} variant="scale" delay={idx * 65} className={isWide ? 'lg:col-span-2' : ''}>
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
                      className="group h-full rounded-2xl surface-plate transition-colors"
                    >
                      <div
                        className={`relative w-full overflow-hidden bg-[#141A36] ${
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
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-4">
                            <h3 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
                              {project.title}
                            </h3>
                            <ArrowUpRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                              style={{ color: 'var(--story-accent)' }}
                            />
                          </div>
                          <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                            {project.summary}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums" style={{ color: 'var(--story-muted)' }}>
                          {project.impactLabel && (
                            <>
                              <span style={{ color: 'var(--story-accent)' }}>{project.impactLabel}</span>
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

          {/* Hairline-Ruled Additional Case Studies */}
          <Reveal className="reading-panel rounded-2xl p-6 sm:p-8">
            <div className="flex items-end justify-between pb-4 border-b" style={{ borderColor: 'var(--story-border)' }}>
              <h3 className="text-lg font-medium" style={{ color: 'var(--story-ink)' }}>
                Additional Systems &amp; Research
              </h3>
              <span className="text-xs font-mono" style={{ color: 'var(--story-muted)' }}>
                {category === 'All' ? 'Selected Index' : category}
              </span>
            </div>

            {allArchive.length === 0 ? (
              <p className="py-12 text-sm" style={{ color: 'var(--story-muted)' }}>
                No case studies match this filter.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--story-border)' }}>
                {allArchive.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => openProject(project)}
                    data-cursor="Inspect"
                    style={{ borderColor: 'var(--story-border)' }}
                    className="group grid w-full grid-cols-1 md:grid-cols-12 items-baseline gap-2 md:gap-6 py-5 text-left px-2 -mx-2 rounded-lg transition-opacity hover:opacity-80"
                  >
                    <span className="md:col-span-4 text-base font-medium" style={{ color: 'var(--story-ink)' }}>
                      {project.title}
                    </span>
                    <span className="md:col-span-5 text-sm line-clamp-2 md:line-clamp-1" style={{ color: 'var(--story-ink-soft)' }}>
                      {project.summary}
                    </span>
                    <span
                      className="md:col-span-3 flex items-center md:justify-end gap-2 text-xs font-mono tabular-nums whitespace-nowrap"
                      style={{ color: 'var(--story-muted)' }}
                    >
                      <span>{project.impactLabel || project.language}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--story-accent)' }} />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Reveal>
        </section>

        {/* 02. Architecture & Embedded HTML Lab (Golden Hour) */}
        <ProjectDeepDive />

        {/* 03. Experience & Education (Twilight / Dusk) */}
        <section id="experience" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 border-t story-divider space-y-12">
          <StoryChapterBand
            numeral="III"
            time="19:00"
            chapter="Twilight"
            line="As the lanterns come alive, models move out of notebooks into real teams and classrooms."
          />
          <Reveal variant="up" className="space-y-3 max-w-2xl reading-panel rounded-2xl p-7 sm:p-8">
            <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>
              03. Experience &amp; Education
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
              Track record across industry and instruction.
            </h2>
          </Reveal>

          <div className="reading-panel rounded-2xl px-6 sm:px-10 divide-y" style={{ borderColor: 'var(--story-border)' }}>
            {EXPERIENCE_ITEMS.map((exp, idx) => (
              <Reveal key={exp.id} delay={idx * 75}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 py-10">
                  <div className="lg:col-span-4 space-y-1.5">
                    <p className="text-xs font-mono tabular-nums" style={{ color: 'var(--story-accent)' }}>
                      {exp.period}
                    </p>
                    <h3 className="text-xl font-semibold" style={{ color: 'var(--story-ink)' }}>{exp.role}</h3>
                    <p className="text-sm" style={{ color: 'var(--story-muted)' }}>
                      {exp.organization} · {exp.location}
                    </p>
                  </div>

                  <div className="lg:col-span-8 space-y-5">
                    <p className="text-base leading-relaxed" style={{ color: 'var(--story-ink)' }}>
                      {exp.summary}
                    </p>
                    <ul className="space-y-2.5 text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                      {exp.achievements.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span
                            className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: 'var(--story-accent)' }}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="pt-1 text-xs font-mono" style={{ color: 'var(--story-muted)' }}>
                      {exp.stack.join(' · ')}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {EDUCATION_ITEMS.map((edu) => (
              <div key={edu.id} className="reading-panel rounded-2xl p-7 space-y-2">
                <p className="text-xs font-mono tabular-nums" style={{ color: 'var(--story-muted)' }}>{edu.period}</p>
                <h3 className="text-lg font-semibold" style={{ color: 'var(--story-ink)' }}>{edu.degree}</h3>
                <p className="text-sm" style={{ color: 'var(--story-accent)' }}>{edu.institution}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>{edu.note}</p>
              </div>
            ))}
          </Reveal>
        </section>

        {/* 04. About & Practice (Blue Hour) */}
        <section id="about" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 border-t story-divider space-y-10">
          <StoryChapterBand
            numeral="IV"
            time="20:45"
            chapter="Blue Hour"
            line="Between research papers and production code, curiosity stays steady."
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-12 lg:gap-16">
            <Reveal variant="right" className="lg:col-span-5 lg:sticky lg:top-28">
              <TiltPortrait className="w-full max-w-[380px]" caption={`${PROFILE.education} · ${PROFILE.experience}`} />
            </Reveal>

            <Reveal variant="left" className="lg:col-span-7 reading-panel rounded-2xl p-7 sm:p-10 space-y-10" delay={90}>
              <div className="space-y-4">
                <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>04. About &amp; Practice</p>
                <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
                  The person behind the models.
                </h2>
                <blockquote className="pt-2 font-serif italic text-2xl sm:text-3xl leading-snug" style={{ color: 'var(--story-ink)' }}>
                  &ldquo;{PROFILE.manifesto}&rdquo;
                </blockquote>
              </div>

              <div className="space-y-5 text-base leading-relaxed max-w-2xl" style={{ color: 'var(--story-ink-soft)' }}>
                {PROFILE.aboutParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <div className="pt-8 border-t space-y-6" style={{ borderColor: 'var(--story-border)' }}>
                <h3 className="text-lg font-medium" style={{ color: 'var(--story-ink)' }}>Current Research Focus</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
                  {ROADMAP_PILLARS.map((pillar) => (
                    <div key={pillar.index} className="space-y-1.5">
                      <p className="text-xs font-mono tabular-nums" style={{ color: 'var(--story-accent)' }}>
                        {pillar.index}
                      </p>
                      <h4 className="text-base font-semibold" style={{ color: 'var(--story-ink)' }}>{pillar.title}</h4>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 05. Technical Universe */}
        <section id="stack" className="mx-auto max-w-[1200px] px-6 py-24 sm:py-32 border-t story-divider space-y-12">
          <StoryChapterBand
            numeral="V"
            time="22:10"
            chapter="Late Evening"
            line="Tools shift with the season; sound statistical thinking endures."
          />
          <Reveal variant="up" className="space-y-3 max-w-2xl reading-panel rounded-2xl p-7 sm:p-8">
            <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>05. Technical Universe</p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
              Tools are the medium. Thinking is the craft.
            </h2>
          </Reveal>

          <Reveal variant="scale">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 rounded-2xl overflow-hidden reading-panel">
              {TECH_GROUPS.map((group) => (
                <div
                  key={group.index}
                  className="flex flex-col justify-between gap-6 p-7 sm:p-8 border-r border-b"
                  style={{ borderColor: 'var(--story-border)' }}
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs tabular-nums" style={{ color: 'var(--story-accent)' }}>
                      {group.index}
                    </span>
                    <h3 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--story-ink)' }}>
                      {group.title}
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--story-muted)' }}>{group.caption}</p>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 06. Contact / Hire Me (Starry Midnight Chapter) */}
        <section
          id="contact"
          className="mx-auto max-w-[1200px] px-6 pt-24 pb-36 sm:pt-32 sm:pb-40 border-t story-divider space-y-10"
        >
          <StoryChapterBand
            numeral="VI"
            time="23:30"
            chapter="Midnight"
            line="Under a quiet sky, the next build begins with a single conversation."
          />
          <Reveal variant="scale" className="reading-panel rounded-2xl p-8 sm:p-12 space-y-10">
            <div className="max-w-3xl space-y-5">
              <p className="text-xs font-mono" style={{ color: 'var(--story-accent)' }}>
                23:30 · Midnight · 06. Hire &amp; Collaborate
              </p>
              <h2 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05]" style={{ color: 'var(--story-ink)' }}>
                Ready to build{' '}
                <span className="font-serif italic font-normal" style={{ color: 'var(--story-accent)' }}>
                  high-impact
                </span>{' '}
                AI systems together?
              </h2>
              <p className="text-base sm:text-lg max-w-xl leading-relaxed" style={{ color: 'var(--story-ink-soft)' }}>
                Available for Data Scientist, AI/ML Engineer, and Applied GenAI roles—plus technical workshops and consulting.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor="Copy"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--story-accent)',
                    color: 'var(--story-accent-ink)',
                  }}
                >
                  {copiedEmail ? <Check className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                  <span>{copiedEmail ? 'Email Copied' : PROFILE.email}</span>
                  {!copiedEmail && <Copy className="h-3.5 w-3.5 opacity-75" />}
                </button>
              </Magnetic>
              <Magnetic strength={0.18}>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playClick()}
                  data-cursor="LinkedIn"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium rounded-lg border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                  style={{
                    borderColor: 'var(--story-border-strong)',
                    backgroundColor: 'var(--story-chip)',
                    color: 'var(--story-ink)',
                  }}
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
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium rounded-lg border transition-opacity hover:opacity-80 whitespace-nowrap shrink-0"
                  style={{
                    borderColor: 'var(--story-border-strong)',
                    backgroundColor: 'var(--story-chip)',
                    color: 'var(--story-ink)',
                  }}
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </Magnetic>
            </div>

            <footer
              className="pt-8 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              style={{ borderColor: 'var(--story-border)', color: 'var(--story-muted)' }}
            >
              <p>
                &copy; {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
              </p>
              <p>Learn deeply. Build boldly. Share generously.</p>
            </footer>
          </Reveal>
        </section>
      </main>

      {/* Minimal vertical chapter progress rail on wide screens */}
      <StoryChapterRail storyProgress={storyProgress} onJumpChapter={handleJumpChapter} />

      {/* Story Time Navigation Dock (Morning -> Clear Sky -> Golden Hour -> Twilight -> Blue Hour -> Midnight) */}
      <SceneDock
        storyProgress={storyProgress}
        onJumpChapter={handleJumpChapter}
        audioOn={audioOn}
        onToggleAudio={handleToggleAudio}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((c) => !c)}
      />

      {/* Fullscreen Case Study Modal */}
      <ProjectLightbox project={selectedProject} onClose={closeProject} />
    </div>
  );
}

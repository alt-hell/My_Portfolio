import { ChevronDown, ChevronUp, Radio, Volume2, VolumeX } from 'lucide-react';
import { useEffect } from 'react';
import type { FormationMode, ShaderMood } from './WebGLStage';

interface SceneDockProps {
  formation: FormationMode;
  onFormationChange: (mode: FormationMode) => void;
  mood: ShaderMood;
  onMoodChange: (mood: ShaderMood) => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  onPulse: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

const FORMATIONS: { id: FormationMode; label: string }[] = [
  { id: 'gaussian', label: 'Gaussian' },
  { id: 'lorenz', label: 'Lorenz' },
  { id: 'torus', label: 'Torus' },
  { id: 'lattice', label: 'Lattice' },
];

const MOODS: { id: ShaderMood; label: string; swatch: string }[] = [
  { id: 'ember', label: 'Dusk', swatch: '#FF7A59' },
  { id: 'silver', label: 'Dawn', swatch: '#7EC8E3' },
  { id: 'obsidian', label: 'Moonlit', swatch: '#F6B96E' },
];

export function SceneDock({
  formation,
  onFormationChange,
  mood,
  onMoodChange,
  audioOn,
  onToggleAudio,
  onPulse,
  collapsed,
  onToggleCollapsed,
}: SceneDockProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        onToggleCollapsed();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleCollapsed]);

  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 flex flex-col items-center max-w-[95vw]">
      <button
        type="button"
        onClick={onToggleCollapsed}
        data-cursor="Dock"
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show scene controls' : 'Hide scene controls'}
        className="mb-1.5 flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-[#C6C2D4] hover:text-[#F7F3EC] bg-[#0A0F24]/92 border border-[#F7F3EC]/16 rounded-t-lg transition-colors whitespace-nowrap shrink-0"
      >
        {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        <span>{collapsed ? 'Controls' : 'Hide Controls'}</span>
      </button>

      <div
        className={`transition-all duration-200 ease-out origin-bottom ${
          collapsed ? 'pointer-events-none opacity-0 translate-y-4 h-0 overflow-hidden' : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-3 px-3 py-2 bg-[#0A0F24]/94 border border-[#F7F3EC]/16 rounded-xl shadow-[0_14px_40px_rgba(4,6,18,0.65)]">
          {/* Math Manifold Segmented Switcher */}
          <div className="flex items-center gap-1 bg-[#141A36] p-0.5 rounded-lg" role="group" aria-label="Mathematical particle formation">
            {FORMATIONS.map((item) => {
              const active = formation === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onFormationChange(item.id)}
                  data-cursor="Morph"
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-[#FF7A59] text-[#0B1022]' : 'text-[#C6C2D4] hover:text-[#F7F3EC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <span className="hidden sm:block h-5 w-px bg-[#F7F3EC]/14" aria-hidden="true" />

          {/* Shader Mood Swatches */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Shader finish">
            {MOODS.map((m) => {
              const active = mood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onMoodChange(m.id)}
                  title={m.label}
                  aria-label={`${m.label} shader mood`}
                  aria-pressed={active}
                  data-cursor={m.label}
                  className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors shrink-0 ${
                    active ? 'border-[#F7F3EC]' : 'border-[#F7F3EC]/18 hover:border-[#F7F3EC]/50'
                  }`}
                >
                  <span className="h-3.5 w-3.5 rounded-sm" style={{ backgroundColor: m.swatch }} />
                </button>
              );
            })}
          </div>

          <span className="hidden sm:block h-5 w-px bg-[#F7F3EC]/14" aria-hidden="true" />

          {/* Pulse Wave Trigger */}
          <button
            type="button"
            onClick={onPulse}
            data-cursor="Pulse"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F7F3EC] bg-[#141A36] hover:bg-[#1E274D] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Radio className="h-3.5 w-3.5 text-[#FF7A59]" />
            <span>Pulse</span>
          </button>

          {/* Procedural Web Audio Toggle */}
          <button
            type="button"
            onClick={onToggleAudio}
            data-cursor="Sound"
            aria-pressed={audioOn}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              audioOn
                ? 'bg-[#F7F3EC] text-[#0B1022]'
                : 'text-[#F7F3EC] bg-[#141A36] hover:bg-[#1E274D]'
            }`}
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{audioOn ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

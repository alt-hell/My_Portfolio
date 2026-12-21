import { type PointerEvent, useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface StickerDef {
  id: string;
  label: string;
  sub?: string;
  x: number; // viewport %
  y: number; // viewport %
  rot: number;
  bg: string;
  fg: string;
  accent?: string;
  shape: 'pill' | 'circle' | 'ticket' | 'shield' | 'badge';
}

const DEFAULT_STICKERS: StickerDef[] = [
  { id: 'py', label: 'PYTHON', sub: '3.12', x: 4.5, y: 20, rot: -11, bg: '#2B4278', fg: '#F5EFE0', accent: '#DFBE76', shape: 'ticket' },
  { id: 'pt', label: 'PYTORCH', x: 4.2, y: 47, rot: 8, bg: '#B63D2E', fg: '#FAF5E8', shape: 'pill' },
  { id: 'loc', label: 'IND · IN', sub: 'SURAT', x: 4.8, y: 74, rot: -7, bg: '#F5EFE0', fg: '#1F2421', accent: '#1E6B68', shape: 'circle' },
  { id: 'sql', label: 'SQL', sub: 'MY · PG', x: 95.2, y: 20, rot: 12, bg: '#1E6B68', fg: '#FAF5E8', shape: 'circle' },
  { id: 'mlops', label: 'MLOPS', x: 95.4, y: 47, rot: -9, bg: '#DFBE76', fg: '#191614', shape: 'ticket' },
  { id: 'genai', label: 'GEN AI', sub: 'RAG', x: 95.2, y: 74, rot: 10, bg: '#6B3A5E', fg: '#FAF5E8', shape: 'badge' },
  { id: 'open', label: 'OPEN TO WORK', x: 16, y: 92.5, rot: -3, bg: '#F5EFE0', fg: '#B63D2E', shape: 'pill' },
  { id: 'cv', label: 'CV & ONNX', x: 84, y: 92.5, rot: 4, bg: '#2F5D3A', fg: '#FAF5E8', shape: 'ticket' },
];

const STORAGE_KEY = 'sohail_passport_stickers_v3';

interface StickerLayerProps {
  visible: boolean;
  resetSignal: number;
}

/**
 * Playful draggable die-cut vinyl & archival stickers resting on the emerald felt desk.
 * Users can rearrange them freely with mouse or touch; positions persist locally.
 */
export function StickerLayer({ visible, resetSignal }: StickerLayerProps) {
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {};
  });
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [zOrder, setZOrder] = useState<string[]>(DEFAULT_STICKERS.map((s) => s.id));

  useEffect(() => {
    if (resetSignal === 0) return;
    setPositions({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    soundEngine.playStickerTick(true);
  }, [resetSignal]);

  if (!visible) return null;

  const startDrag = (e: PointerEvent<HTMLButtonElement>, def: StickerDef) => {
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setDraggingId(def.id);
    setZOrder((prev) => [...prev.filter((id) => id !== def.id), def.id]);
    soundEngine.playStickerTick(false);

    const startX = e.clientX;
    const startY = e.clientY;
    const base = positions[def.id] || { x: def.x, y: def.y };
    const startPxX = (base.x / 100) * window.innerWidth;
    const startPxY = (base.y / 100) * window.innerHeight;

    const onMove = (ev: globalThis.PointerEvent) => {
      const nx = Math.max(4, Math.min(96, ((startPxX + (ev.clientX - startX)) / window.innerWidth) * 100));
      const ny = Math.max(10, Math.min(94, ((startPxY + (ev.clientY - startY)) / window.innerHeight) * 100));
      setPositions((prev) => {
        const next = { ...prev, [def.id]: { x: nx, y: ny } };
        return next;
      });
    };

    const onUp = (ev: globalThis.PointerEvent) => {
      setDraggingId(null);
      soundEngine.playStickerTick(true);
      target.releasePointerCapture(ev.pointerId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setPositions((latest) => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(latest));
        } catch {
          // ignore
        }
        return latest;
      });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="hidden md:block fixed inset-0 z-20 pointer-events-none" aria-label="Draggable desk stickers">
      {DEFAULT_STICKERS.map((s) => {
        const pos = positions[s.id] || { x: s.x, y: s.y };
        const isDragging = draggingId === s.id;
        const zIdx = 20 + zOrder.indexOf(s.id);

        const shapeClasses =
          s.shape === 'circle'
            ? 'h-16 w-16 rounded-full flex flex-col items-center justify-center text-center'
            : s.shape === 'ticket'
              ? 'px-3.5 py-1.5 rounded-md'
              : s.shape === 'badge'
                ? 'px-3 py-2 rounded-xl text-center'
                : 'px-3.5 py-1.5 rounded-full';

        return (
          <button
            key={s.id}
            type="button"
            onPointerDown={(e) => startDrag(e, s)}
            data-cursor="Drag"
            aria-label={`${s.label} sticker — drag to move`}
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              zIndex: zIdx,
              backgroundColor: s.bg,
              color: s.fg,
              borderColor: '#FAF5E8',
              transform: `translate(-50%, -50%) rotate(${isDragging ? s.rot * 0.4 : s.rot}deg) scale(${isDragging ? 1.12 : 1})`,
              boxShadow: isDragging
                ? '0 16px 28px rgba(0, 0, 0, 0.48)'
                : '0 6px 14px rgba(0, 0, 0, 0.34)',
            }}
            className={`pointer-events-auto absolute border-[3px] font-mono select-none cursor-grab active:cursor-grabbing transition-[transform,box-shadow] duration-150 ${shapeClasses}`}
          >
            <span className="block text-[10px] font-semibold tracking-[0.09em] whitespace-nowrap leading-tight">
              {s.label}
            </span>
            {s.sub && (
              <span
                className="block text-[7.5px] tracking-[0.08em] opacity-85 whitespace-nowrap leading-tight mt-0.5"
                style={s.accent ? { color: s.accent } : undefined}
              >
                {s.sub}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

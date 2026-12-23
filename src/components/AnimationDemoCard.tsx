import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { UmbrielAnimationItem, UmbrielConfigModel } from '../umbriel/types';
import { stripHexAlpha } from '../umbriel/parser';
import { AppLang, tr } from '../i18n/translations';

export type AnimationEventKey = keyof Omit<UmbrielConfigModel['animation'], 'enabled'>;

interface AnimationDemoCardProps {
  umbriel: UmbrielConfigModel;
  demoEvent: AnimationEventKey | 'all';
  demoTrigger: number;
  onSelectEvent: (event: AnimationEventKey | 'all') => void;
  onPlay: (event: AnimationEventKey | 'all') => void;
  lang: AppLang;
}

const mapCurveToCss = (curve: string): string => {
  const c = (curve || 'easeout').trim().toLowerCase();
  if (c === 'linear') return 'linear';
  if (c === 'ease') return 'ease';
  if (c === 'easeout' || c === 'ease-out') return 'ease-out';
  if (c === 'ease-out-cubic') return 'cubic-bezier(0.33, 1, 0.68, 1)';
  if (c === 'ease-in-cubic') return 'cubic-bezier(0.32, 0, 0.67, 0)';
  if (c === 'ease-out-quart') return 'cubic-bezier(0.25, 1, 0.5, 1)';
  if (c === 'snappy') return 'cubic-bezier(0.2, 0.9, 0.1, 1)';
  if (c === 'bounce' || c === 'elastic') return 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  if (c.startsWith('spring:')) return 'cubic-bezier(0.22, 1.25, 0.36, 1)';
  if (/^\d*\.?\d+\s*,\s*-?\d*\.?\d+\s*,\s*\d*\.?\d+\s*,\s*-?\d*\.?\d+$/.test(c)) {
    return `cubic-bezier(${c})`;
  }
  return 'cubic-bezier(0.22, 1, 0.36, 1)';
};

const EVENTS: Array<{ key: AnimationEventKey; label: string }> = [
  { key: 'windowsIn', label: 'windows_in' },
  { key: 'windowsOut', label: 'windows_out' },
  { key: 'windowsMove', label: 'windows_move' },
  { key: 'windowsResize', label: 'windows_resize' },
  { key: 'workspaces', label: 'workspaces' },
  { key: 'overview', label: 'overview' },
];

export const AnimationDemoCard: React.FC<AnimationDemoCardProps> = ({
  umbriel,
  demoEvent,
  demoTrigger,
  onSelectEvent,
  onPlay,
  lang,
}) => {
  const [phase, setPhase] = useState<'idle' | 'prep' | 'run'>('idle');
  const [activeEvent, setActiveEvent] = useState<AnimationEventKey>('windowsIn');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const runSequence = (target: AnimationEventKey | 'all') => {
    clearTimers();
    if (!umbriel.animation.enabled) {
      setPhase('idle');
      return;
    }

    const playSingle = (ev: AnimationEventKey, done?: () => void) => {
      const cfg: UmbrielAnimationItem = umbriel.animation[ev];
      const dur = Math.max(120, Math.min(1200, cfg.durationMs || 240));
      setActiveEvent(ev);
      setPhase('prep');
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase('run');
          timersRef.current.push(
            window.setTimeout(() => {
              if (done) done();
              else setPhase('idle');
            }, dur + 120)
          );
        }, 30)
      );
    };

    if (target === 'all') {
      playSingle('windowsOut', () => {
        playSingle('windowsIn', () => {
          playSingle('windowsMove', () => {
            playSingle('workspaces', () => setPhase('idle'));
          });
        });
      });
    } else {
      playSingle(target);
    }
  };

  useEffect(() => {
    if (demoTrigger > 0) runSequence(demoEvent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoTrigger]);

  const focused = stripHexAlpha(umbriel.colors.border.focused || '#94AE9B');
  const unfocused = stripHexAlpha(umbriel.colors.border.unfocused || '#3A4A3E');
  const radius = Math.min(14, Math.max(2, umbriel.appearance.cornerRadius));
  const curCfg = umbriel.animation[activeEvent];
  const cssCurve = mapCurveToCss(curCfg.curve);
  const dur = Math.max(120, Math.min(1200, curCfg.durationMs || 240));
  const scale = curCfg.scale ?? 0.88;

  const isRunning = phase === 'run';
  const isPrep = phase === 'prep';
  const transition = isPrep
    ? 'none'
    : `transform ${dur}ms ${cssCurve}, opacity ${dur}ms ${cssCurve}, width ${dur}ms ${cssCurve}`;

  let primaryTransform = 'translate(0, 0) scale(1)';
  let primaryOpacity = 1;
  let primaryWidth = '56%';
  let secondaryTransform = 'translate(0, 0) scale(1)';
  let secondaryOpacity = 1;
  let secondaryWidth = '44%';

  if (activeEvent === 'windowsIn') {
    if (isPrep) {
      primaryOpacity = 0;
      primaryTransform =
        curCfg.style === 'slide'
          ? 'translateY(18px)'
          : curCfg.style === 'fade'
          ? 'scale(1)'
          : `scale(${scale})`;
    }
  } else if (activeEvent === 'windowsOut') {
    if (isRunning) {
      primaryOpacity = 0;
      primaryTransform =
        curCfg.style === 'slide'
          ? 'translateY(18px)'
          : curCfg.style === 'fade'
          ? 'scale(1)'
          : `scale(${scale})`;
    }
  } else if (activeEvent === 'windowsMove') {
    if (isPrep) {
      primaryTransform = 'translateX(-18px)';
      secondaryTransform = 'translateX(18px)';
    } else if (isRunning) {
      primaryTransform = 'translateX(22px)';
      secondaryTransform = 'translateX(-22px)';
    }
  } else if (activeEvent === 'windowsResize') {
    if (isRunning) {
      primaryWidth = '72%';
      secondaryWidth = '28%';
    }
  } else if (activeEvent === 'workspaces') {
    const isVert = (umbriel.outputs[0]?.workspaceAxis ?? 'vertical') === 'vertical';
    if (isPrep) {
      primaryTransform = isVert ? 'translateY(26px)' : 'translateX(36px)';
      secondaryTransform = isVert ? 'translateY(26px)' : 'translateX(36px)';
      primaryOpacity = 0.2;
      secondaryOpacity = 0.2;
    }
  } else if (activeEvent === 'overview') {
    if (isRunning) {
      primaryTransform = `scale(${Math.max(0.68, scale)}) translateX(-8px)`;
      secondaryTransform = `scale(${Math.max(0.68, scale)}) translateX(8px)`;
      primaryOpacity = 0.92;
      secondaryOpacity = 0.92;
    }
  }

  return (
    <div className="p-3 rounded-xl border border-outline bg-canvas/70 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-on-surface">
          <span>{tr(lang, 'Демонстрация анимации', 'Animation Demo')}</span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-container border border-outline text-on-muted">
            {activeEvent} · {dur}ms · {curCfg.curve}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onPlay(demoEvent)}
          disabled={!umbriel.animation.enabled}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
            !umbriel.animation.enabled
              ? 'border-outline bg-container text-on-muted/45 cursor-not-allowed'
              : phase !== 'idle'
              ? 'border-primary/60 bg-primary/25 text-primary'
              : 'border-primary/45 bg-primary/16 hover:bg-primary/24 text-primary cursor-pointer'
          }`}
        >
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{tr(lang, 'Запустить анимацию', 'Play animation')}</span>
        </button>
      </div>

      {/* Inline Demo Stage */}
      <div className="relative h-24 rounded-lg border border-outline overflow-hidden flex items-center gap-2 p-2.5 bg-surface/65">
        <div
          className="h-full border-2 flex flex-col overflow-hidden bg-container/90"
          style={{
            width: primaryWidth,
            borderRadius: `${radius}px`,
            borderColor: focused,
            transform: primaryTransform,
            opacity: primaryOpacity,
            transition,
          }}
        >
          <div className="h-3.5 px-1.5 border-b border-outline/60 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full opacity-75" style={{ backgroundColor: focused }} />
            <span className="text-[8px] font-mono text-on-muted truncate">foot</span>
          </div>
          <div className="flex-1 p-1.5 space-y-1">
            <div className="h-1.5 w-2/3 rounded-full opacity-45" style={{ backgroundColor: focused }} />
            <div className="h-1.5 w-1/2 rounded-full bg-on-muted/25" />
          </div>
        </div>
        <div
          className="h-full border flex flex-col overflow-hidden bg-container/75"
          style={{
            width: secondaryWidth,
            borderRadius: `${radius}px`,
            borderColor: unfocused,
            transform: secondaryTransform,
            opacity: secondaryOpacity,
            transition,
          }}
        >
          <div className="h-3.5 px-1.5 border-b border-outline/60 flex items-center">
            <span className="text-[8px] font-mono text-on-muted truncate">luciole</span>
          </div>
          <div className="flex-1 p-1.5 grid grid-cols-2 gap-1">
            <div className="rounded bg-on-muted/15" />
            <div className="rounded opacity-30" style={{ backgroundColor: focused }} />
          </div>
        </div>
      </div>

      {/* Quick event selector */}
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => {
            onSelectEvent('all');
            onPlay('all');
          }}
          disabled={!umbriel.animation.enabled}
          className={`px-2 py-0.5 rounded-md border text-[10px] font-mono transition-colors ${
            demoEvent === 'all'
              ? 'border-primary/50 bg-primary/15 text-primary'
              : 'border-outline bg-container text-on-muted hover:text-on-surface'
          } disabled:opacity-40`}
        >
          {tr(lang, 'Все', 'all')}
        </button>
        {EVENTS.map((ev) => (
          <button
            key={ev.key}
            type="button"
            onClick={() => {
              onSelectEvent(ev.key);
              onPlay(ev.key);
            }}
            disabled={!umbriel.animation.enabled}
            className={`px-2 py-0.5 rounded-md border text-[10px] font-mono transition-colors ${
              demoEvent === ev.key
                ? 'border-primary/50 bg-primary/15 text-primary'
                : 'border-outline bg-container text-on-muted hover:text-on-surface'
            } disabled:opacity-40`}
          >
            {ev.label}
          </button>
        ))}
      </div>
    </div>
  );
};

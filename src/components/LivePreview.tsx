import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Battery,
  Bell,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FolderOpen,
  LayoutGrid,
  Lock,
  LogIn,
  LogOut,
  MemoryStick,
  Moon,
  Music,
  Play,
  Power,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Terminal,
  Volume2,
  Wifi,
} from 'lucide-react';
import { UmbrielConfigModel, UmbrielLayoutMode } from '../umbriel/types';
import { stripHexAlpha } from '../umbriel/parser';
import { WaybarConfigModel } from '../waybar/types';
import {
  LucioleConfigModel,
  NoctaliaConfigModel,
  NoctaliaGreeterConfigModel,
} from '../noctalia/types';
import { NOCTALIA_PALETTE_PRESETS } from '../noctalia/presets';
import { EcosystemSettings, SystemPalette } from '../ecosystem/ecosystemEngine';
import { PackageAnalysisResult } from '../packages/packageAnalyzer';
import { AppLang, tr } from '../i18n/translations';

interface LivePreviewProps {
  umbriel: UmbrielConfigModel;
  waybar: WaybarConfigModel;
  noctalia?: NoctaliaConfigModel;
  luciole?: LucioleConfigModel;
  greeter?: NoctaliaGreeterConfigModel;
  ecosystem: EcosystemSettings;
  palette: SystemPalette;
  detected?: PackageAnalysisResult['detected'];
  activeThemeId?: string;
  animTrigger?: number;
  lang?: AppLang;
}

type PreviewOverlay =
  | 'none'
  | 'launcher'
  | 'control-center'
  | 'notify'
  | 'lock'
  | 'overview'
  | 'luciole'
  | 'greeter'
  | 'session';

export const LivePreview: React.FC<LivePreviewProps> = React.memo(({
  umbriel,
  waybar,
  noctalia,
  luciole,
  greeter,
  ecosystem,
  palette,
  activeThemeId = '',
  animTrigger = 0,
  lang = 'ru',
}) => {
  const [activeWs, setActiveWs] = useState<number>(1);
  const [focusedWindow, setFocusedWindow] = useState<'term' | 'code' | 'notes'>('term');
  const [overlay, setOverlay] = useState<PreviewOverlay>('none');
  const [layoutOverride, setLayoutOverride] = useState<UmbrielLayoutMode | null>(null);
  const [shellMode, setShellMode] = useState<'noctalia' | 'waybar'>('noctalia');
  const [failedWallpaper, setFailedWallpaper] = useState<string | null>(null);
  const [dockHovered, setDockHovered] = useState<boolean>(false);
  const [animPhase, setAnimPhase] = useState<'idle' | 'out' | 'prep-in' | 'in'>('idle');
  const [wsSlide, setWsSlide] = useState<{ axis: 'vertical' | 'horizontal'; dir: 1 | -1; stage: 'enter' | 'settle' } | null>(null);
  const [sessionFeedback, setSessionFeedback] = useState<{ label: string; cmd: string } | null>(null);
  const dockTimerRef = useRef<number | null>(null);
  const animTimersRef = useRef<number[]>([]);
  const wsWheelLockRef = useRef<number>(0);
  const wsSlideTimersRef = useRef<number[]>([]);
  const sessionToastTimerRef = useRef<number | null>(null);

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

  const clearAnimTimers = () => {
    animTimersRef.current.forEach((id) => window.clearTimeout(id));
    animTimersRef.current = [];
  };

  const playAnimations = () => {
    clearAnimTimers();
    if (!umbriel.animation.enabled) {
      setAnimPhase('idle');
      return;
    }
    if (isWsEmpty) setActiveWs(1);
    setOverlay('none');
    const outMs = umbriel.animation.windowsOut.enabled
      ? Math.max(80, Math.min(900, umbriel.animation.windowsOut.durationMs || 180))
      : 80;
    const inMs = umbriel.animation.windowsIn.enabled
      ? Math.max(100, Math.min(1000, umbriel.animation.windowsIn.durationMs || 220))
      : 100;

    setAnimPhase('out');
    animTimersRef.current.push(
      window.setTimeout(() => {
        setAnimPhase('prep-in');
        animTimersRef.current.push(
          window.setTimeout(() => {
            setAnimPhase('in');
            animTimersRef.current.push(
              window.setTimeout(() => setAnimPhase('idle'), inMs + 60)
            );
          }, 30)
        );
      }, outMs + 30)
    );
  };

  useEffect(() => {
    if (animTrigger > 0) playAnimations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animTrigger]);

  useEffect(() => {
    if (overlay !== 'session') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOverlay('none');
      } else if (e.key === '1') {
        runSessionAction('lock');
      } else if (e.key === '2') {
        runSessionAction('logout');
      } else if (e.key === '3') {
        runSessionAction('suspend');
      } else if (e.key === '4') {
        runSessionAction('reboot');
      } else if (e.key === '5') {
        runSessionAction('shutdown');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overlay]);

  useEffect(() => {
    return () => {
      if (dockTimerRef.current !== null) window.clearTimeout(dockTimerRef.current);
      if (sessionToastTimerRef.current !== null) window.clearTimeout(sessionToastTimerRef.current);
      wsSlideTimersRef.current.forEach((id) => window.clearTimeout(id));
      clearAnimTimers();
    };
  }, []);

  const handleDockEdgeEnter = () => {
    if (dockTimerRef.current !== null) window.clearTimeout(dockTimerRef.current);
    const delay = Math.min(350, Math.max(0, noctalia?.dock.autoHideRevealDelayMs ?? 120));
    if (delay === 0) {
      setDockHovered(true);
    } else {
      dockTimerRef.current = window.setTimeout(() => setDockHovered(true), delay);
    }
  };

  const handleDockEdgeLeave = () => {
    if (dockTimerRef.current !== null) {
      window.clearTimeout(dockTimerRef.current);
      dockTimerRef.current = null;
    }
    setDockHovered(false);
  };

  const isWsEmpty = activeWs === 5;

  const effectiveLayout: UmbrielLayoutMode = layoutOverride ?? umbriel.layout.mode;
  const workspaceAxis = umbriel.outputs[0]?.workspaceAxis ?? 'vertical';
  const wsCount = 5;
  const wsList = [1, 2, 3, 4, 5];
  const isVerticalAxis = workspaceAxis === 'vertical';
  const triggerWsSlide = (axis: 'vertical' | 'horizontal', dir: 1 | -1) => {
    wsSlideTimersRef.current.forEach((id) => window.clearTimeout(id));
    wsSlideTimersRef.current = [];
    setWsSlide({ axis, dir, stage: 'enter' });
    wsSlideTimersRef.current.push(
      window.setTimeout(() => {
        setWsSlide({ axis, dir, stage: 'settle' });
        wsSlideTimersRef.current.push(
          window.setTimeout(() => setWsSlide(null), 220)
        );
      }, 24)
    );
  };
  const switchWorkspace = (target: number, axisOverride?: 'vertical' | 'horizontal') => {
    const clamped = Math.max(1, Math.min(wsCount, target));
    if (clamped === activeWs) return;
    const dir: 1 | -1 = clamped > activeWs ? 1 : -1;
    setActiveWs(clamped);
    triggerWsSlide(axisOverride ?? workspaceAxis, dir);
  };
  const handleWorkspaceWheel = (e: React.WheelEvent) => {
    const useHorizontal = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const delta = e.shiftKey && e.deltaY !== 0 ? e.deltaY : useHorizontal ? e.deltaX : e.deltaY;
    if (delta === 0) return;
    e.preventDefault();
    const now = Date.now();
    if (now - wsWheelLockRef.current < 130) return;
    wsWheelLockRef.current = now;
    const step = delta > 0 ? 1 : -1;
    const scrollAxis: 'vertical' | 'horizontal' = useHorizontal ? 'horizontal' : 'vertical';
    const next = Math.max(1, Math.min(wsCount, activeWs + step));
    if (next !== activeWs) {
      setActiveWs(next);
      triggerWsSlide(scrollAxis, step);
    }
  };
  const runSessionAction = (action: 'lock' | 'logout' | 'suspend' | 'reboot' | 'shutdown') => {
    if (sessionToastTimerRef.current !== null) window.clearTimeout(sessionToastTimerRef.current);
    if (action === 'lock') {
      setOverlay('lock');
      return;
    }
    if (action === 'logout') {
      setOverlay('greeter');
      return;
    }
    const labels: Record<'suspend' | 'reboot' | 'shutdown', string> = {
      suspend: tr(lang, 'Режим сна', 'Suspending system'),
      reboot: tr(lang, 'Перезагрузка', 'Rebooting system'),
      shutdown: tr(lang, 'Выключение питания', 'Shutting down'),
    };
    setOverlay('none');
    setSessionFeedback({ label: labels[action], cmd: `noctalia msg session ${action}` });
    sessionToastTimerRef.current = window.setTimeout(() => setSessionFeedback(null), 2400);
  };
  const focusedColor = stripHexAlpha(umbriel.colors.border.focused || '#9DB4F5');
  const unfocusedColor = stripHexAlpha(umbriel.colors.border.unfocused || '#2A3242');
  const outerBorderColor = stripHexAlpha(umbriel.colors.border.outer || '#0C0E13');
  const wallpaper = umbriel.outputs[0]?.wallpaper || umbriel.colors.wallpaper || '#0F172A';
  const isHexBg = /^#[0-9a-fA-F]{6,8}$/.test(wallpaper);
  const isImageBg =
    !isHexBg &&
    (wallpaper.startsWith('/assets/') ||
      /^(https?:\/\/|\/).+\.(jpg|jpeg|png|webp|avif)(\?.*)?$/i.test(wallpaper)) &&
    failedWallpaper !== wallpaper;

  const noctaliaPreset =
    NOCTALIA_PALETTE_PRESETS[activeThemeId] ??
    (noctalia?.theme.mode === 'light'
      ? NOCTALIA_PALETTE_PRESETS['sage-light']
      : NOCTALIA_PALETTE_PRESETS['umbriel-cobalt']);

  const nocSurface = greeter?.appearance.palette.surface || noctaliaPreset.surface;
  const nocOnSurface = greeter?.appearance.palette.onSurface || noctaliaPreset.onSurface;
  const nocPrimary = greeter?.appearance.palette.primary || noctaliaPreset.primary;
  const nocOnPrimary = greeter?.appearance.palette.onPrimary || noctaliaPreset.onPrimary;
  const nocSecondary = greeter?.appearance.palette.secondary || noctaliaPreset.secondary;
  const nocError = noctaliaPreset.error || '#F87171';

  const bgStyle = isHexBg
    ? {
        background: `radial-gradient(circle at 20% 20%, ${focusedColor}22 0%, transparent 45%), ${stripHexAlpha(wallpaper)}`,
      }
    : {
        background: `linear-gradient(135deg, #101712 0%, #1B261E 55%, ${focusedColor}30 100%)`,
      };

  const radius = Math.min(20, Math.max(0, umbriel.appearance.cornerRadius));
  const bw = Math.min(5, Math.max(0, umbriel.appearance.borderWidth));
  const obw = Math.min(3, Math.max(0, umbriel.appearance.outerBorderWidth));
  const shadowCss = umbriel.appearance.shadow.enabled
    ? `${umbriel.appearance.shadow.offsetX}px ${umbriel.appearance.shadow.offsetY}px ${Math.min(36, umbriel.appearance.shadow.softness)}px rgba(0, 0, 0, 0.48)`
    : 'none';

  const gapPx = Math.min(18, Math.max(2, Math.round(umbriel.layout.gap * 0.85)));
  const isIslands = waybar.style.barMode === 'islands';
  const isMacos =
    activeThemeId === 'macos' ||
    activeThemeId === 'macos-light' ||
    activeThemeId === 'macos-forest';
  const primaryOut = umbriel.outputs[0];
  const useNoctalia = Boolean(noctalia) && shellMode === 'noctalia';

  const getWindowStyle = (isFocused: boolean, index = 0): React.CSSProperties => {
    const winIn = umbriel.animation.windowsIn;
    const winOut = umbriel.animation.windowsOut;
    let transform = 'none';
    let opacity = 1;
    let transition = 'border-color 150ms ease, box-shadow 150ms ease';

    if (animPhase === 'out' && winOut.enabled && winOut.style !== 'none') {
      const s = winOut.scale ?? 0.92;
      opacity = 0;
      transform =
        winOut.style === 'slide'
          ? 'translateY(18px)'
          : winOut.style === 'popin' || winOut.style === 'zoom'
          ? `scale(${s})`
          : 'none';
      transition = `transform ${Math.max(80, winOut.durationMs)}ms ${mapCurveToCss(winOut.curve)}, opacity ${Math.max(80, winOut.durationMs)}ms ${mapCurveToCss(winOut.curve)}`;
    } else if (animPhase === 'prep-in' && winIn.enabled && winIn.style !== 'none') {
      const s = winIn.scale ?? 0.88;
      opacity = 0;
      transform =
        winIn.style === 'slide'
          ? `translateY(${index % 2 === 0 ? -18 : 18}px)`
          : winIn.style === 'popin' || winIn.style === 'zoom'
          ? `scale(${s})`
          : 'none';
      transition = 'none';
    } else if (animPhase === 'in' && winIn.enabled && winIn.style !== 'none') {
      opacity = 1;
      transform = 'scale(1) translateY(0)';
      const delay = index * 35;
      transition = `transform ${Math.max(100, winIn.durationMs)}ms ${mapCurveToCss(winIn.curve)} ${delay}ms, opacity ${Math.max(100, winIn.durationMs)}ms ${mapCurveToCss(winIn.curve)} ${delay}ms`;
    }

    return {
      borderRadius: `${radius}px`,
      border: `${bw}px solid ${isFocused ? focusedColor : unfocusedColor}`,
      outline: obw > 0 ? `${obw}px solid ${outerBorderColor}` : undefined,
      boxShadow: shadowCss,
      backdropFilter: umbriel.appearance.blur.enabled
        ? `blur(${Math.min(14, umbriel.appearance.blur.radius)}px)`
        : undefined,
      transform,
      opacity,
      transition,
    };
  };

  // ---------------- Noctalia Bar Widgets ----------------
  const renderNoctaliaAtom = (w: string, key: string) => {
    if (w === 'launcher') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => setOverlay((cur) => (cur === 'launcher' ? 'none' : 'launcher'))}
          className="px-1.5 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1"
          style={{ backgroundColor: `${nocPrimary}22`, color: nocPrimary }}
          title="noctalia msg panel-toggle launcher"
        >
          <Search className="w-2.5 h-2.5" aria-hidden="true" />
        </button>
      );
    }
    if (w === 'workspaces') {
      return (
        <div
          key={key}
          onWheel={handleWorkspaceWheel}
          className="flex items-center gap-1"
          title={tr(lang, 'Колесо мыши: переключение воркспейсов', 'Scroll wheel: switch workspaces')}
        >
          {wsList.map((ws) => {
            const active = ws === activeWs;
            return (
              <button
                key={ws}
                type="button"
                onClick={() => switchWorkspace(ws, 'horizontal')}
                className="h-2 rounded-full transition-all"
                style={{
                  width: active ? '16px' : '6px',
                  backgroundColor: active ? nocPrimary : `${nocOnSurface}40`,
                }}
                aria-label={`Workspace ${ws}`}
              />
            );
          })}
        </div>
      );
    }
    if (w === 'active_window') {
      return (
        <span key={key} className="text-[10px] font-mono truncate max-w-[90px] opacity-85">
          {focusedWindow === 'term'
            ? ecosystem.terminalApp
            : focusedWindow === 'code'
            ? 'noctalia/config.toml'
            : 'umbriel/config.toml'}
        </span>
      );
    }
    if (w === 'clock') {
      return (
        <span key={key} className="text-[10px] font-mono font-semibold">
          2:32 PM
        </span>
      );
    }
    if (w === 'media') {
      return (
        <span key={key} className="inline-flex items-center gap-0.5 text-[10px] opacity-80">
          <Music className="w-2.5 h-2.5" aria-hidden="true" />
        </span>
      );
    }
    if (w === 'cpu') {
      return (
        <span key={key} className="inline-flex items-center gap-0.5 text-[9px] font-mono">
          <Cpu className="w-2.5 h-2.5" aria-hidden="true" />
          12%
        </span>
      );
    }
    if (w === 'memory') {
      return (
        <span key={key} className="inline-flex items-center gap-0.5 text-[9px] font-mono">
          <MemoryStick className="w-2.5 h-2.5" aria-hidden="true" />
          3.1G
        </span>
      );
    }
    if (w === 'net_rx') {
      return (
        <span
          key={key}
          className="inline-flex items-center gap-0.5 text-[9px] font-mono"
          title={tr(lang, 'Скорость загрузки (sysmon net_rx)', 'Download speed (sysmon net_rx)')}
        >
          <ArrowDown className="w-2.5 h-2.5" aria-hidden="true" />
          4.2M
        </span>
      );
    }
    if (w === 'temp') {
      return (
        <span key={key} className="text-[9px] font-mono">
          44°
        </span>
      );
    }
    if (w === 'network') {
      return <Wifi key={key} className="w-2.5 h-2.5 opacity-85" aria-hidden="true" />;
    }
    if (w === 'volume') {
      return <Volume2 key={key} className="w-2.5 h-2.5 opacity-85" aria-hidden="true" />;
    }
    if (w === 'battery') {
      return (
        <span key={key} className="inline-flex items-center gap-0.5 text-[9px] font-mono">
          <Battery className="w-2.5 h-2.5" aria-hidden="true" />
          86%
        </span>
      );
    }
    if (w === 'notifications') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => setOverlay((cur) => (cur === 'notify' ? 'none' : 'notify'))}
          className="opacity-85 hover:opacity-100"
          title="Notifications"
        >
          <Bell className="w-2.5 h-2.5" aria-hidden="true" />
        </button>
      );
    }
    if (w === 'session') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => setOverlay((cur) => (cur === 'session' ? 'none' : 'session'))}
          className="opacity-85 hover:opacity-100 cursor-pointer"
          style={{ color: overlay === 'session' ? nocError : nocPrimary }}
          title="noctalia msg panel-toggle session"
          aria-label={tr(lang, 'Меню питания и сессии', 'Power and session menu')}
        >
          <Power className="w-2.5 h-2.5" aria-hidden="true" />
        </button>
      );
    }
    if (w === 'spacer_1') {
      return <span key={key} className="w-1" />;
    }
    if (w === 'tray') {
      return (
        <span key={key} className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" title="tray" />
      );
    }
    return null;
  };

  const renderNoctaliaBarItem = (w: string, key: string) => {
    if (!noctalia) return null;
    if (w.startsWith('group:')) {
      const id = w.slice('group:'.length);
      const grp = noctalia.bar.capsuleGroups.find((g) => g.id === id);
      if (!grp) return null;
      return (
        <div
          key={key}
          className="inline-flex items-center gap-1.5 rounded-full border"
          style={{
            backgroundColor: `${nocSecondary}22`,
            borderColor: `${nocSecondary}44`,
            paddingLeft: `${Math.max(4, Math.min(10, grp.padding))}px`,
            paddingRight: `${Math.max(4, Math.min(10, grp.padding))}px`,
            paddingTop: '1px',
            paddingBottom: '1px',
          }}
        >
          {grp.members.map((m, i) => renderNoctaliaAtom(m, `${key}-m-${i}-${m}`))}
        </div>
      );
    }
    return renderNoctaliaAtom(w, key);
  };

  const renderNoctaliaBar = () => {
    if (!noctalia) return null;
    const h = Math.min(34, Math.max(22, Math.round(noctalia.bar.thickness * 0.78)));
    const bl = Math.min(16, noctalia.bar.radiusBottomLeft);
    const br = Math.min(16, noctalia.bar.radiusBottomRight);
    return (
      <div
        className="w-full flex items-center justify-between gap-2 px-2.5 shrink-0 select-none z-10 border-b backdrop-blur-md"
        style={{
          height: `${h}px`,
          marginTop: `${Math.min(6, noctalia.bar.marginEdge)}px`,
          marginLeft: `${Math.min(12, noctalia.bar.marginEnds)}px`,
          marginRight: `${Math.min(12, noctalia.bar.marginEnds)}px`,
          width:
            noctalia.bar.marginEnds > 0
              ? `calc(100% - ${Math.min(24, noctalia.bar.marginEnds * 2)}px)`
              : '100%',
          backgroundColor: `${nocSurface}E0`,
          color: nocOnSurface,
          borderColor: `${nocOnSurface}18`,
          borderBottomLeftRadius: noctalia.bar.concaveEdgeCorners ? `${bl}px` : '4px',
          borderBottomRightRadius: noctalia.bar.concaveEdgeCorners ? `${br}px` : '4px',
          borderTopLeftRadius: noctalia.bar.marginEdge > 0 ? '8px' : '0px',
          borderTopRightRadius: noctalia.bar.marginEdge > 0 ? '8px' : '0px',
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {noctalia.bar.start.map((w, i) => renderNoctaliaBarItem(w, `ns-${i}-${w}`))}
        </div>
        <div className="flex items-center gap-2 min-w-0">
          {noctalia.bar.center.map((w, i) => renderNoctaliaBarItem(w, `nc-${i}-${w}`))}
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          {noctalia.bar.end.map((w, i) => renderNoctaliaBarItem(w, `ne-${i}-${w}`))}
        </div>
      </div>
    );
  };

  const renderNoctaliaDock = () => {
    if (!noctalia || !noctalia.dock.enabled) return null;
    const dockPos = noctalia.dock.position;
    const isVertical = dockPos === 'left' || dockPos === 'right';
    const isCapsule = !noctalia.dock.concaveEdgeCorners;
    const dockRadius =
      isCapsule && noctalia.dock.radius >= 20 ? 9999 : Math.min(28, noctalia.dock.radius);
    const iconPx = Math.min(28, Math.max(18, Math.round(noctalia.dock.iconSize * 0.48)));
    const edgeOffset = Math.min(18, Math.max(0, noctalia.dock.marginEdge));
    const windowTouchesDock = !isWsEmpty && !noctalia.dock.reserveSpace;
    const shouldAutoHide =
      noctalia.dock.autoHide || (noctalia.dock.smartAutoHide && windowTouchesDock);
    const isHidden = shouldAutoHide && !dockHovered;
    const dockLayerZ = noctalia.dock.layer === 'overlay' ? 'z-20' : 'z-10';

    const dockItems = [
      { id: 'launcher', icon: Search, label: 'Launcher', onClick: () => setOverlay('launcher') },
      { id: 'term', icon: Terminal, label: ecosystem.terminalApp, onClick: () => setFocusedWindow('term') },
      { id: 'luciole', icon: FolderOpen, label: 'Luciole', onClick: () => setOverlay((c) => (c === 'luciole' ? 'none' : 'luciole')) },
      { id: 'cc', icon: SlidersHorizontal, label: 'Control Center', onClick: () => setOverlay((c) => (c === 'control-center' ? 'none' : 'control-center')) },
    ];

    const posStyle: React.CSSProperties =
      dockPos === 'top'
        ? { top: `${edgeOffset + 34}px`, left: '50%' }
        : dockPos === 'left'
        ? { left: `${edgeOffset}px`, top: '50%' }
        : dockPos === 'right'
        ? { right: `${edgeOffset}px`, top: '50%' }
        : { bottom: `${edgeOffset}px`, left: '50%' };

    const transformCss =
      dockPos === 'top'
        ? isHidden
          ? 'translate(-50%, -140%)'
          : 'translate(-50%, 0)'
        : dockPos === 'left'
        ? isHidden
          ? 'translate(-140%, -50%)'
          : 'translate(0, -50%)'
        : dockPos === 'right'
        ? isHidden
          ? 'translate(140%, -50%)'
          : 'translate(0, -50%)'
        : isHidden
        ? 'translate(-50%, calc(100% + 14px))'
        : 'translate(-50%, 0)';

    const triggerPosClass =
      dockPos === 'top'
        ? 'top-8 left-1/2 -translate-x-1/2 h-3 w-44'
        : dockPos === 'left'
        ? 'left-0 top-1/2 -translate-y-1/2 w-3 h-36'
        : dockPos === 'right'
        ? 'right-0 top-1/2 -translate-y-1/2 w-3 h-36'
        : 'bottom-0 left-1/2 -translate-x-1/2 h-4 w-52';

    return (
      <>
        {/* Invisible hover trigger strip to reveal smart/auto-hidden dock */}
        {shouldAutoHide && (
          <div
            onMouseEnter={handleDockEdgeEnter}
            onMouseLeave={handleDockEdgeLeave}
            className={`absolute ${triggerPosClass} ${dockLayerZ} flex items-end justify-center pb-1`}
            title={tr(
              lang,
              'Наведите мышь на край, чтобы показать умный док',
              'Hover edge to reveal smart dock'
            )}
          >
            {isHidden && dockPos === 'bottom' && (
              <span
                className="block h-1 w-14 rounded-full transition-opacity opacity-55 hover:opacity-100"
                style={{ backgroundColor: nocPrimary }}
              />
            )}
          </div>
        )}

        <div
          onMouseEnter={handleDockEdgeEnter}
          onMouseLeave={handleDockEdgeLeave}
          className={`absolute ${dockLayerZ} flex items-center gap-2 transition-all duration-200 ease-out ${
            isVertical ? 'flex-col py-3.5 px-2' : 'px-3.5 py-1.5'
          } ${noctalia.dock.compositorBlur ? 'backdrop-blur-md' : ''}`}
          style={{
            ...posStyle,
            transform: transformCss,
            opacity: isHidden ? 0 : 1,
            pointerEvents: isHidden ? 'none' : 'auto',
            backgroundColor: `${nocSurface}${Math.round(noctalia.dock.backgroundOpacity * 255)
              .toString(16)
              .padStart(2, '0')}`,
            borderStyle: 'solid',
            borderWidth: `${Math.max(0, noctalia.dock.borderWidth)}px`,
            borderColor: `${nocOnSurface}28`,
            borderRadius: `${dockRadius}px`,
            boxShadow: noctalia.dock.iconShadow ? '0 10px 28px rgba(0,0,0,0.48)' : undefined,
          }}
        >
          {dockItems.map((item) => {
            const Icon = item.icon;
            const isRunning = item.id === 'term' || item.id === 'luciole';
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                title={item.label}
                className={`relative flex items-center justify-center border transition-transform hover:scale-110 ${
                  isCapsule ? 'rounded-full' : 'rounded-lg'
                }`}
                style={{
                  width: `${iconPx}px`,
                  height: `${iconPx}px`,
                  backgroundColor: `${nocPrimary}1F`,
                  borderColor: `${nocPrimary}3D`,
                  color: nocOnSurface,
                }}
              >
                <Icon className="w-3 h-3" aria-hidden="true" />
                {noctalia.dock.showRunning && isRunning && (
                  <span
                    className={`absolute rounded-full ${
                      isVertical ? '-left-1 w-1 h-1.5' : '-bottom-1 w-1.5 h-1'
                    }`}
                    style={{ backgroundColor: nocPrimary }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </>
    );
  };

  // ---------------- Waybar (Optional) ----------------
  const renderWaybarModule = (mod: string, key: string) => {
    const pillStyle = {
      backgroundColor: isIslands ? waybar.style.moduleBg : 'transparent',
      borderRadius: `${Math.min(14, waybar.style.borderRadius)}px`,
      color: waybar.style.textColor,
      border: isIslands ? `1px solid ${waybar.style.borderColor}66` : 'none',
    };

    if (mod === 'ext/workspaces') {
      return (
        <div
          key={key}
          onWheel={handleWorkspaceWheel}
          className="flex items-center gap-1 px-1"
          style={pillStyle}
        >
          {wsList.map((ws) => {
            const active = ws === activeWs;
            return (
              <button
                key={ws}
                type="button"
                onClick={() => switchWorkspace(ws, 'horizontal')}
                className="px-1.5 py-0.5 text-[10px] font-mono font-semibold transition-colors rounded"
                style={{
                  backgroundColor: active ? waybar.style.accentColor : 'transparent',
                  color: active ? waybar.style.accentTextColor : waybar.style.textColor,
                }}
              >
                {ws}
              </button>
            );
          })}
        </div>
      );
    }

    if (mod === 'custom/umbriel-layout') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => {
            const order: UmbrielLayoutMode[] = ['scrolling', 'dwindle', 'master', 'stacking'];
            const next = order[(order.indexOf(effectiveLayout) + 1) % order.length];
            setLayoutOverride(next);
          }}
          className="px-2 py-0.5 text-[10px] font-mono font-semibold"
          style={{ ...pillStyle, color: waybar.style.accentColor }}
        >
          {effectiveLayout}
        </button>
      );
    }

    if (mod === 'clock') {
      return (
        <div key={key} className="px-2 py-0.5 text-[10px] font-mono font-semibold" style={pillStyle}>
          2:32 PM
        </div>
      );
    }
    if (mod === 'cpu') {
      return (
        <div key={key} className="px-1.5 py-0.5 text-[10px] font-mono inline-flex items-center gap-1" style={pillStyle}>
          <Cpu className="w-2.5 h-2.5" aria-hidden="true" />
          12%
        </div>
      );
    }
    if (mod === 'memory') {
      return (
        <div key={key} className="px-1.5 py-0.5 text-[10px] font-mono inline-flex items-center gap-1" style={pillStyle}>
          <MemoryStick className="w-2.5 h-2.5" aria-hidden="true" />
          3.4G
        </div>
      );
    }
    if (mod === 'network') {
      return (
        <div key={key} className="px-1.5 py-0.5 text-[10px] font-mono inline-flex items-center gap-1" style={pillStyle}>
          <Wifi className="w-2.5 h-2.5" aria-hidden="true" />
        </div>
      );
    }
    if (mod === 'pulseaudio') {
      return (
        <div key={key} className="px-1.5 py-0.5 text-[10px] font-mono inline-flex items-center gap-1" style={pillStyle}>
          <Volume2 className="w-2.5 h-2.5" aria-hidden="true" />
          72%
        </div>
      );
    }
    if (mod === 'battery') {
      return (
        <div key={key} className="px-1.5 py-0.5 text-[10px] font-mono inline-flex items-center gap-1" style={pillStyle}>
          <Battery className="w-2.5 h-2.5" aria-hidden="true" />
          86%
        </div>
      );
    }
    if (mod === 'custom/power') {
      return (
        <button
          key={key}
          type="button"
          onClick={() => setOverlay((cur) => (cur === 'session' ? 'none' : 'session'))}
          className="px-1.5 py-0.5 text-[10px] font-mono inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
          style={{ ...pillStyle, color: overlay === 'session' ? nocError : waybar.style.accentColor }}
          title={waybar.powerCommand || 'noctalia msg panel-toggle session'}
          aria-label={tr(lang, 'Меню питания', 'Power menu')}
        >
          <Power className="w-2.5 h-2.5" aria-hidden="true" />
        </button>
      );
    }
    return null;
  };

  const renderWaybar = () => {
    if (!waybar.enabled) return null;
    const barBg = isIslands ? 'transparent' : waybar.style.background;
    return (
      <div
        className="w-full flex items-center justify-between gap-2 px-2 shrink-0 select-none z-10"
        style={{
          height: `${Math.min(36, Math.max(24, waybar.height))}px`,
          marginTop: waybar.position === 'top' ? `${Math.min(8, waybar.marginTop)}px` : 0,
          marginBottom: waybar.position === 'bottom' ? `${Math.min(8, waybar.marginBottom)}px` : 0,
          backgroundColor: barBg,
          borderRadius: isIslands ? 0 : `${Math.min(12, waybar.style.barRadius)}px`,
          border: isIslands ? 'none' : `1px solid ${waybar.style.borderColor}88`,
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {waybar.modulesLeft.map((m, i) => renderWaybarModule(m, `l-${i}-${m}`))}
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          {waybar.modulesCenter.map((m, i) => renderWaybarModule(m, `c-${i}-${m}`))}
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          {waybar.modulesRight.map((m, i) => renderWaybarModule(m, `r-${i}-${m}`))}
        </div>
      </div>
    );
  };

  const appHeaderStyle = {
    backgroundColor: `${nocSurface}E0`,
    borderColor: `${nocOnSurface}1A`,
    color: `${nocOnSurface}D8`,
  };
  const appBodyStyle = {
    backgroundColor: `${palette.bg}CC`,
    color: nocOnSurface,
  };

  const termWindow = (
    <div
      onClick={() => setFocusedWindow('term')}
      style={{
        ...getWindowStyle(focusedWindow === 'term', 0),
        ...appBodyStyle,
      }}
      className="flex flex-col overflow-hidden cursor-pointer min-h-0"
    >
      <div
        style={appHeaderStyle}
        className="px-2.5 py-1.5 border-b flex items-center justify-between text-[10px] font-mono"
      >
        <div className="flex items-center gap-1.5">
          {isMacos && (
            <span className="inline-flex gap-1 mr-1" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </span>
          )}
          <span>{ecosystem.terminalApp}</span>
        </div>
        <span style={{ color: `${nocOnSurface}88` }}>WS {activeWs}</span>
      </div>
      <div className="p-2.5 font-mono text-[10px] leading-relaxed flex-1 overflow-hidden">
        <div>
          <span style={{ color: nocPrimary }}>$</span> umbriel config validate
        </div>
        <div style={{ color: nocSecondary }}>✓ config.toml valid</div>
        <div className="mt-1" style={{ color: `${nocOnSurface}99` }}>
          shell: <span style={{ color: nocPrimary }}>{useNoctalia ? 'noctalia' : 'waybar'}</span> · layout:{' '}
          <span style={{ color: nocOnSurface }}>{effectiveLayout}</span>
        </div>
        <div style={{ color: `${nocOnSurface}99` }}>
          gap: <span style={{ color: nocOnSurface }}>{umbriel.layout.gap}px</span> · radius:{' '}
          <span style={{ color: nocOnSurface }}>{umbriel.appearance.cornerRadius}px</span>
        </div>
        {primaryOut && (
          <div className="mt-0.5" style={{ color: `${nocOnSurface}99` }}>
            {primaryOut.name}:{' '}
            <span style={{ color: nocOnSurface }}>
              {primaryOut.resolution}@{primaryOut.refreshRate}Hz
            </span>
          </div>
        )}
      </div>
    </div>
  );

  const codeWindow = (
    <div
      onClick={() => setFocusedWindow('code')}
      style={{
        ...getWindowStyle(focusedWindow === 'code', 1),
        backgroundColor: `${nocSurface}D4`,
        color: nocOnSurface,
      }}
      className="flex flex-col overflow-hidden cursor-pointer min-h-0"
    >
      <div
        style={appHeaderStyle}
        className="px-2.5 py-1.5 border-b text-[10px] font-mono truncate"
      >
        {useNoctalia ? '~/.config/noctalia/config.toml' : '~/.config/umbriel/config.toml'}
      </div>
      <div className="p-2.5 font-mono text-[10px] leading-relaxed flex-1 overflow-hidden">
        {useNoctalia && noctalia ? (
          <>
            <div style={{ color: nocSecondary }}>[theme]</div>
            <div>
              <span style={{ color: nocPrimary }}>mode</span> ={' '}
              <span style={{ color: `${nocOnSurface}E0` }}>"{noctalia.theme.mode}"</span>
            </div>
            <div>
              <span style={{ color: nocPrimary }}>source</span> ={' '}
              <span style={{ color: `${nocOnSurface}E0` }}>"{noctalia.theme.source}"</span>
            </div>
            <div className="mt-1" style={{ color: nocSecondary }}>
              [dock]
            </div>
            <div>
              <span style={{ color: nocPrimary }}>position</span> ={' '}
              <span style={{ color: `${nocOnSurface}E0` }}>"{noctalia.dock.position}"</span>
            </div>
          </>
        ) : (
          <>
            <div style={{ color: nocSecondary }}>[layout]</div>
            <div>
              <span style={{ color: nocPrimary }}>mode</span> ={' '}
              <span style={{ color: `${nocOnSurface}E0` }}>"{effectiveLayout}"</span>
            </div>
            <div>
              <span style={{ color: nocPrimary }}>gap</span> ={' '}
              <span style={{ color: nocSecondary }}>{umbriel.layout.gap}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const notesWindow = (
    <div
      onClick={() => setFocusedWindow('notes')}
      style={{
        ...getWindowStyle(focusedWindow === 'notes', 2),
        backgroundColor: `${nocSurface}CC`,
        color: nocOnSurface,
      }}
      className="flex flex-col overflow-hidden cursor-pointer min-h-0"
    >
      <div
        style={appHeaderStyle}
        className="px-2.5 py-1.5 border-b text-[10px] font-mono"
      >
        autostart ({umbriel.general.autostart.length})
      </div>
      <div className="p-2.5 font-mono text-[10px] space-y-1 flex-1 overflow-hidden">
        {umbriel.general.autostart.slice(0, 4).map((cmd, i) => (
          <div key={i} className="truncate" style={{ color: `${nocOnSurface}D4` }}>
            <span style={{ color: nocPrimary }}>•</span> {cmd}
          </div>
        ))}
      </div>
    </div>
  );

  const renderDesktopWindows = () => {
    if (isWsEmpty) {
      return (
        <div className="flex-1 min-h-0 flex items-center justify-center pointer-events-none select-none">
          <div
            className="px-3 py-1.5 rounded-full border backdrop-blur-md text-[10px] font-mono"
            style={{
              backgroundColor: `${nocSurface}B0`,
              borderColor: `${nocOnSurface}20`,
              color: `${nocOnSurface}C8`,
            }}
          >
            {tr(
              lang,
              'WS 5 пуст — умный док виден постоянно',
              'WS 5 empty — smart dock stays visible'
            )}
          </div>
        </div>
      );
    }
    const horizontalWindowStack = workspaceAxis === 'vertical';
    if (effectiveLayout === 'scrolling') {
      if (horizontalWindowStack) {
        const scrollingCfg = umbriel.layout.scrolling;
        const centerFocused = scrollingCfg?.centerFocused ?? 'always';
        const extentFrac = Math.min(0.92, Math.max(0.45, scrollingCfg?.defaultExtentFraction ?? 0.82));
        if (centerFocused === 'always' && extentFrac >= 0.65) {
          const order: Array<'term' | 'code' | 'notes'> = ['term', 'code', 'notes'];
          const winMap = { term: termWindow, code: codeWindow, notes: notesWindow };
          const activeIdx = order.indexOf(focusedWindow);
          const leftKey = order[(activeIdx + order.length - 1) % order.length];
          const rightKey = order[(activeIdx + 1) % order.length];
          const centerPct = Math.round(extentFrac * 100);
          const sidePct = Math.max(4, Math.round((100 - centerPct) / 2));
          return (
            <div className="flex-1 min-h-0 flex items-stretch overflow-hidden" style={{ gap: `${gapPx}px` }}>
              <div
                onClick={() => setFocusedWindow(leftKey)}
                title={tr(lang, 'Нажмите для фокуса (Alt+←)', 'Click to focus (Alt+Left)')}
                className="flex flex-col min-h-0 shrink-0 opacity-75 hover:opacity-95 transition-all cursor-pointer overflow-hidden"
                style={{ width: `${sidePct}%` }}
              >
                <div className="w-[340%] h-full flex flex-col min-h-0 -ml-[240%]">{winMap[leftKey]}</div>
              </div>
              <div className="flex-1 flex flex-col min-h-0 min-w-0 transition-all">{winMap[focusedWindow]}</div>
              <div
                onClick={() => setFocusedWindow(rightKey)}
                title={tr(lang, 'Нажмите для фокуса (Alt+→)', 'Click to focus (Alt+Right)')}
                className="flex flex-col min-h-0 shrink-0 opacity-75 hover:opacity-95 transition-all cursor-pointer overflow-hidden"
                style={{ width: `${sidePct}%` }}
              >
                <div className="w-[340%] h-full flex flex-col min-h-0">{winMap[rightKey]}</div>
              </div>
            </div>
          );
        }
        return (
          <div className="flex-1 min-h-0 grid grid-cols-12" style={{ gap: `${gapPx}px` }}>
            <div className="col-span-6 flex flex-col min-h-0">{termWindow}</div>
            <div className="col-span-4 flex flex-col min-h-0">{codeWindow}</div>
            <div className="col-span-2 flex flex-col min-h-0">{notesWindow}</div>
          </div>
        );
      }
      return (
        <div className="flex-1 min-h-0 grid grid-rows-3" style={{ gap: `${gapPx}px` }}>
          <div className="flex flex-col min-h-0">{termWindow}</div>
          <div className="flex flex-col min-h-0">{codeWindow}</div>
          <div className="flex flex-col min-h-0">{notesWindow}</div>
        </div>
      );
    }
    if (effectiveLayout === 'dwindle') {
      return (
        <div className="flex-1 min-h-0 grid grid-cols-2" style={{ gap: `${gapPx}px` }}>
          <div className="flex flex-col min-h-0">{termWindow}</div>
          <div
            className={`grid min-h-0 ${horizontalWindowStack ? 'grid-cols-2' : 'grid-rows-2'}`}
            style={{ gap: `${gapPx}px` }}
          >
            {codeWindow}
            {notesWindow}
          </div>
        </div>
      );
    }
    if (effectiveLayout === 'master') {
      return (
        <div className="flex-1 min-h-0 grid grid-cols-12" style={{ gap: `${gapPx}px` }}>
          <div className="col-span-6 flex flex-col min-h-0">{termWindow}</div>
          <div
            className={`col-span-6 grid min-h-0 ${horizontalWindowStack ? 'grid-cols-2' : 'grid-rows-2'}`}
            style={{ gap: `${gapPx}px` }}
          >
            {codeWindow}
            {notesWindow}
          </div>
        </div>
      );
    }
    return (
      <div className="flex-1 min-h-0 flex flex-col gap-1">
        <div className="grid grid-cols-3 gap-1">
          {(['term', 'code', 'notes'] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setFocusedWindow(w)}
              className="px-2 py-1 text-[10px] font-mono rounded-t text-left truncate border"
              style={{
                backgroundColor: focusedWindow === w ? focusedColor : '#1E293B',
                color: focusedWindow === w ? '#0B0F17' : '#CBD5E1',
                borderColor: focusedWindow === w ? focusedColor : unfocusedColor,
              }}
            >
              {w === 'term' ? ecosystem.terminalApp : w === 'code' ? 'config.toml' : 'autostart'}
            </button>
          ))}
        </div>
        <div className="flex-1 min-h-0 flex flex-col">
          {focusedWindow === 'term' ? termWindow : focusedWindow === 'code' ? codeWindow : notesWindow}
        </div>
      </div>
    );
  };

  const dockBottomPad =
    useNoctalia &&
    noctalia?.dock.enabled &&
    noctalia.dock.position === 'bottom' &&
    noctalia.dock.reserveSpace
      ? 38
      : 0;

  return (
    <div className="flex flex-col h-full bg-canvas/35">
      {/* Preview Toolbar */}
      <div className="px-3.5 py-2.5 border-b border-outline bg-surface/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
          <span>{tr(lang, 'Живой предпросмотр', 'Live Preview')}</span>
          {noctalia && (
            <div className="inline-flex rounded-lg border border-outline bg-container p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setShellMode('noctalia')}
                className={`px-2 py-0.5 rounded-md transition-colors ${
                  shellMode === 'noctalia' ? 'bg-primary/18 text-primary' : 'text-on-muted'
                }`}
              >
                Noctalia
              </button>
              <button
                type="button"
                onClick={() => setShellMode('waybar')}
                className={`px-2 py-0.5 rounded-md transition-colors ${
                  shellMode === 'waybar' ? 'bg-primary/18 text-primary' : 'text-on-muted'
                }`}
              >
                Waybar
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            title={
              umbriel.animation.enabled
                ? tr(lang, 'Запустить анимации', 'Play animations')
                : tr(lang, 'Анимации выключены в разделе «Анимации»', 'Animations disabled')
            }
            onClick={playAnimations}
            disabled={!umbriel.animation.enabled}
            className={`px-2 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 transition-colors mr-1 ${
              !umbriel.animation.enabled
                ? 'border-outline bg-container text-on-muted/45 cursor-not-allowed'
                : animPhase !== 'idle'
                ? 'border-primary/60 bg-primary/20 text-primary'
                : 'border-primary/35 bg-primary/12 text-primary hover:bg-primary/20'
            }`}
          >
            <Play className="w-3 h-3" aria-hidden="true" />
            <span className="hidden xl:inline">{tr(lang, 'Анимация', 'Animate')}</span>
          </button>
          {(
            [
              { id: 'overview', icon: LayoutGrid, title: 'Overview' },
              { id: 'launcher', icon: Search, title: 'Noctalia Launcher' },
              { id: 'control-center', icon: SlidersHorizontal, title: 'Control Center' },
              { id: 'luciole', icon: FolderOpen, title: 'Luciole Files' },
              { id: 'notify', icon: Bell, title: 'Notifications' },
              { id: 'lock', icon: Lock, title: 'Lockscreen' },
              { id: 'greeter', icon: LogIn, title: 'Noctalia Greeter' },
              { id: 'session', icon: Power, title: tr(lang, 'Меню выключения', 'Power / Session Menu') },
            ] as const
          ).map(({ id, icon: Icon, title }) => {
            const active = overlay === id;
            return (
              <button
                key={id}
                type="button"
                title={title}
                onClick={() => setOverlay((cur) => (cur === id ? 'none' : id))}
                className={`p-1.5 rounded-lg border text-xs transition-colors ${
                  active
                    ? 'border-primary/50 bg-primary/16 text-primary'
                    : 'border-outline bg-container text-on-muted hover:text-on-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Canvas */}
      <div className="flex-1 p-3.5 flex flex-col justify-center overflow-auto">
        <div
          onWheel={handleWorkspaceWheel}
          className="relative w-full aspect-[16/10] max-h-[380px] rounded-xl border border-outline-strong overflow-hidden flex flex-col"
          style={bgStyle}
        >
          {isImageBg && (
            <>
              <img
                src={wallpaper}
                alt={tr(lang, 'Обои рабочего стола UmbrielWM', 'UmbrielWM desktop wallpaper')}
                referrerPolicy="no-referrer"
                onError={() => setFailedWallpaper(wallpaper)}
                className="pointer-events-none absolute inset-0 w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-black/22"
              />
            </>
          )}
          <div className="relative z-10 flex-1 min-h-0 flex flex-col">
            {useNoctalia ? renderNoctaliaBar() : waybar.position === 'top' && <div className="px-2 pt-1">{renderWaybar()}</div>}
            <div
              className="flex-1 min-h-0 flex flex-col p-2"
              style={{
                paddingTop: `${gapPx}px`,
                paddingBottom: `${dockBottomPad || gapPx}px`,
                transform:
                  wsSlide?.stage === 'enter'
                    ? wsSlide.axis === 'horizontal'
                      ? `translateX(${wsSlide.dir * 26}px)`
                      : `translateY(${wsSlide.dir * 22}px)`
                    : 'translate(0, 0)',
                opacity: wsSlide?.stage === 'enter' ? 0.35 : 1,
                transition:
                  wsSlide?.stage === 'enter'
                    ? 'none'
                    : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out',
              }}
            >
              {renderDesktopWindows()}
            </div>
            {!useNoctalia && waybar.position === 'bottom' && <div className="px-2 pb-1">{renderWaybar()}</div>}
            {useNoctalia && renderNoctaliaDock()}
          </div>

          {/* Overview Overlay */}
          {overlay === 'overview' && (
            <div
              onWheel={handleWorkspaceWheel}
              className={`absolute inset-0 z-20 flex p-4 overflow-auto ${
                isVerticalAxis ? 'items-start justify-start' : 'items-center justify-center'
              }`}
              style={{
                backgroundColor:
                  stripHexAlpha(umbriel.colors.overview.background || '#0B0F17') + 'CC',
              }}
              onClick={() => setOverlay('none')}
            >
              <div
                className={
                  isVerticalAxis
                    ? 'flex flex-col gap-2.5 w-44 max-h-full overflow-y-auto pr-1'
                    : 'flex flex-row gap-3 w-full max-w-full overflow-x-auto pb-1'
                }
              >
                {wsList.map((ws) => (
                  <button
                    key={ws}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      switchWorkspace(ws);
                      setOverlay('none');
                    }}
                    className={`${
                      isVerticalAxis ? 'w-full' : 'w-32 shrink-0'
                    } aspect-[16/10] rounded-lg border-2 p-2 flex flex-col justify-between bg-surface/85 text-left transition-transform hover:scale-[1.02]`}
                    style={{
                      borderColor:
                        ws === activeWs
                          ? stripHexAlpha(umbriel.colors.overview.accent)
                          : unfocusedColor,
                    }}
                  >
                    <span className="text-[10px] font-mono" style={{ color: nocOnSurface }}>
                      WS {ws}
                    </span>
                    <div className="grid grid-cols-2 gap-1 flex-1 mt-1">
                      <div className="rounded" style={{ backgroundColor: `${nocOnSurface}1A` }} />
                      <div className="rounded" style={{ backgroundColor: `${nocPrimary}28` }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Noctalia Launcher Overlay */}
          {overlay === 'launcher' && (
            <div
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 p-4"
              onClick={() => setOverlay('none')}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-64 rounded-2xl border p-3 space-y-1.5 shadow-2xl backdrop-blur-md"
                style={{
                  backgroundColor: `${nocSurface}E8`,
                  borderColor: `${nocPrimary}66`,
                  color: nocOnSurface,
                }}
              >
                <div
                  className="px-2 py-1 text-[11px] font-mono border-b flex items-center gap-1.5"
                  style={{ borderColor: `${nocOnSurface}1C` }}
                >
                  <Search className="w-3 h-3" style={{ color: nocPrimary }} aria-hidden="true" />
                  <span>{useNoctalia ? 'Noctalia Launcher' : ecosystem.launcherPrompt || ecosystem.launcherApp}</span>
                </div>
                {['luciole', ecosystem.terminalApp, 'firefox', 'noctalia-settings'].map((app, i) => (
                  <div
                    key={app}
                    className="px-2 py-1 rounded-lg text-[11px] font-mono"
                    style={{
                      backgroundColor: i === 0 ? `${nocPrimary}28` : 'transparent',
                      color: i === 0 ? nocPrimary : nocOnSurface,
                    }}
                  >
                    {app}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Noctalia Control Center Overlay */}
          {overlay === 'control-center' && (
            <div
              className="absolute inset-0 z-20 flex items-start justify-end p-3 pt-9 bg-black/25"
              onClick={() => setOverlay('none')}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-56 rounded-2xl border p-3 space-y-2.5 shadow-2xl backdrop-blur-md"
                style={{
                  backgroundColor: `${nocSurface}EB`,
                  borderColor: `${nocOnSurface}22`,
                  color: nocOnSurface,
                }}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-semibold" style={{ color: nocPrimary }}>
                    Control Center ({noctalia?.controlCenter.sidebar ?? 'compact'})
                  </span>
                  {noctalia?.controlCenter.showSessionButton !== false && (
                    <button
                      type="button"
                      onClick={() => setOverlay('session')}
                      className="p-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                      style={{ color: nocPrimary }}
                      title="noctalia msg panel-toggle session"
                      aria-label={tr(lang, 'Открыть меню выключения', 'Open power menu')}
                    >
                      <Power className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                  {['Wi-Fi', 'Bluetooth', 'Audio', 'Focus']
                    .filter((t) => !(noctalia?.controlCenter.hiddenTabs ?? []).includes(t.toLowerCase()))
                    .map((tile, i) => (
                      <div
                        key={tile}
                        className="px-2 py-1.5 rounded-lg border"
                        style={{
                          backgroundColor: i < 2 ? `${nocPrimary}22` : `${nocOnSurface}0D`,
                          borderColor: i < 2 ? `${nocPrimary}55` : `${nocOnSurface}1A`,
                        }}
                      >
                        {tile}
                      </div>
                    ))}
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: `${nocOnSurface}1E` }}
                >
                  <div className="h-full w-3/4 rounded-full" style={{ backgroundColor: nocPrimary }} />
                </div>
              </div>
            </div>
          )}

          {/* Luciole File Manager Overlay */}
          {overlay === 'luciole' && (
            <div
              className="absolute inset-4 z-20 rounded-xl border flex flex-col overflow-hidden shadow-2xl backdrop-blur-md"
              style={{
                backgroundColor: `${nocSurface}${Math.round((luciole?.appearance.backgroundOpacity ?? 0.96) * 255)
                  .toString(16)
                  .padStart(2, '0')}`,
                borderColor: `${nocPrimary}66`,
                color: nocOnSurface,
              }}
            >
              <div
                className="px-3 py-1.5 border-b flex items-center justify-between text-[10px] font-mono"
                style={{ borderColor: `${nocOnSurface}1A` }}
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <FolderOpen className="w-3 h-3" style={{ color: nocPrimary }} aria-hidden="true" />
                  Luciole — ~/.config ({luciole?.browser.viewMode ?? 'grid'})
                </span>
                <button
                  type="button"
                  onClick={() => setOverlay('none')}
                  className="opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
              {(() => {
                const entries = [
                  'umbriel/',
                  'noctalia/',
                  'luciole/',
                  ...(luciole?.browser.showHidden ? ['.face.icon', '.gitignore'] : []),
                ];
                if (luciole?.browser.viewMode === 'list') {
                  return (
                    <div className="p-2 space-y-1 font-mono text-[10px]">
                      {entries.map((e) => (
                        <div key={e} className="px-2 py-1 rounded bg-white/5 flex justify-between">
                          <span>{e}</span>
                          <span className="opacity-50">dir</span>
                        </div>
                      ))}
                    </div>
                  );
                }
                if (luciole?.browser.viewMode === 'miller') {
                  return (
                    <div className="flex-1 grid grid-cols-3 divide-x divide-slate-700/40 font-mono text-[10px]">
                      <div className="p-2 space-y-1 opacity-75">
                        <div>.config</div>
                        <div>Documents</div>
                        <div>Pictures</div>
                      </div>
                      <div className="p-2 space-y-1">
                        {entries.map((e, i) => (
                          <div
                            key={e}
                            className="px-1 rounded"
                            style={{ backgroundColor: i === 1 ? `${nocPrimary}30` : 'transparent' }}
                          >
                            {e}
                          </div>
                        ))}
                      </div>
                      <div className="p-2 opacity-80">config.toml</div>
                    </div>
                  );
                }
                return (
                  <div className="p-3 grid grid-cols-4 gap-2 font-mono text-[10px]">
                    {entries.map((e) => (
                      <div key={e} className="p-2 rounded-lg bg-white/5 flex flex-col items-center gap-1">
                        <FolderOpen className="w-4 h-4" style={{ color: nocPrimary }} aria-hidden="true" />
                        <span className="truncate max-w-full">{e}</span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Notification Overlay */}
          {overlay === 'notify' && (
            <div
              className="absolute top-10 right-3 z-20 w-52 p-2.5 rounded-xl border shadow-xl text-[10px] font-mono backdrop-blur-md"
              style={{
                backgroundColor: `${nocSurface}EB`,
                borderColor: `${nocPrimary}66`,
                color: nocOnSurface,
              }}
            >
              <div className="font-semibold" style={{ color: nocPrimary }}>
                {useNoctalia ? `Noctalia (${noctalia?.notification.layer})` : ecosystem.notifyApp}
              </div>
              <div className="opacity-85 mt-0.5">UmbrielWM + Noctalia reloaded</div>
            </div>
          )}

          {/* Lockscreen Overlay */}
          {overlay === 'lock' && (
            <div
              onClick={() => setOverlay('none')}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 backdrop-blur-md cursor-pointer"
              style={{ backgroundColor: `${nocSurface}DD`, color: nocOnSurface }}
            >
              <div
                className="w-24 h-24 rounded-full border-4 flex items-center justify-center text-sm font-mono font-semibold"
                style={{ borderColor: nocPrimary }}
              >
                2:32 PM
              </div>
              {noctalia?.lockscreenWidgets.enabled && (
                <div className="flex items-center gap-1.5 text-[10px] font-mono opacity-80">
                  {noctalia.lockscreenWidgets.widgets.map((w) => (
                    <span key={w} className="px-2 py-0.5 rounded-full border border-current/25">
                      {w}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Noctalia Greeter Overlay */}
          {overlay === 'greeter' && (
            <div
              onClick={() => setOverlay('none')}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 p-4 cursor-pointer"
              style={{ backgroundColor: nocSurface, color: nocOnSurface }}
            >
              {greeter?.clock.enabled !== false && (
                <div className="text-center">
                  <div className="font-mono text-2xl font-bold leading-none">2:32 PM</div>
                  <div className="text-[10px] opacity-70 mt-1">
                    {greeter?.clock.dateFormat ?? '%A, %B %-d'}
                  </div>
                </div>
              )}
              <div
                className="w-52 rounded-2xl border p-3 space-y-2 text-[10px] font-mono"
                style={{
                  borderColor: `${nocPrimary}55`,
                  backgroundColor: `${nocOnSurface}0A`,
                }}
              >
                <div className="flex justify-between opacity-80">
                  <span>{greeter?.user.default ?? 'user'}</span>
                  <span style={{ color: nocPrimary }}>{greeter?.session.default ?? 'umbriel'}</span>
                </div>
                <div className="h-6 rounded-lg border border-current/20 px-2 flex items-center tracking-widest">
                  ••••••
                </div>
                <div
                  className="py-1 rounded-lg text-center font-semibold"
                  style={{ backgroundColor: nocPrimary, color: nocOnPrimary }}
                >
                  Login
                </div>
              </div>
              <div className="text-[9px] font-mono opacity-55">
                greetd · noctalia-greeter-session
              </div>
            </div>
          )}

          {/* Noctalia Session / Power Menu Overlay */}
          {overlay === 'session' && (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center p-4 backdrop-blur-md bg-black/45"
              onClick={() => setOverlay('none')}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[330px] rounded-2xl border p-3.5 shadow-2xl space-y-3"
                style={{
                  backgroundColor: `${nocSurface}EE`,
                  borderColor: `${nocPrimary}55`,
                  color: nocOnSurface,
                }}
              >
                <div
                  className="flex items-center justify-between border-b pb-2"
                  style={{ borderColor: `${nocOnSurface}1A` }}
                >
                  <div>
                    <div className="text-xs font-semibold flex items-center gap-1.5">
                      <Power className="w-3.5 h-3.5" style={{ color: nocPrimary }} aria-hidden="true" />
                      <span>{tr(lang, 'Меню питания', 'Power Menu')}</span>
                    </div>
                    <div className="text-[9px] font-mono opacity-60 mt-0.5">
                      noctalia msg panel-toggle session
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOverlay('none')}
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-xs opacity-70 hover:opacity-100 hover:bg-white/10 transition-colors cursor-pointer"
                    aria-label={tr(lang, 'Закрыть', 'Close')}
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {(
                    [
                      { id: 'lock', key: '1', icon: Lock, label: tr(lang, 'Блок.', 'Lock'), danger: false },
                      { id: 'logout', key: '2', icon: LogOut, label: tr(lang, 'Выход', 'Log out'), danger: false },
                      { id: 'suspend', key: '3', icon: Moon, label: tr(lang, 'Сон', 'Sleep'), danger: false },
                      { id: 'reboot', key: '4', icon: RotateCcw, label: tr(lang, 'Ребут', 'Reboot'), danger: false },
                      { id: 'shutdown', key: '5', icon: Power, label: tr(lang, 'Выкл.', 'Power'), danger: true },
                    ] as const
                  ).map(({ id, key, icon: Icon, label, danger }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => runSessionAction(id)}
                      title={`noctalia msg session ${id}`}
                      className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-xl border transition-transform hover:scale-[1.04] cursor-pointer"
                      style={{
                        backgroundColor: danger ? `${nocError}22` : `${nocOnSurface}0C`,
                        borderColor: danger ? `${nocError}66` : `${nocOnSurface}1C`,
                        color: danger ? nocError : nocOnSurface,
                      }}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span className="text-[9px] font-medium leading-none truncate max-w-full">
                        {label}
                      </span>
                      <span className="text-[8px] font-mono opacity-50 leading-none">{key}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Session Action Feedback Toast */}
          {sessionFeedback && (
            <div
              className="absolute top-10 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 rounded-xl border shadow-xl text-[10px] font-mono flex items-center gap-2 backdrop-blur-md"
              style={{
                backgroundColor: `${nocSurface}F0`,
                borderColor: `${nocPrimary}66`,
                color: nocOnSurface,
              }}
            >
              <Power className="w-3 h-3 shrink-0" style={{ color: nocPrimary }} aria-hidden="true" />
              <span>{sessionFeedback.label}</span>
              <span className="opacity-60">({sessionFeedback.cmd})</span>
            </div>
          )}
        </div>

        {/* Layout quick-switch strip */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1">
            {(['scrolling', 'dwindle', 'master', 'stacking'] as const).map((m) => {
              const active = effectiveLayout === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setLayoutOverride(m === umbriel.layout.mode ? null : m)}
                  className={`px-2.5 py-1 rounded-lg font-mono border transition-colors ${
                    active
                      ? 'border-primary/50 bg-primary/15 text-primary'
                      : 'border-outline bg-container text-on-muted hover:text-on-surface'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5 font-mono text-on-muted/80">
            <span className="hidden sm:inline">axis: {workspaceAxis}</span>
            <div className="inline-flex items-center rounded-lg border border-outline bg-container overflow-hidden">
              <button
                type="button"
                onClick={() => switchWorkspace(activeWs - 1, 'horizontal')}
                disabled={activeWs <= 1}
                className="p-1 hover:bg-white/10 disabled:opacity-35 transition-colors"
                title={tr(lang, 'Предыдущий воркспейс (горизонт.)', 'Previous workspace')}
                aria-label={tr(lang, 'Предыдущий воркспейс', 'Previous workspace')}
              >
                <ChevronLeft className="w-3 h-3" aria-hidden="true" />
              </button>
              <span className="px-1.5 text-[10px] border-x border-outline/70">
                WS {activeWs}/{wsCount}
              </span>
              <button
                type="button"
                onClick={() => switchWorkspace(activeWs + 1, 'horizontal')}
                disabled={activeWs >= wsCount}
                className="p-1 hover:bg-white/10 disabled:opacity-35 transition-colors"
                title={tr(lang, 'Следующий воркспейс (горизонт.)', 'Next workspace')}
                aria-label={tr(lang, 'Следующий воркспейс', 'Next workspace')}
              >
                <ChevronRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

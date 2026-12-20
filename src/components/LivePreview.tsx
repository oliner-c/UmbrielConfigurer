import React, { useState } from 'react';
import {
  Battery,
  Bell,
  Cpu,
  FolderOpen,
  LayoutGrid,
  Lock,
  LogIn,
  MemoryStick,
  Music,
  Power,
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
  | 'greeter';

export const LivePreview: React.FC<LivePreviewProps> = React.memo(({
  umbriel,
  waybar,
  noctalia,
  luciole,
  greeter,
  ecosystem,
  palette,
  activeThemeId = '',
  lang = 'ru',
}) => {
  const [activeWs, setActiveWs] = useState<number>(1);
  const [focusedWindow, setFocusedWindow] = useState<'term' | 'code' | 'notes'>('term');
  const [overlay, setOverlay] = useState<PreviewOverlay>('none');
  const [layoutOverride, setLayoutOverride] = useState<UmbrielLayoutMode | null>(null);
  const [shellMode, setShellMode] = useState<'noctalia' | 'waybar'>('noctalia');

  const effectiveLayout: UmbrielLayoutMode = layoutOverride ?? umbriel.layout.mode;
  const focusedColor = stripHexAlpha(umbriel.colors.border.focused || '#38BDF8');
  const unfocusedColor = stripHexAlpha(umbriel.colors.border.unfocused || '#263244');
  const outerBorderColor = stripHexAlpha(umbriel.colors.border.outer || '#0B0F17');
  const wallpaper = umbriel.outputs[0]?.wallpaper || umbriel.colors.wallpaper || '#0F172A';
  const isHexBg = /^#[0-9a-fA-F]{6,8}$/.test(wallpaper);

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

  const bgStyle = isHexBg
    ? {
        background: `radial-gradient(circle at 20% 20%, ${focusedColor}22 0%, transparent 45%), ${stripHexAlpha(wallpaper)}`,
      }
    : {
        background: `linear-gradient(135deg, #0F172A 0%, #1E293B 60%, ${focusedColor}25 100%)`,
      };

  const radius = Math.min(20, Math.max(0, umbriel.appearance.cornerRadius));
  const bw = Math.min(5, Math.max(0, umbriel.appearance.borderWidth));
  const obw = Math.min(3, Math.max(0, umbriel.appearance.outerBorderWidth));
  const shadowCss = umbriel.appearance.shadow.enabled
    ? `${umbriel.appearance.shadow.offsetX}px ${umbriel.appearance.shadow.offsetY}px ${Math.min(36, umbriel.appearance.shadow.softness)}px rgba(0, 0, 0, 0.48)`
    : 'none';

  const gapPx = Math.min(18, Math.max(2, Math.round(umbriel.layout.gap * 0.85)));
  const isIslands = waybar.style.barMode === 'islands';
  const isMacos = activeThemeId === 'macos' || activeThemeId === 'macos-light';
  const primaryOut = umbriel.outputs[0];
  const useNoctalia = Boolean(noctalia) && shellMode === 'noctalia';

  const getWindowStyle = (isFocused: boolean) => ({
    borderRadius: `${radius}px`,
    border: `${bw}px solid ${isFocused ? focusedColor : unfocusedColor}`,
    outline: obw > 0 ? `${obw}px solid ${outerBorderColor}` : undefined,
    boxShadow: shadowCss,
    backdropFilter: umbriel.appearance.blur.enabled
      ? `blur(${Math.min(14, umbriel.appearance.blur.radius)}px)`
      : undefined,
  });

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
        <div key={key} className="flex items-center gap-1">
          {[1, 2, 3, 4].map((ws) => {
            const active = ws === activeWs;
            return (
              <button
                key={ws}
                type="button"
                onClick={() => setActiveWs(ws)}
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
          14:32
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
          onClick={() =>
            setOverlay((cur) => (cur === 'control-center' ? 'none' : 'control-center'))
          }
          className="opacity-85 hover:opacity-100"
          style={{ color: nocPrimary }}
          title="noctalia msg panel-toggle control-center"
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
    const dockRadius = Math.min(18, noctalia.dock.radius);
    const iconPx = Math.min(28, Math.max(18, Math.round(noctalia.dock.iconSize * 0.48)));
    const dockItems = [
      { id: 'launcher', icon: Search, label: 'Launcher', onClick: () => setOverlay('launcher') },
      { id: 'term', icon: Terminal, label: ecosystem.terminalApp, onClick: () => setFocusedWindow('term') },
      { id: 'luciole', icon: FolderOpen, label: 'Luciole', onClick: () => setOverlay((c) => (c === 'luciole' ? 'none' : 'luciole')) },
      { id: 'cc', icon: SlidersHorizontal, label: 'Control Center', onClick: () => setOverlay((c) => (c === 'control-center' ? 'none' : 'control-center')) },
    ];
    const isVertical = noctalia.dock.position === 'left' || noctalia.dock.position === 'right';
    const posClass =
      noctalia.dock.position === 'top'
        ? 'top-9 left-1/2 -translate-x-1/2'
        : noctalia.dock.position === 'left'
        ? 'left-2 top-1/2 -translate-y-1/2 flex-col'
        : noctalia.dock.position === 'right'
        ? 'right-2 top-1/2 -translate-y-1/2 flex-col'
        : 'bottom-2 left-1/2 -translate-x-1/2';

    return (
      <div
        className={`absolute ${posClass} z-10 flex items-center gap-1.5 px-2 py-1 border ${
          noctalia.dock.compositorBlur ? 'backdrop-blur-md' : ''
        }`}
        style={{
          backgroundColor: `${nocSurface}${Math.round(noctalia.dock.backgroundOpacity * 255)
            .toString(16)
            .padStart(2, '0')}`,
          borderColor: `${nocOnSurface}22`,
          borderRadius: `${dockRadius}px`,
          boxShadow: noctalia.dock.iconShadow ? '0 8px 24px rgba(0,0,0,0.45)' : undefined,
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
              className="relative flex items-center justify-center rounded-lg border transition-transform hover:scale-105"
              style={{
                width: `${iconPx}px`,
                height: `${iconPx}px`,
                backgroundColor: `${nocPrimary}18`,
                borderColor: `${nocPrimary}33`,
                color: nocOnSurface,
              }}
            >
              <Icon className="w-3 h-3" aria-hidden="true" />
              {noctalia.dock.showRunning && isRunning && (
                <span
                  className={`absolute rounded-full ${
                    isVertical ? '-left-1 w-1 h-1.5' : '-bottom-0.5 w-1.5 h-0.5'
                  }`}
                  style={{ backgroundColor: nocPrimary }}
                />
              )}
            </button>
          );
        })}
      </div>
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
        <div key={key} className="flex items-center gap-1 px-1" style={pillStyle}>
          {[1, 2, 3, 4].map((ws) => {
            const active = ws === activeWs;
            return (
              <button
                key={ws}
                type="button"
                onClick={() => setActiveWs(ws)}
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
          14:32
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

  const termWindow = (
    <div
      onClick={() => setFocusedWindow('term')}
      style={getWindowStyle(focusedWindow === 'term')}
      className="flex flex-col overflow-hidden cursor-pointer bg-[#0B0F17]/90 min-h-0"
    >
      <div className="px-2.5 py-1.5 bg-slate-900/80 border-b border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-300">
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
        <span className="text-slate-500">WS {activeWs}</span>
      </div>
      <div className="p-2.5 font-mono text-[10px] leading-relaxed text-slate-200 flex-1 overflow-hidden">
        <div>
          <span style={{ color: focusedColor }}>$</span> umbriel config validate
        </div>
        <div className="text-emerald-400">✓ config.toml valid</div>
        <div className="mt-1 text-slate-400">
          shell: <span className="text-sky-300">{useNoctalia ? 'noctalia' : 'waybar'}</span> · layout:{' '}
          <span className="text-slate-100">{effectiveLayout}</span>
        </div>
        <div className="text-slate-400">
          gap: <span className="text-slate-100">{umbriel.layout.gap}px</span> · radius:{' '}
          <span className="text-slate-100">{umbriel.appearance.cornerRadius}px</span>
        </div>
        {primaryOut && (
          <div className="text-slate-400 mt-0.5">
            {primaryOut.name}: <span className="text-slate-100">{primaryOut.resolution}@{primaryOut.refreshRate}Hz</span>
          </div>
        )}
      </div>
    </div>
  );

  const codeWindow = (
    <div
      onClick={() => setFocusedWindow('code')}
      style={getWindowStyle(focusedWindow === 'code')}
      className="flex flex-col overflow-hidden cursor-pointer bg-[#0E131E]/90 min-h-0"
    >
      <div className="px-2.5 py-1.5 bg-slate-900/80 border-b border-slate-800/80 text-[10px] font-mono text-slate-300 truncate">
        {useNoctalia ? '~/.config/noctalia/config.toml' : '~/.config/umbriel/config.toml'}
      </div>
      <div className="p-2.5 font-mono text-[10px] leading-relaxed text-slate-300 flex-1 overflow-hidden">
        {useNoctalia && noctalia ? (
          <>
            <div className="text-violet-300">[theme]</div>
            <div>
              <span className="text-sky-400">mode</span> = <span className="text-teal-300">"{noctalia.theme.mode}"</span>
            </div>
            <div>
              <span className="text-sky-400">source</span> = <span className="text-teal-300">"{noctalia.theme.source}"</span>
            </div>
            <div className="text-violet-300 mt-1">[dock]</div>
            <div>
              <span className="text-sky-400">position</span> = <span className="text-teal-300">"{noctalia.dock.position}"</span>
            </div>
          </>
        ) : (
          <>
            <div className="text-violet-300">[layout]</div>
            <div>
              <span className="text-sky-400">mode</span> = <span className="text-teal-300">"{effectiveLayout}"</span>
            </div>
            <div>
              <span className="text-sky-400">gap</span> = <span className="text-amber-200">{umbriel.layout.gap}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const notesWindow = (
    <div
      onClick={() => setFocusedWindow('notes')}
      style={getWindowStyle(focusedWindow === 'notes')}
      className="flex flex-col overflow-hidden cursor-pointer bg-[#111827]/88 min-h-0"
    >
      <div className="px-2.5 py-1.5 bg-slate-900/80 border-b border-slate-800/80 text-[10px] font-mono text-slate-300">
        autostart ({umbriel.general.autostart.length})
      </div>
      <div className="p-2.5 font-mono text-[10px] text-slate-300 space-y-1 flex-1 overflow-hidden">
        {umbriel.general.autostart.slice(0, 4).map((cmd, i) => (
          <div key={i} className="truncate text-slate-300">
            • {cmd}
          </div>
        ))}
      </div>
    </div>
  );

  const renderDesktopWindows = () => {
    if (effectiveLayout === 'scrolling') {
      return (
        <div className="flex-1 min-h-0 grid grid-cols-12" style={{ gap: `${gapPx}px` }}>
          <div className="col-span-6 flex flex-col min-h-0">{termWindow}</div>
          <div className="col-span-4 flex flex-col min-h-0">{codeWindow}</div>
          <div className="col-span-2 flex flex-col min-h-0">{notesWindow}</div>
        </div>
      );
    }
    if (effectiveLayout === 'dwindle') {
      return (
        <div className="flex-1 min-h-0 grid grid-cols-2" style={{ gap: `${gapPx}px` }}>
          <div className="flex flex-col min-h-0">{termWindow}</div>
          <div className="grid grid-rows-2 min-h-0" style={{ gap: `${gapPx}px` }}>
            {codeWindow}
            {notesWindow}
          </div>
        </div>
      );
    }
    if (effectiveLayout === 'master') {
      return (
        <div className="flex-1 min-h-0 grid grid-cols-12" style={{ gap: `${gapPx}px` }}>
          <div className="col-span-7 flex flex-col min-h-0">{termWindow}</div>
          <div className="col-span-5 grid grid-rows-2 min-h-0" style={{ gap: `${gapPx}px` }}>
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
    useNoctalia && noctalia?.dock.enabled && noctalia.dock.position === 'bottom' ? 38 : 0;

  return (
    <div className="flex flex-col h-full bg-[#090D14]">
      {/* Preview Toolbar */}
      <div className="px-3.5 py-2.5 border-b border-slate-800/80 bg-[#0E131E] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <span>{tr(lang, 'Живой предпросмотр', 'Live Preview')}</span>
          {noctalia && (
            <div className="inline-flex rounded-md border border-slate-800 bg-[#090D14] p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => setShellMode('noctalia')}
                className={`px-1.5 py-0.5 rounded transition-colors ${
                  shellMode === 'noctalia' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400'
                }`}
              >
                Noctalia
              </button>
              <button
                type="button"
                onClick={() => setShellMode('waybar')}
                className={`px-1.5 py-0.5 rounded transition-colors ${
                  shellMode === 'waybar' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400'
                }`}
              >
                Waybar
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          {(
            [
              { id: 'overview', icon: LayoutGrid, title: 'Overview' },
              { id: 'launcher', icon: Search, title: 'Noctalia Launcher' },
              { id: 'control-center', icon: SlidersHorizontal, title: 'Control Center' },
              { id: 'luciole', icon: FolderOpen, title: 'Luciole Files' },
              { id: 'notify', icon: Bell, title: 'Notifications' },
              { id: 'lock', icon: Lock, title: 'Lockscreen' },
              { id: 'greeter', icon: LogIn, title: 'Noctalia Greeter' },
            ] as const
          ).map(({ id, icon: Icon, title }) => {
            const active = overlay === id;
            return (
              <button
                key={id}
                type="button"
                title={title}
                onClick={() => setOverlay((cur) => (cur === id ? 'none' : id))}
                className={`p-1.5 rounded-md border text-xs transition-colors ${
                  active
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-300'
                    : 'border-slate-800 bg-[#090D14] text-slate-400 hover:text-slate-100'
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
          className="relative w-full aspect-[16/10] max-h-[380px] rounded-xl border border-slate-800 overflow-hidden flex flex-col"
          style={bgStyle}
        >
          {useNoctalia ? renderNoctaliaBar() : waybar.position === 'top' && <div className="px-2 pt-1">{renderWaybar()}</div>}
          <div
            className="flex-1 min-h-0 flex flex-col p-2"
            style={{
              paddingTop: `${gapPx}px`,
              paddingBottom: `${dockBottomPad || gapPx}px`,
            }}
          >
            {renderDesktopWindows()}
          </div>
          {!useNoctalia && waybar.position === 'bottom' && <div className="px-2 pb-1">{renderWaybar()}</div>}
          {useNoctalia && renderNoctaliaDock()}

          {/* Overview Overlay */}
          {overlay === 'overview' && (
            <div
              className="absolute inset-0 z-20 flex items-center justify-center p-4"
              style={{
                backgroundColor:
                  stripHexAlpha(umbriel.colors.overview.background || '#0B0F17') + 'CC',
              }}
              onClick={() => setOverlay('none')}
            >
              <div className="grid grid-cols-3 gap-3 w-full max-w-[360px]">
                {[1, 2, 3].map((ws) => (
                  <div
                    key={ws}
                    className="aspect-[16/10] rounded-lg border-2 p-2 flex flex-col justify-between bg-[#0E131E]/85"
                    style={{
                      borderColor:
                        ws === activeWs
                          ? stripHexAlpha(umbriel.colors.overview.accent)
                          : unfocusedColor,
                    }}
                  >
                    <span className="text-[10px] font-mono text-slate-200">WS {ws}</span>
                    <div className="grid grid-cols-2 gap-1 flex-1 mt-1">
                      <div className="rounded bg-slate-800/80" />
                      <div className="rounded bg-slate-700/60" />
                    </div>
                  </div>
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
                <div className="px-2 py-1 text-[11px] font-mono border-b border-slate-700/50 flex items-center gap-1.5">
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
                    <Power className="w-3 h-3 opacity-80" aria-hidden="true" />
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
                <div className="h-1.5 rounded-full bg-slate-700/60 overflow-hidden">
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
              <div className="px-3 py-1.5 border-b border-slate-700/40 flex items-center justify-between text-[10px] font-mono">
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
                14:32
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
                  <div className="font-mono text-2xl font-bold leading-none">14:32</div>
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
                  className={`px-2 py-1 rounded font-mono border transition-colors ${
                    active
                      ? 'border-sky-400/60 bg-sky-500/15 text-sky-300'
                      : 'border-slate-800 bg-[#0E131E] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-slate-500">
            {useNoctalia ? '~/.config/noctalia/config.toml' : '~/.config/umbriel/config.toml'}
          </span>
        </div>
      </div>
    </div>
  );
});

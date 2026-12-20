import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  Copy,
  FolderOpen,
  LayoutPanelTop,
  Lock,
  LogIn,
  Palette,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  GreeterPosition,
  LucioleConfigModel,
  LucioleThemeMode,
  LucioleViewMode,
  NoctaliaConfigModel,
  NoctaliaControlCenterSidebar,
  NoctaliaDockPosition,
  NoctaliaGreeterConfigModel,
  NoctaliaNotificationLayer,
  NoctaliaThemeMode,
  NoctaliaThemeSource,
} from '../noctalia/types';
import { NOCTALIA_BAR_WIDGETS, NOCTALIA_PALETTE_PRESETS } from '../noctalia/presets';
import { serializeGreetdConfig } from '../noctalia/parser';
import { AppLang, tr } from '../i18n/translations';

interface NoctaliaConfigSectionsProps {
  section: 'noctalia' | 'luciole' | 'greeter';
  noctalia: NoctaliaConfigModel;
  luciole: LucioleConfigModel;
  greeter: NoctaliaGreeterConfigModel;
  onUpdateNoctalia: (updater: (prev: NoctaliaConfigModel) => NoctaliaConfigModel) => void;
  onUpdateLuciole: (updater: (prev: LucioleConfigModel) => LucioleConfigModel) => void;
  onUpdateGreeter: (
    updater: (prev: NoctaliaGreeterConfigModel) => NoctaliaGreeterConfigModel
  ) => void;
  lang?: AppLang;
}

const inputClass =
  'w-full px-3 py-2 text-xs font-mono bg-[#090D14] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const selectClass =
  'w-full px-2.5 py-2 text-xs font-mono bg-[#090D14] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-300 mb-1.5';
const cardClass = 'p-4 rounded-xl border border-slate-800/80 bg-[#090D14] space-y-3';

const GREETER_POSITIONS: GreeterPosition[] = [
  'bottom-right',
  'bottom-left',
  'top-left',
  'top-right',
  'hidden',
];

const CC_TABS = ['network', 'bluetooth', 'audio', 'notifications', 'media', 'battery', 'display'];

const LOCKSCREEN_WIDGET_OPTIONS = ['clock', 'media', 'notifications', 'weather', 'battery', 'system'];

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 py-1 cursor-pointer select-none">
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-200">{label}</div>
        {hint && <div className="text-[11px] text-slate-400">{hint}</div>}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-sky-400 rounded cursor-pointer shrink-0"
      />
    </label>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const validHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#38BDF8';
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-mono text-slate-400">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={validHex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-2 py-1.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 focus:outline-none focus:border-sky-400"
        />
      </div>
    </div>
  );
}

export const NoctaliaConfigSections: React.FC<NoctaliaConfigSectionsProps> = ({
  section,
  noctalia,
  luciole,
  greeter,
  onUpdateNoctalia,
  onUpdateLuciole,
  onUpdateGreeter,
  lang = 'ru',
}) => {
  const [widgetTargetZone, setWidgetTargetZone] = useState<'start' | 'center' | 'end'>('end');
  const [newFilterId, setNewFilterId] = useState('');
  const [newFilterMatch, setNewFilterMatch] = useState('');
  const [greetdCopied, setGreetdCopied] = useState(false);

  // ==================== 1. NOCTALIA SHELL ====================
  if (section === 'noctalia') {
    const zones: Array<{ key: 'start' | 'center' | 'end'; label: string }> = [
      { key: 'start', label: 'start' },
      { key: 'center', label: 'center' },
      { key: 'end', label: 'end' },
    ];

    const moveWidget = (zone: 'start' | 'center' | 'end', idx: number, dir: -1 | 1) => {
      onUpdateNoctalia((prev) => {
        const arr = [...prev.bar[zone]];
        const target = idx + dir;
        if (target < 0 || target >= arr.length) return prev;
        [arr[idx], arr[target]] = [arr[target], arr[idx]];
        return { ...prev, bar: { ...prev.bar, [zone]: arr } };
      });
    };

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Noctalia Shell (~/.config/noctalia/config.toml)', 'Noctalia Shell (~/.config/noctalia/config.toml)')}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {tr(
              lang,
              'Нативная оболочка экосистемы Umbriel: панель, капсулы, док, центр управления, уведомления и экран блокировки.',
              'Native Umbriel ecosystem shell: bar, capsule groups, dock, control center, notifications, and lockscreen.'
            )}
          </p>
        </div>

        {/* [shell] & [theme] */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>[shell]</span>
            </div>
            <div className="space-y-3">
              <div>
                <label className={labelClass}>font_family</label>
                <input
                  type="text"
                  value={noctalia.shell.fontFamily}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      shell: { ...p.shell, fontFamily: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>avatar_path</label>
                <input
                  type="text"
                  value={noctalia.shell.avatarPath}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      shell: { ...p.shell, avatarPath: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelClass}>time_format</label>
                  <input
                    type="text"
                    value={noctalia.shell.timeFormat}
                    onChange={(e) =>
                      onUpdateNoctalia((p) => ({
                        ...p,
                        shell: { ...p.shell, timeFormat: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>date_format</label>
                  <input
                    type="text"
                    value={noctalia.shell.dateFormat}
                    onChange={(e) =>
                      onUpdateNoctalia((p) => ({
                        ...p,
                        shell: { ...p.shell, dateFormat: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <ToggleRow
                label="polkit_agent"
                hint={tr(lang, 'Встроенный агент Polkit вместо polkit-gnome', 'Built-in Polkit agent')}
                checked={noctalia.shell.polkitAgent}
                onChange={(v) =>
                  onUpdateNoctalia((p) => ({ ...p, shell: { ...p.shell, polkitAgent: v } }))
                }
              />
              <ToggleRow
                label="launch_apps_as_systemd_services"
                checked={noctalia.shell.launchAppsAsSystemdServices}
                onChange={(v) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    shell: { ...p.shell, launchAppsAsSystemdServices: v },
                  }))
                }
              />
            </div>
          </div>

          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Palette className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>[theme]</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>mode</label>
                <select
                  value={noctalia.theme.mode}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      theme: { ...p.theme, mode: e.target.value as NoctaliaThemeMode },
                    }))
                  }
                  className={selectClass}
                >
                  <option value="dark">dark</option>
                  <option value="light">light</option>
                  <option value="auto">auto</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>source</label>
                <select
                  value={noctalia.theme.source}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      theme: { ...p.theme, source: e.target.value as NoctaliaThemeSource },
                    }))
                  }
                  className={selectClass}
                >
                  <option value="wallpaper">wallpaper (Material 3)</option>
                  <option value="builtin">builtin</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>wallpaper_scheme</label>
              <select
                value={noctalia.theme.wallpaperScheme}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    theme: { ...p.theme, wallpaperScheme: e.target.value },
                  }))
                }
                className={selectClass}
              >
                <option value="m3-tonal-spot">m3-tonal-spot</option>
                <option value="m3-expressive">m3-expressive</option>
                <option value="m3-fidelity">m3-fidelity</option>
                <option value="m3-fruit-salad">m3-fruit-salad</option>
                <option value="m3-monochrome">m3-monochrome</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>builtin</label>
              <select
                value={noctalia.theme.builtin}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    theme: { ...p.theme, builtin: e.target.value },
                  }))
                }
                className={selectClass}
              >
                {Array.from(
                  new Set([
                    'Noctalia',
                    ...Object.values(NOCTALIA_PALETTE_PRESETS).map((p) => p.builtin),
                  ])
                ).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* [bar.default] */}
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <LayoutPanelTop className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>[bar.default]</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className={labelClass}>thickness</label>
              <input
                type="number"
                min={22}
                max={64}
                value={noctalia.bar.thickness}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    bar: { ...p.bar, thickness: Math.max(22, Number(e.target.value) || 35) },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>margin_edge</label>
              <input
                type="number"
                min={0}
                max={24}
                value={noctalia.bar.marginEdge}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    bar: { ...p.bar, marginEdge: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>margin_ends</label>
              <input
                type="number"
                min={0}
                max={48}
                value={noctalia.bar.marginEnds}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    bar: { ...p.bar, marginEnds: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>radius_bl</label>
              <input
                type="number"
                min={0}
                max={28}
                value={noctalia.bar.radiusBottomLeft}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    bar: { ...p.bar, radiusBottomLeft: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>radius_br</label>
              <input
                type="number"
                min={0}
                max={28}
                value={noctalia.bar.radiusBottomRight}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    bar: { ...p.bar, radiusBottomRight: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <ToggleRow
            label="concave_edge_corners"
            hint={tr(lang, 'Плавные вогнутые скругления по краям панели', 'Smooth concave inner corners at bar edges')}
            checked={noctalia.bar.concaveEdgeCorners}
            onChange={(v) =>
              onUpdateNoctalia((p) => ({ ...p, bar: { ...p.bar, concaveEdgeCorners: v } }))
            }
          />

          {/* Zones */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800/70">
            {zones.map((z) => (
              <div key={z.key} className="space-y-1.5">
                <div className="text-[11px] font-mono font-semibold text-sky-300">{z.label}</div>
                <div className="flex flex-wrap gap-1.5">
                  {noctalia.bar[z.key].map((w, idx) => (
                    <div
                      key={`${z.key}-${w}-${idx}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0B0F17] border border-slate-800 text-xs font-mono text-slate-200"
                    >
                      <span>{w}</span>
                      <button
                        type="button"
                        onClick={() => moveWidget(z.key, idx, -1)}
                        className="text-slate-500 hover:text-sky-300"
                        aria-label="Move left"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveWidget(z.key, idx, 1)}
                        className="text-slate-500 hover:text-sky-300"
                        aria-label="Move right"
                      >
                        <ArrowDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateNoctalia((p) => ({
                            ...p,
                            bar: { ...p.bar, [z.key]: p.bar[z.key].filter((_, i) => i !== idx) },
                          }))
                        }
                        className="text-slate-500 hover:text-rose-400"
                        aria-label="Remove widget"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Add Widget */}
          <div className="pt-2 border-t border-slate-800/70 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-400">
                {tr(lang, 'Добавить виджет в зону:', 'Add widget to zone:')}
              </span>
              <div className="flex items-center gap-1">
                {zones.map((z) => (
                  <button
                    key={z.key}
                    type="button"
                    onClick={() => setWidgetTargetZone(z.key)}
                    className={`px-2 py-0.5 text-[11px] font-mono rounded border ${
                      widgetTargetZone === z.key
                        ? 'border-sky-400/60 bg-sky-500/15 text-sky-300'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-400'
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NOCTALIA_BAR_WIDGETS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  title={lang === 'en' ? w.descEn : w.descRu}
                  onClick={() =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      bar: {
                        ...p.bar,
                        [widgetTargetZone]: [...p.bar[widgetTargetZone], w.id],
                      },
                    }))
                  }
                  className="px-2 py-1 text-[11px] font-mono rounded border border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-sky-400/60 hover:text-sky-300 transition-colors"
                >
                  + {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Capsule Groups */}
          <div className="pt-2 border-t border-slate-800/70 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                [[bar.default.capsule_group]]
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextId = `g${noctalia.bar.capsuleGroups.length + 1}`;
                  onUpdateNoctalia((p) => ({
                    ...p,
                    bar: {
                      ...p.bar,
                      capsuleGroups: [
                        ...p.bar.capsuleGroups,
                        { id: nextId, members: ['cpu', 'memory'], fill: 'on_secondary', padding: 6 },
                      ],
                    },
                  }));
                }}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-sky-300 rounded"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                {tr(lang, 'Капсула', 'Capsule')}
              </button>
            </div>
            {noctalia.bar.capsuleGroups.map((grp, idx) => (
              <div
                key={`${grp.id}-${idx}`}
                className="p-2.5 rounded-lg bg-[#0B0F17] border border-slate-800 grid grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  value={grp.id}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      bar: {
                        ...p.bar,
                        capsuleGroups: p.bar.capsuleGroups.map((g, i) =>
                          i === idx ? { ...g, id: e.target.value } : g
                        ),
                      },
                    }))
                  }
                  className="col-span-2 px-2 py-1 text-xs font-mono bg-[#090D14] border border-slate-800 rounded text-sky-300"
                  aria-label="Capsule ID"
                />
                <input
                  type="text"
                  value={grp.members.join(', ')}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      bar: {
                        ...p.bar,
                        capsuleGroups: p.bar.capsuleGroups.map((g, i) =>
                          i === idx
                            ? {
                                ...g,
                                members: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : g
                        ),
                      },
                    }))
                  }
                  className="col-span-5 px-2 py-1 text-xs font-mono bg-[#090D14] border border-slate-800 rounded text-slate-100"
                  placeholder="temp, cpu, memory"
                />
                <input
                  type="text"
                  value={grp.fill}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      bar: {
                        ...p.bar,
                        capsuleGroups: p.bar.capsuleGroups.map((g, i) =>
                          i === idx ? { ...g, fill: e.target.value } : g
                        ),
                      },
                    }))
                  }
                  className="col-span-3 px-2 py-1 text-xs font-mono bg-[#090D14] border border-slate-800 rounded text-slate-200"
                  placeholder="on_secondary"
                />
                <input
                  type="number"
                  step={0.5}
                  value={grp.padding}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      bar: {
                        ...p.bar,
                        capsuleGroups: p.bar.capsuleGroups.map((g, i) =>
                          i === idx ? { ...g, padding: Number(e.target.value) || 0 } : g
                        ),
                      },
                    }))
                  }
                  className="col-span-1 px-1.5 py-1 text-xs font-mono bg-[#090D14] border border-slate-800 rounded text-slate-200"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      bar: {
                        ...p.bar,
                        capsuleGroups: p.bar.capsuleGroups.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="col-span-1 flex justify-end text-slate-500 hover:text-rose-400"
                  aria-label="Remove capsule"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* [dock] & [control_center] */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={cardClass}>
            <ToggleRow
              label="[dock]"
              hint={tr(lang, 'Плавающий док приложений Noctalia', 'Floating application dock')}
              checked={noctalia.dock.enabled}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({ ...p, dock: { ...p.dock, enabled: v } }))
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>position</label>
                <select
                  value={noctalia.dock.position}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: { ...p.dock, position: e.target.value as NoctaliaDockPosition },
                    }))
                  }
                  className={selectClass}
                >
                  <option value="bottom">bottom</option>
                  <option value="top">top</option>
                  <option value="left">left</option>
                  <option value="right">right</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>icon_size</label>
                <input
                  type="number"
                  min={24}
                  max={84}
                  value={noctalia.dock.iconSize}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: { ...p.dock, iconSize: Math.max(24, Number(e.target.value) || 48) },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>radius</label>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={noctalia.dock.radius}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: { ...p.dock, radius: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  background_opacity ({noctalia.dock.backgroundOpacity.toFixed(2)})
                </label>
                <input
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.02}
                  value={noctalia.dock.backgroundOpacity}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: { ...p.dock, backgroundOpacity: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-sky-400 mt-2"
                />
              </div>
            </div>
            <ToggleRow
              label="compositor_blur"
              checked={noctalia.dock.compositorBlur}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({ ...p, dock: { ...p.dock, compositorBlur: v } }))
              }
            />
            <ToggleRow
              label="icon_shadow"
              checked={noctalia.dock.iconShadow}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({ ...p, dock: { ...p.dock, iconShadow: v } }))
              }
            />
            <ToggleRow
              label="show_running"
              checked={noctalia.dock.showRunning}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({ ...p, dock: { ...p.dock, showRunning: v } }))
              }
            />
          </div>

          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Sliders className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>[control_center]</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>sidebar</label>
                <select
                  value={noctalia.controlCenter.sidebar}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      controlCenter: {
                        ...p.controlCenter,
                        sidebar: e.target.value as NoctaliaControlCenterSidebar,
                      },
                    }))
                  }
                  className={selectClass}
                >
                  <option value="full">full</option>
                  <option value="compact">compact</option>
                  <option value="none">none</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>width (px)</label>
                <input
                  type="number"
                  min={600}
                  max={1200}
                  step={10}
                  value={noctalia.controlCenter.width}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      controlCenter: {
                        ...p.controlCenter,
                        width: Math.max(400, Number(e.target.value) || 700),
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <ToggleRow
              label="show_shortcut_labels"
              checked={noctalia.controlCenter.showShortcutLabels}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({
                  ...p,
                  controlCenter: { ...p.controlCenter, showShortcutLabels: v },
                }))
              }
            />
            <ToggleRow
              label="show_session_button"
              checked={noctalia.controlCenter.showSessionButton}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({
                  ...p,
                  controlCenter: { ...p.controlCenter, showSessionButton: v },
                }))
              }
            />
            <ToggleRow
              label="show_avatar_border"
              checked={noctalia.controlCenter.showAvatarBorder}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({
                  ...p,
                  controlCenter: { ...p.controlCenter, showAvatarBorder: v },
                }))
              }
            />
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-mono text-slate-400">hidden_tabs</div>
              <div className="flex flex-wrap gap-1.5">
                {CC_TABS.map((tab) => {
                  const hidden = noctalia.controlCenter.hiddenTabs.includes(tab);
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() =>
                        onUpdateNoctalia((p) => ({
                          ...p,
                          controlCenter: {
                            ...p.controlCenter,
                            hiddenTabs: hidden
                              ? p.controlCenter.hiddenTabs.filter((t) => t !== tab)
                              : [...p.controlCenter.hiddenTabs, tab],
                          },
                        }))
                      }
                      className={`px-2 py-0.5 text-[11px] font-mono rounded border ${
                        hidden
                          ? 'border-rose-400/50 bg-rose-500/15 text-rose-300 line-through'
                          : 'border-slate-800 bg-[#0B0F17] text-slate-300'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* [notification] & [lockscreen_widgets] */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Bell className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>[notification]</span>
            </div>
            <div>
              <label className={labelClass}>layer</label>
              <select
                value={noctalia.notification.layer}
                onChange={(e) =>
                  onUpdateNoctalia((p) => ({
                    ...p,
                    notification: {
                      ...p.notification,
                      layer: e.target.value as NoctaliaNotificationLayer,
                    },
                  }))
                }
                className={selectClass}
              >
                <option value="overlay">overlay</option>
                <option value="top">top</option>
              </select>
            </div>
            <div className="space-y-1.5">
              {noctalia.notification.filters.map((f) => (
                <div
                  key={f.id}
                  className="p-2 rounded-lg bg-[#0B0F17] border border-slate-800 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 font-mono text-sky-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={f.enabled}
                        onChange={(e) =>
                          onUpdateNoctalia((p) => ({
                            ...p,
                            notification: {
                              ...p.notification,
                              filters: p.notification.filters.map((item) =>
                                item.id === f.id ? { ...item, enabled: e.target.checked } : item
                              ),
                            },
                          }))
                        }
                        className="accent-sky-400"
                      />
                      <span>{f.id}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateNoctalia((p) => ({
                          ...p,
                          notification: {
                            ...p.notification,
                            filters: p.notification.filters.filter((item) => item.id !== f.id),
                          },
                        }))
                      }
                      className="text-slate-500 hover:text-rose-400"
                      aria-label="Remove filter"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 truncate">
                    match: {f.matchContent}
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-12 gap-1.5">
              <input
                type="text"
                value={newFilterId}
                onChange={(e) => setNewFilterId(e.target.value)}
                placeholder="id"
                className="col-span-4 px-2 py-1.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded text-slate-100"
              />
              <input
                type="text"
                value={newFilterMatch}
                onChange={(e) => setNewFilterMatch(e.target.value)}
                placeholder="regex"
                className="col-span-6 px-2 py-1.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded text-slate-100"
              />
              <button
                type="button"
                onClick={() => {
                  const id = newFilterId.trim().replace(/[^a-zA-Z0-9_]/g, '_');
                  if (!id) return;
                  onUpdateNoctalia((p) => ({
                    ...p,
                    notification: {
                      ...p.notification,
                      filters: [
                        ...p.notification.filters,
                        {
                          id,
                          enabled: true,
                          matchContent: newFilterMatch.trim() || id,
                          showToast: false,
                          playSound: false,
                        },
                      ],
                    },
                  }));
                  setNewFilterId('');
                  setNewFilterMatch('');
                }}
                className="col-span-2 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded text-xs font-semibold"
              >
                +
              </button>
            </div>
          </div>

          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Lock className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>[lockscreen_widgets]</span>
            </div>
            <ToggleRow
              label="enabled"
              hint={tr(lang, 'Показывать виджеты на экране блокировки', 'Show widgets on lockscreen')}
              checked={noctalia.lockscreenWidgets.enabled}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({
                  ...p,
                  lockscreenWidgets: { ...p.lockscreenWidgets, enabled: v },
                }))
              }
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {LOCKSCREEN_WIDGET_OPTIONS.map((w) => {
                const active = noctalia.lockscreenWidgets.widgets.includes(w);
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() =>
                      onUpdateNoctalia((p) => ({
                        ...p,
                        lockscreenWidgets: {
                          ...p.lockscreenWidgets,
                          widgets: active
                            ? p.lockscreenWidgets.widgets.filter((item) => item !== w)
                            : [...p.lockscreenWidgets.widgets, w],
                        },
                      }))
                    }
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors ${
                      active
                        ? 'border-sky-400/60 bg-sky-500/15 text-sky-300'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2. LUCIOLE FILE MANAGER ====================
  if (section === 'luciole') {
    const modes: Array<{ id: LucioleViewMode; label: string; descRu: string; descEn: string }> = [
      { id: 'grid', label: 'grid', descRu: 'Сетка иконок', descEn: 'Icon grid' },
      { id: 'list', label: 'list', descRu: 'Подробный список', descEn: 'Detailed list' },
      { id: 'miller', label: 'miller', descRu: 'Колонки Miller', descEn: 'Miller columns' },
    ];

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Luciole (~/.config/luciole/config.toml)', 'Luciole (~/.config/luciole/config.toml)')}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {tr(
              lang,
              'Нативный Wayland файловый менеджер (C++23 / OpenGL ES) с автосинхронизацией цветов Noctalia.',
              'Native Wayland file manager (C++23 / OpenGL ES) with automatic Noctalia color sync.'
            )}
          </p>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <FolderOpen className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>[browser]</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, viewMode: m.id } }))
                }
                className={`p-3 rounded-lg border text-left transition-colors ${
                  luciole.browser.viewMode === m.id
                    ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-mono font-semibold">{m.label}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {tr(lang, m.descRu, m.descEn)}
                </div>
              </button>
            ))}
          </div>
          <ToggleRow
            label="show_hidden"
            hint={tr(lang, 'Отображать скрытые dotfiles по умолчанию', 'Show hidden dotfiles by default')}
            checked={luciole.browser.showHidden}
            onChange={(v) =>
              onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, showHidden: v } }))
            }
          />
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Palette className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>[appearance]</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>theme</label>
              <select
                value={luciole.appearance.theme}
                onChange={(e) =>
                  onUpdateLuciole((p) => ({
                    ...p,
                    appearance: { ...p.appearance, theme: e.target.value as LucioleThemeMode },
                  }))
                }
                className={selectClass}
              >
                <option value="auto">auto (sync Noctalia)</option>
                <option value="dark">dark</option>
                <option value="light">light</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>
                background_opacity ({luciole.appearance.backgroundOpacity.toFixed(2)})
              </label>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.02}
                value={luciole.appearance.backgroundOpacity}
                onChange={(e) =>
                  onUpdateLuciole((p) => ({
                    ...p,
                    appearance: { ...p.appearance, backgroundOpacity: Number(e.target.value) },
                  }))
                }
                className="w-full accent-sky-400 mt-2"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 3. NOCTALIA GREETER ====================
  const greetdToml = serializeGreetdConfig();
  const paletteEntries: Array<{
    key: keyof NoctaliaGreeterConfigModel['appearance']['palette'];
    label: string;
  }> = [
    { key: 'primary', label: 'primary' },
    { key: 'onPrimary', label: 'on_primary' },
    { key: 'secondary', label: 'secondary' },
    { key: 'onSecondary', label: 'on_secondary' },
    { key: 'tertiary', label: 'tertiary' },
    { key: 'onTertiary', label: 'on_tertiary' },
    { key: 'error', label: 'error' },
    { key: 'onError', label: 'on_error' },
    { key: 'surface', label: 'surface' },
    { key: 'onSurface', label: 'on_surface' },
  ];

  const handleCopyGreetd = async () => {
    try {
      await navigator.clipboard.writeText(greetdToml);
      setGreetdCopied(true);
      setTimeout(() => setGreetdCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
      <div>
        <h2 className="text-base font-semibold text-slate-100">
          {tr(
            lang,
            'Noctalia Greeter (/var/lib/noctalia-greeter/greeter.toml)',
            'Noctalia Greeter (/var/lib/noctalia-greeter/greeter.toml)'
          )}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {tr(
            lang,
            'Экран входа для greetd, запускающий UmbrielWM с единой палитрой и часами.',
            'greetd login screen launching UmbrielWM with synced palette and clock.'
          )}
        </p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <LogIn className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
          <span>[session] / [user]</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>session.default</label>
            <input
              type="text"
              value={greeter.session.default}
              onChange={(e) =>
                onUpdateGreeter((p) => ({ ...p, session: { default: e.target.value } }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>user.default</label>
            <input
              type="text"
              value={greeter.user.default}
              onChange={(e) =>
                onUpdateGreeter((p) => ({ ...p, user: { default: e.target.value } }))
              }
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className={cardClass}>
        <div className="text-xs font-semibold text-slate-200">[appearance]</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>scheme</label>
            <input
              type="text"
              value={greeter.appearance.scheme}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: { ...p.appearance, scheme: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>password_style</label>
            <select
              value={greeter.appearance.passwordStyle}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: {
                    ...p.appearance,
                    passwordStyle: e.target.value as 'default' | 'random',
                  },
                }))
              }
              className={selectClass}
            >
              <option value="random">random</option>
              <option value="default">default</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>theme_mode</label>
            <select
              value={greeter.appearance.themeMode}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: { ...p.appearance, themeMode: e.target.value as 'dark' | 'light' },
                }))
              }
              className={selectClass}
            >
              <option value="dark">dark</option>
              <option value="light">light</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>power_buttons_position</label>
            <select
              value={greeter.appearance.powerButtonsPosition}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: {
                    ...p.appearance,
                    powerButtonsPosition: e.target.value as GreeterPosition,
                  },
                }))
              }
              className={selectClass}
            >
              {GREETER_POSITIONS.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>scheme_selector_position</label>
            <select
              value={greeter.appearance.schemeSelectorPosition}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: {
                    ...p.appearance,
                    schemeSelectorPosition: e.target.value as GreeterPosition,
                  },
                }))
              }
              className={selectClass}
            >
              {GREETER_POSITIONS.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>corner_radius_scale</label>
            <input
              type="number"
              step={0.1}
              min={0}
              max={2.5}
              value={greeter.appearance.cornerRadiusScale}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: {
                    ...p.appearance,
                    cornerRadiusScale: Math.max(0, Number(e.target.value) || 0),
                  },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>font_family</label>
            <input
              type="text"
              value={greeter.appearance.fontFamily}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: { ...p.appearance, fontFamily: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>
          <div className="flex items-end pb-1">
            <ToggleRow
              label="hide_logo"
              checked={greeter.appearance.hideLogo}
              onChange={(v) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  appearance: { ...p.appearance, hideLogo: v },
                }))
              }
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800/70">
          <div className="text-[11px] font-mono text-slate-400 mb-2">[appearance.palette]</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {paletteEntries.map((entry) => (
              <ColorRow
                key={entry.key}
                label={entry.label}
                value={greeter.appearance.palette[entry.key]}
                onChange={(hex) =>
                  onUpdateGreeter((p) => ({
                    ...p,
                    appearance: {
                      ...p.appearance,
                      palette: { ...p.appearance.palette, [entry.key]: hex },
                    },
                  }))
                }
              />
            ))}
          </div>
        </div>
      </div>

      <div className={cardClass}>
        <ToggleRow
          label="[clock]"
          checked={greeter.clock.enabled}
          onChange={(v) =>
            onUpdateGreeter((p) => ({ ...p, clock: { ...p.clock, enabled: v } }))
          }
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className={labelClass}>time_format</label>
            <input
              type="text"
              value={greeter.clock.timeFormat}
              onChange={(e) =>
                onUpdateGreeter((p) => ({ ...p, clock: { ...p.clock, timeFormat: e.target.value } }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>date_format</label>
            <input
              type="text"
              value={greeter.clock.dateFormat}
              onChange={(e) =>
                onUpdateGreeter((p) => ({ ...p, clock: { ...p.clock, dateFormat: e.target.value } }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>time_font_size</label>
            <input
              type="number"
              min={18}
              max={96}
              value={greeter.clock.timeFontSize}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  clock: { ...p.clock, timeFontSize: Math.max(18, Number(e.target.value) || 48) },
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>date_font_size</label>
            <input
              type="number"
              min={10}
              max={36}
              value={greeter.clock.dateFontSize}
              onChange={(e) =>
                onUpdateGreeter((p) => ({
                  ...p,
                  clock: { ...p.clock, dateFontSize: Math.max(10, Number(e.target.value) || 14) },
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* /etc/greetd/config.toml */}
      <div className={cardClass}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-semibold text-slate-200">
            /etc/greetd/config.toml
          </span>
          <button
            type="button"
            onClick={handleCopyGreetd}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md"
          >
            {greetdCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>{tr(lang, 'Скопировано', 'Copied')}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr(lang, 'Копировать', 'Copy')}</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-3 rounded-lg bg-[#0B0F17] border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto">
          {greetdToml}
        </pre>
      </div>
    </div>
  );
};

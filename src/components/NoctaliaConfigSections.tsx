import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  Copy,
  Download,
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
import { SelectWithCustom } from './SelectWithCustom';
import {
  GreeterPosition,
  LucioleConfigModel,
  LucioleSortBy,
  LucioleThemeMode,
  LucioleViewMode,
  NoctaliaConfigModel,
  NoctaliaControlCenterSidebar,
  NoctaliaDockLayer,
  NoctaliaDockPosition,
  NoctaliaGreeterConfigModel,
  NoctaliaNotificationLayer,
  NoctaliaThemeMode,
  NoctaliaThemeSource,
} from '../noctalia/types';
import { NOCTALIA_BAR_WIDGETS, NOCTALIA_PALETTE_PRESETS } from '../noctalia/presets';
import {
  generateLucioleColorsToml,
  serializeGreetdConfig,
  serializeLucioleConfig,
} from '../noctalia/parser';
import { SystemPalette } from '../ecosystem/ecosystemEngine';
import { AppLang, tr } from '../i18n/translations';

interface NoctaliaConfigSectionsProps {
  section: 'noctalia' | 'luciole' | 'greeter';
  noctalia: NoctaliaConfigModel;
  luciole: LucioleConfigModel;
  greeter: NoctaliaGreeterConfigModel;
  palette?: SystemPalette;
  onUpdateNoctalia: (updater: (prev: NoctaliaConfigModel) => NoctaliaConfigModel) => void;
  onUpdateLuciole: (updater: (prev: LucioleConfigModel) => LucioleConfigModel) => void;
  onUpdateGreeter: (
    updater: (prev: NoctaliaGreeterConfigModel) => NoctaliaGreeterConfigModel
  ) => void;
  lang?: AppLang;
}

const inputClass =
  'w-full px-3 py-2 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const selectClass =
  'w-full px-2.5 py-2 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-300 mb-1.5';
const cardClass = 'p-4 rounded-xl border border-outline bg-container space-y-3';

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
        {hint && <div className="text-[11px] text-on-muted">{hint}</div>}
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
      <label className="block text-[11px] font-mono text-on-muted">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={validHex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="w-8 h-8 rounded border border-outline-strong bg-transparent cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-2 py-1.5 text-xs font-mono bg-canvas border border-outline rounded-md text-slate-100 focus:outline-none focus:border-sky-400"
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
  palette,
  onUpdateNoctalia,
  onUpdateLuciole,
  onUpdateGreeter,
  lang = 'ru',
}) => {
  const [widgetTargetZone, setWidgetTargetZone] = useState<'start' | 'center' | 'end'>('end');
  const [newFilterId, setNewFilterId] = useState('');
  const [newFilterMatch, setNewFilterMatch] = useState('');
  const [greetdCopied, setGreetdCopied] = useState(false);
  const [lucioleColorAutoSync, setLucioleColorAutoSync] = useState(true);
  const [lucioleColorsCopied, setLucioleColorsCopied] = useState(false);
  const [lucioleCustomColors, setLucioleCustomColors] = useState({
    primary: '#38BDF8',
    secondary: '#818CF8',
    surface: '#111827',
    onSurface: '#F1F5F9',
    error: '#F87171',
  });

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
          <p className="text-xs text-on-muted mt-0.5">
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
                <SelectWithCustom
                  value={noctalia.shell.fontFamily}
                  options={[
                    'JetBrainsMono Nerd Font',
                    'Inter',
                    'SF Pro Display',
                    'Fira Code Nerd Font',
                    'MesloLGS Nerd Font',
                    'Noto Sans',
                  ]}
                  onChange={(next) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      shell: { ...p.shell, fontFamily: next },
                    }))
                  }
                  selectClassName={selectClass}
                  inputClassName={inputClass}
                  lang={lang}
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
                  <SelectWithCustom
                    value={noctalia.shell.timeFormat}
                    options={[
                      { value: '{:%I:%M %p}', label: '12ч ({:%I:%M %p})' },
                      { value: '{:%I:%M:%S %p}', label: '12ч+сек ({:%I:%M:%S %p})' },
                      { value: '{:%-I:%M %p}', label: '12ч без нуля ({:%-I:%M %p})' },
                      { value: '{:%I:%M}', label: '12ч без AM/PM ({:%I:%M})' },
                    ]}
                    onChange={(next) =>
                      onUpdateNoctalia((p) => ({
                        ...p,
                        shell: { ...p.shell, timeFormat: next },
                      }))
                    }
                    selectClassName={selectClass}
                    inputClassName={inputClass}
                    lang={lang}
                  />
                </div>
                <div>
                  <label className={labelClass}>date_format</label>
                  <SelectWithCustom
                    value={noctalia.shell.dateFormat}
                    options={[
                      { value: '%A, %x', label: 'День, дата (%A, %x)' },
                      { value: '%d.%m.%Y', label: 'ДД.ММ.ГГГГ (%d.%m.%Y)' },
                      { value: '%a, %d %b', label: 'Кратко (%a, %d %b)' },
                      { value: '%Y-%m-%d', label: 'ISO (%Y-%m-%d)' },
                    ]}
                    onChange={(next) =>
                      onUpdateNoctalia((p) => ({
                        ...p,
                        shell: { ...p.shell, dateFormat: next },
                      }))
                    }
                    selectClassName={selectClass}
                    inputClassName={inputClass}
                    lang={lang}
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
          <div className="space-y-2.5 pt-2 border-t border-outline">
            {zones.map((z) => (
              <div key={z.key} className="space-y-1.5">
                <div className="text-[11px] font-mono font-semibold text-sky-300">{z.label}</div>
                <div className="flex flex-wrap gap-1.5">
                  {noctalia.bar[z.key].map((w, idx) => (
                    <div
                      key={`${z.key}-${w}-${idx}`}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-canvas border border-outline text-xs font-mono text-slate-200"
                    >
                      <span>{w}</span>
                      <button
                        type="button"
                        onClick={() => moveWidget(z.key, idx, -1)}
                        className="text-on-muted/75 hover:text-sky-300"
                        aria-label="Move left"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveWidget(z.key, idx, 1)}
                        className="text-on-muted/75 hover:text-sky-300"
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
                        className="text-on-muted/75 hover:text-rose-400"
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
          <div className="pt-2 border-t border-outline space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-on-muted">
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
                        : 'border-outline bg-canvas text-on-muted'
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
                  className="px-2 py-1 text-[11px] font-mono rounded border border-outline bg-canvas text-slate-300 hover:border-sky-400/60 hover:text-sky-300 transition-colors"
                >
                  + {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Capsule Groups */}
          <div className="pt-2 border-t border-outline space-y-2">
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
                className="p-2.5 rounded-lg bg-canvas border border-outline grid grid-cols-12 gap-2 items-center"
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
                  className="col-span-2 px-2 py-1 text-xs font-mono bg-container border border-outline rounded text-sky-300"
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
                  className="col-span-5 px-2 py-1 text-xs font-mono bg-container border border-outline rounded text-slate-100"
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
                  className="col-span-3 px-2 py-1 text-xs font-mono bg-container border border-outline rounded text-slate-200"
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
                  className="col-span-1 px-1.5 py-1 text-xs font-mono bg-container border border-outline rounded text-slate-200"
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
                  className="col-span-1 flex justify-end text-on-muted/75 hover:text-rose-400"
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
              hint={tr(
                lang,
                'Парящая капсула дока Noctalia поверх окон',
                'Floating capsule dock over windows'
              )}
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
                <label className={labelClass}>layer</label>
                <select
                  value={noctalia.dock.layer}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: { ...p.dock, layer: e.target.value as NoctaliaDockLayer },
                    }))
                  }
                  className={selectClass}
                >
                  <option value="overlay">overlay ({tr(lang, 'поверх окон', 'above windows')})</option>
                  <option value="top">top</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>
                  {tr(lang, 'Режим скрытия', 'Hide mode')}
                </label>
                <select
                  value={
                    noctalia.dock.smartAutoHide
                      ? 'smart'
                      : noctalia.dock.autoHide
                      ? 'pointer'
                      : 'off'
                  }
                  onChange={(e) => {
                    const mode = e.target.value;
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: {
                        ...p.dock,
                        smartAutoHide: mode === 'smart',
                        autoHide: mode === 'pointer',
                      },
                    }));
                  }}
                  className={selectClass}
                >
                  <option value="smart">
                    {tr(lang, 'Smart (скрывать под окнами)', 'Smart (hide on windows)')}
                  </option>
                  <option value="pointer">
                    {tr(lang, 'Auto-hide (всегда по курсору)', 'Auto-hide (pointer)')}
                  </option>
                  <option value="off">
                    {tr(lang, 'Off (всегда виден)', 'Off (always visible)')}
                  </option>
                </select>
              </div>
              <div>
                <label className={labelClass}>auto_hide_reveal_delay_ms</label>
                <input
                  type="number"
                  min={0}
                  max={2000}
                  step={20}
                  value={noctalia.dock.autoHideRevealDelayMs}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: {
                        ...p.dock,
                        autoHideRevealDelayMs: Math.min(
                          2000,
                          Math.max(0, Number(e.target.value) || 0)
                        ),
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>margin_edge (px)</label>
                <input
                  type="number"
                  min={0}
                  max={48}
                  value={noctalia.dock.marginEdge}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: {
                        ...p.dock,
                        marginEdge: val,
                        concaveEdgeCorners: val > 0 ? false : p.dock.concaveEdgeCorners,
                      },
                    }));
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>border_width (px)</label>
                <input
                  type="number"
                  min={0}
                  max={6}
                  step={0.5}
                  value={noctalia.dock.borderWidth}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: { ...p.dock, borderWidth: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className={inputClass}
                />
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
                <div className="flex items-center justify-between gap-2">
                  <label className={labelClass}>radius</label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNoctalia((p) => ({
                        ...p,
                        dock: { ...p.dock, radius: 999, concaveEdgeCorners: false },
                      }))
                    }
                    className="text-[10px] font-mono text-primary hover:underline mb-1"
                  >
                    pill (999)
                  </button>
                </div>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={noctalia.dock.radius}
                  onChange={(e) =>
                    onUpdateNoctalia((p) => ({
                      ...p,
                      dock: { ...p.dock, radius: Math.min(999, Math.max(0, Number(e.target.value) || 0)) },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="col-span-2">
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
                  className="w-full accent-sky-400 mt-1"
                />
              </div>
            </div>
            <ToggleRow
              label="reserve_space"
              hint={tr(
                lang,
                'Выключено — док парит над окнами и не сжимает их',
                'Off — dock floats above windows without shrinking them'
              )}
              checked={noctalia.dock.reserveSpace}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({ ...p, dock: { ...p.dock, reserveSpace: v } }))
              }
            />
            <ToggleRow
              label="concave_edge_corners"
              hint={tr(
                lang,
                'Выключено для парящей капсулы (нужен margin_edge = 0)',
                'Off for floating capsule (requires margin_edge = 0)'
              )}
              checked={noctalia.dock.concaveEdgeCorners}
              onChange={(v) =>
                onUpdateNoctalia((p) => ({
                  ...p,
                  dock: {
                    ...p.dock,
                    concaveEdgeCorners: v,
                    marginEdge: v ? 0 : p.dock.marginEdge,
                  },
                }))
              }
            />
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
              <div className="text-[11px] font-mono text-on-muted">hidden_tabs</div>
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
                          : 'border-outline bg-canvas text-slate-300'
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
                  className="p-2 rounded-lg bg-canvas border border-outline space-y-1.5 text-xs"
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
                      className="text-on-muted/75 hover:text-rose-400"
                      aria-label="Remove filter"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="font-mono text-[11px] text-on-muted truncate">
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
                className="col-span-4 px-2 py-1.5 text-xs font-mono bg-canvas border border-outline rounded text-slate-100"
              />
              <input
                type="text"
                value={newFilterMatch}
                onChange={(e) => setNewFilterMatch(e.target.value)}
                placeholder="regex"
                className="col-span-6 px-2 py-1.5 text-xs font-mono bg-canvas border border-outline rounded text-slate-100"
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
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] text-on-muted">
                {tr(
                  lang,
                  'Набор виджетов для предпросмотра (в реальном config.toml сохраняется только enabled, а раскладка задаётся в настройках Noctalia через widget_order).',
                  'Preview widget chips (config.toml keeps enabled only; real layout uses widget_order in Noctalia Settings).'
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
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
                          : 'border-outline bg-canvas text-on-muted hover:text-slate-200'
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

    const lucioleToml = serializeLucioleConfig(luciole);
    const downloadLucioleFile = (filename: string) => {
      const blob = new Blob([lucioleToml], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              {tr(lang, 'Luciole (~/.config/luciole/)', 'Luciole (~/.config/luciole/)')}
            </h2>
            <p className="text-xs text-on-muted mt-0.5">
              {tr(
                lang,
                'Нативный Wayland файловый менеджер (C++23 / OpenGL ES) со схемой schema_version = 1 и живой перезагрузкой.',
                'Native Wayland file manager (C++23 / OpenGL ES) using schema_version = 1 with live reload.'
              )}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => downloadLucioleFile('settings.toml')}
              className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25"
            >
              settings.toml
            </button>
            <button
              type="button"
              onClick={() => downloadLucioleFile('config.toml')}
              className="px-2.5 py-1.5 text-[11px] font-medium rounded-lg border border-outline bg-container text-slate-200 hover:border-sky-400/50"
            >
              config.toml
            </button>
          </div>
        </div>

        <div className="p-3 rounded-xl border border-sky-500/30 bg-sky-500/10 text-[11px] text-sky-100/90 space-y-1">
          <div className="font-semibold">
            {tr(
              lang,
              'Официальный приоритет файлов Luciole:',
              'Official Luciole config precedence:'
            )}
          </div>
          <ul className="list-disc pl-4 space-y-0.5 text-slate-200/90">
            <li>
              <code className="font-mono text-sky-200">~/.config/luciole/config.toml</code> —{' '}
              {tr(lang, 'базовый декларативный конфиг (создаётся вручную, необязателен).', 'optional declarative base config.')}
            </li>
            <li>
              <code className="font-mono text-sky-200">~/.config/luciole/settings.toml</code> —{' '}
              {tr(lang, 'настройки из GUI (Ctrl+,), имеют приоритет над config.toml.', 'writable GUI overrides, take precedence over config.toml.')}
            </li>
            <li>
              <code className="font-mono text-sky-200">~/.config/luciole/colors.toml</code> —{' '}
              {tr(lang, 'палитра от Noctalia при color_scheme = "auto".', 'dynamic palette written by Noctalia when color_scheme = "auto".')}
            </li>
          </ul>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <FolderOpen className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>[browser] — {tr(lang, 'вид и сортировка', 'view & sorting')}</span>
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
                    : 'border-outline bg-canvas text-slate-300 hover:border-outline-strong'
                }`}
              >
                <div className="text-xs font-mono font-semibold">{m.label}</div>
                <div className="text-[11px] text-on-muted mt-0.5">
                  {tr(lang, m.descRu, m.descEn)}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>sort_by</label>
              <select
                value={luciole.browser.sortBy}
                onChange={(e) =>
                  onUpdateLuciole((p) => ({
                    ...p,
                    browser: { ...p.browser, sortBy: e.target.value as LucioleSortBy },
                  }))
                }
                className={selectClass}
              >
                <option value="name">name</option>
                <option value="size">size</option>
                <option value="modified">modified</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            <ToggleRow
              label="show_hidden"
              hint={tr(lang, 'Показывать скрытые dotfiles по умолчанию', 'Show hidden dotfiles by default')}
              checked={luciole.browser.showHidden}
              onChange={(v) =>
                onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, showHidden: v } }))
              }
            />
            <ToggleRow
              label="directories_first"
              hint={tr(lang, 'Показывать папки перед файлами', 'List folders before files')}
              checked={luciole.browser.directoriesFirst}
              onChange={(v) =>
                onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, directoriesFirst: v } }))
              }
            />
            <ToggleRow
              label="hidden_last"
              hint={tr(lang, 'Размещать скрытые элементы в конце списка', 'Place hidden items after visible ones')}
              checked={luciole.browser.hiddenLast}
              onChange={(v) =>
                onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, hiddenLast: v } }))
              }
            />
          </div>
        </div>

        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Palette className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>[browser] — {tr(lang, 'оформление и окно', 'appearance & window')}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>color_scheme</label>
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
                <option value="auto">auto (colors.toml от Noctalia)</option>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            <ToggleRow
              label="use_ssd"
              hint={tr(lang, 'Рамки и заголовок от композитора (SSD)', 'Use compositor server-side decorations')}
              checked={luciole.browser.useSsd}
              onChange={(v) =>
                onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, useSsd: v } }))
              }
            />
            <ToggleRow
              label="show_folder_in_title"
              hint={tr(lang, 'Имя текущей папки в заголовке окна', 'Show active folder name in title bar')}
              checked={luciole.browser.showFolderInTitle}
              onChange={(v) =>
                onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, showFolderInTitle: v } }))
              }
            />
            <ToggleRow
              label="reduce_animations"
              hint={tr(lang, 'Отключить плавные переходы и прокрутку', 'Disable fade/smooth scroll transitions')}
              checked={luciole.browser.reduceAnimations}
              onChange={(v) =>
                onUpdateLuciole((p) => ({ ...p, browser: { ...p.browser, reduceAnimations: v } }))
              }
            />
          </div>
        </div>

        {/* colors.toml Generator Card */}
        {(() => {
          const activeColors = lucioleColorAutoSync && palette
            ? {
                primary: palette.accent,
                onPrimary: palette.accentFg,
                secondary: palette.accent,
                onSecondary: palette.accentFg,
                error: palette.urgent,
                onError: palette.urgentFg,
                surface: palette.surface,
                surfaceAlt: palette.surfaceAlt,
                onSurface: palette.fg,
                mutedFg: palette.mutedFg,
                border: palette.border,
                isDark: palette.isDark,
              }
            : {
                primary: lucioleCustomColors.primary,
                onPrimary: '#0B0F17',
                secondary: lucioleCustomColors.secondary,
                onSecondary: '#0B0F17',
                error: lucioleCustomColors.error,
                onError: '#0B0F17',
                surface: lucioleCustomColors.surface,
                surfaceAlt: lucioleCustomColors.surface,
                onSurface: lucioleCustomColors.onSurface,
                mutedFg: '#94A3B8',
                border: '#334155',
                isDark: true,
              };
          const colorsToml = generateLucioleColorsToml(activeColors, lucioleColorAutoSync);
          const noctaliaSnippet = `[theme.templates]\nenable_builtin_templates = true\nbuiltin_ids = ["luciole"]`;

          const copyColors = async () => {
            try {
              await navigator.clipboard.writeText(colorsToml);
              setLucioleColorsCopied(true);
              setTimeout(() => setLucioleColorsCopied(false), 1600);
            } catch {
              // Ignore clipboard failures
            }
          };

          const downloadColors = () => {
            const blob = new Blob([colorsToml], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'colors.toml';
            a.click();
            URL.revokeObjectURL(url);
          };

          return (
            <div className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                  <span>~/.config/luciole/colors.toml</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={copyColors}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-md border border-outline bg-canvas text-slate-200 hover:border-sky-400/50"
                  >
                    {lucioleColorsCopied ? (
                      <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3 h-3" aria-hidden="true" />
                    )}
                    {lucioleColorsCopied ? tr(lang, 'Скопировано', 'Copied') : tr(lang, 'Копировать', 'Copy')}
                  </button>
                  <button
                    type="button"
                    onClick={downloadColors}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-md border border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25"
                  >
                    <Download className="w-3 h-3" aria-hidden="true" />
                    colors.toml
                  </button>
                </div>
              </div>

              <ToggleRow
                label={tr(lang, 'Автосинхронизация с системой (Noctalia)', 'Auto-sync with system (Noctalia)')}
                hint={tr(
                  lang,
                  'Берёт активную палитру Umbriel/Noctalia и включает color_scheme = "auto".',
                  'Uses active Umbriel/Noctalia palette and enables color_scheme = "auto".'
                )}
                checked={lucioleColorAutoSync}
                onChange={(v) => {
                  setLucioleColorAutoSync(v);
                  if (v) {
                    onUpdateLuciole((p) => ({ ...p, appearance: { ...p.appearance, theme: 'auto' } }));
                  }
                }}
              />

              {lucioleColorAutoSync ? (
                <div className="p-2.5 rounded-lg border border-sky-500/30 bg-sky-500/10 space-y-1.5 text-[11px]">
                  <div className="text-sky-100/90">
                    {tr(
                      lang,
                      'Для живой перезаписи ~/.config/luciole/colors.toml в конфиге Noctalia добавьте:',
                      'Add this to Noctalia config for live updates to ~/.config/luciole/colors.toml:'
                    )}
                  </div>
                  <pre className="font-mono text-sky-200 overflow-x-auto">{noctaliaSnippet}</pre>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                  {([
                    { key: 'primary', label: 'primary' },
                    { key: 'secondary', label: 'secondary' },
                    { key: 'surface', label: 'surface' },
                    { key: 'onSurface', label: 'on_surface' },
                    { key: 'error', label: 'error' },
                  ] as const).map((field) => (
                    <label key={field.key} className="space-y-1 text-[11px] font-mono text-slate-300">
                      <span className="block">{field.label}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={lucioleCustomColors[field.key]}
                          onChange={(e) =>
                            setLucioleCustomColors((prev) => ({ ...prev, [field.key]: e.target.value }))
                          }
                          className="w-7 h-7 rounded border border-outline bg-canvas cursor-pointer shrink-0"
                        />
                        <span className="text-[10px] text-on-muted truncate">{lucioleCustomColors[field.key]}</span>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1.5 pt-1">
                {[activeColors.primary, activeColors.secondary, activeColors.surface, activeColors.onSurface, activeColors.error].map((hex, i) => (
                  <span
                    key={`${hex}-${i}`}
                    title={hex}
                    style={{ backgroundColor: hex }}
                    className="w-6 h-6 rounded-md border border-white/15 inline-block"
                  />
                ))}
              </div>

              <pre className="p-3 rounded-lg border border-outline bg-canvas font-mono text-[10.5px] text-slate-200 overflow-x-auto max-h-52 leading-relaxed">
                {colorsToml}
              </pre>
            </div>
          );
        })()}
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
        <p className="text-xs text-on-muted mt-0.5">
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

        <div className="pt-2 border-t border-outline">
          <div className="text-[11px] font-mono text-on-muted mb-2">[appearance.palette]</div>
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
              placeholder="%I:%M %p"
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
        <pre className="p-3 rounded-lg bg-canvas border border-outline font-mono text-[11px] text-slate-300 overflow-x-auto">
          {greetdToml}
        </pre>
      </div>
    </div>
  );
};

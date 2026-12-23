import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Check,
  Monitor,
  Keyboard,
  Search,
  Layers,
  Sliders,
  Play,
  Power,
  Copy,
  Download,
} from 'lucide-react';
import { BuilderSection } from './SidebarNav';
import { AppConfigSection } from './AppConfigSection';
import { NoctaliaConfigSections } from './NoctaliaConfigSections';
import { SelectWithCustom } from './SelectWithCustom';
import { AnimationDemoCard, AnimationEventKey } from './AnimationDemoCard';
import { PolkitConfigSection } from './PolkitConfigSection';
import { TerminalConfigSection } from './TerminalConfigSection';
import {
  UmbrielAnimationItem,
  UmbrielAnimationStyle,
  UmbrielConfigModel,
  UmbrielHdrMode,
  UmbrielInputDeviceConfig,
  UmbrielLayoutMode,
  UmbrielOutputConfig,
  UmbrielTransform,
  UmbrielVrrMode,
  UmbrielWindowRule,
} from '../umbriel/types';
import { ensureHexAlpha, stripHexAlpha } from '../umbriel/parser';
import { UMBRIEL_COLOR_THEME_PRESETS } from '../umbriel/presets';
import { WaybarConfigModel } from '../waybar/types';
import { AVAILABLE_WAYBAR_MODULES, WAYBAR_THEME_PRESETS } from '../waybar/presets';
import {
  LucioleConfigModel,
  NoctaliaConfigModel,
  NoctaliaGreeterConfigModel,
} from '../noctalia/types';
import { NOCTALIA_IPC_KEYBINDS } from '../noctalia/presets';
import { EcosystemSettings, SystemPalette } from '../ecosystem/ecosystemEngine';
import { PackageAnalysisResult } from '../packages/packageAnalyzer';
import { AppLang, PRESET_LOCALE_EN, tr, WAYBAR_MODULE_DESC_EN } from '../i18n/translations';
import { detectSuggestedAutostart, detectSuggestedBinding, detectSuggestedWindowRule } from '../utils/autoDetect';

interface VisualConfiguratorProps {
  section: BuilderSection;
  umbriel: UmbrielConfigModel;
  waybar: WaybarConfigModel;
  noctalia: NoctaliaConfigModel;
  luciole: LucioleConfigModel;
  greeter: NoctaliaGreeterConfigModel;
  ecosystem: EcosystemSettings;
  palette: SystemPalette;
  packageAnalysis?: PackageAnalysisResult;
  onUpdateUmbriel: (updater: (prev: UmbrielConfigModel) => UmbrielConfigModel) => void;
  onUpdateWaybar: (updater: (prev: WaybarConfigModel) => WaybarConfigModel) => void;
  onUpdateNoctalia: (updater: (prev: NoctaliaConfigModel) => NoctaliaConfigModel) => void;
  onUpdateLuciole: (updater: (prev: LucioleConfigModel) => LucioleConfigModel) => void;
  onUpdateGreeter: (
    updater: (prev: NoctaliaGreeterConfigModel) => NoctaliaGreeterConfigModel
  ) => void;
  onUpdateEcosystem: (updater: (prev: EcosystemSettings) => EcosystemSettings) => void;
  onApplySyncedTheme: (themeId: string) => void;
  onTriggerAnimations?: () => void;
  lang?: AppLang;
}

const inputClass =
  'w-full px-3 py-2 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const selectClass =
  'w-full px-2.5 py-2 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-300 mb-1.5';
const cardClass = 'p-4 rounded-xl border border-outline bg-container space-y-3';

const LAYOUT_OPTIONS: Array<{ id: UmbrielLayoutMode; ru: string; en: string; descRu: string; descEn: string }> = [
  { id: 'scrolling', ru: 'Scrolling', en: 'Scrolling', descRu: 'Лента колонок', descEn: 'Horizontal columns' },
  { id: 'dwindle', ru: 'Dwindle', en: 'Dwindle', descRu: 'Бинарный сплит', descEn: 'Binary split' },
  { id: 'master', ru: 'Master', en: 'Master', descRu: 'Главное + стек', descEn: 'Master + stack' },
  { id: 'stacking', ru: 'Stacking', en: 'Stacking', descRu: 'Стопка окон', descEn: 'Stacked tabs' },
];

const TRANSFORMS: UmbrielTransform[] = [
  'normal',
  '90',
  '180',
  '270',
  'flipped',
  'flipped-90',
  'flipped-180',
  'flipped-270',
];

const VRR_MODES: UmbrielVrrMode[] = ['off', 'on', 'fullscreen'];
const HDR_MODES: UmbrielHdrMode[] = ['off', 'auto', 'on'];
const ANIM_STYLES: UmbrielAnimationStyle[] = ['popin', 'zoom', 'slide', 'fade', 'none'];
const ANIM_CURVES = [
  { value: 'ease', label: 'ease' },
  { value: 'easeout', label: 'easeout' },
  { value: 'linear', label: 'linear' },
  { value: 'snappy', label: 'snappy' },
  { value: 'bounce', label: 'bounce' },
  { value: 'elastic', label: 'elastic' },
  { value: 'ease-out-cubic', label: 'ease-out-cubic' },
  { value: 'ease-in-cubic', label: 'ease-in-cubic' },
  { value: 'ease-out-quart', label: 'ease-out-quart' },
  { value: '0.05,0.9,0.1,1.0', label: 'bezier (0.05,0.9,0.1,1.0)' },
  { value: 'spring:0.8,800', label: 'spring (0.8, 800)' },
  { value: 'spring:1.0,900', label: 'spring (1.0, 900)' },
];

const QUICK_KEYBIND_PRESETS: Array<{ chord: string; action: string; ru: string; en: string }> = [
  { chord: 'Mod', action: 'spawn noctalia msg panel-toggle launcher', ru: 'Лаунчер Noctalia', en: 'Noctalia launcher' },
  { chord: 'Mod+Q', action: 'window-close', ru: 'Закрыть окно', en: 'Close window' },
  { chord: 'Mod+T', action: 'window-toggle-floating', ru: 'Плавающее окно', en: 'Toggle floating' },
  { chord: 'Mod+R', action: 'window-cycle-primary-extent', ru: 'Ширина колонки', en: 'Cycle width' },
  { chord: 'Mod+W', action: 'column-toggle-tabbed', ru: 'Вкладки колонки', en: 'Toggle tabbed' },
  { chord: 'Mod+P', action: 'window-toggle-pinned', ru: 'Закрепить окно', en: 'Pin window' },
  { chord: 'Mod+Comma', action: 'window-consume-left', ru: 'Объединить влево', en: 'Consume left' },
  { chord: 'Mod+Period', action: 'window-consume-right', ru: 'Объединить вправо', en: 'Consume right' },
  { chord: 'Mod+O', action: 'overview-toggle', ru: 'Обзор воркспейсов', en: 'Toggle overview' },
  { chord: 'Mod+Tab', action: 'workspace-set-layout toggle scrolling master', ru: 'Сменить макет', en: 'Toggle layout' },
  { chord: 'Print', action: 'spawn noctalia msg screenshot-fullscreen', ru: 'Скриншот экрана', en: 'Screenshot output' },
  { chord: 'Mod+Print', action: 'spawn noctalia msg screenshot-region', ru: 'Скриншот области', en: 'Screenshot region' },
  { chord: 'XF86PowerOff', action: 'spawn noctalia msg panel-toggle session', ru: 'Меню питания', en: 'Power menu' },
  { chord: 'Mod+Escape', action: 'session-quit', ru: 'Выход из сессии', en: 'Quit session' },
];

function ColorField({
  label,
  value,
  onChange,
  keepAlpha,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  keepAlpha?: boolean;
}) {
  const baseHex = stripHexAlpha(value || '#38BDF8');
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-medium text-on-muted">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(baseHex) ? baseHex : '#38BDF8'}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            onChange(keepAlpha ? ensureHexAlpha(next, value.length === 9 ? value.slice(7, 9) : 'FF') : next);
          }}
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

export const VisualConfigurator: React.FC<VisualConfiguratorProps> = ({
  section,
  umbriel,
  waybar,
  noctalia,
  luciole,
  greeter,
  ecosystem,
  palette,
  packageAnalysis,
  onUpdateUmbriel,
  onUpdateWaybar,
  onUpdateNoctalia,
  onUpdateLuciole,
  onUpdateGreeter,
  onUpdateEcosystem,
  onApplySyncedTheme,
  onTriggerAnimations,
  lang = 'ru',
}) => {
  const [selectedOutputIdx, setSelectedOutputIdx] = useState(0);
  const [keybindQuery, setKeybindQuery] = useState('');
  const [newAutostart, setNewAutostart] = useState('');
  const [newInclude, setNewInclude] = useState('');
  const [animDemoEvent, setAnimDemoEvent] = useState<AnimationEventKey | 'all'>('all');
  const [animDemoTrigger, setAnimDemoTrigger] = useState(0);
  const [copiedPowerCmd, setCopiedPowerCmd] = useState(false);

  const activeOutput: UmbrielOutputConfig | undefined =
    umbriel.outputs[selectedOutputIdx] ?? umbriel.outputs[0];

  const filteredKeybinds = useMemo(() => {
    const q = keybindQuery.trim().toLowerCase();
    if (!q) return umbriel.keybinds;
    return umbriel.keybinds.filter(
      (b) => b.chord.toLowerCase().includes(q) || b.action.toLowerCase().includes(q)
    );
  }, [umbriel.keybinds, keybindQuery]);

  if (section === 'polkit') {
    return (
      <PolkitConfigSection
        umbriel={umbriel}
        noctalia={noctalia}
        onUpdateUmbriel={onUpdateUmbriel}
        onUpdateNoctalia={onUpdateNoctalia}
        lang={lang}
      />
    );
  }

  if (section === 'terminal') {
    return (
      <TerminalConfigSection
        umbriel={umbriel}
        ecosystem={ecosystem}
        palette={palette}
        onUpdateUmbriel={onUpdateUmbriel}
        onUpdateEcosystem={onUpdateEcosystem}
        lang={lang}
      />
    );
  }

  if (section === 'noctalia' || section === 'luciole' || section === 'greeter') {
    return (
      <NoctaliaConfigSections
        section={section}
        noctalia={noctalia}
        luciole={luciole}
        greeter={greeter}
        palette={palette}
        onUpdateNoctalia={onUpdateNoctalia}
        onUpdateLuciole={onUpdateLuciole}
        onUpdateGreeter={onUpdateGreeter}
        lang={lang}
      />
    );
  }

  if (section.startsWith('app-')) {
    return (
      <AppConfigSection
        section={section as Parameters<typeof AppConfigSection>[0]['section']}
        umbriel={umbriel}
        ecosystem={ecosystem}
        palette={palette}
        packageAnalysis={packageAnalysis}
        onUpdateUmbriel={onUpdateUmbriel}
        onUpdateEcosystem={onUpdateEcosystem}
        lang={lang}
      />
    );
  }

  // ==================== 1. GENERAL & LAYOUT ====================
  if (section === 'general') {
    const extentStr = umbriel.layout.extentPresets.join(', ');
    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Общие параметры и макет ([general] / [layout])', 'General & Layout ([general] / [layout])')}
          </h2>
          <p className="text-xs text-on-muted mt-0.5">
            {tr(
              lang,
              'Режим раскладки окон UmbrielWM, промежутки, XWayland и базовые команды запуска.',
              'UmbrielWM tiling layout mode, window gaps, XWayland flags, and core app commands.'
            )}
          </p>
        </div>

        {/* Layout Mode Selector */}
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Layers className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>{tr(lang, 'Режим раскладки [layout].mode', 'Layout Mode [layout].mode')}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LAYOUT_OPTIONS.map((opt) => {
              const selected = umbriel.layout.mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, mode: opt.id },
                    }))
                  }
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selected
                      ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                      : 'border-outline bg-canvas text-slate-300 hover:border-outline-strong'
                  }`}
                >
                  <div className="text-xs font-semibold font-mono">{tr(lang, opt.ru, opt.en)}</div>
                  <div className="text-[11px] text-on-muted mt-0.5">{tr(lang, opt.descRu, opt.descEn)}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className={labelClass}>
                {tr(lang, `Отступ между окнами (gap): ${umbriel.layout.gap}px`, `Window gap: ${umbriel.layout.gap}px`)}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={36}
                  value={umbriel.layout.gap}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, gap: Number(e.target.value) },
                    }))
                  }
                  className="flex-1 accent-sky-400"
                />
                <input
                  type="number"
                  min={0}
                  max={64}
                  value={umbriel.layout.gap}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, gap: Math.max(0, Number(e.target.value) || 0) },
                    }))
                  }
                  className="w-16 px-2 py-1.5 text-xs font-mono bg-canvas border border-outline rounded-md text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                {tr(lang, 'Пресеты ширины (extent_presets)', 'Column width presets (extent_presets)')}
              </label>
              <SelectWithCustom
                value={extentStr}
                options={[
                  { value: '0.5, 0.82, 1.0', label: tr(lang, 'Умные (0.5, 0.82, 1.0)', 'Smart (0.5, 0.82, 1.0)') },
                  { value: '0.333, 0.5, 0.667', label: '1/3, 1/2, 2/3' },
                  { value: '0.33, 0.5, 0.67, 1.0', label: '1/3, 1/2, 2/3, 1' },
                  { value: '0.5, 0.667, 1.0', label: '1/2, 2/3, 1' },
                  { value: '0.25, 0.5, 0.75, 1.0', label: '1/4, 1/2, 3/4, 1' },
                ]}
                onChange={(next) => {
                  const nums = next
                    .split(',')
                    .map((s) => Number(s.trim()))
                    .filter((n) => Number.isFinite(n) && n > 0.05 && n <= 1.0);
                  if (nums.length > 0) {
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, extentPresets: nums },
                    }));
                  }
                }}
                selectClassName={selectClass}
                inputClassName={inputClass}
                placeholder="0.33, 0.5, 0.67, 1.0"
                lang={lang}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              <div className="text-xs font-medium text-slate-200">client_maximize</div>
              <div className="text-[11px] text-on-muted">
                {tr(lang, 'Поведение максимизации по запросу окна: по колонке или до краёв', 'Client maximize behavior: column or screen edges')}
              </div>
            </div>
            <select
              value={umbriel.layout.clientMaximize}
              onChange={(e) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  layout: { ...prev.layout, clientMaximize: e.target.value as 'column' | 'edges' },
                }))
              }
              className={`${selectClass} w-36 shrink-0`}
            >
              <option value="column">column</option>
              <option value="edges">edges</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline">
            <div>
              <div className="text-xs font-medium text-slate-200">
                {tr(lang, 'Стек окон (лента scrolling)', 'Window stacking direction')}
              </div>
              <div className="text-[11px] text-on-muted">
                {tr(
                  lang,
                  'В UmbrielWM лента окон всегда перпендикулярна workspace_axis',
                  'In UmbrielWM the scrolling window strip is perpendicular to workspace_axis'
                )}
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-outline bg-canvas p-0.5 text-xs">
              <button
                type="button"
                onClick={() =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    outputs: prev.outputs.map((o) => ({ ...o, workspaceAxis: 'vertical' })),
                  }))
                }
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  (umbriel.outputs[0]?.workspaceAxis ?? 'vertical') === 'vertical'
                    ? 'bg-sky-500/20 text-sky-200 font-medium'
                    : 'text-on-muted hover:text-slate-200'
                }`}
              >
                {tr(lang, 'По горизонтали', 'Horizontal')}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    outputs: prev.outputs.map((o) => ({ ...o, workspaceAxis: 'horizontal' })),
                  }))
                }
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  umbriel.outputs[0]?.workspaceAxis === 'horizontal'
                    ? 'bg-sky-500/20 text-sky-200 font-medium'
                    : 'text-on-muted hover:text-slate-200'
                }`}
              >
                {tr(lang, 'По вертикали', 'Vertical')}
              </button>
            </div>
          </div>

          {/* Smart Scrolling Strip ([layout.scrolling]) */}
          <div className="pt-3 border-t border-outline space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-100">
                  {tr(lang, 'Умная лента окон ([layout.scrolling])', 'Smart scrolling strip ([layout.scrolling])')}
                </div>
                <div className="text-[11px] text-on-muted mt-0.5 max-w-xl">
                  {tr(
                    lang,
                    'Выбранное окно держится по центру и занимает основную часть экрана, а соседние окна аккуратно выглядывают по краям. Переключение Alt+←/→ плавно центрирует следующее окно; Mod+R переключает 0.5 (пополам) / 0.82 / 1.0.',
                    'Keeps the focused window centered across most of the screen with neighbouring windows peeking on both edges. Alt+Left/Right centers the next window; Mod+R cycles 0.5 / 0.82 / 1.0.'
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateUmbriel((prev) => {
                    const desiredBinds: Array<[string, string]> = [
                      ['Alt+Left', 'window-focus-left'],
                      ['Alt+Right', 'window-focus-right'],
                      ['Alt+Up', 'window-focus-up'],
                      ['Alt+Down', 'window-focus-down'],
                    ];
                    const nextBinds = [...prev.keybinds];
                    for (const [chord, action] of desiredBinds) {
                      const idx = nextBinds.findIndex((b) => b.chord.toLowerCase() === chord.toLowerCase());
                      if (idx >= 0) nextBinds[idx] = { ...nextBinds[idx], chord, action };
                      else nextBinds.push({ id: `kb-${chord.toLowerCase().replace(/\+/g, '-')}-${Date.now()}`, chord, action });
                    }
                    return {
                      ...prev,
                      layout: {
                        ...prev.layout,
                        mode: 'scrolling',
                        extentPresets: [0.5, 0.82, 1.0],
                        scrolling: {
                          defaultExtentFraction: 0.82,
                          centerFocused: 'always',
                          centerUnderfullStrip: true,
                        },
                      },
                      outputs: prev.outputs.map((o) => ({ ...o, workspaceAxis: 'vertical' })),
                      keybinds: nextBinds,
                    };
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {tr(lang, 'Включить умные окна', 'Apply smart strip')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>
                  default_extent_fraction ({((umbriel.layout.scrolling?.defaultExtentFraction ?? 0.82) * 100).toFixed(0)}%)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0.35}
                    max={1.0}
                    step={0.01}
                    value={Math.min(1, umbriel.layout.scrolling?.defaultExtentFraction ?? 0.82)}
                    onChange={(e) =>
                      onUpdateUmbriel((prev) => ({
                        ...prev,
                        layout: {
                          ...prev.layout,
                          scrolling: {
                            defaultExtentFraction: Number(e.target.value),
                            centerFocused: prev.layout.scrolling?.centerFocused ?? 'always',
                            centerUnderfullStrip: prev.layout.scrolling?.centerUnderfullStrip ?? true,
                          },
                        },
                      }))
                    }
                    className="flex-1 accent-sky-400"
                  />
                  <input
                    type="number"
                    min={0.1}
                    max={4.0}
                    step={0.02}
                    value={umbriel.layout.scrolling?.defaultExtentFraction ?? 0.82}
                    onChange={(e) => {
                      const val = Math.min(4, Math.max(0.1, Number(e.target.value) || 0.82));
                      onUpdateUmbriel((prev) => ({
                        ...prev,
                        layout: {
                          ...prev.layout,
                          scrolling: {
                            defaultExtentFraction: val,
                            centerFocused: prev.layout.scrolling?.centerFocused ?? 'always',
                            centerUnderfullStrip: prev.layout.scrolling?.centerUnderfullStrip ?? true,
                          },
                        },
                      }));
                    }}
                    className="w-16 px-2 py-1.5 text-xs font-mono bg-canvas border border-outline rounded-md text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>center_focused</label>
                <select
                  value={umbriel.layout.scrolling?.centerFocused ?? 'always'}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        scrolling: {
                          defaultExtentFraction: prev.layout.scrolling?.defaultExtentFraction ?? 0.82,
                          centerFocused: e.target.value as 'never' | 'always' | 'on_overflow',
                          centerUnderfullStrip: prev.layout.scrolling?.centerUnderfullStrip ?? true,
                        },
                      },
                    }))
                  }
                  className={selectClass}
                >
                  <option value="always">{tr(lang, 'always (всегда по центру)', 'always')}</option>
                  <option value="on_overflow">{tr(lang, 'on_overflow (при переполнении)', 'on_overflow')}</option>
                  <option value="never">{tr(lang, 'never (не центрировать)', 'never')}</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-5">
                <input
                  type="checkbox"
                  checked={umbriel.layout.scrolling?.centerUnderfullStrip ?? true}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        scrolling: {
                          defaultExtentFraction: prev.layout.scrolling?.defaultExtentFraction ?? 0.82,
                          centerFocused: prev.layout.scrolling?.centerFocused ?? 'always',
                          centerUnderfullStrip: e.target.checked,
                        },
                      },
                    }))
                  }
                  className="accent-sky-400"
                />
                <span>{tr(lang, 'Центрировать неполную ленту', 'center_underfull_strip')}</span>
              </label>
            </div>
            <div className="text-[10.5px] text-amber-200/80 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
              {tr(
                lang,
                'Примечание: в актуальных версиях UmbrielWM параметр expand_single_column удалён, поэтому вместо автоматического сжатия одиночного окна используется связка default_extent_fraction = 0.82 + center_focused = "always" (соседи видны по бокам, а Mod+R быстро переключает 50% / 82% / 100%).',
                'Note: expand_single_column was removed from current UmbrielWM, so default_extent_fraction = 0.82 + center_focused = "always" is the official way to keep the active window dominant with peeking neighbours (Mod+R cycles 50% / 82% / 100%).'
              )}
            </div>
          </div>
        </div>

        {/* Core General Flags & Helpers */}
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Sliders className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>{tr(lang, 'Параметры [general] и утилиты', '[general] Flags & Default Apps')}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{tr(lang, 'Модификатор (для шорткатов)', 'Primary Modifier')}</label>
              <select
                value={umbriel.general.mod}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    general: { ...prev.general, mod: e.target.value as 'Mod' | 'Super' | 'Alt' },
                  }))
                }
                className={selectClass}
              >
                <option value="Mod">Mod (авто Super/Alt)</option>
                <option value="Super">Super</option>
                <option value="Alt">Alt</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>{tr(lang, 'Терминал (meta / Mod+Return)', 'Terminal (meta / Mod+Return)')}</label>
              <SelectWithCustom
                value={umbriel.general.term}
                options={['foot', 'alacritty', 'kitty', 'wezterm', 'ghostty']}
                onChange={(nextTerm) => {
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    general: { ...prev.general, term: nextTerm },
                    keybinds: prev.keybinds.map((b) =>
                      b.chord === 'Mod+Return' ? { ...b, action: `spawn ${nextTerm}` } : b
                    ),
                  }));
                }}
                selectClassName={selectClass}
                inputClassName={inputClass}
                placeholder="foot / alacritty / kitty"
                lang={lang}
              />
            </div>
            <div>
              <label className={labelClass}>{tr(lang, 'Лаунчер (meta / Mod)', 'Launcher (meta / Mod)')}</label>
              <SelectWithCustom
                value={umbriel.general.menu}
                options={[
                  { value: 'noctalia msg panel-toggle launcher', label: 'Noctalia Launcher (встроенный)' },
                  { value: 'fuzzel', label: 'fuzzel' },
                  { value: 'wofi --show drun', label: 'wofi --show drun' },
                  { value: 'rofi -show drun', label: 'rofi -show drun' },
                  { value: 'wmenu-run', label: 'wmenu-run' },
                ]}
                onChange={(nextMenu) => {
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    general: { ...prev.general, menu: nextMenu },
                    keybinds: prev.keybinds.map((b) =>
                      (b.chord === 'Mod' || b.chord === 'Mod+D' || b.chord === 'Mod+Space') &&
                      b.action.startsWith('spawn ')
                        ? { ...b, action: `spawn ${nextMenu}` }
                        : b
                    ),
                  }));
                }}
                selectClassName={selectClass}
                inputClassName={inputClass}
                placeholder="noctalia msg panel-toggle launcher"
                lang={lang}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className={labelClass}>{tr(lang, 'Шрифт', 'Font')}</label>
                <SelectWithCustom
                  value={umbriel.general.font}
                  options={[
                    'JetBrainsMono Nerd Font',
                    'Inter',
                    'SF Pro Display',
                    'Fira Code Nerd Font',
                    'MesloLGS Nerd Font',
                    'Noto Sans',
                  ]}
                  onChange={(next) =>
                    onUpdateUmbriel((prev) => ({ ...prev, general: { ...prev.general, font: next } }))
                  }
                  selectClassName={selectClass}
                  inputClassName={inputClass}
                  lang={lang}
                />
              </div>
              <div>
                <label className={labelClass}>{tr(lang, 'Кегль', 'Size')}</label>
                <input
                  type="number"
                  min={8}
                  max={24}
                  value={umbriel.general.fontSize}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      general: { ...prev.general, fontSize: Math.max(8, Number(e.target.value) || 11) },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-2 border-t border-outline">
            <ToggleRow
              label="xwayland"
              hint={tr(lang, 'Совместимость с X11-приложениями', 'Run legacy X11 apps')}
              checked={umbriel.general.xwayland}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({ ...prev, general: { ...prev.general, xwayland: checked } }))
              }
            />
            <ToggleRow
              label="xwayland_native_resolution"
              hint={tr(lang, 'Чёткий рендер XWayland при HiDPI', 'Crisp XWayland scaling')}
              checked={umbriel.general.xwaylandNativeResolution}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  general: { ...prev.general, xwaylandNativeResolution: checked },
                }))
              }
            />
            <ToggleRow
              label="focus_on_activate"
              hint={tr(lang, 'Переключать фокус по запросу окна', 'Focus on activation token')}
              checked={umbriel.general.focusOnActivate}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  general: { ...prev.general, focusOnActivate: checked },
                }))
              }
            />
            <ToggleRow
              label="attach_modal_dialogs"
              hint={tr(lang, 'Крепить диалоги к родительскому окну', 'Attach modals to parent')}
              checked={umbriel.general.attachModalDialogs}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  general: { ...prev.general, attachModalDialogs: checked },
                }))
              }
            />
          </div>
        </div>

        {/* [include] section */}
        <div className={cardClass}>
          <div className="text-xs font-semibold text-slate-200">
            {tr(lang, 'Подключаемые файлы ([include])', 'Included Files ([include])')}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newInclude}
              onChange={(e) => setNewInclude(e.target.value)}
              placeholder="local.toml"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => {
                const v = newInclude.trim();
                if (!v) return;
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  includes: {
                    ...prev.includes,
                    optionalFiles: [...prev.includes.optionalFiles, v],
                  },
                }));
                setNewInclude('');
              }}
              className="px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg shrink-0 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              {tr(lang, 'Добавить', 'Add')}
            </button>
          </div>
          {umbriel.includes.optionalFiles.length === 0 ? (
            <p className="text-[11px] text-on-muted/75">
              {tr(lang, 'Дополнительные файлы пока не добавлены.', 'No optional includes configured yet.')}
            </p>
          ) : (
            <div className="space-y-1.5">
              {umbriel.includes.optionalFiles.map((file, idx) => (
                <div
                  key={`${file}-${idx}`}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-canvas border border-outline font-mono text-xs text-slate-200"
                >
                  <span>{file}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateUmbriel((prev) => ({
                        ...prev,
                        includes: {
                          ...prev.includes,
                          optionalFiles: prev.includes.optionalFiles.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="text-on-muted/75 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== 2A. THEMES ====================
  if (section === 'themes') {
    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Темы и курсор', 'Themes & Cursor')}
          </h2>
          <p className="text-xs text-on-muted mt-0.5">
            {tr(
              lang,
              'Синхронизированные палитры для Umbriel, Noctalia, Luciole, Greeter и выбор стиля курсора Bibata.',
              'Synced color themes for Umbriel, Noctalia, Luciole, Greeter, and Bibata cursor style.'
            )}
          </p>
        </div>

        {/* Synced Color Presets */}
        <div className={cardClass}>
          <div className="text-xs font-semibold text-slate-200">
            {tr(lang, 'Синхронизированные палитры (Umbriel + Noctalia + Greeter)', 'Synced Color Themes (Umbriel + Noctalia + Greeter)')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {UMBRIEL_COLOR_THEME_PRESETS.map((preset) => {
              const copy = lang === 'en' && PRESET_LOCALE_EN[preset.id]
                ? PRESET_LOCALE_EN[preset.id]
                : { name: preset.name, description: preset.description };
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplySyncedTheme(preset.id)}
                  className="p-3 rounded-lg border border-outline hover:border-sky-400/60 bg-canvas text-left transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{copy.name}</span>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      {[preset.wallpaper, preset.barColors.background, preset.colors.border.focused, preset.barColors.urgentBg].map((c, i) => (
                        <span
                          key={i}
                          className="w-3 h-3 rounded-[3px] border border-outline-strong"
                          style={{ backgroundColor: stripHexAlpha(c) }}
                        />
                      ))}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-muted line-clamp-1">{copy.description}</p>
                </button>
              );
            })}
          </div>

          {/* Bibata Cursor Style (MacOS Forest & Sage) */}
          <div className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <div className="text-xs font-medium text-slate-200">
                {tr(lang, 'Курсор Bibata (MacOS Forest и шалфейные конфиги)', 'Bibata Cursor (MacOS Forest & Sage configs)')}
              </div>
              <div className="text-[11px] text-on-muted">
                {tr(
                  lang,
                  'Записывается в GTK settings.ini, gsettings, ~/.icons/default/index.theme и XCURSOR_THEME.',
                  'Applied to GTK settings.ini, gsettings, ~/.icons/default/index.theme, and XCURSOR_THEME.'
                )}
              </div>
            </div>
            <div
              role="group"
              aria-label={tr(lang, 'Стиль курсора Bibata', 'Bibata cursor style')}
              className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-outline bg-canvas"
            >
              {(
                [
                  { id: 'Bibata-Modern-Ice', label: 'Bibata Modern Ice', fill: '#f1f5f9', stroke: '#18181b' },
                  { id: 'Bibata-Modern-Classic', label: 'Bibata Modern Classic', fill: '#18181b', stroke: '#f1f5f9' },
                ] as const
              ).map((opt) => {
                const active = ecosystem.cursorTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateEcosystem((prev) => ({
                        ...prev,
                        cursorTheme: opt.id,
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-primary/18 text-primary'
                        : 'text-on-muted hover:text-on-surface'
                    }`}
                  >
                    <svg width="12" height="14" viewBox="0 0 16 20" aria-hidden="true" className="shrink-0">
                      <path
                        d="M2.5 1.8 L2.5 15.6 L6.2 12.2 L8.7 17.6 L11.1 16.5 L8.6 11.2 L13.4 10.9 Z"
                        fill={opt.fill}
                        stroke={opt.stroke}
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2. APPEARANCE & FX ====================
  if (section === 'appearance') {

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Оформление, рамки, тени и blur', 'Appearance, Borders, Shadows & Blur')}
          </h2>
          <p className="text-xs text-on-muted mt-0.5">
            {tr(
              lang,
              'Толщина рамок, скругления, цвета, [appearance.shadow] и [appearance.blur].',
              'Border widths, corner radius, colors, [appearance.shadow], and [appearance.blur].'
            )}
          </p>
        </div>

        {/* Geometry & Borders */}
        <div className={cardClass}>
          <div className="text-xs font-semibold text-slate-200">
            {tr(lang, 'Рамки и углы ([appearance])', 'Borders & Corners ([appearance])')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                {tr(lang, `Скругление (corner_radius): ${umbriel.appearance.cornerRadius}px`, `Corner radius: ${umbriel.appearance.cornerRadius}px`)}
              </label>
              <input
                type="range"
                min={0}
                max={28}
                value={umbriel.appearance.cornerRadius}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    appearance: { ...prev.appearance, cornerRadius: Number(e.target.value) },
                  }))
                }
                className="w-full accent-sky-400"
              />
            </div>
            <div>
              <label className={labelClass}>
                {tr(lang, `Внутренняя рамка (border_width): ${umbriel.appearance.borderWidth}px`, `Inner border_width: ${umbriel.appearance.borderWidth}px`)}
              </label>
              <input
                type="range"
                min={0}
                max={6}
                value={umbriel.appearance.borderWidth}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    appearance: { ...prev.appearance, borderWidth: Number(e.target.value) },
                  }))
                }
                className="w-full accent-sky-400"
              />
            </div>
            <div>
              <label className={labelClass}>
                {tr(lang, `Внешняя рамка (outer_border_width): ${umbriel.appearance.outerBorderWidth}px`, `Outer border_width: ${umbriel.appearance.outerBorderWidth}px`)}
              </label>
              <input
                type="range"
                min={0}
                max={4}
                value={umbriel.appearance.outerBorderWidth}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    appearance: { ...prev.appearance, outerBorderWidth: Number(e.target.value) },
                  }))
                }
                className="w-full accent-sky-400"
              />
            </div>
          </div>
          <ToggleRow
            label="prefer_no_csd"
            hint={tr(lang, 'Запрашивать отключение клиентских заголовков', 'Prefer server-side borders')}
            checked={umbriel.appearance.preferNoCsd}
            onChange={(checked) =>
              onUpdateUmbriel((prev) => ({
                ...prev,
                appearance: { ...prev.appearance, preferNoCsd: checked },
              }))
            }
          />
        </div>

        {/* Colors */}
        <div className={cardClass}>
          <div className="text-xs font-semibold text-slate-200">
            {tr(lang, 'Цвета ([colors.border], [colors.overview])', 'Colors ([colors.border], [colors.overview])')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ColorField
              label="border.focused"
              value={umbriel.colors.border.focused}
              keepAlpha
              onChange={(hex) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  colors: { ...prev.colors, border: { ...prev.colors.border, focused: hex } },
                }))
              }
            />
            <ColorField
              label="border.unfocused"
              value={umbriel.colors.border.unfocused}
              keepAlpha
              onChange={(hex) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  colors: { ...prev.colors, border: { ...prev.colors.border, unfocused: hex } },
                }))
              }
            />
            <ColorField
              label="border.outer"
              value={umbriel.colors.border.outer}
              keepAlpha
              onChange={(hex) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  colors: { ...prev.colors, border: { ...prev.colors.border, outer: hex } },
                }))
              }
            />
            <ColorField
              label="overview.background_tint"
              value={umbriel.colors.overview.background}
              keepAlpha
              onChange={(hex) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  colors: { ...prev.colors, overview: { ...prev.colors.overview, background: hex } },
                }))
              }
            />
            <ColorField
              label="overview.badge"
              value={umbriel.colors.overview.accent}
              keepAlpha
              onChange={(hex) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  colors: { ...prev.colors, overview: { ...prev.colors.overview, accent: hex } },
                }))
              }
            />
            <ColorField
              label={tr(lang, 'Обои (fallback)', 'Wallpaper color')}
              value={umbriel.colors.wallpaper}
              onChange={(hex) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  colors: { ...prev.colors, wallpaper: hex },
                }))
              }
            />
          </div>
        </div>

        {/* Shadow & Blur */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={cardClass}>
            <ToggleRow
              label="[appearance.shadow]"
              hint={tr(lang, 'Тень под активными и плавающими окнами', 'Drop shadow under windows')}
              checked={umbriel.appearance.shadow.enabled}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  appearance: {
                    ...prev.appearance,
                    shadow: { ...prev.appearance.shadow, enabled: checked },
                  },
                }))
              }
            />
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <label className="text-[11px] text-on-muted">softness</label>
                <input
                  type="number"
                  min={0}
                  max={64}
                  value={umbriel.appearance.shadow.softness}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        shadow: { ...prev.appearance.shadow, softness: Math.max(0, Number(e.target.value) || 0) },
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] text-on-muted">offset_x</label>
                <input
                  type="number"
                  min={-40}
                  max={40}
                  value={umbriel.appearance.shadow.offsetX}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        shadow: { ...prev.appearance.shadow, offsetX: Number(e.target.value) || 0 },
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] text-on-muted">offset_y</label>
                <input
                  type="number"
                  min={-40}
                  max={40}
                  value={umbriel.appearance.shadow.offsetY}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        shadow: { ...prev.appearance.shadow, offsetY: Number(e.target.value) || 0 },
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className={cardClass}>
            <ToggleRow
              label="[appearance.blur]"
              hint={tr(lang, 'Kawase blur под полупрозрачными окнами', 'Kawase backdrop blur')}
              checked={umbriel.appearance.blur.enabled}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  appearance: {
                    ...prev.appearance,
                    blur: { ...prev.appearance.blur, enabled: checked },
                  },
                }))
              }
            />
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <label className="text-[11px] text-on-muted">passes</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={umbriel.appearance.blur.passes}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        blur: { ...prev.appearance.blur, passes: Math.max(1, Number(e.target.value) || 1) },
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] text-on-muted">radius</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={umbriel.appearance.blur.radius}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        blur: { ...prev.appearance.blur, radius: Math.max(1, Number(e.target.value) || 1) },
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] text-on-muted">noise</label>
                <input
                  type="number"
                  step={0.01}
                  min={0}
                  max={0.2}
                  value={umbriel.appearance.blur.noise}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        blur: { ...prev.appearance.blur, noise: Math.max(0, Number(e.target.value) || 0) },
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <ToggleRow
              label="optimized"
              checked={umbriel.appearance.blur.optimized}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  appearance: {
                    ...prev.appearance,
                    blur: { ...prev.appearance.blur, optimized: checked },
                  },
                }))
              }
            />
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2B. ANIMATIONS ====================
  if (section === 'animations') {
    const animKeys: Array<{
      key: keyof Omit<UmbrielConfigModel['animation'], 'enabled'>;
      label: string;
      hasStyle?: boolean;
      hasScale?: boolean;
    }> = [
      { key: 'windowsIn', label: 'windows_in', hasStyle: true, hasScale: true },
      { key: 'windowsOut', label: 'windows_out', hasStyle: true, hasScale: true },
      { key: 'windowsMove', label: 'windows_move' },
      { key: 'windowsResize', label: 'windows_resize' },
      { key: 'workspaces', label: 'workspaces', hasStyle: true },
      { key: 'overview', label: 'overview' },
    ];

    const applyAnimPreset = (preset: 'smooth' | 'snappy' | 'spring' | 'off') => {
      onUpdateUmbriel((prev) => {
        if (preset === 'off') {
          return { ...prev, animation: { ...prev.animation, enabled: false } };
        }
        if (preset === 'snappy') {
          return {
            ...prev,
            animation: {
              enabled: true,
              windowsIn: { enabled: true, style: 'popin', scale: 0.92, durationMs: 140, curve: 'snappy' },
              windowsOut: { enabled: true, style: 'fade', scale: 0.95, durationMs: 120, curve: 'easeout' },
              windowsMove: { enabled: true, style: 'slide', durationMs: 130, curve: 'snappy' },
              windowsResize: { enabled: true, style: 'slide', durationMs: 120, curve: 'snappy' },
              workspaces: { enabled: true, style: 'slide', durationMs: 160, curve: 'snappy' },
              overview: { enabled: true, style: 'zoom', scale: 0.9, durationMs: 150, curve: 'snappy' },
            },
          };
        }
        if (preset === 'spring') {
          return {
            ...prev,
            animation: {
              enabled: true,
              windowsIn: { enabled: true, style: 'popin', scale: 0.86, durationMs: 280, curve: 'spring:0.8,800' },
              windowsOut: { enabled: true, style: 'zoom', scale: 0.9, durationMs: 180, curve: 'easeout' },
              windowsMove: { enabled: true, style: 'slide', durationMs: 260, curve: 'spring:0.85,850' },
              windowsResize: { enabled: true, style: 'slide', durationMs: 240, curve: 'spring:1.0,900' },
              workspaces: { enabled: true, style: 'slide', durationMs: 280, curve: 'spring:0.85,850' },
              overview: { enabled: true, style: 'zoom', scale: 0.84, durationMs: 260, curve: 'spring:0.8,800' },
            },
          };
        }
        return {
          ...prev,
          animation: {
            enabled: true,
            windowsIn: { enabled: true, style: 'popin', scale: 0.88, durationMs: 240, curve: 'easeout' },
            windowsOut: { enabled: true, style: 'fade', scale: 0.92, durationMs: 180, curve: 'ease' },
            windowsMove: { enabled: true, style: 'slide', durationMs: 220, curve: 'easeout' },
            windowsResize: { enabled: true, style: 'slide', durationMs: 200, curve: 'easeout' },
            workspaces: { enabled: true, style: 'slide', durationMs: 250, curve: 'easeout' },
            overview: { enabled: true, style: 'zoom', scale: 0.85, durationMs: 240, curve: 'easeout' },
          },
        };
      });
      if (preset !== 'off') {
        setAnimDemoEvent('all');
        setAnimDemoTrigger((n) => n + 1);
        onTriggerAnimations?.();
      }
    };

    const handlePlayDemo = (target: AnimationEventKey | 'all') => {
      setAnimDemoEvent(target);
      setAnimDemoTrigger((n) => n + 1);
      if (target === 'all' || target === 'windowsIn' || target === 'windowsOut') {
        onTriggerAnimations?.();
      }
    };

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              {tr(lang, 'Анимации ([animation])', 'Animations ([animation])')}
            </h2>
            <p className="text-xs text-on-muted mt-0.5">
              {tr(
                lang,
                'Настройка переходов окон, воркспейсов и режима обзора с кривыми Umbriel.',
                'Window, workspace, and overview transitions with real Umbriel curves.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handlePlayDemo('all')}
            disabled={!umbriel.animation.enabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/18 hover:bg-primary/25 border border-primary/45 text-xs font-semibold text-primary transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr(lang, 'Запустить демонстрацию', 'Play demo')}</span>
          </button>
        </div>

        <AnimationDemoCard
          umbriel={umbriel}
          demoEvent={animDemoEvent}
          demoTrigger={animDemoTrigger}
          onSelectEvent={setAnimDemoEvent}
          onPlay={handlePlayDemo}
          lang={lang}
        />

        <div className={cardClass}>
          <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-outline">
            <span className="text-[11px] font-medium text-on-muted mr-1">
              {tr(lang, 'Готовые профили:', 'Presets:')}
            </span>
            {(
              [
                { id: 'smooth', ru: 'Плавные', en: 'Smooth' },
                { id: 'snappy', ru: 'Быстрые', en: 'Snappy' },
                { id: 'spring', ru: 'Пружинные', en: 'Spring' },
                { id: 'off', ru: 'Выкл.', en: 'Off' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyAnimPreset(p.id)}
                className="px-2.5 py-1 rounded-lg border border-outline bg-canvas hover:border-primary/45 hover:text-primary text-xs font-medium text-on-surface transition-colors"
              >
                {tr(lang, p.ru, p.en)}
              </button>
            ))}
          </div>

          <ToggleRow
            label={tr(lang, 'Включить анимации', 'Enable animations')}
            hint={tr(lang, 'Глобальный переключатель [animation].enabled', 'Global [animation].enabled switch')}
            checked={umbriel.animation.enabled}
            onChange={(checked) =>
              onUpdateUmbriel((prev) => ({
                ...prev,
                animation: { ...prev.animation, enabled: checked },
              }))
            }
          />

          <div className="space-y-2.5 pt-2 border-t border-outline">
            {animKeys.map(({ key, label, hasStyle, hasScale }) => {
              const item: UmbrielAnimationItem = umbriel.animation[key];
              return (
                <div
                  key={key}
                  className="p-2.5 rounded-lg border border-outline bg-canvas/55 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs"
                >
                  <div className="sm:col-span-3 flex items-center justify-between gap-1.5">
                    <label className="flex items-center gap-2 font-mono text-slate-200 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={(e) =>
                          onUpdateUmbriel((prev) => ({
                            ...prev,
                            animation: {
                              ...prev.animation,
                              [key]: { ...item, enabled: e.target.checked },
                            },
                          }))
                        }
                        className="accent-sky-400 shrink-0"
                      />
                      <span className="truncate">{label}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handlePlayDemo(key)}
                      disabled={!umbriel.animation.enabled || !item.enabled}
                      title={tr(lang, `Запустить демо ${label}`, `Play ${label} demo`)}
                      aria-label={tr(lang, `Запустить демо ${label}`, `Play ${label} demo`)}
                      className="p-1 rounded-md border border-outline bg-container text-primary hover:bg-primary/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0 transition-colors"
                    >
                      <Play className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="sm:col-span-3">
                    {hasStyle ? (
                      <select
                        value={item.style}
                        onChange={(e) =>
                          onUpdateUmbriel((prev) => ({
                            ...prev,
                            animation: {
                              ...prev.animation,
                              [key]: { ...item, style: e.target.value as UmbrielAnimationStyle },
                            },
                          }))
                        }
                        className="w-full px-2 py-1.5 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100"
                      >
                        {ANIM_STYLES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="px-2 py-1.5 text-[11px] font-mono text-on-muted/65 bg-container/40 border border-outline/60 rounded-lg text-center">
                        {tr(lang, 'только кривая', 'curve only')}
                      </div>
                    )}
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={1500}
                      step={10}
                      value={item.durationMs}
                      onChange={(e) =>
                        onUpdateUmbriel((prev) => ({
                          ...prev,
                          animation: {
                            ...prev.animation,
                            [key]: { ...item, durationMs: Math.max(0, Number(e.target.value) || 0) },
                          },
                        }))
                      }
                      className="w-full px-2 py-1.5 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100"
                      title={tr(lang, 'Длительность (мс)', 'Duration (ms)')}
                    />
                    <span className="text-[10px] text-on-muted shrink-0">ms</span>
                  </div>
                  <div className="sm:col-span-4">
                    <SelectWithCustom
                      value={item.curve}
                      options={ANIM_CURVES}
                      onChange={(next) =>
                        onUpdateUmbriel((prev) => ({
                          ...prev,
                          animation: {
                            ...prev.animation,
                            [key]: { ...item, curve: next },
                          },
                        }))
                      }
                      selectClassName="w-full px-2 py-1.5 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100"
                      inputClassName="w-full px-2 py-1 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100"
                      placeholder="0.05,0.9,0.1,1.0"
                      lang={lang}
                    />
                  </div>
                  {hasScale && (
                    <div className="sm:col-span-12 flex items-center gap-3 pt-1 text-[11px] text-on-muted">
                      <span className="font-mono w-20 shrink-0">
                        scale: {(item.scale ?? 0.9).toFixed(2)}
                      </span>
                      <input
                        type="range"
                        min={0.6}
                        max={1.0}
                        step={0.02}
                        value={item.scale ?? 0.9}
                        onChange={(e) =>
                          onUpdateUmbriel((prev) => ({
                            ...prev,
                            animation: {
                              ...prev.animation,
                              [key]: { ...item, scale: Number(e.target.value) },
                            },
                          }))
                        }
                        className="flex-1 accent-sky-400"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ==================== 3. DISPLAYS & INPUT ====================
  if (section === 'devices') {
    const updateActiveOutput = (patch: Partial<UmbrielOutputConfig>) => {
      if (!activeOutput) return;
      onUpdateUmbriel((prev) => ({
        ...prev,
        outputs: prev.outputs.map((o, idx) => (idx === selectedOutputIdx ? { ...o, ...patch } : o)),
      }));
    };

    const addOutput = () => {
      const nextName = `HDMI-A-${umbriel.outputs.length + 1}`;
      onUpdateUmbriel((prev) => ({
        ...prev,
        outputs: [
          ...prev.outputs,
          {
            id: `out-${Date.now()}`,
            name: nextName,
            resolution: '1920x1080',
            refreshRate: '60',
            position: '1920,0',
            scale: 1,
            transform: 'normal',
            vrr: 'off',
            hdr: 'off',
            directScanout: false,
            tearing: false,
            bitDepth: 8,
            layoutMode: '',
          },
        ],
      }));
      setSelectedOutputIdx(umbriel.outputs.length);
    };

    const updateDevice = (id: string, patch: Partial<UmbrielInputDeviceConfig>) => {
      onUpdateUmbriel((prev) => ({
        ...prev,
        input: {
          ...prev.input,
          devices: prev.input.devices.map((d) => (d.id === id ? { ...d, ...patch } : d)),
        },
      }));
    };

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Мониторы ([output.*]) и ввод ([input])', 'Displays ([output.*]) & Input ([input])')}
          </h2>
          <p className="text-xs text-on-muted mt-0.5">
            {tr(
              lang,
              'Частота обновления, масштаб, HDR, VRR, direct_scanout, tearing, раскладки клавиатуры и тачпад.',
              'Refresh rate, fractional scale, HDR, VRR, direct_scanout, tearing, keyboard layouts, and touchpad rules.'
            )}
          </p>
        </div>

        {/* Outputs */}
        <div className={cardClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Monitor className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>{tr(lang, 'Мониторы', 'Outputs')}</span>
            </div>
            <button
              type="button"
              onClick={addOutput}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              {tr(lang, 'Добавить монитор', 'Add Output')}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {umbriel.outputs.map((out, idx) => (
              <button
                key={out.id}
                type="button"
                onClick={() => setSelectedOutputIdx(idx)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                  idx === selectedOutputIdx
                    ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                    : 'border-outline bg-canvas text-on-muted hover:text-slate-200'
                }`}
              >
                {out.name}
              </button>
            ))}
          </div>

          {activeOutput && (
            <div className="space-y-3 pt-2 border-t border-outline">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>{tr(lang, 'Имя выхода', 'Output name')}</label>
                  <input
                    type="text"
                    value={activeOutput.name}
                    onChange={(e) => updateActiveOutput({ name: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{tr(lang, 'Разрешение', 'Resolution')}</label>
                  <SelectWithCustom
                    value={activeOutput.resolution}
                    options={[
                      '1920x1080',
                      '2560x1440',
                      '3840x2160',
                      '2560x1600',
                      '3440x1440',
                      '1920x1200',
                      '1366x768',
                    ]}
                    onChange={(next) => updateActiveOutput({ resolution: next })}
                    selectClassName={selectClass}
                    inputClassName={inputClass}
                    placeholder="2560x1440"
                    lang={lang}
                  />
                </div>
                <div>
                  <label className={labelClass}>{tr(lang, 'Частота (Гц)', 'Refresh (Hz)')}</label>
                  <SelectWithCustom
                    value={activeOutput.refreshRate}
                    options={['60', '75', '90', '120', '144', '165', '240']}
                    onChange={(next) => updateActiveOutput({ refreshRate: next })}
                    selectClassName={selectClass}
                    inputClassName={inputClass}
                    placeholder="144"
                    lang={lang}
                  />
                </div>
                <div>
                  <label className={labelClass}>{tr(lang, 'Позиция', 'Position')}</label>
                  <input
                    type="text"
                    value={activeOutput.position}
                    onChange={(e) => updateActiveOutput({ position: e.target.value })}
                    placeholder="0,0"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{tr(lang, 'Масштаб (scale)', 'Scale')}</label>
                  <input
                    type="number"
                    step={0.1}
                    min={0.5}
                    max={4}
                    value={activeOutput.scale}
                    onChange={(e) => updateActiveOutput({ scale: Math.max(0.5, Number(e.target.value) || 1) })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>transform</label>
                  <select
                    value={activeOutput.transform}
                    onChange={(e) => updateActiveOutput({ transform: e.target.value as UmbrielTransform })}
                    className={selectClass}
                  >
                    {TRANSFORMS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>vrr</label>
                  <select
                    value={activeOutput.vrr}
                    onChange={(e) => updateActiveOutput({ vrr: e.target.value as UmbrielVrrMode })}
                    className={selectClass}
                  >
                    {VRR_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>hdr</label>
                  <select
                    value={activeOutput.hdr}
                    onChange={(e) => updateActiveOutput({ hdr: e.target.value as UmbrielHdrMode })}
                    className={selectClass}
                  >
                    {HDR_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>bit_depth</label>
                  <select
                    value={activeOutput.bitDepth}
                    onChange={(e) => updateActiveOutput({ bitDepth: Number(e.target.value) })}
                    className={selectClass}
                  >
                    <option value={8}>8-bit</option>
                    <option value={10}>10-bit</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>workspace_axis</label>
                  <select
                    value={activeOutput.workspaceAxis ?? 'vertical'}
                    onChange={(e) =>
                      updateActiveOutput({
                        workspaceAxis: e.target.value as 'vertical' | 'horizontal',
                      })
                    }
                    className={selectClass}
                  >
                    <option value="vertical">
                      {tr(lang, 'vertical (окна по горизонтали, столы вертикально)', 'vertical (horizontal windows, vertical workspaces)')}
                    </option>
                    <option value="horizontal">
                      {tr(lang, 'horizontal (окна по вертикали, столы горизонтально)', 'horizontal (vertical windows, horizontal workspaces)')}
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                <ToggleRow
                  label="direct_scanout"
                  hint={tr(lang, 'Прямой вывод полноэкранных игр', 'Bypass composition for fullscreen')}
                  checked={activeOutput.directScanout}
                  onChange={(checked) => updateActiveOutput({ directScanout: checked })}
                />
                <ToggleRow
                  label="tearing"
                  hint={tr(lang, 'Низкая задержка (allow tearing)', 'Allow screen tearing for low latency')}
                  checked={activeOutput.tearing}
                  onChange={(checked) => updateActiveOutput({ tearing: checked })}
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <input
                  type="text"
                  value={activeOutput.wallpaper ?? ''}
                  onChange={(e) => updateActiveOutput({ wallpaper: e.target.value })}
                  placeholder={tr(lang, 'Путь к обоям или #0F172A', 'Wallpaper path or #0F172A')}
                  className={inputClass}
                />
                {umbriel.outputs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateUmbriel((prev) => ({
                        ...prev,
                        outputs: prev.outputs.filter((_, i) => i !== selectedOutputIdx),
                      }));
                      setSelectedOutputIdx(0);
                    }}
                    className="px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 border border-outline rounded-lg shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Keyboard */}
        <div className={cardClass}>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Keyboard className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>[input.keyboard]</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>layout</label>
              <SelectWithCustom
                value={umbriel.input.keyboard.layout}
                options={['us,ru', 'us', 'ru', 'us,ua', 'us,de', 'us,fr']}
                onChange={(next) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    input: { ...prev.input, keyboard: { ...prev.input.keyboard, layout: next } },
                  }))
                }
                selectClassName={selectClass}
                inputClassName={inputClass}
                placeholder="us,ru"
                lang={lang}
              />
            </div>
            <div>
              <label className={labelClass}>options</label>
              <SelectWithCustom
                value={umbriel.input.keyboard.options}
                options={[
                  { value: 'grp:alt_shift_toggle', label: 'Alt + Shift' },
                  { value: 'grp:win_space_toggle', label: 'Win + Space' },
                  { value: 'grp:caps_toggle', label: 'Caps Lock' },
                  { value: 'grp:ctrl_shift_toggle', label: 'Ctrl + Shift' },
                  { value: '', label: tr(lang, 'Нет', 'None') },
                ]}
                onChange={(next) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    input: { ...prev.input, keyboard: { ...prev.input.keyboard, options: next } },
                  }))
                }
                selectClassName={selectClass}
                inputClassName={inputClass}
                placeholder="grp:alt_shift_toggle"
                lang={lang}
              />
            </div>
            <div>
              <label className={labelClass}>track_layout</label>
              <select
                value={umbriel.input.keyboard.trackLayout}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    input: {
                      ...prev.input,
                      keyboard: {
                        ...prev.input.keyboard,
                        trackLayout: e.target.value as 'global' | 'window',
                      },
                    },
                  }))
                }
                className={selectClass}
              >
                <option value="global">global</option>
                <option value="window">window</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>repeat_delay (ms)</label>
              <input
                type="number"
                value={umbriel.input.keyboard.repeatDelay}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    input: {
                      ...prev.input,
                      keyboard: { ...prev.input.keyboard, repeatDelay: Math.max(50, Number(e.target.value) || 300) },
                    },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>repeat_rate (Hz)</label>
              <input
                type="number"
                value={umbriel.input.keyboard.repeatRate}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    input: {
                      ...prev.input,
                      keyboard: { ...prev.input.keyboard, repeatRate: Math.max(1, Number(e.target.value) || 40) },
                    },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            <ToggleRow
              label="numlock_toggle"
              checked={umbriel.input.keyboard.numlockToggle}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  input: { ...prev.input, keyboard: { ...prev.input.keyboard, numlockToggle: checked } },
                }))
              }
            />
            <ToggleRow
              label="middle_click_paste"
              checked={umbriel.input.middleClickPaste}
              onChange={(checked) =>
                onUpdateUmbriel((prev) => ({ ...prev, input: { ...prev.input, middleClickPaste: checked } }))
              }
            />
          </div>
        </div>

        {/* Input Devices */}
        <div className={cardClass}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-200">[[input.device]]</span>
            <button
              type="button"
              onClick={() =>
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  input: {
                    ...prev.input,
                    devices: [
                      ...prev.input.devices,
                      {
                        id: `dev-${Date.now()}`,
                        name: 'type:touchpad',
                        tap: true,
                        naturalScroll: true,
                        dwt: true,
                        leftHanded: false,
                        scrollMethod: 'two_finger',
                        clickMethod: 'clickfinger',
                        accelProfile: 'adaptive',
                        sensitivity: 0,
                      },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              {tr(lang, 'Добавить устройство', 'Add Device')}
            </button>
          </div>
          {umbriel.input.devices.map((dev) => (
            <div key={dev.id} className="p-3 rounded-lg bg-canvas border border-outline space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={dev.name}
                  onChange={(e) => updateDevice(dev.id, { name: e.target.value })}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      input: { ...prev.input, devices: prev.input.devices.filter((d) => d.id !== dev.id) },
                    }))
                  }
                  className="p-2 text-on-muted/75 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs">
                <ToggleRow label="tap" checked={dev.tap} onChange={(v) => updateDevice(dev.id, { tap: v })} />
                <ToggleRow
                  label="natural_scroll"
                  checked={dev.naturalScroll}
                  onChange={(v) => updateDevice(dev.id, { naturalScroll: v })}
                />
                <ToggleRow
                  label="disable_while_typing"
                  checked={dev.dwt}
                  onChange={(v) => updateDevice(dev.id, { dwt: v })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={dev.accelProfile}
                  onChange={(e) => updateDevice(dev.id, { accelProfile: e.target.value as 'adaptive' | 'flat' })}
                  className={selectClass}
                >
                  <option value="adaptive">adaptive</option>
                  <option value="flat">flat</option>
                </select>
                <select
                  value={dev.scrollMethod}
                  onChange={(e) =>
                    updateDevice(dev.id, {
                      scrollMethod: e.target.value as UmbrielInputDeviceConfig['scrollMethod'],
                    })
                  }
                  className={selectClass}
                >
                  <option value="two_finger">two_finger</option>
                  <option value="edge">edge</option>
                  <option value="on_button_down">on_button_down</option>
                  <option value="none">none</option>
                </select>
                <input
                  type="number"
                  step={0.1}
                  min={-1}
                  max={1}
                  value={dev.sensitivity}
                  onChange={(e) => updateDevice(dev.id, { sensitivity: Number(e.target.value) || 0 })}
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== 4. KEYBINDINGS ====================
  if (section === 'keybindings') {
    const addBind = (chord: string, action: string) => {
      onUpdateUmbriel((prev) => ({
        ...prev,
        keybinds: [
          ...prev.keybinds,
          { id: `kb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, chord, action },
        ],
      }));
    };

    const POWER_ACTION = 'spawn noctalia msg panel-toggle session';
    const powerBind = umbriel.keybinds.find((b) => b.chord.trim().toLowerCase() === 'xf86poweroff');
    const isPowerBound = powerBind?.action.trim() === POWER_ACTION;
    const INHIBIT_CMD = 'systemd-inhibit --what=handle-power-key --who=umbriel --why="Noctalia session menu" sleep infinity';
    const hasInhibit = umbriel.general.autostart.some((cmd) => cmd.includes('handle-power-key'));
    const logindOneLiner = `sudo install -Dm644 /dev/stdin /etc/systemd/logind.conf.d/10-power-key.conf <<'EOF'\n[Login]\nHandlePowerKey=ignore\nHandlePowerKeyLongPress=poweroff\nEOF`;
    const logindConfContent = `# /etc/systemd/logind.conf.d/10-power-key.conf\n[Login]\nHandlePowerKey=ignore\nHandlePowerKeyLongPress=poweroff\n`;

    const bindPowerButton = () => {
      onUpdateUmbriel((prev) => {
        const idx = prev.keybinds.findIndex((b) => b.chord.trim().toLowerCase() === 'xf86poweroff');
        if (idx >= 0) {
          return {
            ...prev,
            keybinds: prev.keybinds.map((b, i) =>
              i === idx ? { ...b, chord: 'XF86PowerOff', action: POWER_ACTION } : b
            ),
          };
        }
        return {
          ...prev,
          keybinds: [
            ...prev.keybinds,
            { id: `kb-power-${Date.now()}`, chord: 'XF86PowerOff', action: POWER_ACTION },
          ],
        };
      });
    };

    const copyPowerSetup = async () => {
      try {
        await navigator.clipboard.writeText(logindOneLiner);
        setCopiedPowerCmd(true);
        setTimeout(() => setCopiedPowerCmd(false), 1800);
      } catch {
        // Ignore clipboard denial
      }
    };

    const downloadLogindConf = () => {
      const blob = new Blob([logindConfContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '10-power-key.conf';
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              {tr(lang, 'Горячие клавиши ([keybinds])', 'Keybindings ([keybinds])')}
            </h2>
            <p className="text-xs text-on-muted mt-0.5">
              {tr(
                lang,
                'Синтаксис UmbrielWM через пробел: "spawn foot", "window-close", "overview-toggle", "unbind".',
                'Space-separated UmbrielWM actions: "spawn foot", "window-close", "overview-toggle", "unbind".'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const sug = detectSuggestedBinding(umbriel);
              addBind(sug.chord, sug.action);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-on-primary rounded-lg"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {tr(lang, 'Добавить связку', 'Add Keybind')}
          </button>
        </div>

        {/* Quick Binds: Mod+I Settings & Alt+Arrows Focus */}
        <div className={cardClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-100">
                {tr(lang, 'Быстрые привязки: Настройки и переключение окон', 'Quick binds: Settings & window navigation')}
              </div>
              <p className="text-[11px] text-on-muted mt-0.5">
                {tr(
                  lang,
                  'Mod+I открывает настройки Noctalia; Alt+стрелки переключают фокус между окнами в ленте.',
                  'Mod+I toggles Noctalia settings; Alt+arrows focus adjacent windows.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(() => {
                const SETTINGS_ACTION = 'spawn noctalia msg settings-toggle';
                const modIBound = umbriel.keybinds.some(
                  (b) => b.chord.trim().toLowerCase() === 'mod+i' && b.action.trim() === SETTINGS_ACTION
                );
                const altArrowsBound = (['alt+left', 'alt+right'] as const).every((c) =>
                  umbriel.keybinds.some((b) => b.chord.trim().toLowerCase() === c && b.action.startsWith('window-focus-'))
                );
                return (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateUmbriel((prev) => {
                          const next = prev.keybinds.filter(
                            (b) => b.chord.trim().toLowerCase() !== 'mod+i' && b.action.trim() !== SETTINGS_ACTION
                          );
                          next.push({ id: `kb-settings-${Date.now()}`, chord: 'Mod+I', action: SETTINGS_ACTION });
                          return { ...prev, keybinds: next };
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        modIBound
                          ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                          : 'border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                      }`}
                    >
                      {modIBound && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {modIBound
                        ? tr(lang, 'Mod+I → Настройки', 'Mod+I bound')
                        : tr(lang, 'Привязать Mod+I', 'Bind Mod+I')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateUmbriel((prev) => {
                          const pairs: Array<[string, string]> = [
                            ['Alt+Left', 'window-focus-left'],
                            ['Alt+Right', 'window-focus-right'],
                            ['Alt+Up', 'window-focus-up'],
                            ['Alt+Down', 'window-focus-down'],
                          ];
                          const next = [...prev.keybinds];
                          for (const [chord, action] of pairs) {
                            const idx = next.findIndex((b) => b.chord.trim().toLowerCase() === chord.toLowerCase());
                            if (idx >= 0) next[idx] = { ...next[idx], chord, action };
                            else next.push({ id: `kb-${chord.toLowerCase().replace(/\+/g, '-')}-${Date.now()}`, chord, action });
                          }
                          return { ...prev, keybinds: next };
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        altArrowsBound
                          ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                          : 'border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                      }`}
                    >
                      {altArrowsBound && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {altArrowsBound
                        ? tr(lang, 'Alt+стрелки привязаны', 'Alt+arrows bound')
                        : tr(lang, 'Привязать Alt+стрелки', 'Bind Alt+arrows')}
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Dedicated Laptop Power Button -> Noctalia Session Menu card */}
        <div className={cardClass}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="p-2 rounded-lg bg-rose-500/15 text-rose-300 shrink-0">
                <Power className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-100">
                  {tr(
                    lang,
                    'Кнопка питания → меню сессии Noctalia (Lock / Log Out / Suspend / Reboot / Shut Down)',
                    'Power button → Noctalia session menu'
                  )}
                </div>
                <p className="text-[11px] text-on-muted mt-0.5">
                  {tr(
                    lang,
                    'Чтобы физическая кнопка ноутбука открывала меню вместо мгновенного выключения, нужны бинд XF86PowerOff и HandlePowerKey=ignore в systemd-logind.',
                    'Requires both XF86PowerOff keybind in Umbriel and HandlePowerKey=ignore in systemd-logind.'
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={bindPowerButton}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors shrink-0 ${
                isPowerBound
                  ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                  : 'border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
              }`}
            >
              {isPowerBound && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
              {isPowerBound
                ? tr(lang, 'XF86PowerOff привязана', 'XF86PowerOff bound')
                : tr(lang, 'Привязать XF86PowerOff', 'Bind XF86PowerOff')}
            </button>
          </div>

          <div className="p-2.5 rounded-lg border border-outline bg-canvas font-mono text-[11px] text-slate-200 overflow-x-auto whitespace-pre">
            {logindOneLiner}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={hasInhibit}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    general: {
                      ...prev.general,
                      autostart: e.target.checked
                        ? [...prev.general.autostart.filter((c) => !c.includes('handle-power-key')), INHIBIT_CMD]
                        : prev.general.autostart.filter((c) => !c.includes('handle-power-key')),
                    },
                  }))
                }
                className="accent-sky-400"
              />
              <span>
                {tr(
                  lang,
                  'Добавить systemd-inhibit в autostart (перехват кнопки без правки /etc)',
                  'Add systemd-inhibit to autostart (optional)'
                )}
              </span>
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={copyPowerSetup}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border border-outline bg-container text-slate-200 hover:border-sky-400/50"
              >
                {copiedPowerCmd ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copiedPowerCmd ? tr(lang, 'Скопировано', 'Copied') : tr(lang, 'Копировать команду', 'Copy command')}
              </button>
              <button
                type="button"
                onClick={downloadLogindConf}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border border-outline bg-container text-slate-200 hover:border-sky-400/50"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                10-power-key.conf
              </button>
            </div>
          </div>

          <p className="text-[11px] text-amber-300/90">
            {tr(
              lang,
              'После создания 10-power-key.conf перезагрузите ноутбук (удержание кнопки питания всё равно выключит ПК за счёт HandlePowerKeyLongPress=poweroff).',
              'Reboot after installing 10-power-key.conf (long-press poweroff remains enabled as a fallback).'
            )}
          </p>
        </div>

        {/* Quick Umbriel Action Presets */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_KEYBIND_PRESETS.map((p) => (
              <button
                key={`${p.chord}-${p.action}`}
                type="button"
                onClick={() => addBind(p.chord, p.action)}
                className="px-2.5 py-1 text-[11px] font-mono rounded-md border border-outline bg-container text-slate-300 hover:border-sky-400/60 hover:text-sky-300 transition-colors"
              >
                + {p.chord} ({tr(lang, p.ru, p.en)})
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-on-muted">
              {tr(lang, 'Нативные IPC-команды Noctalia (noctalia msg):', 'Native Noctalia IPC keybinds (noctalia msg):')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NOCTALIA_IPC_KEYBINDS.map((p) => (
                <button
                  key={`${p.chord}-${p.action}`}
                  type="button"
                  onClick={() => addBind(p.chord, p.action)}
                  className="px-2.5 py-1 text-[11px] font-mono rounded-md border border-sky-500/30 bg-sky-500/10 text-sky-200 hover:border-sky-400 hover:bg-sky-500/20 transition-colors"
                >
                  + {p.chord} ({tr(lang, p.ru, p.en)})
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-on-muted/75 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={keybindQuery}
            onChange={(e) => setKeybindQuery(e.target.value)}
            placeholder={tr(lang, 'Поиск по сочетанию или действию...', 'Filter by chord or action...')}
            className={`${inputClass} pl-8`}
          />
        </div>

        <div className="space-y-2">
          {filteredKeybinds.map((bind) => (
            <div
              key={bind.id}
              className="p-2.5 rounded-lg border border-outline bg-container grid grid-cols-12 gap-2 items-center"
            >
              <input
                type="text"
                value={bind.chord}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    keybinds: prev.keybinds.map((b) =>
                      b.id === bind.id ? { ...b, chord: e.target.value } : b
                    ),
                  }))
                }
                aria-label="Key chord"
                className="col-span-4 px-2.5 py-1.5 text-xs font-mono bg-canvas border border-outline rounded text-sky-300 focus:outline-none focus:border-sky-400"
              />
              <input
                type="text"
                value={bind.action}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    keybinds: prev.keybinds.map((b) =>
                      b.id === bind.id ? { ...b, action: e.target.value } : b
                    ),
                  }))
                }
                aria-label="Keybind action"
                className="col-span-6 px-2.5 py-1.5 text-xs font-mono bg-canvas border border-outline rounded text-slate-100 focus:outline-none focus:border-sky-400"
              />
              <label
                title={tr(lang, 'Повтор при удержании', 'Repeat while held')}
                className="col-span-1 flex items-center justify-center text-[10px] text-on-muted gap-1 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(bind.repeat)}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      keybinds: prev.keybinds.map((b) =>
                        b.id === bind.id ? { ...b, repeat: e.target.checked || undefined } : b
                      ),
                    }))
                  }
                  className="accent-sky-400"
                />
                <span className="hidden sm:inline">rep</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    keybinds: prev.keybinds.filter((b) => b.id !== bind.id),
                  }))
                }
                aria-label={tr(lang, 'Удалить привязку', 'Delete keybind')}
                className="col-span-1 flex justify-end text-on-muted/75 hover:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== 5. WAYBAR PANEL ====================
  if (section === 'panel') {
    const zoneKeys: Array<{ key: 'modulesLeft' | 'modulesCenter' | 'modulesRight'; label: string }> = [
      { key: 'modulesLeft', label: 'modules-left' },
      { key: 'modulesCenter', label: 'modules-center' },
      { key: 'modulesRight', label: 'modules-right' },
    ];

    const moveModule = (zone: 'modulesLeft' | 'modulesCenter' | 'modulesRight', idx: number, dir: -1 | 1) => {
      onUpdateWaybar((prev) => {
        const arr = [...prev[zone]];
        const target = idx + dir;
        if (target < 0 || target >= arr.length) return prev;
        [arr[idx], arr[target]] = [arr[target], arr[idx]];
        return { ...prev, [zone]: arr };
      });
    };

    const usedModules = new Set([
      ...waybar.modulesLeft,
      ...waybar.modulesCenter,
      ...waybar.modulesRight,
    ]);

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Waybar — опциональная панель', 'Waybar — optional panel')}
          </h2>
          <p className="text-xs text-on-muted mt-0.5">
            {tr(
              lang,
              'По умолчанию используется нативный Noctalia Shell. Waybar нужен только если вы предпочитаете отдельную панель (ext/workspaces + custom/umbriel-layout).',
              'Native Noctalia Shell is used by default. Enable Waybar only if you prefer a standalone bar (ext/workspaces + custom/umbriel-layout).'
            )}
          </p>
        </div>

        {/* Waybar Presets */}
        <div className={cardClass}>
          <div className="text-xs font-semibold text-slate-200">
            {tr(lang, 'Пресеты Waybar', 'Waybar Presets')}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(WAYBAR_THEME_PRESETS).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  const p = WAYBAR_THEME_PRESETS[id];
                  onUpdateWaybar((prev) => ({
                    ...prev,
                    height: p.height,
                    marginTop: p.marginTop,
                    marginLeft: p.marginLeft,
                    marginRight: p.marginRight,
                    spacing: p.spacing,
                    ...(p.modulesLeft ? { modulesLeft: [...p.modulesLeft] } : {}),
                    ...(p.modulesCenter ? { modulesCenter: [...p.modulesCenter] } : {}),
                    ...(p.modulesRight ? { modulesRight: [...p.modulesRight] } : {}),
                    style: { ...p.style },
                  }));
                }}
                className="px-2.5 py-1.5 text-xs font-mono rounded-lg border border-outline bg-canvas text-slate-200 hover:border-sky-400/60"
              >
                {id}
              </button>
            ))}
          </div>
        </div>

        {/* Geometry & Style */}
        <div className={cardClass}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className={labelClass}>position</label>
              <select
                value={waybar.position}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({ ...prev, position: e.target.value as 'top' | 'bottom' }))
                }
                className={selectClass}
              >
                <option value="top">top</option>
                <option value="bottom">bottom</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>barMode</label>
              <select
                value={waybar.style.barMode ?? 'bar'}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({
                    ...prev,
                    style: { ...prev.style, barMode: e.target.value as 'bar' | 'islands' },
                  }))
                }
                className={selectClass}
              >
                <option value="bar">bar (solid)</option>
                <option value="islands">islands (pills)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>height (px)</label>
              <input
                type="number"
                min={20}
                max={64}
                value={waybar.height}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({ ...prev, height: Math.max(20, Number(e.target.value) || 32) }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>spacing (px)</label>
              <input
                type="number"
                min={0}
                max={24}
                value={waybar.spacing}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({ ...prev, spacing: Math.max(0, Number(e.target.value) || 0) }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>margin-top</label>
              <input
                type="number"
                min={0}
                max={32}
                value={waybar.marginTop}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({ ...prev, marginTop: Math.max(0, Number(e.target.value) || 0) }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>barRadius</label>
              <input
                type="number"
                min={0}
                max={24}
                value={waybar.style.barRadius}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({
                    ...prev,
                    style: { ...prev.style, barRadius: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>moduleRadius</label>
              <input
                type="number"
                min={0}
                max={24}
                value={waybar.style.borderRadius}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({
                    ...prev,
                    style: { ...prev.style, borderRadius: Math.max(0, Number(e.target.value) || 0) },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>fontSize</label>
              <input
                type="number"
                min={9}
                max={20}
                value={waybar.style.fontSize}
                onChange={(e) =>
                  onUpdateWaybar((prev) => ({
                    ...prev,
                    style: { ...prev.style, fontSize: Math.max(9, Number(e.target.value) || 12) },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-outline">
            <ColorField
              label="background"
              value={waybar.style.background}
              onChange={(hex) =>
                onUpdateWaybar((prev) => ({ ...prev, style: { ...prev.style, background: hex } }))
              }
            />
            <ColorField
              label="moduleBg"
              value={waybar.style.moduleBg}
              onChange={(hex) =>
                onUpdateWaybar((prev) => ({ ...prev, style: { ...prev.style, moduleBg: hex } }))
              }
            />
            <ColorField
              label="accentColor"
              value={waybar.style.accentColor}
              onChange={(hex) =>
                onUpdateWaybar((prev) => ({ ...prev, style: { ...prev.style, accentColor: hex } }))
              }
            />
            <ColorField
              label="textColor"
              value={waybar.style.textColor}
              onChange={(hex) =>
                onUpdateWaybar((prev) => ({ ...prev, style: { ...prev.style, textColor: hex } }))
              }
            />
          </div>
        </div>

        {/* Zones */}
        <div className="grid grid-cols-1 gap-3">
          {zoneKeys.map((zone) => (
            <div key={zone.key} className={cardClass}>
              <div className="text-xs font-semibold font-mono text-sky-300">{zone.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {waybar[zone.key].map((mod, idx) => (
                  <div
                    key={`${zone.key}-${mod}-${idx}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-canvas border border-outline text-xs font-mono text-slate-200"
                  >
                    <span>{mod}</span>
                    <button type="button" onClick={() => moveModule(zone.key, idx, -1)} className="text-on-muted/75 hover:text-sky-300">
                      <ArrowUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => moveModule(zone.key, idx, 1)} className="text-on-muted/75 hover:text-sky-300">
                      <ArrowDown className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWaybar((prev) => ({
                          ...prev,
                          [zone.key]: prev[zone.key].filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-on-muted/75 hover:text-rose-400"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Available Modules */}
        <div className={cardClass}>
          <div className="text-xs font-semibold text-slate-200">
            {tr(lang, 'Доступные модули', 'Available Modules')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {AVAILABLE_WAYBAR_MODULES.map((m) => {
              const isUsed = usedModules.has(m.id);
              const desc = lang === 'en' && WAYBAR_MODULE_DESC_EN[m.id] ? WAYBAR_MODULE_DESC_EN[m.id] : m.description;
              return (
                <div
                  key={m.id}
                  className="px-3 py-2 rounded-lg bg-canvas border border-outline flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-slate-100 truncate">{m.label}</div>
                    <div className="text-[11px] text-on-muted truncate">{desc}</div>
                  </div>
                  {isUsed ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateWaybar((prev) => ({
                          ...prev,
                          modulesRight: [...prev.modulesRight, m.id],
                        }))
                      }
                      className="px-2 py-1 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-sky-300 rounded shrink-0"
                    >
                      + Right
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ==================== 6. WINDOW RULES & AUTOSTART ====================
  const updateRule = (id: string, patch: Partial<UmbrielWindowRule>) => {
    onUpdateUmbriel((prev) => ({
      ...prev,
      windowRules: prev.windowRules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  return (
    <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
      <div>
        <h2 className="text-base font-semibold text-slate-100">
          {tr(lang, 'Правила окон ([[window_rule]]) и автозапуск', 'Window Rules ([[window_rule]]) & Autostart')}
        </h2>
        <p className="text-xs text-on-muted mt-0.5">
          {tr(
            lang,
            'Сопоставление по app_id/title, floating, scratchpad, opacity, VRR/tearing и список autostart в [general].',
            'Match by app_id/title, floating, scratchpad, opacity, VRR/tearing, and [general].autostart entries.'
          )}
        </p>
      </div>

      {/* Autostart */}
      <div className={cardClass}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-200">[general].autostart</span>
          <button
            type="button"
            onClick={() => {
              const sug = detectSuggestedAutostart(umbriel);
              if (!umbriel.general.autostart.includes(sug)) {
                onUpdateUmbriel((prev) => ({
                  ...prev,
                  general: { ...prev.general, autostart: [...prev.general.autostart, sug] },
                }));
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg"
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            {tr(lang, 'Авто-добавить', 'Auto-suggest')}
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newAutostart}
            onChange={(e) => setNewAutostart(e.target.value)}
            placeholder="noctalia / waybar / mako"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => {
              const v = newAutostart.trim();
              if (!v) return;
              onUpdateUmbriel((prev) => ({
                ...prev,
                general: { ...prev.general, autostart: [...prev.general.autostart, v] },
              }));
              setNewAutostart('');
            }}
            className="px-3 py-2 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-on-primary rounded-lg shrink-0"
          >
            {tr(lang, 'Добавить', 'Add')}
          </button>
        </div>

        <div className="space-y-1.5">
          {umbriel.general.autostart.map((cmd, idx) => (
            <div
              key={`${cmd}-${idx}`}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-canvas border border-outline"
            >
              <span className="font-mono text-xs text-slate-200 truncate">{cmd}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    general: {
                      ...prev.general,
                      autostart: prev.general.autostart.filter((_, i) => i !== idx),
                    },
                  }))
                }
                className="text-on-muted/75 hover:text-rose-400 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Window Rules */}
      <div className={cardClass}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-200">[[window_rule]]</span>
          <button
            type="button"
            onClick={() => {
              const sug = detectSuggestedWindowRule(umbriel);
              onUpdateUmbriel((prev) => ({
                ...prev,
                windowRules: [
                  ...prev.windowRules,
                  {
                    id: `wr-${Date.now()}`,
                    matchAppId: sug.matchAppId,
                    ...(sug.defaultFloating !== undefined ? { defaultFloating: sug.defaultFloating } : {}),
                    ...(sug.vrr !== undefined ? { vrr: sug.vrr } : {}),
                    ...(sug.tearing !== undefined ? { tearing: sug.tearing } : {}),
                  },
                ],
              }));
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-sky-400 hover:bg-sky-300 text-on-primary rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {tr(lang, 'Добавить правило', 'Add Rule')}
          </button>
        </div>

        <div className="space-y-3">
          {umbriel.windowRules.map((rule) => (
            <div key={rule.id} className="p-3 rounded-lg bg-canvas border border-outline space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={rule.matchAppId ?? ''}
                  onChange={(e) => updateRule(rule.id, { matchAppId: e.target.value })}
                  placeholder='match.app_id (e.g. ^pavucontrol$)'
                  className={inputClass}
                />
                <input
                  type="text"
                  value={rule.matchTitle ?? ''}
                  onChange={(e) => updateRule(rule.id, { matchTitle: e.target.value || undefined })}
                  placeholder="match.title"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateUmbriel((prev) => ({
                      ...prev,
                      windowRules: prev.windowRules.filter((r) => r.id !== rule.id),
                    }))
                  }
                  className="p-2 text-on-muted/75 hover:text-rose-400 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <ToggleRow
                  label="floating"
                  checked={Boolean(rule.defaultFloating)}
                  onChange={(v) => updateRule(rule.id, { defaultFloating: v || undefined })}
                />
                <ToggleRow
                  label="scratchpad"
                  checked={Boolean(rule.defaultScratchpad)}
                  onChange={(v) => updateRule(rule.id, { defaultScratchpad: v || undefined })}
                />
                <ToggleRow
                  label="vrr"
                  checked={Boolean(rule.vrr)}
                  onChange={(v) => updateRule(rule.id, { vrr: v || undefined })}
                />
                <ToggleRow
                  label="tearing"
                  checked={Boolean(rule.tearing)}
                  onChange={(v) => updateRule(rule.id, { tearing: v || undefined })}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="text-[11px] text-on-muted">workspace</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={rule.defaultWorkspace ?? ''}
                    onChange={(e) =>
                      updateRule(rule.id, {
                        defaultWorkspace: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[11px] text-on-muted">opacity</label>
                  <input
                    type="number"
                    step={0.05}
                    min={0.2}
                    max={1}
                    value={rule.opacity ?? ''}
                    onChange={(e) =>
                      updateRule(rule.id, {
                        opacity: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[11px] text-on-muted">corner_radius</label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={rule.cornerRadius ?? ''}
                    onChange={(e) =>
                      updateRule(rule.id, {
                        cornerRadius: e.target.value !== '' ? Number(e.target.value) : undefined,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[11px] text-on-muted">border_width</label>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={rule.borderWidth ?? ''}
                    onChange={(e) =>
                      updateRule(rule.id, {
                        borderWidth: e.target.value !== '' ? Number(e.target.value) : undefined,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

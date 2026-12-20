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
} from 'lucide-react';
import { BuilderSection } from './SidebarNav';
import { AppConfigSection } from './AppConfigSection';
import { NoctaliaConfigSections } from './NoctaliaConfigSections';
import {
  UmbrielAnimationItem,
  UmbrielAnimationStyle,
  UmbrielConfigModel,
  UmbrielCornerShape,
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
  lang?: AppLang;
}

const inputClass =
  'w-full px-3 py-2 text-xs font-mono bg-[#090D14] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const selectClass =
  'w-full px-2.5 py-2 text-xs font-mono bg-[#090D14] border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-300 mb-1.5';
const cardClass = 'p-4 rounded-xl border border-slate-800/80 bg-[#090D14] space-y-3';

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

const QUICK_KEYBIND_PRESETS: Array<{ chord: string; action: string; ru: string; en: string }> = [
  { chord: 'Mod+O', action: 'overview-toggle', ru: 'Обзор рабочих столов', en: 'Toggle overview' },
  { chord: 'Mod+W', action: 'workspace-set-layout cycle', ru: 'Сменить макет', en: 'Cycle layout' },
  { chord: 'Mod+H', action: 'layout-scroll-left', ru: 'Прокрутка влево', en: 'Scroll left' },
  { chord: 'Mod+L', action: 'layout-scroll-right', ru: 'Прокрутка вправо', en: 'Scroll right' },
  { chord: 'Print', action: 'screenshot-output', ru: 'Скриншот экрана', en: 'Screenshot output' },
  { chord: 'Mod+V', action: 'window-toggle-floating', ru: 'Плавающее окно', en: 'Toggle floating' },
  { chord: 'Mod+F', action: 'window-toggle-fullscreen', ru: 'Полный экран', en: 'Toggle fullscreen' },
  { chord: 'Mod+Shift+C', action: 'unbind', ru: 'Снять привязку', en: 'Unbind chord' },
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
      <label className="block text-[11px] font-medium text-slate-400">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(baseHex) ? baseHex : '#38BDF8'}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            onChange(keepAlpha ? ensureHexAlpha(next, value.length === 9 ? value.slice(7, 9) : 'FF') : next);
          }}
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
  lang = 'ru',
}) => {
  const [selectedOutputIdx, setSelectedOutputIdx] = useState(0);
  const [keybindQuery, setKeybindQuery] = useState('');
  const [newAutostart, setNewAutostart] = useState('');
  const [newInclude, setNewInclude] = useState('');

  const activeOutput: UmbrielOutputConfig | undefined =
    umbriel.outputs[selectedOutputIdx] ?? umbriel.outputs[0];

  const filteredKeybinds = useMemo(() => {
    const q = keybindQuery.trim().toLowerCase();
    if (!q) return umbriel.keybinds;
    return umbriel.keybinds.filter(
      (b) => b.chord.toLowerCase().includes(q) || b.action.toLowerCase().includes(q)
    );
  }, [umbriel.keybinds, keybindQuery]);

  if (section === 'noctalia' || section === 'luciole' || section === 'greeter') {
    return (
      <NoctaliaConfigSections
        section={section}
        noctalia={noctalia}
        luciole={luciole}
        greeter={greeter}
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
          <p className="text-xs text-slate-400 mt-0.5">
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
                      : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold font-mono">{tr(lang, opt.ru, opt.en)}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{tr(lang, opt.descRu, opt.descEn)}</div>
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
                  className="w-16 px-2 py-1.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                {tr(lang, 'Пресеты ширины (extent_presets)', 'Column width presets (extent_presets)')}
              </label>
              <input
                type="text"
                value={extentStr}
                onChange={(e) => {
                  const nums = e.target.value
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
                placeholder="0.33, 0.5, 0.67, 1.0"
                className={inputClass}
              />
            </div>
          </div>

          <ToggleRow
            label={tr(lang, 'Разрешить client_maximize', 'Allow client_maximize')}
            hint={tr(lang, 'Окна могут запрашивать разворачивание на весь экран', 'Allow client-initiated maximize requests')}
            checked={umbriel.layout.clientMaximize}
            onChange={(checked) =>
              onUpdateUmbriel((prev) => ({ ...prev, layout: { ...prev.layout, clientMaximize: checked } }))
            }
          />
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
              <input
                type="text"
                value={umbriel.general.term}
                onChange={(e) => {
                  const nextTerm = e.target.value;
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    general: { ...prev.general, term: nextTerm },
                    keybinds: prev.keybinds.map((b) =>
                      b.chord === 'Mod+Return' ? { ...b, action: `spawn ${nextTerm}` } : b
                    ),
                  }));
                }}
                placeholder="foot / alacritty / kitty"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>{tr(lang, 'Лаунчер (meta / Mod+D)', 'Launcher (meta / Mod+D)')}</label>
              <input
                type="text"
                value={umbriel.general.menu}
                onChange={(e) => {
                  const nextMenu = e.target.value;
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    general: { ...prev.general, menu: nextMenu },
                    keybinds: prev.keybinds.map((b) =>
                      (b.chord === 'Mod+D' || b.chord === 'Mod+Space') && b.action.startsWith('spawn ')
                        ? { ...b, action: `spawn ${nextMenu}` }
                        : b
                    ),
                  }));
                }}
                placeholder="fuzzel / wofi --show drun"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className={labelClass}>{tr(lang, 'Шрифт', 'Font')}</label>
                <input
                  type="text"
                  value={umbriel.general.font}
                  onChange={(e) =>
                    onUpdateUmbriel((prev) => ({ ...prev, general: { ...prev.general, font: e.target.value } }))
                  }
                  className={inputClass}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-2 border-t border-slate-800/70">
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
            <p className="text-[11px] text-slate-500">
              {tr(lang, 'Дополнительные файлы пока не добавлены.', 'No optional includes configured yet.')}
            </p>
          ) : (
            <div className="space-y-1.5">
              {umbriel.includes.optionalFiles.map((file, idx) => (
                <div
                  key={`${file}-${idx}`}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#0B0F17] border border-slate-800 font-mono text-xs text-slate-200"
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
                    className="text-slate-500 hover:text-rose-400"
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

  // ==================== 2. APPEARANCE & FX ====================
  if (section === 'appearance') {
    const animKeys: Array<{ key: keyof Omit<UmbrielConfigModel['animation'], 'enabled'>; label: string }> = [
      { key: 'windowsIn', label: 'windows_in' },
      { key: 'windowsOut', label: 'windows_out' },
      { key: 'windowsMove', label: 'windows_move' },
      { key: 'windowsResize', label: 'windows_resize' },
      { key: 'workspaces', label: 'workspaces' },
      { key: 'overview', label: 'overview' },
    ];

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Оформление, тени, blur и анимации', 'Appearance, Shadows, Blur & Animations')}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {tr(
              lang,
              'Двойные рамки, скругления smooth/circular, [appearance.shadow], [appearance.blur] и [animation].',
              'Double borders, smooth/circular corners, [appearance.shadow], [appearance.blur], and [animation].'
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
                  className="p-3 rounded-lg border border-slate-800 hover:border-sky-400/60 bg-[#0B0F17] text-left transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{copy.name}</span>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      {[preset.wallpaper, preset.barColors.background, preset.colors.border.focused, preset.barColors.urgentBg].map((c, i) => (
                        <span
                          key={i}
                          className="w-3 h-3 rounded-[3px] border border-slate-700"
                          style={{ backgroundColor: stripHexAlpha(c) }}
                        />
                      ))}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{copy.description}</p>
                </button>
              );
            })}
          </div>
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
              <label className={labelClass}>corner_shape</label>
              <select
                value={umbriel.appearance.cornerShape}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    appearance: { ...prev.appearance, cornerShape: e.target.value as UmbrielCornerShape },
                  }))
                }
                className={selectClass}
              >
                <option value="smooth">smooth (squircle)</option>
                <option value="circular">circular</option>
              </select>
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
              label="overview.background"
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
              label="overview.accent"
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
                <label className="text-[11px] text-slate-400">softness</label>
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
                <label className="text-[11px] text-slate-400">offset_x</label>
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
                <label className="text-[11px] text-slate-400">offset_y</label>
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
                <label className="text-[11px] text-slate-400">passes</label>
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
                <label className="text-[11px] text-slate-400">radius</label>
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
                <label className="text-[11px] text-slate-400">noise</label>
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

        {/* Animations */}
        <div className={cardClass}>
          <ToggleRow
            label={tr(lang, 'Анимации ([animation])', 'Animations ([animation])')}
            hint={tr(lang, 'Переходы окон, воркспейсов и режима обзора', 'Window, workspace, and overview transitions')}
            checked={umbriel.animation.enabled}
            onChange={(checked) =>
              onUpdateUmbriel((prev) => ({
                ...prev,
                animation: { ...prev.animation, enabled: checked },
              }))
            }
          />
          <div className="divide-y divide-slate-800/70">
            {animKeys.map(({ key, label }) => {
              const item: UmbrielAnimationItem = umbriel.animation[key];
              return (
                <div key={key} className="py-2 grid grid-cols-12 gap-2 items-center text-xs">
                  <label className="col-span-4 flex items-center gap-2 font-mono text-slate-200 cursor-pointer">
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
                      className="accent-sky-400"
                    />
                    <span className="truncate">{label}</span>
                  </label>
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
                    className="col-span-3 px-2 py-1 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded text-slate-100"
                  >
                    {ANIM_STYLES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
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
                    className="col-span-2 px-2 py-1 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded text-slate-100"
                  />
                  <input
                    type="text"
                    value={item.curve}
                    onChange={(e) =>
                      onUpdateUmbriel((prev) => ({
                        ...prev,
                        animation: {
                          ...prev.animation,
                          [key]: { ...item, curve: e.target.value },
                        },
                      }))
                    }
                    className="col-span-3 px-2 py-1 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded text-slate-100"
                  />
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
          <p className="text-xs text-slate-400 mt-0.5">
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
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                }`}
              >
                {out.name}
              </button>
            ))}
          </div>

          {activeOutput && (
            <div className="space-y-3 pt-2 border-t border-slate-800/70">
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
                  <input
                    type="text"
                    value={activeOutput.resolution}
                    onChange={(e) => updateActiveOutput({ resolution: e.target.value })}
                    placeholder="2560x1440"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>{tr(lang, 'Частота (Гц)', 'Refresh (Hz)')}</label>
                  <input
                    type="text"
                    value={activeOutput.refreshRate}
                    onChange={(e) => updateActiveOutput({ refreshRate: e.target.value })}
                    placeholder="144"
                    className={inputClass}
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
                    className="px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 border border-slate-800 rounded-lg shrink-0"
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
              <input
                type="text"
                value={umbriel.input.keyboard.layout}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    input: { ...prev.input, keyboard: { ...prev.input.keyboard, layout: e.target.value } },
                  }))
                }
                placeholder="us,ru"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>options</label>
              <input
                type="text"
                value={umbriel.input.keyboard.options}
                onChange={(e) =>
                  onUpdateUmbriel((prev) => ({
                    ...prev,
                    input: { ...prev.input, keyboard: { ...prev.input.keyboard, options: e.target.value } },
                  }))
                }
                placeholder="grp:alt_shift_toggle"
                className={inputClass}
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
            <div key={dev.id} className="p-3 rounded-lg bg-[#0B0F17] border border-slate-800 space-y-2.5">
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
                  className="p-2 text-slate-500 hover:text-rose-400"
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
                <ToggleRow label="dwt" checked={dev.dwt} onChange={(v) => updateDevice(dev.id, { dwt: v })} />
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

    return (
      <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              {tr(lang, 'Горячие клавиши ([keybinds])', 'Keybindings ([keybinds])')}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {tr(lang, 'Добавить связку', 'Add Keybind')}
          </button>
        </div>

        {/* Quick Umbriel Action Presets */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_KEYBIND_PRESETS.map((p) => (
              <button
                key={`${p.chord}-${p.action}`}
                type="button"
                onClick={() => addBind(p.chord, p.action)}
                className="px-2.5 py-1 text-[11px] font-mono rounded-md border border-slate-800 bg-[#090D14] text-slate-300 hover:border-sky-400/60 hover:text-sky-300 transition-colors"
              >
                + {p.chord} ({tr(lang, p.ru, p.en)})
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-slate-400">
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
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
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
              className="p-2.5 rounded-lg border border-slate-800/80 bg-[#090D14] grid grid-cols-12 gap-2 items-center"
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
                className="col-span-4 px-2.5 py-1.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded text-sky-300 focus:outline-none focus:border-sky-400"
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
                className="col-span-6 px-2.5 py-1.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded text-slate-100 focus:outline-none focus:border-sky-400"
              />
              <label
                title={tr(lang, 'Повтор при удержании', 'Repeat while held')}
                className="col-span-1 flex items-center justify-center text-[10px] text-slate-400 gap-1 cursor-pointer"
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
                className="col-span-1 flex justify-end text-slate-500 hover:text-rose-400"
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
          <p className="text-xs text-slate-400 mt-0.5">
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
                className="px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-800 bg-[#0B0F17] text-slate-200 hover:border-sky-400/60"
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

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/70">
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
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0B0F17] border border-slate-800 text-xs font-mono text-slate-200"
                  >
                    <span>{mod}</span>
                    <button type="button" onClick={() => moveModule(zone.key, idx, -1)} className="text-slate-500 hover:text-sky-300">
                      <ArrowUp className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => moveModule(zone.key, idx, 1)} className="text-slate-500 hover:text-sky-300">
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
                      className="text-slate-500 hover:text-rose-400"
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
                  className="px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-slate-100 truncate">{m.label}</div>
                    <div className="text-[11px] text-slate-400 truncate">{desc}</div>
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
        <p className="text-xs text-slate-400 mt-0.5">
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
            className="px-3 py-2 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg shrink-0"
          >
            {tr(lang, 'Добавить', 'Add')}
          </button>
        </div>

        <div className="space-y-1.5">
          {umbriel.general.autostart.map((cmd, idx) => (
            <div
              key={`${cmd}-${idx}`}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0B0F17] border border-slate-800"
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
                className="text-slate-500 hover:text-rose-400 shrink-0"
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
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {tr(lang, 'Добавить правило', 'Add Rule')}
          </button>
        </div>

        <div className="space-y-3">
          {umbriel.windowRules.map((rule) => (
            <div key={rule.id} className="p-3 rounded-lg bg-[#0B0F17] border border-slate-800 space-y-2.5">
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
                  className="p-2 text-slate-500 hover:text-rose-400 shrink-0"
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
                  <label className="text-[11px] text-slate-400">workspace</label>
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
                  <label className="text-[11px] text-slate-400">opacity</label>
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
                  <label className="text-[11px] text-slate-400">corner_radius</label>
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
                  <label className="text-[11px] text-slate-400">border_width</label>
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

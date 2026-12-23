import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Palette,
  Plus,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import { UmbrielConfigModel } from '../umbriel/types';
import {
  EcosystemSettings,
  generateAlacrittyToml,
  generateFootIni,
  generateKittyConf,
  SystemPalette,
} from '../ecosystem/ecosystemEngine';
import { AppLang, tr } from '../i18n/translations';
import { SmartInput } from './SmartInput';

type TerminalTab = 'emulator' | 'shell' | 'fastfetch' | 'starship';
type ShellKind = 'fish' | 'zsh';
type PromptKind = 'starship' | 'minimal' | 'pure' | 'p10k';
type StarshipStyle = 'minimal' | 'powerline' | 'pastel';

interface ShellAlias {
  id: string;
  name: string;
  command: string;
  enabled: boolean;
}

interface TerminalSuitePrefs {
  shell: ShellKind;
  prompt: PromptKind;
  disableGreeting: boolean;
  autosuggestions: boolean;
  syntaxHighlight: boolean;
  historySize: number;
  runFastfetchOnStart: boolean;
  aliases: ShellAlias[];
  ffLogoType: 'auto' | 'small' | 'none' | 'custom';
  ffLogoName: string;
  ffSeparator: string;
  ffAccentSync: boolean;
  ffAccentCustom: string;
  ffModules: string[];
  starshipStyle: StarshipStyle;
  starshipTruncateDir: number;
  starshipShowGit: boolean;
  starshipShowCmdDuration: boolean;
  starshipAccentSync: boolean;
  starshipAccentCustom: string;
}

const STORAGE_KEY_TERMINAL_PREFS = 'umbrielconfigurer_terminal_prefs_v1';

const ALL_FASTFETCH_MODULES: Array<{ id: string; label: string; sample: string }> = [
  { id: 'os', label: 'OS', sample: 'CachyOS Linux x86_64' },
  { id: 'kernel', label: 'Kernel', sample: '6.13.4-cachyos' },
  { id: 'uptime', label: 'Uptime', sample: '2h 14m' },
  { id: 'packages', label: 'Packages', sample: '942 (pacman)' },
  { id: 'shell', label: 'Shell', sample: 'fish 3.7.1' },
  { id: 'wm', label: 'WM', sample: 'UmbrielWM (Wayland)' },
  { id: 'terminal', label: 'Terminal', sample: 'foot' },
  { id: 'cpu', label: 'CPU', sample: 'AMD Ryzen 7 7840U' },
  { id: 'gpu', label: 'GPU', sample: 'Radeon 780M Graphics' },
  { id: 'memory', label: 'Memory', sample: '4.12 GiB / 31.18 GiB' },
  { id: 'disk', label: 'Disk', sample: '86.4 GiB / 512.0 GiB' },
  { id: 'battery', label: 'Battery', sample: '84% [Discharging]' },
  { id: 'colors', label: 'Colors', sample: 'palette' },
];

const DEFAULT_PREFS: TerminalSuitePrefs = {
  shell: 'fish',
  prompt: 'starship',
  disableGreeting: true,
  autosuggestions: true,
  syntaxHighlight: true,
  historySize: 20000,
  runFastfetchOnStart: true,
  aliases: [
    { id: 'al-ll', name: 'll', command: 'ls -lh --color=auto', enabled: true },
    { id: 'al-la', name: 'la', command: 'ls -lha --color=auto', enabled: true },
    { id: 'al-up', name: 'update', command: 'sudo pacman -Syu', enabled: true },
    { id: 'al-ff', name: 'ff', command: 'fastfetch', enabled: true },
    { id: 'al-uc', name: 'uconf', command: '$EDITOR ~/.config/umbriel/config.toml', enabled: false },
  ],
  ffLogoType: 'small',
  ffLogoName: 'cachyos',
  ffSeparator: ' → ',
  ffAccentSync: true,
  ffAccentCustom: '#38BDF8',
  ffModules: ['os', 'kernel', 'uptime', 'packages', 'shell', 'wm', 'terminal', 'cpu', 'memory', 'battery', 'colors'],
  starshipStyle: 'minimal',
  starshipTruncateDir: 3,
  starshipShowGit: true,
  starshipShowCmdDuration: true,
  starshipAccentSync: true,
  starshipAccentCustom: '#38BDF8',
};

function loadTerminalPrefs(): TerminalSuitePrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TERMINAL_PREFS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TerminalSuitePrefs>;
      return {
        ...DEFAULT_PREFS,
        ...parsed,
        aliases: Array.isArray(parsed.aliases) ? parsed.aliases : DEFAULT_PREFS.aliases,
        ffModules: Array.isArray(parsed.ffModules) ? parsed.ffModules : DEFAULT_PREFS.ffModules,
      };
    }
  } catch {
    // Ignore invalid stored preferences
  }
  return DEFAULT_PREFS;
}

function generateFishConfig(p: TerminalSuitePrefs): string {
  const lines: string[] = [
    '# Fish configuration (~/.config/fish/config.fish)',
    '',
  ];
  if (p.disableGreeting) {
    lines.push('set -g fish_greeting ""');
  }
  lines.push(`set -gx HISTSIZE ${p.historySize}`);
  lines.push(`set -gx fish_autosuggestion_enabled ${p.autosuggestions ? 1 : 0}`);
  lines.push('');
  lines.push('if status is-interactive');
  if (p.runFastfetchOnStart) {
    lines.push('    command -v fastfetch >/dev/null && fastfetch');
  }
  if (p.prompt === 'starship') {
    lines.push('    command -v starship >/dev/null && starship init fish | source');
  } else if (p.prompt === 'pure') {
    lines.push('    # pure/tide prompt (install via fisher)');
  } else if (p.prompt === 'minimal') {
    lines.push('    function fish_prompt');
    lines.push('        set_color cyan; echo -n (prompt_pwd); set_color normal; echo -n " ❯ "');
    lines.push('    end');
  }
  lines.push('');
  for (const a of p.aliases.filter((x) => x.enabled && x.name.trim() && x.command.trim())) {
    lines.push(`    alias ${a.name.trim()}="${a.command.replace(/"/g, '\\"')}"`);
  }
  lines.push('end', '');
  return lines.join('\n');
}

function generateZshConfig(p: TerminalSuitePrefs): string {
  const lines: string[] = [
    '# Zsh configuration (~/.zshrc)',
    '',
    `HISTSIZE=${p.historySize}`,
    `SAVEHIST=${p.historySize}`,
    'HISTFILE=~/.zsh_history',
    'setopt SHARE_HISTORY HIST_IGNORE_DUPS AUTO_CD',
    '',
    'autoload -Uz compinit && compinit',
    '',
  ];
  if (p.autosuggestions) {
    lines.push('[ -f /usr/share/zsh/plugins/zsh-autosuggestions/zsh-autosuggestions.zsh ] && source /usr/share/zsh/plugins/zsh-autosuggestions/zsh-autosuggestions.zsh');
  }
  if (p.syntaxHighlight) {
    lines.push('[ -f /usr/share/zsh/plugins/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh ] && source /usr/share/zsh/plugins/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh');
  }
  if (p.autosuggestions || p.syntaxHighlight) lines.push('');
  if (p.runFastfetchOnStart) {
    lines.push('command -v fastfetch >/dev/null && fastfetch');
  }
  if (p.prompt === 'starship') {
    lines.push('command -v starship >/dev/null && eval "$(starship init zsh)"');
  } else if (p.prompt === 'p10k') {
    lines.push('[ -f /usr/share/zsh-theme-powerlevel10k/powerlevel10k.zsh-theme ] && source /usr/share/zsh-theme-powerlevel10k/powerlevel10k.zsh-theme');
  } else if (p.prompt === 'minimal') {
    lines.push('PROMPT="%F{cyan}%~%f ❯ "');
  }
  lines.push('');
  for (const a of p.aliases.filter((x) => x.enabled && x.name.trim() && x.command.trim())) {
    lines.push(`alias ${a.name.trim()}="${a.command.replace(/"/g, '\\"')}"`);
  }
  lines.push('');
  return lines.join('\n');
}

function generateFastfetchJsonc(p: TerminalSuitePrefs, palette: SystemPalette): string {
  const accent = p.ffAccentSync ? palette.accent : p.ffAccentCustom;
  const logo: Record<string, unknown> =
    p.ffLogoType === 'none'
      ? { type: 'none' }
      : p.ffLogoType === 'small'
      ? { type: 'small', source: p.ffLogoName.trim() || undefined }
      : p.ffLogoType === 'custom'
      ? { source: p.ffLogoName.trim() || 'arch' }
      : { type: 'auto' };

  const obj = {
    $schema: 'https://github.com/fastfetch-cli/fastfetch/raw/dev/doc/json_schema.json',
    logo,
    display: {
      separator: p.ffSeparator,
      color: {
        keys: accent,
        title: accent,
      },
    },
    modules: ['title', 'separator', ...p.ffModules],
  };
  return JSON.stringify(obj, null, 2) + '\n';
}

function generateStarshipToml(p: TerminalSuitePrefs, palette: SystemPalette): string {
  const accent = p.starshipAccentSync ? palette.accent : p.starshipAccentCustom;
  const format =
    p.starshipStyle === 'powerline'
      ? `[](${accent})$directory[](fg:${accent} bg:#1e293b)$git_branch$git_status[](fg:#1e293b)$cmd_duration$line_break$character`
      : p.starshipStyle === 'pastel'
      ? `$directory$git_branch$git_status$cmd_duration$line_break$character`
      : `$directory$git_branch$git_status$cmd_duration$character`;

  return [
    '# Starship prompt (~/.config/starship.toml)',
    `format = "${format}"`,
    'add_newline = false',
    '',
    '[character]',
    `success_symbol = "[❯](bold ${accent})"`,
    `error_symbol = "[❯](bold ${palette.urgent})"`,
    '',
    '[directory]',
    `style = "bold ${accent}"`,
    `truncation_length = ${p.starshipTruncateDir}`,
    'truncate_to_repo = true',
    '',
    '[git_branch]',
    `disabled = ${!p.starshipShowGit}`,
    'symbol = " "',
    '',
    '[git_status]',
    `disabled = ${!p.starshipShowGit}`,
    '',
    '[cmd_duration]',
    `disabled = ${!p.starshipShowCmdDuration}`,
    'min_time = 2000',
    '',
  ].join('\n');
}

interface TerminalConfigSectionProps {
  umbriel: UmbrielConfigModel;
  ecosystem: EcosystemSettings;
  palette: SystemPalette;
  onUpdateUmbriel: (updater: (prev: UmbrielConfigModel) => UmbrielConfigModel) => void;
  onUpdateEcosystem: (updater: (prev: EcosystemSettings) => EcosystemSettings) => void;
  lang?: AppLang;
}

const inputClass =
  'w-full px-3 py-2 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const selectClass =
  'w-full px-2.5 py-2 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-300 mb-1.5';
const cardClass = 'p-4 rounded-xl border border-outline bg-container space-y-3';

export const TerminalConfigSection: React.FC<TerminalConfigSectionProps> = ({
  umbriel,
  ecosystem,
  palette,
  onUpdateUmbriel,
  onUpdateEcosystem,
  lang = 'ru',
}) => {
  const [tab, setTab] = useState<TerminalTab>('emulator');
  const [prefs, setPrefs] = useState<TerminalSuitePrefs>(() => loadTerminalPrefs());
  const [newAliasName, setNewAliasName] = useState('');
  const [newAliasCmd, setNewAliasCmd] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TERMINAL_PREFS, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const termApp = ecosystem.terminalApp;
  const isPrimaryTerm = umbriel.general.term.trim().toLowerCase() === termApp;

  const termConfig = useMemo(() => {
    if (termApp === 'alacritty') {
      return {
        path: '~/.config/alacritty/alacritty.toml',
        filename: 'alacritty.toml',
        content: generateAlacrittyToml(palette, ecosystem),
      };
    }
    if (termApp === 'kitty') {
      return {
        path: '~/.config/kitty/kitty.conf',
        filename: 'kitty.conf',
        content: generateKittyConf(palette, ecosystem),
      };
    }
    return {
      path: '~/.config/foot/foot.ini',
      filename: 'foot.ini',
      content: generateFootIni(palette, ecosystem),
    };
  }, [termApp, palette, ecosystem]);

  const shellConfig = useMemo(
    () =>
      prefs.shell === 'fish'
        ? { path: '~/.config/fish/config.fish', filename: 'config.fish', content: generateFishConfig(prefs) }
        : { path: '~/.zshrc', filename: '.zshrc', content: generateZshConfig(prefs) },
    [prefs]
  );

  const ffConfig = useMemo(
    () => ({
      path: '~/.config/fastfetch/config.jsonc',
      filename: 'config.jsonc',
      content: generateFastfetchJsonc(prefs, palette),
    }),
    [prefs, palette]
  );

  const starshipConfig = useMemo(
    () => ({
      path: '~/.config/starship.toml',
      filename: 'starship.toml',
      content: generateStarshipToml(prefs, palette),
    }),
    [prefs, palette]
  );

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const setPrimaryTerminal = (next: 'alacritty' | 'foot' | 'kitty') => {
    onUpdateEcosystem((prev) => ({ ...prev, terminalApp: next }));
    onUpdateUmbriel((prev) => ({
      ...prev,
      general: { ...prev.general, term: next },
      keybinds: prev.keybinds.map((b) =>
        b.chord === 'Mod+Return' ? { ...b, action: `spawn ${next}` } : b
      ),
    }));
  };

  const renderOutput = (id: string, pathHint: string, filename: string, content: string) => (
    <div className="rounded-xl border border-outline bg-canvas overflow-hidden">
      <div className="px-3 py-2 border-b border-outline flex items-center justify-between gap-2 bg-surface/60">
        <span className="font-mono text-[11px] text-slate-300 truncate">{pathHint}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => copyText(id, content)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded-md border border-outline bg-container text-slate-200 hover:border-sky-400/50"
          >
            {copiedId === id ? (
              <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="w-3 h-3" aria-hidden="true" />
            )}
            {copiedId === id ? tr(lang, 'Скопировано', 'Copied') : tr(lang, 'Копировать', 'Copy')}
          </button>
          <button
            type="button"
            onClick={() => downloadFile(filename, content)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded-md border border-outline bg-container text-slate-200 hover:border-sky-400/50"
          >
            <Download className="w-3 h-3" aria-hidden="true" />
            {tr(lang, 'Скачать', 'Download')}
          </button>
        </div>
      </div>
      <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto max-h-64 leading-relaxed">
        {content}
      </pre>
    </div>
  );

  const tabs: Array<{ id: TerminalTab; label: string }> = [
    { id: 'emulator', label: tr(lang, 'Терминал', 'Emulator') },
    { id: 'shell', label: 'Fish / Zsh' },
    { id: 'fastfetch', label: 'Fastfetch' },
    { id: 'starship', label: 'Starship' },
  ];

  const ffAccent = prefs.ffAccentSync ? palette.accent : prefs.ffAccentCustom;

  return (
    <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {tr(lang, 'Терминал и оболочка', 'Terminal & Shell Suite')}
          </h2>
          <p className="text-xs text-on-muted mt-0.5">
            {tr(
              lang,
              'Выбор эмулятора, оформление, Fish / Zsh, Fastfetch и Starship в одном разделе.',
              'Terminal emulator, styling, Fish / Zsh, Fastfetch, and Starship in one place.'
            )}
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-outline bg-container p-0.5 text-xs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-primary/15 text-primary font-medium'
                  : 'text-on-muted hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== TAB 1: TERMINAL EMULATOR ===== */}
      {tab === 'emulator' && (
        <div className="space-y-4">
          <div className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Terminal className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>{tr(lang, 'Выбор терминала', 'Select Emulator')}</span>
              </div>
              <button
                type="button"
                onClick={() => setPrimaryTerminal(termApp)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors ${
                  isPrimaryTerm
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-sky-400/50 bg-sky-400/15 text-sky-200 hover:bg-sky-400/25'
                }`}
              >
                {isPrimaryTerm
                  ? tr(lang, `Основной в Umbriel (${termApp})`, `Primary in Umbriel (${termApp})`)
                  : tr(lang, `Сделать основным (${termApp})`, `Set as primary (${termApp})`)}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([
                { id: 'foot', title: 'Foot', descRu: 'Ультралёгкий Wayland (~8 МБ)', descEn: 'Ultra-light Wayland (~8 MB)' },
                { id: 'kitty', title: 'Kitty', descRu: 'GPU, вкладки и картинки', descEn: 'GPU, tabs & images' },
                { id: 'alacritty', title: 'Alacritty', descRu: 'Быстрый GPU (TOML)', descEn: 'Fast GPU (TOML)' },
              ] as const).map((item) => {
                const active = termApp === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPrimaryTerminal(item.id)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                        : 'border-outline bg-canvas text-slate-300 hover:border-outline-strong'
                    }`}
                  >
                    <div className="text-xs font-mono font-semibold">{item.title}</div>
                    <div className="text-[11px] text-on-muted mt-0.5">
                      {tr(lang, item.descRu, item.descEn)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Palette className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>{tr(lang, 'Внешний вид терминала', 'Appearance')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className={labelClass}>
                  {tr(lang, `Прозрачность: ${Math.round(ecosystem.terminalOpacity * 100)}%`, `Opacity: ${Math.round(ecosystem.terminalOpacity * 100)}%`)}
                </label>
                <input
                  type="range"
                  min={55}
                  max={100}
                  value={Math.round(ecosystem.terminalOpacity * 100)}
                  onChange={(e) =>
                    onUpdateEcosystem((prev) => ({
                      ...prev,
                      terminalOpacity: Number(e.target.value) / 100,
                    }))
                  }
                  className="w-full accent-sky-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className={labelClass}>
                  {tr(lang, `Отступы (padding): ${ecosystem.terminalPadding}px`, `Padding: ${ecosystem.terminalPadding}px`)}
                </label>
                <input
                  type="range"
                  min={0}
                  max={32}
                  value={ecosystem.terminalPadding}
                  onChange={(e) =>
                    onUpdateEcosystem((prev) => ({
                      ...prev,
                      terminalPadding: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <label className={labelClass}>{tr(lang, 'Цветовой режим', 'Color mode')}</label>
                <select
                  value={ecosystem.colorMode}
                  onChange={(e) =>
                    onUpdateEcosystem((prev) => ({
                      ...prev,
                      colorMode: e.target.value as EcosystemSettings['colorMode'],
                    }))
                  }
                  className={selectClass}
                >
                  <option value="auto">auto (Umbriel / Noctalia)</option>
                  <option value="dark">dark</option>
                  <option value="light">light</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>{tr(lang, 'Форма курсора', 'Cursor shape')}</label>
                <select
                  value={ecosystem.terminalCursorStyle ?? 'Block'}
                  onChange={(e) =>
                    onUpdateEcosystem((prev) => ({
                      ...prev,
                      terminalCursorStyle: e.target.value as 'Block' | 'Underline' | 'Beam',
                    }))
                  }
                  className={selectClass}
                >
                  <option value="Block">Block</option>
                  <option value="Beam">Beam |</option>
                  <option value="Underline">Underline _</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>{tr(lang, 'Мигание курсора', 'Cursor blink')}</label>
                <select
                  value={ecosystem.terminalCursorBlink ?? 'On'}
                  onChange={(e) =>
                    onUpdateEcosystem((prev) => ({
                      ...prev,
                      terminalCursorBlink: e.target.value as 'On' | 'Off' | 'Always',
                    }))
                  }
                  className={selectClass}
                >
                  <option value="On">On</option>
                  <option value="Off">Off</option>
                  {termApp !== 'foot' && <option value="Always">Always</option>}
                </select>
              </div>

              <div>
                <label className={labelClass}>{tr(lang, 'История (scrollback)', 'Scrollback lines')}</label>
                <SmartInput
                  id="term-hub-scrollback"
                  type="number"
                  min={1000}
                  max={100000}
                  step={1000}
                  compact
                  lang={lang}
                  value={ecosystem.terminalScrollback ?? 10000}
                  placeholder="10000"
                  options={['2000', '5000', '10000', '20000', '50000']}
                  onCommit={(raw) =>
                    onUpdateEcosystem((prev) => ({
                      ...prev,
                      terminalScrollback: Math.max(500, Number(raw) || 10000),
                    }))
                  }
                  onAutoDetect={() => 10000}
                  className={inputClass}
                />
              </div>

              {(termApp === 'alacritty' || termApp === 'kitty') && (
                <div>
                  <label className={labelClass}>{tr(lang, 'Рамки (decorations)', 'Decorations')}</label>
                  <select
                    value={ecosystem.terminalDecorations ?? 'None'}
                    onChange={(e) =>
                      onUpdateEcosystem((prev) => ({
                        ...prev,
                        terminalDecorations: e.target.value as 'None' | 'Full',
                      }))
                    }
                    className={selectClass}
                  >
                    <option value="None">None (для Umbriel)</option>
                    <option value="Full">Full (с заголовком)</option>
                  </select>
                </div>
              )}
            </div>

            {/* Live mini preview */}
            <div
              style={{
                backgroundColor: palette.bg,
                opacity: ecosystem.terminalOpacity,
                padding: `${Math.min(20, Math.max(8, ecosystem.terminalPadding))}px`,
                borderColor: palette.border,
                color: palette.fg,
                fontFamily: palette.fontFamily,
              }}
              className="rounded-lg border text-[11px] font-mono space-y-1 shadow-inner"
            >
              <div>
                <span style={{ color: palette.accent }}>~/config/umbriel</span>{' '}
                <span>❯</span>{' '}
                <span className="opacity-90">umbriel --version</span>
                <span
                  className="inline-block ml-1 align-middle"
                  style={{
                    backgroundColor: palette.accent,
                    width: ecosystem.terminalCursorStyle === 'Beam' ? '2px' : '7px',
                    height: ecosystem.terminalCursorStyle === 'Underline' ? '2px' : '12px',
                  }}
                />
              </div>
              <div style={{ color: palette.mutedFg }}>
                {termApp} · {palette.fontFamily} {palette.fontSize}pt · {prefs.shell}
              </div>
            </div>
          </div>

          {renderOutput('term-cfg', termConfig.path, termConfig.filename, termConfig.content)}
        </div>
      )}

      {/* ===== TAB 2: FISH / ZSH ===== */}
      {tab === 'shell' && (
        <div className="space-y-4">
          <div className={cardClass}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{tr(lang, 'Интерактивная оболочка', 'Interactive shell')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['fish', 'zsh'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        setPrefs((prev) => ({
                          ...prev,
                          shell: s,
                          prompt: prev.prompt === 'p10k' && s === 'fish' ? 'pure' : prev.prompt === 'pure' && s === 'zsh' ? 'p10k' : prev.prompt,
                        }))
                      }
                      className={`px-3 py-2 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                        prefs.shell === s
                          ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                          : 'border-outline bg-canvas text-slate-300 hover:border-outline-strong'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelClass}>{tr(lang, 'Стиль приглашения (prompt)', 'Prompt theme')}</label>
                <select
                  value={prefs.prompt}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, prompt: e.target.value as PromptKind }))}
                  className={selectClass}
                >
                  <option value="starship">starship (единый для fish/zsh)</option>
                  <option value="minimal">minimal (чистый ❯)</option>
                  {prefs.shell === 'fish' ? (
                    <option value="pure">pure / tide (fish)</option>
                  ) : (
                    <option value="p10k">powerlevel10k (zsh)</option>
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass}>{tr(lang, 'Размер истории (HISTSIZE)', 'History size')}</label>
                <input
                  type="number"
                  min={1000}
                  max={200000}
                  step={1000}
                  value={prefs.historySize}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, historySize: Math.max(1000, Number(e.target.value) || 10000) }))}
                  className={inputClass}
                />
              </div>

              <div className="flex items-end pb-1">
                <div className="text-[11px] font-mono text-on-muted truncate">
                  chsh -s $(which {prefs.shell})
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-2 border-t border-outline">
              {prefs.shell === 'fish' && (
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.disableGreeting}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, disableGreeting: e.target.checked }))}
                    className="accent-sky-400"
                  />
                  <span>{tr(lang, 'Убрать приветствие fish_greeting', 'Disable fish_greeting')}</span>
                </label>
              )}
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.autosuggestions}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, autosuggestions: e.target.checked }))}
                  className="accent-sky-400"
                />
                <span>{tr(lang, 'Автодополнение (autosuggestions)', 'Autosuggestions')}</span>
              </label>
              {prefs.shell === 'zsh' && (
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.syntaxHighlight}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, syntaxHighlight: e.target.checked }))}
                    className="accent-sky-400"
                  />
                  <span>{tr(lang, 'Подсветка синтаксиса', 'Syntax highlighting')}</span>
                </label>
              )}
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.runFastfetchOnStart}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, runFastfetchOnStart: e.target.checked }))}
                  className="accent-sky-400"
                />
                <span>{tr(lang, 'Запускать fastfetch при старте', 'Run fastfetch on startup')}</span>
              </label>
            </div>
          </div>

          <div className={cardClass}>
            <div className="text-xs font-semibold text-slate-200">
              {tr(lang, 'Алиасы', 'Aliases')}
            </div>
            <div className="space-y-1.5">
              {prefs.aliases.map((al) => (
                <div key={al.id} className="flex items-center gap-2 p-2 rounded-lg bg-canvas border border-outline">
                  <input
                    type="checkbox"
                    checked={al.enabled}
                    onChange={(e) =>
                      setPrefs((prev) => ({
                        ...prev,
                        aliases: prev.aliases.map((x) => (x.id === al.id ? { ...x, enabled: e.target.checked } : x)),
                      }))
                    }
                    className="accent-sky-400 shrink-0"
                  />
                  <span className="font-mono text-xs text-sky-300 w-20 shrink-0 truncate">{al.name}</span>
                  <span className="font-mono text-[11px] text-slate-300 flex-1 truncate">{al.command}</span>
                  <button
                    type="button"
                    aria-label="Remove alias"
                    onClick={() =>
                      setPrefs((prev) => ({ ...prev, aliases: prev.aliases.filter((x) => x.id !== al.id) }))
                    }
                    className="p-1 text-on-muted hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap sm:flex-nowrap gap-2 pt-1">
              <input
                type="text"
                value={newAliasName}
                onChange={(e) => setNewAliasName(e.target.value)}
                placeholder="gs"
                className={`${inputClass} sm:w-28`}
              />
              <input
                type="text"
                value={newAliasCmd}
                onChange={(e) => setNewAliasCmd(e.target.value)}
                placeholder="git status"
                className={`${inputClass} flex-1`}
              />
              <button
                type="button"
                onClick={() => {
                  if (!newAliasName.trim() || !newAliasCmd.trim()) return;
                  setPrefs((prev) => ({
                    ...prev,
                    aliases: [
                      ...prev.aliases,
                      { id: `al-${Date.now()}`, name: newAliasName.trim(), command: newAliasCmd.trim(), enabled: true },
                    ],
                  }));
                  setNewAliasName('');
                  setNewAliasCmd('');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-400/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                {tr(lang, 'Добавить', 'Add')}
              </button>
            </div>
          </div>

          {renderOutput('shell-cfg', shellConfig.path, shellConfig.filename, shellConfig.content)}
        </div>
      )}

      {/* ===== TAB 3: FASTFETCH ===== */}
      {tab === 'fastfetch' && (
        <div className="space-y-4">
          <div className={cardClass}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{tr(lang, 'Тип логотипа', 'Logo type')}</label>
                <select
                  value={prefs.ffLogoType}
                  onChange={(e) =>
                    setPrefs((prev) => ({ ...prev, ffLogoType: e.target.value as TerminalSuitePrefs['ffLogoType'] }))
                  }
                  className={selectClass}
                >
                  <option value="small">small (компактный)</option>
                  <option value="auto">auto (полный)</option>
                  <option value="custom">custom (по имени дистрибутива)</option>
                  <option value="none">none (без лого)</option>
                </select>
              </div>
              {prefs.ffLogoType !== 'none' && prefs.ffLogoType !== 'auto' && (
                <div>
                  <label className={labelClass}>{tr(lang, 'Дистрибутив / имя лого', 'Logo source')}</label>
                  <SmartInput
                    id="ff-logo-name"
                    type="text"
                    compact
                    lang={lang}
                    value={prefs.ffLogoName}
                    placeholder="cachyos"
                    options={['cachyos', 'arch', 'nixos', 'fedora', 'debian', 'endeavouros']}
                    onCommit={(raw) => setPrefs((prev) => ({ ...prev, ffLogoName: raw.trim() || 'cachyos' }))}
                    onAutoDetect={() => 'cachyos'}
                    className={inputClass}
                  />
                </div>
              )}
              <div>
                <label className={labelClass}>{tr(lang, 'Разделитель', 'Separator')}</label>
                <select
                  value={prefs.ffSeparator}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, ffSeparator: e.target.value }))}
                  className={selectClass}
                >
                  <option value=" → ">→ (стрелка)</option>
                  <option value=" : ">: (двоеточие)</option>
                  <option value=" │ ">│ (линия)</option>
                  <option value=" ▸ ">▸ (маркер)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.ffAccentSync}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, ffAccentSync: e.target.checked }))}
                    className="accent-sky-400"
                  />
                  <span>{tr(lang, 'Цвет ключей из темы системы', 'Sync key color with theme')}</span>
                </label>
                {!prefs.ffAccentSync && (
                  <input
                    type="color"
                    value={prefs.ffAccentCustom}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, ffAccentCustom: e.target.value }))}
                    className="w-12 h-7 rounded border border-outline bg-canvas cursor-pointer"
                  />
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-outline">
              <div className="text-xs font-medium text-slate-300">{tr(lang, 'Модули Fastfetch', 'Modules')}</div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_FASTFETCH_MODULES.map((mod) => {
                  const enabled = prefs.ffModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() =>
                        setPrefs((prev) => ({
                          ...prev,
                          ffModules: enabled
                            ? prev.ffModules.filter((id) => id !== mod.id)
                            : [...prev.ffModules, mod.id],
                        }))
                      }
                      className={`px-2.5 py-1 text-[11px] font-mono rounded-md border transition-colors ${
                        enabled
                          ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                          : 'border-outline bg-canvas text-on-muted hover:text-slate-200'
                      }`}
                    >
                      {mod.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fastfetch mini preview */}
            <div
              style={{ backgroundColor: palette.bg, borderColor: palette.border, color: palette.fg }}
              className="p-3 rounded-lg border font-mono text-[11px] flex gap-4 overflow-x-auto"
            >
              {prefs.ffLogoType !== 'none' && (
                <pre style={{ color: ffAccent }} className="leading-tight select-none shrink-0">
{`  /\\
 /  \\
/____\\
${prefs.ffLogoName.slice(0, 7)}`}
                </pre>
              )}
              <div className="space-y-0.5 min-w-0">
                <div style={{ color: ffAccent }} className="font-semibold">user@cachyos</div>
                <div className="opacity-40">──────────────</div>
                {ALL_FASTFETCH_MODULES.filter((m) => prefs.ffModules.includes(m.id)).map((m) =>
                  m.id === 'colors' ? (
                    <div key={m.id} className="flex gap-1 pt-1">
                      {['#38BDF8', '#818CF8', '#34D399', '#FBBF24', '#F87171', '#CBD5E1'].map((c) => (
                        <span key={c} style={{ backgroundColor: c }} className="w-3 h-3 rounded-sm inline-block" />
                      ))}
                    </div>
                  ) : (
                    <div key={m.id} className="whitespace-nowrap">
                      <span style={{ color: ffAccent }}>{m.label}</span>
                      <span className="opacity-60">{prefs.ffSeparator}</span>
                      <span>{m.sample}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {renderOutput('ff-cfg', ffConfig.path, ffConfig.filename, ffConfig.content)}
        </div>
      )}

      {/* ===== TAB 4: STARSHIP ===== */}
      {tab === 'starship' && (
        <div className="space-y-4">
          <div className={cardClass}>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>{tr(lang, 'Оформление строки Starship', 'Starship Prompt')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{tr(lang, 'Стиль', 'Preset style')}</label>
                <select
                  value={prefs.starshipStyle}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, starshipStyle: e.target.value as StarshipStyle }))}
                  className={selectClass}
                >
                  <option value="minimal">minimal (одна строка)</option>
                  <option value="powerline">powerline (сегменты)</option>
                  <option value="pastel">pastel (две строки)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>{tr(lang, 'Глубина пути (truncation_length)', 'Directory truncation')}</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={prefs.starshipTruncateDir}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, starshipTruncateDir: Math.max(1, Number(e.target.value) || 3) }))}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-5 pt-2 border-t border-outline">
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.starshipShowGit}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, starshipShowGit: e.target.checked }))}
                  className="accent-sky-400"
                />
                <span>Git branch & status</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.starshipShowCmdDuration}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, starshipShowCmdDuration: e.target.checked }))}
                  className="accent-sky-400"
                />
                <span>{tr(lang, 'Время выполнения (>2s)', 'Command duration (>2s)')}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.starshipAccentSync}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, starshipAccentSync: e.target.checked }))}
                  className="accent-sky-400"
                />
                <span>{tr(lang, 'Акцент из темы системы', 'Sync accent with theme')}</span>
              </label>
            </div>
          </div>

          {renderOutput('starship-cfg', starshipConfig.path, starshipConfig.filename, starshipConfig.content)}
        </div>
      )}
    </div>
  );
};

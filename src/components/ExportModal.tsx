import React, { useState } from 'react';
import { Check, Copy, Download, Layers, Terminal, X, Zap } from 'lucide-react';
import { ConfigBundle, ConfigFileId, GitRepoState, generateGitRestoreScript } from '../git/gitEngine';
import {
  EcosystemSettings,
  GeneratedEcosystemFile,
  SystemPalette,
  generateLowRamOptimizationScript,
} from '../ecosystem/ecosystemEngine';
import { serializeGreetdConfig } from '../noctalia/parser';
import { AppLang, tr } from '../i18n/translations';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  files: ConfigBundle;
  repo: GitRepoState;
  ecosystemFiles: GeneratedEcosystemFile[];
  palette: SystemPalette;
  ecosystem: EcosystemSettings;
  ultraMode?: boolean;
  onToggleUltraMode?: (enabled: boolean) => void;
  lang?: AppLang;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  files,
  repo,
  ecosystemFiles,
  palette,
  ecosystem,
  ultraMode = false,
  onToggleUltraMode,
  lang = 'ru',
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [scopeTab, setScopeTab] = useState<'core' | 'ecosystem'>('core');

  if (!open) return null;

  const downloadTextFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyText = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback ignored in restricted environments
    }
  };

  const fileItems: Array<{
    id: ConfigFileId;
    downloadName: string;
    pathHint: string;
  }> = [
    { id: 'umbriel/config.toml', downloadName: 'config.toml', pathHint: '~/.config/umbriel/config.toml' },
    { id: 'noctalia/config.toml', downloadName: 'noctalia-config.toml', pathHint: '~/.config/noctalia/config.toml' },
    { id: 'luciole/config.toml', downloadName: 'settings.toml', pathHint: '~/.config/luciole/settings.toml (или config.toml — базовый)' },
    { id: 'noctalia-greeter/greeter.toml', downloadName: 'greeter.toml', pathHint: '/var/lib/noctalia-greeter/greeter.toml' },
  ];

  const greetdConfig = serializeGreetdConfig();
  const logindPowerConfig = [
    '# /etc/systemd/logind.conf.d/10-power-key.conf',
    '# Передаёт короткое нажатие кнопки питания (XF86PowerOff) в Umbriel + Noctalia',
    '[Login]',
    'HandlePowerKey=ignore',
    'HandlePowerKeyLongPress=poweroff',
    '',
  ].join('\n');
  const gitScript = generateGitRestoreScript(repo);
  const unifiedScript = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '# Установка нативной экосистемы UmbrielWM + Noctalia Shell + Luciole + Greeter',
    'mkdir -p "$HOME/.config/umbriel" "$HOME/.config/noctalia" "$HOME/.config/luciole"',
    'cat <<\'__UMBRIEL_TOML__\' > "$HOME/.config/umbriel/config.toml"',
    files['umbriel/config.toml'],
    '__UMBRIEL_TOML__',
    'cat <<\'__NOCTALIA_TOML__\' > "$HOME/.config/noctalia/config.toml"',
    files['noctalia/config.toml'],
    '__NOCTALIA_TOML__',
    'cat <<\'__LUCIOLE_TOML__\' > "$HOME/.config/luciole/config.toml"',
    files['luciole/config.toml'],
    '__LUCIOLE_TOML__',
    'if command -v umbriel >/dev/null 2>&1; then umbriel config validate || true; fi',
    'echo "Готово! Для меню на физической кнопке питания выполните с sudo:"',
    'echo "  sudo install -Dm644 10-power-key.conf /etc/systemd/logind.conf.d/10-power-key.conf"',
    'echo "  systemd-analyze cat-config systemd/logind.conf | grep -E \"HandlePowerKey\""',
    'echo "  # Затем перезагрузите ноутбук (или выполните sudo systemctl restart systemd-logind)"',
    'echo "И для greeter / greetd:"',
    'echo "  sudo install -Dm644 greeter.toml /var/lib/noctalia-greeter/greeter.toml"',
    'echo "  sudo install -Dm644 greetd-config.toml /etc/greetd/config.toml"',
  ].join('\n');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl max-h-[92vh] sm:max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-xl border border-outline bg-surface shadow-2xl overflow-hidden pb-safe sm:pb-0">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-outline flex items-center justify-between shrink-0">
          <div>
            <h2 id="export-modal-title" className="text-base font-semibold text-slate-100">
              {tr(
                lang,
                'Экспорт экосистемы UmbrielWM + Noctalia',
                'Export UmbrielWM + Noctalia Ecosystem'
              )}
            </h2>
            <p className="text-xs text-on-muted mt-0.5">
              {tr(
                lang,
                'Скачайте отдельные файлы или единый скрипт установки для всей системы.',
                'Download individual dotfiles or a single unified installation script for your desktop.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, 'Закрыть окно экспорта', 'Close export modal')}
            className="p-1.5 text-on-muted hover:text-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scope Switcher */}
        <div className="px-4 sm:px-5 pt-3 flex items-center gap-1.5 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setScopeTab('core')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              scopeTab === 'core'
                ? 'bg-slate-800 text-sky-300'
                : 'text-on-muted hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            Umbriel + Noctalia ({fileItems.length})
          </button>
          <button
            type="button"
            onClick={() => setScopeTab('ecosystem')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              scopeTab === 'ecosystem'
                ? 'bg-slate-800 text-sky-300'
                : 'text-on-muted hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            {tr(lang, 'Единая экосистема', 'Unified Ecosystem')} ({ecosystemFiles.length})
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {scopeTab === 'core' ? (
            <div className="divide-y divide-slate-800/80 border border-outline rounded-lg bg-container">
              {fileItems.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-slate-100">{item.id}</div>
                    <div className="font-mono text-[11px] text-on-muted">{item.pathHint}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(item.id, files[item.id])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
                    >
                      {copiedId === item.id ? (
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
                    <button
                      type="button"
                      onClick={() => downloadTextFile(item.downloadName, files[item.id])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-400 hover:bg-sky-300 text-on-primary rounded-md transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tr(lang, 'Скачать', 'Download')}</span>
                    </button>
                  </div>
                </div>
              ))}
              <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-xs font-semibold text-slate-100">greetd/config.toml</div>
                  <div className="font-mono text-[11px] text-on-muted">/etc/greetd/config.toml (noctalia-greeter-session)</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyText('greetd', greetdConfig)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
                  >
                    {copiedId === 'greetd' ? (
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
                  <button
                    type="button"
                    onClick={() => downloadTextFile('greetd-config.toml', greetdConfig)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-400 hover:bg-sky-300 text-on-primary rounded-md transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{tr(lang, 'Скачать', 'Download')}</span>
                  </button>
                </div>
              </div>
              <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-xs font-semibold text-slate-100">logind/10-power-key.conf</div>
                  <div className="font-mono text-[11px] text-on-muted">
                    {tr(
                      lang,
                      '/etc/systemd/logind.conf.d/10-power-key.conf (меню питания по кнопке ноутбука)',
                      '/etc/systemd/logind.conf.d/10-power-key.conf (power button opens session menu)'
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyText('logind-power', logindPowerConfig)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
                  >
                    {copiedId === 'logind-power' ? (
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
                  <button
                    type="button"
                    onClick={() => downloadTextFile('10-power-key.conf', logindPowerConfig)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-400 hover:bg-sky-300 text-on-primary rounded-md transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{tr(lang, 'Скачать', 'Download')}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80 border border-outline rounded-lg bg-container">
              {ecosystemFiles.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-slate-100">{item.id}</div>
                    <div className="text-[11px] text-on-muted">
                      {item.appLabel} · <span className="font-mono">{item.pathHint}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(item.id, item.content)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition-colors"
                    >
                      {copiedId === item.id ? (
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
                    <button
                      type="button"
                      onClick={() => downloadTextFile(item.downloadName, item.content)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-400 hover:bg-sky-300 text-on-primary rounded-md transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tr(lang, 'Скачать', 'Download')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Unified Full-System Install Script */}
          <div className="p-4 rounded-lg border border-sky-500/30 bg-sky-500/5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 max-w-md">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                <Layers className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>
                  {tr(lang, 'Установить всю систему одним скриптом', 'Install Complete Stack in One Script')}
                </span>
              </div>
              <p className="text-[11px] text-on-muted">
                {tr(
                  lang,
                  'Запишет umbriel/config.toml, noctalia/config.toml, luciole/config.toml и подскажет установку greeter.toml + greetd.',
                  'Writes umbriel/config.toml, noctalia/config.toml, luciole/config.toml, and prints greeter.toml + greetd install steps.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadTextFile('install-unified-rice.sh', unifiedScript)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-on-primary rounded-lg transition-colors shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {tr(lang, 'Скачать install-unified-rice.sh', 'Download install-unified-rice.sh')}
            </button>
          </div>

          {/* Low-RAM Linux Optimization Toggle & Script */}
          <div className="p-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 max-w-md">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>
                    {tr(
                      lang,
                      'Ультра-оптимизированная система (конфиги + zram)',
                      'Ultra-Optimized System (configs + zram)'
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-on-muted">
                  {tr(
                    lang,
                    'Переключает экспорт между полными и сжатыми Low-RAM конфигами (foot, fuzzel, mako, без комментариев).',
                    'Switches exported files between standard and compacted Low-RAM configs (foot, fuzzel, mako, comment-free).'
                  )}
                </p>
              </div>
              {onToggleUltraMode && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={ultraMode}
                  aria-label={tr(
                    lang,
                    'Режим ультра-оптимизированной системы',
                    'Ultra-optimized system mode'
                  )}
                  data-testid="export-toggle-ultra-mode"
                  onClick={() => onToggleUltraMode(!ultraMode)}
                  className={`inline-flex items-center gap-2.5 px-3 min-h-[36px] rounded-lg border text-xs font-semibold transition-colors shrink-0 ${
                    ultraMode
                      ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300'
                      : 'bg-container border-outline-strong text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      ultraMode ? 'bg-emerald-400' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-slate-950 transition-transform ${
                        ultraMode ? 'translate-x-[18px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                  <span className="font-mono uppercase text-[11px] min-w-[26px] text-left">
                    {ultraMode ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}
            </div>
            <div className="pt-2 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-on-muted">
                {tr(
                  lang,
                  'Скрипт zram (zstd), vm.swappiness, лимит логов systemd и XWayland.',
                  'Script for zram (zstd), vm.swappiness, journald cap, and XWayland tips.'
                )}
              </p>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile('optimize-umbriel-lowram.sh', generateLowRamOptimizationScript())
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-400 hover:bg-emerald-300 text-on-primary rounded-lg transition-colors shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {tr(lang, 'Скачать optimize-umbriel-lowram.sh', 'Download optimize-umbriel-lowram.sh')}
              </button>
            </div>
          </div>

          {/* Git Fast-Import Script */}
          <div className="p-4 rounded-lg border border-outline bg-container flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 max-w-md">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                <Terminal className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>
                  {tr(
                    lang,
                    'Восстановить Git-репозиторий Umbriel + Noctalia',
                    'Restore Umbriel + Noctalia Git Repository'
                  )}
                </span>
              </div>
              <p className="text-[11px] text-on-muted">
                {tr(lang, 'Импортирует всю историю коммитов и ветки через', 'Imports full commit history and branches via')}{' '}
                <code className="text-slate-300">git fast-import</code>{' '}
                {tr(lang, 'в', 'into')} <code className="text-slate-300">~/.config</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadTextFile('restore-umbriel-git.sh', gitScript)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-white text-on-primary rounded-lg transition-colors shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {tr(lang, 'Скачать restore-umbriel-git.sh', 'Download restore-umbriel-git.sh')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

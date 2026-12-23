import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import { UmbrielConfigModel } from '../umbriel/types';
import { NoctaliaConfigModel } from '../noctalia/types';
import { AppLang, tr } from '../i18n/translations';

interface PolkitConfigSectionProps {
  umbriel: UmbrielConfigModel;
  noctalia: NoctaliaConfigModel;
  onUpdateUmbriel: (updater: (prev: UmbrielConfigModel) => UmbrielConfigModel) => void;
  onUpdateNoctalia: (updater: (prev: NoctaliaConfigModel) => NoctaliaConfigModel) => void;
  lang: AppLang;
}

type PolkitAgentId =
  | 'noctalia'
  | 'gnome'
  | 'kde'
  | 'lxpolkit'
  | 'hyprpolkitagent'
  | 'mate'
  | 'none';

interface PolkitAgentDef {
  id: PolkitAgentId;
  name: string;
  pkg: string;
  toolkit: string;
  command: string;
  matchRegex: RegExp | null;
  descRu: string;
  descEn: string;
  recommended?: boolean;
}

const POLKIT_AGENTS: PolkitAgentDef[] = [
  {
    id: 'noctalia',
    name: 'Noctalia Polkit Agent',
    pkg: 'noctalia-shell',
    toolkit: 'Встроенный',
    command: '',
    matchRegex: null,
    recommended: true,
    descRu: 'Регистрируется автоматически (/org/noctalia/PolkitAuthenticationAgent) при polkit_agent = true. Без дублей и лишней RAM.',
    descEn: 'Built-in agent registered automatically when polkit_agent = true. Zero extra RAM or conflicts.',
  },
  {
    id: 'gnome',
    name: 'polkit-gnome',
    pkg: 'polkit-gnome',
    toolkit: 'GTK3',
    command: '/usr/lib/polkit-gnome/polkit-gnome-authentication-agent-1',
    matchRegex: /polkit-gnome-authentication-agent/i,
    descRu: 'Классический GTK-агент. Прост и стабилен, если встроенный агент Noctalia отключён.',
    descEn: 'Classic GTK3 authentication agent. Stable fallback when Noctalia built-in agent is disabled.',
  },
  {
    id: 'kde',
    name: 'polkit-kde-agent',
    pkg: 'polkit-kde-agent',
    toolkit: 'Qt6 / KDE',
    command: '/usr/lib/polkit-kde-authentication-agent-1',
    matchRegex: /polkit-kde-authentication-agent/i,
    descRu: 'Агент из экосистемы KDE/Qt. Подходит для систем с преимущественно Qt-приложениями.',
    descEn: 'Qt6/KDE authentication agent. Good fit for Qt-heavy setups.',
  },
  {
    id: 'lxpolkit',
    name: 'lxpolkit',
    pkg: 'lxsession / lxpolkit',
    toolkit: 'GTK',
    command: '/usr/bin/lxpolkit',
    matchRegex: /\blxpolkit\b/i,
    descRu: 'Минималистичный лёгкий агент с низким потреблением памяти.',
    descEn: 'Minimal lightweight agent with very low RAM footprint.',
  },
  {
    id: 'hyprpolkitagent',
    name: 'hyprpolkitagent',
    pkg: 'hyprpolkitagent',
    toolkit: 'Qt6 / systemd',
    command: 'systemctl --user start hyprpolkitagent',
    matchRegex: /hyprpolkitagent/i,
    descRu: 'Современный Wayland-агент, запускаемый как systemd --user сервис.',
    descEn: 'Modern Wayland agent launched via systemd --user service.',
  },
  {
    id: 'mate',
    name: 'mate-polkit',
    pkg: 'mate-polkit',
    toolkit: 'GTK3',
    command: '/usr/lib/mate-polkit/polkit-mate-authentication-agent-1',
    matchRegex: /polkit-mate-authentication-agent/i,
    descRu: 'Лёгкий GTK-форк с минимумом зависимостей.',
    descEn: 'Lightweight GTK authentication agent from MATE.',
  },
  {
    id: 'none',
    name: 'Отключён',
    pkg: '—',
    toolkit: '—',
    command: '',
    matchRegex: null,
    descRu: 'Не регистрировать GUI-агент. Запросы прав (GParted, Timeshift, диски) могут завершаться отказом.',
    descEn: 'No GUI authentication agent registered. Privileged GUI prompts may fail.',
  },
];

const EXTERNAL_POLKIT_REGEX =
  /(polkit-gnome-authentication-agent|polkit-kde-authentication-agent|\blxpolkit\b|hyprpolkitagent|polkit-mate-authentication-agent)/i;

const DBUS_ENV_CMD =
  'dbus-update-activation-environment --systemd WAYLAND_DISPLAY XDG_CURRENT_DESKTOP';

const cardClass = 'p-4 rounded-xl border border-outline bg-container space-y-3';

export const PolkitConfigSection: React.FC<PolkitConfigSectionProps> = ({
  umbriel,
  noctalia,
  onUpdateUmbriel,
  onUpdateNoctalia,
  lang,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [startupDelay, setStartupDelay] = useState<number>(0);
  const [customCmd, setCustomCmd] = useState<string>('');
  const [ruleUdisks, setRuleUdisks] = useState<boolean>(true);
  const [ruleNetwork, setRuleNetwork] = useState<boolean>(true);
  const [rulePower, setRulePower] = useState<boolean>(false);

  const externalEntries = useMemo(
    () => umbriel.general.autostart.filter((cmd) => EXTERNAL_POLKIT_REGEX.test(cmd)),
    [umbriel.general.autostart]
  );

  const hasDbusEnv = useMemo(
    () => umbriel.general.autostart.some((cmd) => cmd.includes('dbus-update-activation-environment')),
    [umbriel.general.autostart]
  );

  const noctaliaEnabled = noctalia.shell.polkitAgent;

  const detectedExternalAgent = useMemo<PolkitAgentDef | null>(() => {
    for (const cmd of externalEntries) {
      const found = POLKIT_AGENTS.find((a) => a.matchRegex?.test(cmd));
      if (found) return found;
    }
    return null;
  }, [externalEntries]);

  const activeAgentId: PolkitAgentId = noctaliaEnabled
    ? 'noctalia'
    : detectedExternalAgent?.id ?? 'none';

  const hasConflictDual = noctaliaEnabled && externalEntries.length > 0;
  const hasConflictMultiExternal = externalEntries.length > 1;
  const hasNoAgent = !noctaliaEnabled && externalEntries.length === 0;
  const isHealthy = !hasConflictDual && !hasConflictMultiExternal && !hasNoAgent;

  const activeAgent = POLKIT_AGENTS.find((a) => a.id === activeAgentId) ?? POLKIT_AGENTS[0];

  const buildExternalCmd = (baseCmd: string, delaySec: number): string => {
    const clean = baseCmd.trim();
    if (!clean) return '';
    if (delaySec > 0 && !clean.startsWith('sleep ')) {
      return `sh -c "sleep ${delaySec} && exec ${clean}"`;
    }
    return clean;
  };

  const selectAgent = (agentId: PolkitAgentId) => {
    const target = POLKIT_AGENTS.find((a) => a.id === agentId);
    if (!target) return;

    if (agentId === 'noctalia') {
      onUpdateNoctalia((prev) => ({
        ...prev,
        shell: { ...prev.shell, polkitAgent: true },
      }));
      onUpdateUmbriel((prev) => ({
        ...prev,
        general: {
          ...prev.general,
          autostart: prev.general.autostart.filter((cmd) => !EXTERNAL_POLKIT_REGEX.test(cmd)),
        },
      }));
      setCustomCmd('');
      return;
    }

    onUpdateNoctalia((prev) => ({
      ...prev,
      shell: { ...prev.shell, polkitAgent: false },
    }));

    if (agentId === 'none') {
      onUpdateUmbriel((prev) => ({
        ...prev,
        general: {
          ...prev.general,
          autostart: prev.general.autostart.filter((cmd) => !EXTERNAL_POLKIT_REGEX.test(cmd)),
        },
      }));
      setCustomCmd('');
      return;
    }

    const finalCmd = buildExternalCmd(target.command, startupDelay);
    setCustomCmd(target.command);
    onUpdateUmbriel((prev) => {
      const cleaned = prev.general.autostart.filter((cmd) => !EXTERNAL_POLKIT_REGEX.test(cmd));
      return {
        ...prev,
        general: {
          ...prev.general,
          autostart: [...cleaned, finalCmd],
        },
      };
    });
  };

  const applyExternalCommand = (baseCmd: string, delaySec: number) => {
    if (activeAgentId === 'noctalia' || activeAgentId === 'none') return;
    const finalCmd = buildExternalCmd(baseCmd, delaySec);
    if (!finalCmd) return;
    onUpdateUmbriel((prev) => {
      const cleaned = prev.general.autostart.filter((cmd) => !EXTERNAL_POLKIT_REGEX.test(cmd));
      return {
        ...prev,
        general: {
          ...prev.general,
          autostart: [...cleaned, finalCmd],
        },
      };
    });
  };

  const toggleDbusEnv = (enabled: boolean) => {
    onUpdateUmbriel((prev) => {
      const cleaned = prev.general.autostart.filter(
        (cmd) => !cmd.includes('dbus-update-activation-environment')
      );
      return {
        ...prev,
        general: {
          ...prev.general,
          autostart: enabled ? [DBUS_ENV_CMD, ...cleaned] : cleaned,
        },
      };
    });
  };

  const fixConflicts = () => {
    if (noctaliaEnabled) {
      selectAgent('noctalia');
    } else if (detectedExternalAgent) {
      selectAgent(detectedExternalAgent.id);
    } else {
      selectAgent('noctalia');
    }
  };

  const generatedRules = useMemo(() => {
    const blocks: string[] = [
      '// /etc/polkit-1/rules.d/50-desktop-wheel.rules',
      '// Необязательные правила для стабильной работы дисков, сети и питания в группе wheel',
    ];
    if (ruleUdisks) {
      blocks.push(
        `polkit.addRule(function(action, subject) {
  if (subject.isInGroup("wheel") && action.id.indexOf("org.freedesktop.udisks2.") === 0) {
    return polkit.Result.YES;
  }
});`
      );
    }
    if (ruleNetwork) {
      blocks.push(
        `polkit.addRule(function(action, subject) {
  if (subject.isInGroup("wheel") && action.id.indexOf("org.freedesktop.NetworkManager.") === 0) {
    return polkit.Result.YES;
  }
});`
      );
    }
    if (rulePower) {
      blocks.push(
        `polkit.addRule(function(action, subject) {
  if (subject.isInGroup("wheel") && (
    action.id === "org.freedesktop.login1.power-off" ||
    action.id === "org.freedesktop.login1.reboot" ||
    action.id === "org.freedesktop.login1.suspend"
  )) {
    return polkit.Result.YES;
  }
});`
      );
    }
    return blocks.join('\n\n') + '\n';
  }, [ruleUdisks, ruleNetwork, rulePower]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard restricted
    }
  };

  const downloadFile = (filename: string, content: string) => {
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

  const checkCommands = [
    {
      id: 'status',
      cmd: 'systemctl status polkit',
      desc: tr(lang, 'Статус системного демона polkit', 'Polkit daemon status'),
    },
    {
      id: 'journal',
      cmd: 'journalctl --user -b | grep -i polkit',
      desc: tr(lang, 'Проверка регистрации агента в сессии', 'Check agent registration in session logs'),
    },
    {
      id: 'ps',
      cmd: 'ps aux | grep -i polkit',
      desc: tr(lang, 'Проверка отсутствия дублирующихся агентов', 'Ensure only one agent is running'),
    },
    {
      id: 'test',
      cmd: 'pkexec id',
      desc: tr(lang, 'Безопасный тест запроса прав администратора', 'Safe prompt verification test'),
    },
  ];

  const effectiveExternalCmd =
    customCmd ||
    activeAgent.command ||
    externalEntries[0] ||
    '/usr/lib/polkit-gnome/polkit-gnome-authentication-agent-1';

  return (
    <div className="p-3.5 sm:p-5 space-y-5 overflow-y-auto h-full">
      <div>
        <h2 className="text-base font-semibold text-slate-100">
          {tr(lang, 'Polkit — агент аутентификации', 'Polkit Authentication Agent')}
        </h2>
        <p className="text-xs text-on-muted mt-0.5">
          {tr(
            lang,
            'Выбор одного стабильного агента прав администратора, защита от конфликтов и готовые правила для /etc/polkit-1/rules.d.',
            'Choose a single authentication agent, prevent duplicate conflicts, and generate optional polkit rules.'
          )}
        </p>
      </div>

      {/* Live Health / Conflict Check */}
      <div
        className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
          isHealthy
            ? 'border-emerald-500/35 bg-emerald-500/8 text-emerald-200'
            : 'border-amber-500/45 bg-amber-500/10 text-amber-200'
        }`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          {isHealthy ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="space-y-0.5 text-xs">
            <div className="font-semibold">
              {isHealthy
                ? tr(
                    lang,
                    `Конфигурация стабильна: активен ${activeAgent.name}`,
                    `Healthy: ${activeAgent.name} is active`
                  )
                : hasConflictDual
                ? tr(
                    lang,
                    'Конфликт: включён встроенный агент Noctalia И внешний агент в autostart',
                    'Conflict: Noctalia built-in agent AND external agent in autostart'
                  )
                : hasConflictMultiExternal
                ? tr(
                    lang,
                    'Конфликт: в autostart найдено несколько polkit-агентов',
                    'Conflict: multiple external polkit agents found in autostart'
                  )
                : tr(
                    lang,
                    'Не выбран ни один polkit-агент — GUI-запросы прав могут не работать',
                    'No polkit agent active — GUI elevation prompts may fail'
                  )}
            </div>
            <div className="text-[11px] opacity-85">
              {isHealthy
                ? tr(
                    lang,
                    'В системе должен работать строго один агент, чтобы избежать ошибки "Another agent is already registered".',
                    'Exactly one agent should run per session to avoid "Another agent is already registered".'
                  )
                : hasNoAgent
                ? tr(
                    lang,
                    'Рекомендуется включить встроенный агент Noctalia (polkit_agent = true).',
                    'Recommended: enable the built-in Noctalia agent (polkit_agent = true).'
                  )
                : externalEntries.join(' · ')}
            </div>
          </div>
        </div>
        {!isHealthy && (
          <button
            type="button"
            onClick={fixConflicts}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-xs font-semibold text-amber-100 transition-colors cursor-pointer shrink-0"
          >
            <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr(lang, 'Исправить автоматически', 'Auto-fix')}</span>
          </button>
        )}
      </div>

      {/* Agent Selection */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span>{tr(lang, 'Выбор Polkit-агента', 'Select Polkit Agent')}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {POLKIT_AGENTS.map((agent) => {
            const active = activeAgentId === agent.id;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => selectAgent(agent.id)}
                className={`p-3 rounded-lg border text-left transition-colors space-y-1 cursor-pointer ${
                  active
                    ? 'border-primary/65 bg-primary/12'
                    : 'border-outline bg-canvas hover:border-outline-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                    <span>{agent.name}</span>
                    {agent.recommended && (
                      <span className="text-[10px] font-medium text-emerald-300">
                        {tr(lang, 'рек.', 'rec.')}
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] font-mono text-on-muted shrink-0">
                    {agent.toolkit}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-primary/85 truncate">
                  {agent.pkg}
                  {agent.command ? ` · ${agent.command}` : ''}
                </div>
                <p className="text-[11px] text-on-muted leading-snug">
                  {tr(lang, agent.descRu, agent.descEn)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Agent Configuration */}
      <div className={cardClass}>
        <div className="text-xs font-semibold text-slate-200">
          {tr(lang, 'Конфигурация стабильного запуска', 'Stability & Startup Configuration')}
        </div>

        {activeAgentId === 'noctalia' ? (
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-lg border border-outline bg-canvas font-mono text-[11px] text-slate-200">
              <div className="text-on-muted"># ~/.config/noctalia/config.toml</div>
              <div>[shell]</div>
              <div className="text-primary">polkit_agent = true</div>
            </div>
            <p className="text-[11px] text-on-muted">
              {tr(
                lang,
                'Внешние агенты автоматически убраны из autostart Umbriel. В логе Noctalia при старте появится: registered Polkit authentication agent at /org/noctalia/PolkitAuthenticationAgent.',
                'External agents are automatically removed from Umbriel autostart. Noctalia logs: registered Polkit authentication agent at /org/noctalia/PolkitAuthenticationAgent.'
              )}
            </p>
          </div>
        ) : activeAgentId !== 'none' ? (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-medium text-on-muted mb-1">
                {tr(lang, 'Команда запуска в [general].autostart', 'Autostart command in [general].autostart')}
              </label>
              <input
                type="text"
                value={effectiveExternalCmd}
                onChange={(e) => {
                  setCustomCmd(e.target.value);
                  applyExternalCommand(e.target.value, startupDelay);
                }}
                className="w-full px-3 py-2 text-xs font-mono bg-canvas border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-medium text-slate-200">
                  {tr(lang, 'Задержка старта (сек.)', 'Startup delay (sec)')}
                </div>
                <div className="text-[11px] text-on-muted">
                  {tr(
                    lang,
                    'Полезно, если внешний агент стартует раньше D-Bus / Wayland-сессии.',
                    'Helps if an external agent launches before D-Bus / Wayland env is ready.'
                  )}
                </div>
              </div>
              <select
                value={startupDelay}
                onChange={(e) => {
                  const sec = Number(e.target.value);
                  setStartupDelay(sec);
                  applyExternalCommand(effectiveExternalCmd, sec);
                }}
                className="px-2.5 py-1.5 text-xs font-mono bg-canvas border border-outline rounded-lg text-slate-100"
              >
                <option value={0}>0s</option>
                <option value={1}>1s</option>
                <option value={2}>2s</option>
                <option value={3}>3s</option>
              </select>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-on-muted">
            {tr(
              lang,
              'Агент отключён. Включите Noctalia Polkit Agent или выберите внешний агент выше.',
              'Agent disabled. Enable Noctalia Polkit Agent or choose an external agent above.'
            )}
          </p>
        )}

        <label className="flex items-center justify-between gap-3 pt-2 border-t border-outline cursor-pointer select-none">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-200">
              {tr(lang, 'Экспорт Wayland-переменных в D-Bus/systemd', 'Export Wayland env to D-Bus/systemd')}
            </div>
            <div className="text-[11px] text-on-muted font-mono truncate">
              {DBUS_ENV_CMD}
            </div>
          </div>
          <input
            type="checkbox"
            checked={hasDbusEnv}
            onChange={(e) => toggleDbusEnv(e.target.checked)}
            className="h-4 w-4 accent-sky-400 rounded cursor-pointer shrink-0"
          />
        </label>
      </div>

      {/* Optional Polkit Rules Generator */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-200">
              {tr(lang, 'Правила для группы wheel (опционально)', 'Optional wheel-group Polkit rules')}
            </div>
            <div className="text-[11px] text-on-muted font-mono">
              /etc/polkit-1/rules.d/50-desktop-wheel.rules
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => copyText('rules', generatedRules)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border border-outline bg-canvas hover:border-outline-strong text-slate-200 transition-colors cursor-pointer"
            >
              {copiedId === 'rules' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{tr(lang, 'Копировать', 'Copy')}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadFile('50-desktop-wheel.rules', generatedRules)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg bg-primary/18 hover:bg-primary/25 border border-primary/40 text-primary transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr(lang, 'Скачать', 'Download')}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <label className="flex items-center gap-2 p-2 rounded-lg border border-outline bg-canvas cursor-pointer">
            <input
              type="checkbox"
              checked={ruleUdisks}
              onChange={(e) => setRuleUdisks(e.target.checked)}
              className="accent-sky-400"
            />
            <span>{tr(lang, 'Монтирование (udisks2)', 'Mount disks (udisks2)')}</span>
          </label>
          <label className="flex items-center gap-2 p-2 rounded-lg border border-outline bg-canvas cursor-pointer">
            <input
              type="checkbox"
              checked={ruleNetwork}
              onChange={(e) => setRuleNetwork(e.target.checked)}
              className="accent-sky-400"
            />
            <span>{tr(lang, 'Сеть (NetworkManager)', 'NetworkManager')}</span>
          </label>
          <label className="flex items-center gap-2 p-2 rounded-lg border border-outline bg-canvas cursor-pointer">
            <input
              type="checkbox"
              checked={rulePower}
              onChange={(e) => setRulePower(e.target.checked)}
              className="accent-sky-400"
            />
            <span>{tr(lang, 'Питание (login1)', 'Power (login1)')}</span>
          </label>
        </div>

        <pre className="p-3 rounded-lg border border-outline bg-canvas text-[11px] font-mono text-slate-300 overflow-x-auto max-h-44">
          {generatedRules}
        </pre>
      </div>

      {/* Diagnostic Commands */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <Terminal className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span>{tr(lang, 'Команды проверки работы Polkit', 'Polkit Verification Commands')}</span>
        </div>
        <div className="space-y-1.5">
          {checkCommands.map((c) => (
            <div
              key={c.id}
              className="px-3 py-2 rounded-lg border border-outline bg-canvas flex flex-wrap items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-mono text-xs text-slate-100">{c.cmd}</div>
                <div className="text-[11px] text-on-muted">{c.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => copyText(c.id, c.cmd)}
                className="p-1.5 rounded-md border border-outline bg-container text-on-muted hover:text-slate-100 transition-colors cursor-pointer shrink-0"
                title={tr(lang, 'Копировать команду', 'Copy command')}
              >
                {copiedId === c.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

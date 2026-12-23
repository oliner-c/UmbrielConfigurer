import { PackageAnalysisResult } from '../packages/packageAnalyzer';
import { UmbrielConfigModel } from '../umbriel/types';
import { WaybarConfigModel } from '../waybar/types';
import { SystemPalette } from '../ecosystem/ecosystemEngine';
import { AppLang } from '../i18n/translations';
import { BundleDiffResult } from '../git/gitEngine';

export function detectScreenResolution(): string {
  if (typeof window === 'undefined' || !window.screen) return '1920x1080';
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(window.screen.width * dpr);
  const h = Math.round(window.screen.height * dpr);
  if (w >= 640 && h >= 480) return `${w}x${h}`;
  return '1920x1080';
}

export function detectDisplayScale(): number {
  if (typeof window === 'undefined') return 1;
  const dpr = window.devicePixelRatio || 1;
  const rounded = Math.round(dpr * 4) / 4;
  return Math.min(3, Math.max(0.5, rounded));
}

export function detectOutputName(
  analysis?: PackageAnalysisResult,
  existingIndex = 0
): string {
  if (existingIndex === 0) {
    if (
      (analysis?.detected.brightnessTools.length ?? 0) > 0 ||
      analysis?.packages.some((p) => p === 'tlp' || p === 'power-profiles-daemon')
    ) {
      return 'eDP-1';
    }
    return 'DP-1';
  }
  return `HDMI-A-${existingIndex}`;
}

export function detectKeyboardLayouts(lang: AppLang): string {
  if (typeof navigator !== 'undefined') {
    const langs = (navigator.languages ?? [navigator.language]).map((l) =>
      l.toLowerCase().slice(0, 2)
    );
    if (langs.includes('ru')) return 'us,ru';
    const firstNonEn = langs.find((l) => l && l !== 'en' && /^[a-z]{2}$/.test(l));
    if (firstNonEn) return `us,${firstNonEn}`;
  }
  return lang === 'ru' ? 'us,ru' : 'us';
}

export function detectTerminalCommand(
  umbriel: UmbrielConfigModel,
  analysis?: PackageAnalysisResult
): string {
  if (analysis && analysis.totalPackages > 0) return analysis.recommendedTerm;
  if (umbriel.general.term && umbriel.general.term.trim()) return umbriel.general.term;
  return 'foot';
}

export function detectLauncherCommand(
  umbriel: UmbrielConfigModel,
  analysis?: PackageAnalysisResult
): string {
  if (analysis && analysis.totalPackages > 0) return analysis.recommendedMenu;
  if (umbriel.general.menu && umbriel.general.menu.trim()) return umbriel.general.menu;
  return 'noctalia msg panel-toggle launcher';
}

export function detectFontFamily(
  umbriel: UmbrielConfigModel,
  analysis?: PackageAnalysisResult
): string {
  if (analysis && analysis.totalPackages > 0) return analysis.recommendedFont;
  return umbriel.general.font || 'JetBrainsMono Nerd Font';
}

export function detectBindingActionFromChord(
  chord: string,
  umbriel: UmbrielConfigModel,
  analysis?: PackageAnalysisResult
): string {
  const lower = chord.toLowerCase();
  const hasNoctalia =
    umbriel.general.autostart.some((cmd) => cmd.includes('noctalia')) ||
    (analysis?.packages.some((p) => p.includes('noctalia')) ?? false);
  const hasSatty = analysis?.detected.screenshotTools.includes('satty') ?? false;
  if (lower.includes('return')) return `spawn ${detectTerminalCommand(umbriel, analysis)}`;
  if (lower === 'mod' || lower.endsWith('+d') || lower === 'd') {
    return `spawn ${detectLauncherCommand(umbriel, analysis)}`;
  }
  if (lower.includes('shift+q') || lower === 'mod+q') return 'window-close';
  if (lower.includes('tab')) return 'workspace-set-layout toggle scrolling master';
  if (lower.endsWith('+o')) return 'overview-toggle';
  if (lower.includes('audioraise')) {
    return hasNoctalia
      ? 'spawn noctalia msg volume-up'
      : 'spawn wpctl set-volume @DEFAULT_AUDIO_SINK@ 5%+';
  }
  if (lower.includes('audiolower')) {
    return hasNoctalia
      ? 'spawn noctalia msg volume-down'
      : 'spawn wpctl set-volume @DEFAULT_AUDIO_SINK@ 5%-';
  }
  if (lower.includes('audiomicmute')) {
    return hasNoctalia
      ? 'spawn noctalia msg mic-mute'
      : 'spawn wpctl set-mute @DEFAULT_AUDIO_SOURCE@ toggle';
  }
  if (lower.includes('audiomute')) {
    return hasNoctalia
      ? 'spawn noctalia msg volume-mute'
      : 'spawn wpctl set-mute @DEFAULT_AUDIO_SINK@ toggle';
  }
  if (lower.includes('brightnessup')) {
    return hasNoctalia ? 'spawn noctalia msg brightness-up' : 'spawn brightnessctl set +5%';
  }
  if (lower.includes('brightnessdown')) {
    return hasNoctalia ? 'spawn noctalia msg brightness-down' : 'spawn brightnessctl set 5%-';
  }
  if (lower.includes('mod+print')) return 'spawn noctalia msg screenshot-region';
  if (lower.includes('print')) return 'spawn noctalia msg screenshot-fullscreen';
  if (lower.includes('shift+s')) {
    return hasNoctalia ? 'spawn noctalia msg settings-toggle' : 'spawn noctalia msg screenshot-region';
  }
  if (lower.includes('+s')) {
    return !hasNoctalia && hasSatty
      ? 'spawn grim -g "$(slurp)" - | satty --filename -'
      : 'spawn noctalia msg screenshot-region';
  }
  if (lower.endsWith('+l')) {
    return hasNoctalia ? 'spawn noctalia msg session lock' : 'spawn swaylock -f';
  }
  if (lower.endsWith('+v')) {
    return hasNoctalia
      ? 'spawn noctalia msg panel-toggle clipboard'
      : 'spawn cliphist list | wofi --dmenu | cliphist decode | wl-copy';
  }
  if (lower.includes('+b')) return 'spawn firefox';
  return `spawn ${detectTerminalCommand(umbriel, analysis)}`;
}

export function detectSuggestedBinding(
  umbriel: UmbrielConfigModel,
  analysis?: PackageAnalysisResult
): { chord: string; action: string } {
  const existing = new Set(umbriel.keybinds.map((k) => k.chord.toLowerCase()));
  const hasNoctalia =
    umbriel.general.autostart.some((cmd) => cmd.includes('noctalia')) ||
    (analysis?.packages.some((p) => p.includes('noctalia')) ?? false);
  const candidates: Array<{ chord: string; action: string }> = [
    {
      chord: 'Mod+Print',
      action: 'spawn noctalia msg screenshot-region',
    },
    ...(hasNoctalia
      ? [
          {
            chord: 'Mod+Shift+N',
            action: 'spawn noctalia msg nightlight-toggle',
          },
          {
            chord: 'Mod+V',
            action: 'spawn noctalia msg panel-toggle clipboard',
          },
        ]
      : analysis?.detected.hasCliphist
      ? [
          {
            chord: 'Mod+V',
            action: 'spawn cliphist list | wofi --dmenu | cliphist decode | wl-copy',
          },
        ]
      : []),
    {
      chord: 'Mod+B',
      action: analysis?.packages.some((p) => p.includes('zen-browser'))
        ? 'spawn zen-browser'
        : 'spawn firefox',
    },
    {
      chord: 'Mod+O',
      action: 'overview-toggle',
    },
    {
      chord: 'Mod+Tab',
      action: 'workspace-set-layout toggle scrolling master',
    },
  ];

  return (
    candidates.find((c) => !existing.has(c.chord.toLowerCase())) ?? {
      chord: 'Mod+Shift+E',
      action: 'session-quit',
    }
  );
}

export function detectSuggestedAutostart(
  umbriel: UmbrielConfigModel,
  analysis?: PackageAnalysisResult
): string {
  const existing = umbriel.general.autostart.join('\n');
  const hasNoctaliaPkg = analysis?.packages.some((p) => p.includes('noctalia')) ?? false;
  const hasNoctaliaActive = existing.includes('noctalia') || hasNoctaliaPkg;

  if (hasNoctaliaPkg && !existing.includes('noctalia')) {
    return 'noctalia';
  }
  if (!hasNoctaliaActive) {
    if (
      analysis?.detected.networkManagers.some((n) => n.includes('nm-applet') || n.includes('network-manager-applet')) &&
      !existing.includes('nm-applet')
    ) {
      return 'nm-applet --indicator';
    }
    if (
      analysis?.detected.bluetoothTools.some((b) => b.includes('blueman')) &&
      !existing.includes('blueman-applet')
    ) {
      return 'blueman-applet';
    }
    if (analysis?.detected.hasCliphist && !existing.includes('cliphist')) {
      return 'wl-paste --watch cliphist store';
    }
    if (analysis?.detected.notifications.includes('mako') && !existing.includes('mako')) {
      return 'mako';
    }
    if (!existing.includes('wlsunset')) {
      return 'wlsunset -l 55.7 -L 37.6';
    }
  }
  if (!existing.includes('noctalia')) {
    return 'noctalia';
  }
  return 'luciole --daemon';
}

export function detectSuggestedWindowRule(
  umbriel: UmbrielConfigModel,
  analysis?: PackageAnalysisResult
): { matchAppId: string; defaultFloating?: boolean; vrr?: boolean; tearing?: boolean } {
  const existing = new Set(umbriel.windowRules.map((r) => r.matchAppId ?? ''));
  const hasBlueman = analysis?.detected.bluetoothTools.some((b) => b.includes('blueman')) ?? false;
  const candidates = [
    { matchAppId: 'org\\.pulseaudio\\.pavucontrol', defaultFloating: true },
    ...(hasBlueman ? [{ matchAppId: 'blueman-manager', defaultFloating: true }] : []),
    { matchAppId: '^(steam_app_.*|gamescope)$', vrr: true, tearing: true },
    { matchAppId: 'firefox', defaultFloating: false },
  ];
  return candidates.find((c) => !existing.has(c.matchAppId)) ?? candidates[0];
}

export function detectGtkTheme(palette: SystemPalette): string {
  return palette.isDark ? 'Adwaita-dark' : 'Adwaita';
}

export function detectIconTheme(
  palette: SystemPalette,
  analysis?: PackageAnalysisResult
): string {
  if (analysis?.packages.some((p) => p.includes('papirus'))) {
    return palette.isDark ? 'Papirus-Dark' : 'Papirus-Light';
  }
  return 'Adwaita';
}

export function detectCursorTheme(analysis?: PackageAnalysisResult): string {
  if (analysis?.packages.some((p) => p.includes('bibata'))) {
    return 'Bibata-Modern-Classic';
  }
  return 'Adwaita';
}

export function detectWaybarPowerCommand(analysis?: PackageAnalysisResult): string {
  if (analysis?.packages.some((p) => p.includes('noctalia'))) return 'noctalia msg session lock';
  if (analysis?.packages.some((p) => p.includes('wlogout'))) return 'wlogout';
  return 'swaylock -f';
}

export function detectCommitMessage(workingDiff: BundleDiffResult, lang: AppLang): string {
  const changed = (Object.keys(workingDiff.files) as Array<keyof typeof workingDiff.files>).filter(
    (k) => workingDiff.files[k].isDirty
  );
  if (changed.length === 0) {
    return lang === 'en' ? 'Snapshot current configuration' : 'Снимок текущей конфигурации';
  }
  const names = changed.join(', ');
  return lang === 'en'
    ? `Update ${names} (+${workingDiff.totalAdded}/-${workingDiff.totalRemoved})`
    : `Обновлены ${names} (+${workingDiff.totalAdded}/-${workingDiff.totalRemoved})`;
}

export function detectBranchName(existingBranches: Record<string, string>, waybar: WaybarConfigModel): string {
  const base = waybar.style.barMode === 'islands' ? 'exp/sage-islands' : 'exp/umbriel-custom';
  if (!existingBranches[base]) return base;
  let idx = 2;
  while (existingBranches[`${base}-${idx}`]) idx += 1;
  return `${base}-${idx}`;
}

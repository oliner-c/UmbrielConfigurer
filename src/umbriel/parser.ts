import {
  UmbrielAnimationItem,
  UmbrielAnimationStyle,
  UmbrielCenterFocused,
  UmbrielConfigModel,
  UmbrielCornerShape,
  UmbrielDiagnostic,
  UmbrielHdrMode,
  UmbrielInputDeviceConfig,
  UmbrielKeybind,
  UmbrielLayoutMode,
  UmbrielOutputConfig,
  UmbrielTransform,
  UmbrielVrrMode,
  UmbrielWindowRule,
  UmbrielWorkspaceAxis,
} from './types';

export const VALID_LAYOUT_MODES: readonly UmbrielLayoutMode[] = [
  'scrolling',
  'dwindle',
  'master',
  'stacking',
];
export const VALID_CENTER_FOCUSED: readonly UmbrielCenterFocused[] = [
  'never',
  'always',
  'on_overflow',
];
export const VALID_CORNER_SHAPES: readonly UmbrielCornerShape[] = ['smooth', 'circular'];
export const VALID_ANIM_STYLES: readonly UmbrielAnimationStyle[] = [
  'popin',
  'zoom',
  'slide',
  'fade',
  'none',
];
export const VALID_TRANSFORMS: readonly UmbrielTransform[] = [
  'normal',
  '90',
  '180',
  '270',
  'flipped',
  'flipped-90',
  'flipped-180',
  'flipped-270',
];
export const VALID_VRR_MODES: readonly UmbrielVrrMode[] = ['off', 'on', 'fullscreen'];
export const VALID_HDR_MODES: readonly UmbrielHdrMode[] = ['off', 'auto', 'on'];
export const VALID_WORKSPACE_AXES: readonly UmbrielWorkspaceAxis[] = ['vertical', 'horizontal'];

export const KNOWN_SECTIONS = new Set([
  'include',
  'include.optional',
  'general',
  'layout',
  'layout.scrolling',
  'appearance',
  'appearance.shadow',
  'appearance.blur',
  'colors',
  'colors.border',
  'colors.overview',
  'animation',
  'animation.windows_in',
  'animation.windows_out',
  'animation.windows_minimize',
  'animation.windows_move',
  'animation.windows_resize',
  'animation.windows_drag',
  'animation.workspaces',
  'animation.overview',
  'input',
  'input.keyboard',
  'input.device',
  'keybinds',
  'window_rule',
  'output',
]);

export function stripHexAlpha(color: string, fallback = '#7AA3FF'): string {
  const m = color.trim().match(/^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/);
  if (m) return `#${m[1].toUpperCase()}`;
  const m3 = color.trim().match(/^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/);
  if (m3) return `#${m3[1]}${m3[1]}${m3[2]}${m3[2]}${m3[3]}${m3[3]}`.toUpperCase();
  return fallback;
}

export function ensureHexAlpha(color: string, alpha = 'FF'): string {
  const raw = color.trim();
  if (/^#[0-9a-fA-F]{8}$/.test(raw)) return raw.toUpperCase();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return `${raw.toUpperCase()}${alpha.toUpperCase()}`;
  return `#7AA3FF${alpha.toUpperCase()}`;
}

export function isValidHexColor(value: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value.trim());
}

export function createDefaultUmbrielModel(): UmbrielConfigModel {
  return {
    includes: {
      files: [],
      optionalFiles: [],
    },
    general: {
      autostart: ['noctalia'],
      xwayland: true,
      xwaylandNativeResolution: true,
      focusOnActivate: true,
      attachModalDialogs: false,
      font: 'JetBrainsMono Nerd Font',
      fontSize: 10,
      mod: 'Mod',
      term: 'foot',
      menu: 'noctalia msg panel-toggle launcher',
    },
    layout: {
      mode: 'scrolling',
      gap: 8,
      extentPresets: [0.5, 0.82, 1.0],
      clientMaximize: 'column',
      scrolling: {
        defaultExtentFraction: 0.82,
        centerFocused: 'always',
        centerUnderfullStrip: true,
      },
    },
    appearance: {
      preferNoCsd: true,
      borderWidth: 2,
      outerBorderWidth: 0,
      cornerRadius: 10,
      cornerShape: 'smooth',
      shadow: {
        enabled: true,
        softness: 18,
        offsetX: 0,
        offsetY: 6,
      },
      blur: {
        enabled: true,
        optimized: true,
        passes: 2,
        radius: 3,
        noise: 0.02,
        brightness: 0.92,
        contrast: 0.95,
        saturation: 1.08,
      },
    },
    colors: {
      border: {
        focused: '#38BDF8FF',
        unfocused: '#263244FF',
        outer: '#0B0F17FF',
      },
      overview: {
        background: '#0F172ACC',
        accent: '#38BDF8FF',
      },
      wallpaper: '#0F172A',
    },
    animation: {
      enabled: true,
      windowsIn: { enabled: true, style: 'popin', scale: 0.88, durationMs: 220, curve: 'ease-out-cubic' },
      windowsOut: { enabled: true, style: 'fade', scale: 0.92, durationMs: 180, curve: 'ease-in-cubic' },
      windowsMove: { enabled: true, style: 'slide', durationMs: 200, curve: 'ease-out-quart' },
      windowsResize: { enabled: true, style: 'slide', durationMs: 180, curve: 'ease-out-quart' },
      workspaces: { enabled: true, style: 'slide', durationMs: 240, curve: 'ease-out-cubic' },
      overview: { enabled: true, style: 'zoom', scale: 0.85, durationMs: 220, curve: 'ease-out-cubic' },
    },
    outputs: [
      {
        id: 'out-1',
        name: 'DP-1',
        resolution: '1920x1080',
        refreshRate: '144',
        position: '0,0',
        scale: 1,
        transform: 'normal',
        vrr: 'fullscreen',
        hdr: 'off',
        directScanout: true,
        tearing: false,
        bitDepth: 8,
        workspaceAxis: 'vertical',
        layoutMode: '',
        wallpaper: '#0F172A',
      },
    ],
    input: {
      middleClickPaste: false,
      keyboard: {
        layout: 'us,ru',
        variant: '',
        options: 'grp:alt_shift_toggle',
        model: '',
        trackLayout: 'global',
        numlockToggle: true,
        repeatDelay: 300,
        repeatRate: 40,
      },
      devices: [
        {
          id: 'dev-1',
          name: 'touchpad',
          tap: true,
          naturalScroll: true,
          dwt: true,
          leftHanded: false,
          scrollMethod: 'two_finger',
          clickMethod: 'clickfinger',
          accelProfile: 'adaptive',
          sensitivity: 0.1,
        },
      ],
    },
    keybinds: [
      { id: 'kb-menu', chord: 'Mod', action: 'spawn noctalia msg panel-toggle launcher' },
      { id: 'kb-term', chord: 'Mod+Return', action: 'spawn foot' },
      { id: 'kb-close', chord: 'Mod+Q', action: 'window-close' },
      { id: 'kb-quit', chord: 'Mod+Escape', action: 'session-quit' },
      { id: 'kb-cycle', chord: 'Mod+F1', action: 'window-focus-next' },
      { id: 'kb-hl', chord: 'Mod+H', action: 'window-focus-left' },
      { id: 'kb-hj', chord: 'Mod+J', action: 'window-focus-down' },
      { id: 'kb-hk', chord: 'Mod+K', action: 'window-focus-up' },
      { id: 'kb-hr', chord: 'Mod+L', action: 'window-focus-right' },
      { id: 'kb-fl', chord: 'Mod+Left', action: 'window-focus-left' },
      { id: 'kb-fr', chord: 'Mod+Right', action: 'window-focus-right' },
      { id: 'kb-fu', chord: 'Mod+Up', action: 'window-focus-up' },
      { id: 'kb-fd', chord: 'Mod+Down', action: 'window-focus-down' },
      { id: 'kb-alt-fl', chord: 'Alt+Left', action: 'window-focus-left' },
      { id: 'kb-alt-fr', chord: 'Alt+Right', action: 'window-focus-right' },
      { id: 'kb-alt-fu', chord: 'Alt+Up', action: 'window-focus-up' },
      { id: 'kb-alt-fd', chord: 'Alt+Down', action: 'window-focus-down' },
      { id: 'kb-ml', chord: 'Mod+Shift+Left', action: 'column-move-left' },
      { id: 'kb-mr', chord: 'Mod+Shift+Right', action: 'column-move-right' },
      { id: 'kb-mu', chord: 'Mod+Shift+Up', action: 'window-move-up' },
      { id: 'kb-md', chord: 'Mod+Shift+Down', action: 'window-move-down' },
      { id: 'kb-cl', chord: 'Mod+Comma', action: 'window-consume-left' },
      { id: 'kb-cr', chord: 'Mod+Period', action: 'window-consume-right' },
      { id: 'kb-width', chord: 'Mod+R', action: 'window-cycle-primary-extent' },
      { id: 'kb-full', chord: 'Mod+F', action: 'window-toggle-fullscreen' },
      { id: 'kb-float', chord: 'Mod+T', action: 'window-toggle-floating' },
      { id: 'kb-pin', chord: 'Mod+P', action: 'window-toggle-pinned' },
      { id: 'kb-tabs', chord: 'Mod+W', action: 'column-toggle-tabbed' },
      { id: 'kb-overview', chord: 'Mod+O', action: 'overview-toggle' },
      { id: 'kb-scratch', chord: 'Mod+Space', action: 'scratchpad-toggle' },
      { id: 'kb-layout', chord: 'Mod+Tab', action: 'workspace-set-layout toggle scrolling master' },
      { id: 'kb-files', chord: 'Mod+E', action: 'spawn luciole' },
      { id: 'kb-cc', chord: 'Mod+Shift+C', action: 'spawn noctalia msg panel-toggle control-center' },
      { id: 'kb-settings', chord: 'Mod+I', action: 'spawn noctalia msg settings-toggle' },
      { id: 'kb-clip', chord: 'Mod+V', action: 'spawn noctalia msg panel-toggle clipboard' },
      { id: 'kb-lock', chord: 'Mod+Shift+L', action: 'spawn noctalia msg session lock' },
      { id: 'kb-vol-up', chord: 'XF86AudioRaiseVolume', action: 'spawn noctalia msg volume-up' },
      { id: 'kb-vol-dn', chord: 'XF86AudioLowerVolume', action: 'spawn noctalia msg volume-down' },
      { id: 'kb-mute', chord: 'XF86AudioMute', action: 'spawn noctalia msg volume-mute' },
      { id: 'kb-mic-mute', chord: 'XF86AudioMicMute', action: 'spawn noctalia msg mic-mute' },
      { id: 'kb-bri-up', chord: 'XF86MonBrightnessUp', action: 'spawn noctalia msg brightness-up' },
      { id: 'kb-bri-dn', chord: 'XF86MonBrightnessDown', action: 'spawn noctalia msg brightness-down' },
      { id: 'kb-power', chord: 'XF86PowerOff', action: 'spawn noctalia msg panel-toggle session' },
      { id: 'kb-shot', chord: 'Print', action: 'spawn noctalia msg screenshot-fullscreen' },
      { id: 'kb-shot-reg', chord: 'Mod+Print', action: 'spawn noctalia msg screenshot-region' },
      { id: 'kb-w1', chord: 'Mod+1', action: 'workspace-switch --index 1' },
      { id: 'kb-w2', chord: 'Mod+2', action: 'workspace-switch --index 2' },
      { id: 'kb-w3', chord: 'Mod+3', action: 'workspace-switch --index 3' },
      { id: 'kb-w4', chord: 'Mod+4', action: 'workspace-switch --index 4' },
      { id: 'kb-w5', chord: 'Mod+5', action: 'workspace-switch --index 5' },
      { id: 'kb-mw1', chord: 'Mod+Shift+1', action: 'window-move-to-workspace --index 1' },
      { id: 'kb-mw2', chord: 'Mod+Shift+2', action: 'window-move-to-workspace --index 2' },
      { id: 'kb-mw3', chord: 'Mod+Shift+3', action: 'window-move-to-workspace --index 3' },
      { id: 'kb-mw4', chord: 'Mod+Shift+4', action: 'window-move-to-workspace --index 4' },
      { id: 'kb-mw5', chord: 'Mod+Shift+5', action: 'window-move-to-workspace --index 5' },
    ],
    windowRules: [
      {
        id: 'wr-1',
        matchAppId: 'org\\.pulseaudio\\.pavucontrol',
        defaultFloating: true,
        defaultSize: [860, 560],
      },
      {
        id: 'wr-2',
        matchAppId: 'blueman-manager',
        defaultFloating: true,
        defaultSize: [680, 480],
      },
      {
        id: 'wr-3',
        matchAppId: 'thunar',
        matchTitle: 'File Operation Progress',
        defaultFloating: true,
      },
    ],
    extraLines: [],
  };
}

/** Strip inline `#` comments outside quoted strings. */
function stripInlineComment(line: string): string {
  let inDouble = false;
  let inSingle = false;
  let escaped = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') escaped = true;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (inSingle) {
      if (ch === "'") inSingle = false;
      continue;
    }
    if (ch === '"') inDouble = true;
    else if (ch === "'") inSingle = true;
    else if (ch === '#') return line.slice(0, i);
  }
  return line;
}

/** Split key = value at first `=` outside quotes. */
function splitKeyValue(line: string): { key: string; rawValue: string } | null {
  let inDouble = false;
  let inSingle = false;
  let escaped = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') escaped = true;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (inSingle) {
      if (ch === "'") inSingle = false;
      continue;
    }
    if (ch === '"') inDouble = true;
    else if (ch === "'") inSingle = true;
    else if (ch === '=') {
      const key = line.slice(0, i).trim();
      const rawValue = line.slice(i + 1).trim();
      return { key, rawValue };
    }
  }
  return null;
}

function unquoteKey(key: string): string {
  const trimmed = key.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseTomlValue(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t');
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
    return trimmed.slice(1, -1);
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    const parts: string[] = [];
    let current = '';
    let inDouble = false;
    let inSingle = false;
    let depth = 0;
    let escaped = false;
    for (let i = 0; i < inner.length; i += 1) {
      const ch = inner[i];
      if (escaped) {
        current += ch;
        escaped = false;
        continue;
      }
      if (inDouble) {
        current += ch;
        if (ch === '\\') escaped = true;
        else if (ch === '"') inDouble = false;
        continue;
      }
      if (inSingle) {
        current += ch;
        if (ch === "'") inSingle = false;
        continue;
      }
      if (ch === '"') {
        inDouble = true;
        current += ch;
      } else if (ch === "'") {
        inSingle = true;
        current += ch;
      } else if (ch === '[' || ch === '{') {
        depth += 1;
        current += ch;
      } else if (ch === ']' || ch === '}') {
        depth -= 1;
        current += ch;
      } else if (ch === ',' && depth === 0) {
        if (current.trim()) parts.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) parts.push(current.trim());
    return parts.map(parseTomlValue);
  }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    const inner = trimmed.slice(1, -1).trim();
    const obj: Record<string, unknown> = {};
    if (!inner) return obj;
    const parts: string[] = [];
    let current = '';
    let inDouble = false;
    let inSingle = false;
    let depth = 0;
    let escaped = false;
    for (let i = 0; i < inner.length; i += 1) {
      const ch = inner[i];
      if (escaped) {
        current += ch;
        escaped = false;
        continue;
      }
      if (inDouble) {
        current += ch;
        if (ch === '\\') escaped = true;
        else if (ch === '"') inDouble = false;
        continue;
      }
      if (inSingle) {
        current += ch;
        if (ch === "'") inSingle = false;
        continue;
      }
      if (ch === '"') {
        inDouble = true;
        current += ch;
      } else if (ch === "'") {
        inSingle = true;
        current += ch;
      } else if (ch === '[' || ch === '{') {
        depth += 1;
        current += ch;
      } else if (ch === ']' || ch === '}') {
        depth -= 1;
        current += ch;
      } else if (ch === ',' && depth === 0) {
        if (current.trim()) parts.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) parts.push(current.trim());
    for (const part of parts) {
      const kv = splitKeyValue(part);
      if (kv) {
        obj[unquoteKey(kv.key)] = parseTomlValue(kv.rawValue);
      }
    }
    return obj;
  }
  return trimmed;
}

function parseModeString(raw: string): { resolution: string; refreshRate: string } {
  const m = raw.trim().match(/^(\d+x\d+)(?:@([\d.]+)(?:Hz)?)?$/i);
  if (m) return { resolution: m[1], refreshRate: m[2] ?? '' };
  return { resolution: raw.trim(), refreshRate: '' };
}

function parsePositionString(raw: unknown): string {
  if (Array.isArray(raw) && raw.length >= 2) {
    return `${Number(raw[0]) || 0},${Number(raw[1]) || 0}`;
  }
  if (typeof raw === 'string') return raw.replace(/\s+/g, '');
  return '0,0';
}

function escapeTomlString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

function quoteTomlString(value: string): string {
  return `"${escapeTomlString(value)}"`;
}

function formatKeyForToml(key: string): string {
  return /^[a-zA-Z0-9_-]+$/.test(key) ? key : quoteTomlString(key);
}

export function parseUmbrielConfig(raw: string): UmbrielConfigModel {
  const model = createDefaultUmbrielModel();
  if (!raw || !raw.trim()) return model;

  // Reset collection fields so we faithfully reflect the document when present
  let sawKeybinds = false;
  let sawOutputs = false;
  let sawDevices = false;
  let sawRules = false;
  let sawAutostart = false;

  const parsedKeybinds: UmbrielKeybind[] = [];
  const parsedOutputs = new Map<string, UmbrielOutputConfig>();
  const parsedDevices: UmbrielInputDeviceConfig[] = [];
  const parsedRules: UmbrielWindowRule[] = [];

  let activeSection = '';
  let activeDevice: UmbrielInputDeviceConfig | null = null;
  let activeRule: UmbrielWindowRule | null = null;

  // Extract metadata comments from top (optional hints for font/wallpaper if stored)
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const trimmedFull = rawLine.trim();

    if (trimmedFull.startsWith('# umbriel-meta:')) {
      const metaRaw = trimmedFull.slice('# umbriel-meta:'.length).trim();
      const kv = splitKeyValue(metaRaw);
      if (kv) {
        const k = kv.key.trim();
        const v = String(parseTomlValue(kv.rawValue));
        if (k === 'font' && v) model.general.font = v;
        if (k === 'font_size' && Number(v) > 0) model.general.fontSize = Number(v);
        if (k === 'wallpaper' && v) model.colors.wallpaper = v;
      }
      continue;
    }

    const stripped = stripInlineComment(rawLine).trim();
    if (!stripped) continue;

    // Array of tables: [[section]]
    const arrayTableMatch = stripped.match(/^\[\[([^\]]+)\]\]$/);
    if (arrayTableMatch) {
      activeSection = arrayTableMatch[1].trim();
      if (activeSection === 'input.device') {
        sawDevices = true;
        activeDevice = {
          id: `dev-${parsedDevices.length + 1}`,
          name: 'touchpad',
          tap: true,
          naturalScroll: false,
          dwt: true,
          leftHanded: false,
          scrollMethod: 'two_finger',
          clickMethod: 'clickfinger',
          accelProfile: 'adaptive',
          sensitivity: 0,
        };
        parsedDevices.push(activeDevice);
        activeRule = null;
      } else if (activeSection === 'window_rule') {
        sawRules = true;
        activeRule = { id: `wr-${parsedRules.length + 1}` };
        parsedRules.push(activeRule);
        activeDevice = null;
      } else {
        activeDevice = null;
        activeRule = null;
      }
      continue;
    }

    // Standard table: [section]
    const tableMatch = stripped.match(/^\[([^\]]+)\]$/);
    if (tableMatch) {
      activeSection = tableMatch[1].trim();
      activeDevice = null;
      activeRule = null;
      if (activeSection === 'keybinds') {
        sawKeybinds = true;
      } else if (activeSection.startsWith('output.')) {
        sawOutputs = true;
        const rest = activeSection.slice('output.'.length);
        const outName = unquoteKey(rest.endsWith('.layout') ? rest.slice(0, -'.layout'.length) : rest);
        if (!parsedOutputs.has(outName)) {
          parsedOutputs.set(outName, {
            id: `out-${parsedOutputs.size + 1}`,
            name: outName,
            resolution: '1920x1080',
            refreshRate: '60',
            position: '0,0',
            scale: 1,
            transform: 'normal',
            vrr: 'off',
            hdr: 'off',
            directScanout: false,
            tearing: false,
            bitDepth: 8,
            workspaceAxis: 'vertical',
            layoutMode: '',
            wallpaper: model.colors.wallpaper,
          });
        }
      }
      continue;
    }

    // Multi-line array accumulation (simple bracket balance)
    let combined = stripped;
    let openBrackets = (combined.match(/\[/g) ?? []).length - (combined.match(/\]/g) ?? []).length;
    while (openBrackets > 0 && i + 1 < lines.length) {
      i += 1;
      const nextStripped = stripInlineComment(lines[i]).trim();
      combined += ` ${nextStripped}`;
      openBrackets = (combined.match(/\[/g) ?? []).length - (combined.match(/\]/g) ?? []).length;
    }

    const kv = splitKeyValue(combined);
    if (!kv) {
      model.extraLines.push(rawLine);
      continue;
    }

    const key = unquoteKey(kv.key);
    const val = parseTomlValue(kv.rawValue);

    if (activeSection === 'include') {
      if (key === 'files' && Array.isArray(val)) model.includes.files = val.map(String);
    } else if (activeSection === 'include.optional') {
      if (key === 'files' && Array.isArray(val)) model.includes.optionalFiles = val.map(String);
    } else if (activeSection === 'general') {
      if (key === 'autostart' && Array.isArray(val)) {
        sawAutostart = true;
        model.general.autostart = val.map(String);
      } else if (key === 'xwayland') model.general.xwayland = Boolean(val);
      else if (key === 'xwayland_native_resolution') model.general.xwaylandNativeResolution = Boolean(val);
      else if (key === 'focus_on_activate') model.general.focusOnActivate = Boolean(val);
      else if (key === 'attach_modal_dialogs') model.general.attachModalDialogs = Boolean(val);
    } else if (activeSection === 'layout') {
      if (key === 'mode' && typeof val === 'string' && VALID_LAYOUT_MODES.includes(val as UmbrielLayoutMode)) {
        model.layout.mode = val as UmbrielLayoutMode;
      } else if (key === 'gap' && typeof val === 'number') model.layout.gap = val;
      else if (key === 'extent_presets' && Array.isArray(val)) {
        model.layout.extentPresets = val.map(Number).filter((n) => !Number.isNaN(n) && n > 0 && n <= 1);
      } else if (key === 'client_maximize') {
        if (val === 'column' || val === 'edges') {
          model.layout.clientMaximize = val;
        } else {
          model.layout.clientMaximize = val === false ? 'edges' : 'column';
        }
      }
    } else if (activeSection === 'layout.scrolling') {
      const scrolling = model.layout.scrolling ?? {
        defaultExtentFraction: 0.82,
        centerFocused: 'always' as UmbrielCenterFocused,
        centerUnderfullStrip: true,
      };
      if (key === 'default_extent_fraction' && typeof val === 'number') {
        scrolling.defaultExtentFraction = Math.min(4, Math.max(0.1, val));
      } else if (
        key === 'center_focused' &&
        typeof val === 'string' &&
        VALID_CENTER_FOCUSED.includes(val as UmbrielCenterFocused)
      ) {
        scrolling.centerFocused = val as UmbrielCenterFocused;
      } else if (key === 'center_underfull_strip') {
        scrolling.centerUnderfullStrip = Boolean(val);
      }
      model.layout.scrolling = scrolling;
    } else if (activeSection === 'appearance') {
      if (key === 'prefer_no_csd') model.appearance.preferNoCsd = Boolean(val);
      else if (key === 'border_width' && typeof val === 'number') model.appearance.borderWidth = val;
      else if (key === 'outer_border_width' && typeof val === 'number') model.appearance.outerBorderWidth = val;
      else if (key === 'corner_radius' && typeof val === 'number') model.appearance.cornerRadius = val;
      else if (key === 'corner_shape' && typeof val === 'string' && VALID_CORNER_SHAPES.includes(val as UmbrielCornerShape)) {
        model.appearance.cornerShape = val as UmbrielCornerShape;
      }
    } else if (activeSection === 'appearance.shadow') {
      if (key === 'enabled') model.appearance.shadow.enabled = Boolean(val);
      else if (key === 'softness' && typeof val === 'number') model.appearance.shadow.softness = val;
      else if (key === 'offset_x' && typeof val === 'number') model.appearance.shadow.offsetX = val;
      else if (key === 'offset_y' && typeof val === 'number') model.appearance.shadow.offsetY = val;
    } else if (activeSection === 'appearance.blur') {
      if (key === 'enabled') model.appearance.blur.enabled = Boolean(val);
      else if (key === 'optimized') model.appearance.blur.optimized = Boolean(val);
      else if (key === 'passes' && typeof val === 'number') model.appearance.blur.passes = val;
      else if (key === 'radius' && typeof val === 'number') model.appearance.blur.radius = val;
      else if (key === 'noise' && typeof val === 'number') model.appearance.blur.noise = val;
      else if (key === 'brightness' && typeof val === 'number') model.appearance.blur.brightness = val;
      else if (key === 'contrast' && typeof val === 'number') model.appearance.blur.contrast = val;
      else if (key === 'saturation' && typeof val === 'number') model.appearance.blur.saturation = val;
    } else if (activeSection === 'colors.border') {
      if (key === 'focused' && typeof val === 'string') model.colors.border.focused = val;
      else if (key === 'unfocused' && typeof val === 'string') model.colors.border.unfocused = val;
      else if (key === 'outer' && typeof val === 'string') model.colors.border.outer = val;
    } else if (activeSection === 'colors.overview') {
      if ((key === 'background_tint' || key === 'background') && typeof val === 'string') {
        model.colors.overview.background = val;
      } else if ((key === 'badge' || key === 'accent') && typeof val === 'string') {
        model.colors.overview.accent = val;
      }
    } else if (activeSection === 'animation') {
      if (key === 'enabled') model.animation.enabled = Boolean(val);
    } else if (activeSection.startsWith('animation.')) {
      const sub = activeSection.slice('animation.'.length);
      const map: Record<string, keyof UmbrielConfigModel['animation']> = {
        windows_in: 'windowsIn',
        windows_out: 'windowsOut',
        windows_move: 'windowsMove',
        windows_resize: 'windowsResize',
        workspaces: 'workspaces',
        overview: 'overview',
      };
      const field = map[sub];
      if (field && field !== 'enabled') {
        const entry = model.animation[field] as UmbrielAnimationItem;
        if (key === 'enabled') entry.enabled = Boolean(val);
        else if (key === 'style' && typeof val === 'string' && VALID_ANIM_STYLES.includes(val as UmbrielAnimationStyle)) {
          entry.style = val as UmbrielAnimationStyle;
        } else if (key === 'scale' && typeof val === 'number') entry.scale = val;
        else if (key === 'duration_ms' && typeof val === 'number') entry.durationMs = val;
        else if (key === 'curve' && typeof val === 'string') entry.curve = val;
      }
    } else if (activeSection.startsWith('output.')) {
      const rest = activeSection.slice('output.'.length);
      const isLayoutSub = rest.endsWith('.layout');
      const outName = unquoteKey(isLayoutSub ? rest.slice(0, -'.layout'.length) : rest);
      const out = parsedOutputs.get(outName);
      if (out) {
        if (isLayoutSub) {
          if (key === 'mode' && typeof val === 'string' && VALID_LAYOUT_MODES.includes(val as UmbrielLayoutMode)) {
            out.layoutMode = val as UmbrielLayoutMode;
          }
        } else {
          if (key === 'mode' && typeof val === 'string') {
            const parsedMode = parseModeString(val);
            out.resolution = parsedMode.resolution;
            out.refreshRate = parsedMode.refreshRate;
          } else if (key === 'resolution' && typeof val === 'string') out.resolution = val;
          else if (key === 'refresh_rate' || key === 'refresh') out.refreshRate = String(val);
          else if (key === 'position') out.position = parsePositionString(val);
          else if (key === 'scale' && typeof val === 'number') out.scale = val;
          else if (key === 'transform' && typeof val === 'string' && VALID_TRANSFORMS.includes(val as UmbrielTransform)) {
            out.transform = val as UmbrielTransform;
          } else if (key === 'vrr') {
            out.vrr = val === true ? 'on' : val === false ? 'off' : (String(val) as UmbrielVrrMode);
          } else if (key === 'hdr') {
            out.hdr = val === true ? 'on' : val === false ? 'off' : (String(val) as UmbrielHdrMode);
          } else if (key === 'direct_scanout') out.directScanout = Boolean(val);
          else if (key === 'tearing') out.tearing = Boolean(val);
          else if (key === 'bit_depth' && typeof val === 'number') out.bitDepth = val;
          else if (key === 'workspace_axis' && typeof val === 'string' && VALID_WORKSPACE_AXES.includes(val as UmbrielWorkspaceAxis)) {
            out.workspaceAxis = val as UmbrielWorkspaceAxis;
          } else if (key === 'wallpaper' && typeof val === 'string') out.wallpaper = val;
        }
      }
    } else if (activeSection === 'input') {
      if (key === 'middle_click_paste') model.input.middleClickPaste = Boolean(val);
      else if (key === 'layout' && typeof val === 'string') model.input.keyboard.layout = val;
      else if (key === 'variant' && typeof val === 'string') model.input.keyboard.variant = val;
      else if (key === 'options' && typeof val === 'string') model.input.keyboard.options = val;
      else if (key === 'model' && typeof val === 'string') model.input.keyboard.model = val;
      else if (key === 'track_layout' && (val === 'global' || val === 'window')) {
        model.input.keyboard.trackLayout = val;
      }
    } else if (activeSection === 'input.keyboard') {
      if (key === 'layout' && typeof val === 'string') model.input.keyboard.layout = val;
      else if (key === 'variant' && typeof val === 'string') model.input.keyboard.variant = val;
      else if (key === 'options' && typeof val === 'string') model.input.keyboard.options = val;
      else if (key === 'model' && typeof val === 'string') model.input.keyboard.model = val;
      else if (key === 'track_layout' && (val === 'global' || val === 'window')) {
        model.input.keyboard.trackLayout = val;
      } else if (key === 'numlock_toggle') model.input.keyboard.numlockToggle = Boolean(val);
      else if (key === 'repeat_delay' && typeof val === 'number') model.input.keyboard.repeatDelay = val;
      else if (key === 'repeat_rate' && typeof val === 'number') model.input.keyboard.repeatRate = val;
    } else if (activeSection === 'input.device' && activeDevice) {
      if (key === 'name' && typeof val === 'string') activeDevice.name = val;
      else if (key === 'tap') activeDevice.tap = Boolean(val);
      else if (key === 'natural_scroll') activeDevice.naturalScroll = Boolean(val);
      else if (key === 'disable_while_typing' || key === 'dwt') activeDevice.dwt = Boolean(val);
      else if (key === 'left_handed') activeDevice.leftHanded = Boolean(val);
      else if (key === 'scroll_method' && typeof val === 'string') {
        activeDevice.scrollMethod = val as UmbrielInputDeviceConfig['scrollMethod'];
      } else if (key === 'click_method' && typeof val === 'string') {
        activeDevice.clickMethod = val as UmbrielInputDeviceConfig['clickMethod'];
      } else if (key === 'accel_profile' && (val === 'adaptive' || val === 'flat')) {
        activeDevice.accelProfile = val;
      } else if (key === 'sensitivity' && typeof val === 'number') activeDevice.sensitivity = val;
    } else if (activeSection === 'keybinds') {
      let action = '';
      let repeat: boolean | undefined;
      if (typeof val === 'string') {
        action = val;
      } else if (val && typeof val === 'object' && !Array.isArray(val)) {
        const rec = val as Record<string, unknown>;
        action = String(rec.action ?? '');
        if (typeof rec.repeat === 'boolean') repeat = rec.repeat;
      }
      if (key) {
        parsedKeybinds.push({
          id: `kb-${parsedKeybinds.length + 1}`,
          chord: key,
          action,
          ...(repeat !== undefined ? { repeat } : {}),
        });
      }
    } else if (activeSection === 'window_rule' && activeRule) {
      if (key === 'match' && val && typeof val === 'object' && !Array.isArray(val)) {
        const m = val as Record<string, unknown>;
        if (typeof m.app_id === 'string') activeRule.matchAppId = m.app_id;
        if (typeof m.title === 'string') activeRule.matchTitle = m.title;
        if (typeof m.xdg_tag === 'string') activeRule.matchXdgTag = m.xdg_tag;
        if (typeof m.output === 'string') activeRule.matchOutput = m.output;
        if (typeof m.layout === 'string') activeRule.matchLayout = m.layout;
      } else if (key === 'match.app_id' && typeof val === 'string') activeRule.matchAppId = val;
      else if (key === 'match.title' && typeof val === 'string') activeRule.matchTitle = val;
      else if (key === 'match.xdg_tag' && typeof val === 'string') activeRule.matchXdgTag = val;
      else if (key === 'match.output' && typeof val === 'string') activeRule.matchOutput = val;
      else if (key === 'match.layout' && typeof val === 'string') activeRule.matchLayout = val;
      else if (key === 'default_workspace' && typeof val === 'number') activeRule.defaultWorkspace = val;
      else if (key === 'default_output' && typeof val === 'string') activeRule.defaultOutput = val;
      else if (key === 'default_floating') activeRule.defaultFloating = Boolean(val);
      else if (key === 'default_scratchpad') activeRule.defaultScratchpad = Boolean(val);
      else if (
        key === 'default_floating_size_px' ||
        key === 'default_floating_size' ||
        key === 'default_size'
      ) {
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          const sz = val as Record<string, unknown>;
          const w = Number(sz.width);
          const h = Number(sz.height);
          if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
            activeRule.defaultSize = [w, h];
          }
        } else if (Array.isArray(val) && val.length >= 2) {
          activeRule.defaultSize = [Number(val[0]) || 800, Number(val[1]) || 600];
        }
      } else if (key === 'opacity' && typeof val === 'number') activeRule.opacity = val;
      else if (key === 'border_width' && typeof val === 'number') activeRule.borderWidth = val;
      else if (key === 'corner_radius' && typeof val === 'number') activeRule.cornerRadius = val;
      else if (key === 'shadow') activeRule.shadow = Boolean(val);
      else if (key === 'blur') activeRule.blur = Boolean(val);
      else if (key === 'blur_optimized') activeRule.blurOptimized = Boolean(val);
      else if (key === 'vrr') activeRule.vrr = Boolean(val);
      else if (key === 'tearing') activeRule.tearing = Boolean(val);
    } else {
      model.extraLines.push(rawLine);
    }
  }

  if (sawKeybinds) model.keybinds = parsedKeybinds;
  if (sawOutputs && parsedOutputs.size > 0) model.outputs = Array.from(parsedOutputs.values());
  if (sawDevices) model.input.devices = parsedDevices;
  if (sawRules) model.windowRules = parsedRules;
  if (!sawAutostart && raw.includes('[general]')) {
    // Keep existing default only if autostart wasn't cleared explicitly
  }

  // Derive convenience terminal/launcher/mod helpers from parsed keybinds
  const termBind = model.keybinds.find(
    (k) => k.chord.toLowerCase().endsWith('+return') && k.action.startsWith('spawn ')
  );
  if (termBind) {
    model.general.term = termBind.action.slice('spawn '.length).trim();
  }
  const menuBind = model.keybinds.find(
    (k) =>
      (k.chord.toLowerCase() === 'mod' ||
        k.chord.toLowerCase().endsWith('+d') ||
        k.chord.toLowerCase().endsWith('+space')) &&
      k.action.startsWith('spawn ') &&
      /(wofi|fuzzel|rofi|bemenu|tofi|noctalia)/i.test(k.action)
  );
  if (menuBind) {
    model.general.menu = menuBind.action.slice('spawn '.length).trim();
  }
  if (model.keybinds.some((k) => k.chord.startsWith('Super+'))) model.general.mod = 'Super';
  else if (model.keybinds.some((k) => k.chord.startsWith('Alt+') && k.chord.includes('Return'))) {
    model.general.mod = 'Alt';
  } else {
    model.general.mod = 'Mod';
  }

  return model;
}

const ANIM_SECTIONS_WITH_STYLE = new Set(['windows_in', 'windows_out', 'workspaces']);
const ANIM_SECTIONS_WITH_SCALE = new Set(['windows_in', 'windows_out']);

function serializeAnimationTable(sectionName: string, item: UmbrielAnimationItem): string {
  const lines = [
    `[animation.${sectionName}]`,
    `enabled = ${item.enabled}`,
  ];
  if (ANIM_SECTIONS_WITH_STYLE.has(sectionName)) {
    lines.push(`style = ${quoteTomlString(item.style)}`);
  }
  if (ANIM_SECTIONS_WITH_SCALE.has(sectionName) && item.scale !== undefined) {
    lines.push(`scale = ${item.scale}`);
  }
  lines.push(`duration_ms = ${Math.round(item.durationMs)}`);
  lines.push(`curve = ${quoteTomlString(item.curve)}`);
  return lines.join('\n');
}

function formatPositionArray(pos: string): string {
  const parts = (pos || '0,0')
    .replace(/[[\]\s]/g, '')
    .split(',')
    .map((n) => Math.round(Number(n) || 0));
  return `[${parts[0] ?? 0}, ${parts[1] ?? 0}]`;
}

export function serializeUmbrielConfig(model: UmbrielConfigModel): string {
  const blocks: string[] = [];

  blocks.push(
    [
      '# UmbrielWM configuration (~/.config/umbriel/config.toml)',
      '# Validate with: umbriel config validate',
      `# umbriel-meta: font = ${quoteTomlString(model.general.font)}`,
      `# umbriel-meta: font_size = ${model.general.fontSize}`,
      `# umbriel-meta: wallpaper = ${quoteTomlString(model.colors.wallpaper)}`,
    ].join('\n')
  );

  if (model.includes.files.length > 0) {
    blocks.push(
      `[include]\nfiles = [${model.includes.files.map(quoteTomlString).join(', ')}]`
    );
  }
  if (model.includes.optionalFiles.length > 0) {
    blocks.push(
      `[include.optional]\nfiles = [${model.includes.optionalFiles.map(quoteTomlString).join(', ')}]`
    );
  }

  blocks.push(
    [
      '[general]',
      `autostart = [${model.general.autostart.map(quoteTomlString).join(', ')}]`,
      `xwayland = ${model.general.xwayland}`,
      `xwayland_native_resolution = ${model.general.xwaylandNativeResolution}`,
      `focus_on_activate = ${model.general.focusOnActivate}`,
      `attach_modal_dialogs = ${model.general.attachModalDialogs}`,
    ].join('\n')
  );

  blocks.push(
    [
      '[layout]',
      `mode = ${quoteTomlString(model.layout.mode)}`,
      `gap = ${Math.max(0, Math.round(model.layout.gap))}`,
      `extent_presets = [${model.layout.extentPresets.join(', ')}]`,
      `client_maximize = ${quoteTomlString(model.layout.clientMaximize)}`,
    ].join('\n')
  );

  if (model.layout.scrolling) {
    const ext = Math.min(4, Math.max(0.1, Number(model.layout.scrolling.defaultExtentFraction) || 0.82));
    blocks.push(
      [
        '[layout.scrolling]',
        `default_extent_fraction = ${Number(ext.toFixed(2))}`,
        `center_focused = ${quoteTomlString(model.layout.scrolling.centerFocused)}`,
        `center_underfull_strip = ${Boolean(model.layout.scrolling.centerUnderfullStrip)}`,
      ].join('\n')
    );
  }

  blocks.push(
    [
      '[appearance]',
      `prefer_no_csd = ${model.appearance.preferNoCsd}`,
      `border_width = ${Math.max(0, Math.round(model.appearance.borderWidth))}`,
      `outer_border_width = ${Math.max(0, Math.round(model.appearance.outerBorderWidth))}`,
      `corner_radius = ${Math.max(0, Math.round(model.appearance.cornerRadius))}`,
    ].join('\n')
  );

  blocks.push(
    [
      '[appearance.shadow]',
      `enabled = ${model.appearance.shadow.enabled}`,
      `softness = ${Math.max(0, Math.round(model.appearance.shadow.softness))}`,
      `offset_x = ${Math.round(model.appearance.shadow.offsetX)}`,
      `offset_y = ${Math.round(model.appearance.shadow.offsetY)}`,
    ].join('\n')
  );

  blocks.push(
    [
      '[appearance.blur]',
      `enabled = ${model.appearance.blur.enabled}`,
      `optimized = ${model.appearance.blur.optimized}`,
      `passes = ${Math.max(0, Math.round(model.appearance.blur.passes))}`,
      `radius = ${Math.max(0, Math.round(model.appearance.blur.radius))}`,
      `noise = ${model.appearance.blur.noise}`,
      `brightness = ${model.appearance.blur.brightness}`,
      `contrast = ${model.appearance.blur.contrast}`,
      `saturation = ${model.appearance.blur.saturation}`,
    ].join('\n')
  );

  blocks.push(
    [
      '[colors.border]',
      `focused = ${quoteTomlString(ensureHexAlpha(model.colors.border.focused))}`,
      `unfocused = ${quoteTomlString(ensureHexAlpha(model.colors.border.unfocused))}`,
      `outer = ${quoteTomlString(ensureHexAlpha(model.colors.border.outer))}`,
    ].join('\n')
  );

  blocks.push(
    [
      '[colors.overview]',
      `background_tint = ${quoteTomlString(ensureHexAlpha(model.colors.overview.background, 'CC'))}`,
      `badge = ${quoteTomlString(ensureHexAlpha(model.colors.overview.accent))}`,
    ].join('\n')
  );

  blocks.push(
    [
      '[animation]',
      `enabled = ${model.animation.enabled}`,
      '',
      serializeAnimationTable('windows_in', model.animation.windowsIn),
      '',
      serializeAnimationTable('windows_out', model.animation.windowsOut),
      '',
      serializeAnimationTable('windows_move', model.animation.windowsMove),
      '',
      serializeAnimationTable('windows_resize', model.animation.windowsResize),
      '',
      serializeAnimationTable('workspaces', model.animation.workspaces),
      '',
      serializeAnimationTable('overview', model.animation.overview),
    ].join('\n')
  );

  for (const out of model.outputs) {
    const modeStr = out.refreshRate ? `${out.resolution}@${out.refreshRate}` : out.resolution;
    const outLines = [
      `[output.${formatKeyForToml(out.name)}]`,
      `mode = ${quoteTomlString(modeStr || '1920x1080@60')}`,
      `position = ${formatPositionArray(out.position)}`,
      `scale = ${out.scale}`,
      `transform = ${quoteTomlString(out.transform)}`,
      `vrr = ${quoteTomlString(out.vrr)}`,
      `hdr = ${quoteTomlString(out.hdr)}`,
      `direct_scanout = ${out.directScanout}`,
      `tearing = ${out.tearing}`,
      `bit_depth = ${out.bitDepth}`,
      `workspace_axis = ${quoteTomlString(out.workspaceAxis ?? 'vertical')}`,
    ];
    if (out.layoutMode) {
      outLines.push('');
      outLines.push(`[output.${formatKeyForToml(out.name)}.layout]`);
      outLines.push(`mode = ${quoteTomlString(out.layoutMode)}`);
    }
    blocks.push(outLines.join('\n'));
  }

  const inputLines = [
    '[input]',
    `middle_click_paste = ${model.input.middleClickPaste}`,
    '',
    '[input.keyboard]',
    `layout = ${quoteTomlString(model.input.keyboard.layout)}`,
    `variant = ${quoteTomlString(model.input.keyboard.variant)}`,
    `options = ${quoteTomlString(model.input.keyboard.options)}`,
  ];
  if (model.input.keyboard.model) {
    inputLines.push(`model = ${quoteTomlString(model.input.keyboard.model)}`);
  }
  inputLines.push(`track_layout = ${quoteTomlString(model.input.keyboard.trackLayout)}`);
  inputLines.push(`numlock_toggle = ${model.input.keyboard.numlockToggle}`);
  inputLines.push(`repeat_delay = ${model.input.keyboard.repeatDelay}`);
  inputLines.push(`repeat_rate = ${model.input.keyboard.repeatRate}`);
  blocks.push(inputLines.join('\n'));

  for (const dev of model.input.devices) {
    blocks.push(
      [
        '[[input.device]]',
        `name = ${quoteTomlString(dev.name)}`,
        `tap = ${dev.tap}`,
        `natural_scroll = ${dev.naturalScroll}`,
        `disable_while_typing = ${dev.dwt}`,
        `left_handed = ${dev.leftHanded}`,
        `scroll_method = ${quoteTomlString(dev.scrollMethod)}`,
        `click_method = ${quoteTomlString(dev.clickMethod)}`,
        `accel_profile = ${quoteTomlString(dev.accelProfile)}`,
        `sensitivity = ${dev.sensitivity}`,
      ].join('\n')
    );
  }

  const bindLines = ['[keybinds]'];
  for (const bind of model.keybinds) {
    if (bind.comment) bindLines.push(`# ${bind.comment}`);
    const keyPart = quoteTomlString(bind.chord);
    if (bind.repeat !== undefined) {
      bindLines.push(
        `${keyPart} = { action = ${quoteTomlString(bind.action)}, repeat = ${bind.repeat} }`
      );
    } else {
      bindLines.push(`${keyPart} = ${quoteTomlString(bind.action)}`);
    }
  }
  blocks.push(bindLines.join('\n'));

  for (const rule of model.windowRules) {
    const rLines = ['[[window_rule]]'];
    const matchParts: string[] = [];
    if (rule.matchAppId) matchParts.push(`app_id = ${quoteTomlString(rule.matchAppId)}`);
    if (rule.matchTitle) matchParts.push(`title = ${quoteTomlString(rule.matchTitle)}`);
    if (rule.matchXdgTag) matchParts.push(`xdg_tag = ${quoteTomlString(rule.matchXdgTag)}`);
    if (rule.matchOutput) matchParts.push(`output = ${quoteTomlString(rule.matchOutput)}`);
    if (rule.matchLayout) matchParts.push(`layout = ${quoteTomlString(rule.matchLayout)}`);
    rLines.push(`match = { ${matchParts.join(', ')} }`);
    if (rule.defaultWorkspace !== undefined) rLines.push(`default_workspace = ${rule.defaultWorkspace}`);
    if (rule.defaultOutput) rLines.push(`default_output = ${quoteTomlString(rule.defaultOutput)}`);
    if (rule.defaultFloating !== undefined) rLines.push(`default_floating = ${rule.defaultFloating}`);
    if (rule.defaultSize) {
      const [w, h] = rule.defaultSize;
      if (w > 0 && h > 0 && w <= 1 && h <= 1) {
        rLines.push(`default_floating_size = { width = ${w}, height = ${h} }`);
      } else {
        rLines.push(`default_floating_size_px = { width = ${Math.round(w)}, height = ${Math.round(h)} }`);
      }
    }
    if (rule.defaultScratchpad !== undefined) rLines.push(`default_scratchpad = ${rule.defaultScratchpad}`);
    if (rule.opacity !== undefined) rLines.push(`opacity = ${rule.opacity}`);
    if (rule.borderWidth !== undefined) rLines.push(`border_width = ${rule.borderWidth}`);
    if (rule.cornerRadius !== undefined) rLines.push(`corner_radius = ${rule.cornerRadius}`);
    if (rule.shadow !== undefined) rLines.push(`shadow = ${rule.shadow}`);
    if (rule.blur !== undefined) rLines.push(`blur = ${rule.blur}`);
    if (rule.blurOptimized !== undefined) rLines.push(`blur_optimized = ${rule.blurOptimized}`);
    if (rule.vrr !== undefined) rLines.push(`vrr = ${rule.vrr}`);
    if (rule.tearing !== undefined) rLines.push(`tearing = ${rule.tearing}`);
    blocks.push(rLines.join('\n'));
  }

  if (model.extraLines.length > 0) {
    blocks.push(model.extraLines.join('\n'));
  }

  return `${blocks.join('\n\n')}\n`;
}

export function validateUmbrielConfig(raw: string): UmbrielDiagnostic[] {
  const diagnostics: UmbrielDiagnostic[] = [];
  const lines = raw.split(/\r?\n/);

  let activeSection = '';
  const seenKeybinds = new Map<string, number>();
  let currentRuleLine = 0;
  let currentRuleHasMatch = true;

  const flushRule = () => {
    if (currentRuleLine > 0 && !currentRuleHasMatch) {
      diagnostics.push({
        line: currentRuleLine,
        column: 1,
        severity: 'warning',
        message: '[[window_rule]] не содержит поля match — правило не применится ни к одному окну.',
      });
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const lineNo = i + 1;
    const stripped = stripInlineComment(lines[i]).trim();
    if (!stripped) continue;

    if (stripped.startsWith('[')) {
      if (!stripped.endsWith(']')) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: 'Незакрытая квадратная скобка в заголовке TOML-секции.',
        });
        continue;
      }

      if (activeSection === 'window_rule') flushRule();

      const isArray = stripped.startsWith('[[') && stripped.endsWith(']]');
      const sectionName = isArray ? stripped.slice(2, -2).trim() : stripped.slice(1, -1).trim();
      activeSection = sectionName;

      if (sectionName === 'window_rule') {
        currentRuleLine = lineNo;
        currentRuleHasMatch = false;
      } else {
        currentRuleLine = 0;
        currentRuleHasMatch = true;
      }

      const isKnown =
        KNOWN_SECTIONS.has(sectionName) ||
        /^output\.[^.\s]+(\.layout)?$/.test(sectionName);
      if (!isKnown) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: `Неизвестная секция [${sectionName}]. Проверьте через umbriel config validate.`,
        });
      }
      continue;
    }

    // Detect unbalanced quotes on single line
    let dq = 0;
    let sq = 0;
    let inD = false;
    let inS = false;
    let esc = false;
    for (let j = 0; j < stripped.length; j += 1) {
      const ch = stripped[j];
      if (esc) {
        esc = false;
        continue;
      }
      if (inD) {
        if (ch === '\\') esc = true;
        else if (ch === '"') {
          inD = false;
          dq += 1;
        }
        continue;
      }
      if (inS) {
        if (ch === "'") {
          inS = false;
          sq += 1;
        }
        continue;
      }
      if (ch === '"') {
        inD = true;
        dq += 1;
      } else if (ch === "'") {
        inS = true;
        sq += 1;
      }
    }
    if (inD || inS) {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'error',
        message: 'Незакрытая кавычка в значении TOML.',
      });
      continue;
    }
    void dq;
    void sq;

    // Skip continuation lines of multi-line arrays
    if (stripped === ']' || stripped.startsWith('"') && stripped.endsWith(',')) continue;

    const kv = splitKeyValue(stripped);
    if (!kv) {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'error',
        message: 'Ожидалась запись формата key = value внутри TOML-секции.',
      });
      continue;
    }

    const key = unquoteKey(kv.key);
    const val = parseTomlValue(kv.rawValue);

    if (activeSection === 'layout' && key === 'mode') {
      if (typeof val !== 'string' || !VALID_LAYOUT_MODES.includes(val as UmbrielLayoutMode)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Недопустимый layout.mode "${String(val)}". Доступны: ${VALID_LAYOUT_MODES.join(', ')}.`,
        });
      }
    }

    if (activeSection === 'layout' && key === 'client_maximize') {
      if (val !== 'column' && val !== 'edges') {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'layout.client_maximize должен быть "column" или "edges".',
        });
      }
    }

    if (activeSection === 'layout.scrolling') {
      if (key === 'default_extent_fraction') {
        if (typeof val !== 'number' || val < 0.1 || val > 4) {
          diagnostics.push({
            line: lineNo,
            column: 1,
            severity: 'error',
            message: 'layout.scrolling.default_extent_fraction должен быть числом от 0.1 до 4.0.',
          });
        }
      } else if (key === 'center_focused') {
        if (typeof val !== 'string' || !VALID_CENTER_FOCUSED.includes(val as UmbrielCenterFocused)) {
          diagnostics.push({
            line: lineNo,
            column: 1,
            severity: 'error',
            message: `Недопустимый center_focused "${String(val)}". Доступны: ${VALID_CENTER_FOCUSED.join(', ')}.`,
          });
        }
      } else if (key === 'expand_single_column') {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'Параметр expand_single_column удалён из актуальных версий UmbrielWM. Используйте default_extent_fraction + center_focused.',
        });
      }
    }

    if (activeSection === 'appearance' && key === 'corner_shape') {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'warning',
        message: 'Ключ appearance.corner_shape не поддерживается вашей версией Umbriel и игнорируется.',
      });
    }

    if (activeSection === 'colors.overview' && (key === 'background' || key === 'accent')) {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'warning',
        message: `В [colors.overview] вместо "${key}" используйте "${key === 'background' ? 'background_tint' : 'badge'}".`,
      });
    }

    if (
      (activeSection === 'animation.windows_move' ||
        activeSection === 'animation.windows_resize' ||
        activeSection === 'animation.overview') &&
      key === 'style'
    ) {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'warning',
        message: `Ключ style не поддерживается в [${activeSection}].`,
      });
    }

    if (activeSection === 'animation.overview' && key === 'scale') {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'warning',
        message: 'Ключ scale не поддерживается в [animation.overview].',
      });
    }

    if (activeSection.startsWith('animation.') && key === 'style') {
      if (typeof val !== 'string' || !VALID_ANIM_STYLES.includes(val as UmbrielAnimationStyle)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Недопустимый стиль анимации "${String(val)}". Доступны: ${VALID_ANIM_STYLES.join(', ')}.`,
        });
      }
    }

    if (activeSection.startsWith('colors.') && typeof val === 'string') {
      if (!isValidHexColor(val)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Некорректный HEX-цвет "${val}". Используйте формат #RRGGBB или #RRGGBBAA.`,
        });
      }
    }

    if (activeSection.startsWith('output.') && !activeSection.endsWith('.layout')) {
      if (key === 'transform' && typeof val === 'string' && !VALID_TRANSFORMS.includes(val as UmbrielTransform)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Недопустимый transform "${val}".`,
        });
      }
      if (key === 'vrr' && typeof val === 'string' && !VALID_VRR_MODES.includes(val as UmbrielVrrMode)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Недопустимый vrr "${val}". Используйте off, on или fullscreen.`,
        });
      }
      if (key === 'hdr' && typeof val === 'string' && !VALID_HDR_MODES.includes(val as UmbrielHdrMode)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Недопустимый hdr "${val}". Используйте off, auto или on.`,
        });
      }
      if (
        key === 'workspace_axis' &&
        typeof val === 'string' &&
        !VALID_WORKSPACE_AXES.includes(val as UmbrielWorkspaceAxis)
      ) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Недопустимый workspace_axis "${val}". Используйте vertical или horizontal.`,
        });
      }
      if (key === 'position' && !(Array.isArray(val) && val.length === 2 && val.every((n) => typeof n === 'number'))) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'output.*.position должен быть массивом целых чисел, например: position = [0, 0].',
        });
      }
    }

    if (
      activeSection === 'input' &&
      (key === 'layout' || key === 'variant' || key === 'options' || key === 'track_layout' || key === 'model')
    ) {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'warning',
        message: `Ключ "${key}" должен находиться в секции [input.keyboard], а не [input].`,
      });
    }

    if (activeSection === 'input.device' && key === 'dwt') {
      diagnostics.push({
        line: lineNo,
        column: 1,
        severity: 'warning',
        message: 'В [[input.device]] вместо "dwt" используйте "disable_while_typing".',
      });
    }

    if ((activeSection === 'input' || activeSection === 'input.keyboard') && key === 'track_layout') {
      if (val !== 'global' && val !== 'window') {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `track_layout должен быть "global" или "window".`,
        });
      }
    }

    if (activeSection === 'keybinds') {
      const normalizedChord = key.toLowerCase();
      if (seenKeybinds.has(normalizedChord)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: `Дубликат клавиши "${key}" (ранее на строке ${seenKeybinds.get(normalizedChord)}).`,
        });
      } else {
        seenKeybinds.set(normalizedChord, lineNo);
      }

      const actionStr =
        typeof val === 'string'
          ? val
          : val && typeof val === 'object' && !Array.isArray(val)
          ? String((val as Record<string, unknown>).action ?? '')
          : '';

      const trimmedAction = actionStr.trim();
      if (/^(spawn|workspace-switch|workspace-set-layout):/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Устаревший синтаксис с двоеточием "${actionStr}". Используйте пробел, например: "spawn kitty".`,
        });
      }
      if (/^spawn\s+noctalia\s+msg\s+mute-toggle\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: 'Команды "noctalia msg mute-toggle" не существует. Используйте "noctalia msg volume-mute" (или "mic-mute").',
        });
      }
      if (/^workspace-set-layout\s+cycle\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: 'Аргумент "cycle" не поддерживается в workspace-set-layout. Используйте режим (scrolling|dwindle|master|stacking) или "workspace-set-layout toggle scrolling master".',
        });
      }
      if (/dpms\s+(off|on)\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: 'Используйте "dpms-off" / "dpms-on" вместо "dpms off/on".',
        });
      }
      if (/umbriel\s+msg\s+get-layout\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: 'Команды "umbriel msg get-layout" не существует. Используйте запрос "umbriel workspaces --json".',
        });
      }
      if (/^window-cycle-width\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'В вашей версии Umbriel используйте "window-cycle-primary-extent" вместо "window-cycle-width".',
        });
      }
      if (/^window-toggle-pin\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'В вашей версии Umbriel используйте "window-toggle-pinned" вместо "window-toggle-pin".',
        });
      }
      if (/^screenshot-output\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'Неизвестное действие "screenshot-output". Используйте "spawn noctalia msg screenshot-fullscreen".',
        });
      }
      if (/^screenshot-region\b/.test(trimmedAction)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'Неизвестное действие "screenshot-region". Используйте "spawn noctalia msg screenshot-region".',
        });
      }
      if (!trimmedAction) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: `Пустое действие для клавиши "${key}". Используйте "unbind", чтобы снять бинд.`,
        });
      }
    }

    if (activeSection === 'window_rule') {
      if (key === 'default_size') {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: 'В [[window_rule]] вместо "default_size" используйте "default_floating_size_px = { width = W, height = H }" или "default_floating_size = { width = 0.7, height = 0.7 }".',
        });
      }
      if ((key === 'default_floating_size' || key === 'default_floating_size_px') && Array.isArray(val)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: `В [[window_rule]] "${key}" ожидает таблицу { width = ..., height = ... }, а не массив [W, H]. Для пикселей используйте default_floating_size_px = { width = W, height = H }.`,
        });
      }
      if (key === 'match' || key.startsWith('match.')) {
        currentRuleHasMatch = true;
      }
    }
  }

  if (activeSection === 'window_rule') flushRule();

  return diagnostics;
}

/**
 * Upgrades legacy UmbrielWM keybind action names and array-style window_rule
 * floating sizes stored in older configs to valid current syntax.
 */
export function migrateLegacyUmbrielConfig(raw: string): string {
  return raw
    .replace(
      /^(\s*"[^"]+"\s*=\s*")window-cycle-width\b/gm,
      '$1window-cycle-primary-extent'
    )
    .replace(
      /^(\s*"[^"]+"\s*=\s*")window-toggle-pin(?!ned)\b/gm,
      '$1window-toggle-pinned'
    )
    .replace(
      /^(\s*"[^"]+"\s*=\s*")screenshot-output(".*)$/gm,
      '$1spawn noctalia msg screenshot-fullscreen$2'
    )
    .replace(
      /^(\s*"[^"]+"\s*=\s*")screenshot-region(".*)$/gm,
      '$1spawn noctalia msg screenshot-region$2'
    )
    .replace(
      /^(\s*)(?:default_floating_size|default_size)\s*=\s*\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]/gm,
      (_, indent: string, wStr: string, hStr: string) => {
        const w = Number(wStr);
        const h = Number(hStr);
        if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 && w <= 1 && h <= 1) {
          return `${indent}default_floating_size = { width = ${w}, height = ${h} }`;
        }
        return `${indent}default_floating_size_px = { width = ${Math.round(w) || 800}, height = ${Math.round(h) || 600} }`;
      }
    );
}


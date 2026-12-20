import {
  UmbrielAnimationItem,
  UmbrielAnimationStyle,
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
} from './types';

export const VALID_LAYOUT_MODES: readonly UmbrielLayoutMode[] = [
  'scrolling',
  'dwindle',
  'master',
  'stacking',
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

export const KNOWN_SECTIONS = new Set([
  'include',
  'include.optional',
  'general',
  'layout',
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
      extentPresets: [0.333, 0.5, 0.667],
      clientMaximize: true,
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
      { id: 'kb-term', chord: 'Mod+Return', action: 'spawn foot' },
      { id: 'kb-menu', chord: 'Mod+Space', action: 'spawn noctalia msg panel-toggle launcher' },
      { id: 'kb-cc', chord: 'Mod+Shift+C', action: 'spawn noctalia msg panel-toggle control-center' },
      { id: 'kb-settings', chord: 'Mod+Shift+S', action: 'spawn noctalia msg settings-toggle' },
      { id: 'kb-clip', chord: 'Mod+V', action: 'spawn noctalia msg panel-toggle clipboard' },
      { id: 'kb-lock', chord: 'Mod+Shift+L', action: 'spawn noctalia msg session lock' },
      { id: 'kb-files', chord: 'Mod+E', action: 'spawn luciole' },
      { id: 'kb-close', chord: 'Mod+Shift+Q', action: 'window-close' },
      { id: 'kb-float', chord: 'Mod+D', action: 'window-toggle-floating' },
      { id: 'kb-full', chord: 'Mod+F', action: 'window-toggle-fullscreen' },
      { id: 'kb-layout', chord: 'Mod+Tab', action: 'workspace-set-layout cycle' },
      { id: 'kb-overview', chord: 'Mod+O', action: 'overview-toggle' },
      { id: 'kb-fl', chord: 'Mod+Left', action: 'window-focus-left' },
      { id: 'kb-fr', chord: 'Mod+Right', action: 'window-focus-right' },
      { id: 'kb-fu', chord: 'Mod+Up', action: 'window-focus-up' },
      { id: 'kb-fd', chord: 'Mod+Down', action: 'window-focus-down' },
      { id: 'kb-sl', chord: 'Mod+BracketLeft', action: 'layout-scroll-left' },
      { id: 'kb-sr', chord: 'Mod+BracketRight', action: 'layout-scroll-right' },
      { id: 'kb-vol-up', chord: 'XF86AudioRaiseVolume', action: 'spawn noctalia msg volume-up' },
      { id: 'kb-vol-dn', chord: 'XF86AudioLowerVolume', action: 'spawn noctalia msg volume-down' },
      { id: 'kb-mute', chord: 'XF86AudioMute', action: 'spawn noctalia msg mute-toggle' },
      { id: 'kb-bri-up', chord: 'XF86MonBrightnessUp', action: 'spawn noctalia msg brightness-up' },
      { id: 'kb-bri-dn', chord: 'XF86MonBrightnessDown', action: 'spawn noctalia msg brightness-down' },
      { id: 'kb-shot', chord: 'Print', action: 'screenshot-output' },
      { id: 'kb-w1', chord: 'Mod+1', action: 'workspace-switch 1' },
      { id: 'kb-w2', chord: 'Mod+2', action: 'workspace-switch 2' },
      { id: 'kb-w3', chord: 'Mod+3', action: 'workspace-switch 3' },
      { id: 'kb-w4', chord: 'Mod+4', action: 'workspace-switch 4' },
      { id: 'kb-w5', chord: 'Mod+5', action: 'workspace-switch 5' },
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
      } else if (key === 'client_maximize') model.layout.clientMaximize = Boolean(val);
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
      if (key === 'background' && typeof val === 'string') model.colors.overview.background = val;
      else if (key === 'accent' && typeof val === 'string') model.colors.overview.accent = val;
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
          else if (key === 'wallpaper' && typeof val === 'string') out.wallpaper = val;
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
      else if (key === 'dwt') activeDevice.dwt = Boolean(val);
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
      else if (key === 'default_size' && Array.isArray(val) && val.length >= 2) {
        activeRule.defaultSize = [Number(val[0]) || 800, Number(val[1]) || 600];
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
      (k.chord.toLowerCase().endsWith('+d') || k.chord.toLowerCase().endsWith('+space')) &&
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

function serializeAnimationTable(sectionName: string, item: UmbrielAnimationItem): string {
  const lines = [
    `[animation.${sectionName}]`,
    `enabled = ${item.enabled}`,
    `style = ${quoteTomlString(item.style)}`,
  ];
  if (item.scale !== undefined) lines.push(`scale = ${item.scale}`);
  lines.push(`duration_ms = ${Math.round(item.durationMs)}`);
  lines.push(`curve = ${quoteTomlString(item.curve)}`);
  return lines.join('\n');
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
      `client_maximize = ${model.layout.clientMaximize}`,
    ].join('\n')
  );

  blocks.push(
    [
      '[appearance]',
      `prefer_no_csd = ${model.appearance.preferNoCsd}`,
      `border_width = ${Math.max(0, Math.round(model.appearance.borderWidth))}`,
      `outer_border_width = ${Math.max(0, Math.round(model.appearance.outerBorderWidth))}`,
      `corner_radius = ${Math.max(0, Math.round(model.appearance.cornerRadius))}`,
      `corner_shape = ${quoteTomlString(model.appearance.cornerShape)}`,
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
      `background = ${quoteTomlString(ensureHexAlpha(model.colors.overview.background, 'CC'))}`,
      `accent = ${quoteTomlString(ensureHexAlpha(model.colors.overview.accent))}`,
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
      `position = ${quoteTomlString(out.position || '0,0')}`,
      `scale = ${out.scale}`,
      `transform = ${quoteTomlString(out.transform)}`,
      `vrr = ${quoteTomlString(out.vrr)}`,
      `hdr = ${quoteTomlString(out.hdr)}`,
      `direct_scanout = ${out.directScanout}`,
      `tearing = ${out.tearing}`,
      `bit_depth = ${out.bitDepth}`,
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
    `layout = ${quoteTomlString(model.input.keyboard.layout)}`,
    `variant = ${quoteTomlString(model.input.keyboard.variant)}`,
    `options = ${quoteTomlString(model.input.keyboard.options)}`,
  ];
  if (model.input.keyboard.model) {
    inputLines.push(`model = ${quoteTomlString(model.input.keyboard.model)}`);
  }
  inputLines.push(`track_layout = ${quoteTomlString(model.input.keyboard.trackLayout)}`);
  inputLines.push('');
  inputLines.push('[input.keyboard]');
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
        `dwt = ${dev.dwt}`,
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
    if (rule.defaultSize) rLines.push(`default_size = [${rule.defaultSize[0]}, ${rule.defaultSize[1]}]`);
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

    if (activeSection === 'appearance' && key === 'corner_shape') {
      if (typeof val !== 'string' || !VALID_CORNER_SHAPES.includes(val as UmbrielCornerShape)) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Недопустимый corner_shape "${String(val)}". Доступны: smooth, circular.`,
        });
      }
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

      if (/^(spawn|workspace-switch|workspace-set-layout):/.test(actionStr.trim())) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'error',
          message: `Устаревший синтаксис с двоеточием "${actionStr}". Используйте пробел, например: "spawn kitty".`,
        });
      }
      if (!actionStr.trim()) {
        diagnostics.push({
          line: lineNo,
          column: 1,
          severity: 'warning',
          message: `Пустое действие для клавиши "${key}". Используйте "unbind", чтобы снять бинд.`,
        });
      }
    }

    if (activeSection === 'window_rule') {
      if (key === 'match' || key.startsWith('match.')) {
        currentRuleHasMatch = true;
      }
    }
  }

  if (activeSection === 'window_rule') flushRule();

  return diagnostics;
}

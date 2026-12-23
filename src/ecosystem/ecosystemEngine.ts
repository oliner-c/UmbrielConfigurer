import { UmbrielConfigModel } from '../umbriel/types';
import { stripHexAlpha } from '../umbriel/parser';
import { WaybarConfigModel } from '../waybar/types';
import { NoctaliaPalettePreset } from '../noctalia/presets';

export type EcosystemFileId =
  | 'alacritty/alacritty.toml'
  | 'foot/foot.ini'
  | 'kitty/kitty.conf'
  | 'wofi/style.css'
  | 'wofi/config'
  | 'fuzzel/fuzzel.ini'
  | 'mako/config'
  | 'swaync/config.json'
  | 'swaync/style.css'
  | 'swaylock/config'
  | 'satty/config.toml'
  | 'yazi/theme.toml'
  | 'nvim/init.lua'
  | 'gtk-3.0/settings.ini'
  | 'gtk-3.0/gtk.css'
  | 'gtk-4.0/gtk.css';

export interface EcosystemSettings {
  terminalApp: 'alacritty' | 'foot' | 'kitty';
  launcherApp: 'wofi' | 'fuzzel';
  notifyApp: 'mako' | 'swaync';
  includeSwaylock: boolean;
  includeGtk: boolean;
  includeSatty?: boolean;
  includeYazi?: boolean;
  includeNvim?: boolean;
  terminalOpacity: number;
  terminalPadding: number;
  terminalDecorations?: 'None' | 'Full';
  terminalCursorStyle?: 'Block' | 'Underline' | 'Beam';
  terminalCursorBlink?: 'On' | 'Off' | 'Always';
  terminalScrollback?: number;
  uiCornerRadius: number;
  uiBorderWidth?: number;
  launcherWidth?: number;
  launcherHeight?: number;
  launcherLocation?: 'center' | 'top' | 'top_left' | 'bottom';
  launcherColumns?: number;
  launcherPrompt?: string;
  launcherShowIcons?: boolean;
  makoAnchor?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left';
  makoTimeout?: number;
  makoWidth?: number;
  makoMaxVisible?: number;
  swaylockRadius?: number;
  swaylockThickness?: number;
  swaylockShowClock?: boolean;
  swaylockEffectBlur?: string;
  gtkTheme: string;
  iconTheme: string;
  cursorTheme: string;
  gtkCursorSize?: number;
  gtkOverlayScrolling?: boolean;
  gtkAnimations?: boolean;
  sattyInitialTool?: 'pointer' | 'crop' | 'line' | 'arrow' | 'rectangle' | 'text' | 'marker' | 'blur' | 'highlight' | 'brush';
  sattyCornerRoundness?: number;
  sattyFullscreen?: boolean;
  sattyEarlyExit?: boolean;
  sattyDisableNotifications?: boolean;
  sattyOutputFilename?: string;
  yaziBorderType?: 'rounded' | 'plain' | 'double' | 'thick';
  yaziShowHidden?: boolean;
  yaziSortBy?: 'natural' | 'alphabetical' | 'modified' | 'size';
  swayncPositionX?: 'right' | 'left' | 'center';
  swayncPositionY?: 'top' | 'bottom';
  swayncControlCenterWidth?: number;
  swayncNotificationWidth?: number;
  nvimLeader?: ' ' | ',' | '\\';
  nvimTabWidth?: number;
  nvimExpandTab?: boolean;
  nvimRelativeNumber?: boolean;
  nvimCursorLine?: boolean;
  nvimSignColumn?: 'yes' | 'auto' | 'no';
  nvimClipboard?: 'unnamedplus' | 'unnamed' | 'none';
  nvimMouse?: 'a' | 'nv' | '';
  nvimWrap?: boolean;
  nvimTransparent?: boolean;
  lowRamMode?: boolean;
  colorMode: 'auto' | 'dark' | 'light';
}

export interface SystemPalette {
  isDark: boolean;
  wallpaper: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  fg: string;
  mutedFg: string;
  accent: string;
  accentFg: string;
  border: string;
  urgent: string;
  urgentFg: string;
  fontFamily: string;
  fontSize: number;
}

export interface GeneratedEcosystemFile {
  id: EcosystemFileId;
  appLabel: string;
  packageName: string;
  pathHint: string;
  downloadName: string;
  content: string;
}

export function createDefaultEcosystemSettings(): EcosystemSettings {
  return {
    terminalApp: 'alacritty',
    launcherApp: 'wofi',
    notifyApp: 'mako',
    includeSwaylock: false,
    includeGtk: true,
    includeSatty: true,
    includeYazi: true,
    includeNvim: true,
    terminalOpacity: 0.94,
    terminalPadding: 12,
    terminalDecorations: 'None',
    terminalCursorStyle: 'Block',
    terminalCursorBlink: 'On',
    terminalScrollback: 10000,
    uiCornerRadius: 12,
    uiBorderWidth: 2,
    launcherWidth: 520,
    launcherHeight: 340,
    launcherLocation: 'center',
    launcherColumns: 1,
    launcherPrompt: 'Запуск приложения...',
    launcherShowIcons: true,
    makoAnchor: 'top-right',
    makoTimeout: 5000,
    makoWidth: 340,
    makoMaxVisible: 5,
    swaylockRadius: 90,
    swaylockThickness: 8,
    swaylockShowClock: false,
    swaylockEffectBlur: '',
    gtkTheme: 'Adwaita-dark',
    iconTheme: 'Adwaita',
    cursorTheme: 'Adwaita',
    gtkCursorSize: 24,
    gtkOverlayScrolling: true,
    gtkAnimations: true,
    sattyInitialTool: 'brush',
    sattyCornerRoundness: 10,
    sattyFullscreen: false,
    sattyEarlyExit: true,
    sattyDisableNotifications: false,
    sattyOutputFilename: '~/Pictures/satty-%Y-%m-%d_%H:%M:%S.png',
    yaziBorderType: 'rounded',
    yaziShowHidden: false,
    yaziSortBy: 'natural',
    swayncPositionX: 'right',
    swayncPositionY: 'top',
    swayncControlCenterWidth: 420,
    swayncNotificationWidth: 380,
    nvimLeader: ' ',
    nvimTabWidth: 2,
    nvimExpandTab: true,
    nvimRelativeNumber: true,
    nvimCursorLine: true,
    nvimSignColumn: 'yes',
    nvimClipboard: 'unnamedplus',
    nvimMouse: 'a',
    nvimWrap: false,
    nvimTransparent: true,
    colorMode: 'auto',
  };
}

function stripHash(hex: string): string {
  return hex.replace(/^#/, '');
}

function normalizeHex(hex: string | undefined, fallback: string): string {
  if (!hex) return fallback;
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    const [, r, g, b] = clean.split('');
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function getRelativeLuminance(hex: string): number {
  const clean = stripHash(normalizeHex(hex, '#1e2420'));
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const a = stripHash(normalizeHex(hexA, '#12151C'));
  const b = stripHash(normalizeHex(hexB, '#E8EAF0'));
  const t = Math.max(0, Math.min(1, ratioB));
  const ar = parseInt(a.slice(0, 2), 16);
  const ag = parseInt(a.slice(2, 4), 16);
  const ab = parseInt(a.slice(4, 6), 16);
  const br = parseInt(b.slice(0, 2), 16);
  const bg = parseInt(b.slice(2, 4), 16);
  const bb = parseInt(b.slice(4, 6), 16);
  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${toHex(ar + (br - ar) * t)}${toHex(ag + (bg - ag) * t)}${toHex(ab + (bb - ab) * t)}`.toUpperCase();
}

/**
 * Derives a single cohesive system palette from UmbrielWM + Noctalia Shell + Waybar state
 * so every program (terminals, launchers, notifications, editor, file manager, GTK3/4) shares identical tones.
 */
export function deriveSystemPalette(
  umbriel: UmbrielConfigModel,
  waybar: WaybarConfigModel,
  colorMode: EcosystemSettings['colorMode'] = 'auto',
  noctaliaPalette?: NoctaliaPalettePreset
): SystemPalette {
  const rawWallpaper = umbriel.colors.wallpaper || umbriel.outputs[0]?.wallpaper;
  const fallbackBg = noctaliaPalette?.surface ?? '#0C0E13';
  const wallpaper = normalizeHex(rawWallpaper, fallbackBg);

  const isIsland = waybar.style.barMode === 'islands';
  const rawBarSurface = isIsland ? waybar.style.islandBg || '#2C3438' : waybar.style.background;
  const focusedBorder = stripHexAlpha(umbriel.colors.border.focused, noctaliaPalette?.primary ?? '#9DB4F5');
  const unfocusedBorder = stripHexAlpha(
    umbriel.colors.border.unfocused,
    noctaliaPalette ? mixHex(noctaliaPalette.surface, noctaliaPalette.onSurface, 0.14) : '#263244'
  );
  const outerBorder = stripHexAlpha(
    umbriel.colors.border.outer,
    noctaliaPalette?.surface ?? '#0C0E13'
  );

  const detectedDark = noctaliaPalette
    ? noctaliaPalette.mode === 'dark'
    : getRelativeLuminance(wallpaper) < 0.48;
  const isDark = colorMode === 'auto' ? detectedDark : colorMode === 'dark';

  const bg = noctaliaPalette
    ? normalizeHex(
        isDark
          ? mixHex(noctaliaPalette.surface, '#000000', 0.18)
          : mixHex(noctaliaPalette.surface, '#FFFFFF', 0.16),
        outerBorder
      )
    : normalizeHex(isDark ? outerBorder : '#F4F7F3', isDark ? '#0C0E13' : '#E6ECE5');

  const barSurface = normalizeHex(
    rawBarSurface === 'transparent' ? waybar.style.islandBg : rawBarSurface,
    noctaliaPalette?.surface ?? outerBorder
  );

  const surface = noctaliaPalette
    ? normalizeHex(noctaliaPalette.surface, barSurface)
    : normalizeHex(barSurface, isDark ? '#161A24' : '#E6ECE5');

  const fg = noctaliaPalette
    ? normalizeHex(noctaliaPalette.onSurface, isDark ? '#E8EAF0' : '#1D211E')
    : normalizeHex(
        isIsland ? waybar.style.windowTextColor || waybar.style.textColor : waybar.style.textColor,
        isDark ? '#E8EAF0' : '#1E2620'
      );

  const surfaceAlt = noctaliaPalette
    ? normalizeHex(mixHex(surface, fg, isDark ? 0.08 : 0.06), unfocusedBorder)
    : normalizeHex(
        isIsland ? waybar.style.mutedPillBg || waybar.style.moduleBg : waybar.style.moduleBg,
        unfocusedBorder
      );

  const mutedFg = mixHex(surface, fg, isDark ? 0.62 : 0.66);

  const accent = noctaliaPalette
    ? normalizeHex(noctaliaPalette.primary, focusedBorder)
    : normalizeHex(waybar.style.accentColor || focusedBorder, isDark ? '#9DB4F5' : '#5B7F63');

  const accentFg = noctaliaPalette
    ? normalizeHex(
        noctaliaPalette.onPrimary,
        getRelativeLuminance(accent) > 0.5 ? '#0F1412' : '#F8FAF8'
      )
    : normalizeHex(
        waybar.style.accentTextColor,
        getRelativeLuminance(accent) > 0.5 ? '#0C0E13' : '#F8FAF8'
      );

  const border = normalizeHex(focusedBorder, accent);
  const urgent = normalizeHex(noctaliaPalette?.error || waybar.style.urgentColor, '#CF8378');
  const urgentFg = normalizeHex(noctaliaPalette?.onError, '#FFFFFF');

  const fontFamily = umbriel.general.font || 'JetBrainsMono Nerd Font';
  const fontSize = Math.max(8, Math.min(18, umbriel.general.fontSize || 10));

  return {
    isDark,
    wallpaper,
    bg,
    surface,
    surfaceAlt,
    fg,
    mutedFg,
    accent,
    accentFg,
    border,
    urgent,
    urgentFg,
    fontFamily,
    fontSize,
  };
}

export function generateAlacrittyToml(
  palette: SystemPalette,
  eco: EcosystemSettings
): string {
  const red = palette.urgent;
  const green = palette.isDark ? '#8FA893' : '#4E7557';
  const yellow = palette.isDark ? '#D0C4A8' : '#947843';
  const blue = palette.isDark ? '#7FA4A0' : '#4A7470';
  const magenta = palette.isDark ? '#B29BA8' : '#7C5D70';
  const cyan = palette.isDark ? '#86ADA5' : '#4A7A73';

  const decorations = eco.terminalDecorations ?? 'None';
  const cursorShape = eco.terminalCursorStyle ?? 'Block';
  const cursorBlink = eco.terminalCursorBlink ?? 'On';
  const scrollback = eco.terminalScrollback ?? 10000;

  return `# Сгенерировано UmbrielConfigurer — Единая тема для Alacritty
# ~/.config/alacritty/alacritty.toml

[general]
live_config_reload = true

[window]
opacity = ${eco.terminalOpacity.toFixed(2)}
padding = { x = ${eco.terminalPadding}, y = ${eco.terminalPadding} }
dynamic_padding = true
decorations = "${decorations}"

[scrolling]
history = ${scrollback}

[cursor]
style = { shape = "${cursorShape}", blinking = "${cursorBlink}" }

[font]
size = ${palette.fontSize}.0

[font.normal]
family = "${palette.fontFamily}"
style = "Regular"

[font.bold]
family = "${palette.fontFamily}"
style = "Bold"

[colors.primary]
background = "${palette.bg}"
foreground = "${palette.fg}"

[colors.cursor]
text = "${palette.bg}"
cursor = "${palette.accent}"

[colors.selection]
text = "${palette.accentFg}"
background = "${palette.accent}"

[colors.normal]
black   = "${palette.surface}"
red     = "${red}"
green   = "${green}"
yellow  = "${yellow}"
blue    = "${blue}"
magenta = "${magenta}"
cyan    = "${cyan}"
white   = "${palette.mutedFg}"

[colors.bright]
black   = "${palette.surfaceAlt}"
red     = "${red}"
green   = "${green}"
yellow  = "${yellow}"
blue    = "${blue}"
magenta = "${magenta}"
cyan    = "${cyan}"
white   = "${palette.fg}"
`;
}

export function generateFootIni(palette: SystemPalette, eco: EcosystemSettings): string {
  const bg = stripHash(palette.bg);
  const fg = stripHash(palette.fg);
  const surf = stripHash(palette.surface);
  const surfAlt = stripHash(palette.surfaceAlt);
  const red = stripHash(palette.urgent);
  const green = palette.isDark ? '8fa893' : '4e7557';
  const yellow = stripHash(palette.accent);
  const blue = palette.isDark ? '7fa4a0' : '4a7470';
  const magenta = palette.isDark ? 'b29ba8' : '7c5d70';
  const cyan = palette.isDark ? '86ada5' : '4a7a73';
  const footCursorStyle = (eco.terminalCursorStyle ?? 'Block').toLowerCase();
  const footBlink = (eco.terminalCursorBlink ?? 'On') === 'Off' ? 'no' : 'yes';
  const scrollback = eco.terminalScrollback ?? 10000;

  const colorSection = palette.isDark ? 'colors-dark' : 'colors-light';
  const initialTheme = palette.isDark ? 'dark' : 'light';

  return `# Сгенерировано UmbrielConfigurer — Единая тема для Foot (1.26+)
# ~/.config/foot/foot.ini
# Примечание: в foot >= 1.26 секция [colors] заменена на [colors-dark] / [colors-light].

[main]
font=${palette.fontFamily}:size=${palette.fontSize}
pad=${eco.terminalPadding}x${eco.terminalPadding}
initial-color-theme=${initialTheme}

[scrollback]
lines=${scrollback}

[cursor]
style=${footCursorStyle}
blink=${footBlink}

[${colorSection}]
alpha=${eco.terminalOpacity.toFixed(2)}
background=${bg}
foreground=${fg}
regular0=${surf}
regular1=${red}
regular2=${green}
regular3=${yellow}
regular4=${blue}
regular5=${magenta}
regular6=${cyan}
regular7=${stripHash(palette.mutedFg)}
bright0=${surfAlt}
bright1=${red}
bright2=${green}
bright3=${yellow}
bright4=${blue}
bright5=${magenta}
bright6=${cyan}
bright7=${fg}
`;
}

export function generateKittyConf(palette: SystemPalette, eco: EcosystemSettings): string {
  const red = palette.urgent;
  const green = palette.isDark ? '#8FA893' : '#4E7557';
  const yellow = palette.isDark ? '#D0C4A8' : '#947843';
  const blue = palette.isDark ? '#7FA4A0' : '#4A7470';
  const magenta = palette.isDark ? '#B29BA8' : '#7C5D70';
  const cyan = palette.isDark ? '#86ADA5' : '#4A7A73';
  const cursorShape = (eco.terminalCursorStyle ?? 'Block').toLowerCase();
  const blinkInterval = (eco.terminalCursorBlink ?? 'On') === 'Off' ? '0' : '0.5';
  const scrollback = eco.terminalScrollback ?? 10000;
  const hideDecorations = (eco.terminalDecorations ?? 'None') === 'None' ? 'yes' : 'no';

  return `# Сгенерировано UmbrielConfigurer — Единая тема для Kitty
# ~/.config/kitty/kitty.conf

font_family      ${palette.fontFamily}
font_size        ${palette.fontSize}.0

background_opacity      ${eco.terminalOpacity.toFixed(2)}
window_padding_width    ${eco.terminalPadding}
hide_window_decorations ${hideDecorations}
scrollback_lines        ${scrollback}
confirm_os_window_close 0

cursor_shape         ${cursorShape}
cursor_blink_interval ${blinkInterval}

foreground           ${palette.fg}
background           ${palette.bg}
selection_foreground ${palette.accentFg}
selection_background ${palette.accent}
cursor               ${palette.accent}
cursor_text_color    ${palette.bg}
active_border_color  ${palette.border}
inactive_border_color ${palette.surfaceAlt}

color0  ${palette.surface}
color1  ${red}
color2  ${green}
color3  ${yellow}
color4  ${blue}
color5  ${magenta}
color6  ${cyan}
color7  ${palette.mutedFg}

color8  ${palette.surfaceAlt}
color9  ${red}
color10 ${green}
color11 ${yellow}
color12 ${blue}
color13 ${magenta}
color14 ${cyan}
color15 ${palette.fg}
`;
}

export function generateWofiConfig(eco: EcosystemSettings): string {
  const termCmd = eco.terminalApp;
  const width = eco.launcherWidth ?? 520;
  const height = eco.launcherHeight ?? 340;
  const location = eco.launcherLocation ?? 'center';
  const columns = eco.launcherColumns ?? 1;
  const allowImages = eco.launcherShowIcons ?? true;
  const prompt = eco.launcherPrompt ?? 'Запуск приложения...';

  return `# ~/.config/wofi/config
show=drun
width=${width}
height=${height}
location=${location}
columns=${columns}
allow_images=${allowImages}
allow_markup=true
no_actions=true
matching=fuzzy
insensitive=true
term=${termCmd}
prompt=${prompt}
`;
}

export function generateWofiCss(palette: SystemPalette, eco: EcosystemSettings): string {
  const r = eco.uiCornerRadius;
  const bw = eco.uiBorderWidth ?? 2;
  const innerR = Math.max(4, Math.min(r, 12));
  return `/* Сгенерировано UmbrielConfigurer — Единый стиль Wofi под UmbrielWM + Waybar */
/* ~/.config/wofi/style.css */

window {
  margin: 0px;
  border: ${bw}px solid ${palette.border};
  border-radius: ${r}px;
  background-color: ${palette.surface};
  font-family: "${palette.fontFamily}", sans-serif;
  font-size: ${palette.fontSize + 2}px;
}

#outer-box {
  margin: 8px;
  padding: 6px;
  background-color: transparent;
}

#input {
  margin: 4px 4px 10px 4px;
  padding: 8px 12px;
  border: 1px solid ${palette.surfaceAlt};
  border-radius: ${innerR}px;
  background-color: ${palette.bg};
  color: ${palette.fg};
  caret-color: ${palette.accent};
}

#inner-box {
  margin: 2px;
  background-color: transparent;
}

#entry {
  padding: 8px 12px;
  margin: 2px 0px;
  border-radius: ${innerR}px;
  color: ${palette.fg};
}

#entry:selected {
  background-color: ${palette.accent};
  color: ${palette.accentFg};
  font-weight: 600;
}

#text:selected {
  color: ${palette.accentFg};
}
`;
}

export function generateFuzzelIni(palette: SystemPalette, eco: EcosystemSettings): string {
  const alphaHex = 'f0';
  const iconsEnabled = eco.launcherShowIcons ?? true;
  const bw = eco.uiBorderWidth ?? 2;
  const prompt = eco.launcherPrompt ?? '> ';

  return `# Сгенерировано UmbrielConfigurer — Единый стиль Fuzzel
# ~/.config/fuzzel/fuzzel.ini

[main]
font=${palette.fontFamily}:size=${palette.fontSize + 1}
terminal=${eco.terminalApp}
prompt="${prompt} "
icons-enabled=${iconsEnabled ? 'yes' : 'no'}
width=36
lines=10
horizontal-pad=18
vertical-pad=12

[colors]
background=${stripHash(palette.surface)}${alphaHex}
text=${stripHash(palette.fg)}ff
match=${stripHash(palette.accent)}ff
selection=${stripHash(palette.accent)}ff
selection-text=${stripHash(palette.accentFg)}ff
border=${stripHash(palette.border)}ff

[border]
width=${bw}
radius=${eco.uiCornerRadius}
`;
}

export function generateMakoConfig(palette: SystemPalette, eco: EcosystemSettings): string {
  const anchor = eco.makoAnchor ?? 'top-right';
  const timeout = eco.makoTimeout ?? 5000;
  const width = eco.makoWidth ?? 340;
  const maxVisible = eco.makoMaxVisible ?? 5;
  const borderSize = eco.uiBorderWidth ?? 2;

  return `# Сгенерировано UmbrielConfigurer — Единый стиль уведомлений Mako
# ~/.config/mako/config

font=${palette.fontFamily} ${palette.fontSize}
background-color=${palette.surface}
text-color=${palette.fg}
border-color=${palette.border}
progress-color=over ${palette.accent}
border-size=${borderSize}
border-radius=${eco.uiCornerRadius}
padding=12
margin=12
width=${width}
max-visible=${maxVisible}
default-timeout=${timeout}
anchor=${anchor}

[urgency=high]
background-color=${palette.bg}
text-color=${palette.urgentFg}
border-color=${palette.urgent}
default-timeout=0
`;
}

export function generateSwaylockConfig(
  palette: SystemPalette,
  eco: EcosystemSettings = createDefaultEcosystemSettings()
): string {
  const c = (h: string) => stripHash(h);
  const radius = eco.swaylockRadius ?? 90;
  const thickness = eco.swaylockThickness ?? 8;
  const extraLines: string[] = [];
  if (eco.swaylockShowClock) {
    extraLines.push('clock');
  }
  if (eco.swaylockEffectBlur && eco.swaylockEffectBlur.trim()) {
    extraLines.push(`effect-blur=${eco.swaylockEffectBlur.trim()}`);
  }

  return `# Сгенерировано UmbrielConfigurer — Единый стиль экрана блокировки Swaylock
# ~/.config/swaylock/config

ignore-empty-password
show-failed-attempts
indicator-radius=${radius}
indicator-thickness=${thickness}
color=${c(palette.wallpaper)}
inside-color=${c(palette.surface)}cc
ring-color=${c(palette.surfaceAlt)}
line-color=00000000
separator-color=00000000
key-hl-color=${c(palette.accent)}
bs-hl-color=${c(palette.urgent)}
inside-ver-color=${c(palette.surface)}cc
ring-ver-color=${c(palette.accent)}
inside-wrong-color=${c(palette.bg)}cc
ring-wrong-color=${c(palette.urgent)}
text-color=${c(palette.fg)}
text-ver-color=${c(palette.fg)}
text-wrong-color=${c(palette.urgentFg)}
font=${palette.fontFamily}${extraLines.length > 0 ? `\n${extraLines.join('\n')}` : ''}
`;
}

export function generateGtkSettingsIni(palette: SystemPalette, eco: EcosystemSettings): string {
  const preferDark = palette.isDark ? 1 : 0;
  const resolvedGtkTheme =
    eco.colorMode === 'auto'
      ? palette.isDark
        ? 'Adwaita-dark'
        : 'Adwaita'
      : eco.gtkTheme;
  const cursorSize = eco.gtkCursorSize ?? 24;
  const animations = eco.gtkAnimations ?? true;
  const overlayScrolling = eco.gtkOverlayScrolling ?? true;

  return `# Сгенерировано UmbrielConfigurer — Единая тема GTK3/GTK4 (Thunar, Pavucontrol, Blueman)
# ~/.config/gtk-3.0/settings.ini

[Settings]
gtk-application-prefer-dark-theme=${preferDark}
gtk-theme-name=${resolvedGtkTheme}
gtk-icon-theme-name=${eco.iconTheme}
gtk-cursor-theme-name=${eco.cursorTheme}
gtk-cursor-theme-size=${cursorSize}
gtk-font-name=${palette.fontFamily} ${palette.fontSize}
gtk-enable-animations=${animations ? 1 : 0}
gtk-overlay-scrolling=${overlayScrolling ? 1 : 0}
`;
}

export function generateGtkCss(
  palette: SystemPalette,
  eco: EcosystemSettings,
  version: 3 | 4
): string {
  const r = Math.max(0, Math.min(20, eco.uiCornerRadius));
  const cardBg = mixHex(palette.surface, palette.fg, palette.isDark ? 0.06 : 0.04);
  const outlineColor = mixHex(palette.surface, palette.fg, palette.isDark ? 0.14 : 0.16);
  const pathHint = version === 4 ? '~/.config/gtk-4.0/gtk.css' : '~/.config/gtk-3.0/gtk.css';
  const label = version === 4 ? 'GTK4 / Libadwaita' : 'GTK3';

  return `/* Сгенерировано UmbrielConfigurer — Единая тема ${label} в стиле Umbriel / Noctalia */
/* ${pathHint} */

@define-color accent_color ${palette.accent};
@define-color accent_bg_color ${palette.accent};
@define-color accent_fg_color ${palette.accentFg};
@define-color destructive_color ${palette.urgent};
@define-color destructive_bg_color ${palette.urgent};
@define-color destructive_fg_color ${palette.urgentFg};

@define-color window_bg_color ${palette.bg};
@define-color window_fg_color ${palette.fg};
@define-color view_bg_color ${palette.surface};
@define-color view_fg_color ${palette.fg};
@define-color headerbar_bg_color ${palette.surface};
@define-color headerbar_fg_color ${palette.fg};
@define-color headerbar_border_color ${outlineColor};
@define-color sidebar_bg_color ${palette.surfaceAlt};
@define-color sidebar_fg_color ${palette.fg};
@define-color card_bg_color ${cardBg};
@define-color card_fg_color ${palette.fg};
@define-color popover_bg_color ${palette.surface};
@define-color popover_fg_color ${palette.fg};
@define-color dialog_bg_color ${palette.surface};
@define-color dialog_fg_color ${palette.fg};

@define-color theme_bg_color ${palette.bg};
@define-color theme_fg_color ${palette.fg};
@define-color theme_base_color ${palette.surface};
@define-color theme_text_color ${palette.fg};
@define-color theme_selected_bg_color ${palette.accent};
@define-color theme_selected_fg_color ${palette.accentFg};
@define-color borders ${outlineColor};

window,
.background {
  background-color: @window_bg_color;
  color: @window_fg_color;
}

headerbar {
  background-color: @headerbar_bg_color;
  color: @headerbar_fg_color;
  border-bottom: 1px solid @borders;
  box-shadow: none;
}

button,
entry,
popover contents {
  border-radius: ${Math.max(4, r - 2)}px;
}

.card,
list.boxed-list,
dialog {
  background-color: @card_bg_color;
  border-radius: ${r}px;
  border: 1px solid @borders;
}
`;
}

export function generateSattyToml(palette: SystemPalette, eco: EcosystemSettings): string {
  const initialTool = eco.sattyInitialTool ?? 'brush';
  const roundness = eco.sattyCornerRoundness ?? 10;
  const fullscreen = eco.sattyFullscreen ?? false;
  const earlyExit = eco.sattyEarlyExit ?? true;
  const disableNotif = eco.sattyDisableNotifications ?? false;
  const outputFilename =
    eco.sattyOutputFilename?.trim() || '~/Pictures/satty-%Y-%m-%d_%H:%M:%S.png';

  return `# Сгенерировано UmbrielConfigurer — Единая настройка Satty (аннотация скриншотов)
# ~/.config/satty/config.toml

[general]
fullscreen = ${fullscreen}
early-exit = ${earlyExit}
corner-roundness = ${roundness}
initial-tool = "${initialTool}"
copy-command = "wl-copy"
annotation-size-factor = 2
output-filename = "${outputFilename}"
disable-notifications = ${disableNotif}

[font]
family = "${palette.fontFamily}"
style = "Regular"

[color-palette]
palette = [
  "${palette.accent}",
  "${palette.urgent}",
  "${palette.fg}",
  "${palette.border}",
  "${palette.surface}",
]
`;
}

export function generateYaziThemeToml(palette: SystemPalette, eco: EcosystemSettings): string {
  const borderType = eco.yaziBorderType ?? 'rounded';
  const showHidden = eco.yaziShowHidden ?? false;
  const sortBy = eco.yaziSortBy ?? 'natural';

  return `# Сгенерировано UmbrielConfigurer — Единая тема и параметры Yazi
# ~/.config/yazi/theme.toml
# (Доп. настройки менеджера: sort_by="${sortBy}", show_hidden=${showHidden})

[mgr]
cwd = { fg = "${palette.accent}", bold = true }
hovered = { fg = "${palette.accentFg}", bg = "${palette.accent}", bold = true }
preview_hovered = { underline = true }
find_keyword = { fg = "${palette.accent}", bold = true, italic = true }
find_position = { fg = "${palette.urgent}", bg = "reset", italic = true }
marker_copied = { fg = "${palette.accent}", bg = "${palette.accent}" }
marker_cut = { fg = "${palette.urgent}", bg = "${palette.urgent}" }
marker_selected = { fg = "${palette.border}", bg = "${palette.border}" }
border_symbol = "│"
border_style = { fg = "${palette.border}" }

[tabs]
active = { fg = "${palette.accentFg}", bg = "${palette.accent}", bold = true }
inactive = { fg = "${palette.mutedFg}", bg = "${palette.surfaceAlt}" }

[status]
overall = { fg = "${palette.fg}", bg = "${palette.surface}" }
sep_left = { open = "", close = "" }
sep_right = { open = "", close = "" }

[input]
border = { fg = "${palette.border}" }
title = { fg = "${palette.fg}" }
value = { fg = "${palette.fg}" }
selected = { reversed = true }

[which]
mask = { bg = "${palette.bg}" }
cand = { fg = "${palette.accent}" }
rest = { fg = "${palette.mutedFg}" }
desc = { fg = "${palette.fg}" }
separator_style = { fg = "${palette.surfaceAlt}" }

[confirm]
border = { fg = "${palette.border}" }
title = { fg = "${palette.accent}" }
content = { fg = "${palette.fg}" }
list = { fg = "${palette.fg}" }
btn_yes = { reversed = true }

[notify]
title_info = { fg = "${palette.accent}" }
title_warn = { fg = "${palette.accent}" }
title_error = { fg = "${palette.urgent}" }

# Рекомендуемый фрагмент для ~/.config/yazi/yazi.toml:
# [mgr]
# sort_by = "${sortBy}"
# show_hidden = ${showHidden}
# border_type = "${borderType}"
`;
}

export function generateSwayncConfigJson(eco: EcosystemSettings): string {
  const posX = eco.swayncPositionX ?? 'right';
  const posY = eco.swayncPositionY ?? 'top';
  const ccWidth = eco.swayncControlCenterWidth ?? 420;
  const notifWidth = eco.swayncNotificationWidth ?? 380;
  const timeoutSec = Math.max(1, Math.round((eco.makoTimeout ?? 5000) / 1000));

  return JSON.stringify(
    {
      positionX: posX,
      positionY: posY,
      'layer': 'overlay',
      'control-center-layer': 'top',
      'control-center-margin-top': 10,
      'control-center-margin-bottom': 10,
      'control-center-margin-right': 10,
      'control-center-margin-left': 10,
      'control-center-width': ccWidth,
      'notification-window-width': notifWidth,
      'timeout': timeoutSec,
      'timeout-low': Math.max(1, Math.round(timeoutSec * 0.6)),
      'timeout-critical': 0,
      'fit-to-screen': true,
      'widgets': ['title', 'dnd', 'notifications'],
    },
    null,
    2
  );
}

export function generateSwayncStyleCss(palette: SystemPalette, eco: EcosystemSettings): string {
  const r = eco.uiCornerRadius;
  const bw = eco.uiBorderWidth ?? 2;
  return `/* Сгенерировано UmbrielConfigurer — Единый стиль SwayNC под UmbrielWM + Waybar */
/* ~/.config/swaync/style.css */

* {
  font-family: "${palette.fontFamily}", sans-serif;
  font-size: ${palette.fontSize + 1}px;
}

.control-center {
  background: ${palette.surface};
  border: ${bw}px solid ${palette.border};
  border-radius: ${r}px;
  color: ${palette.fg};
  padding: 10px;
}

.notification-row .notification-background .notification {
  background: ${palette.surface};
  border: ${bw}px solid ${palette.border};
  border-radius: ${r}px;
  color: ${palette.fg};
  margin: 6px;
}

.notification-row .notification-background .notification.critical {
  border-color: ${palette.urgent};
  background: ${palette.bg};
  color: ${palette.urgentFg};
}

.widget-title > button,
.close-button {
  background: ${palette.surfaceAlt};
  color: ${palette.fg};
  border-radius: ${Math.max(4, Math.min(r, 10))}px;
}

.widget-dnd > switch:checked {
  background: ${palette.accent};
}
`;
}

export function generateNvimInitLua(palette: SystemPalette, eco: EcosystemSettings): string {
  const leader = eco.nvimLeader ?? ' ';
  const leaderEscaped = leader === '\\' ? '\\\\' : leader;
  const tabWidth = eco.nvimTabWidth ?? 2;
  const expandTab = eco.nvimExpandTab ?? true;
  const relNum = eco.nvimRelativeNumber ?? true;
  const cursorLine = eco.nvimCursorLine ?? true;
  const signColumn = eco.nvimSignColumn ?? 'yes';
  const clipboard = eco.nvimClipboard ?? 'unnamedplus';
  const mouse = eco.nvimMouse ?? 'a';
  const wrap = eco.nvimWrap ?? false;
  const transparent = eco.nvimTransparent ?? true;

  const green = palette.isDark ? '#8FA893' : '#4E7557';
  const blue = palette.isDark ? '#7FA4A0' : '#4A7470';
  const magenta = palette.isDark ? '#B29BA8' : '#7C5D70';
  const normalBg = transparent ? 'NONE' : palette.bg;

  return `-- Сгенерировано UmbrielConfigurer — Единая конфигурация NeoVim под UmbrielWM + Waybar
-- ~/.config/nvim/init.lua

vim.g.mapleader = "${leaderEscaped}"
vim.g.maplocalleader = "${leaderEscaped}"

local opt = vim.opt
opt.termguicolors = true
opt.number = true
opt.relativenumber = ${relNum}
opt.cursorline = ${cursorLine}
opt.signcolumn = "${signColumn}"
opt.wrap = ${wrap}
opt.scrolloff = 6
opt.sidescrolloff = 6

-- Отступы и табуляция
opt.tabstop = ${tabWidth}
opt.softtabstop = ${tabWidth}
opt.shiftwidth = ${tabWidth}
opt.expandtab = ${expandTab}
opt.smartindent = true

-- Поиск и интерфейс окон
opt.ignorecase = true
opt.smartcase = true
opt.incsearch = true
opt.hlsearch = true
opt.splitright = true
opt.splitbelow = true
opt.updatetime = 250
opt.mouse = "${mouse}"
${clipboard === 'none' ? '-- Системный буфер обмена отключён' : `opt.clipboard = "${clipboard}"`}

-- Единая палитра UmbrielConfigurer (${palette.isDark ? 'Dark' : 'Light'})
vim.o.background = "${palette.isDark ? 'dark' : 'light'}"
local function apply_umbriel_theme()
  local hl = vim.api.nvim_set_hl
  hl(0, "Normal", { fg = "${palette.fg}", bg = "${normalBg}" })
  hl(0, "NormalNC", { fg = "${palette.fg}", bg = "${normalBg}" })
  hl(0, "NormalFloat", { fg = "${palette.fg}", bg = "${palette.surface}" })
  hl(0, "FloatBorder", { fg = "${palette.border}", bg = "${palette.surface}" })
  hl(0, "CursorLine", { bg = "${palette.surfaceAlt}" })
  hl(0, "CursorLineNr", { fg = "${palette.accent}", bold = true })
  hl(0, "LineNr", { fg = "${palette.mutedFg}" })
  hl(0, "SignColumn", { bg = "${normalBg}" })
  hl(0, "Visual", { fg = "${palette.accentFg}", bg = "${palette.accent}" })
  hl(0, "Search", { fg = "${palette.accentFg}", bg = "${palette.accent}" })
  hl(0, "StatusLine", { fg = "${palette.fg}", bg = "${palette.surface}" })
  hl(0, "StatusLineNC", { fg = "${palette.mutedFg}", bg = "${palette.surfaceAlt}" })
  hl(0, "VertSplit", { fg = "${palette.surfaceAlt}" })
  hl(0, "WinSeparator", { fg = "${palette.surfaceAlt}" })
  hl(0, "Pmenu", { fg = "${palette.fg}", bg = "${palette.surface}" })
  hl(0, "PmenuSel", { fg = "${palette.accentFg}", bg = "${palette.accent}", bold = true })
  hl(0, "Comment", { fg = "${palette.mutedFg}", italic = true })
  hl(0, "String", { fg = "${green}" })
  hl(0, "Keyword", { fg = "${palette.accent}", bold = true })
  hl(0, "Function", { fg = "${blue}" })
  hl(0, "Type", { fg = "${magenta}" })
  hl(0, "DiagnosticError", { fg = "${palette.urgent}" })
  hl(0, "DiagnosticWarn", { fg = "${palette.accent}" })
  hl(0, "DiagnosticInfo", { fg = "${blue}" })
end
apply_umbriel_theme()

-- Базовые горячие клавиши
vim.keymap.set("n", "<Esc>", "<cmd>nohlsearch<CR>", { desc = "Сбросить подсветку поиска" })
vim.keymap.set("n", "<leader>w", "<cmd>w<CR>", { desc = "Сохранить файл" })
vim.keymap.set("n", "<leader>q", "<cmd>q<CR>", { desc = "Закрыть окно" })
vim.keymap.set("n", "<C-h>", "<C-w>h", { desc = "Перейти влево" })
vim.keymap.set("n", "<C-j>", "<C-w>j", { desc = "Перейти вниз" })
vim.keymap.set("n", "<C-k>", "<C-w>k", { desc = "Перейти вверх" })
vim.keymap.set("n", "<C-l>", "<C-w>l", { desc = "Перейти вправо" })
`;
}

export function generateUnifiedEcosystemFiles(
  umbriel: UmbrielConfigModel,
  waybar: WaybarConfigModel,
  eco: EcosystemSettings,
  noctaliaPalette?: NoctaliaPalettePreset
): GeneratedEcosystemFile[] {
  const palette = deriveSystemPalette(umbriel, waybar, eco.colorMode, noctaliaPalette);
  const files: GeneratedEcosystemFile[] = [];

  if (eco.terminalApp === 'alacritty') {
    files.push({
      id: 'alacritty/alacritty.toml',
      appLabel: 'Alacritty (Терминал)',
      packageName: 'alacritty',
      pathHint: '~/.config/alacritty/alacritty.toml',
      downloadName: 'alacritty.toml',
      content: generateAlacrittyToml(palette, eco),
    });
  } else if (eco.terminalApp === 'kitty') {
    files.push({
      id: 'kitty/kitty.conf',
      appLabel: 'Kitty (Терминал)',
      packageName: 'kitty',
      pathHint: '~/.config/kitty/kitty.conf',
      downloadName: 'kitty.conf',
      content: generateKittyConf(palette, eco),
    });
  } else {
    files.push({
      id: 'foot/foot.ini',
      appLabel: 'Foot (Терминал)',
      packageName: 'foot',
      pathHint: '~/.config/foot/foot.ini',
      downloadName: 'foot.ini',
      content: generateFootIni(palette, eco),
    });
  }

  if (eco.launcherApp === 'wofi') {
    files.push(
      {
        id: 'wofi/style.css',
        appLabel: 'Wofi CSS (Лаунчер)',
        packageName: 'wofi',
        pathHint: '~/.config/wofi/style.css',
        downloadName: 'wofi-style.css',
        content: generateWofiCss(palette, eco),
      },
      {
        id: 'wofi/config',
        appLabel: 'Wofi Config (Лаунчер)',
        packageName: 'wofi',
        pathHint: '~/.config/wofi/config',
        downloadName: 'wofi-config',
        content: generateWofiConfig(eco),
      }
    );
  } else {
    files.push({
      id: 'fuzzel/fuzzel.ini',
      appLabel: 'Fuzzel (Лаунчер)',
      packageName: 'fuzzel',
      pathHint: '~/.config/fuzzel/fuzzel.ini',
      downloadName: 'fuzzel.ini',
      content: generateFuzzelIni(palette, eco),
    });
  }

  if (eco.notifyApp === 'swaync') {
    files.push(
      {
        id: 'swaync/config.json',
        appLabel: 'SwayNC Config (Уведомления)',
        packageName: 'swaync',
        pathHint: '~/.config/swaync/config.json',
        downloadName: 'swaync-config.json',
        content: generateSwayncConfigJson(eco),
      },
      {
        id: 'swaync/style.css',
        appLabel: 'SwayNC CSS (Уведомления)',
        packageName: 'swaync',
        pathHint: '~/.config/swaync/style.css',
        downloadName: 'swaync-style.css',
        content: generateSwayncStyleCss(palette, eco),
      }
    );
  } else {
    files.push({
      id: 'mako/config',
      appLabel: 'Mako (Уведомления)',
      packageName: 'mako',
      pathHint: '~/.config/mako/config',
      downloadName: 'mako-config',
      content: generateMakoConfig(palette, eco),
    });
  }

  if (eco.includeSwaylock) {
    files.push({
      id: 'swaylock/config',
      appLabel: 'Swaylock (Блокировка)',
      packageName: 'swaylock',
      pathHint: '~/.config/swaylock/config',
      downloadName: 'swaylock-config',
      content: generateSwaylockConfig(palette, eco),
    });
  }

  if (eco.includeSatty ?? true) {
    files.push({
      id: 'satty/config.toml',
      appLabel: 'Satty (Скриншоты)',
      packageName: 'satty',
      pathHint: '~/.config/satty/config.toml',
      downloadName: 'satty-config.toml',
      content: generateSattyToml(palette, eco),
    });
  }

  if (eco.includeYazi ?? true) {
    files.push({
      id: 'yazi/theme.toml',
      appLabel: 'Yazi (Файловый менеджер)',
      packageName: 'yazi',
      pathHint: '~/.config/yazi/theme.toml',
      downloadName: 'yazi-theme.toml',
      content: generateYaziThemeToml(palette, eco),
    });
  }

  if (eco.includeNvim ?? true) {
    files.push({
      id: 'nvim/init.lua',
      appLabel: 'NeoVim (Редактор)',
      packageName: 'neovim',
      pathHint: '~/.config/nvim/init.lua',
      downloadName: 'init.lua',
      content: generateNvimInitLua(palette, eco),
    });
  }

  if (eco.includeGtk) {
    files.push(
      {
        id: 'gtk-3.0/settings.ini',
        appLabel: 'GTK 3/4 (Настройки)',
        packageName: 'gtk3',
        pathHint: '~/.config/gtk-3.0/settings.ini',
        downloadName: 'gtk-settings.ini',
        content: generateGtkSettingsIni(palette, eco),
      },
      {
        id: 'gtk-3.0/gtk.css',
        appLabel: 'GTK 3 CSS (Палитра)',
        packageName: 'gtk3',
        pathHint: '~/.config/gtk-3.0/gtk.css',
        downloadName: 'gtk3.css',
        content: generateGtkCss(palette, eco, 3),
      },
      {
        id: 'gtk-4.0/gtk.css',
        appLabel: 'GTK 4 / Libadwaita CSS',
        packageName: 'gtk4',
        pathHint: '~/.config/gtk-4.0/gtk.css',
        downloadName: 'gtk4.css',
        content: generateGtkCss(palette, eco, 4),
      }
    );
  }

  if (eco.lowRamMode) {
    return files.map((file) => {
      const format = file.id.endsWith('.json')
        ? 'json'
        : file.id.endsWith('.css')
        ? 'css'
        : file.id.endsWith('.toml')
        ? 'toml'
        : file.id.endsWith('.lua')
        ? 'lua'
        : 'ini';
      return {
        ...file,
        content: optimizeConfigText(file.content, format),
      };
    });
  }

  return files;
}

export function generateUnifiedInstallScript(
  umbrielConfig: string,
  waybarJson: string,
  waybarCss: string,
  ecoFiles: GeneratedEcosystemFile[],
  palette: SystemPalette,
  eco: EcosystemSettings
): string {
  const lines: string[] = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '',
    '# Единая установка конфигурации системы UmbrielWM + Waybar + Экосистема (UmbrielConfigurer)',
    'CONFIG_DIR="${1:-$HOME/.config}"',
    'mkdir -p "$CONFIG_DIR/umbriel" "$CONFIG_DIR/waybar"',
    '',
  ];

  const writeHereDoc = (relPath: string, content: string) => {
    const dir = relPath.includes('/') ? relPath.split('/').slice(0, -1).join('/') : '';
    if (dir) lines.push(`mkdir -p "$CONFIG_DIR/${dir}"`);
    lines.push(`cat <<'__UMBRIEL_EOF__' > "$CONFIG_DIR/${relPath}"`);
    lines.push(content.replace(/\n$/, ''));
    lines.push('__UMBRIEL_EOF__');
    lines.push('');
  };

  writeHereDoc('umbriel/config.toml', umbrielConfig);
  writeHereDoc('waybar/config.jsonc', waybarJson);
  writeHereDoc('waybar/style.css', waybarCss);

  for (const file of ecoFiles) {
    writeHereDoc(file.id, file.content);
  }

  const scheme = palette.isDark ? 'prefer-dark' : 'prefer-light';
  const resolvedGtk =
    eco.colorMode === 'auto' ? (palette.isDark ? 'Adwaita-dark' : 'Adwaita') : eco.gtkTheme;
  lines.push('# Проверка синтаксиса UmbrielWM');
  lines.push('if command -v umbriel >/dev/null 2>&1; then');
  lines.push('  umbriel config validate -c "$CONFIG_DIR/umbriel/config.toml" || true');
  lines.push('fi');
  lines.push('');
  const cursorSize = eco.gtkCursorSize ?? 24;
  lines.push('# Синхронизация GTK / gsettings для цельного вида окон (Thunar, Firefox, Pavucontrol)');
  lines.push('if command -v gsettings >/dev/null 2>&1; then');
  lines.push(`  gsettings set org.gnome.desktop.interface color-scheme '${scheme}' || true`);
  lines.push(`  gsettings set org.gnome.desktop.interface gtk-theme '${resolvedGtk}' || true`);
  lines.push(`  gsettings set org.gnome.desktop.interface icon-theme '${eco.iconTheme}' || true`);
  lines.push(`  gsettings set org.gnome.desktop.interface cursor-theme '${eco.cursorTheme}' || true`);
  lines.push(`  gsettings set org.gnome.desktop.interface cursor-size ${cursorSize} || true`);
  lines.push('fi');
  lines.push('');
  lines.push('# Системный курсор по умолчанию для Wayland / XWayland (Bibata Modern Ice / Classic и др.)');
  lines.push('mkdir -p "$HOME/.icons/default"');
  lines.push('cat <<\'__UMBRIEL_CURSOR__\' > "$HOME/.icons/default/index.theme"');
  lines.push('[Icon Theme]');
  lines.push(`Inherits=${eco.cursorTheme}`);
  lines.push('__UMBRIEL_CURSOR__');
  lines.push(`export XCURSOR_THEME="${eco.cursorTheme}"`);
  lines.push(`export XCURSOR_SIZE="${cursorSize}"`);
  lines.push('');
  lines.push('echo "Готово! Вся экосистема установлена в $CONFIG_DIR. Конфиг UmbrielWM перезагружается автоматически."');

  return lines.join('\n');
}

export interface EstimatedRamReport {
  totalMb: number;
  compositorMb: number;
  barMb: number;
  terminalMb: number;
  launcherMb: number;
  notifyMb: number;
  fxAndBuffersMb: number;
  isOptimized: boolean;
  recommendations: string[];
}

export interface LowRamOptimizationResult {
  umbriel: UmbrielConfigModel;
  waybar: WaybarConfigModel;
  ecosystem: EcosystemSettings;
  beforeMb: number;
  afterMb: number;
  savedMb: number;
  changesRu: string[];
  changesEn: string[];
}

export type ConfigOptimizeFormat = 'toml' | 'ini' | 'lua' | 'css' | 'json';

/**
 * Compacts config text safely for ultra-optimized mode by stripping comments
 * and redundant whitespace while preserving valid parser syntax for every format.
 */
export function optimizeConfigText(content: string, format: ConfigOptimizeFormat): string {
  if (format === 'json') {
    const stripped = content
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    try {
      return `${JSON.stringify(JSON.parse(stripped))}\n`;
    } catch {
      return `${stripped
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .join('\n')}\n`;
    }
  }

  if (format === 'css') {
    return `${content
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map((line) => line.replace(/\s+$/g, ''))
      .filter((line) => line.trim().length > 0)
      .join('\n')}\n`;
  }

  const lines = content.split('\n');
  const out: string[] = [];
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (format === 'lua' && trimmed.startsWith('--')) continue;
    if (format === 'toml' && trimmed.startsWith('#')) continue;
    if (format === 'ini' && (trimmed.startsWith('#') || trimmed.startsWith(';'))) continue;
    out.push(rawLine.replace(/\s+$/g, ''));
  }
  return `${out.join('\n')}\n`;
}

/**
 * Estimates baseline resident memory (MB) of the configured UmbrielWM Wayland stack
 * including umbrielfx blur, shadow, and animation overhead.
 */
export function computeEstimatedRamReport(
  umbriel: UmbrielConfigModel,
  waybar: WaybarConfigModel,
  eco: EcosystemSettings
): EstimatedRamReport {
  const compositorMb = 38;

  const barMb = !waybar.enabled
    ? 0
    : 26 + Math.min(8, Math.round((waybar.modulesLeft.length + waybar.modulesCenter.length + waybar.modulesRight.length) * 0.4));

  const termBase = eco.terminalApp === 'foot' ? 8 : eco.terminalApp === 'alacritty' ? 32 : 44;
  const scrollback = eco.terminalScrollback ?? 10000;
  const scrollbackMb = Math.round(Math.max(0, scrollback - 1000) / 2500) * 2;
  const terminalMb = termBase + scrollbackMb;

  const launcherMb = eco.launcherApp === 'fuzzel' ? 6 : 24;
  const notifyMb = eco.notifyApp === 'mako' ? 4 : 38;

  let fxAndBuffersMb = 0;
  const recommendations: string[] = [];

  if (eco.terminalApp !== 'foot') recommendations.push('foot');
  if (eco.launcherApp !== 'fuzzel') recommendations.push('fuzzel');
  if (eco.notifyApp !== 'mako') recommendations.push('mako');
  if (scrollback > 3000) recommendations.push('scrollback');
  if (umbriel.appearance.blur.enabled) {
    fxAndBuffersMb += 14 + umbriel.appearance.blur.passes * 6;
    recommendations.push('umbriel-blur');
  }
  if (umbriel.appearance.shadow.enabled) {
    fxAndBuffersMb += 8;
    recommendations.push('umbriel-shadow');
  }
  if (umbriel.animation.enabled) {
    fxAndBuffersMb += 4;
  }
  if (umbriel.general.xwayland) {
    fxAndBuffersMb += 45;
    recommendations.push('xwayland');
  }
  if (eco.swaylockEffectBlur && eco.swaylockEffectBlur.trim()) {
    fxAndBuffersMb += 18;
    recommendations.push('blur');
  }
  if (eco.terminalOpacity < 0.99) {
    fxAndBuffersMb += 6;
    recommendations.push('opacity');
  }
  if (eco.gtkAnimations ?? true) {
    fxAndBuffersMb += 8;
    recommendations.push('gtk-anim');
  }
  if (waybar.enabled && (waybar.reloadStyleOnChange ?? true)) {
    fxAndBuffersMb += 2;
  }

  const totalMb = compositorMb + barMb + terminalMb + launcherMb + notifyMb + fxAndBuffersMb;
  const isOptimized =
    eco.terminalApp === 'foot' &&
    eco.launcherApp === 'fuzzel' &&
    eco.notifyApp === 'mako' &&
    scrollback <= 2500 &&
    !umbriel.appearance.blur.enabled &&
    !umbriel.appearance.shadow.enabled &&
    !umbriel.animation.enabled &&
    !(eco.swaylockEffectBlur && eco.swaylockEffectBlur.trim()) &&
    eco.terminalOpacity >= 0.99 &&
    !(eco.gtkAnimations ?? true);

  return {
    totalMb,
    compositorMb,
    barMb,
    terminalMb,
    launcherMb,
    notifyMb,
    fxAndBuffersMb,
    isOptimized,
    recommendations,
  };
}

/**
 * Applies a minimal-RAM, low-overhead configuration profile across UmbrielWM, Waybar, and Ecosystem apps.
 */
export function applyLowRamProfile(
  umbriel: UmbrielConfigModel,
  waybar: WaybarConfigModel,
  eco: EcosystemSettings
): LowRamOptimizationResult {
  const before = computeEstimatedRamReport(umbriel, waybar, eco);
  const changesRu: string[] = [];
  const changesEn: string[] = [];

  const nextEco: EcosystemSettings = {
    ...eco,
    lowRamMode: true,
    terminalApp: 'foot',
    launcherApp: 'fuzzel',
    notifyApp: 'mako',
    terminalOpacity: 1,
    terminalDecorations: 'None',
    terminalCursorBlink: 'Off',
    terminalScrollback: 2000,
    makoMaxVisible: Math.min(eco.makoMaxVisible ?? 5, 3),
    makoTimeout: Math.min(eco.makoTimeout ?? 5000, 3500),
    swaylockEffectBlur: '',
    swaylockShowClock: false,
    gtkAnimations: false,
    gtkOverlayScrolling: true,
    nvimWrap: false,
    nvimTransparent: false,
  };

  if (eco.terminalApp !== 'foot') {
    changesRu.push(`Терминал: ${eco.terminalApp} → foot (минимальный расход RAM, нативный Wayland)`);
    changesEn.push(`Terminal: ${eco.terminalApp} → foot (lowest RAM, native Wayland)`);
  }
  if ((eco.terminalScrollback ?? 10000) > 2000 || eco.terminalOpacity < 1) {
    changesRu.push('Буфер прокрутки: 2000 строк, прозрачность: 1.00, мигание курсора: выкл');
    changesEn.push('Scrollback capped at 2000 lines, opacity 1.00, cursor blink off');
  }
  if (eco.launcherApp !== 'fuzzel') {
    changesRu.push(`Лаунчер: ${eco.launcherApp} → fuzzel (без накладных расходов GTK/CSS)`);
    changesEn.push(`Launcher: ${eco.launcherApp} → fuzzel (zero GTK/CSS overhead)`);
  }
  if (eco.notifyApp !== 'mako') {
    changesRu.push(`Уведомления: ${eco.notifyApp} → mako (лёгкий демон на C)`);
    changesEn.push(`Notifications: ${eco.notifyApp} → mako (lightweight C daemon)`);
  }
  if (eco.gtkAnimations ?? true) {
    changesRu.push('GTK 3/4: отключены анимации (gtk-enable-animations=0)');
    changesEn.push('GTK 3/4: disabled animations (gtk-enable-animations=0)');
  }

  const nextUmbriel: UmbrielConfigModel = {
    ...umbriel,
    general: {
      ...umbriel.general,
      term: 'foot',
      menu: 'fuzzel',
    },
    appearance: {
      ...umbriel.appearance,
      borderWidth: umbriel.appearance.borderWidth > 0 ? 1 : 0,
      outerBorderWidth: 0,
      cornerRadius: Math.min(umbriel.appearance.cornerRadius, 6),
      blur: { ...umbriel.appearance.blur, enabled: false },
      shadow: { ...umbriel.appearance.shadow, enabled: false },
    },
    animation: {
      ...umbriel.animation,
      enabled: false,
    },
    keybinds: umbriel.keybinds.map((b) =>
      b.chord === 'Mod+Return'
        ? { ...b, action: 'spawn foot' }
        : b.chord === 'Mod+D'
        ? { ...b, action: 'spawn fuzzel' }
        : b
    ),
  };
  changesRu.push('UmbrielWM: отключены blur/shadow/animation, border_width=1, foot + fuzzel');
  changesEn.push('UmbrielWM: disabled blur/shadow/animation, border_width=1, foot + fuzzel');

  const nextWaybar: WaybarConfigModel = {
    ...waybar,
    reloadStyleOnChange: false,
    cpuInterval: Math.max(waybar.cpuInterval ?? 5, 5),
    memoryInterval: Math.max(waybar.memoryInterval ?? 5, 10),
    windowMaxLength: Math.min(waybar.windowMaxLength ?? 42, 32),
  };
  changesRu.push('Waybar: интервалы опроса CPU=5s / RAM=10s, отключён hot-reload CSS watcher');
  changesEn.push('Waybar: polling tuned to CPU=5s / RAM=10s, hot-reload watcher disabled');

  const after = computeEstimatedRamReport(nextUmbriel, nextWaybar, nextEco);
  const savedMb = Math.max(0, before.totalMb - after.totalMb);

  return {
    umbriel: nextUmbriel,
    waybar: nextWaybar,
    ecosystem: nextEco,
    beforeMb: before.totalMb,
    afterMb: after.totalMb,
    savedMb,
    changesRu,
    changesEn,
  };
}

/**
 * Generates a safe, commented Linux low-RAM optimization script (zram + sysctl + journald cap).
 */
export function generateLowRamOptimizationScript(): string {
  return `#!/usr/bin/env bash
set -euo pipefail

# UmbrielConfigurer — Оптимизация Linux / Arch / CachyOS под минимальное потребление RAM
# Запуск: bash optimize-umbriel-lowram.sh (требует sudo для /etc)
# По умолчанию выполняет проверку. Для применения добавьте флаг: --apply

APPLY=0
if [[ "\${1:-}" == "--apply" ]]; then
  APPLY=1
fi

echo "==> Проверка оптимизаций RAM (режим: $([[ $APPLY -eq 1 ]] && echo 'ПРИМЕНЕНИЕ' || echo 'ПРЕДПРОСМОТР'))"

if [[ $APPLY -eq 0 ]]; then
  echo ""
  echo "Скрипт настроит:"
  echo "  1. zram (zstd, половина RAM) через /etc/systemd/zram-generator.conf"
  echo "  2. sysctl (/etc/sysctl.d/99-umbriel-lowram.conf): swappiness=100 (для zram), vfs_cache_pressure=50"
  echo "  3. Лимит журналов systemd-journald: SystemMaxUse=50M (меньше RAM/tmpfs и диска)"
  echo "  4. Подсказки по отключению XWayland и FX в ~/.config/umbriel/config.toml"
  echo ""
  echo "Чтобы применить изменения: sudo bash $0 --apply"
  exit 0
fi

if command -v pacman >/dev/null 2>&1 && ! pacman -Qi zram-generator >/dev/null 2>&1; then
  echo "Установите пакет zram-generator: sudo pacman -S zram-generator"
fi
cat <<'EOF' > /etc/systemd/zram-generator.conf
[zram0]
zram-size = ram / 2
compression-algorithm = zstd
swap-priority = 100
EOF

cat <<'EOF' > /etc/sysctl.d/99-umbriel-lowram.conf
vm.swappiness = 100
vm.vfs_cache_pressure = 50
vm.dirty_background_ratio = 5
vm.dirty_ratio = 10
vm.page-cluster = 0
EOF
sysctl --system >/dev/null 2>&1 || true

mkdir -p /etc/systemd/journald.conf.d
cat <<'EOF' > /etc/systemd/journald.conf.d/99-size-limit.conf
[Journal]
SystemMaxUse=50M
RuntimeMaxUse=20M
EOF
systemctl restart systemd-journald || true

systemctl daemon-reload
systemctl start systemd-zram-setup@zram0.service 2>/dev/null || true

echo ""
echo "Готово! Советы для ещё меньшего потребления RAM и GPU:"
echo "  • Если не запускаете старые X11-программы, задайте в [general] umbriel/config.toml: xwayland = false"
echo "  • Для браузера/Electron включайте нативный Wayland (MOZ_ENABLE_WAYLAND=1, --ozone-platform-hint=auto)"
echo "  • Проверьте конфиг: umbriel config validate"
`;
}

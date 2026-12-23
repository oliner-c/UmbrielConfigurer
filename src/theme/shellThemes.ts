export interface NoctaliaShellTheme {
  bg: string;
  surface: string;
  container: string;
  highest: string;
  outline: string;
  outlineStrong: string;
  onSurface: string;
  onSurfaceMuted: string;
  primary: string;
  primaryHover: string;
  onPrimary: string;
  secondary: string;
  accentSoft: string;
  wallpaperBackdrop?: string;
}

export const DEFAULT_SHELL_THEME: NoctaliaShellTheme = {
  bg: '#0c0e13',
  surface: '#12151c',
  container: '#181c25',
  highest: '#202531',
  outline: 'rgba(218, 224, 238, 0.08)',
  outlineStrong: 'rgba(218, 224, 238, 0.14)',
  onSurface: '#e8eaf0',
  onSurfaceMuted: '#98a0b2',
  primary: '#9db4f5',
  primaryHover: '#b4c7fa',
  onPrimary: '#0f1424',
  secondary: '#bcc4dd',
  accentSoft: 'rgba(157, 180, 245, 0.14)',
};

export const SHELL_THEMES: Record<string, NoctaliaShellTheme> = {
  'umbriel-cobalt': DEFAULT_SHELL_THEME,
  'macos-forest': {
    bg: '#0b100d',
    surface: '#121914',
    container: '#18211b',
    highest: '#212d25',
    outline: 'rgba(196, 206, 191, 0.10)',
    outlineStrong: 'rgba(196, 206, 191, 0.18)',
    onSurface: '#e2e8e1',
    onSurfaceMuted: '#99a89d',
    primary: '#94ae9b',
    primaryHover: '#abc3b1',
    onPrimary: '#0d1510',
    secondary: '#c4cebf',
    accentSoft: 'rgba(148, 174, 155, 0.16)',
    wallpaperBackdrop: '/assets/aistudio/a_forest_of_trees_with_fog_246b407e.jpg',
  },
  'sage-dark': {
    bg: '#0c100d',
    surface: '#131915',
    container: '#19211c',
    highest: '#222c26',
    outline: 'rgba(196, 210, 198, 0.09)',
    outlineStrong: 'rgba(196, 210, 198, 0.16)',
    onSurface: '#e3e8e3',
    onSurfaceMuted: '#98a69b',
    primary: '#96b09d',
    primaryHover: '#adc5b3',
    onPrimary: '#0f1611',
    secondary: '#b8c9bc',
    accentSoft: 'rgba(150, 176, 157, 0.15)',
  },
  'sage-light': {
    bg: '#0e1310',
    surface: '#151c18',
    container: '#1c241f',
    highest: '#253029',
    outline: 'rgba(208, 220, 210, 0.10)',
    outlineStrong: 'rgba(208, 220, 210, 0.17)',
    onSurface: '#e6ebe6',
    onSurfaceMuted: '#9daea1',
    primary: '#a7c1ae',
    primaryHover: '#bdd4c3',
    onPrimary: '#101813',
    secondary: '#cbd6cc',
    accentSoft: 'rgba(167, 193, 174, 0.16)',
  },
  'catppuccin-mocha': {
    bg: '#11111b',
    surface: '#181825',
    container: '#1e1e2e',
    highest: '#292a3d',
    outline: 'rgba(205, 214, 244, 0.09)',
    outlineStrong: 'rgba(205, 214, 244, 0.15)',
    onSurface: '#cdd6f4',
    onSurfaceMuted: '#98a0be',
    primary: '#cba6f7',
    primaryHover: '#d8bcf9',
    onPrimary: '#171124',
    secondary: '#b4befe',
    accentSoft: 'rgba(203, 166, 247, 0.15)',
  },
  'nord-frost': {
    bg: '#12161d',
    surface: '#181d26',
    container: '#202631',
    highest: '#2a3240',
    outline: 'rgba(216, 222, 233, 0.09)',
    outlineStrong: 'rgba(216, 222, 233, 0.15)',
    onSurface: '#e5e9f0',
    onSurfaceMuted: '#9aa5b6',
    primary: '#88c0d0',
    primaryHover: '#9ed0de',
    onPrimary: '#0e191e',
    secondary: '#81a1c1',
    accentSoft: 'rgba(136, 192, 208, 0.15)',
  },
  'gruvbox-dark': {
    bg: '#141312',
    surface: '#1c1a18',
    container: '#24211e',
    highest: '#2e2a26',
    outline: 'rgba(235, 219, 178, 0.09)',
    outlineStrong: 'rgba(235, 219, 178, 0.16)',
    onSurface: '#ebdbb2',
    onSurfaceMuted: '#a89984',
    primary: '#fabd2f',
    primaryHover: '#fccd5c',
    onPrimary: '#1d1606',
    secondary: '#d5c4a1',
    accentSoft: 'rgba(250, 189, 47, 0.14)',
  },
  'tokyo-night': {
    bg: '#0f1018',
    surface: '#161722',
    container: '#1d1f2e',
    highest: '#26293d',
    outline: 'rgba(192, 202, 245, 0.09)',
    outlineStrong: 'rgba(192, 202, 245, 0.15)',
    onSurface: '#dfe4f7',
    onSurfaceMuted: '#969fbf',
    primary: '#7aa2f7',
    primaryHover: '#95b5fa',
    onPrimary: '#0d1424',
    secondary: '#bb9af7',
    accentSoft: 'rgba(122, 162, 247, 0.15)',
  },
  macos: {
    bg: '#0e0f12',
    surface: '#16171b',
    container: '#1e2026',
    highest: '#282a32',
    outline: 'rgba(235, 235, 245, 0.09)',
    outlineStrong: 'rgba(235, 235, 245, 0.16)',
    onSurface: '#f0f0f5',
    onSurfaceMuted: '#9c9ea8',
    primary: '#64b5ff',
    primaryHover: '#87c7ff',
    onPrimary: '#081829',
    secondary: '#aeaeb2',
    accentSoft: 'rgba(100, 181, 255, 0.15)',
  },
  'macos-light': {
    bg: '#101216',
    surface: '#171a20',
    container: '#1f232b',
    highest: '#282d37',
    outline: 'rgba(235, 238, 245, 0.10)',
    outlineStrong: 'rgba(235, 238, 245, 0.17)',
    onSurface: '#f0f2f7',
    onSurfaceMuted: '#9ea6b5',
    primary: '#7ab8ff',
    primaryHover: '#97c8ff',
    onPrimary: '#0a1829',
    secondary: '#c2c8d4',
    accentSoft: 'rgba(122, 184, 255, 0.15)',
  },
};

export function resolveShellTheme(themeId: string): NoctaliaShellTheme {
  return SHELL_THEMES[themeId] ?? DEFAULT_SHELL_THEME;
}

export function applyShellThemeToDocument(themeId: string): void {
  if (typeof document === 'undefined') return;
  const theme = resolveShellTheme(themeId);
  const root = document.documentElement.style;
  root.setProperty('--n-bg', theme.bg);
  root.setProperty('--n-surface', theme.surface);
  root.setProperty('--n-container', theme.container);
  root.setProperty('--n-highest', theme.highest);
  root.setProperty('--n-outline', theme.outline);
  root.setProperty('--n-outline-strong', theme.outlineStrong);
  root.setProperty('--n-on-surface', theme.onSurface);
  root.setProperty('--n-on-surface-muted', theme.onSurfaceMuted);
  root.setProperty('--n-primary', theme.primary);
  root.setProperty('--n-primary-hover', theme.primaryHover);
  root.setProperty('--n-on-primary', theme.onPrimary);
  root.setProperty('--n-secondary', theme.secondary);
  root.setProperty('--n-accent-soft', theme.accentSoft);
  root.setProperty('--n-backdrop-opacity', theme.wallpaperBackdrop ? '1' : '0');

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme.bg);
  }
}

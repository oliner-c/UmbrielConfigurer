import {
  UmbrielColorThemePreset,
  UmbrielConfigModel,
} from './types';
import { createDefaultUmbrielModel, serializeUmbrielConfig } from './parser';

export interface ConfigTemplate {
  id: string;
  name: string;
  subtitle: string;
  themeId: string;
  swatches?: string[];
  config: string;
}

export const UMBRIEL_COLOR_THEME_PRESETS: UmbrielColorThemePreset[] = [
  {
    id: 'umbriel-cobalt',
    name: 'Umbriel Cobalt',
    description: 'Чёткие неоново-голубые рамки #38BDF8, скругления 10px и мягкий blur',
    wallpaper: '#0F172A',
    colors: {
      border: {
        focused: '#38BDF8FF',
        unfocused: '#263244FF',
        outer: '#0B0F17FF',
      },
      overview: {
        background: '#0B0F17CC',
        accent: '#38BDF8FF',
      },
      wallpaper: '#0F172A',
    },
    appearancePatch: { cornerRadius: 10, borderWidth: 2, outerBorderWidth: 0, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#0B0F17',
      statusline: '#E2E8F0',
      focusedBg: '#38BDF8',
      focusedText: '#0B0F17',
      urgentBg: '#EF4444',
      border: '#1E293B',
    },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    description: 'Мягкая тёмная пастель с лавандовыми рамками и плавным blur',
    wallpaper: '#1E1E2E',
    colors: {
      border: {
        focused: '#CBA6F7FF',
        unfocused: '#45475AFF',
        outer: '#11111BFF',
      },
      overview: {
        background: '#11111BCC',
        accent: '#CBA6F7FF',
      },
      wallpaper: '#1E1E2E',
    },
    appearancePatch: { cornerRadius: 12, borderWidth: 2, outerBorderWidth: 0, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#181825',
      statusline: '#CDD6F4',
      focusedBg: '#CBA6F7',
      focusedText: '#11111B',
      urgentBg: '#F38BA8',
      border: '#313244',
    },
  },
  {
    id: 'nord-frost',
    name: 'Nord Frost',
    description: 'Скандинавская палитра #2E3440 с арктическим акцентом #88C0D0',
    wallpaper: '#2E3440',
    colors: {
      border: {
        focused: '#88C0D0FF',
        unfocused: '#434C5EFF',
        outer: '#242933FF',
      },
      overview: {
        background: '#242933CC',
        accent: '#88C0D0FF',
      },
      wallpaper: '#2E3440',
    },
    appearancePatch: { cornerRadius: 8, borderWidth: 2, outerBorderWidth: 0, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#2E3440',
      statusline: '#ECEFF4',
      focusedBg: '#88C0D0',
      focusedText: '#2E3440',
      urgentBg: '#BF616A',
      border: '#4C566A',
    },
  },
  {
    id: 'gruvbox-dark',
    name: 'Gruvbox Dark',
    description: 'Тёплая ретро-палитра с янтарными рамками #FABD2F',
    wallpaper: '#282828',
    colors: {
      border: {
        focused: '#FABD2FFF',
        unfocused: '#504945FF',
        outer: '#1D2021FF',
      },
      overview: {
        background: '#1D2021CC',
        accent: '#FABD2FFF',
      },
      wallpaper: '#282828',
    },
    appearancePatch: { cornerRadius: 6, borderWidth: 2, outerBorderWidth: 1, cornerShape: 'circular', blurEnabled: false, shadowEnabled: true },
    barColors: {
      background: '#1D2021',
      statusline: '#EBDBB2',
      focusedBg: '#FABD2F',
      focusedText: '#1D2021',
      urgentBg: '#FB4934',
      border: '#504945',
    },
  },
  {
    id: 'sage-dark',
    name: 'Sage · Dark',
    description: 'Глубокий шалфей #242B26, острова #2C3438 и кремовый акцент #D0C4A8',
    wallpaper: '#242B26',
    colors: {
      border: {
        focused: '#D0C4A8FF',
        unfocused: '#3E4844FF',
        outer: '#1C221EFF',
      },
      overview: {
        background: '#1C221ECC',
        accent: '#D0C4A8FF',
      },
      wallpaper: '#242B26',
    },
    appearancePatch: { cornerRadius: 12, borderWidth: 2, outerBorderWidth: 0, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#2C3438',
      statusline: '#E6E2D5',
      focusedBg: '#D0C4A8',
      focusedText: '#1F2622',
      urgentBg: '#C87D6B',
      border: '#4A5550',
    },
  },
  {
    id: 'sage-light',
    name: 'Sage · Light',
    description: 'Светлый туманный шалфей #C2CEC1 с лесными акцентами #5B7F63',
    wallpaper: '#C2CEC1',
    colors: {
      border: {
        focused: '#5B7F63FF',
        unfocused: '#A7B5A5FF',
        outer: '#DCE4DBFF',
      },
      overview: {
        background: '#DCE4DBCC',
        accent: '#5B7F63FF',
      },
      wallpaper: '#C2CEC1',
    },
    appearancePatch: { cornerRadius: 12, borderWidth: 2, outerBorderWidth: 0, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#E6ECE5',
      statusline: '#233025',
      focusedBg: '#5B7F63',
      focusedText: '#F4F7F3',
      urgentBg: '#B85C50',
      border: '#B4C1B2',
    },
  },
  {
    id: 'macos',
    name: 'MacOS · Dark',
    description: 'Графитовый Sonoma/Sequoia #1C1C1E с акцентом #0A84FF и скруглением 14px',
    wallpaper: '#1C1C1E',
    colors: {
      border: {
        focused: '#0A84FFFF',
        unfocused: '#3A3A3CFF',
        outer: '#111113FF',
      },
      overview: {
        background: '#1C1C1ECC',
        accent: '#0A84FFFF',
      },
      wallpaper: '#1C1C1E',
    },
    appearancePatch: { cornerRadius: 14, borderWidth: 1, outerBorderWidth: 1, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#1C1C1E',
      statusline: '#F5F5F7',
      focusedBg: '#0A84FF',
      focusedText: '#FFFFFF',
      urgentBg: '#FF453A',
      border: '#3A3A3C',
    },
  },
  {
    id: 'macos-light',
    name: 'MacOS · Light',
    description: 'Чистый светлый #F5F5F7 с тонкими рамками #D1D1D6 и #007AFF',
    wallpaper: '#F5F5F7',
    colors: {
      border: {
        focused: '#007AFFFF',
        unfocused: '#D1D1D6FF',
        outer: '#E5E5EAFF',
      },
      overview: {
        background: '#F5F5F7CC',
        accent: '#007AFFFF',
      },
      wallpaper: '#F5F5F7',
    },
    appearancePatch: { cornerRadius: 14, borderWidth: 1, outerBorderWidth: 1, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#F5F5F7',
      statusline: '#1D1D1F',
      focusedBg: '#007AFF',
      focusedText: '#FFFFFF',
      urgentBg: '#FF3B30',
      border: '#D1D1D6',
    },
  },
  {
    id: 'macos-forest',
    name: 'MacOS Forest',
    description: 'Туманный лес в шалфейных тонах: #141C16, #94AE9B, smooth углы 14px и обои Forest',
    wallpaper: '/assets/aistudio/a_forest_of_trees_with_fog_246b407e.jpg',
    colors: {
      border: {
        focused: '#94AE9BFF',
        unfocused: '#2A362EFF',
        outer: '#0F1511FF',
      },
      overview: {
        background: '#101612CC',
        accent: '#C4CEBFFF',
      },
      wallpaper: '/assets/aistudio/a_forest_of_trees_with_fog_246b407e.jpg',
    },
    appearancePatch: { cornerRadius: 14, borderWidth: 1, outerBorderWidth: 1, cornerShape: 'smooth', blurEnabled: true, shadowEnabled: true },
    barColors: {
      background: '#141C16',
      statusline: '#DCE3DC',
      focusedBg: '#94AE9B',
      focusedText: '#0F1712',
      urgentBg: '#CF8378',
      border: '#2E3D33',
    },
  },
];

function applyThemeToModel(
  base: UmbrielConfigModel,
  themeId: string,
  overrides?: Partial<{
    layoutMode: UmbrielConfigModel['layout']['mode'];
    gap: number;
    term: string;
    menu: string;
    font: string;
    scale: number;
    refreshRate: string;
    vrr: UmbrielConfigModel['outputs'][number]['vrr'];
    hdr: UmbrielConfigModel['outputs'][number]['hdr'];
    autostart: string[];
  }>
): UmbrielConfigModel {
  const preset = UMBRIEL_COLOR_THEME_PRESETS.find((p) => p.id === themeId) ?? UMBRIEL_COLOR_THEME_PRESETS[0];
  const next = structuredClone(base);
  next.colors = structuredClone(preset.colors);
  if (preset.appearancePatch) {
    if (preset.appearancePatch.cornerRadius !== undefined) {
      next.appearance.cornerRadius = preset.appearancePatch.cornerRadius;
    }
    if (preset.appearancePatch.borderWidth !== undefined) {
      next.appearance.borderWidth = preset.appearancePatch.borderWidth;
    }
    if (preset.appearancePatch.outerBorderWidth !== undefined) {
      next.appearance.outerBorderWidth = preset.appearancePatch.outerBorderWidth;
    }
    if (preset.appearancePatch.cornerShape) {
      next.appearance.cornerShape = preset.appearancePatch.cornerShape;
    }
    if (preset.appearancePatch.blurEnabled !== undefined) {
      next.appearance.blur.enabled = preset.appearancePatch.blurEnabled;
    }
    if (preset.appearancePatch.shadowEnabled !== undefined) {
      next.appearance.shadow.enabled = preset.appearancePatch.shadowEnabled;
    }
  }
  if (overrides?.layoutMode) next.layout.mode = overrides.layoutMode;
  if (overrides?.gap !== undefined) next.layout.gap = overrides.gap;
  if (overrides?.font) next.general.font = overrides.font;
  if (overrides?.autostart) next.general.autostart = overrides.autostart;
  if (overrides?.term) {
    next.general.term = overrides.term;
    next.keybinds = next.keybinds.map((b) =>
      b.chord === 'Mod+Return' ? { ...b, action: `spawn ${overrides.term}` } : b
    );
  }
  if (overrides?.menu) {
    next.general.menu = overrides.menu;
    next.keybinds = next.keybinds.map((b) =>
      b.chord === 'Mod' || b.chord === 'Mod+D' || b.chord === 'Mod+Space'
        ? b.action.startsWith('spawn ')
          ? { ...b, action: `spawn ${overrides.menu}` }
          : b
        : b
    );
  }
  if (next.outputs[0]) {
    if (overrides?.scale !== undefined) next.outputs[0].scale = overrides.scale;
    if (overrides?.refreshRate) next.outputs[0].refreshRate = overrides.refreshRate;
    if (overrides?.vrr) next.outputs[0].vrr = overrides.vrr;
    if (overrides?.hdr) next.outputs[0].hdr = overrides.hdr;
    next.outputs[0].wallpaper = preset.wallpaper;
  }
  return next;
}

export function buildSageUmbrielConfig(
  mode: 'dark' | 'light' | 'auto',
  prefersDark = true
): string {
  const effectiveTheme =
    mode === 'light' ? 'sage-light' : mode === 'dark' ? 'sage-dark' : prefersDark ? 'sage-dark' : 'sage-light';
  const model = applyThemeToModel(createDefaultUmbrielModel(), effectiveTheme, {
    layoutMode: 'scrolling',
    gap: 10,
    term: 'alacritty',
    menu: 'noctalia msg panel-toggle launcher',
    autostart: mode === 'auto' ? ['noctalia', 'darkman'] : ['noctalia'],
  });
  return serializeUmbrielConfig(model);
}

export const CONFIG_TEMPLATES: ConfigTemplate[] = [
  {
    id: 'balanced-desktop',
    name: 'Umbriel + Noctalia (Стандарт)',
    subtitle: 'Scrolling, umbrielfx, Noctalia Shell (бар + док + лаунчер), Luciole и Greeter',
    themeId: 'umbriel-cobalt',
    config: serializeUmbrielConfig(
      applyThemeToModel(createDefaultUmbrielModel(), 'umbriel-cobalt', {
        layoutMode: 'scrolling',
        gap: 8,
        term: 'foot',
        menu: 'noctalia msg panel-toggle launcher',
        autostart: ['noctalia'],
      })
    ),
  },
  {
    id: 'catppuccin-rice',
    name: 'Catppuccin Mocha (Dwindle + Noctalia)',
    subtitle: 'Dwindle тайлинг, gap 12px, лавандовые рамки, umbrielfx blur и тема Catppuccin',
    themeId: 'catppuccin-mocha',
    config: serializeUmbrielConfig(
      applyThemeToModel(createDefaultUmbrielModel(), 'catppuccin-mocha', {
        layoutMode: 'dwindle',
        gap: 12,
        term: 'kitty',
        menu: 'noctalia msg panel-toggle launcher',
        autostart: ['noctalia'],
      })
    ),
  },
  {
    id: 'nordic',
    name: 'Nordic (Scrolling + Noctalia)',
    subtitle: 'Арктический Nord #2E3440/#88C0D0, Noctalia Shell, Luciole, gap 8px',
    themeId: 'nord-frost',
    config: serializeUmbrielConfig(
      applyThemeToModel(createDefaultUmbrielModel(), 'nord-frost', {
        layoutMode: 'scrolling',
        gap: 8,
        term: 'alacritty',
        menu: 'noctalia msg panel-toggle launcher',
        autostart: ['noctalia'],
      })
    ),
  },
  {
    id: 'gaming-hdr',
    name: 'Gaming HDR + VRR (Tearing)',
    subtitle: 'Master layout, 240Hz, HDR auto, VRR fullscreen, direct_scanout и tearing',
    themeId: 'umbriel-cobalt',
    config: (() => {
      const m = applyThemeToModel(createDefaultUmbrielModel(), 'umbriel-cobalt', {
        layoutMode: 'master',
        gap: 4,
        term: 'foot',
        menu: 'noctalia msg panel-toggle launcher',
        refreshRate: '240',
        vrr: 'fullscreen',
        hdr: 'auto',
        autostart: ['noctalia'],
      });
      m.outputs[0].tearing = true;
      m.outputs[0].directScanout = true;
      m.outputs[0].bitDepth = 10;
      m.appearance.blur.enabled = false;
      m.windowRules.push({
        id: 'wr-game',
        matchAppId: '^(steam_app_.*|gamescope)$',
        vrr: true,
        tearing: true,
        shadow: false,
        blur: false,
      });
      return serializeUmbrielConfig(m);
    })(),
  },
  {
    id: 'laptop-hidpi',
    name: 'Ноутбук HiDPI 1.5x',
    subtitle: 'Масштаб 1.5x, жесты тачпада, Noctalia Dock + Control Center',
    themeId: 'nord-frost',
    config: serializeUmbrielConfig(
      applyThemeToModel(createDefaultUmbrielModel(), 'nord-frost', {
        layoutMode: 'scrolling',
        gap: 6,
        scale: 1.5,
        refreshRate: '120',
        term: 'foot',
        menu: 'noctalia msg panel-toggle launcher',
        autostart: ['noctalia'],
      })
    ),
  },
  {
    id: 'sage-dark',
    name: 'Sage · Тёмная',
    subtitle: 'Noctalia + Luciole в палитре #2C3438 / #D0C4A8, smooth углы 12px',
    themeId: 'sage-dark',
    config: buildSageUmbrielConfig('dark'),
  },
  {
    id: 'sage-light',
    name: 'Sage · Светлая',
    subtitle: 'Noctalia + Luciole в светлой палитре #E6ECE5 / #5B7F63',
    themeId: 'sage-light',
    config: buildSageUmbrielConfig('light'),
  },
  {
    id: 'sage-auto',
    name: 'Sage · Авто (день/ночь)',
    subtitle: 'Автопереключение Dark/Light через darkman и синхронизация Noctalia',
    themeId: 'sage-dark',
    config: buildSageUmbrielConfig('auto', true),
  },
  {
    id: 'macos',
    name: 'MacOS · Тёмная',
    subtitle: 'Графитовый #1C1C1E, smooth углы 14px, Noctalia Dock + тень и blur',
    themeId: 'macos',
    config: serializeUmbrielConfig(
      applyThemeToModel(createDefaultUmbrielModel(), 'macos', {
        layoutMode: 'scrolling',
        gap: 10,
        font: 'Inter',
        term: 'foot',
        menu: 'noctalia msg panel-toggle launcher',
        autostart: ['noctalia'],
      })
    ),
  },
  {
    id: 'macos-light',
    name: 'MacOS · Светлая',
    subtitle: 'Чистый светлый стиль #F5F5F7, #007AFF, Inter, Noctalia + Luciole',
    themeId: 'macos-light',
    config: serializeUmbrielConfig(
      applyThemeToModel(createDefaultUmbrielModel(), 'macos-light', {
        layoutMode: 'scrolling',
        gap: 10,
        font: 'Inter',
        term: 'foot',
        menu: 'noctalia msg panel-toggle launcher',
        autostart: ['noctalia'],
      })
    ),
  },
  {
    id: 'macos-forest',
    name: 'MacOS Forest',
    subtitle: 'Шалфейная сборка в стиле macOS с туманным лесом, Noctalia Shell, док с blur и smooth 14px',
    themeId: 'macos-forest',
    swatches: ['#141C16', '#2A362E', '#94AE9B', '#DCE3DC'],
    config: (() => {
      const m = applyThemeToModel(createDefaultUmbrielModel(), 'macos-forest', {
        layoutMode: 'scrolling',
        gap: 10,
        font: 'Inter',
        term: 'foot',
        menu: 'noctalia msg panel-toggle launcher',
        autostart: ['noctalia'],
      });
      m.appearance.blur.enabled = true;
      m.appearance.blur.radius = 10;
      m.appearance.blur.passes = 3;
      m.appearance.blur.noise = 0.02;
      m.appearance.shadow.enabled = true;
      m.appearance.shadow.softness = 28;
      m.appearance.shadow.offsetY = 8;
      return serializeUmbrielConfig(m);
    })(),
  },
];

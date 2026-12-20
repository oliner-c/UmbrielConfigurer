import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Code2,
  GitBranch,
  Layers,
  Monitor,
  MoreHorizontal,
  PackageCheck,
  Sliders,
  X,
} from 'lucide-react';
import { TopBar, WorkspaceTab } from './components/TopBar';
import { BuilderSection, SidebarNav } from './components/SidebarNav';
import { VisualConfigurator } from './components/VisualConfigurator';
import { CodeEditorPane } from './components/CodeEditorPane';
import { LivePreview } from './components/LivePreview';
import { GitPanel } from './components/GitPanel';
import { TemplatesView } from './components/TemplatesView';
import { ExportModal } from './components/ExportModal';
import { EcosystemPanel } from './components/EcosystemPanel';
import {
  analyzeInstalledPackages,
  applyPackagesToUmbrielModel,
  getAllConfigurableApps,
  PackageAnalysisResult,
  parsePackageList,
} from './packages/packageAnalyzer';
import {
  applyLowRamProfile,
  computeEstimatedRamReport,
  createDefaultEcosystemSettings,
  deriveSystemPalette,
  EcosystemSettings,
  generateUnifiedEcosystemFiles,
  LowRamOptimizationResult,
  optimizeConfigText,
} from './ecosystem/ecosystemEngine';
import {
  buildSageUmbrielConfig,
  UMBRIEL_COLOR_THEME_PRESETS,
  CONFIG_TEMPLATES,
  ConfigTemplate,
} from './umbriel/presets';
import {
  parseUmbrielConfig,
  serializeUmbrielConfig,
  validateUmbrielConfig,
} from './umbriel/parser';
import { UmbrielConfigModel } from './umbriel/types';
import {
  createDefaultWaybarModel,
  WAYBAR_THEME_PRESETS,
} from './waybar/presets';
import {
  parseWaybarFiles,
  serializeWaybarCss,
  serializeWaybarJson,
  validateWaybarFiles,
} from './waybar/parser';
import { WaybarConfigModel } from './waybar/types';
import {
  ConfigBundle,
  ConfigFileId,
  GitRepoState,
  commitChanges,
  computeBundleDiff,
  createBranch,
  createInitialRepo,
  getHeadCommit,
  rollbackToCommit,
  switchBranch,
} from './git/gitEngine';
import {
  createDefaultGreeterModel,
  createDefaultLucioleModel,
  createDefaultNoctaliaModel,
  parseGreeterConfig,
  parseLucioleConfig,
  parseNoctaliaConfig,
  serializeGreeterConfig,
  serializeLucioleConfig,
  serializeNoctaliaConfig,
  validateNoctaliaConfig,
} from './noctalia/parser';
import { NOCTALIA_PALETTE_PRESETS } from './noctalia/presets';
import {
  LucioleConfigModel,
  NoctaliaConfigModel,
  NoctaliaGreeterConfigModel,
} from './noctalia/types';

import { AppLang, tr } from './i18n/translations';

const STORAGE_KEY_REPO = 'umbrielconfigurer_git_repo_v1';
const STORAGE_KEY_FILES = 'umbrielconfigurer_working_files_v1';
const STORAGE_KEY_PACKAGES = 'umbrielconfigurer_packages_v1';
const STORAGE_KEY_ECOSYSTEM = 'umbrielconfigurer_ecosystem_v1';
const STORAGE_KEY_LANG = 'umbrielconfigurer_lang_v1';
const STORAGE_KEY_ULTRA_SNAPSHOT = 'umbrielconfigurer_ultra_snapshot_v1';
const STORAGE_KEY_THEME = 'umbrielconfigurer_active_theme_v1';

interface UltraModeSnapshot {
  files: ConfigBundle;
  ecosystem: EcosystemSettings;
}

export interface UltraModeToggleEvent {
  enabled: boolean;
  result?: LowRamOptimizationResult;
  bytesBefore?: number;
  bytesAfter?: number;
  restored?: boolean;
}

function createInitialBundle(): ConfigBundle {
  const defaultUmbriel = CONFIG_TEMPLATES[0].config;
  const defaultWaybar = createDefaultWaybarModel();
  const defaultNoctalia = createDefaultNoctaliaModel();
  const defaultLuciole = createDefaultLucioleModel();
  const defaultGreeter = createDefaultGreeterModel();
  return {
    'umbriel/config.toml': defaultUmbriel,
    'noctalia/config.toml': serializeNoctaliaConfig(defaultNoctalia),
    'luciole/config.toml': serializeLucioleConfig(defaultLuciole),
    'noctalia-greeter/greeter.toml': serializeGreeterConfig(defaultGreeter),
    'waybar/config.jsonc': serializeWaybarJson(defaultWaybar),
    'waybar/style.css': serializeWaybarCss(defaultWaybar),
  };
}

function withEcosystemDefaults(partial: Partial<ConfigBundle>, fallback: ConfigBundle): ConfigBundle {
  return {
    'umbriel/config.toml': partial['umbriel/config.toml'] ?? fallback['umbriel/config.toml'],
    'noctalia/config.toml': partial['noctalia/config.toml'] ?? fallback['noctalia/config.toml'],
    'luciole/config.toml': partial['luciole/config.toml'] ?? fallback['luciole/config.toml'],
    'noctalia-greeter/greeter.toml':
      partial['noctalia-greeter/greeter.toml'] ?? fallback['noctalia-greeter/greeter.toml'],
    'waybar/config.jsonc': partial['waybar/config.jsonc'] ?? fallback['waybar/config.jsonc'],
    'waybar/style.css': partial['waybar/style.css'] ?? fallback['waybar/style.css'],
  };
}

function loadInitialState(): { files: ConfigBundle; repo: GitRepoState } {
  const fallbackFiles = createInitialBundle();
  try {
    const savedFilesRaw = localStorage.getItem(STORAGE_KEY_FILES);
    const savedRepoRaw = localStorage.getItem(STORAGE_KEY_REPO);
    if (savedFilesRaw && savedRepoRaw) {
      const rawFiles = JSON.parse(savedFilesRaw) as Partial<ConfigBundle>;
      const repo = JSON.parse(savedRepoRaw) as GitRepoState;
      if (rawFiles['umbriel/config.toml'] && repo.currentBranch && repo.commits) {
        const files = withEcosystemDefaults(rawFiles, fallbackFiles);
        return { files, repo };
      }
    }
  } catch {
    // Ignore corrupted localStorage and re-seed cleanly
  }
  return {
    files: fallbackFiles,
    repo: createInitialRepo(fallbackFiles),
  };
}

export default function App() {
  const [initial] = useState(() => loadInitialState());
  const [files, setFiles] = useState<ConfigBundle>(initial.files);
  const [repo, setRepo] = useState<GitRepoState>(initial.repo);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('builder');
  const [activeSection, setActiveSection] = useState<BuilderSection>('appearance');
  const [activeCodeFile, setActiveCodeFile] = useState<ConfigFileId>('umbriel/config.toml');
  const [builderSplitCode, setBuilderSplitCode] = useState<boolean>(true);
  const [exportOpen, setExportOpen] = useState<boolean>(false);
  const [mobileShowPreview, setMobileShowPreview] = useState<boolean>(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState<boolean>(false);

  const [packageListRaw, setPackageListRaw] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_PACKAGES) ?? '';
    } catch {
      return '';
    }
  });
  const [ecosystem, setEcosystem] = useState<EcosystemSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ECOSYSTEM);
      if (saved) return { ...createDefaultEcosystemSettings(), ...JSON.parse(saved) };
    } catch {
      // Ignore malformed stored settings
    }
    return createDefaultEcosystemSettings();
  });

  const [lang, setLang] = useState<AppLang>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_LANG) === 'en' ? 'en' : 'ru';
    } catch {
      return 'ru';
    }
  });

  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_THEME) ?? '';
    } catch {
      return '';
    }
  });

  const [inspectMacosPackages, setInspectMacosPackages] = useState<boolean>(false);

  const [preUltraSnapshot, setPreUltraSnapshot] = useState<UltraModeSnapshot | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ULTRA_SNAPSHOT);
      if (saved) {
        const parsed = JSON.parse(saved) as UltraModeSnapshot;
        if (parsed?.files?.['umbriel/config.toml'] && parsed?.ecosystem) return parsed;
      }
    } catch {
      // Ignore malformed stored snapshot
    }
    return null;
  });

  // Debounced, per-key localStorage persistence to prevent main-thread stalls & redundant cloning
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY_FILES, JSON.stringify(files));
      } catch {
        // Ignore storage quota errors
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [files]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY_REPO, JSON.stringify(repo));
      } catch {
        // Ignore storage quota errors
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [repo]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY_PACKAGES, packageListRaw);
      } catch {
        // Ignore storage quota errors
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [packageListRaw]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY_ECOSYSTEM, JSON.stringify(ecosystem));
      } catch {
        // Ignore storage quota errors
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [ecosystem]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      if (activeThemeId) {
        localStorage.setItem(STORAGE_KEY_THEME, activeThemeId);
      } else {
        localStorage.removeItem(STORAGE_KEY_THEME);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [activeThemeId]);

  useEffect(() => {
    try {
      if (preUltraSnapshot) {
        localStorage.setItem(STORAGE_KEY_ULTRA_SNAPSHOT, JSON.stringify(preUltraSnapshot));
      } else {
        localStorage.removeItem(STORAGE_KEY_ULTRA_SNAPSHOT);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [preUltraSnapshot]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.title =
        lang === 'en'
          ? 'UmbrielConfigurer — UmbrielWM & Waybar Configurator'
          : 'UmbrielConfigurer — Редактор конфигурации UmbrielWM';
    }
  }, [lang]);

  // Granular file slices so editing one config never re-parses unrelated files
  const umbrielConfigRaw = files['umbriel/config.toml'];
  const noctaliaConfigRaw = files['noctalia/config.toml'];
  const lucioleConfigRaw = files['luciole/config.toml'];
  const greeterConfigRaw = files['noctalia-greeter/greeter.toml'];
  const waybarJsonRaw = files['waybar/config.jsonc'];
  const waybarCssRaw = files['waybar/style.css'];

  // Parsed models for visual configurator & live desktop preview
  const umbrielModel = useMemo(() => parseUmbrielConfig(umbrielConfigRaw), [umbrielConfigRaw]);
  const noctaliaModel = useMemo(() => parseNoctaliaConfig(noctaliaConfigRaw), [noctaliaConfigRaw]);
  const lucioleModel = useMemo(() => parseLucioleConfig(lucioleConfigRaw), [lucioleConfigRaw]);
  const greeterModel = useMemo(() => parseGreeterConfig(greeterConfigRaw), [greeterConfigRaw]);
  const waybarModel = useMemo(
    () => parseWaybarFiles(waybarJsonRaw, waybarCssRaw),
    [waybarJsonRaw, waybarCssRaw]
  );

  // Live diagnostics
  const umbrielDiagnostics = useMemo(() => validateUmbrielConfig(umbrielConfigRaw), [umbrielConfigRaw]);
  const noctaliaDiagnostics = useMemo(
    () => validateNoctaliaConfig(noctaliaConfigRaw),
    [noctaliaConfigRaw]
  );
  const waybarDiagnostics = useMemo(
    () => validateWaybarFiles(waybarJsonRaw, waybarCssRaw),
    [waybarJsonRaw, waybarCssRaw]
  );
  const totalErrorCount = useMemo(
    () =>
      umbrielDiagnostics.filter((d) => d.severity === 'error').length +
      noctaliaDiagnostics.filter((d) => d.severity === 'error').length +
      waybarDiagnostics.filter((d) => d.severity === 'error').length,
    [umbrielDiagnostics, noctaliaDiagnostics, waybarDiagnostics]
  );

  // Package analyzer & Unified system ecosystem generation
  const isMacosThemeActive = activeThemeId === 'macos' || activeThemeId === 'macos-light';
  const effectiveAuditThemeId = isMacosThemeActive
    ? activeThemeId
    : inspectMacosPackages
    ? 'macos'
    : activeThemeId || undefined;

  const packageAnalysis = useMemo(
    () => analyzeInstalledPackages(parsePackageList(packageListRaw), effectiveAuditThemeId),
    [packageListRaw, effectiveAuditThemeId]
  );
  const configurableAppSections = useMemo(
    () => getAllConfigurableApps(packageAnalysis),
    [packageAnalysis]
  );
  const systemPalette = useMemo(
    () => deriveSystemPalette(umbrielModel, waybarModel, ecosystem.colorMode),
    [umbrielModel, waybarModel, ecosystem.colorMode]
  );
  const ecosystemFiles = useMemo(
    () => generateUnifiedEcosystemFiles(umbrielModel, waybarModel, ecosystem),
    [umbrielModel, waybarModel, ecosystem]
  );
  const ramReport = useMemo(
    () => computeEstimatedRamReport(umbrielModel, waybarModel, ecosystem),
    [umbrielModel, waybarModel, ecosystem]
  );

  // Git diff vs HEAD
  const headCommit = useMemo(() => getHeadCommit(repo), [repo]);
  const workingDiff = useMemo(() => {
    const baseFiles = headCommit?.files ?? files;
    return computeBundleDiff(baseFiles, files);
  }, [headCommit, files]);

  // Bidirectional updaters
  const handleUpdateUmbrielModel = useCallback(
    (updater: (prev: UmbrielConfigModel) => UmbrielConfigModel) => {
      const nextModel = updater(umbrielModel);
      const serialized = serializeUmbrielConfig(nextModel);
      const nextConfig = ecosystem.lowRamMode ? optimizeConfigText(serialized, 'toml') : serialized;
      setFiles((prev) => ({ ...prev, 'umbriel/config.toml': nextConfig }));
    },
    [umbrielModel, ecosystem.lowRamMode]
  );

  const handleUpdateNoctaliaModel = useCallback(
    (updater: (prev: NoctaliaConfigModel) => NoctaliaConfigModel) => {
      const nextModel = updater(noctaliaModel);
      const serialized = serializeNoctaliaConfig(nextModel);
      const nextConfig = ecosystem.lowRamMode ? optimizeConfigText(serialized, 'toml') : serialized;
      setFiles((prev) => ({ ...prev, 'noctalia/config.toml': nextConfig }));
    },
    [noctaliaModel, ecosystem.lowRamMode]
  );

  const handleUpdateLucioleModel = useCallback(
    (updater: (prev: LucioleConfigModel) => LucioleConfigModel) => {
      const nextModel = updater(lucioleModel);
      const serialized = serializeLucioleConfig(nextModel);
      const nextConfig = ecosystem.lowRamMode ? optimizeConfigText(serialized, 'toml') : serialized;
      setFiles((prev) => ({ ...prev, 'luciole/config.toml': nextConfig }));
    },
    [lucioleModel, ecosystem.lowRamMode]
  );

  const handleUpdateGreeterModel = useCallback(
    (updater: (prev: NoctaliaGreeterConfigModel) => NoctaliaGreeterConfigModel) => {
      const nextModel = updater(greeterModel);
      const serialized = serializeGreeterConfig(nextModel);
      const nextConfig = ecosystem.lowRamMode ? optimizeConfigText(serialized, 'toml') : serialized;
      setFiles((prev) => ({ ...prev, 'noctalia-greeter/greeter.toml': nextConfig }));
    },
    [greeterModel, ecosystem.lowRamMode]
  );

  const handleUpdateWaybarModel = useCallback(
    (updater: (prev: WaybarConfigModel) => WaybarConfigModel) => {
      const nextModel = updater(waybarModel);
      const nextJson = serializeWaybarJson(nextModel);
      const nextCss = serializeWaybarCss(nextModel);
      setFiles((prev) => ({
        ...prev,
        'waybar/config.jsonc': ecosystem.lowRamMode
          ? optimizeConfigText(nextJson, 'json')
          : nextJson,
        'waybar/style.css': ecosystem.lowRamMode ? optimizeConfigText(nextCss, 'css') : nextCss,
      }));
    },
    [waybarModel, ecosystem.lowRamMode]
  );

  const handleChangeRawFile = useCallback((fileId: ConfigFileId, content: string) => {
    setFiles((prev) => ({ ...prev, [fileId]: content }));
  }, []);

  const handleApplySyncedTheme = (themeId: string) => {
    const umbrielPreset = UMBRIEL_COLOR_THEME_PRESETS.find((t) => t.id === themeId);
    const waybarPreset = WAYBAR_THEME_PRESETS[themeId];
    if (!umbrielPreset) return;

    const nextUmbriel: UmbrielConfigModel = {
      ...umbrielModel,
      colors: structuredClone(umbrielPreset.colors),
      appearance: {
        ...umbrielModel.appearance,
        ...(umbrielPreset.appearancePatch?.cornerRadius !== undefined
          ? { cornerRadius: umbrielPreset.appearancePatch.cornerRadius }
          : {}),
        ...(umbrielPreset.appearancePatch?.borderWidth !== undefined
          ? { borderWidth: umbrielPreset.appearancePatch.borderWidth }
          : {}),
        ...(umbrielPreset.appearancePatch?.outerBorderWidth !== undefined
          ? { outerBorderWidth: umbrielPreset.appearancePatch.outerBorderWidth }
          : {}),
        ...(umbrielPreset.appearancePatch?.cornerShape
          ? { cornerShape: umbrielPreset.appearancePatch.cornerShape }
          : {}),
        shadow: {
          ...umbrielModel.appearance.shadow,
          ...(umbrielPreset.appearancePatch?.shadowEnabled !== undefined
            ? { enabled: umbrielPreset.appearancePatch.shadowEnabled }
            : {}),
        },
        blur: {
          ...umbrielModel.appearance.blur,
          ...(umbrielPreset.appearancePatch?.blurEnabled !== undefined
            ? { enabled: umbrielPreset.appearancePatch.blurEnabled }
            : {}),
        },
      },
      outputs: umbrielModel.outputs.map((o, i) =>
        i === 0 ? { ...o, wallpaper: umbrielPreset.wallpaper } : o
      ),
    };

    const nextWaybar: WaybarConfigModel = waybarPreset
      ? {
          ...waybarModel,
          height: waybarPreset.height,
          marginTop: waybarPreset.marginTop,
          marginLeft: waybarPreset.marginLeft,
          marginRight: waybarPreset.marginRight,
          spacing: waybarPreset.spacing,
          ...(waybarPreset.modulesLeft ? { modulesLeft: [...waybarPreset.modulesLeft] } : {}),
          ...(waybarPreset.modulesCenter ? { modulesCenter: [...waybarPreset.modulesCenter] } : {}),
          ...(waybarPreset.modulesRight ? { modulesRight: [...waybarPreset.modulesRight] } : {}),
          ...(waybarPreset.clockFormat ? { clockFormat: waybarPreset.clockFormat } : {}),
          ...(waybarPreset.memoryFormat ? { memoryFormat: waybarPreset.memoryFormat } : {}),
          ...(waybarPreset.networkFormatWifi
            ? { networkFormatWifi: waybarPreset.networkFormatWifi }
            : {}),
          ...(waybarPreset.pulseaudioFormat
            ? { pulseaudioFormat: waybarPreset.pulseaudioFormat }
            : {}),
          ...(waybarPreset.batteryFormat ? { batteryFormat: waybarPreset.batteryFormat } : {}),
          style: { ...waybarPreset.style },
        }
      : waybarModel;

    const nocPreset = NOCTALIA_PALETTE_PRESETS[themeId];
    const nextNoctalia: NoctaliaConfigModel = nocPreset
      ? {
          ...noctaliaModel,
          theme: {
            ...noctaliaModel.theme,
            mode: nocPreset.mode,
            builtin: nocPreset.builtin,
          },
        }
      : noctaliaModel;

    const nextGreeter: NoctaliaGreeterConfigModel = nocPreset
      ? {
          ...greeterModel,
          appearance: {
            ...greeterModel.appearance,
            scheme: nocPreset.builtin,
            themeMode: nocPreset.mode,
            palette: {
              primary: nocPreset.primary,
              onPrimary: nocPreset.onPrimary,
              secondary: nocPreset.secondary,
              onSecondary: nocPreset.onSecondary,
              tertiary: nocPreset.tertiary,
              onTertiary: nocPreset.onTertiary,
              error: nocPreset.error,
              onError: nocPreset.onError,
              surface: nocPreset.surface,
              onSurface: nocPreset.onSurface,
            },
          },
        }
      : greeterModel;

    setFiles((prev) => ({
      ...prev,
      'umbriel/config.toml': serializeUmbrielConfig(nextUmbriel),
      'noctalia/config.toml': serializeNoctaliaConfig(nextNoctalia),
      'noctalia-greeter/greeter.toml': serializeGreeterConfig(nextGreeter),
      'waybar/config.jsonc': serializeWaybarJson(nextWaybar),
      'waybar/style.css': serializeWaybarCss(nextWaybar),
    }));
    setActiveThemeId(themeId);

    if (themeId === 'macos' || themeId === 'macos-light') {
      const isLight = themeId === 'macos-light';
      setEcosystem((prev) => ({
        ...prev,
        terminalApp: 'foot',
        terminalOpacity: 0.93,
        launcherApp: 'fuzzel',
        notifyApp: 'mako',
        uiCornerRadius: 12,
        uiBorderWidth: 1,
        launcherLocation: 'center',
        launcherPrompt: 'Spotlight: ',
        makoAnchor: 'top-right',
        makoTimeout: 4000,
        gtkTheme: isLight ? 'WhiteSur-Light' : 'WhiteSur-Dark',
        iconTheme: isLight ? 'WhiteSur-light' : 'WhiteSur-dark',
        cursorTheme: 'WhiteSur-cursors',
        gtkAnimations: false,
        swaylockEffectBlur: '',
        colorMode: isLight ? 'light' : 'dark',
      }));
    }
  };

  const handleApplyTemplate = (tpl: ConfigTemplate) => {
    const isAutoSage = tpl.id === 'sage-auto';
    const prefersDark =
      isAutoSage &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const effectiveThemeId = isAutoSage
      ? prefersDark
        ? 'sage-dark'
        : 'sage-light'
      : tpl.themeId;
    const umbrielConfig = isAutoSage ? buildSageUmbrielConfig('auto', prefersDark) : tpl.config;

    const waybarPreset = WAYBAR_THEME_PRESETS[effectiveThemeId];
    const nextWaybar = createDefaultWaybarModel();
    if (waybarPreset) {
      nextWaybar.height = waybarPreset.height;
      nextWaybar.marginTop = waybarPreset.marginTop;
      nextWaybar.marginLeft = waybarPreset.marginLeft;
      nextWaybar.marginRight = waybarPreset.marginRight;
      nextWaybar.spacing = waybarPreset.spacing;
      if (waybarPreset.modulesLeft) nextWaybar.modulesLeft = [...waybarPreset.modulesLeft];
      if (waybarPreset.modulesCenter) nextWaybar.modulesCenter = [...waybarPreset.modulesCenter];
      if (waybarPreset.modulesRight) nextWaybar.modulesRight = [...waybarPreset.modulesRight];
      if (waybarPreset.clockFormat) nextWaybar.clockFormat = waybarPreset.clockFormat;
      if (waybarPreset.memoryFormat) nextWaybar.memoryFormat = waybarPreset.memoryFormat;
      if (waybarPreset.networkFormatWifi) {
        nextWaybar.networkFormatWifi = waybarPreset.networkFormatWifi;
      }
      if (waybarPreset.pulseaudioFormat) {
        nextWaybar.pulseaudioFormat = waybarPreset.pulseaudioFormat;
      }
      if (waybarPreset.batteryFormat) nextWaybar.batteryFormat = waybarPreset.batteryFormat;
      nextWaybar.style = { ...waybarPreset.style };
      if (tpl.id === 'catppuccin-rice') {
        nextWaybar.position = 'bottom';
        nextWaybar.marginBottom = 6;
        nextWaybar.marginTop = 0;
      }
    }

    const nocPreset = NOCTALIA_PALETTE_PRESETS[effectiveThemeId];
    const nextNoctalia: NoctaliaConfigModel = nocPreset
      ? {
          ...noctaliaModel,
          theme: {
            ...noctaliaModel.theme,
            mode: nocPreset.mode,
            builtin: nocPreset.builtin,
          },
        }
      : noctaliaModel;

    const nextGreeter: NoctaliaGreeterConfigModel = nocPreset
      ? {
          ...greeterModel,
          appearance: {
            ...greeterModel.appearance,
            scheme: nocPreset.builtin,
            themeMode: nocPreset.mode,
            palette: {
              primary: nocPreset.primary,
              onPrimary: nocPreset.onPrimary,
              secondary: nocPreset.secondary,
              onSecondary: nocPreset.onSecondary,
              tertiary: nocPreset.tertiary,
              onTertiary: nocPreset.onTertiary,
              error: nocPreset.error,
              onError: nocPreset.onError,
              surface: nocPreset.surface,
              onSurface: nocPreset.onSurface,
            },
          },
        }
      : greeterModel;

    setFiles((prev) => ({
      ...prev,
      'umbriel/config.toml': umbrielConfig,
      'noctalia/config.toml': serializeNoctaliaConfig(nextNoctalia),
      'noctalia-greeter/greeter.toml': serializeGreeterConfig(nextGreeter),
      'waybar/config.jsonc': serializeWaybarJson(nextWaybar),
      'waybar/style.css': serializeWaybarCss(nextWaybar),
    }));

    const parsedNext = parseUmbrielConfig(umbrielConfig);
    const isMacosTpl = effectiveThemeId === 'macos' || effectiveThemeId === 'macos-light';
    const isMacosLight = effectiveThemeId === 'macos-light';
    setActiveThemeId(effectiveThemeId);

    setEcosystem((prev) => ({
      ...prev,
      terminalApp: isMacosTpl
        ? 'foot'
        : parsedNext.general.term.includes('foot')
        ? 'foot'
        : parsedNext.general.term.includes('kitty')
        ? 'kitty'
        : 'alacritty',
      launcherApp: isMacosTpl
        ? 'fuzzel'
        : parsedNext.general.menu.includes('fuzzel')
        ? 'fuzzel'
        : 'wofi',
      uiCornerRadius: isMacosTpl
        ? 12
        : Math.min(20, Math.max(4, parsedNext.appearance.cornerRadius)),
      colorMode: isMacosTpl
        ? isMacosLight
          ? 'light'
          : 'dark'
        : tpl.id === 'sage-light'
        ? 'light'
        : tpl.id === 'sage-dark'
        ? 'dark'
        : 'auto',
      ...(isMacosTpl
        ? {
            terminalOpacity: 0.93,
            notifyApp: 'mako' as const,
            uiBorderWidth: 1,
            launcherLocation: 'center' as const,
            launcherPrompt: 'Spotlight: ',
            makoAnchor: 'top-right' as const,
            makoTimeout: 4000,
            gtkTheme: isMacosLight ? 'WhiteSur-Light' : 'WhiteSur-Dark',
            iconTheme: isMacosLight ? 'WhiteSur-light' : 'WhiteSur-dark',
            cursorTheme: 'WhiteSur-cursors',
            gtkAnimations: false,
            swaylockEffectBlur: '',
          }
        : {}),
    }));

    setActiveTab('builder');
  };

  const handleSyncUmbrielWithPackages = (analysis: PackageAnalysisResult) => {
    const nextModel = applyPackagesToUmbrielModel(umbrielModel, analysis);
    setFiles((prev) => ({ ...prev, 'umbriel/config.toml': serializeUmbrielConfig(nextModel) }));
    setEcosystem((prev) => ({
      ...prev,
      terminalApp:
        analysis.recommendedTerm === 'foot'
          ? 'foot'
          : analysis.recommendedTerm === 'kitty'
          ? 'kitty'
          : 'alacritty',
      launcherApp: analysis.recommendedMenu.includes('fuzzel') ? 'fuzzel' : 'wofi',
      notifyApp: analysis.detected.notifications.includes('swaync') ? 'swaync' : prev.notifyApp,
    }));
  };

  // Git Actions
  const handleCommit = (message: string) => {
    const result = commitChanges(repo, files, message);
    setRepo(result.repo);
  };

  const handleRollback = (commitHash: string) => {
    const result = rollbackToCommit(repo, commitHash, 'revert-commit');
    setRepo(result.repo);
    setFiles(result.restoredFiles);
  };

  const handleCreateBranch = (branchName: string) => {
    const nextRepo = createBranch(repo, branchName);
    setRepo(nextRepo);
  };

  const handleSwitchBranch = (branchName: string) => {
    const result = switchBranch(repo, branchName);
    setRepo(result.repo);
    setFiles(result.files);
  };

  const handleToggleUltraMode = useCallback(
    (enabled: boolean): UltraModeToggleEvent => {
      const measureBytes = (bundle: ConfigBundle, ecoFiles: { content: string }[]) => {
        const enc = new TextEncoder();
        const coreBytes =
          enc.encode(bundle['umbriel/config.toml']).length +
          enc.encode(bundle['noctalia/config.toml']).length +
          enc.encode(bundle['luciole/config.toml']).length +
          enc.encode(bundle['noctalia-greeter/greeter.toml']).length +
          enc.encode(bundle['waybar/config.jsonc']).length +
          enc.encode(bundle['waybar/style.css']).length;
        const appBytes = ecoFiles.reduce((acc, f) => acc + enc.encode(f.content).length, 0);
        return coreBytes + appBytes;
      };

      if (enabled) {
        if (!ecosystem.lowRamMode) {
          setPreUltraSnapshot({ files: { ...files }, ecosystem: { ...ecosystem } });
        }
        const beforeBytes = measureBytes(files, ecosystemFiles);
        const result = applyLowRamProfile(umbrielModel, waybarModel, ecosystem);
        const optimizedBundle: ConfigBundle = {
          'umbriel/config.toml': optimizeConfigText(serializeUmbrielConfig(result.umbriel), 'toml'),
          'noctalia/config.toml': optimizeConfigText(files['noctalia/config.toml'], 'toml'),
          'luciole/config.toml': optimizeConfigText(files['luciole/config.toml'], 'toml'),
          'noctalia-greeter/greeter.toml': optimizeConfigText(
            files['noctalia-greeter/greeter.toml'],
            'toml'
          ),
          'waybar/config.jsonc': optimizeConfigText(serializeWaybarJson(result.waybar), 'json'),
          'waybar/style.css': optimizeConfigText(serializeWaybarCss(result.waybar), 'css'),
        };
        const nextEcoFiles = generateUnifiedEcosystemFiles(
          result.umbriel,
          result.waybar,
          result.ecosystem
        );
        const afterBytes = measureBytes(optimizedBundle, nextEcoFiles);

        setFiles(optimizedBundle);
        setEcosystem(result.ecosystem);
        return { enabled: true, result, bytesBefore: beforeBytes, bytesAfter: afterBytes };
      }

      if (preUltraSnapshot) {
        setFiles(preUltraSnapshot.files);
        setEcosystem({ ...preUltraSnapshot.ecosystem, lowRamMode: false });
        setPreUltraSnapshot(null);
        return { enabled: false, restored: true };
      }

      const balancedEco: EcosystemSettings = {
        ...ecosystem,
        lowRamMode: false,
        terminalApp: 'alacritty',
        launcherApp: 'wofi',
        terminalOpacity: 0.94,
        terminalScrollback: 10000,
        terminalCursorBlink: 'On',
        gtkAnimations: true,
        nvimTransparent: true,
      };
      const balancedUmbriel: UmbrielConfigModel = {
        ...umbrielModel,
        general: {
          ...umbrielModel.general,
          term: 'alacritty',
          menu: 'wofi --show drun',
        },
        appearance: {
          ...umbrielModel.appearance,
          borderWidth: 2,
          outerBorderWidth: 0,
          shadow: { ...umbrielModel.appearance.shadow, enabled: true },
          blur: { ...umbrielModel.appearance.blur, enabled: true },
        },
        animation: { ...umbrielModel.animation, enabled: true },
      };
      const balancedWaybar: WaybarConfigModel = {
        ...waybarModel,
        reloadStyleOnChange: true,
        cpuInterval: 2,
        memoryInterval: 5,
        windowMaxLength: 42,
      };
      setFiles((prev) => ({
        ...prev,
        'umbriel/config.toml': serializeUmbrielConfig(balancedUmbriel),
        'waybar/config.jsonc': serializeWaybarJson(balancedWaybar),
        'waybar/style.css': serializeWaybarCss(balancedWaybar),
      }));
      setEcosystem(balancedEco);
      return { enabled: false, restored: false };
    },
    [files, ecosystem, ecosystemFiles, umbrielModel, waybarModel, preUltraSnapshot]
  );

  const handleSelectWorkspaceTab = useCallback((tab: WorkspaceTab) => {
    setActiveTab(tab);
    setMobileShowPreview(false);
    setMobileMoreOpen(false);
  }, []);

  const handleOpenExport = useCallback(() => {
    setExportOpen(true);
  }, []);

  const handleSelectSection = useCallback((sec: BuilderSection) => {
    setActiveSection(sec);
    setMobileShowPreview(false);
    if (sec === 'noctalia') {
      setActiveCodeFile('noctalia/config.toml');
    } else if (sec === 'luciole') {
      setActiveCodeFile('luciole/config.toml');
    } else if (sec === 'greeter') {
      setActiveCodeFile('noctalia-greeter/greeter.toml');
    } else if (sec === 'panel') {
      setActiveCodeFile('waybar/config.jsonc');
    } else {
      setActiveCodeFile('umbriel/config.toml');
    }
  }, []);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#0B0F17] text-slate-100 overflow-x-hidden lg:overflow-hidden">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectWorkspaceTab}
        onOpenExport={handleOpenExport}
        lang={lang}
        onChangeLang={setLang}
      />

      {/* Tablet (< lg & >= md) Workspace/Preview Switcher */}
      <div className="hidden md:flex lg:hidden items-center justify-between px-4 py-2 border-b border-slate-800/80 bg-[#0E131E] shrink-0">
        <span className="text-xs text-slate-400">
          {mobileShowPreview
            ? tr(lang, 'Предпросмотр рабочего стола', 'Live Desktop Preview')
            : tr(lang, 'Рабочая область', 'Workspace')}
        </span>
        <button
          type="button"
          onClick={() => setMobileShowPreview((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-[#090D14] text-sky-300"
        >
          <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {mobileShowPreview
              ? tr(lang, 'Вернуться к настройкам', 'Back to Editor')
              : tr(lang, 'Открыть предпросмотр', 'Open Live Preview')}
          </span>
        </button>
      </div>

      {/* Main 3-Pane Studio Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 pb-16 md:pb-0">
        <SidebarNav
          activeTab={activeTab}
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          onSelectTab={handleSelectWorkspaceTab}
          currentBranch={repo.currentBranch}
          isDirty={workingDiff.isDirty}
          totalAdded={workingDiff.totalAdded}
          totalRemoved={workingDiff.totalRemoved}
          diagnosticErrors={totalErrorCount}
          analyzedPackageCount={packageAnalysis.totalPackages}
          detectedSections={configurableAppSections}
          hideOnMobile={activeTab !== 'builder' || mobileShowPreview}
          lang={lang}
        />

        {/* Center Workspace Pane */}
        <div
          className={`${
            mobileShowPreview ? 'hidden lg:flex' : 'flex'
          } flex-1 min-w-0 min-h-0 border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#0E131E] flex-col`}
        >
          {activeTab === 'builder' && (
            <>
              <div className="hidden md:flex px-4 py-2 border-b border-slate-800/80 bg-[#0B0F17] items-center justify-between gap-2 shrink-0">
                <span className="text-xs text-slate-400">
                  {tr(
                    lang,
                    'Режим редактирования: визуальная форма + код',
                    'Edit mode: visual form + code'
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setBuilderSplitCode((v) => !v)}
                  className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-700 text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                >
                  {builderSplitCode
                    ? tr(lang, 'Скрыть нижний код', 'Hide bottom code')
                    : tr(lang, 'Показать код и автодополнение', 'Show code & autocomplete')}
                </button>
              </div>
              <div className="flex-1 min-h-0 flex flex-col">
                <div
                  className={
                    builderSplitCode
                      ? 'flex-1 md:flex-none md:h-[54%] min-h-[260px] md:border-b md:border-slate-800/80'
                      : 'flex-1 min-h-0'
                  }
                >
                  <VisualConfigurator
                    section={activeSection}
                    umbriel={umbrielModel}
                    waybar={waybarModel}
                    noctalia={noctaliaModel}
                    luciole={lucioleModel}
                    greeter={greeterModel}
                    ecosystem={ecosystem}
                    palette={systemPalette}
                    packageAnalysis={packageAnalysis}
                    onUpdateUmbriel={handleUpdateUmbrielModel}
                    onUpdateWaybar={handleUpdateWaybarModel}
                    onUpdateNoctalia={handleUpdateNoctaliaModel}
                    onUpdateLuciole={handleUpdateLucioleModel}
                    onUpdateGreeter={handleUpdateGreeterModel}
                    onUpdateEcosystem={setEcosystem}
                    onApplySyncedTheme={handleApplySyncedTheme}
                    lang={lang}
                  />
                </div>
                {builderSplitCode && (
                  <div className="hidden md:block h-[46%] min-h-[240px]">
                    <CodeEditorPane
                      activeFile={activeCodeFile}
                      onSelectFile={setActiveCodeFile}
                      files={files}
                      onChangeFile={handleChangeRawFile}
                      umbrielDiagnostics={umbrielDiagnostics}
                      noctaliaDiagnostics={noctaliaDiagnostics}
                      waybarDiagnostics={waybarDiagnostics}
                      lang={lang}
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'code' && (
            <CodeEditorPane
              activeFile={activeCodeFile}
              onSelectFile={setActiveCodeFile}
              files={files}
              onChangeFile={handleChangeRawFile}
              umbrielDiagnostics={umbrielDiagnostics}
              noctaliaDiagnostics={noctaliaDiagnostics}
              waybarDiagnostics={waybarDiagnostics}
              lang={lang}
            />
          )}

          {activeTab === 'git' && (
            <GitPanel
              repo={repo}
              workingFiles={files}
              workingDiff={workingDiff}
              waybar={waybarModel}
              onCommit={handleCommit}
              onRollback={handleRollback}
              onCreateBranch={handleCreateBranch}
              onSwitchBranch={handleSwitchBranch}
              lang={lang}
            />
          )}

          {activeTab === 'ecosystem' && (
            <EcosystemPanel
              packageListRaw={packageListRaw}
              onChangePackageListRaw={setPackageListRaw}
              analysis={packageAnalysis}
              ecosystem={ecosystem}
              onUpdateEcosystem={setEcosystem}
              palette={systemPalette}
              generatedFiles={ecosystemFiles}
              onSyncUmbrielWithPackages={handleSyncUmbrielWithPackages}
              ramReport={ramReport}
              ultraMode={Boolean(ecosystem.lowRamMode)}
              onToggleUltraMode={handleToggleUltraMode}
              onOpenExport={handleOpenExport}
              activeThemeId={activeThemeId}
              inspectMacosPackages={inspectMacosPackages}
              onToggleInspectMacosPackages={() => setInspectMacosPackages((v) => !v)}
              lang={lang}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesView
              onApplyTemplate={handleApplyTemplate}
              onImportUmbrielConfig={(raw) => {
                setFiles((prev) => ({ ...prev, 'umbriel/config.toml': raw }));
                handleSelectWorkspaceTab('builder');
              }}
              currentUmbrielConfig={files['umbriel/config.toml']}
              lang={lang}
            />
          )}
        </div>

        {/* Right Real-Time Live Preview Pane */}
        <div
          className={`${
            mobileShowPreview ? 'flex' : 'hidden lg:flex'
          } w-full lg:w-[480px] xl:w-[540px] shrink-0 min-h-[420px] lg:min-h-0 flex-col`}
        >
          <LivePreview
            umbriel={umbrielModel}
            waybar={waybarModel}
            noctalia={noctaliaModel}
            luciole={lucioleModel}
            greeter={greeterModel}
            ecosystem={ecosystem}
            palette={systemPalette}
            detected={packageAnalysis.detected}
            activeThemeId={activeThemeId}
            lang={lang}
          />
        </div>
      </main>

      {/* Smartphone Fixed Bottom Thumb Navigation (< md) */}
      <nav
        aria-label={tr(lang, 'Мобильная навигация', 'Mobile navigation')}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 pb-safe bg-[#0B0F17]/95 backdrop-blur-md border-t border-slate-800/90 grid grid-cols-5 items-center"
      >
        <button
          type="button"
          onClick={() => handleSelectWorkspaceTab('builder')}
          className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
            !mobileShowPreview && activeTab === 'builder'
              ? 'text-sky-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">
            {tr(lang, 'Сборка', 'Builder')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectWorkspaceTab('code')}
          className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
            !mobileShowPreview && activeTab === 'code'
              ? 'text-sky-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code2 className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">
            {tr(lang, 'Код', 'Code')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMobileShowPreview(true);
            setMobileMoreOpen(false);
          }}
          className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
            mobileShowPreview ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Monitor className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">
            {tr(lang, 'Превью', 'Preview')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectWorkspaceTab('ecosystem')}
          className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
            !mobileShowPreview && activeTab === 'ecosystem'
              ? 'text-sky-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <PackageCheck className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">
            {tr(lang, 'Пакеты', 'Packages')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          aria-expanded={mobileMoreOpen}
          className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
            mobileMoreOpen || (!mobileShowPreview && (activeTab === 'git' || activeTab === 'templates'))
              ? 'text-sky-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <MoreHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">
            {tr(lang, 'Ещё', 'More')}
          </span>
        </button>
      </nav>

      {/* Smartphone "More" Action Sheet (Git & Templates + Status) */}
      {mobileMoreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr(lang, 'Дополнительные разделы', 'Additional views')}
          className="fixed inset-0 z-50 md:hidden flex flex-col justify-end bg-black/65 backdrop-blur-sm"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0E131E] border-t border-slate-800 rounded-t-3xl p-4 pb-6 space-y-3 pb-safe"
          >
            <div className="w-10 h-1.5 bg-slate-700 rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-100">
                {tr(lang, 'Версии, шаблоны и состояние', 'Versions, Templates & Status')}
              </h3>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label={tr(lang, 'Закрыть меню', 'Close menu')}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleSelectWorkspaceTab('git')}
                className={`flex items-center justify-between px-4 min-h-[48px] rounded-xl border text-sm font-medium transition-colors ${
                  activeTab === 'git' && !mobileShowPreview
                    ? 'bg-sky-500/15 border-sky-400/60 text-sky-300'
                    : 'bg-[#090D14] border-slate-800 text-slate-200'
                }`}
              >
                <span className="flex items-center gap-3">
                  <GitBranch className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <span>{tr(lang, 'Git-история и ветки', 'Git History & Branches')}</span>
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {workingDiff.isDirty
                    ? `+${workingDiff.totalAdded}/-${workingDiff.totalRemoved}`
                    : repo.currentBranch}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectWorkspaceTab('templates')}
                className={`flex items-center justify-between px-4 min-h-[48px] rounded-xl border text-sm font-medium transition-colors ${
                  activeTab === 'templates' && !mobileShowPreview
                    ? 'bg-sky-500/15 border-sky-400/60 text-sky-300'
                    : 'bg-[#090D14] border-slate-800 text-slate-200'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Layers className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <span>{tr(lang, 'Готовые шаблоны и импорт', 'Templates & Import')}</span>
                </span>
                <span className="text-xs text-slate-400">MacOS · Nordic · Sage</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>
                {tr(lang, 'Ветка:', 'Branch:')}{' '}
                <strong className="font-mono text-slate-200">{repo.currentBranch}</strong>
              </span>
              <span
                className={`font-mono tabular-nums ${
                  totalErrorCount > 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {totalErrorCount === 0
                  ? tr(lang, '0 ошибок синтаксиса', '0 syntax errors')
                  : tr(lang, `${totalErrorCount} ошибок`, `${totalErrorCount} errors`)}
              </span>
            </div>
          </div>
        </div>
      )}

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        files={files}
        repo={repo}
        ecosystemFiles={ecosystemFiles}
        palette={systemPalette}
        ecosystem={ecosystem}
        ultraMode={Boolean(ecosystem.lowRamMode)}
        onToggleUltraMode={handleToggleUltraMode}
        lang={lang}
      />
    </div>
  );
}

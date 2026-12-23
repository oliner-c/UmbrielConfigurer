export type NoctaliaThemeMode = 'dark' | 'light' | 'auto';
export type NoctaliaThemeSource = 'wallpaper' | 'builtin';
export type NoctaliaDockPosition = 'bottom' | 'top' | 'left' | 'right';
export type NoctaliaControlCenterSidebar = 'full' | 'compact' | 'none';
export type NoctaliaNotificationLayer = 'overlay' | 'top';
export type LucioleViewMode = 'grid' | 'list' | 'miller';
export type LucioleThemeMode = 'auto' | 'dark' | 'light';
export type LucioleSortBy = 'name' | 'size' | 'modified';
export type GreeterPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-left'
  | 'top-right'
  | 'hidden';

export type NoctaliaDockLayer = 'overlay' | 'top';

export interface NoctaliaCapsuleGroup {
  id: string;
  members: string[];
  fill: string;
  padding: number;
}

export interface NoctaliaNotificationFilter {
  id: string;
  enabled: boolean;
  matchContent: string;
  showToast: boolean;
  playSound: boolean;
}

export interface NoctaliaConfigModel {
  shell: {
    fontFamily: string;
    avatarPath: string;
    polkitAgent: boolean;
    launchAppsAsSystemdServices: boolean;
    timeFormat: string;
    dateFormat: string;
  };
  theme: {
    mode: NoctaliaThemeMode;
    source: NoctaliaThemeSource;
    wallpaperScheme: string;
    builtin: string;
  };
  bar: {
    start: string[];
    center: string[];
    end: string[];
    thickness: number;
    marginEdge: number;
    marginEnds: number;
    concaveEdgeCorners: boolean;
    radiusBottomLeft: number;
    radiusBottomRight: number;
    capsuleGroups: NoctaliaCapsuleGroup[];
  };
  dock: {
    enabled: boolean;
    position: NoctaliaDockPosition;
    layer: NoctaliaDockLayer;
    reserveSpace: boolean;
    autoHide: boolean;
    smartAutoHide: boolean;
    autoHideRevealDelayMs: number;
    marginEdge: number;
    concaveEdgeCorners: boolean;
    borderWidth: number;
    iconSize: number;
    iconShadow: boolean;
    backgroundOpacity: number;
    compositorBlur: boolean;
    radius: number;
    showRunning: boolean;
  };
  controlCenter: {
    sidebar: NoctaliaControlCenterSidebar;
    width: number;
    showShortcutLabels: boolean;
    showSessionButton: boolean;
    showAvatarBorder: boolean;
    hiddenTabs: string[];
  };
  notification: {
    layer: NoctaliaNotificationLayer;
    filterOrder: string[];
    filters: NoctaliaNotificationFilter[];
  };
  lockscreenWidgets: {
    enabled: boolean;
    widgets: string[];
  };
}

export interface LucioleConfigModel {
  browser: {
    viewMode: LucioleViewMode;
    showHidden: boolean;
    sortBy: LucioleSortBy;
    directoriesFirst: boolean;
    hiddenLast: boolean;
    useSsd: boolean;
    showFolderInTitle: boolean;
    reduceAnimations: boolean;
  };
  appearance: {
    theme: LucioleThemeMode;
    backgroundOpacity: number;
  };
}

export interface NoctaliaGreeterConfigModel {
  session: {
    default: string;
  };
  user: {
    default: string;
  };
  appearance: {
    scheme: string;
    passwordStyle: 'default' | 'random';
    hideLogo: boolean;
    powerButtonsPosition: GreeterPosition;
    schemeSelectorPosition: GreeterPosition;
    themeMode: 'dark' | 'light';
    cornerRadiusScale: number;
    fontFamily: string;
    palette: {
      primary: string;
      onPrimary: string;
      secondary: string;
      onSecondary: string;
      tertiary: string;
      onTertiary: string;
      error: string;
      onError: string;
      surface: string;
      onSurface: string;
    };
  };
  clock: {
    enabled: boolean;
    timeFormat: string;
    dateFormat: string;
    timeFontSize: number;
    dateFontSize: number;
  };
}

export interface NoctaliaDiagnostic {
  line: number;
  severity: 'error' | 'warning';
  message: string;
}

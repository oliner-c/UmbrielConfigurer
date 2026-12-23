export type UmbrielLayoutMode = 'scrolling' | 'dwindle' | 'master' | 'stacking';
export type UmbrielCornerShape = 'smooth' | 'circular';
export type UmbrielAnimationStyle = 'popin' | 'zoom' | 'slide' | 'fade' | 'none';
export type UmbrielTransform =
  | 'normal'
  | '90'
  | '180'
  | '270'
  | 'flipped'
  | 'flipped-90'
  | 'flipped-180'
  | 'flipped-270';
export type UmbrielVrrMode = 'off' | 'on' | 'fullscreen';
export type UmbrielHdrMode = 'off' | 'auto' | 'on';
export type UmbrielWorkspaceAxis = 'vertical' | 'horizontal';
export type UmbrielCenterFocused = 'never' | 'always' | 'on_overflow';

export interface UmbrielShadowConfig {
  enabled: boolean;
  softness: number;
  offsetX: number;
  offsetY: number;
}

export interface UmbrielBlurConfig {
  enabled: boolean;
  optimized: boolean;
  passes: number;
  radius: number;
  noise: number;
  brightness: number;
  contrast: number;
  saturation: number;
}

export interface UmbrielAnimationItem {
  enabled: boolean;
  style: UmbrielAnimationStyle;
  scale?: number;
  durationMs: number;
  curve: string;
}

export interface UmbrielOutputConfig {
  id: string;
  name: string;
  resolution: string;
  refreshRate: string;
  position: string;
  scale: number;
  transform: UmbrielTransform;
  vrr: UmbrielVrrMode;
  hdr: UmbrielHdrMode;
  directScanout: boolean;
  tearing: boolean;
  bitDepth: number;
  workspaceAxis?: UmbrielWorkspaceAxis;
  layoutMode?: UmbrielLayoutMode | '';
  wallpaper?: string;
}

export interface UmbrielInputDeviceConfig {
  id: string;
  name: string;
  tap: boolean;
  naturalScroll: boolean;
  dwt: boolean;
  leftHanded: boolean;
  scrollMethod: 'two_finger' | 'edge' | 'on_button_down' | 'none';
  clickMethod: 'clickfinger' | 'button_areas';
  accelProfile: 'adaptive' | 'flat';
  sensitivity: number;
}

export interface UmbrielKeybind {
  id: string;
  chord: string;
  action: string;
  repeat?: boolean;
  comment?: string;
}

export interface UmbrielWindowRule {
  id: string;
  matchAppId?: string;
  matchTitle?: string;
  matchXdgTag?: string;
  matchOutput?: string;
  matchLayout?: string;
  defaultWorkspace?: number;
  defaultOutput?: string;
  defaultFloating?: boolean;
  defaultSize?: [number, number];
  defaultScratchpad?: boolean;
  opacity?: number;
  borderWidth?: number;
  cornerRadius?: number;
  shadow?: boolean;
  blur?: boolean;
  blurOptimized?: boolean;
  vrr?: boolean;
  tearing?: boolean;
}

export interface UmbrielConfigModel {
  includes: {
    files: string[];
    optionalFiles: string[];
  };
  general: {
    autostart: string[];
    xwayland: boolean;
    xwaylandNativeResolution: boolean;
    focusOnActivate: boolean;
    attachModalDialogs: boolean;
    /** UI metadata helpers synced with keybinds / Waybar / ecosystem */
    font: string;
    fontSize: number;
    mod: 'Mod' | 'Super' | 'Alt';
    term: string;
    menu: string;
  };
  layout: {
    mode: UmbrielLayoutMode;
    gap: number;
    extentPresets: number[];
    clientMaximize: 'column' | 'edges';
    scrolling?: {
      defaultExtentFraction: number;
      centerFocused: UmbrielCenterFocused;
      centerUnderfullStrip: boolean;
    };
  };
  appearance: {
    preferNoCsd: boolean;
    borderWidth: number;
    outerBorderWidth: number;
    cornerRadius: number;
    cornerShape: UmbrielCornerShape;
    shadow: UmbrielShadowConfig;
    blur: UmbrielBlurConfig;
  };
  colors: {
    border: {
      focused: string;
      unfocused: string;
      outer: string;
    };
    overview: {
      background: string;
      accent: string;
    };
    wallpaper: string;
  };
  animation: {
    enabled: boolean;
    windowsIn: UmbrielAnimationItem;
    windowsOut: UmbrielAnimationItem;
    windowsMove: UmbrielAnimationItem;
    windowsResize: UmbrielAnimationItem;
    workspaces: UmbrielAnimationItem;
    overview: UmbrielAnimationItem;
  };
  outputs: UmbrielOutputConfig[];
  input: {
    middleClickPaste: boolean;
    keyboard: {
      layout: string;
      variant: string;
      options: string;
      model: string;
      trackLayout: 'global' | 'window';
      numlockToggle: boolean;
      repeatDelay: number;
      repeatRate: number;
    };
    devices: UmbrielInputDeviceConfig[];
  };
  keybinds: UmbrielKeybind[];
  windowRules: UmbrielWindowRule[];
  extraLines: string[];
}

export interface UmbrielDiagnostic {
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

export interface UmbrielColorThemePreset {
  id: string;
  name: string;
  description: string;
  wallpaper: string;
  colors: UmbrielConfigModel['colors'];
  appearancePatch?: {
    cornerRadius?: number;
    borderWidth?: number;
    outerBorderWidth?: number;
    cornerShape?: UmbrielCornerShape;
    blurEnabled?: boolean;
    shadowEnabled?: boolean;
  };
  barColors: {
    background: string;
    statusline: string;
    focusedBg: string;
    focusedText: string;
    urgentBg: string;
    border: string;
  };
}

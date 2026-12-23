export const NOCTALIA_BAR_WIDGETS: Array<{
  id: string;
  label: string;
  descRu: string;
  descEn: string;
}> = [
  { id: 'launcher', label: 'launcher', descRu: 'Кнопка лаунчера Noctalia', descEn: 'Noctalia app launcher button' },
  { id: 'workspaces', label: 'workspaces', descRu: 'Рабочие столы Umbriel', descEn: 'Umbriel workspaces switcher' },
  { id: 'active_window', label: 'active_window', descRu: 'Заголовок активного окна', descEn: 'Active window title' },
  { id: 'clock', label: 'clock', descRu: 'Часы и календарь', descEn: 'Clock and calendar popup' },
  { id: 'media', label: 'media', descRu: 'Плеер MPRIS', descEn: 'MPRIS media controls' },
  { id: 'tray', label: 'tray', descRu: 'Системный трей', descEn: 'System tray icons' },
  { id: 'notifications', label: 'notifications', descRu: 'Центр уведомлений', descEn: 'Notifications center' },
  { id: 'network', label: 'network', descRu: 'Сеть / Wi-Fi', descEn: 'Network & Wi-Fi status' },
  { id: 'bluetooth', label: 'bluetooth', descRu: 'Bluetooth', descEn: 'Bluetooth toggle' },
  { id: 'volume', label: 'volume', descRu: 'Громкость PipeWire', descEn: 'PipeWire volume control' },
  { id: 'battery', label: 'battery', descRu: 'Заряд батареи', descEn: 'Battery indicator' },
  { id: 'temp', label: 'temp', descRu: 'Температура CPU/GPU', descEn: 'CPU/GPU temperature' },
  { id: 'cpu', label: 'cpu', descRu: 'Загрузка CPU', descEn: 'CPU usage monitor' },
  { id: 'memory', label: 'memory', descRu: 'Использование RAM', descEn: 'RAM usage monitor' },
  { id: 'net_rx', label: 'net_rx', descRu: 'Скорость загрузки (sysmon)', descEn: 'Download speed (sysmon)' },
  { id: 'session', label: 'session', descRu: 'Меню сессии и питания', descEn: 'Session & power menu' },
  { id: 'spacer_1', label: 'spacer_1', descRu: 'Гибкий отступ', descEn: 'Flexible spacer' },
];

export const NOCTALIA_IPC_KEYBINDS: Array<{
  chord: string;
  action: string;
  ru: string;
  en: string;
}> = [
  { chord: 'Mod', action: 'spawn noctalia msg panel-toggle launcher', ru: 'Лаунчер Noctalia', en: 'Noctalia launcher' },
  { chord: 'Mod+Shift+C', action: 'spawn noctalia msg panel-toggle control-center', ru: 'Центр управления', en: 'Control Center' },
  { chord: 'Mod+I', action: 'spawn noctalia msg settings-toggle', ru: 'Настройки Noctalia', en: 'Noctalia settings' },
  { chord: 'Mod+V', action: 'spawn noctalia msg panel-toggle clipboard', ru: 'Буфер обмена', en: 'Clipboard history' },
  { chord: 'Mod+Shift+V', action: 'spawn noctalia msg clipboard-clear', ru: 'Очистить буфер', en: 'Clear clipboard history' },
  { chord: 'Mod+Shift+L', action: 'spawn noctalia msg session lock', ru: 'Блокировка экрана', en: 'Lock session' },
  { chord: 'Mod+Shift+N', action: 'spawn noctalia msg nightlight-toggle', ru: 'Ночной свет', en: 'Night light toggle' },
  { chord: 'XF86AudioRaiseVolume', action: 'spawn noctalia msg volume-up', ru: 'Громче', en: 'Volume up' },
  { chord: 'XF86AudioLowerVolume', action: 'spawn noctalia msg volume-down', ru: 'Тише', en: 'Volume down' },
  { chord: 'XF86AudioMute', action: 'spawn noctalia msg volume-mute', ru: 'Без звука', en: 'Mute toggle' },
  { chord: 'XF86AudioMicMute', action: 'spawn noctalia msg mic-mute', ru: 'Микрофон', en: 'Mic mute' },
  { chord: 'XF86MonBrightnessUp', action: 'spawn noctalia msg brightness-up', ru: 'Яркость +', en: 'Brightness up' },
  { chord: 'XF86MonBrightnessDown', action: 'spawn noctalia msg brightness-down', ru: 'Яркость -', en: 'Brightness down' },
  { chord: 'XF86PowerOff', action: 'spawn noctalia msg panel-toggle session', ru: 'Меню питания (кнопка питания)', en: 'Power menu (power button)' },
];

export interface NoctaliaPalettePreset {
  mode: 'dark' | 'light';
  builtin: string;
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
}

export const NOCTALIA_PALETTE_PRESETS: Record<string, NoctaliaPalettePreset> = {
  'umbriel-cobalt': {
    mode: 'dark',
    builtin: 'Noctalia',
    primary: '#38BDF8',
    onPrimary: '#0B0F17',
    secondary: '#818CF8',
    onSecondary: '#0B0F17',
    tertiary: '#34D399',
    onTertiary: '#0B0F17',
    error: '#FB7185',
    onError: '#0B0F17',
    surface: '#0B0F17',
    onSurface: '#E2E8F0',
  },
  'catppuccin-mocha': {
    mode: 'dark',
    builtin: 'Catppuccin',
    primary: '#CBA6F7',
    onPrimary: '#11111B',
    secondary: '#89B4FA',
    onSecondary: '#11111B',
    tertiary: '#A6E3A1',
    onTertiary: '#11111B',
    error: '#F38BA8',
    onError: '#11111B',
    surface: '#1E1E2E',
    onSurface: '#CDD6F4',
  },
  'nord-frost': {
    mode: 'dark',
    builtin: 'Nord',
    primary: '#88C0D0',
    onPrimary: '#2E3440',
    secondary: '#81A1C1',
    onSecondary: '#2E3440',
    tertiary: '#A3BE8C',
    onTertiary: '#2E3440',
    error: '#BF616A',
    onError: '#ECEFF4',
    surface: '#2E3440',
    onSurface: '#ECEFF4',
  },
  'gruvbox-dark': {
    mode: 'dark',
    builtin: 'Gruvbox',
    primary: '#FABD2F',
    onPrimary: '#1D2021',
    secondary: '#83A598',
    onSecondary: '#1D2021',
    tertiary: '#B8BB26',
    onTertiary: '#1D2021',
    error: '#FB4934',
    onError: '#1D2021',
    surface: '#282828',
    onSurface: '#EBDBB2',
  },
  'sage-dark': {
    mode: 'dark',
    builtin: 'Sage Dark',
    primary: '#D0C4A8',
    onPrimary: '#1F2622',
    secondary: '#8FA896',
    onSecondary: '#1F2622',
    tertiary: '#A7C4B5',
    onTertiary: '#1F2622',
    error: '#C87D6B',
    onError: '#1F2622',
    surface: '#242B26',
    onSurface: '#E6E2D5',
  },
  'sage-light': {
    mode: 'light',
    builtin: 'Sage Light',
    primary: '#5B7F63',
    onPrimary: '#F4F7F3',
    secondary: '#76917C',
    onSecondary: '#F4F7F3',
    tertiary: '#4D7C5F',
    onTertiary: '#F4F7F3',
    error: '#B85C50',
    onError: '#F4F7F3',
    surface: '#E6ECE5',
    onSurface: '#233025',
  },
  macos: {
    mode: 'dark',
    builtin: 'MacOS Dark',
    primary: '#0A84FF',
    onPrimary: '#FFFFFF',
    secondary: '#64D2FF',
    onSecondary: '#1C1C1E',
    tertiary: '#30D158',
    onTertiary: '#1C1C1E',
    error: '#FF453A',
    onError: '#FFFFFF',
    surface: '#1C1C1E',
    onSurface: '#F5F5F7',
  },
  'macos-light': {
    mode: 'light',
    builtin: 'MacOS Light',
    primary: '#007AFF',
    onPrimary: '#FFFFFF',
    secondary: '#5AC8FA',
    onSecondary: '#1D1D1F',
    tertiary: '#34C759',
    onTertiary: '#FFFFFF',
    error: '#FF3B30',
    onError: '#FFFFFF',
    surface: '#F5F5F7',
    onSurface: '#1D1D1F',
  },
  'macos-forest': {
    mode: 'dark',
    builtin: 'MacOS Forest',
    primary: '#94AE9B',
    onPrimary: '#0F1712',
    secondary: '#C4CEBF',
    onSecondary: '#141C16',
    tertiary: '#6E8C76',
    onTertiary: '#0F1611',
    error: '#CF8378',
    onError: '#19100E',
    surface: '#141C16',
    onSurface: '#DCE3DC',
  },
};

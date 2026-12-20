import { AutocompleteContextResult, AutocompleteItem } from '../umbriel/autocomplete';
import { NOCTALIA_BAR_WIDGETS } from './presets';

const SECTIONS: AutocompleteItem[] = [
  { label: '[shell]', insertText: '[shell]', category: 'section', detail: 'Noctalia', documentation: 'Шрифт, аватар, polkit_agent, формат часов и systemd' },
  { label: '[theme]', insertText: '[theme]', category: 'section', detail: 'Noctalia', documentation: 'Режим dark/light/auto и источник цветов wallpaper/builtin' },
  { label: '[bar.default]', insertText: '[bar.default]', category: 'section', detail: 'Noctalia', documentation: 'Макет верхней панели (start/center/end, thickness, radius)' },
  { label: '[[bar.default.capsule_group]]', insertText: '[[bar.default.capsule_group]]', category: 'section', detail: 'Noctalia', documentation: 'Группа виджетов внутри капсулы' },
  { label: '[dock]', insertText: '[dock]', category: 'section', detail: 'Noctalia', documentation: 'Нижний/боковой док (position, icon_size, compositor_blur)' },
  { label: '[control_center]', insertText: '[control_center]', category: 'section', detail: 'Noctalia', documentation: 'Центр управления (sidebar, width, hidden_tabs)' },
  { label: '[notification]', insertText: '[notification]', category: 'section', detail: 'Noctalia', documentation: 'Уведомления (layer, filter_order)' },
  { label: '[lockscreen_widgets]', insertText: '[lockscreen_widgets]', category: 'section', detail: 'Noctalia', documentation: 'Виджеты на экране блокировки' },
];

const SECTION_KEYS: Record<string, AutocompleteItem[]> = {
  shell: [
    { label: 'font_family', insertText: 'font_family = "JetBrainsMono Nerd Font"', category: 'key', detail: 'string', documentation: 'Основной шрифт Noctalia' },
    { label: 'avatar_path', insertText: 'avatar_path = "~/.face.icon"', category: 'key', detail: 'string', documentation: 'Путь к аватару пользователя' },
    { label: 'polkit_agent', insertText: 'polkit_agent = true', category: 'key', detail: 'bool', documentation: 'Встроенный Polkit-агент' },
    { label: 'launch_apps_as_systemd_services', insertText: 'launch_apps_as_systemd_services = true', category: 'key', detail: 'bool', documentation: 'Запускать приложения как systemd scopes' },
  ],
  theme: [
    { label: 'mode', insertText: 'mode = "dark"', category: 'key', detail: 'dark|light|auto', documentation: 'Цветовой режим оболочки' },
    { label: 'source', insertText: 'source = "wallpaper"', category: 'key', detail: 'wallpaper|builtin', documentation: 'Источник цветовой схемы' },
    { label: 'wallpaper_scheme', insertText: 'wallpaper_scheme = "m3-tonal-spot"', category: 'key', detail: 'string', documentation: 'Схема генерации Material 3 из обоев' },
    { label: 'builtin', insertText: 'builtin = "Noctalia"', category: 'key', detail: 'string', documentation: 'Имя встроенной темы' },
  ],
  'bar.default': [
    { label: 'start', insertText: 'start = ["launcher", "clock"]', category: 'key', detail: 'array', documentation: 'Виджеты слева' },
    { label: 'center', insertText: 'center = ["workspaces", "active_window"]', category: 'key', detail: 'array', documentation: 'Виджеты по центру' },
    { label: 'end', insertText: 'end = ["tray", "notifications", "network", "volume", "session"]', category: 'key', detail: 'array', documentation: 'Виджеты справа' },
    { label: 'thickness', insertText: 'thickness = 35', category: 'key', detail: 'int', documentation: 'Высота панели в px' },
    { label: 'concave_edge_corners', insertText: 'concave_edge_corners = true', category: 'key', detail: 'bool', documentation: 'Вогнутые скругления по краям' },
  ],
  dock: [
    { label: 'enabled', insertText: 'enabled = true', category: 'key', detail: 'bool', documentation: 'Включить док' },
    { label: 'position', insertText: 'position = "bottom"', category: 'key', detail: 'bottom|top|left|right', documentation: 'Расположение дока' },
    { label: 'icon_size', insertText: 'icon_size = 48', category: 'key', detail: 'int', documentation: 'Размер иконок' },
    { label: 'compositor_blur', insertText: 'compositor_blur = true', category: 'key', detail: 'bool', documentation: 'Размытие фона через umbrielfx' },
    { label: 'background_opacity', insertText: 'background_opacity = 0.88', category: 'key', detail: 'float', documentation: 'Прозрачность фона дока' },
  ],
  control_center: [
    { label: 'sidebar', insertText: 'sidebar = "compact"', category: 'key', detail: 'full|compact|none', documentation: 'Режим боковой панели' },
    { label: 'width', insertText: 'width = 700', category: 'key', detail: '600..1200', documentation: 'Ширина центра управления' },
    { label: 'hidden_tabs', insertText: 'hidden_tabs = []', category: 'key', detail: 'array', documentation: 'Скрытые вкладки' },
  ],
  notification: [
    { label: 'layer', insertText: 'layer = "overlay"', category: 'key', detail: 'overlay|top', documentation: 'Слой уведомлений (поверх fullscreen или top)' },
    { label: 'filter_order', insertText: 'filter_order = []', category: 'key', detail: 'array', documentation: 'Порядок фильтров' },
  ],
};

export function getNoctaliaAutocompleteSuggestions(
  text: string,
  cursorOffset: number
): AutocompleteContextResult {
  const before = text.slice(0, cursorOffset);
  const lines = before.split(/\r?\n/);
  const currentLine = lines[lines.length - 1] ?? '';

  let currentSection = '';
  for (let i = lines.length - 2; i >= 0; i--) {
    const t = lines[i].trim();
    if (t.startsWith('[') && t.endsWith(']')) {
      currentSection = t.replace(/^\[+|\]+$/g, '').trim();
      break;
    }
  }

  const tokenMatch = currentLine.match(/([a-zA-Z0-9_.\[\]]*)$/);
  const token = tokenMatch ? tokenMatch[1] : '';
  const tokenStart = cursorOffset - token.length;
  const q = token.toLowerCase();

  let pool: AutocompleteItem[] = [];
  if (currentLine.trimStart().startsWith('[')) {
    pool = SECTIONS;
  } else if (currentLine.includes('=') && currentSection === 'bar.default') {
    pool = NOCTALIA_BAR_WIDGETS.map((w) => ({
      label: w.label,
      insertText: w.id,
      category: 'option',
      detail: 'widget',
      documentation: w.descRu,
    }));
  } else if (currentSection && SECTION_KEYS[currentSection]) {
    pool = SECTION_KEYS[currentSection];
  } else {
    pool = [...SECTIONS, ...SECTION_KEYS.shell];
  }

  const items = q
    ? pool.filter((item) => item.label.toLowerCase().includes(q) || item.insertText.toLowerCase().includes(q))
    : pool;

  return { token, tokenStart, items: items.slice(0, 12) };
}

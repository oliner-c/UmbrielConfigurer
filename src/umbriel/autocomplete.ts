export interface AutocompleteItem {
  label: string;
  insertText: string;
  category: 'section' | 'key' | 'action' | 'option' | 'directive' | 'command';
  detail: string;
  documentation: string;
}

export interface AutocompleteContextResult {
  token: string;
  tokenStart: number;
  items: AutocompleteItem[];
}

const SECTION_ITEMS: AutocompleteItem[] = [
  { label: '[general]', insertText: '[general]\n', category: 'section', detail: 'Общие параметры', documentation: 'autostart, xwayland, focus_on_activate, attach_modal_dialogs' },
  { label: '[layout]', insertText: '[layout]\n', category: 'section', detail: 'Макет окон', documentation: 'mode (scrolling|dwindle|master|stacking), gap, extent_presets' },
  { label: '[appearance]', insertText: '[appearance]\n', category: 'section', detail: 'Рамки и углы', documentation: 'border_width, outer_border_width, corner_radius, corner_shape, prefer_no_csd' },
  { label: '[appearance.shadow]', insertText: '[appearance.shadow]\n', category: 'section', detail: 'Тени umbrielfx', documentation: 'enabled, softness, offset_x, offset_y' },
  { label: '[appearance.blur]', insertText: '[appearance.blur]\n', category: 'section', detail: 'Размытие фона', documentation: 'enabled, optimized, passes, radius, noise, brightness, contrast, saturation' },
  { label: '[colors.border]', insertText: '[colors.border]\n', category: 'section', detail: 'Цвета рамок', documentation: 'focused, unfocused, outer (#RRGGBBAA)' },
  { label: '[colors.overview]', insertText: '[colors.overview]\n', category: 'section', detail: 'Цвета обзора', documentation: 'background, accent (#RRGGBBAA)' },
  { label: '[animation]', insertText: '[animation]\n', category: 'section', detail: 'Анимации', documentation: 'enabled = true/false' },
  { label: '[animation.windows_in]', insertText: '[animation.windows_in]\n', category: 'section', detail: 'Появление окон', documentation: 'style, scale, duration_ms, curve' },
  { label: '[animation.windows_out]', insertText: '[animation.windows_out]\n', category: 'section', detail: 'Закрытие окон', documentation: 'style, scale, duration_ms, curve' },
  { label: '[animation.workspaces]', insertText: '[animation.workspaces]\n', category: 'section', detail: 'Переключение столов', documentation: 'style, duration_ms, curve' },
  { label: '[output.DP-1]', insertText: '[output.DP-1]\n', category: 'section', detail: 'Монитор', documentation: 'mode, position, scale, transform, vrr, hdr, direct_scanout, tearing' },
  { label: '[input]', insertText: '[input]\n', category: 'section', detail: 'Ввод и раскладка', documentation: 'middle_click_paste, layout, variant, options, track_layout' },
  { label: '[input.keyboard]', insertText: '[input.keyboard]\n', category: 'section', detail: 'Клавиатура', documentation: 'numlock_toggle, repeat_delay, repeat_rate' },
  { label: '[[input.device]]', insertText: '[[input.device]]\nname = "touchpad"\ntap = true\n', category: 'section', detail: 'Устройство libinput', documentation: 'Тачпад или мышь: tap, natural_scroll, scroll_method, accel_profile, sensitivity' },
  { label: '[keybinds]', insertText: '[keybinds]\n', category: 'section', detail: 'Горячие клавиши', documentation: 'Аккорды и действия UmbrielWM (spawn, window-close, workspace-switch...)' },
  { label: '[[window_rule]]', insertText: '[[window_rule]]\nmatch = { app_id = "" }\n', category: 'section', detail: 'Правило окна', documentation: 'match.app_id/title + default_floating, default_workspace, opacity, blur, vrr, tearing' },
  { label: '[include]', insertText: '[include]\nfiles = []\n', category: 'section', detail: 'Подключение файлов', documentation: 'Обязательные включаемые TOML-файлы' },
  { label: '[include.optional]', insertText: '[include.optional]\nfiles = []\n', category: 'section', detail: 'Опциональные файлы', documentation: 'Подключаемые файлы, если они существуют' },
];

const KEY_ITEMS_BY_SECTION: Record<string, AutocompleteItem[]> = {
  general: [
    { label: 'autostart', insertText: 'autostart = ["noctalia", "waybar", "mako"]', category: 'key', detail: 'Автозапуск', documentation: 'Список команд при старте UmbrielWM' },
    { label: 'xwayland', insertText: 'xwayland = true', category: 'key', detail: 'XWayland', documentation: 'Включить или отключить поддержку X11-программ' },
    { label: 'xwayland_native_resolution', insertText: 'xwayland_native_resolution = true', category: 'key', detail: 'Нативное разрешение XWayland', documentation: 'Избегает размытия при дробном масштабировании' },
    { label: 'focus_on_activate', insertText: 'focus_on_activate = true', category: 'key', detail: 'Фокус при активации', documentation: 'Передавать фокус окну по запросу xdg-activation' },
    { label: 'attach_modal_dialogs', insertText: 'attach_modal_dialogs = false', category: 'key', detail: 'Модальные диалоги', documentation: 'Прикреплять модальные окна к родителю' },
  ],
  layout: [
    { label: 'mode', insertText: 'mode = "scrolling"', category: 'key', detail: 'Режим макета', documentation: 'scrolling | dwindle | master | stacking' },
    { label: 'gap', insertText: 'gap = 8', category: 'key', detail: 'Отступы (px)', documentation: 'Промежуток между окнами и краями' },
    { label: 'extent_presets', insertText: 'extent_presets = [0.333, 0.5, 0.667]', category: 'key', detail: 'Доли ширины колонок', documentation: 'Пресеты для scrolling layout' },
    { label: 'client_maximize', insertText: 'client_maximize = true', category: 'key', detail: 'Максимизация клиентом', documentation: 'Разрешить окнам запрашивать maximize' },
  ],
  appearance: [
    { label: 'prefer_no_csd', insertText: 'prefer_no_csd = true', category: 'key', detail: 'Предпочитать SSD', documentation: 'Запрашивать отключение клиентских заголовков' },
    { label: 'border_width', insertText: 'border_width = 2', category: 'key', detail: 'Толщина рамки', documentation: 'Внутренняя рамка активного/неактивного окна' },
    { label: 'outer_border_width', insertText: 'outer_border_width = 0', category: 'key', detail: 'Внешняя рамка', documentation: 'Второй контур рамки (double border)' },
    { label: 'corner_radius', insertText: 'corner_radius = 10', category: 'key', detail: 'Скругление углов', documentation: 'Радиус углов в пикселях (umbrielfx)' },
    { label: 'corner_shape', insertText: 'corner_shape = "smooth"', category: 'key', detail: 'Форма угла', documentation: 'smooth (сквиркл) | circular' },
  ],
  'appearance.shadow': [
    { label: 'enabled', insertText: 'enabled = true', category: 'key', detail: 'Тени', documentation: 'Включить/выключить тени окон' },
    { label: 'softness', insertText: 'softness = 18', category: 'key', detail: 'Мягкость тени', documentation: 'Радиус размытия тени' },
    { label: 'offset_x', insertText: 'offset_x = 0', category: 'key', detail: 'Смещение X', documentation: 'Горизонтальное смещение тени' },
    { label: 'offset_y', insertText: 'offset_y = 6', category: 'key', detail: 'Смещение Y', documentation: 'Вертикальное смещение тени' },
  ],
  'appearance.blur': [
    { label: 'enabled', insertText: 'enabled = true', category: 'key', detail: 'Blur', documentation: 'Включить размытие фона за прозрачными окнами' },
    { label: 'optimized', insertText: 'optimized = true', category: 'key', detail: 'Оптимизация blur', documentation: 'Кэшировать blur для экономии GPU' },
    { label: 'passes', insertText: 'passes = 2', category: 'key', detail: 'Проходы', documentation: 'Количество проходов размытия' },
    { label: 'radius', insertText: 'radius = 3', category: 'key', detail: 'Радиус', documentation: 'Сила размытия фона' },
    { label: 'noise', insertText: 'noise = 0.02', category: 'key', detail: 'Шум', documentation: 'Лёгкий dithering для устранения бандинга' },
    { label: 'brightness', insertText: 'brightness = 0.92', category: 'key', detail: 'Яркость', documentation: 'Множитель яркости размытого фона' },
    { label: 'contrast', insertText: 'contrast = 0.95', category: 'key', detail: 'Контраст', documentation: 'Множитель контрастности blur' },
    { label: 'saturation', insertText: 'saturation = 1.08', category: 'key', detail: 'Насыщенность', documentation: 'Множитель насыщенности цветов за окном' },
  ],
  'colors.border': [
    { label: 'focused', insertText: 'focused = "#38BDF8FF"', category: 'key', detail: 'Активное окно', documentation: 'HEX #RRGGBBAA' },
    { label: 'unfocused', insertText: 'unfocused = "#263244FF"', category: 'key', detail: 'Неактивное окно', documentation: 'HEX #RRGGBBAA' },
    { label: 'outer', insertText: 'outer = "#0B0F17FF"', category: 'key', detail: 'Внешняя рамка', documentation: 'Цвет второго контура окна' },
  ],
  output: [
    { label: 'mode', insertText: 'mode = "1920x1080@144"', category: 'key', detail: 'Режим экрана', documentation: 'Разрешение и частота: WxH@Hz' },
    { label: 'position', insertText: 'position = "0,0"', category: 'key', detail: 'Позиция', documentation: 'Координаты X,Y в логическом пространстве' },
    { label: 'scale', insertText: 'scale = 1', category: 'key', detail: 'Масштаб', documentation: 'Поддерживается дробный масштаб (1.25, 1.5)' },
    { label: 'transform', insertText: 'transform = "normal"', category: 'key', detail: 'Поворот', documentation: 'normal | 90 | 180 | 270 | flipped' },
    { label: 'vrr', insertText: 'vrr = "fullscreen"', category: 'key', detail: 'VRR / Adaptive Sync', documentation: 'off | on | fullscreen' },
    { label: 'hdr', insertText: 'hdr = "auto"', category: 'key', detail: 'HDR', documentation: 'off | auto | on' },
    { label: 'direct_scanout', insertText: 'direct_scanout = true', category: 'key', detail: 'Direct Scanout', documentation: 'Минимальная задержка для полноэкранных игр' },
    { label: 'tearing', insertText: 'tearing = false', category: 'key', detail: 'Tearing', documentation: 'Разрешить немедленный вывод кадров' },
    { label: 'bit_depth', insertText: 'bit_depth = 10', category: 'key', detail: 'Глубина цвета', documentation: '8 или 10 бит на канал' },
  ],
  window_rule: [
    { label: 'match', insertText: 'match = { app_id = "" }', category: 'key', detail: 'Условие regex', documentation: 'app_id, title, xdg_tag, output, layout' },
    { label: 'default_workspace', insertText: 'default_workspace = 2', category: 'key', detail: 'Стартовый стол', documentation: 'Номер рабочего стола при открытии' },
    { label: 'default_floating', insertText: 'default_floating = true', category: 'key', detail: 'Плавающее окно', documentation: 'Открывать окно в floating режиме' },
    { label: 'default_size', insertText: 'default_size = [900, 600]', category: 'key', detail: 'Размер окна', documentation: 'Ширина и высота в пикселях' },
    { label: 'default_scratchpad', insertText: 'default_scratchpad = true', category: 'key', detail: 'В scratchpad', documentation: 'Скрывать окно в scratchpad при открытии' },
    { label: 'opacity', insertText: 'opacity = 0.94', category: 'key', detail: 'Прозрачность', documentation: 'Значение от 0.1 до 1.0' },
    { label: 'corner_radius', insertText: 'corner_radius = 0', category: 'key', detail: 'Скругление окна', documentation: 'Переопределяет глобальный corner_radius' },
    { label: 'blur', insertText: 'blur = false', category: 'key', detail: 'Blur окна', documentation: 'Переопределяет blur для окна' },
    { label: 'vrr', insertText: 'vrr = true', category: 'key', detail: 'VRR окна', documentation: 'Принудительный VRR для игры/приложения' },
    { label: 'tearing', insertText: 'tearing = true', category: 'key', detail: 'Tearing окна', documentation: 'Минимальная задержка ввода для игры' },
  ],
};

const KEYBIND_ACTIONS: AutocompleteItem[] = [
  { label: 'spawn', insertText: 'spawn foot', category: 'action', detail: 'Запуск команды', documentation: 'Запускает приложение без оболочки' },
  { label: 'window-close', insertText: 'window-close', category: 'action', detail: 'Закрыть окно', documentation: 'Закрывает активное окно' },
  { label: 'window-toggle-floating', insertText: 'window-toggle-floating', category: 'action', detail: 'Плавающее/Тайлинг', documentation: 'Переключает floating режим активного окна' },
  { label: 'window-toggle-fullscreen', insertText: 'window-toggle-fullscreen', category: 'action', detail: 'Полный экран', documentation: 'Разворачивает окно на весь экран' },
  { label: 'window-focus-left', insertText: 'window-focus-left', category: 'action', detail: 'Фокус влево', documentation: 'Перемещает фокус на окно слева' },
  { label: 'window-focus-right', insertText: 'window-focus-right', category: 'action', detail: 'Фокус вправо', documentation: 'Перемещает фокус на окно справа' },
  { label: 'window-focus-up', insertText: 'window-focus-up', category: 'action', detail: 'Фокус вверх', documentation: 'Перемещает фокус на окно выше' },
  { label: 'window-focus-down', insertText: 'window-focus-down', category: 'action', detail: 'Фокус вниз', documentation: 'Перемещает фокус на окно ниже' },
  { label: 'workspace-switch', insertText: 'workspace-switch 1', category: 'action', detail: 'Переключить стол', documentation: 'Переходит на рабочий стол N' },
  { label: 'workspace-set-layout', insertText: 'workspace-set-layout cycle', category: 'action', detail: 'Сменить макет', documentation: 'scrolling | dwindle | master | stacking | cycle' },
  { label: 'layout-scroll-left', insertText: 'layout-scroll-left', category: 'action', detail: 'Прокрутить ленту влево', documentation: 'Для scrolling layout' },
  { label: 'layout-scroll-right', insertText: 'layout-scroll-right', category: 'action', detail: 'Прокрутить ленту вправо', documentation: 'Для scrolling layout' },
  { label: 'overview-toggle', insertText: 'overview-toggle', category: 'action', detail: 'Обзор столов', documentation: 'Открывает/закрывает обзор рабочих столов' },
  { label: 'screenshot-output', insertText: 'screenshot-output', category: 'action', detail: 'Скриншот экрана', documentation: 'Встроенный снимок текущего монитора' },
  { label: 'unbind', insertText: 'unbind', category: 'action', detail: 'Снять бинд', documentation: 'Отменяет встроенную горячую клавишу' },
];

export function getUmbrielAutocompleteSuggestions(
  text: string,
  cursorOffset: number
): AutocompleteContextResult {
  const beforeCursor = text.slice(0, cursorOffset);
  const lines = beforeCursor.split(/\r?\n/);
  const currentLine = lines[lines.length - 1] ?? '';
  const lineStartOffset = beforeCursor.length - currentLine.length;

  // Determine current TOML section
  let activeSection = '';
  for (let i = lines.length - 2; i >= 0; i -= 1) {
    const t = lines[i].trim();
    const m = t.match(/^\[\[?([^\]]+)\]\]?$/);
    if (m) {
      activeSection = m[1].trim();
      break;
    }
  }

  const trimmed = currentLine.trimStart();
  let pool: AutocompleteItem[] = SECTION_ITEMS;

  if (trimmed.startsWith('[')) {
    pool = SECTION_ITEMS;
  } else if (activeSection === 'keybinds' && currentLine.includes('=')) {
    pool = KEYBIND_ACTIONS;
  } else if (activeSection.startsWith('output.')) {
    pool = KEY_ITEMS_BY_SECTION.output;
  } else if (KEY_ITEMS_BY_SECTION[activeSection]) {
    pool = KEY_ITEMS_BY_SECTION[activeSection];
  } else if (activeSection === 'keybinds') {
    pool = [
      { label: '"Mod+Return"', insertText: '"Mod+Return" = "spawn foot"', category: 'option', detail: 'Терминал', documentation: 'Запуск терминала' },
      { label: '"Mod+D"', insertText: '"Mod+D" = "spawn wofi --show drun"', category: 'option', detail: 'Лаунчер', documentation: 'Меню приложений' },
      { label: '"Mod+O"', insertText: '"Mod+O" = "overview-toggle"', category: 'option', detail: 'Обзор', documentation: 'Режим обзора окон' },
      ...KEYBIND_ACTIONS,
    ];
  } else {
    pool = [...SECTION_ITEMS, ...KEYBIND_ACTIONS.slice(0, 6)];
  }

  const tokenMatch = currentLine.match(/([[\]a-zA-Z0-9_."+:-]+)$/);
  const token = tokenMatch ? tokenMatch[1] : '';
  const tokenStart = lineStartOffset + currentLine.length - token.length;
  const query = token.toLowerCase().replace(/^["[]+/, '');

  const items = query
    ? pool.filter(
        (item) =>
          item.label.toLowerCase().includes(query) ||
          item.detail.toLowerCase().includes(query)
      )
    : pool;

  return { token, tokenStart, items: items.slice(0, 12) };
}

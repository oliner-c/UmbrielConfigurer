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
  { label: '[layout.scrolling]', insertText: '[layout.scrolling]\ndefault_extent_fraction = 0.82\ncenter_focused = "always"\ncenter_underfull_strip = true\n', category: 'section', detail: 'Лента scrolling', documentation: 'default_extent_fraction, center_focused (never|always|on_overflow), center_underfull_strip' },
  { label: '[appearance]', insertText: '[appearance]\n', category: 'section', detail: 'Рамки и углы', documentation: 'border_width, outer_border_width, corner_radius, prefer_no_csd' },
  { label: '[appearance.shadow]', insertText: '[appearance.shadow]\n', category: 'section', detail: 'Тени umbrielfx', documentation: 'enabled, softness, offset_x, offset_y' },
  { label: '[appearance.blur]', insertText: '[appearance.blur]\n', category: 'section', detail: 'Размытие фона', documentation: 'enabled, optimized, passes, radius, noise, brightness, contrast, saturation' },
  { label: '[colors.border]', insertText: '[colors.border]\n', category: 'section', detail: 'Цвета рамок', documentation: 'focused, unfocused, outer (#RRGGBBAA)' },
  { label: '[colors.overview]', insertText: '[colors.overview]\n', category: 'section', detail: 'Цвета обзора', documentation: 'background_tint, workspace_background, badge (#RRGGBBAA)' },
  { label: '[animation]', insertText: '[animation]\n', category: 'section', detail: 'Анимации', documentation: 'enabled = true/false' },
  { label: '[animation.windows_in]', insertText: '[animation.windows_in]\n', category: 'section', detail: 'Появление окон', documentation: 'style, scale, duration_ms, curve' },
  { label: '[animation.windows_out]', insertText: '[animation.windows_out]\n', category: 'section', detail: 'Закрытие окон', documentation: 'style, scale, duration_ms, curve' },
  { label: '[animation.workspaces]', insertText: '[animation.workspaces]\n', category: 'section', detail: 'Переключение столов', documentation: 'style, duration_ms, curve' },
  { label: '[output.DP-1]', insertText: '[output.DP-1]\n', category: 'section', detail: 'Монитор', documentation: 'mode, position, scale, transform, vrr, hdr, direct_scanout, tearing' },
  { label: '[input]', insertText: '[input]\n', category: 'section', detail: 'Общий ввод', documentation: 'middle_click_paste' },
  { label: '[input.keyboard]', insertText: '[input.keyboard]\n', category: 'section', detail: 'Клавиатура и раскладка', documentation: 'layout, variant, options, model, track_layout, numlock_toggle, repeat_delay, repeat_rate' },
  { label: '[[input.device]]', insertText: '[[input.device]]\nname = "touchpad"\ntap = true\n', category: 'section', detail: 'Устройство libinput', documentation: 'Тачпад или мышь: tap, natural_scroll, scroll_method, accel_profile, sensitivity' },
  { label: '[keybinds]', insertText: '[keybinds]\n', category: 'section', detail: 'Горячие клавиши', documentation: 'Аккорды и действия UmbrielWM (spawn, window-close, workspace-switch...)' },
  { label: '[[window_rule]]', insertText: '[[window_rule]]\nmatch = { app_id = "" }\n', category: 'section', detail: 'Правило окна', documentation: 'match.app_id/title + default_floating, default_workspace, opacity, blur, vrr, tearing' },
  { label: '[include]', insertText: '[include]\nfiles = []\n', category: 'section', detail: 'Подключение файлов', documentation: 'Обязательные включаемые TOML-файлы' },
  { label: '[include.optional]', insertText: '[include.optional]\nfiles = []\n', category: 'section', detail: 'Опциональные файлы', documentation: 'Подключаемые файлы, если они существуют' },
];

const KEY_ITEMS_BY_SECTION: Record<string, AutocompleteItem[]> = {
  general: [
    { label: 'autostart', insertText: 'autostart = ["noctalia"]', category: 'key', detail: 'Автозапуск', documentation: 'Список команд при старте UmbrielWM (Noctalia заменяет панель, уведомления, обои, блокировку и polkit)' },
    { label: 'xwayland', insertText: 'xwayland = true', category: 'key', detail: 'XWayland', documentation: 'Включить или отключить поддержку X11-программ' },
    { label: 'xwayland_native_resolution', insertText: 'xwayland_native_resolution = true', category: 'key', detail: 'Нативное разрешение XWayland', documentation: 'Избегает размытия при дробном масштабировании' },
    { label: 'focus_on_activate', insertText: 'focus_on_activate = true', category: 'key', detail: 'Фокус при активации', documentation: 'Передавать фокус окну по запросу xdg-activation' },
    { label: 'attach_modal_dialogs', insertText: 'attach_modal_dialogs = false', category: 'key', detail: 'Модальные диалоги', documentation: 'Прикреплять модальные окна к родителю' },
  ],
  layout: [
    { label: 'mode', insertText: 'mode = "scrolling"', category: 'key', detail: 'Режим макета', documentation: 'scrolling | dwindle | master | stacking' },
    { label: 'gap', insertText: 'gap = 8', category: 'key', detail: 'Отступы (px)', documentation: 'Промежуток между окнами и краями' },
    { label: 'extent_presets', insertText: 'extent_presets = [0.5, 0.82, 1.0]', category: 'key', detail: 'Доли ширины колонок', documentation: 'Пресеты для scrolling layout' },
    { label: 'client_maximize', insertText: 'client_maximize = "column"', category: 'key', detail: 'Максимизация клиентом', documentation: 'column | edges' },
  ],
  'layout.scrolling': [
    { label: 'default_extent_fraction', insertText: 'default_extent_fraction = 0.82', category: 'key', detail: 'Доля ширины колонки', documentation: '0.1–4.0: доля ширины экрана для новой колонки (0.82 оставляет края соседей по бокам)' },
    { label: 'center_focused', insertText: 'center_focused = "always"', category: 'key', detail: 'Центрирование фокуса', documentation: 'always | on_overflow | never' },
    { label: 'center_underfull_strip', insertText: 'center_underfull_strip = true', category: 'key', detail: 'Центрировать неполную ленту', documentation: 'Центрирует окна, даже если они не выходят за края экрана' },
  ],
  appearance: [
    { label: 'prefer_no_csd', insertText: 'prefer_no_csd = true', category: 'key', detail: 'Предпочитать SSD', documentation: 'Запрашивать отключение клиентских заголовков' },
    { label: 'border_width', insertText: 'border_width = 2', category: 'key', detail: 'Толщина рамки', documentation: 'Внутренняя рамка активного/неактивного окна' },
    { label: 'outer_border_width', insertText: 'outer_border_width = 0', category: 'key', detail: 'Внешняя рамка', documentation: 'Второй контур рамки (double border)' },
    { label: 'corner_radius', insertText: 'corner_radius = 10', category: 'key', detail: 'Скругление углов', documentation: 'Радиус углов в пикселях (umbrielfx)' },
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
    { label: 'position', insertText: 'position = [0, 0]', category: 'key', detail: 'Позиция', documentation: 'Целочисленные координаты [x, y]' },
    { label: 'scale', insertText: 'scale = 1', category: 'key', detail: 'Масштаб', documentation: 'Поддерживается дробный масштаб (1.25, 1.5)' },
    { label: 'transform', insertText: 'transform = "normal"', category: 'key', detail: 'Поворот', documentation: 'normal | 90 | 180 | 270 | flipped' },
    { label: 'vrr', insertText: 'vrr = "fullscreen"', category: 'key', detail: 'VRR / Adaptive Sync', documentation: 'off | on | fullscreen' },
    { label: 'hdr', insertText: 'hdr = "auto"', category: 'key', detail: 'HDR', documentation: 'off | auto | on' },
    { label: 'direct_scanout', insertText: 'direct_scanout = true', category: 'key', detail: 'Direct Scanout', documentation: 'Минимальная задержка для полноэкранных игр' },
    { label: 'tearing', insertText: 'tearing = false', category: 'key', detail: 'Tearing', documentation: 'Разрешить немедленный вывод кадров' },
    { label: 'bit_depth', insertText: 'bit_depth = 10', category: 'key', detail: 'Глубина цвета', documentation: '8 или 10 бит на канал' },
    { label: 'workspace_axis', insertText: 'workspace_axis = "vertical"', category: 'key', detail: 'Ось воркспейсов', documentation: 'vertical (столы вертикально, окна по горизонтали) | horizontal (столы горизонтально, окна по вертикали)' },
  ],
  window_rule: [
    { label: 'match', insertText: 'match = { app_id = "" }', category: 'key', detail: 'Условие regex', documentation: 'app_id, title, xdg_tag, output, layout' },
    { label: 'default_workspace', insertText: 'default_workspace = 2', category: 'key', detail: 'Стартовый стол', documentation: 'Номер рабочего стола при открытии' },
    { label: 'default_floating', insertText: 'default_floating = true', category: 'key', detail: 'Плавающее окно', documentation: 'Открывать окно в floating режиме' },
    { label: 'default_floating_size', insertText: 'default_floating_size = { width = 0.7, height = 0.7 }', category: 'key', detail: 'Размер окна (доля экрана)', documentation: 'Таблица с долями ширины и высоты экрана (0.0–1.0)' },
    { label: 'default_floating_size_px', insertText: 'default_floating_size_px = { width = 900, height = 600 }', category: 'key', detail: 'Размер окна (px)', documentation: 'Таблица с шириной и высотой в логических пикселях' },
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
  { label: 'window-close', insertText: 'window-close', category: 'action', detail: 'Закрыть окно', documentation: 'Закрывает активное окно (Mod+Q)' },
  { label: 'window-kill', insertText: 'window-kill', category: 'action', detail: 'Завершить процесс', documentation: 'Принудительно закрывает клиент' },
  { label: 'window-toggle-floating', insertText: 'window-toggle-floating', category: 'action', detail: 'Плавающее/Тайлинг', documentation: 'Переключает floating режим (Mod+T)' },
  { label: 'window-toggle-fullscreen', insertText: 'window-toggle-fullscreen', category: 'action', detail: 'Полный экран', documentation: 'Разворачивает окно на весь экран (Mod+F)' },
  { label: 'window-toggle-pinned', insertText: 'window-toggle-pinned', category: 'action', detail: 'Закрепить окно', documentation: 'Закрепляет окно поверх воркспейсов (Mod+P)' },
  { label: 'window-cycle-primary-extent', insertText: 'window-cycle-primary-extent', category: 'action', detail: 'Ширина колонки', documentation: 'Перебирает значения extent_presets (Mod+R)' },
  { label: 'window-cycle-secondary-extent', insertText: 'window-cycle-secondary-extent', category: 'action', detail: 'Вторичный размер', documentation: 'Перебирает пресеты высоты/вторичной оси' },
  { label: 'window-consume-left', insertText: 'window-consume-left', category: 'action', detail: 'Присоединить слева', documentation: 'Втягивает соседнее окно в колонку (Mod+Comma)' },
  { label: 'window-consume-right', insertText: 'window-consume-right', category: 'action', detail: 'Присоединить справа', documentation: 'Втягивает соседнее окно в колонку (Mod+Period)' },
  { label: 'window-focus-left', insertText: 'window-focus-left', category: 'action', detail: 'Фокус влево', documentation: 'Фокус на окно слева (Mod+H / Left)' },
  { label: 'window-focus-right', insertText: 'window-focus-right', category: 'action', detail: 'Фокус вправо', documentation: 'Фокус на окно справа (Mod+L / Right)' },
  { label: 'window-focus-up', insertText: 'window-focus-up', category: 'action', detail: 'Фокус вверх', documentation: 'Фокус на окно выше (Mod+K / Up)' },
  { label: 'window-focus-down', insertText: 'window-focus-down', category: 'action', detail: 'Фокус вниз', documentation: 'Фокус на окно ниже (Mod+J / Down)' },
  { label: 'window-focus-next', insertText: 'window-focus-next', category: 'action', detail: 'Следующее окно', documentation: 'Переключает фокус по порядку (Mod+F1)' },
  { label: 'window-focus-last', insertText: 'window-focus-last', category: 'action', detail: 'Прошлое окно', documentation: 'Возврат на предыдущее активное окно' },
  { label: 'column-move-left', insertText: 'column-move-left', category: 'action', detail: 'Сдвинуть колонку влево', documentation: 'Переставляет колонку (Mod+Shift+Left)' },
  { label: 'column-move-right', insertText: 'column-move-right', category: 'action', detail: 'Сдвинуть колонку вправо', documentation: 'Переставляет колонку (Mod+Shift+Right)' },
  { label: 'column-toggle-tabbed', insertText: 'column-toggle-tabbed', category: 'action', detail: 'Вкладки колонки', documentation: 'Переключает режим вкладок (Mod+W)' },
  { label: 'column-center', insertText: 'column-center', category: 'action', detail: 'Центрировать колонку', documentation: 'Выравнивает колонку по центру экрана' },
  { label: 'workspace-switch', insertText: 'workspace-switch --index 1', category: 'action', detail: 'Переключить стол', documentation: 'Переход на позицию N (--index 1..64) на текущем мониторе' },
  { label: 'workspace-next', insertText: 'workspace-next', category: 'action', detail: 'Следующий стол', documentation: 'Переключает на следующий рабочий стол' },
  { label: 'workspace-previous', insertText: 'workspace-previous', category: 'action', detail: 'Предыдущий стол', documentation: 'Переключает на предыдущий рабочий стол' },
  { label: 'window-move-to-workspace', insertText: 'window-move-to-workspace --index 1', category: 'action', detail: 'Перенести окно на стол', documentation: 'Переносит активное окно на позицию N' },
  { label: 'workspace-set-layout', insertText: 'workspace-set-layout toggle scrolling master', category: 'action', detail: 'Сменить макет', documentation: 'scrolling | dwindle | master | stacking | toggle <m1> <m2>' },
  { label: 'layout-scroll-left', insertText: 'layout-scroll-left', category: 'action', detail: 'Прокрутить ленту влево', documentation: 'Для scrolling layout' },
  { label: 'layout-scroll-right', insertText: 'layout-scroll-right', category: 'action', detail: 'Прокрутить ленту вправо', documentation: 'Для scrolling layout' },
  { label: 'scratchpad-toggle', insertText: 'scratchpad-toggle', category: 'action', detail: 'Scratchpad', documentation: 'Показать/скрыть scratchpad (Mod+Space)' },
  { label: 'overview-toggle', insertText: 'overview-toggle', category: 'action', detail: 'Обзор столов', documentation: 'Открывает/закрывает обзор рабочих столов (Mod+O)' },
  { label: 'noctalia msg screenshot-fullscreen', insertText: 'spawn noctalia msg screenshot-fullscreen', category: 'action', detail: 'Скриншот экрана', documentation: 'Снимок активного монитора через Noctalia (Print)' },
  { label: 'noctalia msg screenshot-region', insertText: 'spawn noctalia msg screenshot-region', category: 'action', detail: 'Скриншот области', documentation: 'Интерактивный выбор области через Noctalia (Mod+Print)' },
  { label: 'noctalia msg screenshot-annotate', insertText: 'spawn noctalia msg screenshot-annotate', category: 'action', detail: 'Скриншот с аннотациями', documentation: 'Снимок с редактором аннотаций Noctalia' },
  { label: 'dpms-off', insertText: 'dpms-off', category: 'action', detail: 'Выключить монитор', documentation: 'Питание экранов (DPMS off)' },
  { label: 'dpms-on', insertText: 'dpms-on', category: 'action', detail: 'Включить монитор', documentation: 'Питание экранов (DPMS on)' },
  { label: 'noctalia msg settings-toggle', insertText: 'spawn noctalia msg settings-toggle', category: 'action', detail: 'Настройки Noctalia', documentation: 'Открывает/закрывает окно настроек Noctalia (Mod+I)' },
  { label: 'noctalia msg panel-toggle session', insertText: 'spawn noctalia msg panel-toggle session', category: 'action', detail: 'Меню питания Noctalia', documentation: 'Открывает меню выключения/сна/перезагрузки (XF86PowerOff)' },
  { label: 'session-quit', insertText: 'session-quit', category: 'action', detail: 'Выйти из сессии', documentation: 'Закрывает Umbriel с подтверждением (Mod+Escape)' },
  { label: 'config-reload', insertText: 'config-reload', category: 'action', detail: 'Перезагрузить конфиг', documentation: 'Применяет config.toml на лету' },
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
      { label: '"Mod"', insertText: '"Mod" = "spawn noctalia msg panel-toggle launcher"', category: 'option', detail: 'Лаунчер Noctalia', documentation: 'Стандартный лаунчер Umbriel + Noctalia' },
      { label: '"Mod+Return"', insertText: '"Mod+Return" = "spawn foot"', category: 'option', detail: 'Терминал', documentation: 'Запуск терминала' },
      { label: '"Mod+Q"', insertText: '"Mod+Q" = "window-close"', category: 'option', detail: 'Закрыть окно', documentation: 'Стандартный бинд Umbriel' },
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

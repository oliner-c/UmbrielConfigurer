export type AppLang = 'ru' | 'en';

export function tr(lang: AppLang, ru: string, en: string): string {
  return lang === 'en' ? en : ru;
}

export const PRESET_LOCALE_EN: Record<string, { name: string; description: string }> = {
  'umbriel-cobalt': {
    name: 'Umbriel Cobalt',
    description: 'Crisp neon sky borders #38BDF8, 10px smooth corners & subtle blur',
  },
  'catppuccin-mocha': {
    name: 'Catppuccin Mocha',
    description: 'Soft pastel dark palette with lavender borders & blur',
  },
  'nord-frost': {
    name: 'Nord Frost',
    description: 'Arctic Scandinavian palette #2E3440 with frost accent #88C0D0',
  },
  'gruvbox-dark': {
    name: 'Gruvbox Dark',
    description: 'Warm retro palette with amber double borders #FABD2F',
  },
  'sage-dark': {
    name: 'Sage · Dark',
    description: 'Deep sage wallpaper #242B26, slate islands #2C3438 & cream accent #D0C4A8',
  },
  'sage-light': {
    name: 'Sage · Light',
    description: 'Misty sage canvas #C2CEC1 with forest islands #E6ECE5 / #5B7F63',
  },
  macos: {
    name: 'MacOS · Dark',
    description: 'Sonoma/Sequoia graphite #1C1C1E, #0A84FF accent & 14px smooth corners',
  },
  'macos-light': {
    name: 'MacOS · Light',
    description: 'Clean light #F5F5F7, subtle #D1D1D6 borders & #007AFF accent',
  },
  'macos-forest': {
    name: 'MacOS Forest',
    description: 'Misty forest sage palette #141C16 / #94AE9B, 14px smooth corners & Forest wallpaper',
  },
};

export const TEMPLATE_LOCALE_EN: Record<string, { name: string; subtitle: string }> = {
  'balanced-desktop': {
    name: 'Balanced Desktop (Waybar)',
    subtitle: 'Scrolling layout, Mod+Return (foot), wofi, 8px gap, 10px corners, US/RU',
  },
  'catppuccin-rice': {
    name: 'Catppuccin Mocha Rice (Dwindle)',
    subtitle: 'Dwindle tiling, 12px gap, lavender borders, blur & bottom Waybar',
  },
  nordic: {
    name: 'Nordic (Scrolling + Noctalia)',
    subtitle: 'Arctic Nord palette (#2E3440 / #88C0D0), alacritty, wofi, 8px gap',
  },
  'gaming-hdr': {
    name: 'Gaming HDR + VRR (Tearing)',
    subtitle: 'Master layout, 240Hz, HDR auto, VRR fullscreen, direct_scanout & tearing',
  },
  'laptop-hidpi': {
    name: 'HiDPI Laptop 1.5x',
    subtitle: '1.5x scaling, touchpad gestures, smooth animations & Waybar',
  },
  'sage-dark': {
    name: 'Sage · Dark',
    subtitle: 'Alacritty, wofi, Waybar islands (#2C3438 / #D0C4A8), 12px smooth corners',
  },
  'sage-light': {
    name: 'Sage · Light',
    subtitle: 'Alacritty, wofi, light Waybar islands (#E6ECE5 / #5B7F63)',
  },
  'sage-auto': {
    name: 'Sage · Automatic',
    subtitle: 'Auto Dark/Light switching via darkman & unified Waybar theme',
  },
  macos: {
    name: 'MacOS · Dark',
    subtitle: 'Graphite #1C1C1E, 14px smooth corners, shadow + blur, fuzzel launcher',
  },
  'macos-light': {
    name: 'MacOS · Light',
    subtitle: 'Clean light #F5F5F7, #007AFF, Inter, foot + fuzzel + mako',
  },
  'macos-forest': {
    name: 'MacOS Forest',
    subtitle: 'Sage macOS rice with misty forest wallpaper, Noctalia Shell, blurred dock & 14px smooth corners',
  },
};

export const WAYBAR_MODULE_DESC_EN: Record<string, string> = {
  'custom/launcher': 'Application menu button (fuzzel / wofi / noctalia)',
  'ext/workspaces': 'UmbrielWM workspace switcher buttons (ext-workspace-v1)',
  'custom/umbriel-layout': 'Active UmbrielWM layout mode indicator',
  'wlr/taskbar': 'Open windows taskbar (wlr-foreign-toplevel)',
  clock: 'Clock and date display',
  cpu: 'CPU usage percentage',
  memory: 'System memory (RAM) usage',
  temperature: 'CPU thermal sensor reading',
  network: 'Wi-Fi / Ethernet connection status',
  bluetooth: 'Bluetooth adapter & device status',
  pulseaudio: 'Audio volume (PipeWire / PulseAudio)',
  backlight: 'Display backlight brightness',
  battery: 'Battery charge & status',
  tray: 'System tray icons',
  'custom/power': 'Power & session menu button',
};

export const ANALYZER_FINDING_EN: Record<
  string,
  { title: string; reason: string; recommendation?: string }
> = {
  'net-netctl': {
    title: 'Duplicate network manager (netctl + NetworkManager)',
    reason: 'With NetworkManager active, netctl is usually redundant and may conflict over interfaces.',
    recommendation: 'If you use NetworkManager (nmtui / nmcli / nm-applet), netctl can be safely removed.',
  },
  'net-wifi-daemons': {
    title: 'Two Wi-Fi daemons installed (iwd + wpa_supplicant)',
    reason: 'Arch/CachyOS typically uses either wpa_supplicant (NetworkManager default) or iwd.',
    recommendation: 'Keep only the Wi-Fi backend currently enabled in systemd.',
  },
  'dual-shells': {
    title: 'Two full interactive shell stacks (fish + zsh)',
    reason: 'Separate prompt themes, plugins, and completion suites are installed for both fish and zsh.',
    recommendation: 'Keep your primary shell (echo $SHELL) and remove the unused stack to reduce clutter.',
  },
  'multi-terminals': {
    title: 'Multiple Wayland terminals',
    reason: 'For visual cohesion, configuring a single primary terminal with unified palette and font is cleaner.',
    recommendation: 'Keep your preferred terminal in UmbrielWM and optionally remove unused terminals.',
  },
  'multi-launchers': {
    title: 'Duplicate application launchers',
    reason: 'Multiple unstyled launchers create a fragmented visual experience.',
    recommendation: 'Pick one launcher and theme its CSS/INI to match UmbrielWM & Waybar.',
  },
  'multi-browsers': {
    title: 'Multiple browsers installed',
    reason: 'Two full browsers consume significant disk space and update bandwidth.',
    recommendation: 'Remove the backup browser if you primarily use a single one.',
  },
  'multi-editors': {
    title: 'Three terminal editors installed',
    reason: 'One preferred console editor (such as micro or neovim) plus basic nano is usually enough.',
    recommendation: 'Remove any terminal editors you never use.',
  },
  'multi-mirrors': {
    title: 'Duplicate mirror ranking tools (reflector + rate-mirrors)',
    reason: 'CachyOS defaults to cachyos-rate-mirrors / rate-mirrors.',
    recommendation: 'If you do not run reflector manually or via systemd timer, you can remove it.',
  },
  'nvidia-firmware-on-amd': {
    title: 'NVIDIA firmware on an AMD system (linux-firmware-nvidia)',
    reason: 'AMD packages detected with no NVIDIA driver. Often pulled in by the linux-firmware meta-package.',
    recommendation: 'Only remove if splitting linux-firmware, otherwise pacman will re-pull it as a dependency.',
  },
  'heavy-optional': {
    title: 'Large optional suites (review if needed)',
    reason: 'These do not interfere with UmbrielWM, but use noticeable disk space and update frequency.',
    recommendation: 'Remove only the ones you no longer use.',
  },
  'miss-umbriel': {
    title: 'UmbrielWM compositor (umbriel)',
    reason: 'Core Wayland compositor package required for ~/.config/umbriel/config.toml.',
  },
  'miss-notifications': {
    title: 'Notification daemon (mako or swaync)',
    reason: 'No notification daemon detected — desktop notifications from browsers and apps will not appear.',
  },
  'miss-swaylock': {
    title: 'Screen locker (swaylock)',
    reason: 'Required to lock your screen via keybinding or before suspend.',
  },
  'miss-swayidle': {
    title: 'Idle & auto-lock daemon (swayidle)',
    reason: 'Automatically dims displays and triggers swaylock on idle or lid close.',
  },
  'miss-cliphist': {
    title: 'Clipboard history (cliphist)',
    reason: 'Pairs with wl-clipboard and wofi/fuzzel to recall previous clipboard entries.',
  },
  'miss-qt6-wayland': {
    title: 'Native Qt6 Wayland support (qt6-wayland)',
    reason: 'Without qt6-wayland, Qt6 apps fall back to XWayland.',
  },
  'miss-nm-applet': {
    title: 'Network tray applet (nm-applet)',
    reason: 'Provides a quick Wi-Fi & VPN popup menu right in the Waybar tray.',
  },
  'miss-waybar': {
    title: 'Status bar (waybar or noctalia)',
    reason: 'Recommended status bar paired with UmbrielWM.',
  },
  'miss-terminal': {
    title: 'Wayland terminal (foot / kitty / alacritty)',
    reason: 'No compatible Wayland terminal found for Mod+Return.',
  },
  'miss-launcher': {
    title: 'App launcher (wofi or fuzzel)',
    reason: 'No application launcher found for Mod+D.',
  },
  'miss-grim': {
    title: 'Screenshot utility (grim)',
    reason: 'Region capture helper (pairs with Umbriel built-in screenshot-output).',
  },
  'miss-slurp': {
    title: 'Region selector (slurp)',
    reason: 'Allows interactive region selection when taking screenshots.',
  },
  'miss-wl-clipboard': {
    title: 'Wayland clipboard (wl-clipboard)',
    reason: 'Needed to copy screenshots and terminal selections to the Wayland clipboard.',
  },
  'miss-brightnessctl': {
    title: 'Backlight control (brightnessctl)',
    reason: 'Required for laptop display brightness hardware keys.',
  },
  'miss-polkit': {
    title: 'Polkit authentication agent (polkit-gnome)',
    reason: 'Allows GUI apps to prompt for elevation.',
  },
  'miss-wlsunset': {
    title: 'Night light gamma filter (wlsunset)',
    reason: 'Gently warms display color temperature in the evening.',
  },
  'miss-darkman': {
    title: 'Day/night theme switcher (darkman)',
    reason: 'Automatically toggles Dark/Light mode in the Sage config based on time of day.',
  },
  'miss-macos-inter': {
    title: 'SF Pro-style UI font (inter-font)',
    reason: 'Clean neo-grotesque font for the menu bar and GTK apps.',
  },
  'miss-macos-nerd': {
    title: 'Monospace icon font (ttf-jetbrains-mono-nerd)',
    reason: 'Provides crisp glyphs for Waybar icons and the terminal.',
  },
  'miss-macos-foot': {
    title: 'Ultra-light terminal (foot)',
    reason: 'Native Wayland terminal (~8 MB RAM) supporting subtle translucency.',
  },
  'miss-macos-fuzzel': {
    title: 'Spotlight-style launcher (fuzzel)',
    reason: 'Instant centered launcher with zero GTK overhead.',
  },
  'miss-macos-nwg-look': {
    title: 'Wayland GTK theme switcher (nwg-look)',
    reason: 'Cleanly applies WhiteSur theme, icons, and cursors to Thunar and GTK3/GTK4 apps.',
  },
  'miss-macos-swaybg': {
    title: 'Lightweight wallpaper renderer (swaybg)',
    reason: 'Displays crisp static wallpapers with zero GPU overhead.',
  },
  'miss-macos-satty': {
    title: 'Screenshot annotator (satty)',
    reason: 'Lets you annotate screen captures immediately after region selection.',
  },
  'miss-macos-whitesur-gtk': {
    title: 'macOS GTK theme (whitesur-gtk-theme)',
    reason: 'Gives GTK windows, buttons, and traffic lights a crisp macOS appearance.',
  },
  'miss-macos-whitesur-icons': {
    title: 'macOS icon pack (whitesur-icon-theme)',
    reason: 'Authentic Finder folders and app icons across menus and your file manager.',
  },
  'miss-macos-whitesur-cursor': {
    title: 'macOS cursor theme (whitesur-cursor-theme)',
    reason: 'Sharp macOS-style pointer theme for Wayland.',
  },
};

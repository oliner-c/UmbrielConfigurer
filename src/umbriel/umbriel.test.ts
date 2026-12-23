import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultUmbrielModel,
  migrateLegacyUmbrielConfig,
  parseUmbrielConfig,
  serializeUmbrielConfig,
  validateUmbrielConfig,
} from './parser';
import { CONFIG_TEMPLATES, UMBRIEL_COLOR_THEME_PRESETS } from './presets';
import { getUmbrielAutocompleteSuggestions } from './autocomplete';
import { createDefaultWaybarModel } from '../waybar/presets';
import { serializeWaybarCss, serializeWaybarJson, validateWaybarFiles } from '../waybar/parser';
import {
  commitChanges,
  computeBundleDiff,
  createInitialRepo,
  generateGitRestoreScript,
  rollbackToCommit,
} from '../git/gitEngine';
import {
  applyLowRamProfile,
  computeEstimatedRamReport,
  createDefaultEcosystemSettings,
  deriveSystemPalette,
  generateUnifiedEcosystemFiles,
  generateUnifiedInstallScript,
  optimizeConfigText,
} from '../ecosystem/ecosystemEngine';
import {
  analyzeInstalledPackages,
  applyPackagesToUmbrielModel,
  parsePackageList,
  SAMPLE_ARCH_UMBRIEL_PACKAGES,
} from '../packages/packageAnalyzer';
import {
  createDefaultGreeterModel,
  createDefaultLucioleModel,
  createDefaultNoctaliaModel,
  parseGreeterConfig,
  parseLucioleConfig,
  parseNoctaliaConfig,
  serializeGreetdConfig,
  serializeGreeterConfig,
  serializeLucioleConfig,
  serializeNoctaliaConfig,
  validateNoctaliaConfig,
} from '../noctalia/parser';
import { getNoctaliaAutocompleteSuggestions } from '../noctalia/autocomplete';
import { NOCTALIA_PALETTE_PRESETS } from '../noctalia/presets';
import { WAYBAR_THEME_PRESETS } from '../waybar/presets';
import { SHELL_THEMES } from '../theme/shellThemes';

test('UmbrielWM TOML parser & serializer round-trip preserves core sections', () => {
  const model = createDefaultUmbrielModel();
  model.layout.mode = 'dwindle';
  model.layout.gap = 12;
  model.appearance.cornerRadius = 14;
  model.appearance.cornerShape = 'smooth';
  model.appearance.outerBorderWidth = 1;
  model.appearance.blur.enabled = true;
  model.appearance.shadow.enabled = true;
  model.outputs[0].vrr = 'fullscreen';
  model.outputs[0].hdr = 'auto';
  model.outputs[0].tearing = true;
  model.outputs[0].workspaceAxis = 'vertical';

  const toml = serializeUmbrielConfig(model);
  assert.match(toml, /\[layout\]/);
  assert.match(toml, /mode = "dwindle"/);
  assert.match(toml, /corner_radius = 14/);
  assert.match(toml, /vrr = "fullscreen"/);
  assert.match(toml, /workspace_axis = "vertical"/);

  const parsed = parseUmbrielConfig(toml);
  assert.equal(parsed.layout.mode, 'dwindle');
  assert.equal(parsed.layout.gap, 12);
  assert.equal(parsed.appearance.cornerRadius, 14);
  assert.equal(parsed.appearance.outerBorderWidth, 1);
  assert.equal(parsed.outputs[0].vrr, 'fullscreen');
  assert.equal(parsed.outputs[0].hdr, 'auto');
  assert.equal(parsed.outputs[0].tearing, true);
  assert.equal(parsed.outputs[0].workspaceAxis, 'vertical');

  parsed.outputs[0].workspaceAxis = 'horizontal';
  const reparsed = parseUmbrielConfig(serializeUmbrielConfig(parsed));
  assert.equal(reparsed.outputs[0].workspaceAxis, 'horizontal');
});

test('All UmbrielWM templates validate with zero syntax errors', () => {
  assert.ok(CONFIG_TEMPLATES.length >= 10, 'Expected at least 10 templates');
  for (const tpl of CONFIG_TEMPLATES) {
    const diags = validateUmbrielConfig(tpl.config);
    assert.equal(diags.length, 0, `Template "${tpl.id}" has diagnostics: ${JSON.stringify(diags)}`);
  }
  const sample = serializeUmbrielConfig(createDefaultUmbrielModel());
  assert.match(sample, /client_maximize = "column"/);
  assert.doesNotMatch(sample, /corner_shape/);
  assert.match(sample, /background_tint = /);
  assert.match(sample, /badge = /);
  assert.match(sample, /position = \[0, 0\]/);
  assert.match(sample, /disable_while_typing = true/);
  assert.match(sample, /default_floating_size_px = \{ width = \d+, height = \d+ \}/);
  assert.doesNotMatch(sample, /default_floating_size = \[/);
  assert.match(sample, /\[input\.keyboard\][\s\S]*layout = /);
  assert.doesNotMatch(sample, /\[input\]\nmiddle_click_paste = false\nlayout = /);
  assert.ok(sample.includes('window-cycle-primary-extent'));
  assert.ok(sample.includes('window-toggle-pinned'));
  assert.ok(sample.includes('spawn noctalia msg screenshot-fullscreen'));
  assert.ok(sample.includes('spawn noctalia msg screenshot-region'));
  assert.ok(sample.includes('"XF86PowerOff" = "spawn noctalia msg panel-toggle session"'));
  assert.ok(sample.includes('"Mod+I" = "spawn noctalia msg settings-toggle"'));
  assert.ok(sample.includes('"Alt+Left" = "window-focus-left"'));
  assert.ok(sample.includes('"Alt+Right" = "window-focus-right"'));
  assert.match(sample, /\[layout\.scrolling\][\s\S]*default_extent_fraction = 0\.82[\s\S]*center_focused = "always"[\s\S]*center_underfull_strip = true/);
  const parsedSample = parseUmbrielConfig(sample);
  assert.equal(parsedSample.layout.scrolling?.defaultExtentFraction, 0.82);
  assert.equal(parsedSample.layout.scrolling?.centerFocused, 'always');
  assert.equal(parsedSample.layout.scrolling?.centerUnderfullStrip, true);
  assert.ok(
    validateUmbrielConfig('[layout.scrolling]\nexpand_single_column = true\n').some(
      (d) => d.severity === 'warning' && d.message.includes('expand_single_column')
    )
  );
  assert.ok(UMBRIEL_COLOR_THEME_PRESETS.some((p) => p.id === 'umbriel-cobalt'));

  // Regression: legacy warnings from real UmbrielWM log must be flagged & auto-migrated
  const legacyBroken = `[keybinds]
"Mod+R" = "window-cycle-width"
"Mod+P" = "window-toggle-pin"
"Print" = "screenshot-output"
"Mod+Print" = "screenshot-region"

[[window_rule]]
match = { app_id = "pavucontrol" }
default_floating = true
default_floating_size = [860, 560]

[[window_rule]]
match = { app_id = "blueman-manager" }
default_floating = true
default_floating_size = [0.6, 0.7]
`;
  const legacyDiags = validateUmbrielConfig(legacyBroken);
  assert.ok(legacyDiags.some((d) => d.message.includes('window-cycle-primary-extent')));
  assert.ok(legacyDiags.some((d) => d.message.includes('window-toggle-pinned')));
  assert.ok(legacyDiags.some((d) => d.message.includes('screenshot-fullscreen')));
  assert.ok(legacyDiags.some((d) => d.message.includes('default_floating_size_px')));

  const migrated = migrateLegacyUmbrielConfig(legacyBroken);
  assert.equal(validateUmbrielConfig(migrated).length, 0);
  assert.match(migrated, /default_floating_size_px = \{ width = 860, height = 560 \}/);
  assert.match(migrated, /default_floating_size = \{ width = 0\.6, height = 0\.7 \}/);
  const parsedMigrated = parseUmbrielConfig(migrated);
  assert.deepEqual(parsedMigrated.windowRules[0].defaultSize, [860, 560]);
  assert.deepEqual(parsedMigrated.windowRules[1].defaultSize, [0.6, 0.7]);
});

test('MacOS Forest sage assembly is wired across Umbriel, Noctalia, Waybar and shell theme', () => {
  const expectedWallpaper = '/assets/aistudio/a_forest_of_trees_with_fog_246b407e.jpg';
  const umbrielPreset = UMBRIEL_COLOR_THEME_PRESETS.find((p) => p.id === 'macos-forest');
  assert.ok(umbrielPreset, 'Expected macos-forest color preset');
  assert.equal(umbrielPreset.wallpaper, expectedWallpaper);

  const tpl = CONFIG_TEMPLATES.find((t) => t.id === 'macos-forest');
  assert.ok(tpl, 'Expected macos-forest template');
  const parsed = parseUmbrielConfig(tpl.config);
  assert.equal(parsed.outputs[0]?.wallpaper, expectedWallpaper);
  assert.equal(validateUmbrielConfig(tpl.config).filter((d) => d.severity === 'error').length, 0);

  assert.ok(NOCTALIA_PALETTE_PRESETS['macos-forest'], 'Expected macos-forest Noctalia palette');
  assert.equal(NOCTALIA_PALETTE_PRESETS['macos-forest'].primary, '#94AE9B');
  assert.ok(WAYBAR_THEME_PRESETS['macos-forest'], 'Expected macos-forest Waybar preset');
  assert.equal(SHELL_THEMES['macos-forest']?.wallpaperBackdrop, expectedWallpaper);

  const waybar = createDefaultWaybarModel();
  const eco = createDefaultEcosystemSettings();
  const nocPalette = NOCTALIA_PALETTE_PRESETS['macos-forest'];
  const sysPalette = deriveSystemPalette(parsed, waybar, 'auto', nocPalette);
  assert.equal(sysPalette.accent.toUpperCase(), '#94AE9B');
  assert.equal(sysPalette.surface.toUpperCase(), '#141C16');

  const files = generateUnifiedEcosystemFiles(parsed, waybar, { ...eco, terminalApp: 'foot', includeGtk: true }, nocPalette);
  const gtk4 = files.find((f) => f.id === 'gtk-4.0/gtk.css');
  const gtk3 = files.find((f) => f.id === 'gtk-3.0/gtk.css');
  const foot = files.find((f) => f.id === 'foot/foot.ini');
  assert.ok(gtk3 && gtk4 && foot, 'Expected gtk3, gtk4, and foot configs');
  assert.match(gtk4.content, /@define-color accent_bg_color #94AE9B;/i);
  assert.match(gtk3.content, /@define-color window_bg_color/i);
  assert.match(foot.content, /\[colors-dark\]/);
  assert.doesNotMatch(foot.content, /^\[colors\]$/m);
  assert.match(foot.content, /initial-color-theme=dark/);
  assert.match(foot.content, /regular3=94ae9b/i);

  for (const cursor of ['Bibata-Modern-Ice', 'Bibata-Modern-Classic'] as const) {
    const ecoWithCursor = { ...eco, terminalApp: 'foot' as const, includeGtk: true, cursorTheme: cursor };
    const ecoFilesWithCursor = generateUnifiedEcosystemFiles(parsed, waybar, ecoWithCursor, nocPalette);
    const gtkSettings = ecoFilesWithCursor.find((f) => f.id === 'gtk-3.0/settings.ini');
    assert.ok(gtkSettings, 'Expected gtk-3.0/settings.ini');
    assert.match(gtkSettings.content, new RegExp(`gtk-cursor-theme-name=${cursor}`));

    const installSh = generateUnifiedInstallScript(
      tpl.config,
      serializeWaybarJson(waybar),
      serializeWaybarCss(waybar),
      ecoFilesWithCursor,
      sysPalette,
      ecoWithCursor
    );
    assert.match(installSh, new RegExp(`Inherits=${cursor}`));
    assert.match(installSh, new RegExp(`XCURSOR_THEME="${cursor}"`));
  }
});

test('Validator flags deprecated colon keybind syntax, invalid enum, bad hex, duplicate bind, and missing match', () => {
  const badToml = `
[layout]
mode = "spiral"

[colors.border]
focused = "#ZZZZZZ"

[keybinds]
"Mod+Return" = "spawn:kitty"
"Mod+Q" = "window-close"
"Mod+Q" = "window-toggle-floating"
"XF86AudioMute" = "spawn noctalia msg mute-toggle"
"Mod+Tab" = "workspace-set-layout cycle"
"Mod+Shift+D" = "spawn umbriel msg dpms off"
"Mod+Shift+G" = "spawn umbriel msg get-layout"

[[window_rule]]
default_floating = true
`;
  const diags = validateUmbrielConfig(badToml);
  const messages = diags.map((d) => d.message.toLowerCase()).join(' | ');
  assert.ok(diags.some((d) => d.severity === 'error'), 'Expected errors');
  assert.ok(messages.includes('spiral') || messages.includes('mode'), 'Should flag invalid layout mode');
  assert.ok(messages.includes('hex') || messages.includes('#zzzzzz'), 'Should flag bad hex');
  assert.ok(messages.includes('spawn:kitty') || messages.includes('пробел') || messages.includes('colon') || messages.includes(':'), 'Should flag deprecated colon syntax');
  assert.ok(messages.includes('mute-toggle'), 'Should flag fake noctalia msg mute-toggle');
  assert.ok(messages.includes('cycle'), 'Should flag unsupported workspace-set-layout cycle');
  assert.ok(messages.includes('dpms-off'), 'Should flag deprecated dpms off');
  assert.ok(messages.includes('get-layout'), 'Should flag fake umbriel msg get-layout');
  assert.ok(diags.some((d) => d.severity === 'warning'), 'Expected warnings for duplicate bind / missing match');
});

test('Autocomplete returns UmbrielWM TOML section & keybind suggestions', () => {
  const secSuggest = getUmbrielAutocompleteSuggestions('[lay', 4);
  assert.ok(secSuggest.items.length > 0, 'Expected section suggestions');

  const keySuggest = getUmbrielAutocompleteSuggestions('[keybinds]\n"Mod+O" = "over', 26);
  assert.ok(
    keySuggest.items.some((i) => i.insertText.includes('overview-toggle')),
    'Expected overview-toggle suggestion'
  );
});

test('Waybar uses ext/workspaces and custom/umbriel-layout and validates cleanly', () => {
  const waybar = createDefaultWaybarModel();
  const json = serializeWaybarJson(waybar);
  const css = serializeWaybarCss(waybar);
  assert.match(json, /ext\/workspaces/);
  assert.match(json, /custom\/umbriel-layout/);
  const diags = validateWaybarFiles(json, css);
  assert.equal(diags.filter((d) => d.severity === 'error').length, 0);
});

test('Git engine tracks all 6 Umbriel + Noctalia ecosystem files', () => {
  const initialBundle = {
    'umbriel/config.toml': serializeUmbrielConfig(createDefaultUmbrielModel()),
    'noctalia/config.toml': serializeNoctaliaConfig(createDefaultNoctaliaModel()),
    'luciole/config.toml': serializeLucioleConfig(createDefaultLucioleModel()),
    'noctalia-greeter/greeter.toml': serializeGreeterConfig(createDefaultGreeterModel()),
    'waybar/config.jsonc': serializeWaybarJson(createDefaultWaybarModel()),
    'waybar/style.css': serializeWaybarCss(createDefaultWaybarModel()),
  };
  let repo = createInitialRepo(initialBundle);
  const initialHead = repo.branches[repo.currentBranch];

  const modifiedModel = createDefaultUmbrielModel();
  modifiedModel.layout.gap = 20;
  const modifiedBundle = {
    ...initialBundle,
    'umbriel/config.toml': serializeUmbrielConfig(modifiedModel),
  };

  const diff = computeBundleDiff(initialBundle, modifiedBundle);
  assert.equal(diff.isDirty, true);
  assert.ok(diff.files['umbriel/config.toml'].addedCount > 0);

  const commitRes = commitChanges(repo, modifiedBundle, 'Increase gap');
  repo = commitRes.repo;
  const rolled = rollbackToCommit(repo, initialHead, 'revert-commit');
  assert.equal(rolled.restoredFiles['umbriel/config.toml'], initialBundle['umbriel/config.toml']);
  assert.equal(rolled.restoredFiles['noctalia/config.toml'], initialBundle['noctalia/config.toml']);

  const script = generateGitRestoreScript(repo);
  assert.match(script, /umbriel\/config\.toml/);
  assert.match(script, /noctalia\/config\.toml/);
  assert.match(script, /luciole\/config\.toml/);
  assert.match(script, /noctalia-greeter\/greeter\.toml/);
  assert.match(script, /__UMBRIEL_FAST_IMPORT__/);
});

test('Ecosystem low-RAM profile disables Umbriel FX and compacts TOML', () => {
  const umbriel = createDefaultUmbrielModel();
  umbriel.appearance.blur.enabled = true;
  umbriel.appearance.shadow.enabled = true;
  umbriel.animation.enabled = true;
  const waybar = createDefaultWaybarModel();
  const eco = createDefaultEcosystemSettings();

  const before = computeEstimatedRamReport(umbriel, waybar, eco);
  const res = applyLowRamProfile(umbriel, waybar, eco);
  const after = computeEstimatedRamReport(res.umbriel, res.waybar, res.ecosystem);

  assert.equal(res.umbriel.appearance.blur.enabled, false);
  assert.equal(res.umbriel.appearance.shadow.enabled, false);
  assert.equal(res.umbriel.animation.enabled, false);
  assert.ok(after.totalMb <= before.totalMb);

  const rawToml = serializeUmbrielConfig(res.umbriel);
  const compacted = optimizeConfigText(rawToml, 'toml');
  assert.ok(compacted.length <= rawToml.length);

  const ecoFiles = generateUnifiedEcosystemFiles(umbriel, waybar, eco);
  assert.ok(ecoFiles.length > 0);
});

test('Package analyzer detects UmbrielWM stack, flags Noctalia duplicates, and uses real Umbriel keybinds', () => {
  const analysis = analyzeInstalledPackages(parsePackageList(SAMPLE_ARCH_UMBRIEL_PACKAGES));
  assert.ok(analysis.totalPackages > 0);
  assert.ok(analysis.detected.fileManagers.includes('luciole'));
  assert.equal(analysis.recommendedMenu, 'noctalia msg panel-toggle launcher');

  const redundantIds = new Set(analysis.redundant.map((r) => r.id));
  assert.ok(redundantIds.has('noc-dup-bar'), 'Should flag waybar as duplicate of Noctalia');
  assert.ok(redundantIds.has('noc-dup-launcher'), 'Should flag wofi/wmenu as duplicate of Noctalia launcher');
  assert.ok(redundantIds.has('noc-dup-wallpaper'), 'Should flag swaybg as duplicate of Noctalia wallpaper');
  assert.ok(redundantIds.has('noc-dup-polkit'), 'Should flag polkit-gnome as duplicate of Noctalia polkit');
  assert.ok(redundantIds.has('noc-dup-screenshots'), 'Should flag grim/slurp/satty as duplicate of native screenshots');

  const missingPkgs = new Set(analysis.missing.map((m) => m.packageName));
  for (const dup of ['waybar', 'wofi', 'mako', 'swaylock', 'swayidle', 'polkit-gnome', 'wlsunset', 'cliphist', 'grim', 'slurp']) {
    assert.ok(!missingPkgs.has(dup), `Should NOT recommend missing duplicate ${dup} when Noctalia is installed`);
  }

  const base = createDefaultUmbrielModel();
  assert.ok(base.general.autostart.includes('noctalia'));
  assert.ok(base.keybinds.some((b) => b.chord === 'Mod' && b.action === 'spawn noctalia msg panel-toggle launcher'));
  assert.ok(base.keybinds.some((b) => b.chord === 'Mod+Q' && b.action === 'window-close'));
  assert.ok(base.keybinds.some((b) => b.chord === 'Mod+T' && b.action === 'window-toggle-floating'));
  assert.ok(base.keybinds.some((b) => b.chord === 'Mod+R' && b.action === 'window-cycle-primary-extent'));
  assert.ok(base.keybinds.some((b) => b.chord === 'Mod+P' && b.action === 'window-toggle-pinned'));
  assert.ok(base.keybinds.some((b) => b.chord === 'Mod+W' && b.action === 'column-toggle-tabbed'));
  assert.ok(base.keybinds.some((b) => b.chord === 'Mod+1' && b.action === 'workspace-switch --index 1'));

  const synced = applyPackagesToUmbrielModel(base, analysis);
  assert.ok(synced.general.autostart.includes('noctalia'));
  assert.ok(!synced.general.autostart.some((cmd) => cmd.includes('polkit-gnome')));
  assert.ok(!synced.general.autostart.some((cmd) => cmd.includes('mako')));
});

test('Noctalia Shell, Luciole, and Noctalia Greeter round-trip and validation', () => {
  const noc = createDefaultNoctaliaModel();
  assert.equal(noc.shell.timeFormat, '{:%I:%M %p}', 'Noctalia clock should default to 12-hour format');
  assert.equal(noc.dock.reserveSpace, false, 'Dock should float without reserving space');
  assert.equal(noc.dock.smartAutoHide, true, 'Dock should smart-hide when windows touch/occupy workspace');
  assert.equal(noc.dock.layer, 'overlay', 'Dock should float on overlay layer');
  assert.equal(noc.dock.concaveEdgeCorners, false, 'Capsule dock should not flare into screen edge');
  assert.ok(noc.dock.marginEdge > 0 && noc.dock.radius === 999, 'Dock should render as full pill capsule');

  const g1 = noc.bar.capsuleGroups.find((g) => g.id === 'g1');
  assert.ok(g1?.members.includes('net_rx'), 'group:g1 should include net_rx download speed');
  assert.ok(!g1?.members.includes('net_tx'), 'group:g1 should not include upload speed net_tx');

  noc.theme.mode = 'light';
  noc.dock.position = 'left';
  noc.dock.backgroundOpacity = 0.75;
  noc.dock.autoHideRevealDelayMs = 80;
  noc.dock.borderWidth = 1.5;
  const nocToml = serializeNoctaliaConfig(noc);
  assert.match(nocToml, /radius = 999/);
  assert.match(nocToml, /\[widget\.net_rx\]/);
  assert.match(nocToml, /type = "sysmon"/);
  assert.match(nocToml, /stat = "net_rx"/);
  assert.match(nocToml, /reserve_space = false/);
  assert.match(nocToml, /smart_auto_hide = true/);
  assert.match(nocToml, /layer = "overlay"/);
  assert.match(nocToml, /auto_hide_reveal_delay_ms = 80/);
  assert.doesNotMatch(nocToml, /widgets\s*=/);
  assert.equal(validateNoctaliaConfig(nocToml).length, 0);
  const nocParsed = parseNoctaliaConfig(nocToml);
  assert.equal(nocParsed.theme.mode, 'light');
  assert.equal(nocParsed.dock.position, 'left');
  assert.equal(nocParsed.dock.backgroundOpacity, 0.75);
  assert.equal(nocParsed.dock.reserveSpace, false);
  assert.equal(nocParsed.dock.smartAutoHide, true);
  assert.equal(nocParsed.dock.layer, 'overlay');
  assert.equal(nocParsed.dock.autoHideRevealDelayMs, 80);
  assert.equal(nocParsed.dock.borderWidth, 1.5);

  const badNoc = '[dock]\nposition = "diagonal"\nlayer = "bottom"\nauto_hide_reveal_delay_ms = 5000\nbackground_opacity = 2.0\n[notification]\nlayer = "invalid"\n[lockscreen_widgets]\nwidgets = ["clock"]\n';
  const badDiags = validateNoctaliaConfig(badNoc);
  assert.ok(badDiags.filter((d) => d.severity === 'error').length >= 5);
  assert.ok(badDiags.some((d) => d.severity === 'warning' && d.message.includes('lockscreen_widgets.widgets')));

  const sug = getNoctaliaAutocompleteSuggestions('[do', 3);
  assert.ok(sug.items.length > 0);

  const luc = createDefaultLucioleModel();
  luc.browser.viewMode = 'miller';
  luc.browser.showHidden = true;
  luc.browser.sortBy = 'modified';
  luc.browser.hiddenLast = true;
  luc.browser.reduceAnimations = true;
  luc.appearance.theme = 'dark';
  const lucToml = serializeLucioleConfig(luc);
  assert.match(lucToml, /^schema_version = 1$/m);
  assert.match(lucToml, /^color_scheme = "dark"$/m);
  assert.doesNotMatch(lucToml, /^\[appearance\]$/m);
  const lucParsed = parseLucioleConfig(lucToml);
  assert.equal(lucParsed.browser.viewMode, 'miller');
  assert.equal(lucParsed.browser.showHidden, true);
  assert.equal(lucParsed.browser.sortBy, 'modified');
  assert.equal(lucParsed.browser.hiddenLast, true);
  assert.equal(lucParsed.browser.reduceAnimations, true);
  assert.equal(lucParsed.appearance.theme, 'dark');

  const gr = createDefaultGreeterModel();
  gr.session.default = 'umbriel';
  gr.appearance.palette.primary = '#88C0D0';
  const grParsed = parseGreeterConfig(serializeGreeterConfig(gr));
  assert.equal(grParsed.session.default, 'umbriel');
  assert.equal(grParsed.appearance.palette.primary, '#88C0D0');

  assert.match(serializeGreetdConfig(), /noctalia-greeter-session/);
});

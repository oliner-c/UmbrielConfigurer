import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultUmbrielModel,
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
  generateUnifiedEcosystemFiles,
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

  const toml = serializeUmbrielConfig(model);
  assert.match(toml, /\[layout\]/);
  assert.match(toml, /mode = "dwindle"/);
  assert.match(toml, /corner_radius = 14/);
  assert.match(toml, /vrr = "fullscreen"/);

  const parsed = parseUmbrielConfig(toml);
  assert.equal(parsed.layout.mode, 'dwindle');
  assert.equal(parsed.layout.gap, 12);
  assert.equal(parsed.appearance.cornerRadius, 14);
  assert.equal(parsed.appearance.outerBorderWidth, 1);
  assert.equal(parsed.outputs[0].vrr, 'fullscreen');
  assert.equal(parsed.outputs[0].hdr, 'auto');
  assert.equal(parsed.outputs[0].tearing, true);
});

test('All UmbrielWM templates validate with zero syntax errors', () => {
  assert.ok(CONFIG_TEMPLATES.length >= 10, 'Expected at least 10 templates');
  for (const tpl of CONFIG_TEMPLATES) {
    const diags = validateUmbrielConfig(tpl.config);
    const errors = diags.filter((d) => d.severity === 'error');
    assert.equal(errors.length, 0, `Template "${tpl.id}" has errors: ${JSON.stringify(errors)}`);
  }
  assert.ok(UMBRIEL_COLOR_THEME_PRESETS.some((p) => p.id === 'umbriel-cobalt'));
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

[[window_rule]]
default_floating = true
`;
  const diags = validateUmbrielConfig(badToml);
  const messages = diags.map((d) => d.message.toLowerCase()).join(' | ');
  assert.ok(diags.some((d) => d.severity === 'error'), 'Expected errors');
  assert.ok(messages.includes('spiral') || messages.includes('mode'), 'Should flag invalid layout mode');
  assert.ok(messages.includes('hex') || messages.includes('#zzzzzz'), 'Should flag bad hex');
  assert.ok(messages.includes('spawn:kitty') || messages.includes('пробел') || messages.includes('colon') || messages.includes(':'), 'Should flag deprecated colon syntax');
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

test('Package analyzer detects UmbrielWM stack and applies to model', () => {
  const analysis = analyzeInstalledPackages(parsePackageList(SAMPLE_ARCH_UMBRIEL_PACKAGES));
  assert.ok(analysis.totalPackages > 0);
  assert.ok(analysis.detected.fileManagers.includes('luciole'));
  const base = createDefaultUmbrielModel();
  assert.ok(base.general.autostart.includes('noctalia'));
  assert.ok(base.keybinds.some((b) => b.action.includes('noctalia msg')));
  const synced = applyPackagesToUmbrielModel(base, analysis);
  assert.ok(synced.general.autostart.includes('noctalia'));
});

test('Noctalia Shell, Luciole, and Noctalia Greeter round-trip and validation', () => {
  const noc = createDefaultNoctaliaModel();
  noc.theme.mode = 'light';
  noc.dock.position = 'left';
  noc.dock.backgroundOpacity = 0.75;
  const nocToml = serializeNoctaliaConfig(noc);
  assert.equal(validateNoctaliaConfig(nocToml).filter((d) => d.severity === 'error').length, 0);
  const nocParsed = parseNoctaliaConfig(nocToml);
  assert.equal(nocParsed.theme.mode, 'light');
  assert.equal(nocParsed.dock.position, 'left');
  assert.equal(nocParsed.dock.backgroundOpacity, 0.75);

  const badNoc = '[dock]\nposition = "diagonal"\nbackground_opacity = 2.0\n[notification]\nlayer = "invalid"\n';
  const badDiags = validateNoctaliaConfig(badNoc);
  assert.ok(badDiags.filter((d) => d.severity === 'error').length >= 3);

  const sug = getNoctaliaAutocompleteSuggestions('[do', 3);
  assert.ok(sug.items.length > 0);

  const luc = createDefaultLucioleModel();
  luc.browser.viewMode = 'miller';
  luc.browser.showHidden = true;
  const lucParsed = parseLucioleConfig(serializeLucioleConfig(luc));
  assert.equal(lucParsed.browser.viewMode, 'miller');
  assert.equal(lucParsed.browser.showHidden, true);

  const gr = createDefaultGreeterModel();
  gr.session.default = 'umbriel';
  gr.appearance.palette.primary = '#88C0D0';
  const grParsed = parseGreeterConfig(serializeGreeterConfig(gr));
  assert.equal(grParsed.session.default, 'umbriel');
  assert.equal(grParsed.appearance.palette.primary, '#88C0D0');

  assert.match(serializeGreetdConfig(), /noctalia-greeter-session/);
});

import React from 'react';
import {
  Sliders,
  Palette,
  Monitor,
  Keyboard,
  PanelTop,
  ListChecks,
  Layers,
  PackageCheck,
  Terminal,
  Search,
  Bell,
  FolderOpen,
  Camera,
  Code2,
  ChevronDown,
  X,
  Sparkles,
  LogIn,
  Play,
  SlidersHorizontal,
  ShieldCheck,
} from 'lucide-react';
import { WorkspaceTab } from './TopBar';
import {
  AppConfigSectionId,
  DetectedConfigurableSection,
} from '../packages/packageAnalyzer';
import { AppLang, tr } from '../i18n/translations';

export type BuilderSection =
  | 'general'
  | 'appearance'
  | 'themes'
  | 'animations'
  | 'devices'
  | 'keybindings'
  | 'rules'
  | 'polkit'
  | 'terminal'
  | 'noctalia'
  | 'luciole'
  | 'greeter'
  | 'panel'
  | AppConfigSectionId;

interface SidebarNavProps {
  activeTab: WorkspaceTab;
  activeSection: BuilderSection;
  onSelectSection: (section: BuilderSection) => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  diagnosticErrors: number;
  analyzedPackageCount?: number;
  detectedSections?: DetectedConfigurableSection[];
  hideOnMobile?: boolean;
  lang?: AppLang;
}

const APP_SECTION_ICONS: Record<
  AppConfigSectionId,
  React.ComponentType<{ className?: string }>
> = {
  'app-alacritty': Terminal,
  'app-foot': Terminal,
  'app-kitty': Terminal,
  'app-wofi': Search,
  'app-fuzzel': Search,
  'app-mako': Bell,
  'app-satty': Camera,
  'app-yazi': FolderOpen,
  'app-nvim': Code2,
  'app-gtk': FolderOpen,
};

export const SidebarNav: React.FC<SidebarNavProps> = React.memo(({
  activeTab,
  activeSection,
  onSelectSection,
  onSelectTab,
  diagnosticErrors,
  analyzedPackageCount = 0,
  detectedSections = [],
  hideOnMobile = false,
  lang = 'ru',
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);

  const builderSections: Array<{
    id: BuilderSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'general', label: tr(lang, 'Umbriel: макет', 'Umbriel: Layout'), icon: Sliders },
    { id: 'appearance', label: tr(lang, 'UmbrielFX и вид', 'UmbrielFX & Appearance'), icon: SlidersHorizontal },
    { id: 'themes', label: tr(lang, 'Темы', 'Themes'), icon: Palette },
    { id: 'animations', label: tr(lang, 'Анимации', 'Animations'), icon: Play },
    { id: 'devices', label: tr(lang, 'Мониторы и ввод', 'Displays & Input'), icon: Monitor },
    { id: 'keybindings', label: tr(lang, 'Клавиши и IPC', 'Keybinds & IPC'), icon: Keyboard },
    { id: 'rules', label: tr(lang, 'Правила и запуск', 'Rules & Autostart'), icon: ListChecks },
    { id: 'polkit', label: tr(lang, 'Polkit (права)', 'Polkit (Auth)'), icon: ShieldCheck },
    { id: 'terminal', label: tr(lang, 'Терминал', 'Terminal'), icon: Terminal },
    { id: 'noctalia', label: tr(lang, 'Noctalia Shell', 'Noctalia Shell'), icon: Sparkles },
    { id: 'luciole', label: tr(lang, 'Luciole (файлы)', 'Luciole (Files)'), icon: FolderOpen },
    { id: 'greeter', label: tr(lang, 'Noctalia Greeter', 'Noctalia Greeter'), icon: LogIn },
    { id: 'panel', label: tr(lang, 'Waybar (опц.)', 'Waybar (opt.)'), icon: PanelTop },
  ];

  const activeSectionMeta =
    builderSections.find((s) => s.id === activeSection) ??
    detectedSections.find((s) => s.id === activeSection);
  const ActiveSectionIcon =
    builderSections.find((s) => s.id === activeSection)?.icon ??
    (activeSection.startsWith('app-')
      ? APP_SECTION_ICONS[activeSection as AppConfigSectionId]
      : Sliders);

  return (
    <aside
      className={`${
        hideOnMobile ? 'hidden lg:flex' : 'flex'
      } w-full lg:w-[232px] shrink-0 border-b lg:border border-outline bg-surface/92 backdrop-blur-md lg:rounded-2xl overflow-hidden flex-col justify-between`}
    >
      {/* Mobile Compact Section Picker + Horizontal Quick Pills (< lg) */}
      <div className="lg:hidden px-3 py-2 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-expanded={mobileDrawerOpen}
          aria-label={tr(lang, 'Открыть список всех разделов', 'Open all sections menu')}
          className="inline-flex items-center gap-2 px-3 min-h-[40px] rounded-xl bg-container border border-outline-strong text-xs font-semibold text-primary whitespace-nowrap shrink-0"
        >
          <ActiveSectionIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{activeSectionMeta?.label ?? tr(lang, 'Разделы', 'Sections')}</span>
          <ChevronDown className="w-3.5 h-3.5 text-on-muted" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto pr-1">
          {builderSections.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeTab === 'builder' && activeSection === sec.id;
            return (
              <button
                key={`mob-pill-${sec.id}`}
                type="button"
                onClick={() => {
                  onSelectSection(sec.id);
                  onSelectTab('builder');
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 min-h-[40px] rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-primary/16 border border-primary/45 text-primary'
                    : 'bg-container border border-outline text-on-surface/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{sec.label}</span>
              </button>
            );
          })}
          {detectedSections.map((appSec) => {
            const Icon = APP_SECTION_ICONS[appSec.id];
            const isActive = activeTab === 'builder' && activeSection === appSec.id;
            return (
              <button
                key={`mob-pill-${appSec.id}`}
                type="button"
                onClick={() => {
                  onSelectSection(appSec.id);
                  onSelectTab('builder');
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 min-h-[40px] rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-primary/16 border border-primary/45 text-primary'
                    : 'bg-container border border-outline text-on-surface/80'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    appSec.installed === true ? 'text-emerald-400' : 'text-sky-400/80'
                  }`}
                  aria-hidden="true"
                />
                <span>{appSec.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Sections Bottom Sheet Drawer */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr(lang, 'Выбор раздела и программы', 'Select section or application')}
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/65 backdrop-blur-sm"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border-t border-outline rounded-t-3xl max-h-[82vh] flex flex-col overflow-hidden pb-safe"
          >
            <div className="w-10 h-1.5 bg-highest rounded-full mx-auto mt-3 mb-1 shrink-0" />
            <div className="px-4 py-2.5 border-b border-outline flex items-center justify-between">
              <h3 className="text-sm font-semibold text-on-surface">
                {tr(lang, 'Разделы и программы', 'Sections & Applications')}
              </h3>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label={tr(lang, 'Закрыть список разделов', 'Close sections menu')}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-on-muted hover:text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto">
              <div>
                <p className="text-xs font-medium text-on-muted mb-2">
                  {tr(lang, 'Экосистема Umbriel', 'Umbriel Ecosystem')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {builderSections.map((sec) => {
                    const Icon = sec.icon;
                    const isActive = activeTab === 'builder' && activeSection === sec.id;
                    return (
                      <button
                        key={`sheet-${sec.id}`}
                        type="button"
                        onClick={() => {
                          onSelectSection(sec.id);
                          onSelectTab('builder');
                          setMobileDrawerOpen(false);
                        }}
                        className={`flex items-center gap-2 px-3 min-h-[44px] rounded-xl border text-xs font-medium text-left transition-colors ${
                          isActive
                            ? 'bg-primary/15 border-primary/50 text-primary'
                            : 'bg-container border-outline text-on-surface'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{sec.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {detectedSections.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-slate-400 mb-2">
                    {tr(lang, 'Программы', 'Applications')} ({detectedSections.length})
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {detectedSections.map((appSec) => {
                      const Icon = APP_SECTION_ICONS[appSec.id];
                      const isActive = activeTab === 'builder' && activeSection === appSec.id;
                      const iconColor =
                        appSec.installed === true
                          ? 'text-emerald-400'
                          : appSec.installed === false
                          ? 'text-slate-500'
                          : 'text-sky-400/80';
                      return (
                        <button
                          key={`sheet-${appSec.id}`}
                          type="button"
                          onClick={() => {
                            onSelectSection(appSec.id);
                            onSelectTab('builder');
                            setMobileDrawerOpen(false);
                          }}
                          className={`flex items-center justify-between gap-2 px-3 min-h-[44px] rounded-xl border text-xs font-medium text-left transition-colors ${
                            isActive
                              ? 'bg-primary/15 border-primary/50 text-primary'
                              : 'bg-container border-outline text-on-surface'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} aria-hidden="true" />
                            <span className="truncate">{appSec.label}</span>
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 shrink-0">
                            {appSec.packageName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar (>= lg) */}
      <div className="hidden lg:block p-3 space-y-5 overflow-y-auto">
        <div>
          <p className="px-2.5 pb-1.5 text-[11px] font-medium text-on-muted">
            {tr(lang, 'Разделы', 'Sections')}
          </p>
          <div className="flex flex-col gap-0.5">
            {builderSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeTab === 'builder' && activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(sec.id);
                    onSelectTab('builder');
                  }}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                    isActive
                      ? 'bg-primary/15 text-primary'
                      : 'text-on-surface/80 hover:bg-container hover:text-on-surface'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{sec.label}</span>
                </button>
              );
            })}

            {detectedSections.length > 0 && (
              <>
                <div className="my-2 border-t border-outline" />
                <p className="px-2.5 pt-1 pb-1 text-[11px] font-medium text-on-muted">
                  {tr(lang, 'Программы', 'Applications')}
                </p>
                {detectedSections.map((appSec) => {
                  const Icon = APP_SECTION_ICONS[appSec.id];
                  const isActive = activeTab === 'builder' && activeSection === appSec.id;
                  const iconColor =
                    appSec.installed === true
                      ? 'text-emerald-400'
                      : appSec.installed === false
                      ? 'text-on-muted/60'
                      : 'text-primary/80';
                  return (
                    <button
                      key={appSec.id}
                      type="button"
                      title={appSec.configPath}
                      onClick={() => {
                        onSelectSection(appSec.id);
                        onSelectTab('builder');
                      }}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                        isActive
                          ? 'bg-primary/15 text-primary'
                          : 'text-on-surface/80 hover:bg-container hover:text-on-surface'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} aria-hidden="true" />
                        <span className="truncate">{appSec.label}</span>
                      </span>
                      <span className="text-[10px] font-mono text-on-muted/70">
                        {appSec.packageName}
                      </span>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        <div className="hidden lg:block border-t border-outline pt-4">
          <p className="px-2.5 pb-1.5 text-[11px] font-medium text-on-muted">
            {tr(lang, 'Пресеты и пакеты', 'Presets & Packages')}
          </p>
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => onSelectTab('templates')}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors text-left ${
                activeTab === 'templates'
                  ? 'bg-primary/15 text-primary'
                  : 'text-on-surface/80 hover:bg-container hover:text-on-surface'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{tr(lang, 'Готовые шаблоны', 'Templates')}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('ecosystem')}
              className={`flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition-colors text-left ${
                activeTab === 'ecosystem'
                  ? 'bg-primary/15 text-primary'
                  : 'text-on-surface/80 hover:bg-container hover:text-on-surface'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <PackageCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tr(lang, 'Пакеты и среда', 'Packages & Ecosystem')}</span>
              </span>
              {analyzedPackageCount > 0 && (
                <span className="font-mono text-[11px] text-primary tabular-nums">
                  {analyzedPackageCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Validation summary */}
      <div className="hidden lg:block p-3 border-t border-outline bg-canvas/45 space-y-1.5 text-xs">
        <div className="flex items-center justify-between text-on-muted">
          <span>{tr(lang, 'Проверка синтаксиса', 'Syntax Check')}</span>
          <span
            className={`font-mono tabular-nums ${
              diagnosticErrors > 0 ? 'text-rose-400' : 'text-on-surface/85'
            }`}
          >
            {diagnosticErrors === 0
              ? tr(lang, '0 ошибок', '0 errors')
              : tr(lang, `${diagnosticErrors} ошиб.`, `${diagnosticErrors} err.`)}
          </span>
        </div>
      </div>
    </aside>
  );
});

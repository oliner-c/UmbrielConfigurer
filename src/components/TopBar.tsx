import React from 'react';
import { Download } from 'lucide-react';
import { AppLang, tr } from '../i18n/translations';

export type WorkspaceTab = 'builder' | 'code' | 'ecosystem' | 'templates';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenExport: () => void;
  lang?: AppLang;
  onChangeLang?: (lang: AppLang) => void;
}

export const TopBar: React.FC<TopBarProps> = React.memo(({
  activeTab,
  onSelectTab,
  onOpenExport,
  lang = 'ru',
  onChangeLang,
}) => {
  const navItems: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'builder', label: tr(lang, 'Конструктор', 'Builder') },
    { id: 'code', label: tr(lang, 'Редактор кода', 'Code Editor') },
    { id: 'ecosystem', label: tr(lang, 'Пакеты и среда', 'Packages & Ecosystem') },
    { id: 'templates', label: tr(lang, 'Шаблоны', 'Templates') },
  ];

  return (
    <header className="h-12 md:h-[52px] border-b lg:border border-outline bg-surface/90 backdrop-blur-md lg:rounded-2xl px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 shrink-0 sticky top-0 z-30 lg:static">
      {/* Zone 1: Clean Noctalia wordmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onSelectTab('builder');
        }}
        className="text-[15px] font-semibold tracking-[-0.015em] text-on-surface whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded-lg px-1"
      >
        UmbrielConfigurer
      </a>

      {/* Zone 2: Soft rounded Noctalia shell nav strip */}
      <nav
        aria-label={tr(lang, 'Основная навигация', 'Main navigation')}
        className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-container/80 border border-outline"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                isActive
                  ? 'bg-primary/16 text-primary'
                  : 'text-on-muted hover:text-on-surface hover:bg-highest/60'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Language Switcher + Primary Export Action */}
      <div className="flex items-center gap-2 shrink-0">
        {onChangeLang && (
          <div
            role="group"
            aria-label={tr(lang, 'Язык интерфейса', 'Interface language')}
            className="flex items-center p-0.5 bg-container border border-outline rounded-lg"
          >
            {(['ru', 'en'] as const).map((code) => {
              const selected = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  aria-pressed={selected}
                  className={`px-2 py-1 text-[11px] font-semibold uppercase rounded-md transition-colors ${
                    selected
                      ? 'bg-highest text-primary'
                      : 'text-on-muted hover:text-on-surface'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-on-primary bg-primary hover:bg-primary-hover rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{tr(lang, 'Экспорт', 'Export')}</span>
          <span className="hidden sm:inline">{tr(lang, 'Экспорт конфигов', 'Export Configs')}</span>
        </button>
      </div>
    </header>
  );
});

import React, { useState } from 'react';
import { LocateFixed, Upload } from 'lucide-react';
import { CONFIG_TEMPLATES, ConfigTemplate } from '../umbriel/presets';
import { AppLang, TEMPLATE_LOCALE_EN, tr } from '../i18n/translations';

type BibataCursorId = 'Bibata-Modern-Ice' | 'Bibata-Modern-Classic';

interface TemplatesViewProps {
  onApplyTemplate: (template: ConfigTemplate, cursorTheme?: BibataCursorId) => void;
  onImportUmbrielConfig: (rawConfig: string) => void;
  currentUmbrielConfig?: string;
  currentCursorTheme?: string;
  onChangeCursorTheme?: (cursorTheme: BibataCursorId) => void;
  lang?: AppLang;
}

const FOREST_WALLPAPER = '/assets/aistudio/a_forest_of_trees_with_fog_246b407e.jpg';

const BibataCursorIcon: React.FC<{ variant: 'ice' | 'classic' }> = ({ variant }) => {
  const fill = variant === 'ice' ? '#f1f5f9' : '#18181b';
  const stroke = variant === 'ice' ? '#18181b' : '#f1f5f9';
  return (
    <svg
      width="12"
      height="14"
      viewBox="0 0 16 20"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M2.5 1.8 L2.5 15.6 L6.2 12.2 L8.7 17.6 L11.1 16.5 L8.6 11.2 L13.4 10.9 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  onApplyTemplate,
  onImportUmbrielConfig,
  currentUmbrielConfig,
  currentCursorTheme,
  onChangeCursorTheme,
  lang = 'ru',
}) => {
  const [pasteText, setPasteText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [forestImgFailed, setForestImgFailed] = useState(false);
  const [localCursor, setLocalCursor] = useState<BibataCursorId>(
    currentCursorTheme === 'Bibata-Modern-Classic'
      ? 'Bibata-Modern-Classic'
      : 'Bibata-Modern-Ice'
  );

  const selectedBibata: BibataCursorId =
    currentCursorTheme === 'Bibata-Modern-Classic'
      ? 'Bibata-Modern-Classic'
      : currentCursorTheme === 'Bibata-Modern-Ice'
      ? 'Bibata-Modern-Ice'
      : localCursor;

  const handleSelectBibata = (cursor: BibataCursorId) => {
    setLocalCursor(cursor);
    onChangeCursorTheme?.(cursor);
  };

  const renderBibataPicker = (onDarkPhoto = false) => (
    <div
      role="group"
      aria-label={tr(lang, 'Выбор курсора Bibata', 'Bibata cursor selection')}
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-lg border text-[11px] font-medium ${
        onDarkPhoto
          ? 'bg-[#0d1410]/80 border-white/15 backdrop-blur-md'
          : 'bg-surface border-outline'
      }`}
    >
      {(
        [
          { id: 'Bibata-Modern-Ice', label: 'Bibata Ice', icon: 'ice' },
          { id: 'Bibata-Modern-Classic', label: 'Bibata Classic', icon: 'classic' },
        ] as const
      ).map((opt) => {
        const active = selectedBibata === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            data-testid={`bibata-option-${opt.icon}${onDarkPhoto ? '-forest' : '-sage'}`}
            onClick={() => handleSelectBibata(opt.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
              active
                ? onDarkPhoto
                  ? 'bg-[#94ae9b]/25 text-[#eef3ed]'
                  : 'bg-primary/18 text-primary'
                : onDarkPhoto
                ? 'text-[#b7c4b6] hover:text-[#eef3ed]'
                : 'text-on-muted hover:text-on-surface'
            }`}
          >
            <BibataCursorIcon variant={opt.icon} />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportUmbrielConfig(reader.result);
        setImportFeedback(
          tr(lang, `Загружен файл «${file.name}»`, `Loaded file "${file.name}"`)
        );
      }
    };
    reader.readAsText(file);
  };

  const getTemplateCopy = (tpl: ConfigTemplate) => {
    if (lang === 'en' && TEMPLATE_LOCALE_EN[tpl.id]) {
      return TEMPLATE_LOCALE_EN[tpl.id];
    }
    return { name: tpl.name, subtitle: tpl.subtitle };
  };

  const forestTemplate = CONFIG_TEMPLATES.find((t) => t.id === 'macos-forest');
  const otherMacosTemplates = CONFIG_TEMPLATES.filter(
    (t) => t.id.startsWith('macos') && t.id !== 'macos-forest'
  );

  return (
    <div className="p-3.5 sm:p-5 space-y-6 overflow-y-auto h-full">
      <div>
        <h2 className="text-base font-semibold text-on-surface">
          {tr(lang, 'Готовые шаблоны и импорт конфигурации', 'Ready Templates & Config Import')}
        </h2>
        <p className="text-xs text-on-muted mt-0.5">
          {tr(
            lang,
            'Выберите стартовый набор UmbrielWM + Noctalia Shell или импортируйте существующий ~/.config/umbriel/config.toml.',
            'Pick an UmbrielWM + Noctalia Shell starter preset or import your existing ~/.config/umbriel/config.toml.'
          )}
        </p>
      </div>

      {/* Featured MacOS Forest Assembly */}
      {forestTemplate && (() => {
        const copy = getTemplateCopy(forestTemplate);
        return (
          <div
            data-testid="template-card-macos-forest"
            className="relative overflow-hidden rounded-2xl border border-outline-strong bg-[#101712] group"
          >
            <div className="relative h-40 sm:h-44 w-full overflow-hidden">
              {!forestImgFailed && (
                <img
                  src={FOREST_WALLPAPER}
                  alt={tr(lang, 'Обои MacOS Forest — туманный хвойный лес', 'MacOS Forest wallpaper — misty evergreen forest')}
                  referrerPolicy="no-referrer"
                  onError={() => setForestImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0d1410] via-[#0d1410]/60 to-[#0d1410]/20"
              />
              <div className="relative h-full p-4 sm:p-5 flex flex-col justify-end">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 max-w-lg">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {forestTemplate.swatches && (
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                          {forestTemplate.swatches.map((hex, idx) => (
                            <span
                              key={`forest-sw-${idx}`}
                              className="w-3.5 h-3.5 rounded-[4px] border border-white/20 shrink-0"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      )}
                      <h3 className="text-base font-semibold tracking-tight text-[#eef3ed]">
                        {copy.name}
                      </h3>
                    </div>
                    <p className="text-xs text-[#c7d3c6] leading-relaxed">
                      {copy.subtitle}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {renderBibataPicker(true)}
                    <button
                      type="button"
                      data-testid="apply-template-macos-forest"
                      onClick={() => onApplyTemplate(forestTemplate, selectedBibata)}
                      className="px-4 py-2 text-xs font-semibold bg-[#94ae9b] hover:bg-[#abc3b1] text-[#0d1510] rounded-xl transition-colors whitespace-nowrap shrink-0"
                    >
                      {tr(lang, 'Применить сборку', 'Apply Preset')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Preset Templates */}
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-2.5">
          {CONFIG_TEMPLATES.filter(
            (t) => !t.id.startsWith('sage-') && !t.id.startsWith('macos')
          ).map((tpl) => {
            const copy = getTemplateCopy(tpl);
            return (
              <div
                key={tpl.id}
                className="p-3.5 rounded-xl border border-outline bg-container/80 hover:border-outline-strong transition-colors flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {tpl.swatches && (
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        {tpl.swatches.map((hex, idx) => (
                          <span
                            key={`${tpl.id}-sw-${idx}`}
                            className="w-3.5 h-3.5 rounded-[4px] border border-white/15 shrink-0"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                    )}
                    <h3 className="text-sm font-semibold text-on-surface">{copy.name}</h3>
                  </div>
                  <p className="text-xs text-on-muted">{copy.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyTemplate(tpl)}
                  className="px-3.5 py-2 text-xs font-semibold bg-primary hover:bg-primary-hover text-on-primary rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  {tr(lang, 'Применить шаблон', 'Apply Template')}
                </button>
              </div>
            );
          })}
        </div>

        <div className="border-t border-outline pt-5 space-y-3">
          <div>
            <h3 className="text-xs font-semibold text-on-surface">
              {tr(
                lang,
                'Тема MacOS (без тяжёлого Liquid Glass)',
                'MacOS Theme (Zero-Cost Frosted Look)'
              )}
            </h3>
            <p className="text-xs text-on-muted mt-0.5">
              {tr(
                lang,
                'Максимально близко к macOS: меню-бар 26px, smooth-скругления 14px, тень + blur, Spotlight (fuzzel) и шорткаты ⌘.',
                'Authentic macOS ergonomics: 26px flush menu bar, 14px smooth corners, shadow + blur, Spotlight (fuzzel), and ⌘ shortcuts.'
              )}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {otherMacosTemplates.map((tpl) => {
              const copy = getTemplateCopy(tpl);
              return (
                <div
                  key={tpl.id}
                  data-testid={`template-card-${tpl.id}`}
                  className="p-3.5 rounded-xl border border-outline bg-container/80 hover:border-outline-strong transition-colors flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {tpl.swatches && (
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                          {tpl.swatches.map((hex, idx) => (
                            <span
                              key={`${tpl.id}-sw-${idx}`}
                              className="w-3.5 h-3.5 rounded-[4px] border border-white/15 shrink-0"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      )}
                      <h4 className="text-sm font-semibold text-on-surface">{copy.name}</h4>
                    </div>
                    <p className="text-xs text-on-muted">{copy.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    data-testid={`apply-template-${tpl.id}`}
                    onClick={() => onApplyTemplate(tpl)}
                    className="px-3.5 py-2 text-xs font-semibold bg-primary hover:bg-primary-hover text-on-primary rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    {tr(lang, 'Применить шаблон', 'Apply Template')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-outline pt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h3 className="text-xs font-semibold text-on-surface">
                {tr(
                  lang,
                  'Шалфейная тема (отдельно Dark / Light / Automatic)',
                  'Sage Theme (Dark / Light / Automatic)'
                )}
              </h3>
              <p className="text-xs text-on-muted mt-0.5">
                {tr(
                  lang,
                  'Спокойная природная палитра UmbrielWM + Noctalia с курсором Bibata на выбор.',
                  'Calm botanical UmbrielWM + Noctalia palette with selectable Bibata cursor.'
                )}
              </p>
            </div>
            {renderBibataPicker(false)}
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {CONFIG_TEMPLATES.filter((t) => t.id.startsWith('sage-')).map((tpl) => {
              const copy = getTemplateCopy(tpl);
              return (
                <div
                  key={tpl.id}
                  className="p-3.5 rounded-xl border border-outline bg-container/80 hover:border-outline-strong transition-colors flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {tpl.swatches && (
                        <span className="inline-flex items-center gap-1" aria-hidden="true">
                          {tpl.swatches.map((hex, idx) => (
                            <span
                              key={`${tpl.id}-sw-${idx}`}
                              className="w-3.5 h-3.5 rounded-[4px] border border-white/15 shrink-0"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      )}
                      <h4 className="text-sm font-semibold text-on-surface">{copy.name}</h4>
                    </div>
                    <p className="text-xs text-on-muted">{copy.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyTemplate(tpl, selectedBibata)}
                    className="px-3.5 py-2 text-xs font-semibold bg-primary hover:bg-primary-hover text-on-primary rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    {tr(lang, 'Применить шаблон', 'Apply Template')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Import Existing Umbriel Config */}
      <div className="border-t border-outline pt-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-on-surface">
            {tr(lang, 'Импорт собственного umbriel/config.toml', 'Import Existing umbriel/config.toml')}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPasteText(currentUmbrielConfig || CONFIG_TEMPLATES[0].config);
                setImportFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-container hover:bg-highest border border-outline text-primary rounded-xl transition-colors"
            >
              <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr(lang, 'Авто (текущий конфиг)', 'Auto (current config)')}</span>
            </button>
            <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-container hover:bg-highest border border-outline text-on-surface rounded-xl cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr(lang, 'Загрузить файл с диска', 'Upload from disk')}</span>
              <input
                type="file"
                accept=".toml,.conf,.cfg,.txt,*"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <textarea
          rows={7}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={tr(
            lang,
            'Вставьте содержимое ~/.config/umbriel/config.toml ([general], [layout], [appearance], [keybinds]) сюда...',
            'Paste ~/.config/umbriel/config.toml contents ([general], [layout], [appearance], [keybinds]) here...'
          )}
          aria-label={tr(
            lang,
            'Вставить конфигурацию UmbrielWM для импорта',
            'Paste UmbrielWM config to import'
          )}
          className="w-full p-3 font-mono text-xs bg-container border border-outline rounded-xl text-on-surface placeholder:text-on-muted/60 focus:outline-none focus:border-primary/60"
        />

        <div className="flex items-center justify-between gap-3">
          {importFeedback ? (
            <span className="text-xs text-emerald-400">{importFeedback}</span>
          ) : (
            <span className="text-xs text-on-muted">
              {tr(
                lang,
                'Парсер автоматически обновит визуальный редактор и предпросмотр.',
                'The parser updates the visual builder and live desktop preview automatically.'
              )}
            </span>
          )}
          <button
            type="button"
            disabled={!pasteText.trim()}
            onClick={() => {
              if (!pasteText.trim()) return;
              onImportUmbrielConfig(pasteText);
              setImportFeedback(
                tr(lang, 'Конфигурация успешно импортирована', 'Configuration imported')
              );
              setPasteText('');
            }}
            className="px-4 py-2 text-xs font-semibold bg-highest hover:bg-primary/20 hover:text-primary disabled:opacity-40 text-on-surface rounded-xl transition-colors"
          >
            {tr(lang, 'Импортировать текст', 'Import Text')}
          </button>
        </div>
      </div>
    </div>
  );
};

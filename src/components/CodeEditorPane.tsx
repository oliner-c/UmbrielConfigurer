import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, Sparkles } from 'lucide-react';
import { ConfigFileId } from '../git/gitEngine';
import { UmbrielDiagnostic } from '../umbriel/types';
import { NoctaliaDiagnostic } from '../noctalia/types';
import { WaybarDiagnostic } from '../waybar/types';
import { AutocompleteItem, getUmbrielAutocompleteSuggestions } from '../umbriel/autocomplete';
import { getNoctaliaAutocompleteSuggestions } from '../noctalia/autocomplete';
import { getWaybarAutocompleteSuggestions } from '../waybar/autocomplete';
import { AppLang, tr } from '../i18n/translations';

interface CodeEditorPaneProps {
  activeFile: ConfigFileId;
  onSelectFile: (file: ConfigFileId) => void;
  files: Record<ConfigFileId, string>;
  onChangeFile: (file: ConfigFileId, content: string) => void;
  umbrielDiagnostics: UmbrielDiagnostic[];
  noctaliaDiagnostics: NoctaliaDiagnostic[];
  waybarDiagnostics: WaybarDiagnostic[];
  lang?: AppLang;
}

const FILE_TABS: Array<{ id: ConfigFileId; label: string }> = [
  { id: 'umbriel/config.toml', label: 'umbriel/config.toml' },
  { id: 'noctalia/config.toml', label: 'noctalia/config.toml' },
  { id: 'luciole/config.toml', label: 'luciole/config.toml' },
  { id: 'noctalia-greeter/greeter.toml', label: 'greeter.toml' },
  { id: 'waybar/config.jsonc', label: 'waybar.jsonc' },
  { id: 'waybar/style.css', label: 'waybar.css' },
];

export const CodeEditorPane: React.FC<CodeEditorPaneProps> = React.memo(({
  activeFile,
  onSelectFile,
  files,
  onChangeFile,
  umbrielDiagnostics,
  noctaliaDiagnostics,
  waybarDiagnostics,
  lang = 'ru',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const [cursorOffset, setCursorOffset] = useState<number>(0);
  const [showAutocomplete, setShowAutocomplete] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const currentContent = files[activeFile] ?? '';
  const lines = useMemo(() => currentContent.split(/\r?\n/), [currentContent]);

  const isTomlFile = activeFile.endsWith('.toml');

  const activeDiagnostics = useMemo(() => {
    if (activeFile === 'umbriel/config.toml') {
      return umbrielDiagnostics.map((d) => ({
        line: d.line,
        severity: d.severity,
        message: d.message,
      }));
    }
    if (activeFile === 'noctalia/config.toml') {
      return noctaliaDiagnostics.map((d) => ({
        line: d.line,
        severity: d.severity,
        message: d.message,
      }));
    }
    if (activeFile === 'waybar/config.jsonc' || activeFile === 'waybar/style.css') {
      return waybarDiagnostics
        .filter((d) => d.file === activeFile)
        .map((d) => ({
          line: d.line,
          severity: d.severity,
          message: d.message,
        }));
    }
    return [];
  }, [activeFile, umbrielDiagnostics, noctaliaDiagnostics, waybarDiagnostics]);

  const autocomplete = useMemo(() => {
    if (!showAutocomplete) return { token: '', tokenStart: 0, items: [] as AutocompleteItem[] };
    if (activeFile === 'umbriel/config.toml') {
      return getUmbrielAutocompleteSuggestions(currentContent, cursorOffset);
    }
    if (activeFile === 'noctalia/config.toml') {
      return getNoctaliaAutocompleteSuggestions(currentContent, cursorOffset);
    }
    if (activeFile === 'waybar/config.jsonc' || activeFile === 'waybar/style.css') {
      return getWaybarAutocompleteSuggestions(activeFile, currentContent, cursorOffset);
    }
    return { token: '', tokenStart: cursorOffset, items: [] as AutocompleteItem[] };
  }, [activeFile, currentContent, cursorOffset, showAutocomplete]);

  // Compute approximate popup position based on line/col at cursor
  const caretCoords = useMemo(() => {
    const before = currentContent.slice(0, cursorOffset);
    const beforeLines = before.split(/\r?\n/);
    const row = beforeLines.length - 1;
    const col = (beforeLines[row] ?? '').length;
    const scrollTop = textareaRef.current?.scrollTop ?? 0;
    const containerHeight = textareaRef.current?.clientHeight ?? 340;
    const containerWidth = textareaRef.current?.clientWidth ?? 520;

    const lineBottom = (row + 1) * 20 - scrollTop + 14;
    const estimatedPopupHeight = Math.min(autocomplete.items.length * 52 + 8, 256);
    const top =
      lineBottom + estimatedPopupHeight > containerHeight && row * 20 - scrollTop > estimatedPopupHeight
        ? Math.max(8, row * 20 - scrollTop - estimatedPopupHeight + 8)
        : Math.max(24, Math.min(lineBottom, Math.max(24, containerHeight - estimatedPopupHeight - 8)));

    const maxLeft = Math.max(8, containerWidth - Math.min(320, containerWidth - 16));
    const left = Math.min(Math.max(col * 7.8 + 12, 8), maxLeft);
    return { top, left };
  }, [currentContent, cursorOffset, autocomplete.items.length]);

  const syncScroll = () => {
    if (!textareaRef.current) return;
    if (preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const applySuggestion = (item: AutocompleteItem) => {
    const beforeToken = currentContent.slice(0, autocomplete.tokenStart);
    const afterCursor = currentContent.slice(cursorOffset);
    const nextText = `${beforeToken}${item.insertText}${afterCursor}`;
    const nextCursor = beforeToken.length + item.insertText.length;

    onChangeFile(activeFile, nextText);
    setShowAutocomplete(false);
    setSelectedIndex(0);

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextCursor, nextCursor);
        setCursorOffset(nextCursor);
      }
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    const pos = e.target.selectionStart ?? val.length;
    onChangeFile(activeFile, val);
    setCursorOffset(pos);
    setSelectedIndex(0);

    const lineBefore = val.slice(0, pos).split(/\r?\n/).pop() ?? '';
    if (/[a-zA-Z0-9_$.#"\[]$/.test(lineBefore)) {
      setShowAutocomplete(true);
    } else {
      setShowAutocomplete(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && e.code === 'Space') {
      e.preventDefault();
      const pos = e.currentTarget.selectionStart ?? 0;
      setCursorOffset(pos);
      setSelectedIndex(0);
      setShowAutocomplete(true);
      return;
    }

    if (showAutocomplete && autocomplete.items.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % autocomplete.items.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + autocomplete.items.length) % autocomplete.items.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const item = autocomplete.items[selectedIndex] ?? autocomplete.items[0];
        if (item) applySuggestion(item);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowAutocomplete(false);
        return;
      }
    }

    if (e.key === 'Tab' && !showAutocomplete) {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${currentContent.slice(0, start)}    ${currentContent.slice(end)}`;
      onChangeFile(activeFile, next);
      requestAnimationFrame(() => {
        target.setSelectionRange(start + 4, start + 4);
        setCursorOffset(start + 4);
      });
    }
  };

  const highlightLine = (line: string) => {
    const trimmed = line.trim();
    if (
      (isTomlFile && trimmed.startsWith('#')) ||
      (!isTomlFile &&
        (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')))
    ) {
      return <span className="text-on-muted/75 italic">{line || ' '}</span>;
    }

    if (isTomlFile) {
      // TOML table headers: [section] or [[array_of_tables]]
      const secMatch = line.match(/^(\s*)(\[\[[^\]]+\]\]|\[[^\]]+\])(.*)$/);
      if (secMatch) {
        return (
          <>
            <span>{secMatch[1]}</span>
            <span className="text-violet-300 font-semibold">{secMatch[2]}</span>
            <span className="text-on-muted/75 italic">{secMatch[3]}</span>
          </>
        );
      }

      // TOML key = value
      const kvMatch = line.match(/^(\s*)("[^"]+"|[A-Za-z0-9_.-]+)(\s*=\s*)(.*)$/);
      if (kvMatch) {
        return (
          <>
            <span>{kvMatch[1]}</span>
            <span className="text-sky-400 font-medium">{kvMatch[2]}</span>
            <span className="text-on-muted/75">{kvMatch[3]}</span>
            <span className="text-slate-200">{highlightTomlValue(kvMatch[4])}</span>
          </>
        );
      }
    }

    return <span className="text-slate-200">{highlightInlineTokens(line) || ' '}</span>;
  };

  const highlightTomlValue = (rawVal: string) => {
    let commentIdx = -1;
    let inQuote = false;
    for (let i = 0; i < rawVal.length; i++) {
      const ch = rawVal[i];
      if (ch === '"' && rawVal[i - 1] !== '\\') inQuote = !inQuote;
      if (ch === '#' && !inQuote) {
        commentIdx = i;
        break;
      }
    }
    const valPart = commentIdx >= 0 ? rawVal.slice(0, commentIdx) : rawVal;
    const commentPart = commentIdx >= 0 ? rawVal.slice(commentIdx) : '';

    return (
      <>
        {highlightInlineTokens(valPart)}
        {commentPart && <span className="text-on-muted/75 italic">{commentPart}</span>}
      </>
    );
  };

  const highlightInlineTokens = (text: string) => {
    const parts = text.split(/(#[0-9a-fA-F]{6,8}|"[^"]*"|\btrue\b|\bfalse\b|-?\d+(?:\.\d+)?)/g);
    return parts.map((part, idx) => {
      if (!part) return null;
      if (/^#[0-9a-fA-F]{6,8}$/.test(part)) {
        return (
          <span key={idx} className="text-amber-300 underline decoration-amber-500/60">
            {part}
          </span>
        );
      }
      if (part.startsWith('"') && part.endsWith('"')) {
        return (
          <span key={idx} className="text-teal-300">
            {part}
          </span>
        );
      }
      if (part === 'true' || part === 'false') {
        return (
          <span key={idx} className="text-emerald-300 font-medium">
            {part}
          </span>
        );
      }
      if (/^-?\d+(?:\.\d+)?$/.test(part)) {
        return (
          <span key={idx} className="text-amber-200">
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const highlightedLines = useMemo(
    () =>
      lines.map((line, idx) => (
        <div key={idx} className="h-[20px]">
          {highlightLine(line)}
        </div>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lines, activeFile]
  );

  const diagLineMap = useMemo(() => {
    const map = new Map<number, { severity: string; message: string }>();
    for (const d of activeDiagnostics) {
      if (!map.has(d.line)) map.set(d.line, d);
    }
    return map;
  }, [activeDiagnostics]);

  return (
    <div className="flex flex-col h-full bg-container">
      {/* File Tabs Bar */}
      <div className="px-3 py-2 border-b border-outline bg-surface flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-1"
          role="tablist"
          aria-label={tr(lang, 'Файлы конфигурации', 'Configuration files')}
        >
          {FILE_TABS.map((tab) => {
            const isSelected = activeFile === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectFile(tab.id);
                  setShowAutocomplete(false);
                }}
                className={`px-3 min-h-[36px] sm:min-h-0 py-1.5 text-xs font-mono rounded-lg transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-primary/15 text-primary font-medium'
                    : 'text-on-muted hover:text-on-surface hover:bg-container'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (textareaRef.current) {
                setCursorOffset(textareaRef.current.selectionStart ?? currentContent.length);
              }
              setSelectedIndex(0);
              setShowAutocomplete((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 min-h-[36px] sm:min-h-0 py-1 text-xs font-medium text-on-surface/85 hover:text-primary bg-container hover:bg-highest border border-outline rounded-lg transition-colors"
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span className="sm:hidden">{tr(lang, 'Подсказки', 'Complete')}</span>
            <span className="hidden sm:inline">
              {tr(lang, 'Автодополнение (Ctrl+Space)', 'Autocomplete (Ctrl+Space)')}
            </span>
          </button>
        </div>
      </div>

      {/* Editor Surface */}
      <div className="relative flex-1 min-h-[380px] sm:min-h-[420px] lg:min-h-0 flex overflow-hidden">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-12 py-3 pr-2 text-right font-mono text-xs leading-[20px] text-on-muted/75 bg-canvas border-r border-outline select-none overflow-hidden tabular-nums shrink-0"
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const diag = diagLineMap.get(lineNum);
            return (
              <div
                key={lineNum}
                className={`h-[20px] px-1 ${
                  diag?.severity === 'error'
                    ? 'text-rose-400 font-semibold bg-rose-500/10'
                    : diag?.severity === 'warning'
                    ? 'text-amber-400 bg-amber-500/10'
                    : ''
                }`}
              >
                {lineNum}
              </div>
            );
          })}
        </div>

        {/* Highlighting Overlay + Editable Textarea */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="absolute inset-0 m-0 py-3 px-3 font-mono text-[13px] leading-[20px] whitespace-pre overflow-hidden pointer-events-none"
          >
            {highlightedLines}
          </pre>

          <textarea
            ref={textareaRef}
            value={currentContent}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            onClick={(e) => setCursorOffset(e.currentTarget.selectionStart ?? 0)}
            onBlur={() => {
              setTimeout(() => setShowAutocomplete(false), 180);
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label={tr(lang, `Текстовый редактор ${activeFile}`, `Code editor ${activeFile}`)}
            data-testid="code-editor-textarea"
            className="relative z-10 w-full h-full py-3 px-3 font-mono text-[13px] leading-[20px] bg-transparent text-transparent caret-sky-400 resize-none focus:outline-none whitespace-pre overflow-auto selection:bg-sky-500/30"
          />

          {/* Autocomplete Popup */}
          {showAutocomplete && autocomplete.items.length > 0 && (
            <div
              role="listbox"
              aria-label={tr(lang, 'Варианты автодополнения', 'Autocomplete suggestions')}
              data-testid="autocomplete-popup"
              style={{ top: `${caretCoords.top}px`, left: `${caretCoords.left}px` }}
              className="absolute z-30 w-72 sm:w-80 max-w-[calc(100vw-3rem)] max-h-64 overflow-y-auto rounded-xl border border-outline-strong bg-surface/95 backdrop-blur-md shadow-2xl divide-y divide-outline"
            >
              {autocomplete.items.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`${item.label}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      applySuggestion(item);
                    }}
                    className={`w-full px-3 py-2 text-left transition-colors flex flex-col gap-0.5 ${
                      isSelected ? 'bg-primary/16' : 'hover:bg-container'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-300 truncate">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-on-muted truncate">
                        {item.detail}
                      </span>
                    </div>
                    <span className="text-[11px] text-on-muted line-clamp-1">
                      {item.documentation}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Live Diagnostics Strip */}
      <div className="border-t border-outline bg-surface px-3 py-2 max-h-28 overflow-y-auto">
        {activeDiagnostics.length === 0 ? (
          <div className="text-xs text-emerald-400 flex items-center gap-2">
            <span>
              {tr(
                lang,
                `Синтаксис корректен · ошибок не найдено (${activeFile})`,
                `Syntax valid · 0 errors found (${activeFile})`
              )}
            </span>
          </div>
        ) : (
          <div className="space-y-1">
            {activeDiagnostics.map((d, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 text-xs ${
                  d.severity === 'error' ? 'text-rose-400' : 'text-amber-300'
                }`}
              >
                {d.severity === 'error' ? (
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <span className="font-mono tabular-nums shrink-0">
                  {tr(lang, `Стр. ${d.line}:`, `Ln ${d.line}:`)}
                </span>
                <span>{d.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

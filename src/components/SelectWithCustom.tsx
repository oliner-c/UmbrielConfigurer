import React, { useState } from 'react';
import { AppLang, tr } from '../i18n/translations';

export interface SelectOption {
  value: string;
  label?: string;
}

interface SelectWithCustomProps {
  value: string;
  options: Array<string | SelectOption>;
  onChange: (next: string) => void;
  selectClassName?: string;
  inputClassName?: string;
  placeholder?: string;
  lang?: AppLang;
  ariaLabel?: string;
}

const CUSTOM_SENTINEL = '__custom__';

export const SelectWithCustom: React.FC<SelectWithCustomProps> = ({
  value,
  options,
  onChange,
  selectClassName = 'w-full px-2.5 py-2 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors',
  inputClassName = 'w-full px-3 py-1.5 text-xs font-mono bg-container border border-outline rounded-lg text-slate-100 focus:outline-none focus:border-sky-400 transition-colors',
  placeholder,
  lang = 'ru',
  ariaLabel,
}) => {
  const normalized: SelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
  const inOptions = normalized.some((o) => o.value === value);
  const [forceCustom, setForceCustom] = useState(false);
  const showCustom = forceCustom || !inOptions;

  return (
    <div className="space-y-1.5 min-w-0">
      <select
        aria-label={ariaLabel}
        value={showCustom ? CUSTOM_SENTINEL : value}
        onChange={(e) => {
          const picked = e.target.value;
          if (picked === CUSTOM_SENTINEL) {
            setForceCustom(true);
          } else {
            setForceCustom(false);
            onChange(picked);
          }
        }}
        className={selectClassName}
      >
        {normalized.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label ?? opt.value}
          </option>
        ))}
        <option value={CUSTOM_SENTINEL}>
          {tr(lang, 'Своё значение…', 'Custom value…')}
        </option>
      </select>
      {showCustom && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? tr(lang, 'Введите значение', 'Enter value')}
          className={inputClassName}
        />
      )}
    </div>
  );
};

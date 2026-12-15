import React from 'react';
import { tx } from '../../../i18n/translations';
import { Lang, LText } from '../../../types';

export interface FilterPillOption<T extends string> {
  id: T;
  label: LText;
  icon?: React.ReactNode;
}

interface FilterPillBarProps<T extends string> {
  options: FilterPillOption<T>[];
  value: T;
  onChange: (next: T) => void;
  lang: Lang;
  style?: React.CSSProperties;
}

export function FilterPillBar<T extends string>({
  options,
  value,
  onChange,
  lang,
  style,
}: FilterPillBarProps<T>) {
  return (
    <div className="filter-pills" style={style}>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`pill-filter ${value === opt.id ? 'active' : ''}`}
          onClick={() => onChange(opt.id)}
        >
          {opt.icon}
          {tx(opt.label, lang)}
        </button>
      ))}
    </div>
  );
}

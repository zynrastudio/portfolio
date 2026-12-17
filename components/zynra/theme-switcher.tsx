'use client';

import { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { applyTheme, readThemePref, THEME_EVENT, type ThemePref } from '@/lib/theme';

const options: { value: ThemePref; label: string; Icon: typeof Sun }[] = [
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export default function ThemeSwitcher() {
  const pref = useSyncExternalStore(subscribe, readThemePref, () => 'system' as ThemePref);

  return (
    <fieldset>
      <legend className="z-label">Theme</legend>
      <div className="mt-4 inline-flex border border-line">
        {options.map(({ value, label, Icon }) => (
          <label
            key={value}
            title={label}
            className={`relative grid h-9 w-9 cursor-pointer place-items-center transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-volt-text ${
              pref === value ? 'bg-ink-2 text-text-1' : 'text-text-3 hover:text-text-1'
            }`}
          >
            <input
              type="radio"
              name="theme"
              value={value}
              checked={pref === value}
              onChange={() => applyTheme(value)}
              className="sr-only"
            />
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

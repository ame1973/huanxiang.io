'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/content';

type Theme = 'green' | 'amber' | 'cyan';

export default function ThemeSwitcher({ locale }: { locale: Locale }) {
  const [theme, setTheme] = useState<Theme>('green');
  const [crt, setCrt] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('portal-theme') as Theme | null;
    if (saved && ['green', 'amber', 'cyan'].includes(saved)) {
      setTheme(saved);
      document.documentElement.dataset.theme = saved;
    }
    const crtOn = localStorage.getItem('portal-crt') !== 'off';
    setCrt(crtOn);
    document.body.classList.toggle('crt', crtOn);
  }, []);

  function pick(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem('portal-theme', next);
  }

  function toggleCrt() {
    const next = !crt;
    setCrt(next);
    document.body.classList.toggle('crt', next);
    localStorage.setItem('portal-crt', next ? 'on' : 'off');
  }

  const label = locale === 'en' ? 'Phosphor theme' : '磷光主題';
  return (
    <span className="theme-switcher" role="group" aria-label={label}>
      {(['green', 'amber', 'cyan'] as Theme[]).map((t) => (
        <button
          key={t}
          type="button"
          className={`theme-dot ${t}${theme === t ? ' active' : ''}`}
          aria-label={`${label}: ${t}`}
          aria-pressed={theme === t}
          onClick={() => pick(t)}
        />
      ))}
      <button
        type="button"
        className={`icon-btn crt-btn${crt ? ' active' : ''}`}
        aria-pressed={crt}
        aria-label={crt ? 'CRT on — click to turn off' : 'CRT off — click to turn on'}
        title={crt ? 'CRT on' : 'CRT off'}
        onClick={toggleCrt}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M7 8.5h10M7 11.5h10M7 14.5h6" strokeWidth="1.3" />
          <path d="M9 21h6M12 17v4" />
        </svg>
      </button>
    </span>
  );
}

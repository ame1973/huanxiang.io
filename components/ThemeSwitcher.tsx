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
      <button type="button" className="crt-toggle" aria-pressed={crt} onClick={toggleCrt}>
        CRT {crt ? 'on' : 'off'}
      </button>
    </span>
  );
}

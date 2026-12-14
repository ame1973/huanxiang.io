'use client';

import { useEffect } from 'react';
import type { Locale } from '@/lib/content';

/** Compact EN / ZH switch that remembers the manual choice; English stays the first-visit default. */
export default function LangLink({
  locale,
  href,
}: {
  locale: Locale;
  href: string;
  label?: string;
}) {
  const target: Locale = locale === 'en' ? 'zh-Hant' : 'en';

  useEffect(() => {
    if (locale === 'en' && localStorage.getItem('portal-lang') === 'zh-Hant') {
      window.location.replace('/zh-Hant/');
    }
  }, [locale]);

  return (
    <a
      className="lang-switch"
      href={href}
      hrefLang={target}
      aria-label={locale === 'en' ? '切換至繁體中文' : 'Switch to English'}
      title={locale === 'en' ? '繁體中文' : 'English'}
      onClick={() => localStorage.setItem('portal-lang', target)}
    >
      <span className={locale === 'en' ? 'active' : undefined}>EN</span>
      <span className="lang-sep" aria-hidden="true">|</span>
      <span className={locale === 'zh-Hant' ? 'active' : undefined}>ZH</span>
    </a>
  );
}

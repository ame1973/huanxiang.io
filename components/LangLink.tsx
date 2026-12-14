'use client';

import { useEffect } from 'react';
import type { Locale } from '@/lib/content';

/** Language switch that remembers the manual choice; English stays the first-visit default. */
export default function LangLink({
  locale,
  href,
  label,
}: {
  locale: Locale;
  href: string;
  label: string;
}) {
  const target: Locale = locale === 'en' ? 'zh-Hant' : 'en';

  useEffect(() => {
    if (locale === 'en' && localStorage.getItem('portal-lang') === 'zh-Hant') {
      window.location.replace('/zh-Hant/');
    }
  }, [locale]);

  return (
    <a
      className="lang"
      href={href}
      hrefLang={target}
      onClick={() => localStorage.setItem('portal-lang', target)}
    >
      {label}
    </a>
  );
}

'use client';

import { useState } from 'react';
import type { Locale } from '@/lib/content';

export default function CopyEmail({ locale }: { locale: Locale }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText('info@huanxiang.io');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.location.href = 'mailto:info@huanxiang.io';
        }
      }}
    >
      {copied
        ? locale === 'en'
          ? 'Copied ✓'
          : '已複製 ✓'
        : locale === 'en'
          ? 'Copy email'
          : '複製電郵'}
    </button>
  );
}

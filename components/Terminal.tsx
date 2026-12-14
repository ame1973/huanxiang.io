'use client';

import { useRef, useState } from 'react';
import type { Locale } from '@/lib/content';

const HELP: Record<Locale, string[]> = {
  en: [
    'available commands:',
    '  whoami          who is this',
    '  products        list products',
    '  open nexa       open Nexa Home',
    '  open eva        open EVA Archive',
    '  contact         how to reach me',
    '  lang zh | en    switch language',
    '  clear           clear output',
  ],
  'zh-Hant': [
    '可用指令：',
    '  whoami          這是誰',
    '  products        列出產品',
    '  open nexa       開啟 Nexa Home',
    '  open eva        開啟 EVA Archive',
    '  contact         聯絡方法',
    '  lang zh | en    切換語言',
    '  clear           清除輸出',
  ],
};

export default function Terminal({ locale }: { locale: Locale }) {
  const [lines, setLines] = useState<string[]>([
    locale === 'en' ? 'type "help" and press Enter' : '輸入 "help" 再按 Enter',
  ]);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  function run(raw: string) {
    const cmd = raw.trim().toLowerCase();
    const out: string[] = [`$ ${raw.trim()}`];
    if (!cmd) return;
    if (cmd === 'clear') {
      setLines([]);
      return;
    }
    if (cmd === 'help') out.push(...HELP[locale]);
    else if (cmd === 'whoami') out.push('HuanXiang / Jimmy');
    else if (cmd === 'products' || cmd === 'ls' || cmd === 'ls ~/products')
      out.push('nexa-home    eva-archive');
    else if (cmd === 'open nexa' || cmd === 'nexa') {
      out.push('opening nexa.huanxiang.io …');
      window.open('https://nexa.huanxiang.io', '_blank', 'noopener');
    } else if (cmd === 'open eva' || cmd === 'eva') {
      out.push('opening eva.huanxiang.io …');
      window.open('https://eva.huanxiang.io', '_blank', 'noopener');
    } else if (cmd === 'contact') out.push('github.com/ame1973 · info@huanxiang.io');
    else if (cmd === 'lang zh' || cmd === 'lang zh-hant') {
      localStorage.setItem('portal-lang', 'zh-Hant');
      window.location.href = '/zh-Hant/';
      return;
    } else if (cmd === 'lang en') {
      localStorage.setItem('portal-lang', 'en');
      window.location.href = '/';
      return;
    } else if (cmd === 'sudo make me a sandwich') out.push('permission denied: nice try.');
    else out.push(`command not found: ${cmd} — try "help"`);
    setLines((prev) => [...prev, ...out].slice(-30));
  }

  return (
    <div className="interactive-terminal" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-output" role="log" aria-live="polite">
        {lines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
          setValue('');
        }}
      >
        <label className="sr-only" htmlFor="terminal-input">
          {locale === 'en' ? 'Terminal command' : '終端機指令'}
        </label>
        <span className="sigil" aria-hidden="true">
          $
        </span>
        <input
          id="terminal-input"
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="help"
        />
      </form>
    </div>
  );
}

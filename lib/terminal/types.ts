import type { Locale } from '@/lib/content';
import type { Node } from '@/lib/terminal-fs';

/**
 * Everything a command handler may touch. React state stays in Terminal.tsx
 * and is exposed only through these fields/callbacks, so handlers are
 * framework-free and independently testable.
 *
 * Return value: `true`/`false` for success (drives `&&` / `||`), or a string
 * to change the working directory (used by `cd`).
 */
export interface CommandContext {
  cmd: string;
  args: string[];
  flags: string;
  argPath: string;
  zh: boolean;
  locale: Locale;
  cwd: string;
  fs: Node;
  out: string[];
  stdin?: string[];
  piped?: boolean;
  ok: boolean;
  clear?: boolean;
  historyList: string[];
  bootTime: number;
  prevCwd: string;
  nodeAt: (path: string) => Node | null;
  noSuch: (path: string) => void;
  appendLines: (lines: string[]) => void;
  setEgg: (egg: 'sl' | 'nyancat' | null) => void;
  launchGame: (game: 'snake' | 'tetris' | '2048', options?: Record<string, string>) => void;
  /** Schedule async output; terminal stays busy until it fires or Ctrl+C. */
  schedule: (fn: () => void, ms: number) => void;
  /** Track a promise (e.g. fetch); terminal stays busy until it settles. */
  trackAsync: (p: Promise<unknown>) => void;
  startYes: (word: string) => void;
  showAtField: () => void;
  showHackWarning: () => void;
}

export type CommandHandler = (ctx: CommandContext) => boolean | string;

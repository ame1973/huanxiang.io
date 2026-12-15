/**
 * Command registry — the extension point for new terminal commands.
 *
 * To add a command:
 * 1. Write a handler here (or in a sibling module) and add it to `registry`.
 * 2. Add its name to COMMANDS in lib/terminal-fs.ts (Tab completion + /usr/bin).
 * 3. Easter eggs also go in EGG_COMMANDS so they appear in /usr/games.
 *
 * Handlers receive a context and push output lines; return false to signal
 * failure for `&&` / `||` chaining. Anything needing React state goes
 * through ctx callbacks — handlers stay framework-free.
 */
export interface CommandContext {
  args: string[];
  flags: string;
  zh: boolean;
  out: string[];
  appendLines: (lines: string[]) => void;
  launchGame: (game: 'snake' | 'tetris') => void;
}

export type CommandHandler = (ctx: CommandContext) => boolean;

function cal(ctx: CommandContext): boolean {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const title = first.toLocaleDateString(ctx.zh ? 'zh-HK' : 'en-US', {
    month: 'long',
    year: 'numeric',
  });
  ctx.out.push(title.padStart(Math.floor((20 + title.length) / 2)));
  ctx.out.push('Su Mo Tu We Th Fr Sa');
  let line = '   '.repeat(first.getDay());
  for (let d = 1; d <= days; d += 1) {
    const cell = d === now.getDate() ? `[${String(d).padStart(2)}]` : ` ${String(d).padStart(2)} `;
    line += cell;
    if ((first.getDay() + d) % 7 === 0) {
      ctx.out.push(line.trimEnd());
      line = '';
    }
  }
  if (line.trim()) ctx.out.push(line.trimEnd());
  return true;
}

export const registry: Record<string, CommandHandler> = {
  cal,
  snake: (ctx) => {
    ctx.out.push(ctx.zh ? '貪食蛇啟動。方向鍵移動，Esc 退出。' : 'snake. arrow keys to move, Esc to quit.');
    ctx.launchGame('snake');
    return true;
  },
  tetris: (ctx) => {
    ctx.out.push(ctx.zh ? '俄羅斯方塊啟動。←→ 移動，↑ 旋轉，↓ 加速，Esc 退出。' : 'tetris. ←→ move, ↑ rotate, ↓ drop, Esc to quit.');
    ctx.launchGame('tetris');
    return true;
  },
};

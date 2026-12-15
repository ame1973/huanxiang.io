import { coreCommands } from './core';
import { eggsCommands } from './eggs';
import { systemCommands } from './system';
import type { CommandHandler } from './types';

export type { CommandContext, CommandHandler } from './types';

/**
 * Command registry — the single dispatch table for the terminal.
 *
 * To add a command:
 * 1. Write a handler in core.ts / system.ts / eggs.ts (or a new module)
 *    and add it to that module's map.
 * 2. Add its name to COMMANDS in lib/terminal-fs.ts (Tab completion + /usr/bin).
 * 3. Easter eggs also go in EGG_COMMANDS so they appear in /usr/games.
 */
const cal: CommandHandler = (ctx) => {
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
    line += d === now.getDate() ? `[${String(d).padStart(2)}]` : ` ${String(d).padStart(2)} `;
    if ((first.getDay() + d) % 7 === 0) {
      ctx.out.push(line.trimEnd());
      line = '';
    }
  }
  if (line.trim()) ctx.out.push(line.trimEnd());
  return true;
};

export const registry: Record<string, CommandHandler> = {
  ...coreCommands,
  ...systemCommands,
  ...eggsCommands,
  cal,
  snake: gameCommand('snake'),
  tetris: gameCommand('tetris'),
  '2048': gameCommand('2048'),
};

function gameCommand(game: 'snake' | 'tetris' | '2048'): CommandHandler {
  return (ctx) => {
    const help = {
      snake: [
        'usage: snake [--speed <ms>]',
        '  --speed <ms>   tick interval, 40-300 (default 130, lower = faster)',
        ctx.zh ? '  方向鍵移動，R 重開，Esc 退出' : '  arrow keys to move, R restart, Esc quit',
      ],
      tetris: [
        'usage: tetris [--level <1-15>]',
        '  --level <n>    starting level (default 1)',
        ctx.zh ? '  ←→ 移動，↑ 旋轉，↓ 加速，空白硬降，R 重開，Esc 退出' : '  ←→ move, ↑ rotate, ↓ soft drop, space hard drop, R restart, Esc quit',
      ],
      '2048': [
        'usage: 2048',
        ctx.zh ? '  方向鍵／WASD／滑動合併數字，Esc 退出' : '  arrow keys / WASD / swipe to merge, Esc quit',
      ],
    }[game];
    if (ctx.args.includes('--help') || ctx.args.includes('-h')) {
      ctx.out.push(...help);
      return true;
    }
    const options: Record<string, string> = {};
    for (let i = 0; i < ctx.args.length; i += 1) {
      const m = ctx.args[i].match(/^--(\w+)(?:=(.+))?$/);
      if (m) options[m[1]] = m[2] ?? ctx.args[i + 1] ?? '';
    }
    ctx.out.push(ctx.zh ? `${game} 啟動。--help 睇選項，Esc 退出。` : `${game}. --help for options, Esc to quit.`);
    ctx.launchGame(game, options);
    return true;
  };
}

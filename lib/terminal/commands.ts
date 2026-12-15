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
  snake: (ctx) => {
    ctx.out.push(ctx.zh ? '貪食蛇啟動。方向鍵移動，Esc 退出。' : 'snake. arrow keys to move, Esc to quit.');
    ctx.launchGame('snake');
    return true;
  },
  '2048': (ctx) => {
    ctx.out.push(ctx.zh ? '2048 啟動。方向鍵／WASD 合併數字，Esc 退出。' : '2048. arrow keys / WASD to merge, Esc to quit.');
    ctx.launchGame('2048');
    return true;
  },
  tetris: (ctx) => {
    ctx.out.push(ctx.zh ? '俄羅斯方塊啟動。←→ 移動，↑ 旋轉，↓ 加速，Esc 退出。' : 'tetris. ←→ move, ↑ rotate, ↓ drop, Esc to quit.');
    ctx.launchGame('tetris');
    return true;
  },
};

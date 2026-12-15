import { coreCommands } from './core';
import { eggsCommands } from './eggs';
import { systemCommands } from './system';
import type { CommandHandler } from './types';
import { gameHelp, parseGameOptions, type GameName } from './game-help';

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

function gameCommand(game: GameName): CommandHandler {
  return (ctx) => {
    if (ctx.args.includes('--help') || ctx.args.includes('-h')) {
      ctx.out.push(...gameHelp(game, ctx.zh));
      return true;
    }
    const parsed = parseGameOptions(game, ctx.args);
    if (!parsed.ok) {
      ctx.ok = false;
      ctx.out.push(
        ctx.zh ? `${game}: 無效選項「${parsed.bad}」` : `${game}: invalid option '${parsed.bad}'`,
        ...gameHelp(game, ctx.zh),
      );
      return true;
    }
    ctx.out.push(ctx.zh ? `${game} 啟動。--help 睇選項，Esc 退出。` : `${game}. --help for options, Esc to quit.`);
    ctx.launchGame(game, parsed.options);
    return true;
  };
}

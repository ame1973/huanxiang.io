export type GameName = 'snake' | 'tetris' | '2048';

/** Numeric options each game accepts: name -> [min, max]. */
export const GAME_OPTION_SPECS: Record<GameName, Record<string, [number, number]>> = {
  snake: { speed: [40, 300] },
  tetris: { level: [1, 15] },
  '2048': {},
};

export function gameHelp(game: GameName, zh: boolean): string[] {
  return {
    snake: [
      'usage: snake [--speed <ms>]',
      '  --speed <ms>   tick interval, 40-300 (default 130, lower = faster)',
      zh ? '  方向鍵移動，R 重開，Esc 退出' : '  arrow keys to move, R restart, Esc quit',
    ],
    tetris: [
      'usage: tetris [--level <1-15>]',
      '  --level <n>    starting level (default 1)',
      zh
        ? '  ←→ 移動，↑ 旋轉，↓ 加速，空白硬降，R 重開，Esc 退出'
        : '  ←→ move, ↑ rotate, ↓ soft drop, space hard drop, R restart, Esc quit',
    ],
    '2048': [
      'usage: 2048',
      zh ? '  方向鍵／WASD／滑動合併數字，Esc 退出' : '  arrow keys / WASD / swipe to merge, Esc quit',
    ],
  }[game];
}

/**
 * Parse game options strictly: unknown flags, missing values, non-integers
 * and out-of-range values are errors instead of silently launching.
 */
export function parseGameOptions(
  game: GameName,
  args: string[],
): { ok: true; options: Record<string, string> } | { ok: false; bad: string } {
  const spec = GAME_OPTION_SPECS[game];
  const options: Record<string, string> = {};
  for (let i = 0; i < args.length; i += 1) {
    const m = args[i].match(/^--(\w+)(?:=(.+))?$/);
    if (!m || !(m[1] in spec)) return { ok: false, bad: args[i] };
    const value = m[2] ?? args[i + 1];
    if (value === undefined || value.startsWith('-')) return { ok: false, bad: args[i] };
    if (m[2] === undefined) i += 1;
    const n = Number(value);
    const [min, max] = spec[m[1]];
    if (!Number.isInteger(n) || n < min || n > max) return { ok: false, bad: `${args[i - (m[2] === undefined ? 1 : 0)]} ${value}`.trim() };
    options[m[1]] = value;
  }
  return { ok: true, options };
}

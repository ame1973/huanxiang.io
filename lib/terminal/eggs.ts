import type { CommandHandler } from './types';
import { BUILTINS, COMMANDS, HOME, bannerText, displayPath, lookup, resolve, type Node } from '@/lib/terminal-fs';
import { content } from '@/lib/content';

const sl: CommandHandler = (ctx) => {
  ctx.out.push(ctx.zh ? '你係咪想打 ls？火車嚟喇。' : 'you meant ls. here comes the train.');
  ctx.setEgg('sl');
  setTimeout(() => ctx.setEgg(null), 4200);
  return true;
};

const cmatrix: CommandHandler = (ctx) => {
  ctx.out.push('wake up, neo…');
  window.dispatchEvent(new Event('portal-matrix'));
  return true;
};

const nyancat: CommandHandler = (ctx) => {
  ctx.out.push('nyan nyan nyan…');
  ctx.setEgg('nyancat');
  setTimeout(() => ctx.setEgg(null), 4200);
  return true;
};

const hack: CommandHandler = (ctx) => {
  const steps = [
  'target: huanxiang.io (127.0.0.1)',
  '[#---------] 10% scanning ports… 22, 80, 443 open',
  '[###-------] 30% fingerprinting… nginx / next.js',
  '[#####-----] 50% bypassing firewall…',
  '[#######---] 70% cracking password… hunter2?',
  '[########--] 85% escalating privileges…',
  '[#########-] 95% injecting payload…',
  '[##########] 100% …',
  'ACCESS DENIED. AT Field detected. nice try.',
  ];
  ctx.out.push('initialising hack sequence…');
  steps.forEach((line, i) => {
  ctx.schedule(() => ctx.appendLines([line]), 550 * (i + 1));
  });
  return true;
};

const coffee: CommandHandler = (ctx) => {
  ctx.out.push(
  '      ( (',
  '       ) )',
  '    ._______.',
  '    |       |]',
  '    \\       /',
  "     '-----'",
  ctx.zh ? '咖啡沖好。繼續寫 code。' : 'coffee ready. back to code.',
  );
  return true;
};

const theme: CommandHandler = (ctx) => {
  const name = (ctx.args[0] ?? '').toLowerCase();
  if (['green', 'amber', 'cyan'].includes(name)) {
  document.documentElement.dataset.theme = name;
  localStorage.setItem('portal-theme', name);
  ctx.out.push(`theme: ${name}`);
  } else ctx.out.push('usage: theme green | amber | cyan');
  return true;
};

const fortyTwo: CommandHandler = (ctx) => {
  ctx.out.push('42', ctx.zh ? '生命、宇宙同一切嘅終極答案。' : 'the answer to life, the universe, and everything.');
  return true;
};

const weather: CommandHandler = (ctx) => {
  ctx.out.push(ctx.zh ? '查詢香港天氣中…' : 'fetching Hong Kong weather…');
  fetch('https://api.open-meteo.com/v1/forecast?latitude=22.32&longitude=114.17&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FHong_Kong')
  .then((r) => r.json())
  .then((d) => {
    const c = d.current;
    ctx.appendLines([
      'Hong Kong — ' + c.time.replace('T', ' '),
      `temp ${c.temperature_2m}°C · humidity ${c.relative_humidity_2m}% · wind ${c.wind_speed_10m} km/h`,
    ]);
  })
  .catch(() => ctx.appendLines([ctx.zh ? '天氣查詢失敗。' : 'weather lookup failed.']));
  return true;
};

const banner: CommandHandler = (ctx) => {
  const text = (ctx.args.join(' ') || 'HUANXIANG').toUpperCase();
  ctx.out.push(...bannerText(text));
  return true;
};

const yes: CommandHandler = (ctx) => {
  const word = ctx.args.join(' ') || 'y';
  if (ctx.piped) {
    // yes | head -n 3: finite output for the pipe, no interval.
    for (let i = 0; i < 80; i++) ctx.out.push(word);
  } else ctx.startYes(word);
  return true;
};

const telnet: CommandHandler = (ctx) => {
  const host = ctx.args[0] ?? 'eva.huanxiang.io';
  const steps = [`Trying ${host}…`, `Connected to ${host}.`, "Escape character is '^]'.", ctx.zh ? '對方冇回應。AT Field 擋住咗。' : 'no response. blocked by AT Field.', 'Connection closed by foreign host.'];
  steps.forEach((line, i) => ctx.schedule(() => ctx.appendLines([line]), 500 * (i + 1)));
  return true;
};

const eva: CommandHandler = (ctx) => {
  ctx.out.push(
  'AT FIELD — 展開',
  '        .-=========-.',
  '      /  .-=======-.  \\',
  '     |  /  .-===-.  \\  |',
  '     | |  |  EVA  |  | |',
  '     |  \\  .-===-.  /  |',
  '      \\  .-=======-.  /',
  '        .-=========-.',
  ctx.zh ? '絕對領域，拒絕一切。' : 'absolute territory. nothing gets through.',
  );
  if (!ctx.piped) ctx.showAtField();
  return true;
};

export const eggsCommands: Record<string, CommandHandler> = {
  'sl': sl,
  'cmatrix': cmatrix,
  'nyancat': nyancat,
  'hack': hack,
  'coffee': coffee,
  'brew': coffee,
  'theme': theme,
  '42': fortyTwo,
  'weather': weather,
  'banner': banner,
  'figlet': banner,
  'yes': yes,
  'telnet': telnet,
  'eva': eva,
};

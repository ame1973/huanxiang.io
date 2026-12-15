import type { CommandHandler } from './types';
import { BUILTINS, COMMANDS, HOME, bannerText, displayPath, lookup, resolve, type Node } from '@/lib/terminal-fs';
import { content } from '@/lib/content';
import { gameHelp, type GameName } from './game-help';
import { manPage } from './man';

const help: CommandHandler = (ctx) => {
  ctx.out.push(
    ctx.zh ? '可用指令（唯讀模擬）：' : 'available commands (read-only simulation):',
    '  ls [-la] [path]     cd <path>        pwd',
    '  cat <file>          head/tail <file> tree [path]',
    '  find [path]         grep <text> <file>',
    '  wc/file/stat/du <path>               df',
    '  whoami  hostname  uname -a  date  uptime  id  env  ps  free',
    '  echo <text>         history          clear',
    '  open <name>         ./visit  ./github   (in a product dir)',
    '  lang ctx.zh|en          reboot           contact',
    '  cd -                cat README.md | grep Go',
    ctx.zh ? '  ls /usr/games             ← 彩蛋住喺呢度' : '  ls /usr/games             ← easter eggs live here',
    ctx.zh ? '提示：Tab 補全，↑↓ 翻歷史，Ctrl+L 清屏，支援 | ; && ||' : 'tips: Tab completes, ↑↓ history, Ctrl+L clears; | ; && || work',
  );
  return true;
};

const man: CommandHandler = (ctx) => {
  if (!ctx.args[0]) { ctx.out.push('What manual page do you want?'); return true; }
  ctx.out.push(...manPage(ctx.args[0], ctx.zh));
  return true;
};

const pwd: CommandHandler = (ctx) => {
  ctx.out.push(ctx.cwd);
  return true;
};

const cd: CommandHandler = (ctx) => {
  const dest = ctx.args[0] === '-' ? ctx.prevCwd : resolve(ctx.cwd, ctx.args[0] || '~');
  const node = lookup(ctx.fs, dest);
  if (!node) { ctx.ok = false; ctx.out.push(`bash: cd: ${ctx.args[0]}: No such file or directory`); }
  else if (node.type !== 'dir') { ctx.ok = false; ctx.out.push(`bash: cd: ${ctx.args[0]}: Not a directory`); }
  else {
  ctx.prevCwd = ctx.cwd;
  if (ctx.args[0] === '-') ctx.out.push(dest);
  return dest;
  }
  return true;
};

const ls: CommandHandler = (ctx) => {
  const node = ctx.argPath ? ctx.nodeAt(ctx.argPath) : lookup(ctx.fs, ctx.cwd);
  if (!node) { ctx.noSuch(ctx.argPath); return true; }
  if (node.type !== 'dir') { ctx.out.push(ctx.argPath); return true; }
  const names = Object.keys(node.children).filter((n) => ctx.flags.includes('a') || !n.startsWith('.')).sort();
  if (ctx.flags.includes('l')) {
  ctx.out.push(`total ${names.length}`);
  for (const name of names) {
    const child = node.children[name];
    const perm = child.type === 'dir' ? 'drwxr-xr-x' : child.type === 'exec' ? '-rwxr-xr-x' : '-rw-r--r--';
    const size = child.type === 'file' ? child.body.length : 4096;
    ctx.out.push(`${perm} 1 huanxiang huanxiang ${String(size).padStart(6)} ${new Date().toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })} ${name}${child.type === 'dir' ? '/' : child.type === 'exec' ? '*' : ''}`);
  }
  } else {
  ctx.out.push(names.map((n) => {
    const child = node.children[n];
    return child.type === 'dir' ? `${n}/` : child.type === 'exec' ? `${n}*` : n;
  }).join('    ') || '(empty)');
  }
  return true;
};

const cat: CommandHandler = (ctx) => {
  if (!ctx.args.length) {
  if (ctx.stdin) ctx.out.push(...ctx.stdin);
  else { ctx.ok = false; ctx.out.push(ctx.zh ? '用法：cat <檔案>' : 'usage: cat <file>'); }
  return true;
  }
  for (const a of ctx.args) {
  const node = ctx.nodeAt(a);
  if (!node) ctx.noSuch(a);
  else if (node.type === 'dir') { ctx.ok = false; ctx.out.push(`cat: ${a}: Is a directory`); }
  else if (node.type === 'exec') { ctx.ok = false; ctx.out.push(`cat: ${a}: ${ctx.zh ? '呢個係可執行檔，直接打 ./' + a.split('/').pop() : 'executable — run ./' + a.split('/').pop()}`); }
  else ctx.out.push(...node.body.split('\n'));
  }
  return true;
};

const head: CommandHandler = (ctx) => {
  let count = 10;
  const rest: string[] = [];
  for (let i = 0; i < ctx.args.length; i++) {
  if (ctx.args[i] === '-n' && ctx.args[i + 1]) { count = Math.max(0, parseInt(ctx.args[++i], 10) || 0); }
  else if (/^-\d+$/.test(ctx.args[i])) count = parseInt(ctx.args[i].slice(1), 10);
  else rest.push(ctx.args[i]);
  }
  let all: string[] | null = null;
  if (rest[0]) {
  const node = ctx.nodeAt(rest[0]);
  if (!node || node.type !== 'file') { ctx.noSuch(rest[0]); return true; }
  all = node.body.split('\n');
  } else if (ctx.stdin) all = ctx.stdin;
  if (!all) { ctx.ok = false; ctx.out.push(ctx.zh ? `用法：${ctx.cmd} [-n N] <檔案>` : `usage: ${ctx.cmd} [-n N] <file>`); return true; }
  ctx.out.push(...(ctx.cmd === 'head' ? all.slice(0, count) : count === 0 ? [] : all.slice(-count)));
  return true;
};

const tree: CommandHandler = (ctx) => {
  const base = ctx.argPath ? resolve(ctx.cwd, ctx.argPath) : ctx.cwd;
  const node = lookup(ctx.fs, base);
  if (!node || node.type !== 'dir') { ctx.noSuch(ctx.argPath); return true; }
  ctx.out.push(displayPath(base));
  const walk = (n: Node, prefix: string) => {
  if (n.type !== 'dir') return;
  // Like real tree: dotfiles stay hidden unless -a.
  const names = Object.keys(n.children).filter((name) => ctx.flags.includes('a') || !name.startsWith('.')).sort();
  names.forEach((name, i) => {
    const last = i === names.length - 1;
    const child = n.children[name];
    ctx.out.push(`${prefix}${last ? '└── ' : '├── '}${name}${child.type === 'dir' ? '/' : child.type === 'exec' ? '*' : ''}`);
    walk(child, prefix + (last ? '    ' : '│   '));
  });
  };
  walk(node, '');
  return true;
};

const find: CommandHandler = (ctx) => {
  const nameIdx = ctx.args.indexOf('-name');
  const pattern = nameIdx >= 0 ? (ctx.args[nameIdx + 1] ?? '') : '';
  const startPath = ctx.args.find((a, i) => !a.startsWith('-') && i !== nameIdx + 1) ?? '';
  const base = startPath ? resolve(ctx.cwd, startPath) : ctx.cwd;
  const node = lookup(ctx.fs, base);
  if (!node) { ctx.noSuch(startPath); return true; }
  const re = pattern ? new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : null;
  const walk = (n: Node, p: string) => {
  if (!re || re.test(p.split('/').pop() ?? '')) ctx.out.push(p);
  if (n.type === 'dir') for (const name of Object.keys(n.children).sort()) walk(n.children[name], `${p}/${name}`);
  };
  walk(node, displayPath(base));
  return true;
};

const grep: CommandHandler = (ctx) => {
  const gflags = ctx.args.filter((a) => a.startsWith('-')).join('');
  const [pattern, file] = ctx.args.filter((a) => !a.startsWith('-'));
  if (!pattern) { ctx.ok = false; ctx.out.push(ctx.zh ? '用法：grep [-inr] <文字> [檔案]' : 'usage: grep [-inr] <text> [file]'); return true; }
  const match = (l: string) => gflags.includes('i') ? l.toLowerCase().includes(pattern.toLowerCase()) : l.includes(pattern);
  const hits: string[] = [];
  const scan = (lines: string[], prefix: string) =>
  lines.forEach((l, i) => { if (match(l)) hits.push(`${prefix}${gflags.includes('n') ? `${i + 1}:` : ''}${l}`); });
  if (file) {
  const node = ctx.nodeAt(file);
  if (!node) { ctx.noSuch(file); return true; }
  if (node.type === 'file') scan(node.body.split('\n'), '');
  else if (node.type === 'dir' && gflags.includes('r')) {
    const walk = (n: Node, p: string) => {
      if (n.type === 'file') scan(n.body.split('\n'), `${p}:`);
      else if (n.type === 'dir') for (const name of Object.keys(n.children).sort()) walk(n.children[name], `${p}/${name}`);
    };
    walk(node, file.replace(/\/$/, ''));
  } else { ctx.ok = false; ctx.out.push(`grep: ${file}: Is a directory`); return true; }
  } else if (ctx.stdin) scan(ctx.stdin, '');
  else { ctx.ok = false; ctx.out.push(ctx.zh ? '用法：grep [-inr] <文字> [檔案]' : 'usage: grep [-inr] <text> [file]'); return true; }
  if (!hits.length) ctx.ok = false;
  ctx.out.push(...(hits.length ? hits : [ctx.zh ? '（冇結果）' : '(no matches)']));
  return true;
};

const wc: CommandHandler = (ctx) => {
  if (!ctx.argPath && ctx.stdin) {
  const text = ctx.stdin.join('\n');
  ctx.out.push(` ${ctx.stdin.length} ${text.split(/\s+/).filter(Boolean).length} ${text.length}`);
  return true;
  }
  const node = ctx.argPath ? ctx.nodeAt(ctx.argPath) : null;
  if (!node || node.type !== 'file') { ctx.noSuch(ctx.argPath); return true; }
  ctx.out.push(` ${node.body.split('\n').length} ${node.body.split(/\s+/).filter(Boolean).length} ${node.body.length} ${ctx.argPath}`);
  return true;
};

const sort: CommandHandler = (ctx) => {
  let lines: string[] | null = null;
  if (ctx.argPath) {
  const node = ctx.nodeAt(ctx.argPath);
  if (!node || node.type !== 'file') { ctx.noSuch(ctx.argPath); return true; }
  lines = node.body.split('\n');
  } else if (ctx.stdin) lines = [...ctx.stdin];
  if (!lines) { ctx.ok = false; ctx.out.push(ctx.zh ? `用法：${ctx.cmd} <檔案>` : `usage: ${ctx.cmd} <file>`); return true; }
  ctx.out.push(...(ctx.cmd === 'sort' ? lines.sort() : lines.filter((l, i) => i === 0 || l !== lines![i - 1])));
  return true;
};

const file: CommandHandler = (ctx) => {
  const node = ctx.argPath ? ctx.nodeAt(ctx.argPath) : null;
  if (!node) { ctx.noSuch(ctx.argPath); return true; }
  ctx.out.push(`${ctx.argPath}: ${node.type === 'dir' ? 'directory' : node.type === 'exec' ? 'executable, opens ' + node.label : 'ASCII text'}`);
  return true;
};

const stat: CommandHandler = (ctx) => {
  const node = ctx.argPath ? ctx.nodeAt(ctx.argPath) : lookup(ctx.fs, ctx.cwd);
  if (!node) { ctx.noSuch(ctx.argPath); return true; }
  ctx.out.push(`  File: ${ctx.argPath || displayPath(ctx.cwd)}`, `  Size: ${node.type === 'file' ? node.body.length : 4096}  ${node.type === 'dir' ? 'directory' : node.type}`, 'Access: (0755/drwxr-xr-x)  Uid: (1000/huanxiang)');
  return true;
};

const du: CommandHandler = (ctx) => {
  const node = ctx.argPath ? ctx.nodeAt(ctx.argPath) : lookup(ctx.fs, ctx.cwd);
  if (!node) { ctx.noSuch(ctx.argPath); return true; }
  const size = (n: Node): number => n.type === 'file' ? n.body.length : n.type === 'dir' ? Object.values(n.children).reduce((s, c) => s + size(c), 0) : 128;
  ctx.out.push(`${Math.max(4, Math.ceil(size(node) / 1024))}K\t${ctx.argPath || displayPath(ctx.cwd)}`);
  return true;
};

const df: CommandHandler = (ctx) => {
  ctx.out.push('Filesystem      Size  Used Avail Use% Mounted on', '/dev/portal      20G  3.1G   16G  17% /');
  return true;
};

export const coreCommands: Record<string, CommandHandler> = {
  'help': help,
  'man': man,
  'pwd': pwd,
  'cd': cd,
  'ls': ls,
  'cat': cat,
  'head': head,
  'tail': head,
  'tree': tree,
  'find': find,
  'grep': grep,
  'wc': wc,
  'sort': sort,
  'uniq': sort,
  'file': file,
  'stat': stat,
  'du': du,
  'df': df,
};

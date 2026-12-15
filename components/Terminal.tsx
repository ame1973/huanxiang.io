'use client';

import { useEffect, useRef, useState } from 'react';
import { content, type Locale } from '@/lib/content';

type Node =
  | { type: 'dir'; children: Record<string, Node> }
  | { type: 'file'; body: string }
  | { type: 'exec'; url: string; label: string };

const HOME = '/home/huanxiang';

function buildFs(locale: Locale): Node {
  const t = content[locale];
  const productDir = (p: (typeof t.products)[number]): Node => ({
    type: 'dir',
    children: {
      'README.md': {
        type: 'file',
        body: [
          `# ${p.name}`,
          '',
          p.summary,
          '',
          p.description,
          '',
          ...p.features.map((f) => `- ${f}`),
          '',
          `site:   ${p.site}`,
          `source: ${p.repo}`,
          '',
          locale === 'en'
            ? 'run ./visit to open the site, ./github for the source.'
            : '執行 ./visit 開啟網站，./github 睇原始碼。',
        ].join('\n'),
      },
      visit: { type: 'exec', url: p.site, label: p.site.replace('https://', '') },
      github: { type: 'exec', url: p.repo, label: 'github.com' },
    },
  });

  const inDev: Record<string, Node> = {};
  for (const p of t.inDevProjects) {
    inDev[p.dir.replace('./', '')] = {
      type: 'dir',
      children: {
        'README.md': {
          type: 'file',
          body: `# ${p.name}\n\n${p.blurb}\n\nstatus: ${t.inDevStatus}\nsource: ${p.repo}\n\n${locale === 'en' ? 'run ./github to peek at the code.' : '執行 ./github 睇住原始碼先。'}`,
        },
        github: { type: 'exec', url: p.repo, label: 'github.com' },
      },
    };
  }

  return {
    type: 'dir',
    children: {
      home: {
        type: 'dir',
        children: {
          huanxiang: {
            type: 'dir',
            children: {
              'about.md': {
                type: 'file',
                body: `# HuanXiang / Jimmy\n\n${t.tagline}\n\n${t.intro}`,
              },
              '.secret': {
                type: 'file',
                body: locale === 'en'
                  ? 'you found it.\n\nthere is no spoon.\n— also try: sl, cmatrix, nyancat, hack, eva'
                  : '俾你搵到。\n\nthere is no spoon.\n— 另外試下：sl、cmatrix、nyancat、hack、eva',
              },
              'contact.txt': {
                type: 'file',
                body: 'github: https://github.com/ame1973\nemail:  info@huanxiang.io\nweb:    https://huanxiang.io',
              },
              products: {
                type: 'dir',
                children: {
                  'nexa-home': productDir(t.products[0]),
                  'eva-archive': productDir(t.products[1]),
                  ...inDev,
                },
              },
            },
          },
        },
      },
      bin: {
        type: 'dir',
        children: Object.fromEntries(
          ['sl', 'cmatrix', 'nyancat', 'hack', 'coffee', 'eva', 'reboot'].map((name) => [
            name,
            { type: 'exec', url: '', label: name } as Node,
          ]),
        ),
      },
      etc: {
        type: 'dir',
        children: {
          hostname: { type: 'file', body: 'huanxiang.io' },
          motd: {
            type: 'file',
            body:
              locale === 'en'
                ? 'welcome. try: cd products/nexa-home && cat README.md'
                : '歡迎。試下：cd products/nexa-home && cat README.md',
          },
        },
      },
    },
  };
}

function resolve(cwd: string, path: string): string {
  let parts: string[];
  if (!path || path === '~') return HOME;
  if (path.startsWith('~/')) parts = [...HOME.split('/'), ...path.slice(2).split('/')];
  else if (path.startsWith('/')) parts = path.split('/');
  else parts = [...cwd.split('/'), ...path.split('/')];
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return '/' + out.join('/');
}

function lookup(fs: Node, path: string): Node | null {
  let node: Node = fs;
  for (const part of path.split('/').filter(Boolean)) {
    if (node.type !== 'dir' || !(part in node.children)) return null;
    node = node.children[part];
  }
  return node;
}

function displayPath(cwd: string): string {
  return cwd === HOME ? '~' : cwd.startsWith(HOME + '/') ? '~' + cwd.slice(HOME.length) : cwd;
}

const TRAIN = String.raw`
      ====        ________                ___________
  _D _|  |_______/        \__I_I_____===__|_________|
   |(_)---  |   H\________/ |   |        =|___ ___|
   /     |  |   H  |  |     |   |         ||_| |_||
  |      |  |   H  |__--------------------| [___] |
  | ________|___H__/__|_____/[][]~\_______|       |
  |/ |   |-----------I_____I [][] []  D   |=======|__
__/ =| o |=-~~\  /~~\  /~~\  /~~\ ____Y___________|__
 |/-=|___|=    ||    ||    ||    |_____/~\___/
  \_/      \O=====O=====O=====O_/      \_/
`;

const NYANCAT = String.raw`
  +      o     +              o
    +             o     +       +
  o          +           o
      +        o  +        +
   /\_/\  +       o      +
  ( o.o )   ~ ~ ~ ~ ~ ~
   > ^ <  ~ ~ ~ ~ ~ ~ ~
  /|   |\   ~ ~ ~ ~ ~ ~
 (_|   |_)    nyan~
`;

const GLYPHS: Record<string, string[]> = {
  A: [' ### ', '#   #', '#####', '#   #', '#   #'], B: ['#### ', '#   #', '#### ', '#   #', '#### '],
  C: [' ####', '#    ', '#    ', '#    ', ' ####'], D: ['#### ', '#   #', '#   #', '#   #', '#### '],
  E: ['#####', '#    ', '#### ', '#    ', '#####'], F: ['#####', '#    ', '#### ', '#    ', '#    '],
  G: [' ####', '#    ', '#  ##', '#   #', ' ####'], H: ['#   #', '#   #', '#####', '#   #', '#   #'],
  I: ['#####', '  #  ', '  #  ', '  #  ', '#####'], J: ['#####', '    #', '    #', '#   #', ' ### '],
  K: ['#   #', '#  # ', '###  ', '#  # ', '#   #'], L: ['#    ', '#    ', '#    ', '#    ', '#####'],
  M: ['#   #', '## ##', '# # #', '#   #', '#   #'], N: ['#   #', '##  #', '# # #', '#  ##', '#   #'],
  O: [' ### ', '#   #', '#   #', '#   #', ' ### '], P: ['#### ', '#   #', '#### ', '#    ', '#    '],
  Q: [' ### ', '#   #', '# # #', '#  # ', ' ## #'], R: ['#### ', '#   #', '#### ', '#  # ', '#   #'],
  S: [' ####', '#    ', ' ### ', '    #', '#### '], T: ['#####', '  #  ', '  #  ', '  #  ', '  #  '],
  U: ['#   #', '#   #', '#   #', '#   #', ' ### '], V: ['#   #', '#   #', '#   #', ' # # ', '  #  '],
  W: ['#   #', '#   #', '# # #', '## ##', '#   #'], X: ['#   #', ' # # ', '  #  ', ' # # ', '#   #'],
  Y: ['#   #', ' # # ', '  #  ', '  #  ', '  #  '], Z: ['#####', '   # ', '  #  ', ' #   ', '#####'],
  '0': [' ### ', '#  ##', '# # #', '##  #', ' ### '], '1': ['  #  ', ' ##  ', '  #  ', '  #  ', '#####'],
  '2': [' ### ', '#   #', '   # ', '  #  ', '#####'], '3': ['#####', '   # ', ' ### ', '    #', '#### '],
  '4': ['   # ', '  ## ', ' # # ', '#####', '   # '], '5': ['#####', '#    ', '#### ', '    #', '#### '],
  '6': [' ### ', '#    ', '#### ', '#   #', ' ### '], '7': ['#####', '    #', '   # ', '  #  ', '  #  '],
  '8': [' ### ', '#   #', ' ### ', '#   #', ' ### '], '9': [' ### ', '#   #', ' ####', '    #', ' ### '],
  ' ': ['     ', '     ', '     ', '     ', '     '], '!': ['  #  ', '  #  ', '  #  ', '     ', '  #  '],
};

function bannerText(text: string): string[] {
  return [0, 1, 2, 3, 4].map((row) =>
    text.split('').map((ch) => (GLYPHS[ch] ?? GLYPHS[' '])[row]).join(' '),
  );
}

const COMMANDS = [
  'help', 'man', 'ls', 'cd', 'pwd', 'cat', 'head', 'tail', 'tree', 'find', 'grep',
  'wc', 'file', 'stat', 'du', 'df', 'echo', 'whoami', 'hostname', 'uname', 'date',
  'uptime', 'id', 'env', 'printenv', 'history', 'clear', 'open', 'xdg-open', 'which',
  'type', 'ps', 'free', 'sort', 'uniq', 'lang', 'reboot', 'contact', 'products', 'exit', 'eva', 'sl', 'cmatrix', 'nyancat', 'hack', 'coffee', 'theme', '42', 'weather', 'banner', 'yes', 'telnet',
  'sudo', 'rm', 'mkdir', 'touch', 'cp', 'mv', 'chmod', 'vim', 'nano', 'top', 'ping', 'curl', 'ssh',
];

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let cur = '';
  let quote: string | null = null;
  let started = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === '\\' && quote === '"' && i + 1 < input.length) cur += input[++i];
      else cur += ch;
    } else if (ch === '"' || ch === "'") { quote = ch; started = true; }
    else if (ch === '\\' && i + 1 < input.length) { cur += input[++i]; started = true; }
    else if (/\s/.test(ch)) {
      if (started || cur) { tokens.push(cur); cur = ''; started = false; }
    } else { cur += ch; started = true; }
  }
  if (started || cur) tokens.push(cur);
  return tokens;
}

function splitTopLevel(input: string, separators: string[]): { text: string; op: string | null }[] {
  const parts: { text: string; op: string | null }[] = [];
  let cur = '';
  let quote: string | null = null;
  let op: string | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    const sep = separators.find((x) => input.startsWith(x, i) && !(x === '|' && input[i + 1] === '|'));
    if (sep) {
      parts.push({ text: cur, op });
      op = sep;
      cur = '';
      i += sep.length - 1;
    } else cur += ch;
  }
  parts.push({ text: cur, op });
  return parts;
}

export default function Terminal({ locale }: { locale: Locale }) {
  const [lines, setLines] = useState<string[]>([]);
  const [value, setValue] = useState('');
  const [cwd, setCwd] = useState(HOME);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [atField, setAtField] = useState(false);
  const [egg, setEgg] = useState<'sl' | 'nyancat' | null>(null);
  const yesRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const bootTimeRef = useRef(Date.now());
  const prevCwdRef = useRef(HOME);
  const atTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fsRef = useRef<Node>(buildFs(locale));
  const zh = locale !== 'en';

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const cmd = 'whoami';
    const finish = () => {
      setValue('');
      setLines([
        `huanxiang@portal:~$ ${cmd}`,
        'HuanXiang / Jimmy',
        content[locale].tagline,
        zh ? '輸入 "help" 睇指令，或 "cd products" 入去行下' : 'type "help", or "cd products" and look around',
      ]);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    let i = 0;
    const tick = () => {
      i += 1;
      setValue(cmd.slice(0, i));
      if (i < cmd.length) timersRef.current.push(setTimeout(tick, 95));
      else timersRef.current.push(setTimeout(finish, 600));
    };
    timersRef.current.push(setTimeout(tick, 700));
    return () => timersRef.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function prompt(): string {
    return `huanxiang@portal:${displayPath(cwd)}$`;
  }

  function runSingle(
    rawCmd: string,
    currentCwd: string,
    out: string[],
    ctx: { stdin?: string[]; historyList: string[]; ok: boolean; piped?: boolean; clear?: boolean } = { historyList: history, ok: true },
  ): string {
    const fs = fsRef.current;
    const trimmed = rawCmd.trim();
    if (!trimmed) return currentCwd;
    if (/>/.test(trimmed.replace(/"[^"]*"|'[^']*'/g, ''))) {
      out.push(zh ? 'bash: 唯讀檔案系統，唔可以寫入' : 'bash: read-only file system');
      ctx.ok = false;
      return currentCwd;
    }
    const tokens = tokenize(trimmed);
    const cmd = tokens[0];
    const args = tokens.slice(1);
    const argPath = args.filter((a) => !a.startsWith('-'))[0] ?? '';
    const flags = args.filter((a) => a.startsWith('-')).join('');

    const noSuch = (p: string) => { ctx.ok = false; out.push(`${cmd}: ${p}: No such file or directory`); };
    const nodeAt = (p: string) => lookup(fs, resolve(currentCwd, p));

    // ./executable → jump
    if (cmd.startsWith('./') || cmd.startsWith('/')) {
      const node = nodeAt(cmd);
      if (!node) { ctx.ok = false; out.push(`bash: ${cmd}: No such file or directory`); }
      else if (node.type === 'exec' && !node.url) {
        return runSingle(node.label, currentCwd, out);
      } else if (node.type === 'exec') {
        out.push(`opening ${node.label} …`);
        window.open(node.url, '_blank', 'noopener');
      } else if (node.type === 'dir') { ctx.ok = false; out.push(`bash: ${cmd}: Is a directory`); }
      else { ctx.ok = false; out.push(`bash: ${cmd}: Permission denied`); }
      return currentCwd;
    }

    switch (cmd) {
      case 'help':
        out.push(
          zh ? '可用指令（唯讀模擬）：' : 'available commands (read-only simulation):',
          '  ls [-la] [path]     cd <path>        pwd',
          '  cat <file>          head/tail <file> tree [path]',
          '  find [path]         grep <text> <file>',
          '  wc/file/stat/du <path>               df',
          '  whoami  hostname  uname -a  date  uptime  id  env  ps  free',
          '  echo <text>         history          clear',
          '  open <name>         ./visit  ./github   (in a product dir)',
          '  lang zh|en          reboot           contact',
          '  cd -                cat README.md | grep Go',
          zh ? '提示：Tab 補全，↑↓ 翻歷史，Ctrl+L 清屏，支援 | ; && ||' : 'tips: Tab completes, ↑↓ history, Ctrl+L clears; | ; && || work',
        );
        break;
      case 'man':
        out.push(args[0] ? `${args[0]}: ${zh ? '試下直接打，呢度唔會整爛嘢。' : 'just try it — nothing here can break.'}` : 'What manual page do you want?');
        break;
      case 'pwd':
        out.push(currentCwd);
        break;
      case 'cd': {
        const dest = args[0] === '-' ? prevCwdRef.current : resolve(currentCwd, args[0] || '~');
        const node = lookup(fs, dest);
        if (!node) { ctx.ok = false; out.push(`bash: cd: ${args[0]}: No such file or directory`); }
        else if (node.type !== 'dir') { ctx.ok = false; out.push(`bash: cd: ${args[0]}: Not a directory`); }
        else {
          prevCwdRef.current = currentCwd;
          if (args[0] === '-') out.push(dest);
          return dest;
        }
        break;
      }
      case 'ls': {
        const node = argPath ? nodeAt(argPath) : lookup(fs, currentCwd);
        if (!node) { noSuch(argPath); break; }
        if (node.type !== 'dir') { out.push(argPath); break; }
        const names = Object.keys(node.children).filter((n) => flags.includes('a') || !n.startsWith('.')).sort();
        if (flags.includes('l')) {
          out.push(`total ${names.length}`);
          for (const name of names) {
            const child = node.children[name];
            const perm = child.type === 'dir' ? 'drwxr-xr-x' : child.type === 'exec' ? '-rwxr-xr-x' : '-rw-r--r--';
            const size = child.type === 'file' ? child.body.length : 4096;
            out.push(`${perm} 1 huanxiang huanxiang ${String(size).padStart(6)} ${new Date().toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })} ${name}${child.type === 'dir' ? '/' : child.type === 'exec' ? '*' : ''}`);
          }
        } else {
          out.push(names.map((n) => {
            const child = node.children[n];
            return child.type === 'dir' ? `${n}/` : child.type === 'exec' ? `${n}*` : n;
          }).join('    ') || '(empty)');
        }
        break;
      }
      case 'cat': {
        if (!args.length) {
          if (ctx.stdin) out.push(...ctx.stdin);
          else { ctx.ok = false; out.push(zh ? '用法：cat <檔案>' : 'usage: cat <file>'); }
          break;
        }
        for (const a of args) {
          const node = nodeAt(a);
          if (!node) noSuch(a);
          else if (node.type === 'dir') { ctx.ok = false; out.push(`cat: ${a}: Is a directory`); }
          else if (node.type === 'exec') { ctx.ok = false; out.push(`cat: ${a}: ${zh ? '呢個係可執行檔，直接打 ./' + a.split('/').pop() : 'executable — run ./' + a.split('/').pop()}`); }
          else out.push(...node.body.split('\n'));
        }
        break;
      }
      case 'head':
      case 'tail': {
        let count = 10;
        const rest: string[] = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n' && args[i + 1]) { count = Math.max(0, parseInt(args[++i], 10) || 0); }
          else if (/^-\d+$/.test(args[i])) count = parseInt(args[i].slice(1), 10);
          else rest.push(args[i]);
        }
        let all: string[] | null = null;
        if (rest[0]) {
          const node = nodeAt(rest[0]);
          if (!node || node.type !== 'file') { noSuch(rest[0]); break; }
          all = node.body.split('\n');
        } else if (ctx.stdin) all = ctx.stdin;
        if (!all) { ctx.ok = false; out.push(zh ? `用法：${cmd} [-n N] <檔案>` : `usage: ${cmd} [-n N] <file>`); break; }
        out.push(...(cmd === 'head' ? all.slice(0, count) : count === 0 ? [] : all.slice(-count)));
        break;
      }
      case 'tree': {
        const base = argPath ? resolve(currentCwd, argPath) : currentCwd;
        const node = lookup(fs, base);
        if (!node || node.type !== 'dir') { noSuch(argPath); break; }
        out.push(displayPath(base));
        const walk = (n: Node, prefix: string) => {
          if (n.type !== 'dir') return;
          const names = Object.keys(n.children).sort();
          names.forEach((name, i) => {
            const last = i === names.length - 1;
            const child = n.children[name];
            out.push(`${prefix}${last ? '└── ' : '├── '}${name}${child.type === 'dir' ? '/' : child.type === 'exec' ? '*' : ''}`);
            walk(child, prefix + (last ? '    ' : '│   '));
          });
        };
        walk(node, '');
        break;
      }
      case 'find': {
        const nameIdx = args.indexOf('-name');
        const pattern = nameIdx >= 0 ? (args[nameIdx + 1] ?? '') : '';
        const startPath = args.find((a, i) => !a.startsWith('-') && i !== nameIdx + 1) ?? '';
        const base = startPath ? resolve(currentCwd, startPath) : currentCwd;
        const node = lookup(fs, base);
        if (!node) { noSuch(startPath); break; }
        const re = pattern ? new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : null;
        const walk = (n: Node, p: string) => {
          if (!re || re.test(p.split('/').pop() ?? '')) out.push(p);
          if (n.type === 'dir') for (const name of Object.keys(n.children).sort()) walk(n.children[name], `${p}/${name}`);
        };
        walk(node, displayPath(base));
        break;
      }
      case 'grep': {
        const gflags = args.filter((a) => a.startsWith('-')).join('');
        const [pattern, file] = args.filter((a) => !a.startsWith('-'));
        if (!pattern) { ctx.ok = false; out.push(zh ? '用法：grep [-inr] <文字> [檔案]' : 'usage: grep [-inr] <text> [file]'); break; }
        const match = (l: string) => gflags.includes('i') ? l.toLowerCase().includes(pattern.toLowerCase()) : l.includes(pattern);
        const hits: string[] = [];
        const scan = (lines: string[], prefix: string) =>
          lines.forEach((l, i) => { if (match(l)) hits.push(`${prefix}${gflags.includes('n') ? `${i + 1}:` : ''}${l}`); });
        if (file) {
          const node = nodeAt(file);
          if (!node) { noSuch(file); break; }
          if (node.type === 'file') scan(node.body.split('\n'), '');
          else if (node.type === 'dir' && gflags.includes('r')) {
            const walk = (n: Node, p: string) => {
              if (n.type === 'file') scan(n.body.split('\n'), `${p}:`);
              else if (n.type === 'dir') for (const name of Object.keys(n.children).sort()) walk(n.children[name], `${p}/${name}`);
            };
            walk(node, file.replace(/\/$/, ''));
          } else { ctx.ok = false; out.push(`grep: ${file}: Is a directory`); break; }
        } else if (ctx.stdin) scan(ctx.stdin, '');
        else { ctx.ok = false; out.push(zh ? '用法：grep [-inr] <文字> [檔案]' : 'usage: grep [-inr] <text> [file]'); break; }
        if (!hits.length) ctx.ok = false;
        out.push(...(hits.length ? hits : [zh ? '（冇結果）' : '(no matches)']));
        break;
      }
      case 'wc': {
        if (!argPath && ctx.stdin) {
          const text = ctx.stdin.join('\n');
          out.push(` ${ctx.stdin.length} ${text.split(/\s+/).filter(Boolean).length} ${text.length}`);
          break;
        }
        const node = argPath ? nodeAt(argPath) : null;
        if (!node || node.type !== 'file') { noSuch(argPath); break; }
        out.push(` ${node.body.split('\n').length} ${node.body.split(/\s+/).filter(Boolean).length} ${node.body.length} ${argPath}`);
        break;
      }
      case 'sort':
      case 'uniq': {
        let lines: string[] | null = null;
        if (argPath) {
          const node = nodeAt(argPath);
          if (!node || node.type !== 'file') { noSuch(argPath); break; }
          lines = node.body.split('\n');
        } else if (ctx.stdin) lines = [...ctx.stdin];
        if (!lines) { ctx.ok = false; out.push(zh ? `用法：${cmd} <檔案>` : `usage: ${cmd} <file>`); break; }
        out.push(...(cmd === 'sort' ? lines.sort() : lines.filter((l, i) => i === 0 || l !== lines![i - 1])));
        break;
      }
      case 'file': {
        const node = argPath ? nodeAt(argPath) : null;
        if (!node) { noSuch(argPath); break; }
        out.push(`${argPath}: ${node.type === 'dir' ? 'directory' : node.type === 'exec' ? 'executable, opens ' + node.label : 'ASCII text'}`);
        break;
      }
      case 'stat': {
        const node = argPath ? nodeAt(argPath) : lookup(fs, currentCwd);
        if (!node) { noSuch(argPath); break; }
        out.push(`  File: ${argPath || displayPath(currentCwd)}`, `  Size: ${node.type === 'file' ? node.body.length : 4096}  ${node.type === 'dir' ? 'directory' : node.type}`, 'Access: (0755/drwxr-xr-x)  Uid: (1000/huanxiang)');
        break;
      }
      case 'du': {
        const node = argPath ? nodeAt(argPath) : lookup(fs, currentCwd);
        if (!node) { noSuch(argPath); break; }
        const size = (n: Node): number => n.type === 'file' ? n.body.length : n.type === 'dir' ? Object.values(n.children).reduce((s, c) => s + size(c), 0) : 128;
        out.push(`${Math.max(4, Math.ceil(size(node) / 1024))}K\t${argPath || displayPath(currentCwd)}`);
        break;
      }
      case 'df':
        out.push('Filesystem      Size  Used Avail Use% Mounted on', '/dev/portal      20G  3.1G   16G  17% /');
        break;
      case 'echo':
        out.push(args.map((a) => (a === '~' ? HOME : a.startsWith('~/') ? HOME + a.slice(1) : a)).join(' ').replaceAll('$HOME', HOME).replaceAll('$USER', 'huanxiang').replaceAll('$PWD', currentCwd).replaceAll('$OLDPWD', prevCwdRef.current));
        break;
      case 'whoami':
        out.push('HuanXiang / Jimmy', content[locale].tagline);
        break;
      case 'hostname':
        out.push('huanxiang.io');
        break;
      case 'uname':
        out.push(flags.includes('a') ? 'Linux portal 6.8.0-huanxiang x86_64 GNU/Linux' : 'Linux');
        break;
      case 'date':
        out.push(new Date().toString());
        break;
      case 'uptime': {
        const s = Math.floor((Date.now() - bootTimeRef.current) / 1000);
        out.push(` up ${Math.floor(s / 60)} min, ${s % 60} sec, 1 user, load average: 0.08, 0.03, 0.01`);
        break;
      }
      case 'id':
        out.push('uid=1000(huanxiang) gid=1000(huanxiang) groups=1000(huanxiang),27(sudo)');
        break;
      case 'env':
      case 'printenv':
        out.push(`USER=huanxiang`, `HOME=${HOME}`, `PWD=${currentCwd}`, 'SHELL=/bin/bash', 'LANG=' + (zh ? 'zh_HK.UTF-8' : 'en_US.UTF-8'), 'TERM=xterm-256color');
        break;
      case 'ps':
        out.push('  PID TTY          TIME CMD', ' 1000 pts/0    00:00:01 bash', ' 1001 pts/0    00:00:00 nexa-home', ' 1002 pts/0    00:00:00 eva-archive');
        break;
      case 'free':
        out.push('               total        used        free', 'Mem:           16384        2048       14336');
        break;
      case 'history':
        ctx.historyList.forEach((h, i) => out.push(`  ${i + 1}  ${h}`));
        break;
      case 'which':
      case 'type':
        if (args[0] && COMMANDS.includes(args[0])) out.push(`/usr/bin/${args[0]}`);
        else { ctx.ok = false; out.push(`${args[0] ?? ''} not found`); }
        break;
      case 'open':
      case 'xdg-open': {
        const name = (args[0] ?? '').toLowerCase();
        const p = name ? content[locale].products.find((x) => x.id.startsWith(name) || x.name.toLowerCase().includes(name)) : undefined;
        const dev = name ? content[locale].inDevProjects.find((x) => x.dir.includes(name)) : undefined;
        if (p) { out.push(`opening ${p.site.replace('https://', '')} …`); window.open(p.site, '_blank', 'noopener'); }
        else if (dev) { out.push('opening github.com …'); window.open(dev.repo, '_blank', 'noopener'); }
        else { ctx.ok = false; out.push(zh ? '用法：open nexa | open eva' : 'usage: open nexa | open eva'); }
        break;
      }
      case 'sl': {
        out.push(zh ? '你係咪想打 ls？火車嚟喇。' : 'you meant ls. here comes the train.');
        setEgg('sl');
        setTimeout(() => setEgg(null), 4200);
        break;
      }
      case 'cmatrix':
        out.push('wake up, neo…');
        window.dispatchEvent(new Event('portal-matrix'));
        break;
      case 'nyancat': {
        out.push('nyan nyan nyan…');
        setEgg('nyancat');
        setTimeout(() => setEgg(null), 4200);
        break;
      }
      case 'hack': {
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
        out.push('initialising hack sequence…');
        steps.forEach((line, i) => {
          setTimeout(() => setLines((prev) => [...prev, line].slice(-80)), 550 * (i + 1));
        });
        break;
      }
      case 'coffee':
      case 'brew': {
        out.push(
          '      ( (',
          '       ) )',
          '    ._______.',
          '    |       |]',
          '    \\       /',
          "     '-----'",
          zh ? '咖啡沖好。繼續寫 code。' : 'coffee ready. back to code.',
        );
        break;
      }
      case 'theme': {
        const name = (args[0] ?? '').toLowerCase();
        if (['green', 'amber', 'cyan'].includes(name)) {
          document.documentElement.dataset.theme = name;
          localStorage.setItem('portal-theme', name);
          out.push(`theme: ${name}`);
        } else out.push('usage: theme green | amber | cyan');
        break;
      }
      case '42':
        out.push('42', zh ? '生命、宇宙同一切嘅終極答案。' : 'the answer to life, the universe, and everything.');
        break;
      case 'weather': {
        out.push(zh ? '查詢香港天氣中…' : 'fetching Hong Kong weather…');
        fetch('https://api.open-meteo.com/v1/forecast?latitude=22.32&longitude=114.17&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FHong_Kong')
          .then((r) => r.json())
          .then((d) => {
            const c = d.current;
            setLines((prev) => [...prev,
              'Hong Kong — ' + c.time.replace('T', ' '),
              `temp ${c.temperature_2m}°C · humidity ${c.relative_humidity_2m}% · wind ${c.wind_speed_10m} km/h`,
            ].slice(-80));
          })
          .catch(() => setLines((prev) => [...prev, zh ? '天氣查詢失敗。' : 'weather lookup failed.'].slice(-80)));
        break;
      }
      case 'banner':
      case 'figlet': {
        const text = (args.join(' ') || 'HUANXIANG').toUpperCase().slice(0, 12);
        out.push(...bannerText(text));
        break;
      }
      case 'yes': {
        const word = args.join(' ') || 'y';
        if (yesRef.current) clearInterval(yesRef.current);
        yesRef.current = setInterval(() => {
          setLines((prev) => [...prev, word].slice(-80));
        }, 120);
        break;
      }
      case 'telnet': {
        const host = args[0] ?? 'eva.huanxiang.io';
        const steps = [`Trying ${host}…`, `Connected to ${host}.`, "Escape character is '^]'.", zh ? '對方冇回應。AT Field 擋住咗。' : 'no response. blocked by AT Field.', 'Connection closed by foreign host.'];
        steps.forEach((line, i) => setTimeout(() => setLines((prev) => [...prev, line].slice(-80)), 500 * (i + 1)));
        break;
      }
      case 'eva': {
        out.push(
          'AT FIELD — 展開',
          '        .-=========-.',
          '      /  .-=======-.  \\',
          '     |  /  .-===-.  \\  |',
          '     | |  |  EVA  |  | |',
          '     |  \\  .-===-.  /  |',
          '      \\  .-=======-.  /',
          '        .-=========-.',
          zh ? '絕對領域，拒絕一切。' : 'absolute territory. nothing gets through.',
        );
        if (!ctx.piped) {
          if (atTimerRef.current) clearTimeout(atTimerRef.current);
          setAtField(true);
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          atTimerRef.current = setTimeout(() => setAtField(false), reduced ? 900 : 2600);
        }
        break;
      }
      case 'products':
        out.push('nexa-home/    eva-archive/    homebox/    gallery-go/    stock-portfolio-manager/');
        break;
      case 'contact':
        out.push('github.com/ame1973 · info@huanxiang.io');
        break;
      case 'lang':
        if (args[0]?.startsWith('zh')) { localStorage.setItem('portal-lang', 'zh-Hant'); window.location.href = '/zh-Hant/'; }
        else if (args[0] === 'en') { localStorage.setItem('portal-lang', 'en'); window.location.href = '/'; }
        else { ctx.ok = false; out.push('usage: lang zh | lang en'); }
        break;
      case 'reboot':
        out.push('rebooting …');
        window.dispatchEvent(new Event('portal-reboot'));
        break;
      case 'clear':
        ctx.clear = true;
        break;
      case 'exit':
      case 'logout':
        out.push(zh ? '冇得走，呢度就係主頁。' : 'there is no escape — this is the homepage.');
        break;
      case 'sudo':
        ctx.ok = false;
        out.push(args.join(' ') === 'make me a sandwich' ? 'permission denied: nice try.' : 'huanxiang is not in the sudoers file. This incident will be reported.');
        break;
      case 'rm': case 'mkdir': case 'touch': case 'cp': case 'mv': case 'chmod': case 'chown': case 'ln':
        ctx.ok = false;
        out.push(`${cmd}: ${zh ? '唯讀檔案系統' : 'read-only file system'}`);
        break;
      case 'vim': case 'nano': case 'emacs': case 'vi':
        out.push(zh ? `${cmd}: 唯讀模式，用 cat 睇啦。` : `${cmd}: read-only here — use cat.`);
        break;
      case 'top': case 'htop':
        out.push(zh ? '一切正常，load 0.08。' : 'all quiet, load 0.08.');
        break;
      case 'ping':
        out.push(`PING ${args[0] ?? 'huanxiang.io'}: 64 bytes, time=0.42 ms`);
        break;
      case 'curl': case 'wget':
        out.push(zh ? '（模擬）200 OK' : '(simulated) 200 OK');
        break;
      case 'ssh':
        if ((args[0] ?? '').includes('eva')) {
          const steps = ['ssh: connect to host eva.huanxiang.io port 22…', 'Permission denied (publickey).', zh ? 'MAGI 系統拒絕存取。' : 'MAGI system denies access.'];
          steps.forEach((line, i) => setTimeout(() => setLines((prev) => [...prev, line].slice(-80)), 500 * (i + 1)));
        } else out.push(zh ? '你已經喺入面喇。' : 'you are already inside.');
        break;
      default:
        ctx.ok = false; out.push(`bash: ${cmd}: command not found — try "help"`);
    }
    return currentCwd;
  }

  function run(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((prev) => [...prev, trimmed]);
    setHistIdx(-1);
    const out: string[] = [`${prompt()} ${trimmed}`];
    let current = cwd;
    let lastOk = true;
    let cleared = false;
    const historyList = [...history, trimmed];
    for (const segment of splitTopLevel(trimmed, ['&&', '||', ';'])) {
      if (!segment.text.trim()) continue;
      if (segment.op === '&&' && !lastOk) continue;
      if (segment.op === '||' && lastOk) continue;
      const stages = splitTopLevel(segment.text, ['|']).map((x) => x.text);
      let stdin: string[] | undefined;
      stages.forEach((stage, i) => {
        const stageOut: string[] = [];
        const ctx: { stdin?: string[]; historyList: string[]; ok: boolean; piped?: boolean; clear?: boolean } = { stdin, historyList, ok: true, piped: i < stages.length - 1 };
        current = runSingle(stage, current, i === stages.length - 1 ? out : stageOut, ctx);
        if (ctx.clear && i === stages.length - 1) { cleared = true; out.splice(0, out.length, `huanxiang@portal:${displayPath(current)}$ ${trimmed}`); }
        lastOk = ctx.ok;
        stdin = stageOut;
      });
    }
    setCwd(current);
    setLines((prev) => [...(cleared ? [] : prev), ...out].slice(-80));
  }

  function complete() {
    const parts = value.split(/\s+/);
    const last = parts[parts.length - 1];
    if (!last) return;
    let candidates: string[] = [];
    if (parts.length === 1 && !last.includes('/')) {
      candidates = COMMANDS.filter((c) => c.startsWith(last));
    } else {
      const slash = last.lastIndexOf('/');
      const dirPart = slash >= 0 ? last.slice(0, slash + 1) : '';
      const base = slash >= 0 ? last.slice(slash + 1) : last;
      const node = lookup(fsRef.current, resolve(cwd, dirPart || '.'));
      if (node?.type === 'dir') {
        candidates = Object.keys(node.children)
          .filter((n) => n.startsWith(base))
          .map((n) => dirPart + n + (node.children[n].type === 'dir' ? '/' : ''));
      }
    }
    if (candidates.length === 1) {
      parts[parts.length - 1] = candidates[0];
      setValue(parts.join(' '));
    } else if (candidates.length > 1) {
      setLines((prev) => [...prev, `${prompt()} ${value}`, candidates.join('    ')].slice(-80));
    }
  }

  return (
    <div
      className="interactive-terminal"
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus();
      }}
    >
      <div className="terminal-output" role="log" aria-live="polite" ref={outputRef}>
        {lines.map((line, i) => {
          const promptMatch = line.match(/^(huanxiang@portal:[^$]*\$)\s?(.*)$/);
          const isError = /^(bash:|cat:|grep:|head:|tail:|ls:|cd:|rm:|mkdir:|touch:|cp:|mv:|chmod:|vim:|nano:|permission denied|.*is not in the sudoers|.*: No such file or directory$|.* not found$|用法：|usage:)/.test(line);
          if (promptMatch) {
            return (
              <div key={i} className="term-cmd">
                <span className="term-prompt">{promptMatch[1]}</span>{' '}
                <span className="term-input-text">{promptMatch[2]}</span>
              </div>
            );
          }
          return (
            <div key={i} className={isError ? 'term-err' : 'term-out'}>
              {line || ' '}
            </div>
          );
        })}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(value);
          setValue('');
        }}
      >
        <label className="sr-only" htmlFor="terminal-input">
          {zh ? '終端機指令' : 'Terminal command'}
        </label>
        <span className="sigil" aria-hidden="true">
          {prompt()}
        </span>
        <input
          id="terminal-input"
          ref={inputRef}
          value={value}
          onChange={(e) => {
            timersRef.current.forEach(clearTimeout);
            setValue(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Tab') { e.preventDefault(); complete(); }
            else if (e.key === 'ArrowUp') {
              e.preventDefault();
              if (history.length) {
                const idx = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
                setHistIdx(idx);
                setValue(history[idx]);
              }
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              if (histIdx !== -1) {
                const idx = histIdx + 1;
                if (idx >= history.length) { setHistIdx(-1); setValue(''); }
                else { setHistIdx(idx); setValue(history[idx]); }
              }
            } else if (e.key === 'l' && e.ctrlKey) {
              e.preventDefault();
              setLines([]);
            } else if (e.key === 'c' && e.ctrlKey) {
              if (yesRef.current) { clearInterval(yesRef.current); yesRef.current = null; }
              setLines((prev) => [...prev, `${prompt()} ${value}^C`].slice(-80));
              setValue('');
            }
          }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="help"
        />
      </form>
      {egg && (
        <div className={`egg-run egg-${egg}`} aria-hidden="true">
          <pre>{egg === 'sl' ? TRAIN : NYANCAT}</pre>
        </div>
      )}
      {atField && (
        <div className="at-field" aria-hidden="true" onClick={() => { if (atTimerRef.current) clearTimeout(atTimerRef.current); setAtField(false); }}>
          <svg viewBox="0 0 200 200">
            {[92, 72, 52, 32].map((r, i) => (
              <polygon
                key={r}
                className="at-ring"
                style={{ animationDelay: `${i * 0.16}s` }}
                points={Array.from({ length: 8 }, (_, k) => {
                  const a = (Math.PI / 4) * k + Math.PI / 8;
                  return `${100 + r * Math.cos(a)},${100 + r * Math.sin(a)}`;
                }).join(' ')}
              />
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}

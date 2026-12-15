import { content, type Locale } from '@/lib/content';

/** Virtual filesystem + static data for the terminal. Pure data/logic, no React. */

export type Node =
  | { type: 'dir'; children: Record<string, Node> }
  | { type: 'file'; body: string }
  | { type: 'exec'; url: string; label: string };

export const HOME = '/home/huanxiang';

export function buildFs(locale: Locale): Node {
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
                body: `# HuanXiang / Jimmy\n\n${t.tagline}`,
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
          // Core commands only, as in a real Linux. Shell builtins (cd,
          // help, history, exit, logout) have no file; easter eggs live
          // in /usr/games.
          ['ls', 'cat', 'echo', 'pwd', 'reboot'].map((name) => [
            name,
            { type: 'exec', url: '', label: name } as Node,
          ]),
        ),
      },
      usr: {
        type: 'dir',
        children: {
          bin: {
            type: 'dir',
            children: Object.fromEntries(
              COMMANDS.filter((name) => !BUILTINS.includes(name) && !EGG_COMMANDS.includes(name)).map((name) => [name, { type: 'exec', url: '', label: name } as Node]),
            ),
          },
          games: {
            type: 'dir',
            children: Object.fromEntries(
              EGG_COMMANDS.map((name) => [name, { type: 'exec', url: '', label: name } as Node]),
            ),
          },
        },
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

export function resolve(cwd: string, path: string): string {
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

export function lookup(fs: Node, path: string): Node | null {
  let node: Node = fs;
  for (const part of path.split('/').filter(Boolean)) {
    if (node.type !== 'dir' || !(part in node.children)) return null;
    node = node.children[part];
  }
  return node;
}

export function displayPath(cwd: string): string {
  return cwd === HOME ? '~' : cwd.startsWith(HOME + '/') ? '~' + cwd.slice(HOME.length) : cwd;
}

export const TRAIN = String.raw`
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

export const NYANCAT = String.raw`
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

export const GLYPHS: Record<string, string[]> = {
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
  '-': ['     ', '     ', '#####', '     ', '     '], '.': ['     ', '     ', '     ', '     ', '  #  '],
  '_': ['     ', '     ', '     ', '     ', '#####'],
};

export function bannerText(text: string): string[] {
  // Wrap long text into blocks of 8 glyphs instead of truncating it.
  const out: string[] = [];
  for (let start = 0; start < text.length; start += 8) {
    const chunk = text.slice(start, start + 8);
    const rows = [0, 1, 2, 3, 4].map((row) =>
      chunk
        .split('')
        .map((ch) =>
          (GLYPHS[ch] ?? GLYPHS[' '])[row]
            .split('')
            .map((c) => (c === '#' ? '██' : '  '))
            .join(''),
        )
        .join(' '),
    );
    const shadow = rows[4].replace(/█/g, '░').replace(/ {2}/g, '░░');
    if (out.length) out.push('');
    out.push(...rows, ' ' + shadow);
  }
  return out;
}

export const EGG_COMMANDS = [
  'sl', 'cmatrix', 'nyancat', 'hack', 'coffee', 'brew', 'eva', '42', 'banner', 'figlet', 'yes',
  'telnet', 'snake', 'tetris', '2048',
];

export const COMMANDS = [
  'help', 'man', 'ls', 'cd', 'pwd', 'cat', 'head', 'tail', 'tree', 'find', 'grep',
  'wc', 'file', 'stat', 'du', 'df', 'echo', 'whoami', 'hostname', 'uname', 'date',
  'uptime', 'id', 'env', 'printenv', 'history', 'clear', 'open', 'xdg-open', 'which',
  'type', 'ps', 'free', 'sort', 'uniq', 'lang', 'reboot', 'contact', 'products', 'exit', 'logout', 'eva', 'sl', 'cmatrix', 'nyancat', 'hack', 'coffee', 'brew', 'theme', '42', 'weather', 'banner', 'figlet', 'yes', 'telnet',
  'cal', 'snake', 'tetris', '2048', 'sudo', 'rm', 'mkdir', 'touch', 'cp', 'mv', 'chmod', 'chown', 'ln', 'vim', 'vi', 'nano', 'emacs', 'top', 'htop', 'ping', 'curl', 'wget', 'ssh', 'whois', 'dig', 'nslookup', 'git',
];

/** Shell builtins: no file in /bin or /usr/bin, as in a real Linux. */
export const BUILTINS = ['help', 'cd', 'history', 'exit', 'logout'];

export function tokenize(input: string): string[] {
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

export function splitTopLevel(input: string, separators: string[]): { text: string; op: string | null }[] {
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


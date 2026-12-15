import { describe, expect, it, vi } from 'vitest';
import {
  COMMANDS, EGG_COMMANDS, HOME, bannerText, buildFs, displayPath, lookup,
  resolve, splitTopLevel, tokenize,
} from '@/lib/terminal-fs';
import { registry } from '@/lib/terminal/commands';
import { manPage, versionOf } from '@/lib/terminal/man';
import type { CommandContext } from '@/lib/terminal/types';

function mockCtx(over: Partial<CommandContext> = {}): CommandContext {
  const fs = buildFs('en');
  const ctx: CommandContext = {
    cmd: 'ls', args: [], flags: '', argPath: '', zh: false, locale: 'en',
    cwd: HOME, fs, out: [], ok: true, historyList: [], bootTime: Date.now(),
    prevCwd: HOME,
    nodeAt: (p) => lookup(fs, resolve(ctx.cwd, p)),
    noSuch: (p) => { ctx.ok = false; ctx.out.push(`no such: ${p}`); },
    appendLines: vi.fn(), setEgg: vi.fn(), launchGame: vi.fn(),
    startYes: vi.fn(), showAtField: vi.fn(), showHackWarning: vi.fn(),
    schedule: (fn) => fn(), trackAsync: vi.fn(),
    ...over,
  };
  return ctx;
}

describe('virtual filesystem', () => {
  it('resolves relative, absolute, home and parent paths', () => {
    expect(resolve(HOME, 'products')).toBe(`${HOME}/products`);
    expect(resolve(HOME, '/usr/games')).toBe('/usr/games');
    expect(resolve(`${HOME}/products`, '..')).toBe(HOME);
    expect(resolve('/tmp', '~')).toBe(HOME);
    expect(resolve(HOME, '~/products')).toBe(`${HOME}/products`);
  });

  it('looks up dirs, files and executables', () => {
    const fs = buildFs('en');
    expect(lookup(fs, '/usr/games/snake')?.type).toBe('exec');
    expect(lookup(fs, `${HOME}/about.md`)?.type).toBe('file');
    expect(lookup(fs, '/nope')).toBeNull();
  });

  it('keeps core in /bin, eggs in /usr/games, builtins fileless', () => {
    const fs = buildFs('en');
    const bin = lookup(fs, '/bin');
    const games = lookup(fs, '/usr/games');
    const usrBin = lookup(fs, '/usr/bin');
    if (bin?.type !== 'dir' || games?.type !== 'dir' || usrBin?.type !== 'dir') throw new Error('dirs');
    expect(Object.keys(bin.children)).toEqual(expect.arrayContaining(['ls', 'cat']));
    expect(bin.children.snake).toBeUndefined();
    for (const egg of EGG_COMMANDS) expect(games.children[egg]).toBeDefined();
    expect(usrBin.children.cd).toBeUndefined();
    expect(usrBin.children.whois).toBeDefined();
  });

  it('displayPath collapses home', () => {
    expect(displayPath(HOME)).toBe('~');
    expect(displayPath(`${HOME}/products`)).toBe('~/products');
    expect(displayPath('/usr/bin')).toBe('/usr/bin');
  });
});

describe('shell parsing', () => {
  it('tokenizes quotes', () => {
    expect(tokenize('grep "home inventory" README.md')).toEqual(['grep', 'home inventory', 'README.md']);
    expect(tokenize("echo 'a b'")).toEqual(['echo', 'a b']);
  });

  it('splits pipes and chaining outside quotes', () => {
    expect(splitTopLevel('cat a | grep b', ['|']).map((x) => x.text.trim())).toEqual(['cat a', 'grep b']);
    expect(splitTopLevel('echo "a|b" | wc', ['|'])).toHaveLength(2);
    expect(splitTopLevel('cd x && ls; pwd', ['&&', '||', ';']).map((x) => x.op)).toEqual([null, '&&', ';']);
  });
});

describe('command registry', () => {
  it('has a handler for every COMMANDS entry', () => {
    for (const cmd of COMMANDS) expect(registry[cmd], cmd).toBeDefined();
  });

  it('cd returns new cwd and updates prevCwd', () => {
    const ctx = mockCtx({ cmd: 'cd', args: ['products'] });
    expect(registry.cd(ctx)).toBe(`${HOME}/products`);
    expect(ctx.prevCwd).toBe(HOME);
  });

  it('cd to missing dir fails', () => {
    const ctx = mockCtx({ cmd: 'cd', args: ['nope'] });
    registry.cd(ctx);
    expect(ctx.ok).toBe(false);
  });

  it('ls hides dotfiles unless -a', () => {
    const plain = mockCtx({ cmd: 'ls' });
    registry.ls(plain);
    expect(plain.out.join()).not.toContain('.secret');
    const all = mockCtx({ cmd: 'ls', flags: '-a' });
    registry.ls(all);
    expect(all.out.join()).toContain('.secret');
  });

  it('grep finds text in README', () => {
    const ctx = mockCtx({ cmd: 'grep', args: ['Go', 'products/nexa-home/README.md'] });
    registry.grep(ctx);
    expect(ctx.out.length).toBeGreaterThan(0);
  });

  it('whois and dig produce expected records', () => {
    const w = mockCtx({ cmd: 'whois', args: [] });
    registry.whois(w);
    expect(w.out.join('\n')).toContain('Creation Date: 2022-02-16');
    const d = mockCtx({ cmd: 'dig', args: ['huanxiang.io', 'A'] });
    registry.dig(d);
    expect(d.out.join('\n')).toContain('185.199.108.153');
  });

  it('uptime --since counts from 2022-02-16', () => {
    const ctx = mockCtx({ cmd: 'uptime', args: ['--since'] });
    registry.uptime(ctx);
    expect(ctx.out[0]).toMatch(/^2022-02-16 \(\d+ days\)$/);
  });

  it('game --help does not launch, options parse', () => {
    const help = mockCtx({ cmd: 'snake', args: ['--help'] });
    registry.snake(help);
    expect(help.launchGame).not.toHaveBeenCalled();
    expect(help.out.join('\n')).toContain('--speed');
    const run = mockCtx({ cmd: 'tetris', args: ['--level', '5'] });
    registry.tetris(run);
    expect(run.launchGame).toHaveBeenCalledWith('tetris', { level: '5' });
  });

  it('ping emits statistics', () => {
    const ctx = mockCtx({ cmd: 'ping', args: ['-c', '2'], piped: true });
    registry.ping(ctx);
    expect(ctx.out.join('\n')).toContain('0% packet loss');
  });
});

describe('man and versions', () => {
  it('every command has a version and man page', () => {
    for (const cmd of COMMANDS) {
      expect(versionOf(cmd)).toContain(cmd === '2048' ? '2048' : cmd);
      expect(manPage(cmd, false).length).toBeGreaterThan(3);
    }
  });
});

describe('banner', () => {
  it('renders figlet Big style', () => {
    const rows = bannerText('HuanXiang');
    expect(rows).toHaveLength(8);
    expect(rows[2]).toContain('| |__| |');
    expect(rows[7]).toContain('|___/');
  });
});

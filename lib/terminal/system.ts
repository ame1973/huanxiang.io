import type { CommandHandler } from './types';
import { BUILTINS, COMMANDS, HOME, bannerText, displayPath, lookup, resolve, type Node } from '@/lib/terminal-fs';
import { content } from '@/lib/content';

const echo: CommandHandler = (ctx) => {
  ctx.out.push(ctx.args.map((a) => (a === '~' ? HOME : a.startsWith('~/') ? HOME + a.slice(1) : a)).join(' ').replaceAll('$HOME', HOME).replaceAll('$USER', 'huanxiang').replaceAll('$PWD', ctx.cwd).replaceAll('$OLDPWD', ctx.prevCwd));
  return true;
};

const whoami: CommandHandler = (ctx) => {
  ctx.out.push('HuanXiang / Jimmy', content[ctx.locale].tagline);
  return true;
};

const hostname: CommandHandler = (ctx) => {
  ctx.out.push('huanxiang.io');
  return true;
};

const uname: CommandHandler = (ctx) => {
  ctx.out.push(ctx.flags.includes('a') ? 'Linux portal 6.8.0-huanxiang x86_64 GNU/Linux' : 'Linux');
  return true;
};

const date: CommandHandler = (ctx) => {
  ctx.out.push(new Date().toString());
  return true;
};

const uptime: CommandHandler = (ctx) => {
  if (ctx.args.includes('--since')) {
    const launched = new Date('2022-02-16T00:00:00+08:00');
    const days = Math.floor((Date.now() - launched.getTime()) / 86400000);
    ctx.out.push(`2022-02-16 (${days} ${ctx.zh ? '日' : 'days'})`);
    return true;
  }
  const s = Math.floor((Date.now() - ctx.bootTime) / 1000);
  ctx.out.push(` up ${Math.floor(s / 60)} min, ${s % 60} sec, 1 user, load average: 0.08, 0.03, 0.01`);
  return true;
};

const whois: CommandHandler = (ctx) => {
  const domain = ctx.args.find((a) => !a.startsWith('-')) ?? 'huanxiang.io';
  ctx.out.push(
    `Domain Name: ${domain.toUpperCase()}`,
    'Registry Domain ID: 1337_HUANXIANG',
    'Registrar: HuanXiang Domains',
    'Updated Date: 2026-12-14T00:00:00Z',
    'Creation Date: 2022-02-16T00:00:00Z',
    'Registry Expiry Date: 2036-12-14T00:00:00Z',
    'Domain Status: clientTransferProhibited',
    'Registrant Organization: HuanXiang / Jimmy',
    'Name Server: NS1.HUANXIANG.IO',
    'Name Server: NS2.HUANXIANG.IO',
    'DNSSEC: signedDelegation',
    ctx.zh ? '>>> 資料由 AT Field 保管 <<<' : '>>> data guarded by AT Field <<<',
  );
  return true;
};

const dig: CommandHandler = (ctx) => {
  const host = ctx.args.find((a) => !a.startsWith('-')) ?? 'huanxiang.io';
  const type = (ctx.args.find((a) => ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'].includes(a.toUpperCase())) ?? 'A').toUpperCase();
  const answers: Record<string, string[]> = {
    A: ['185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153'],
    AAAA: ['2606:50c0:8000::153', '2606:50c0:8001::153'],
    MX: ['10 mail.huanxiang.io.'],
    TXT: ['"v=spf1 -all"', '"at-field=active"'],
    NS: ['ns1.huanxiang.io.', 'ns2.huanxiang.io.'],
    CNAME: ['ame1973.github.io.'],
  };
  ctx.out.push(
    `; <<>> DiG 9.18 <<>> ${host} ${type}`,
    ';; QUESTION SECTION:',
    `;${host}.\t\tIN\t${type}`,
    '',
    ';; ANSWER SECTION:',
    ...answers[type].map((a) => `${host}.\t300\tIN\t${type}\t${a}`),
    '',
    `;; Query time: ${Math.floor(8 + Math.random() * 30)} msec`,
    ';; SERVER: 1.1.1.1#53(1.1.1.1)',
  );
  return true;
};

const git: CommandHandler = (ctx) => {
  if (ctx.args[0] !== 'log') {
    ctx.out.push(ctx.args[0] ? `git: '${ctx.args[0]}' is not a git command. See 'git --help'.` : 'usage: git log');
    ctx.ok = !ctx.args[0] ? false : ctx.ok;
    return true;
  }
  ctx.out.push(ctx.zh ? '查詢 GitHub 中…' : 'fetching from GitHub…');
  const repos = ['nexa-home', 'eva-archive'];
  const promise = Promise.all(repos.map((r) =>
    fetch(`https://api.github.com/repos/ame1973/${r}/commits?per_page=3`)
      .then((res) => res.json())
      .then((data) => (Array.isArray(data) ? data.map((c: { sha: string; commit: { message: string; author: { date: string } } }) => ({
        repo: r, sha: c.sha.slice(0, 7),
        msg: c.commit.message.split('\n')[0],
        date: c.commit.author.date.slice(0, 10),
      })) : []))
      .catch(() => []),
  )).then((all) => {
    const rows = all.flat().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    ctx.appendLines(rows.length
      ? rows.map((r) => `${r.date} ${r.sha} (${r.repo}) ${r.msg}`)
      : [ctx.zh ? '查詢失敗，稍後再試。' : 'lookup failed, try again later.']);
  });
  ctx.trackAsync(promise);
  return true;
};

const id: CommandHandler = (ctx) => {
  ctx.out.push('uid=1000(huanxiang) gid=1000(huanxiang) groups=1000(huanxiang),27(sudo)');
  return true;
};

const env: CommandHandler = (ctx) => {
  ctx.out.push(`USER=huanxiang`, `HOME=${HOME}`, `PWD=${ctx.cwd}`, 'SHELL=/bin/bash', 'LANG=' + (ctx.zh ? 'zh_HK.UTF-8' : 'en_US.UTF-8'), 'TERM=xterm-256color');
  return true;
};

const ps: CommandHandler = (ctx) => {
  ctx.out.push('  PID TTY          TIME CMD', ' 1000 pts/0    00:00:01 bash', ' 1001 pts/0    00:00:00 nexa-home', ' 1002 pts/0    00:00:00 eva-archive');
  return true;
};

const free: CommandHandler = (ctx) => {
  ctx.out.push('               total        used        free', 'Mem:           16384        2048       14336');
  return true;
};

const history: CommandHandler = (ctx) => {
  ctx.historyList.forEach((h, i) => ctx.out.push(`  ${i + 1}  ${h}`));
  return true;
};

const which: CommandHandler = (ctx) => {
  if (ctx.args[0] && BUILTINS.includes(ctx.args[0])) ctx.out.push(ctx.cmd === 'type' ? `${ctx.args[0]} is a shell builtin` : `${ctx.args[0]}: shell built-in command`);
  else if (ctx.args[0] && COMMANDS.includes(ctx.args[0])) ctx.out.push(`/usr/bin/${ctx.args[0]}`);
  else { ctx.ok = false; ctx.out.push(`${ctx.args[0] ?? ''} not found`); }
  return true;
};

const open: CommandHandler = (ctx) => {
  const name = (ctx.args[0] ?? '').toLowerCase();
  const p = name ? content[ctx.locale].products.find((x) => x.id.startsWith(name) || x.name.toLowerCase().includes(name)) : undefined;
  const dev = name ? content[ctx.locale].inDevProjects.find((x) => x.dir.includes(name)) : undefined;
  if (name === 'blog') { ctx.out.push('opening blog.huanxiang.io …'); window.open('https://blog.huanxiang.io', '_blank', 'noopener'); }
  else if (p) { ctx.out.push(`opening ${p.site.replace('https://', '')} …`); window.open(p.site, '_blank', 'noopener'); }
  else if (dev) { ctx.out.push('opening github.com …'); window.open(dev.repo, '_blank', 'noopener'); }
  else { ctx.ok = false; ctx.out.push(ctx.zh ? '用法：open nexa | open eva | open blog' : 'usage: open nexa | open eva | open blog'); }
  return true;
};

const products: CommandHandler = (ctx) => {
  ctx.out.push('nexa-home/    eva-archive/    homebox/    gallery-go/    stock-portfolio-manager/');
  return true;
};

const contact: CommandHandler = (ctx) => {
  ctx.out.push('github.com/ame1973 · info@huanxiang.io');
  return true;
};

const lang: CommandHandler = (ctx) => {
  if (ctx.args[0]?.startsWith('ctx.zh')) { localStorage.setItem('portal-lang', 'ctx.zh-Hant'); window.location.href = '/ctx.zh-Hant/'; }
  else if (ctx.args[0] === 'en') { localStorage.setItem('portal-lang', 'en'); window.location.href = '/'; }
  else { ctx.ok = false; ctx.out.push('usage: lang zh | lang en'); }
  return true;
};

const reboot: CommandHandler = (ctx) => {
  ctx.out.push('rebooting …');
  window.dispatchEvent(new Event('portal-reboot'));
  return true;
};

const clear: CommandHandler = (ctx) => {
  ctx.clear = true;
  return true;
};

const exit: CommandHandler = (ctx) => {
  ctx.out.push(ctx.zh ? '冇得走，呢度就係主頁。' : 'there is no escape — this is the homepage.');
  return true;
};

const sudo: CommandHandler = (ctx) => {
  ctx.ok = false;
  ctx.out.push(ctx.args.join(' ') === 'make me a sandwich' ? 'permission denied: nice try.' : 'huanxiang is not in the sudoers file. This incident will be reported.');
  return true;
};

const rm: CommandHandler = (ctx) => {
  ctx.ok = false;
  ctx.out.push(`${ctx.cmd}: ${ctx.zh ? '唯讀檔案系統' : 'read-only file system'}`);
  return true;
};

const vim: CommandHandler = (ctx) => {
  ctx.out.push(ctx.zh ? `${ctx.cmd}: 唯讀模式，用 cat 睇啦。` : `${ctx.cmd}: read-only here — use cat.`);
  return true;
};

const top: CommandHandler = (ctx) => {
  ctx.out.push(ctx.zh ? '一切正常，load 0.08。' : 'all quiet, load 0.08.');
  return true;
};

const ping: CommandHandler = (ctx) => {
  const host = ctx.args.find((a) => !a.startsWith('-')) ?? 'huanxiang.io';
  const countIdx = ctx.args.indexOf('-c');
  const count = Math.min(10, Math.max(1, Number(ctx.args[countIdx + 1]) || 4));
  const ip = host === 'huanxiang.io' ? '185.199.108.153' : '203.0.113.7';
  ctx.out.push(`PING ${host} (${ip}) 56(84) bytes of data.`);
  const times: number[] = [];
  for (let i = 1; i <= count; i += 1) {
    const t = 0.3 + Math.random() * 2.4 + (Math.random() < 0.15 ? 18 : 0);
    times.push(t);
    const line = `64 bytes from ${host} (${ip}): icmp_seq=${i} ttl=64 time=${t.toFixed(2)} ms`;
    if (ctx.piped) ctx.out.push(line);
    else ctx.schedule(() => ctx.appendLines([line]), 650 * i);
  }
  const stats = [
    '',
    `--- ${host} ping statistics ---`,
    `${count} packets transmitted, ${count} received, 0% packet loss`,
    `rtt min/avg/max = ${Math.min(...times).toFixed(2)}/${(times.reduce((a, b) => a + b, 0) / count).toFixed(2)}/${Math.max(...times).toFixed(2)} ms`,
  ];
  if (ctx.piped) ctx.out.push(...stats);
  else ctx.schedule(() => ctx.appendLines(stats), 650 * (count + 1));
  return true;
};

const curl: CommandHandler = (ctx) => {
  const target = ctx.args.find((a) => !a.startsWith('-'));
  if (!target) { ctx.ok = false; ctx.out.push('curl: try \'curl --help\' for more information'); return true; }
  const url = /^https?:\/\//.test(target) ? target : `https://${target}`;
  ctx.out.push(`opening ${url} …`);
  window.open(url, '_blank', 'noopener');
  return true;
};

const ssh: CommandHandler = (ctx) => {
  if ((ctx.args[0] ?? '').includes('eva')) {
    const steps = ['ssh: connect to host eva.huanxiang.io port 22…', 'Permission denied (publickey).', ctx.zh ? 'MAGI 系統拒絕存取。' : 'MAGI system denies access.'];
    if (ctx.piped) ctx.out.push(...steps);
    else steps.forEach((line, i) => ctx.schedule(() => ctx.appendLines([line]), 500 * (i + 1)));
  } else ctx.out.push(ctx.zh ? '你已經喺入面喇。' : 'you are already inside.');
  return true;
};

export const systemCommands: Record<string, CommandHandler> = {
  'echo': echo,
  'whoami': whoami,
  'hostname': hostname,
  'uname': uname,
  'date': date,
  'uptime': uptime,
  'id': id,
  'env': env,
  'printenv': env,
  'ps': ps,
  'free': free,
  'history': history,
  'which': which,
  'type': which,
  'open': open,
  'xdg-open': open,
  'products': products,
  'contact': contact,
  'lang': lang,
  'reboot': reboot,
  'clear': clear,
  'exit': exit,
  'logout': exit,
  'sudo': sudo,
  'rm': rm,
  'mkdir': rm,
  'touch': rm,
  'cp': rm,
  'mv': rm,
  'chmod': rm,
  'chown': rm,
  'ln': rm,
  'vim': vim,
  'nano': vim,
  'emacs': vim,
  'vi': vim,
  'top': top,
  'htop': top,
  'ping': ping,
  'curl': curl,
  'wget': curl,
  'ssh': ssh,
  'whois': whois,
  'dig': dig,
  'nslookup': dig,
  'git': git,
};

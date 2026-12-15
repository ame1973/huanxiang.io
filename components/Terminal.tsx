'use client';

import SnakeGame from '@/components/games/SnakeGame';
import TetrisGame from '@/components/games/TetrisGame';
import Game2048 from '@/components/games/Game2048';
import HackOverlay from '@/components/HackOverlay';
import { registry } from '@/lib/terminal/commands';
import { manPage, versionOf } from '@/lib/terminal/man';
import { useCallback, useEffect, useRef, useState } from 'react';
import { content, type Locale } from '@/lib/content';
import {
  BUILTINS, COMMANDS, HOME, NYANCAT, TRAIN, bannerText, buildFs, displayPath, lookup, resolve,
  splitTopLevel, tokenize, type Node,
} from '@/lib/terminal-fs';

export default function Terminal({ locale }: { locale: Locale }) {
  const [lines, setLines] = useState<string[]>([]);
  const [value, setValue] = useState('');
  const [cwd, setCwd] = useState(HOME);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [atField, setAtField] = useState(false);
  const [egg, setEgg] = useState<'sl' | 'nyancat' | null>(null);
  const yesRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [game, setGame] = useState<'snake' | 'tetris' | '2048' | null>(null);
  const [gameOptions, setGameOptions] = useState<Record<string, string>>({});
  const closeGame = useCallback(() => setGame(null), []);
  const pendingRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastScheduleRef = useRef(0);
  const [busy, setBusy] = useState(false);
  const [hackWarning, setHackWarning] = useState(false);
  const closeHackWarning = useCallback(() => setHackWarning(false), []);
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
        // Forward arguments and context: ./bin/banner EVA, ./bin/yes hi,
        // ./usr/bin/weather | grep temp must behave like the bare command.
        const forwarded = [node.label, ...args.map((a) => JSON.stringify(a))].join(' ');
        return runSingle(forwarded, currentCwd, out, ctx);
      } else if (node.type === 'exec') {
        out.push(`opening ${node.label} …`);
        window.open(node.url, '_blank', 'noopener');
      } else if (node.type === 'dir') { ctx.ok = false; out.push(`bash: ${cmd}: Is a directory`); }
      else { ctx.ok = false; out.push(`bash: ${cmd}: Permission denied`); }
      return currentCwd;
    }

    if (registry[cmd] && (args.includes('--version') || args.includes('-v'))) {
      out.push(versionOf(cmd));
      return currentCwd;
    }
    if (registry[cmd] && (args.includes('--help') || args.includes('-h')) && !['snake', 'tetris', '2048'].includes(cmd)) {
      out.push(...manPage(cmd, zh));
      return currentCwd;
    }
    const handler = registry[cmd];
    if (!handler) {
      ctx.ok = false;
      out.push(`bash: ${cmd}: command not found — try "help"`);
      return currentCwd;
    }
    const result = handler({
      cmd, args, flags, argPath, zh, locale,
      cwd: currentCwd, fs, out,
      stdin: ctx.stdin, piped: ctx.piped,
      get ok() { return ctx.ok; },
      set ok(v: boolean) { ctx.ok = v; },
      get clear() { return ctx.clear; },
      set clear(v: boolean | undefined) { ctx.clear = v; },
      historyList: ctx.historyList,
      bootTime: bootTimeRef.current,
      get prevCwd() { return prevCwdRef.current; },
      set prevCwd(v: string) { prevCwdRef.current = v; },
      nodeAt, noSuch,
      appendLines: (ls) => setLines((prev) => [...prev, ...ls].slice(-80)),
      setEgg,
      launchGame: (g, options) => { setGameOptions(options ?? {}); setGame(g); },
      schedule: (fn, ms) => {
        setBusy(true);
        // Non-uniform pacing: jitter each line, keep order, occasional stall.
        const now = Date.now();
        const jitter = ms * (Math.random() * 0.7 - 0.25) + (Math.random() < 0.12 ? 500 + Math.random() * 900 : 0);
        const at = Math.max(now + Math.max(30, ms + jitter), lastScheduleRef.current + 90);
        lastScheduleRef.current = at;
        const timer = setTimeout(() => {
          pendingRef.current = pendingRef.current.filter((t) => t !== timer);
          if (!pendingRef.current.length && !yesRef.current) setBusy(false);
          fn();
        }, at - now);
        pendingRef.current.push(timer);
      },
      startYes: (word) => {
        if (yesRef.current) clearInterval(yesRef.current);
        setBusy(true);
        yesRef.current = setInterval(() => {
          setLines((prev) => [...prev, word].slice(-80));
        }, 120);
      },
      trackAsync: (promise: Promise<unknown>) => {
        setBusy(true);
        void promise.finally(() => {
          if (!pendingRef.current.length && !yesRef.current) setBusy(false);
        });
      },
      showHackWarning: () => setHackWarning(true),
      showAtField: () => {
        if (atTimerRef.current) clearTimeout(atTimerRef.current);
        setAtField(true);
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        atTimerRef.current = setTimeout(() => setAtField(false), reduced ? 900 : 2600);
      },
    });
    if (typeof result === 'string') return result;
    if (result === false) ctx.ok = false;
    return currentCwd;
  }

  function run(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (busy) return;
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
          const isBanner = line.startsWith('\u0001');
          return (
            <div
              key={i}
              className={isError ? 'term-err' : isBanner ? 'term-out term-banner' : 'term-out'}
              style={isBanner ? { fontSize: `min(var(--fs-sm), ${(150 / Math.max(line.length, 1)).toFixed(2)}vw)` } : undefined}
            >
              {(isBanner ? line.slice(1) : line) || ' '}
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
          {busy ? <span className="term-spinner" aria-label={zh ? '執行中' : 'running'} /> : prompt()}
        </span>
        <input
          id="terminal-input"
          ref={inputRef}
          value={busy ? '' : value}
          readOnly={busy}
          placeholder={busy ? (zh ? '執行中… Ctrl+C 中斷' : 'running… Ctrl+C to interrupt') : 'help'}
          aria-busy={busy}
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
              pendingRef.current.forEach(clearTimeout);
              pendingRef.current = [];
              setBusy(false);
              setLines((prev) => [...prev, `${prompt()} ${value}^C`].slice(-80));
              setValue('');
            }
          }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </form>
      {game === 'snake' && <SnakeGame onClose={closeGame} options={gameOptions} zh={zh} />}
      {game === 'tetris' && <TetrisGame onClose={closeGame} options={gameOptions} zh={zh} />}
      {game === '2048' && <Game2048 onClose={closeGame} options={gameOptions} zh={zh} />}
      {hackWarning && <HackOverlay zh={zh} onDone={closeHackWarning} />}
      {egg && (
        <div className={`egg-run egg-${egg}`} aria-hidden="true" onAnimationEnd={() => setEgg(null)}>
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

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const ASCII = [
  "  _    _                  __   ___",
  " | |  | |                 \\ \\ / (_)",
  " | |__| |_   _  __ _ _ __  \\ V / _  __ _ _ __   __ _",
  " |  __  | | | |/ _` | '_ \\  > < | |/ _` | '_ \\ / _` |",
  " | |  | | |_| | (_| | | | |/ . \\| | (_| | | | | (_| |",
  " |_|  |_|\\__,_|\\__,_|_| |_/_/ \\_\\_|\\__,_|_| |_|\\__, |",
  "                                                __/ |",
  "                                               |___/",
].join('\n');

const BOOT_LINES = [
  'huanxiang.io BIOS v1.0 — phosphor systems inc.',
  'CPU: virtual x86_64 @ 3.40GHz ......... OK',
  'memory check: 16384 MB ............... OK',
  '[    0.000000] Linux version 6.8.0-huanxiang (gcc 13.2)',
  '[    0.041337] Command line: root=/dev/portal ro quiet',
  '[    0.128904] pci 0000:00:02.0: VGA compatible controller',
  '[    0.256112] EXT4-fs (sda1): mounted filesystem /',
  '[    0.384771] net eth0: link up, 1000 Mbps, full duplex',
  'starting udev ........................ OK',
  'mounting /products ................... OK',
  'loading nexa-home .................... OK',
  'loading eva-archive .................. OK',
  'loading homebox, gallery-go .......... OK',
  'loading stock-portfolio-manager ...... OK',
  'mounting /usr/games .................. OK',
  'phosphor theme: green, CRT on ........ OK',
  'starting terminal .................... OK',
  'huanxiang.io login: huanxiang',
  'last login: just now on tty1',
  '$ ',
];

const SHUTDOWN_LINES = [
  '$ reboot',
  'Broadcast message from huanxiang@portal (tty1):',
  'The system is going down for reboot NOW!',
  'stopping terminal .................... OK',
  'stopping eva-archive ................. OK',
  'stopping nexa-home ................... OK',
  'stopping homebox, gallery-go ......... OK',
  'unmounting /usr/games ................ OK',
  'syncing filesystems .................. OK',
  'unmounting /products ................. OK',
  'unmounting / ......................... OK',
  'sending SIGTERM to remaining processes',
  'system halted.',
];

type Phase = 'idle' | 'poweron' | 'boot' | 'reveal' | 'shutdown' | 'collapse' | 'off';

const CHAR_MS = 1;
const LINE_PAUSE_MS = 15;

export default function BootSequence() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [doneLines, setDoneLines] = useState<string[]>([]);
  const [partial, setPartial] = useState('');
  const [matrix, setMatrix] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    timersRef.current.push(setTimeout(fn, ms));
  }, []);

  /** Type lines character by character, with a block cursor at the typing point. */
  const typeLines = useCallback(
    (lines: string[], onDone: () => void) => {
      setDoneLines([]);
      setPartial('');
      let lineIdx = 0;
      let charIdx = 0;
      const step = () => {
        const line = lines[lineIdx];
        if (charIdx < line.length) {
          charIdx += 1;
          setPartial(line.slice(0, charIdx));
          // Bursty serial output: fast runs, stalls, pauses at punctuation.
          const ch = line[charIdx - 1];
          const roll = Math.random();
          let delay: number;
          if (ch === '.') delay = 2 + Math.random() * 6;
          else if (' :/[]()'.includes(ch)) delay = 2 + Math.random() * 8;
          else if (roll < 0.06) delay = 15 + Math.random() * 35; // stall
          else if (roll < 0.55) delay = 1 + Math.random() * 5; // burst
          else delay = CHAR_MS + Math.random() * 4;
          later(step, delay);
        } else {
          setDoneLines((prev) => [...prev, line]);
          setPartial('');
          lineIdx += 1;
          charIdx = 0;
          if (lineIdx < lines.length) later(step, Math.random() < 0.18 ? 40 + Math.random() * 80 : 20 + Math.random() * LINE_PAUSE_MS);
          else later(onDone, 3000);
        }
      };
      later(step, 120);
    },
    [later],
  );

  const playBoot = useCallback(() => {
    clearTimers();
    setPhase('poweron');
    setDoneLines([]);
    setPartial('');
    later(() => {
      setPhase('boot');
      typeLines(BOOT_LINES, () => {
        setPhase('reveal');
        sessionStorage.setItem('portal-booted', '1');
        later(() => setPhase('idle'), 650);
      });
    }, 900);
  }, [clearTimers, later, typeLines]);

  const playReboot = useCallback(() => {
    clearTimers();
    setPhase('shutdown');
    typeLines(SHUTDOWN_LINES, () => {
      setPhase('collapse');
      later(() => setPhase('off'), 520);
      later(playBoot, 520 + 950);
    });
  }, [clearTimers, later, playBoot, typeLines]);

  // Lock page scroll (and hide the scrollbar) while boot/shutdown runs.
  useEffect(() => {
    if (phase === 'idle') return;
    document.documentElement.classList.add('boot-lock');
    return () => document.documentElement.classList.remove('boot-lock');
  }, [phase]);

  // Boot once per session on first load; reduced motion skips it.
  useEffect(() => {
    if (sessionStorage.getItem('portal-booted')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sessionStorage.setItem('portal-booted', '1');
      return;
    }
    playBoot();
  }, [playBoot]);

  // Reboot button / terminal `reboot` command.
  useEffect(() => {
    const onMatrix = () => setMatrix(true);
    window.addEventListener('portal-reboot', playReboot);
    window.addEventListener('portal-matrix', onMatrix);
    return () => {
      window.removeEventListener('portal-reboot', playReboot);
      window.removeEventListener('portal-matrix', onMatrix);
    };
  }, [playReboot]);

  // Konami code → matrix rain.
  useEffect(() => {
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      pos = e.key === code[pos] ? pos + 1 : e.key === code[0] ? 1 : 0;
      if (pos === code.length) {
        pos = 0;
        setMatrix(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!matrix) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const chars = 'アイウエオカキクケコサシスセソ0123456789<>/\\|=+*';
    const size = 16;
    const cols = Math.floor(canvas.width / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const timer = setInterval(() => {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#8dff8a';
      ctx.font = `${size}px monospace`;
      drops.forEach((y, i) => {
        ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * size, y * size);
        drops[i] = y * size > canvas.height && Math.random() > 0.976 ? 0 : y + 1;
      });
    }, 50);
    const stopOnKey = () => setMatrix(false);
    window.addEventListener('keydown', stopOnKey);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', stopOnKey);
    };
  }, [matrix]);

  const typing = phase === 'boot' || phase === 'shutdown';

  return (
    <>
      {phase !== 'idle' && (
        <div
          className={`boot-overlay phase-${phase}`}
          role="presentation"
        >
          <div className="crt-screen">
            {(phase === 'boot' || phase === 'poweron') && (
              <pre className="ascii" aria-hidden="true">{ASCII}</pre>
            )}
            {typing && (
              <div className="boot-lines" aria-hidden="true">
                {doneLines.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
                <div>
                  {partial}
                  <span className="block-cursor" />
                </div>
              </div>
            )}
            {phase === 'collapse' && (
              <div className="boot-lines" aria-hidden="true">
                {doneLines.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            )}
          </div>
          <div className="crt-rollbar" aria-hidden="true" />
        </div>
      )}
      {matrix && (
        <canvas
          ref={canvasRef}
          className="matrix-rain"
          aria-hidden="true"
          onClick={() => setMatrix(false)}
        />
      )}
    </>
  );
}

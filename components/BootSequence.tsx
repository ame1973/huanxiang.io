'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const ASCII = String.raw`
 _   _                     __  __ _
| | | |_   _  __ _ _ __    \ \/ /(_) __ _ _ __   __ _
| |_| | | | |/ _\` | '_ \    \  / | |/ _\` | '_ \ / _\` |
|  _  | |_| | (_| | | | |   /  \ | | (_| | | | | (_| |
|_| |_|\__,_|\__,_|_| |_|  /_/\_\_|_|\__,_|_| |_|\__, |
                                                |___/`;

const BOOT_LINES = [
  'huanxiang.io BIOS v1.0',
  'memory check ............ OK',
  'loading products ........ nexa-home, eva-archive',
  'starting terminal ....... OK',
];

const SHUTDOWN_LINES = [
  'Broadcast message from huanxiang@portal:',
  'The system is going down for reboot NOW!',
  'stopping terminal ....... OK',
  'unmounting /products .... OK',
  'system halted.',
];

type Phase = 'idle' | 'shutdown' | 'off' | 'boot';

export default function BootSequence() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [lines, setLines] = useState<string[]>([]);
  const [matrix, setMatrix] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const playBoot = useCallback(() => {
    clearTimers();
    setPhase('boot');
    setLines([]);
    BOOT_LINES.forEach((line, i) => {
      timersRef.current.push(
        setTimeout(() => setLines((prev) => [...prev, line]), 460 * (i + 1)),
      );
    });
    timersRef.current.push(
      setTimeout(() => {
        setPhase('idle');
        sessionStorage.setItem('portal-booted', '1');
      }, 460 * BOOT_LINES.length + 900),
    );
  }, [clearTimers]);

  const playReboot = useCallback(() => {
    clearTimers();
    setPhase('shutdown');
    setLines([]);
    SHUTDOWN_LINES.forEach((line, i) => {
      timersRef.current.push(
        setTimeout(() => setLines((prev) => [...prev, line]), 420 * (i + 1)),
      );
    });
    const haltAt = 420 * SHUTDOWN_LINES.length + 600;
    timersRef.current.push(setTimeout(() => setPhase('off'), haltAt));
    timersRef.current.push(setTimeout(playBoot, haltAt + 1100));
  }, [clearTimers, playBoot]);

  const skip = useCallback(() => {
    clearTimers();
    setPhase('idle');
    sessionStorage.setItem('portal-booted', '1');
  }, [clearTimers]);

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
    window.addEventListener('portal-reboot', playReboot);
    return () => window.removeEventListener('portal-reboot', playReboot);
  }, [playReboot]);

  // Any key skips shutdown/boot.
  useEffect(() => {
    if (phase === 'idle') return;
    window.addEventListener('keydown', skip, { once: true });
    return () => window.removeEventListener('keydown', skip);
  }, [phase, skip]);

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
    const stop = setTimeout(() => setMatrix(false), 6000);
    return () => {
      clearInterval(timer);
      clearTimeout(stop);
    };
  }, [matrix]);

  return (
    <>
      {phase !== 'idle' && (
        <div
          className={`boot-overlay${phase === 'off' ? ' screen-off' : ''}`}
          role="presentation"
          onClick={skip}
        >
          {phase === 'boot' && (
            <pre className="ascii" aria-hidden="true">{ASCII}</pre>
          )}
          {phase !== 'off' && (
            <div className="boot-lines">
              {lines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          )}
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

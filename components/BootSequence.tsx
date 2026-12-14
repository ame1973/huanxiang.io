'use client';

import { useEffect, useRef, useState } from 'react';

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

export default function BootSequence() {
  const [bootLines, setBootLines] = useState<string[]>([]);
  const [booting, setBooting] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Boot sequence once per session; click or any key skips. Reduced motion skips entirely.
  useEffect(() => {
    if (sessionStorage.getItem('portal-booted')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sessionStorage.setItem('portal-booted', '1');
      return;
    }
    setBooting(true);
    const timers: ReturnType<typeof setTimeout>[] = [];
    BOOT_LINES.forEach((line, i) => {
      timers.push(setTimeout(() => setBootLines((prev) => [...prev, line]), 180 * (i + 1)));
    });
    timers.push(
      setTimeout(() => {
        setBooting(false);
        sessionStorage.setItem('portal-booted', '1');
      }, 180 * BOOT_LINES.length + 500),
    );
    const skip = () => {
      timers.forEach(clearTimeout);
      setBooting(false);
      sessionStorage.setItem('portal-booted', '1');
    };
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', skip);
    };
  }, []);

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
      {booting && (
        <div
          className="boot-overlay"
          role="presentation"
          onClick={() => {
            setBooting(false);
            sessionStorage.setItem('portal-booted', '1');
          }}
        >
          <pre className="ascii" aria-hidden="true">{ASCII}</pre>
          <div className="boot-lines">
            {bootLines.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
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

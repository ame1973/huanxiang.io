'use client';

import { useEffect, useRef } from 'react';

export default function SnakeGame({ onClose, options, zh }: { onClose: () => void; options?: Record<string, string>; zh?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cell = 18;
    const cols = 24;
    const rows = 18;
    canvas.width = cols * cell;
    canvas.height = rows * cell;
    let snake = [{ x: 12, y: 9 }, { x: 11, y: 9 }, { x: 10, y: 9 }];
    let dir = { x: 1, y: 0 };
    const queue: { x: number; y: number }[] = [];
    let food = { x: 16, y: 9 };
    let score = 0;
    let alive = true;

    const placeFood = () => {
      do {
        food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
      } while (snake.some((s) => s.x === food.x && s.y === food.y));
    };

    const draw = () => {
      ctx.fillStyle = '#030503';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffa028';
      ctx.fillRect(food.x * cell + 2, food.y * cell + 2, cell - 4, cell - 4);
      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#d8ffd2' : '#8dff8a';
        ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2);
      });
      ctx.fillStyle = '#8dff8a';
      ctx.font = '14px monospace';
      ctx.fillText(`score ${score}${alive ? '' : '  GAME OVER — R restart, Esc quit'}`, 8, 16);
    };

    const tick = () => {
      if (!alive) return;
      const queued = queue.shift();
      if (queued && (queued.x !== -dir.x || queued.y !== -dir.y)) dir = queued;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (
        head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows ||
        snake.some((s) => s.x === head.x && s.y === head.y)
      ) {
        alive = false;
        draw();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        placeFood();
      } else snake.pop();
      draw();
    };

    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, { x: number; y: number }> = {
        ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
      };
      if (e.key === 'Escape' || e.key === 'q') { onClose(); return; }
      const d = map[e.key];
      if (d) {
        e.preventDefault();
        e.stopPropagation();
        const last = queue[queue.length - 1] ?? dir;
        if ((d.x !== -last.x || d.y !== -last.y) && (d.x !== last.x || d.y !== last.y) && queue.length < 3) queue.push(d);
      }
      if ((e.key === 'r' || e.key === 'R') && !alive) {
        snake = [{ x: 12, y: 9 }, { x: 11, y: 9 }, { x: 10, y: 9 }];
        dir = { x: 1, y: 0 };
        queue.length = 0;
        score = 0;
        alive = true;
        placeFood();
        draw();
      }
    };
    window.addEventListener('keydown', onKey, true);
    draw();
    const speed = Math.min(300, Math.max(40, Number(options?.speed) || 130));
    const timer = setInterval(tick, speed);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [onClose, options]);

  return (
    <div className="game-overlay" role="dialog" aria-label="Snake">
      <canvas ref={canvasRef} />
      <button type="button" className="game-close" onClick={onClose}>esc ✕</button>
    </div>
  );
}

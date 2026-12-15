'use client';

import { useEffect, useRef } from 'react';

const SHAPES: number[][][] = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 0], [0, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
];
const COLOURS = ['#4dd8ff', '#ffd93d', '#b983ff', '#6bcb77', '#ff6b6b', '#ffa028', '#8dff8a'];

export default function TetrisGame({ onClose, options, zh }: { onClose: () => void; options?: Record<string, string>; zh?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cols = 10;
    const rows = 20;
    const cell = 20;
    canvas.width = cols * cell + 110;
    canvas.height = rows * cell;
    const board: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
    let nextPiece = spawn();
    let piece = spawn();
    let score = 0;
    let lines = (Math.min(15, Math.max(1, Number(options?.level) || 1)) - 1) * 10;
    let alive = true;

    function spawn() {
      const i = Math.floor(Math.random() * SHAPES.length);
      return { shape: SHAPES[i].map((r) => [...r]), colour: i + 1, x: 3, y: 0 };
    }
    function collides(p = piece, dx = 0, dy = 0, shape = p.shape) {
      return shape.some((row, y) =>
        row.some((v, x) => {
          if (!v) return false;
          const bx = p.x + x + dx;
          const by = p.y + y + dy;
          return bx < 0 || bx >= cols || by >= rows || (by >= 0 && board[by][bx] > 0);
        }),
      );
    }
    function draw() {
      ctx!.fillStyle = '#030503';
      ctx!.fillRect(0, 0, canvas!.width, canvas!.height);
      const cellDraw = (x: number, y: number, c: number) => {
        ctx!.fillStyle = COLOURS[c - 1];
        ctx!.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      };
      board.forEach((row, y) => row.forEach((v, x) => { if (v) cellDraw(x, y, v); }));
      piece.shape.forEach((row, y) => row.forEach((v, x) => { if (v) cellDraw(piece.x + x, piece.y + y, piece.colour); }));
      ctx!.strokeStyle = '#234023';
      ctx!.strokeRect(0.5, 0.5, cols * cell - 1, rows * cell - 1);
      ctx!.fillStyle = '#8dff8a';
      ctx!.font = '14px monospace';
      ctx!.fillText(`score`, cols * cell + 14, 30);
      ctx!.fillText(String(score), cols * cell + 14, 52);
      ctx!.fillText(`lines`, cols * cell + 14, 84);
      ctx!.fillText(String(lines), cols * cell + 14, 106);
      ctx!.fillText('next', cols * cell + 14, 138);
      nextPiece.shape.forEach((row, y) => row.forEach((v, x) => {
        if (v) {
          ctx!.fillStyle = COLOURS[nextPiece.colour - 1];
          ctx!.fillRect(cols * cell + 14 + x * 14, 148 + y * 14, 12, 12);
        }
      }));
      ctx!.fillStyle = '#8dff8a';
      ctx!.fillText(`level ${Math.floor(lines / 10) + 1}`, cols * cell + 14, 210);
      if (!alive) ctx!.fillText('GAME OVER', cols * cell + 14, 240);
      ctx!.fillText('R restart', cols * cell + 14, 262);
    }
    function lock() {
      piece.shape.forEach((row, y) => row.forEach((v, x) => {
        if (v && piece.y + y >= 0) board[piece.y + y][piece.x + x] = piece.colour;
      }));
      let cleared = 0;
      for (let y = rows - 1; y >= 0; y -= 1) {
        if (board[y].every((v) => v > 0)) {
          board.splice(y, 1);
          board.unshift(Array(cols).fill(0));
          cleared += 1;
          y += 1;
        }
      }
      lines += cleared;
      score += [0, 100, 300, 500, 800][cleared];
      piece = nextPiece;
      nextPiece = spawn();
      if (collides()) alive = false;
    }
    function step() {
      if (!alive) return;
      if (!collides(piece, 0, 1)) piece.y += 1;
      else lock();
      draw();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'q') { onClose(); return; }
      if ((e.key === 'r' || e.key === 'R') && !alive) {
        board.forEach((row) => row.fill(0));
        score = 0; lines = 0; alive = true;
        piece = spawn(); nextPiece = spawn();
        draw();
        return;
      }
      if (!alive) return;
      if (e.key === 'ArrowLeft' && !collides(piece, -1, 0)) piece.x -= 1;
      else if (e.key === 'ArrowRight' && !collides(piece, 1, 0)) piece.x += 1;
      else if (e.key === 'ArrowDown') { if (!collides(piece, 0, 1)) { piece.y += 1; score += 1; } }
      else if (e.key === 'ArrowUp') {
        const rotated = piece.shape[0].map((_, i) => piece.shape.map((r) => r[i]).reverse());
        for (const kick of [0, -1, 1, -2, 2]) {
          if (!collides(piece, kick, 0, rotated)) { piece.x += kick; piece.shape = rotated; break; }
        }
      } else if (e.key === ' ') {
        while (!collides(piece, 0, 1)) { piece.y += 1; score += 2; }
        lock();
      } else return;
      e.preventDefault();
      draw();
    };
    window.addEventListener('keydown', onKey, true);
    draw();
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      step();
      timer = setTimeout(loop, Math.max(90, 550 - Math.floor(lines / 10) * 45));
    };
    timer = setTimeout(loop, 550);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [onClose, options]);

  return (
    <div className="game-overlay" role="dialog" aria-label="Tetris">
      <canvas ref={canvasRef} />
      <button type="button" className="game-close" onClick={onClose}>esc ✕</button>
    </div>
  );
}

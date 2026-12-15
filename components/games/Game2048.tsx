'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Board = number[][];

const empty = (): Board => Array.from({ length: 4 }, () => Array(4).fill(0));

function spawn(board: Board): Board {
  const cells: [number, number][] = [];
  board.forEach((row, y) => row.forEach((v, x) => { if (!v) cells.push([y, x]); }));
  if (!cells.length) return board;
  const [y, x] = cells[Math.floor(Math.random() * cells.length)];
  const next = board.map((r) => [...r]);
  next[y][x] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slide(row: number[]): { row: number[]; gained: number } {
  const vals = row.filter(Boolean);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < vals.length; i += 1) {
    if (vals[i] === vals[i + 1]) {
      out.push(vals[i] * 2);
      gained += vals[i] * 2;
      i += 1;
    } else out.push(vals[i]);
  }
  while (out.length < 4) out.push(0);
  return { row: out, gained };
}

const COLOURS: Record<number, string> = {
  2: '#1d3a1d', 4: '#265026', 8: '#2e6b2e', 16: '#3a8a3a', 32: '#4da34d',
  64: '#63bd63', 128: '#8dff8a', 256: '#ffd93d', 512: '#ffa028',
  1024: '#ff6b6b', 2048: '#ff3d3d',
};

export default function Game2048({ onClose, options, zh }: { onClose: () => void; options?: Record<string, string>; zh?: boolean }) {
  const [board, setBoard] = useState<Board>(() => spawn(spawn(empty())));
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const move = useCallback((dir: 'left' | 'right' | 'up' | 'down') => {
    setBoard((prev) => {
      let gained = 0;
      let next: Board;
      if (dir === 'left' || dir === 'right') {
        next = prev.map((row) => {
          const r = dir === 'left' ? slide(row) : slide([...row].reverse());
          gained += r.gained;
          return dir === 'left' ? r.row : r.row.reverse();
        });
      } else {
        next = empty();
        for (let x = 0; x < 4; x += 1) {
          const col = prev.map((row) => row[x]);
          const r = dir === 'up' ? slide(col) : slide([...col].reverse());
          gained += r.gained;
          const vals = dir === 'up' ? r.row : r.row.reverse();
          vals.forEach((v, y) => { next[y][x] = v; });
        }
      }
      if (JSON.stringify(next) === JSON.stringify(prev)) return prev;
      setScore((s) => s + gained);
      if (next.flat().includes(2048)) setWon(true);
      const withTile = spawn(next);
      const stuck = !withTile.flat().includes(0) &&
        withTile.every((row, y) => row.every((v, x) =>
          v !== withTile[y][x + 1] && v !== withTile[y + 1]?.[x]));
      if (stuck) setOver(true);
      return withTile;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'q') { onClose(); return; }
      const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
        ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
        a: 'left', d: 'right', w: 'up', s: 'down',
      };
      const dir = map[e.key];
      if (dir) { e.preventDefault(); move(dir); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, onClose]);

  const restart = () => {
    setBoard(spawn(spawn(empty())));
    setScore(0);
    setOver(false);
    setWon(false);
  };

  return (
    <div
      className="game-overlay"
      role="dialog"
      aria-label="2048"
      onTouchStart={(e) => { touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const start = touchRef.current;
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      }}
    >
      <div className="g2048">
        <div className="g2048-head">
          <span>2048</span>
          <span>{zh ? '分數' : 'score'} {score}</span>
          <button type="button" onClick={restart}>{zh ? '重新開始' : 'restart'}</button>
        </div>
        <div className="g2048-grid">
          {board.flatMap((row, y) => row.map((v, x) => (
            <div
              key={`${y}-${x}`}
              className="g2048-cell"
              style={{ background: v ? COLOURS[v] ?? '#ff3d3d' : '#0d140d', color: v >= 128 ? '#041004' : '#d8ffd2' }}
            >
              {v || ''}
            </div>
          )))}
        </div>
        {(over || won) && (
          <p className="g2048-status">{won ? (zh ? '2048！你贏咗。' : '2048! You win.') : (zh ? '遊戲結束' : 'GAME OVER')} <button type="button" onClick={restart}>{zh ? '再嚟' : 'again'}</button></p>
        )}
        <p className="g2048-hint">{zh ? '方向鍵／WASD／滑動，Esc 退出' : 'Arrow keys / WASD / swipe, Esc to quit'}</p>
      </div>
      <button type="button" className="game-close" onClick={onClose}>esc ✕</button>
    </div>
  );
}

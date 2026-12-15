'use client';

import { useEffect, useState } from 'react';

export default function HackOverlay({ zh, onDone }: { zh: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState<'warning' | 'magi'>('warning');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('magi'), 2400);
    const t2 = setTimeout(onDone, 5200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  if (phase === 'warning') {
    return (
      <div className="hack-overlay hack-warning" role="alert">
        <div className="hack-stripes" />
        <div className="hack-warning-box">
          <div className="hack-warning-kanji">警告</div>
          <div className="hack-warning-en">WARNING</div>
          <div className="hack-warning-sub">
            {zh ? '不明入侵訊號接近中' : 'UNIDENTIFIED INTRUSION APPROACHING'}
          </div>
          <div className="hack-warning-code">PATTERN ORANGE — CODE 777</div>
        </div>
        <div className="hack-stripes" />
      </div>
    );
  }

  return (
    <div className="hack-overlay hack-magi" role="alert">
      <div className="magi-title">MAGI SYSTEM</div>
      <div className="magi-sub">{zh ? '防護介入 — 三賢者表決中' : 'DEFENSE INTERVENTION — DELIBERATING'}</div>
      <div className="magi-units">
        {['MELCHIOR-1', 'BALTHASAR-2', 'CASPER-3'].map((name, i) => (
          <div key={name} className="magi-unit" style={{ animationDelay: `${i * 0.55}s` }}>
            <div className="magi-unit-name">{name}</div>
            <div className="magi-unit-verdict">{zh ? '拒絕' : 'DENY'}</div>
          </div>
        ))}
      </div>
      <div className="magi-result">
        {zh ? '表決結果 3 : 0 — 入侵已阻斷' : 'VOTE 3 : 0 — INTRUSION BLOCKED'}
      </div>
    </div>
  );
}

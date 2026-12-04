'use client';

// Interactive mission games (Techverse). Server grades via /play — these just
// collect the student's answer and render feedback. Engines: sequence, choice, categorize.
import { useState } from 'react';
import { studentIC } from '@/lib/api';
import { T } from './IC5Shell';

function SequenceGame({ cfg, onAnswer }) {
  const [order, setOrder] = useState(cfg.items.map((i) => i.id));
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[idx], next[j]] = [next[j], next[idx]];
    setOrder(next);
    onAnswer(next);
  };
  const label = (id) => cfg.items.find((i) => i.id === id)?.text;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {order.map((id, i) => (
        <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: T.panel, border: `1px solid ${T.line2}`, borderRadius: 12, padding: '10px 12px' }}>
          <span style={{ font: "700 13px 'JetBrains Mono', monospace", color: T.gold, width: 22 }}>{i + 1}</span>
          <span style={{ flex: 1, fontSize: 14, color: T.ink }}>{label(id)}</span>
          <button onClick={() => move(i, -1)} disabled={i === 0} style={arrowBtn}>↑</button>
          <button onClick={() => move(i, 1)} disabled={i === order.length - 1} style={arrowBtn}>↓</button>
        </div>
      ))}
    </div>
  );
}

function ChoiceGame({ cfg, onAnswer }) {
  const [sel, setSel] = useState(cfg.multi ? [] : null);
  const pick = (i) => {
    if (cfg.multi) {
      const next = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
      setSel(next); onAnswer(next);
    } else { setSel(i); onAnswer(i); }
  };
  const on = (i) => cfg.multi ? sel.includes(i) : sel === i;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {cfg.multi && <p style={{ color: T.muted2, fontSize: 12, margin: 0 }}>Select all that apply.</p>}
      {cfg.options.map((opt, i) => (
        <button key={i} onClick={() => pick(i)} style={{
          textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
          background: on(i) ? 'rgba(242,199,121,.14)' : T.panel, border: `1px solid ${on(i) ? T.gold : T.line2}`,
          borderRadius: 12, padding: '12px 14px', color: T.ink, font: "400 14px 'Instrument Sans'",
        }}>
          <span style={{ width: 20, height: 20, borderRadius: cfg.multi ? 6 : 999, border: `2px solid ${on(i) ? T.gold : T.line2}`, background: on(i) ? T.gold : 'transparent', flex: 'none' }} />
          {opt}
        </button>
      ))}
    </div>
  );
}

function CategorizeGame({ cfg, onAnswer }) {
  const [placed, setPlaced] = useState({}); // itemId -> bucket
  const assign = (itemId, bucket) => {
    const next = { ...placed, [itemId]: bucket };
    setPlaced(next); onAnswer(next);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {cfg.items.map((it) => (
        <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ flex: '1 1 120px', fontSize: 14, color: T.ink }}>{it.text}</span>
          {cfg.buckets.map((b) => (
            <button key={b} onClick={() => assign(it.id, b)} style={{
              padding: '7px 13px', borderRadius: 999, cursor: 'pointer',
              background: placed[it.id] === b ? 'rgba(242,199,121,.16)' : T.panel,
              border: `1px solid ${placed[it.id] === b ? T.gold : T.line2}`,
              color: placed[it.id] === b ? T.gold : T.muted, font: "600 12.5px 'Space Grotesk'",
            }}>{b}</button>
          ))}
        </div>
      ))}
    </div>
  );
}

const arrowBtn = {
  width: 30, height: 30, borderRadius: 8, border: `1px solid ${T.line2}`, background: T.panel2,
  color: T.ink, cursor: 'pointer', font: '600 14px sans-serif', flex: 'none',
};

export default function MissionGame({ mission, onComplete }) {
  const cfg = mission.interactiveConfig || {};
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const play = async () => {
    setBusy(true); setResult(null);
    try {
      const r = await studentIC.playMission5(mission._id, answer);
      setResult(r);
      if (r.correct) onComplete?.(r);
    } catch (e) {
      setResult({ correct: false, feedback: e?.response?.data?.error || 'Could not submit.' });
    } finally { setBusy(false); }
  };

  const Engine = cfg.engine === 'sequence' ? SequenceGame : cfg.engine === 'categorize' ? CategorizeGame : ChoiceGame;
  const solved = result?.correct;

  return (
    <section style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: T.radius, padding: 20 }}>
      <h3 style={{ font: "600 12px 'Space Grotesk'", letterSpacing: '.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 6px' }}>Interactive Challenge</h3>
      <p style={{ color: T.text, fontSize: 15, margin: '0 0 16px', lineHeight: 1.5 }}>{cfg.prompt}</p>

      {!solved && <Engine cfg={cfg} onAnswer={setAnswer} />}

      {result && (
        <p style={{ color: result.correct ? T.green : '#ff9a9a', fontSize: 14, marginTop: 14, fontWeight: 600 }}>
          {result.correct ? `✓ Solved! +${result.xpAwarded} XP${result.newBadges?.length ? ` · Badge: ${result.newBadges.join(', ')}` : ''}` : (result.feedback || 'Not quite — try again.')}
          {result.total ? ` (${result.passed}/${result.total})` : ''}
        </p>
      )}

      {!solved && (
        <button onClick={play} disabled={busy || answer == null} style={{
          marginTop: 16, padding: '11px 24px', borderRadius: 12, background: T.gold, border: 'none',
          color: '#071116', cursor: 'pointer', font: "700 14px 'Space Grotesk'", opacity: busy || answer == null ? .5 : 1,
        }}>{busy ? 'Checking…' : result ? 'Try again' : 'Check my answer'}</button>
      )}
    </section>
  );
}

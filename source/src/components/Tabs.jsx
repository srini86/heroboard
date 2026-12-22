import { useState } from "react";
import { COLOURS, DEEDS, MISTAKES, badgesOf, earnedOf, levelOf, streakOf } from "../logic.js";
import { Face } from "./Kids.jsx";

export function Actions({ kid, onDeed, onAdjust }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [why, setWhy] = useState("");
  const grid = (items, bad) => (
    <div className="grid-2" style={{ marginBottom: 16 }}>
      {items.map((d) => (
        <button key={d.id} className={`deed-card ${bad ? "bad" : ""}`} onClick={() => onDeed(d)}>
          <div className="deed-icon">{d.icon}</div>
          <div className="deed-label">{d.label}</div>
          <div className={`chip ${bad ? "chip-red" : "chip-green"}`}>{bad ? "" : "+"}{d.coins} 🪙</div>
        </button>
      ))}
    </div>
  );
  return (
    <div>
      <p className="section-label">✅ Good deeds — awarding to <strong>{kid.name}</strong></p>
      {grid(DEEDS)}
      <p className="section-label">❌ Mistakes — deduct coins</p>
      {grid(MISTAKES, true)}
      <button className="btn btn-secondary btn-full" style={{ marginBottom: 8 }} onClick={() => setOpen(!open)}>✏️ Manual point adjustment</button>
      {open && (
        <div className="card">
          <div className="form-group">
            <label>Amount (negative to deduct)</label>
            <input className="form-input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 20 or -5" />
          </div>
          <div className="form-group">
            <label>Reason (optional)</label>
            <input className="form-input" value={why} onChange={(e) => setWhy(e.target.value)} />
          </div>
          <button className="btn btn-purple btn-full" disabled={!parseInt(amount)}
            onClick={() => { onAdjust(parseInt(amount), why); setAmount(""); setWhy(""); setOpen(false); }}>Apply</button>
        </div>
      )}
    </div>
  );
}

export function Rewards({ kid, state, parent, onClaim, onEdit }) {
  const [wiggle, setWiggle] = useState(null);
  const rewards = (state.rewards || []).filter((r) => r.active !== false);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <p className="section-label">🎁 {parent ? `Redeem for ${kid.name}` : "Rewards you can earn"}</p>
        {parent && <button className="mini-btn plain" onClick={onEdit}>✏️ Edit</button>}
      </div>
      <div className="grid-2">
        {rewards.map((r) => {
          const ready = kid.coins >= r.cost;
          return (
            <button key={r.id} className={`deed-card ${ready ? "" : "locked"} ${wiggle === r.id ? "wiggle" : ""}`}
              style={{ borderColor: ready ? "#ffbe00" : "#e0e0e0" }}
              onAnimationEnd={() => setWiggle(null)}
              onClick={() => { if (!ready) setWiggle(r.id); onClaim(r); }}>
              <div className="deed-icon">{r.icon}</div>
              <div className="deed-label">{r.label}</div>
              <div className={`chip ${ready ? "chip-gold" : "chip-grey"}`}>{r.cost} 🪙</div>
              <div className="bar"><div style={{ width: `${Math.min(100, (kid.coins / r.cost) * 100)}%` }} /></div>
              <div className="to-go">{ready ? "Ready! 🎉" : `${r.cost - kid.coins} to go`}</div>
            </button>
          );
        })}
      </div>
      {!parent && <p className="empty" style={{ padding: 14, fontSize: 12 }}>Tap a reward to request it — a parent will approve!</p>}
    </div>
  );
}

export function History({ kid, submissions, parent, onUndo }) {
  const [confirming, setConfirming] = useState(null);
  const subs = submissions.filter((s) => s.kidId === kid.id && s.status !== "approved");
  const rows = [
    ...subs.sort((a, b) => (a.status === "pending" ? 0 : 1) - (b.status === "pending" ? 0 : 1)).map((s) => ({
      ...s,
      id: "sub_" + s.id,
      coins: 0,
      note: true,
      icon: s.type === "reward" ? "🎁" : "📝",
      label: s.status === "pending"
        ? `🕐 Pending${s.type === "reward" ? " reward" : ""}: ${s.label}`
        : `❌ ${s.type === "reward" ? "Reward denied" : "Rejected"}: ${s.label}${s.rejectNote ? ` — "${s.rejectNote}"` : ""}`,
    })),
    ...kid.history,
  ];
  if (!rows.length)
    return <div className="empty"><div className="empty-icon">🌟</div><p>No activity yet — start earning!</p></div>;
  return (
    <div>
      <p className="section-label">📜 {kid.name}'s activity</p>
      {rows.map((e) => (
        <div key={e.id} className={`history-item ${e.undone ? "undone" : ""}`}>
          <span style={{ fontSize: 22 }}>{e.icon}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className={`hi-label ${e.undone ? "struck" : ""}`}>{e.label}</div>
            <div className="hi-date">{e.date} · {e.time}{e.undone ? " · undone" : ""}</div>
          </div>
          {!e.note && e.coins !== 0 && (
            <strong style={{ fontSize: 13, color: e.coins > 0 ? "#00b894" : "#ff4757" }}>{e.coins > 0 ? "+" : ""}{e.coins}🪙</strong>
          )}
          {parent && !e.note && !e.undone && (confirming === e.id ? (
            <>
              <button className="mini-btn btn-danger" onClick={() => { onUndo(e.id); setConfirming(null); }}>✓</button>
              <button className="mini-btn" onClick={() => setConfirming(null)}>✕</button>
            </>
          ) : (
            <button className="mini-btn plain" onClick={() => setConfirming(e.id)}>↩ Undo</button>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Submit({ kid, submissions, onSubmit }) {
  const [picked, setPicked] = useState(null);
  const [text, setText] = useState("");
  const deed = DEEDS.find((d) => d.id === picked);
  const label = deed?.label ?? text.trim();
  const waiting = submissions.filter((s) => s.kidId === kid.id && s.status === "pending");
  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <p className="section-label">✏️ Submit something you did!</p>
        <div className="grid-2" style={{ marginBottom: 12 }}>
          {DEEDS.map((d) => (
            <button key={d.id} className="deed-card" aria-pressed={picked === d.id}
              style={picked === d.id ? { borderColor: "#7c5cbf", background: "#ede8ff" } : undefined}
              onClick={() => setPicked(picked === d.id ? null : d.id)}>
              <div className="deed-icon">{d.icon}</div>
              <div className="deed-label">{d.label}</div>
            </button>
          ))}
        </div>
        <textarea className="form-input" placeholder="Or describe it yourself…" value={text} onChange={(e) => setText(e.target.value)} style={{ marginBottom: 12 }} />
        <button className="btn btn-purple btn-full" disabled={!label}
          onClick={() => onSubmit(label, deed?.icon, deed?.coins ?? null)}>🚀 Submit for approval</button>
      </div>
      {waiting.length > 0 && <p className="section-label">🕐 Waiting ({waiting.length})</p>}
      {waiting.map((s) => (
        <div key={s.id} className="history-item">
          <span style={{ fontSize: 22 }}>{s.icon}</span>
          <div><div className="hi-label">{s.label}</div><div className="hi-date">Submitted {s.date} · {s.time}</div></div>
        </div>
      ))}
    </div>
  );
}

export function Leaders({ kids, activeId }) {
  const ranked = [...kids].sort((a, b) => earnedOf(b) - earnedOf(a));
  const top = Math.max(1, earnedOf(ranked[0]));
  const me = kids.find((k) => k.id === activeId);
  return (
    <div>
      <p className="section-label">🏆 Hero board</p>
      {ranked.map((k, i) => (
        <div key={k.id} className="card leader" style={{ "--accent": COLOURS[k.accent] }}>
          <span style={{ fontSize: 24, width: 30 }}>{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
          <Face kid={k} size={40} />
          <div style={{ flex: 1 }}>
            <div className="kid-name">{k.name}</div>
            <div className="to-go">Level {levelOf(k)} · {earnedOf(k)} earned{streakOf(k) ? ` · 🔥 ${streakOf(k)}` : ""}</div>
            <div className="bar"><div style={{ width: `${(earnedOf(k) / top) * 100}%` }} /></div>
          </div>
        </div>
      ))}
      <p className="section-label" style={{ marginTop: 18 }}>🎖️ {me.name}'s badges</p>
      <div className="badges">
        {badgesOf(me).map((b) => (
          <div key={b.id} className={`badge ${b.got ? "" : "no"}`} aria-label={`${b.label}: ${b.got ? "earned" : "locked"}`}>
            <span>{b.icon}</span>{b.label}
          </div>
        ))}
      </div>
    </div>
  );
}

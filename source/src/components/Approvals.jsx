import { useState } from "react";
import { DEEDS } from "../logic.js";

function Request({ sub, kid, onApprove, onApproveReward, onReject }) {
  const reward = sub.type === "reward";
  const suggested = sub.coinsHint ?? DEEDS.find((d) => d.label === sub.label)?.coins ?? 10;
  const [coins, setCoins] = useState(suggested);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const short = reward && (kid?.coins ?? 0) < sub.rewardCost;
  return (
    <div className="card" style={{ marginBottom: 12, borderLeft: `4px solid ${reward ? "#ffbe00" : "#7c5cbf"}` }}>
      <span className="chip chip-purple">{kid?.name ?? "Kid"}{reward ? " · Reward request" : ""}</span>
      <div style={{ fontWeight: 700, margin: "6px 0 2px" }}>{sub.icon} {sub.label}</div>
      <div className="hi-date" style={{ marginBottom: 8 }}>{sub.date} · {sub.time}</div>
      {reward ? (
        <p className="to-go" style={{ marginBottom: 8 }}>Cost: {sub.rewardCost} coins ({short ? `only ${kid?.coins ?? 0} — not enough!` : `has ${kid.coins}`})</p>
      ) : (
        <label className="to-go" style={{ display: "block", marginBottom: 8 }}>
          Coins: <input className="form-input" type="number" min="1" max="50" value={coins} style={{ width: 80 }}
            onChange={(e) => setCoins(parseInt(e.target.value) || 1)} />
        </label>
      )}
      {rejecting ? (
        <>
          <input className="form-input" placeholder="Reason (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="btn-row">
            <button className="btn btn-secondary" onClick={() => setRejecting(false)}>Back</button>
            <button className="btn btn-danger" onClick={() => onReject(sub.id, note)}>Confirm ❌</button>
          </div>
        </>
      ) : (
        <div className="btn-row">
          <button className="btn btn-success" disabled={short} onClick={() => (reward ? onApproveReward(sub.id) : onApprove(sub.id, coins))}>✅ Approve</button>
          <button className="btn btn-secondary" onClick={() => setRejecting(true)}>❌ {reward ? "Deny" : "Reject"}</button>
        </div>
      )}
    </div>
  );
}

export function Approvals({ state, ...handlers }) {
  const pending = state.submissions.filter((s) => s.status === "pending");
  const done = state.submissions.filter((s) => s.status !== "pending").slice(0, 10);
  const kidOf = (s) => state.kids.find((k) => k.id === s.kidId);
  if (!pending.length && !done.length)
    return <div className="empty"><div className="empty-icon">✅</div><p>All clear — nothing to approve!</p></div>;
  return (
    <div>
      {pending.length > 0 && <p className="section-label">🕐 Waiting for you ({pending.length})</p>}
      {pending.map((s) => <Request key={s.id} sub={s} kid={kidOf(s)} {...handlers} />)}
      {done.length > 0 && <p className="section-label" style={{ marginTop: 16 }}>📋 Recent decisions</p>}
      {done.map((s) => (
        <div key={s.id} className="history-item">
          <span style={{ fontSize: 22 }}>{s.status === "approved" ? "✅" : "❌"}</span>
          <div>
            <div className="hi-label">{s.label} · {kidOf(s)?.name ?? "Kid"}</div>
            <div className="hi-date">
              {s.date} · {s.status === "approved" ? (s.type === "reward" ? `-${s.rewardCost} 🪙` : `+${s.coinsAwarded} 🪙`) : s.rejectNote || "Rejected"}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

import { useState } from "react";
import { AVATARS, COLOURS, REWARD_ICONS, newKid } from "../logic.js";
import { Face } from "./Kids.jsx";

export function Celebration({ icon, title, text, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="celebrate" role="status">
        <div style={{ fontSize: 80 }}>{icon}</div>
        <h2 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 28 }}>{title}</h2>
        <p>{text}</p>
      </div>
    </div>
  );
}

export function PinModal({ reason, correct, onSuccess, onCancel }) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (value === correct) return onSuccess();
    setWrong(true);
    setValue("");
  };
  return (
    <div className="overlay">
      <form className="modal" style={{ textAlign: "center" }} onSubmit={submit}>
        <div style={{ fontSize: 40 }}>🔐</div>
        <h3>{reason}</h3>
        <input className={`form-input ${wrong ? "error" : ""}`} type="password" inputMode="numeric" maxLength={6} autoFocus
          aria-label="Code" placeholder="••••" value={value} onChange={(e) => setValue(e.target.value)}
          style={{ textAlign: "center", fontSize: 24, letterSpacing: 8 }} />
        {wrong && <p style={{ color: "#ff4757", fontSize: 13, marginTop: 8 }}>Wrong code — try again</p>}
        <div className="btn-row" style={{ marginTop: 16 }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary">Unlock</button>
        </div>
      </form>
    </div>
  );
}

function KidForm({ kid, submitLabel, onSubmit, onCancel, onPhoto }) {
  const [form, setForm] = useState({ name: kid.name, avatar: kid.avatar, accent: kid.accent, passcode: kid.passcode || "0000" });
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  return (
    <div>
      <div className="form-group">
        <label>Name</label>
        <input className="form-input" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Arjun" />
      </div>
      <div className="form-group">
        <label>Kid passcode (4 digits)</label>
        <input className="form-input" type="password" maxLength={4} value={form.passcode} onChange={(e) => set({ passcode: e.target.value })} />
      </div>
      <div className="form-group">
        <label>Avatar</label>
        <div className="avatar-grid">
          {AVATARS.map((a) => (
            <button type="button" key={a} className={`avatar-btn ${form.avatar === a ? "selected" : ""}`} onClick={() => set({ avatar: a })}>{a}</button>
          ))}
        </div>
      </div>
      <div className="form-group">
        <label>Colour</label>
        <div style={{ display: "flex", gap: 8 }}>
          {Object.entries(COLOURS).map(([name, hex]) => (
            <button type="button" key={name} aria-label={name} onClick={() => set({ accent: name })}
              style={{ width: 30, height: 30, borderRadius: "50%", background: hex, border: `3px solid ${form.accent === name ? "#1a1a2e" : "transparent"}` }} />
          ))}
        </div>
      </div>
      {onPhoto && (
        <div className="form-group">
          <label>Profile photo</label>
          <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && onPhoto(e.target.files[0])} />
        </div>
      )}
      <div className="btn-row">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-purple" disabled={!form.name.trim()} onClick={() => onSubmit({ ...form, name: form.name.trim() })}>{submitLabel}</button>
      </div>
    </div>
  );
}

export function AddKidModal({ onAdd, onClose }) {
  return (
    <div className="overlay">
      <div className="modal">
        <h3>➕ Add a Kid</h3>
        <KidForm kid={newKid("")} submitLabel="Add Kid" onCancel={onClose} onSubmit={(f) => onAdd({ ...newKid(f.name), ...f })} />
      </div>
    </div>
  );
}

export function SettingsModal({ state, onSave, onKid, onDelete, onPhoto, onClose, onSignOut }) {
  const [parentName, setName] = useState(state.settings.parentName || "Dad");
  const [parentPIN, setPIN] = useState(state.settings.parentPIN || "1234");
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const kid = state.kids.find((k) => k.id === editing);
  return (
    <div className="overlay">
      <div className="modal">
        <h3>⚙️ Settings</h3>
        <div className="form-group"><label>Parent name</label><input className="form-input" value={parentName} onChange={(e) => setName(e.target.value)} /></div>
        <div className="form-group"><label>Parent PIN</label><input className="form-input" type="password" maxLength={6} value={parentPIN} onChange={(e) => setPIN(e.target.value)} /></div>
        <p className="section-label">Kid profiles</p>
        {state.kids.map((k) => (
          <div key={k.id} className="history-item">
            <Face kid={k} size={36} />
            <div className="hi-label" style={{ flex: 1 }}>{k.name}</div>
            <button className="mini-btn plain" onClick={() => setEditing(k.id)}>Edit</button>
            {state.kids.length > 1 && (removing === k.id ? (
              <button className="mini-btn btn-danger" onClick={() => { onDelete(k.id); setRemoving(null); }}>Remove and lose history?</button>
            ) : (
              <button className="mini-btn" aria-label={`Remove ${k.name}`} onClick={() => setRemoving(k.id)}>🗑</button>
            ))}
          </div>
        ))}
        {kid && (
          <KidForm key={kid.id} kid={kid} submitLabel="Save Kid" onCancel={() => setEditing(null)} onPhoto={(f) => onPhoto(kid.id, f)}
            onSubmit={(f) => { onKid(kid.id, f); setEditing(null); }} />
        )}
        <div className="btn-row" style={{ marginTop: 20 }}>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className="btn btn-primary" disabled={!parentPIN} onClick={() => onSave({ parentName, parentPIN })}>Save</button>
        </div>
        {onSignOut && (
          <button className="btn btn-secondary btn-full" style={{ marginTop: 10 }} onClick={onSignOut}>Sign this device out</button>
        )}
      </div>
    </div>
  );
}

export function RewardsModal({ rewards, onSave, onClose }) {
  const [list, setList] = useState(rewards);
  const [draft, setDraft] = useState({ label: "", cost: 10, icon: "📱" });
  return (
    <div className="overlay">
      <div className="modal">
        <h3>✏️ Edit Rewards</h3>
        {list.map((r) => (
          <div key={r.id} className="history-item">
            <span style={{ fontSize: 22 }}>{r.icon}</span>
            <div style={{ flex: 1 }}><div className="hi-label">{r.label}</div><div className="hi-date">{r.cost} 🪙</div></div>
            <button className="mini-btn plain" onClick={() => setList(list.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x)))}>{r.active ? "On" : "Off"}</button>
            <button className="mini-btn" aria-label={`Delete ${r.label}`} onClick={() => setList(list.filter((x) => x.id !== r.id))}>🗑</button>
          </div>
        ))}
        <p className="section-label" style={{ marginTop: 12 }}>Add a reward</p>
        <div className="form-group"><input className="form-input" placeholder="e.g. Trip to library" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} /></div>
        <div className="form-group"><label>Coin cost</label><input className="form-input" type="number" min="1" value={draft.cost} onChange={(e) => setDraft({ ...draft, cost: parseInt(e.target.value) || 1 })} /></div>
        <div className="avatar-grid">
          {REWARD_ICONS.map((i) => (
            <button key={i} className={`avatar-btn ${draft.icon === i ? "selected" : ""}`} onClick={() => setDraft({ ...draft, icon: i })}>{i}</button>
          ))}
        </div>
        <button className="btn btn-secondary btn-full" disabled={!draft.label.trim()}
          onClick={() => { setList([...list, { ...draft, id: "custom_" + Date.now(), active: true }]); setDraft({ ...draft, label: "" }); }}>➕ Add to list</button>
        <div className="btn-row" style={{ marginTop: 16 }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(list)}>Save</button>
        </div>
      </div>
    </div>
  );
}

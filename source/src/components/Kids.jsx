import { useEffect, useRef, useState } from "react";
import { photoLink } from "@store";
import { COLOURS, LEVEL_SIZE, earnedOf, levelOf, streakOf } from "../logic.js";

// Counts smoothly to the new balance.
function useCounter(value) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let frame;
    const step = (t) => {
      const p = Math.max(0, Math.min(1, (t - start) / 900));
      from.current = Math.round(a + (value - a) * p);
      setShown(from.current);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

export function Face({ kid, size = 52 }) {
  const style = { width: size, height: size, fontSize: size * 0.65 };
  const [link, setLink] = useState(null);
  useEffect(() => {
    let live = true;
    setLink(null);
    if (kid.photoPath) photoLink(kid.photoPath).then((l) => live && setLink(l), () => {});
    return () => {
      live = false;
    };
  }, [kid.photoPath]);
  const src = link || kid.photoUrl;
  return src ? (
    <img className="kid-face" src={src} alt="" style={style} />
  ) : (
    <div className="kid-face" style={style}>{kid.avatar}</div>
  );
}

function KidCard({ kid, active, parent, onClick }) {
  const coins = useCounter(kid.coins);
  return (
    <button className={`kid-card ${active ? "active" : ""}`} style={{ "--accent": COLOURS[kid.accent] || COLOURS.orange }} onClick={onClick}>
      {!parent && !active && <span style={{ position: "absolute", top: 6, right: 6, fontSize: 11 }}>🔒</span>}
      <Face kid={kid} />
      <div className="kid-name">{kid.name}</div>
      <div className="coins">🪙 {coins}</div>
      <div style={{ fontSize: 10, color: "#888" }}>Level {levelOf(kid)}</div>
      <div className="bar"><div style={{ width: `${((earnedOf(kid) % LEVEL_SIZE) / LEVEL_SIZE) * 100}%` }} /></div>
      {streakOf(kid) > 0 && <div style={{ fontSize: 10, fontWeight: 700 }}>🔥 {streakOf(kid)} {streakOf(kid) === 1 ? "day" : "days"}</div>}
    </button>
  );
}

export function KidStrip({ kids, activeId, parent, onSelect, onAdd }) {
  return (
    <div className="kids">
      {kids.map((k) => (
        <KidCard key={k.id} kid={k} active={k.id === activeId} parent={parent} onClick={() => onSelect(k.id)} />
      ))}
      {parent && (
        <button className="kid-card" style={{ flexBasis: 90, justifyContent: "center", border: "2px dashed #ff6b35", color: "#ff6b35", fontWeight: 800 }} onClick={onAdd}>
          <span style={{ fontSize: 24 }}>➕</span>Add Kid
        </button>
      )}
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { auth, isDemo, uploadPhoto } from "@store";
import { useBoard } from "./useBoard.js";
import * as L from "./logic.js";
import { confetti, flyCoins, isMuted, sounds, toggleMuted } from "./fx.js";
import { KidStrip } from "./components/Kids.jsx";
import { Actions, History, Leaders, Rewards, Submit } from "./components/Tabs.jsx";
import { Approvals } from "./components/Approvals.jsx";
import { AddKidModal, Celebration, PinModal, RewardsModal, SettingsModal } from "./components/Modals.jsx";

const STATUS = {
  synced: ["✓ Synced", "#e8f8f0", "#00b894"],
  saving: ["↑ Saving…", "#fff8e7", "#c07d00"],
  loading: ["↓ Loading…", "#f0f4ff", "#5b6ef5"],
  error: ["⚠ Offline", "#fff0f0", "#ff4757"],
};

export default function App({ familyId }) {
  const { state, status, apply, retry } = useBoard(familyId);
  const [parent, setParent] = useState(false);
  const [kidId, setKidId] = useState(null);
  const [tab, setTab] = useState("rewards");
  const [pin, setPin] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [party, setParty] = useState(null);
  const [muted, setMuted] = useState(isMuted());
  const lastTap = useRef(null);
  const seen = useRef(null);
  const toastTimer = useRef(null);
  const kid = state && (state.kids.find((k) => k.id === kidId) ?? state.kids[0]);

  const say = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => {
    const track = (e) => (lastTap.current = { x: e.clientX, y: e.clientY });
    window.addEventListener("pointerdown", track, true);
    return () => window.removeEventListener("pointerdown", track, true);
  }, []);

  // Celebrate whenever a kid's totals go up, including approvals made on another device.
  useEffect(() => {
    if (!kid) return;
    const snap = {
      id: kid.id,
      coins: kid.coins,
      earned: L.earnedOf(kid),
      level: L.levelOf(kid),
      badges: L.badgesOf(kid).filter((b) => b.got).map((b) => b.id),
    };
    const old = seen.current;
    seen.current = snap;
    if (!old || old.id !== snap.id) return;
    if (snap.earned > old.earned) {
      sounds.coin();
      flyCoins(lastTap.current, document.querySelector(".kid-card.active .coins"));
      const badge = L.badgesOf(kid).find((b) => b.got && !old.badges.includes(b.id));
      if (snap.level > old.level) setParty({ icon: "🆙", title: `Level ${snap.level}!`, text: `${kid.name} levelled up` });
      else if (badge) setParty({ icon: badge.icon, title: "New badge!", text: badge.label });
      else {
        confetti(30);
        say(`+${snap.earned - old.earned} coins for ${kid.name}!`);
      }
    } else if (snap.coins < old.coins) sounds.oops();
  }, [kid, say]);

  useEffect(() => {
    if (!party) return;
    sounds.win();
    confetti(110);
    const t = setTimeout(() => setParty(null), 2800);
    return () => clearTimeout(t);
  }, [party]);

  if (!state)
    return (
      <div className="empty" style={{ paddingTop: "35vh" }}>
        <div className="empty-icon">⚡</div>
        {status === "error" ? (
          <>
            <p>Couldn't reach HeroBoard. Your data has not been changed.</p>
            <button className="btn btn-primary" onClick={retry}>Try again</button>
          </>
        ) : (
          <p>Loading HeroBoard…</p>
        )}
      </div>
    );

  const askPin = (reason, onSuccess, correct = state.settings.parentPIN) => setPin({ reason, onSuccess, correct });

  const selectKid = (id) => {
    const next = state.kids.find((k) => k.id === id);
    if (parent || id === kid.id) return setKidId(id);
    askPin(`Enter ${next.name}'s passcode`, () => setKidId(id), next.passcode || "0000");
  };

  const claim = (reward) => {
    if (kid.coins < reward.cost) return say(`${reward.cost - kid.coins} more coins to go — you can do it!`);
    if (parent) {
      apply(L.redeem(kid.id, reward, L.newId()));
      setParty({ icon: reward.icon, title: `Enjoy your ${reward.label}!`, text: "You earned it" });
    } else if (L.hasPendingReward(state, kid.id, reward.id)) say("⏳ Already requested — waiting for approval!");
    else {
      apply(L.requestReward(kid.id, reward, L.newId()));
      sounds.coin();
      say("🎁 Reward requested! Waiting for parent approval.");
    }
  };

  const waiting = state.submissions.filter((s) => s.status === "pending").length;
  const tabs = parent
    ? [["actions", "🎯 Actions"], ["rewards", "🎁 Rewards"], ["history", "📜 History"], ["approvals", "🕐 Approve"], ["leaders", "🏆 Heroes"]]
    : [["rewards", "🎁 Rewards"], ["history", "📜 History"], ["submit", "✏️ Submit"], ["leaders", "🏆 Heroes"]];
  const current = tabs.some(([k]) => k === tab) ? tab : tabs[0][0];
  const [label, background, color] = STATUS[status];

  return (
    <div className="app">
      <header className="header">
        <div>
          <div className="title">⚡ HeroBoard</div>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,.4)" }}>
            {isDemo ? "Demo · PIN 1234 · kid passcode 0000" : "Every good deed counts"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span className="chip" style={{ background, color, fontSize: 11 }}>{label}</span>
          <button className="head-btn" aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted(toggleMuted())}>
            {muted ? "🔇" : "🔊"}
          </button>
          {parent ? (
            <>
              <button className="head-btn" aria-label="Lock parent mode" onClick={() => { setParent(false); setTab("rewards"); }}>🔒</button>
              <button className="head-btn" aria-label="Settings" onClick={() => askPin("Enter PIN to open settings", () => setModal("settings"))}>⚙️</button>
            </>
          ) : (
            <button className="head-btn" onClick={() => askPin("Enter parent PIN", () => { setParent(true); setTab("actions"); })}>👨 Parent</button>
          )}
        </div>
      </header>

      <KidStrip kids={state.kids} activeId={kid.id} parent={parent} onSelect={selectKid} onAdd={() => setModal("addKid")} />

      <nav style={{ display: "flex", gap: 5, padding: "8px 16px" }}>
        {tabs.map(([key, text]) => (
          <button key={key} onClick={() => setTab(key)}
            style={{ flex: 1, borderRadius: 10, padding: "8px 2px", fontSize: 11, fontWeight: 700,
              background: current === key ? "#1a1a2e" : "rgba(0,0,0,.05)", color: current === key ? "#ffbe00" : "#777" }}>
            {text}
            {key === "approvals" && waiting > 0 && <span className="chip chip-red" style={{ padding: "0 5px", marginLeft: 3, fontSize: 10 }}>{waiting}</span>}
          </button>
        ))}
      </nav>

      <main className="page-content" key={current}>
        {current === "actions" && (
          <Actions kid={kid} onDeed={(d) => apply(L.award(kid.id, d, L.newId()))}
            onAdjust={(n, why) => apply(L.adjust(kid.id, n, why, L.newId()))} />
        )}
        {current === "rewards" && (
          <Rewards kid={kid} state={state} parent={parent} onClaim={claim}
            onEdit={() => askPin("Enter PIN to edit rewards", () => setModal("rewards"))} />
        )}
        {current === "history" && (
          <History kid={kid} submissions={state.submissions} parent={parent} onUndo={(id) => apply(L.undo(kid.id, id))} />
        )}
        {current === "submit" && (
          <Submit kid={kid} submissions={state.submissions} onSubmit={(text, icon, coins) => {
            apply(L.submitDeed(kid.id, text, icon, coins, L.newId()));
            sounds.coin();
            say("✅ Submitted! Waiting for parent approval.");
            setTab("history");
          }} />
        )}
        {current === "approvals" && (
          <Approvals state={state}
            onApprove={(id, coins) => {
              const who = state.submissions.find((s) => s.id === id)?.kidId;
              setKidId(who);
              apply(L.approve(id, coins, L.newId()));
              confetti(40);
              say(`Approved! +${coins} coins`);
            }}
            onApproveReward={(id) => { apply(L.approveReward(id, L.newId())); sounds.win(); confetti(60); say("🎁 Reward approved!"); }}
            onReject={(id, note) => { apply(L.reject(id, note)); say("❌ Submission rejected."); }} />
        )}
        {current === "leaders" && <Leaders kids={state.kids} activeId={kid.id} />}
      </main>

      {toast && <div className="notif-banner" role="status">{toast}</div>}
      {party && <Celebration {...party} onClose={() => setParty(null)} />}
      {modal === "addKid" && (
        <AddKidModal onClose={() => setModal(null)} onAdd={(k) => { apply(L.addKid(k)); setKidId(k.id); setModal(null); say(`${k.name} added! 🎉`); }} />
      )}
      {modal === "rewards" && (
        <RewardsModal rewards={state.rewards || []} onClose={() => setModal(null)} onSave={(r) => { apply(L.setRewards(r)); setModal(null); }} />
      )}
      {modal === "settings" && (
        <SettingsModal state={state}
          onSignOut={auth && status === "synced" ? () => auth.signOut() : null} onClose={() => setModal(null)}
          onSave={(patch) => { apply(L.updateSettings(patch)); setModal(null); }}
          onKid={(id, patch) => apply(L.updateKid(id, patch))}
          onDelete={(id) => { apply(L.deleteKid(id)); say("Profile deleted"); }}
          onPhoto={async (id, file) => {
            try {
              apply(L.updateKid(id, await uploadPhoto(familyId, id, file)));
              say("📸 Photo updated!");
            } catch {
              say("⚠️ Photo upload failed. Check the storage bucket.");
            }
          }} />
      )}
      {pin && <PinModal {...pin} onCancel={() => setPin(null)} onSuccess={() => { setPin(null); pin.onSuccess(); }} />}
    </div>
  );
}

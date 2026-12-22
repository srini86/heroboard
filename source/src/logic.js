// Pure state changes. Same data shape as the original app, plus kid.earned.
export const DEEDS = [
  ["g1", "Finished homework", 10, "📚"], ["g2", "Cleaned room", 8, "🧹"], ["g3", "Helped someone", 12, "🤝"],
  ["g4", "Read a book", 10, "📖"], ["g5", "Ate veggies", 6, "🥦"], ["g6", "No complaints", 8, "😊"],
  ["g7", "Exercised", 10, "💪"], ["g8", "Bedtime on time", 8, "🌙"],
].map(([id, label, coins, icon]) => ({ id, label, coins, icon }));

export const MISTAKES = [
  ["b1", "Threw a tantrum", -10, "😤"], ["b2", "Disrespectful", -12, "🚫"], ["b3", "Lied", -15, "🤥"],
  ["b4", "Broke a rule", -10, "⚠️"], ["b5", "Left a mess", -6, "🗑️"],
].map(([id, label, coins, icon]) => ({ id, label, coins, icon }));

const REWARDS = [
  ["r1", "15 min screen time", 15, "📱"], ["r2", "30 min screen time", 25, "🎮"], ["r3", "15 min badminton", 20, "🏸"],
  ["r4", "Choose dinner", 30, "🍕"], ["r5", "Bedtime story", 10, "📕"], ["r6", "Extra park visit", 35, "🌳"],
].map(([id, label, cost, icon]) => ({ id, label, cost, icon, active: true }));

export const AVATARS = ["🦸", "⚡", "🌟", "🦊", "🐯", "🐉", "🦋", "🎯", "🏆", "🚀", "🌈", "🦁", "🐬", "🦄", "🐧"];
export const REWARD_ICONS = ["📱", "🎮", "🏸", "🍕", "📕", "🌳", "🍦", "🎬", "🏊", "🎨", "🚴", "🎪", "🍫", "🛹", "⚽"];
export const COLOURS = { orange: "#ff6b35", blue: "#5b6ef5", green: "#00b894", pink: "#fd79a8", purple: "#7c5cbf" };
export const LEVEL_SIZE = 50;

export const today = () => new Date().toDateString();
const yesterday = () => new Date(Date.now() - 864e5).toDateString();
const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
export const newId = () => Date.now() + Math.floor(Math.random() * 1000);

export const newKid = (name, avatar = "🦸", accent = "orange", passcode = "0000") => ({
  id: Date.now() + "_" + Math.random().toString(36).slice(2),
  name, avatar, accent, photoUrl: null, passcode, coins: 0, earned: 0, streak: 0, lastActive: null, history: [],
});

export const defaultState = () => ({
  kids: [newKid("Champion")],
  parent: { name: "Dad", avatar: "⚡", coins: 0, streak: 0, lastActive: null, history: [] },
  submissions: [],
  rewards: REWARDS,
  settings: { parentName: "Dad", parentPIN: "1234" },
});

// Lifetime coins earned: spending never lowers your level.
export const earnedOf = (kid) =>
  kid.earned ?? Math.max(kid.coins, kid.history.reduce((s, h) => s + (!h.undone && h.coins > 0 ? h.coins : 0), 0));
export const levelOf = (kid) => Math.floor(earnedOf(kid) / LEVEL_SIZE) + 1;
export const streakOf = (kid) => (kid.lastActive === today() || kid.lastActive === yesterday() ? kid.streak : 0);

const BADGES = [
  ["first", "🌱", "First coins", (k) => earnedOf(k) > 0],
  ["c50", "⭐", "50 earned", (k) => earnedOf(k) >= 50],
  ["c150", "🏅", "150 earned", (k) => earnedOf(k) >= 150],
  ["c500", "👑", "500 earned", (k) => earnedOf(k) >= 500],
  ["s3", "🔥", "3 day streak", (k) => k.streak >= 3],
  ["s7", "🚀", "7 day streak", (k) => k.streak >= 7],
  ["treat", "🎁", "First reward", (k) => k.history.some((h) => !h.undone && h.coins < 0 && h.label.startsWith("🎁"))],
];
export const badgesOf = (kid) => BADGES.map(([id, icon, label, test]) => ({ id, icon, label, got: test(kid) }));

const mapKid = (state, kidId, fn) => ({ ...state, kids: state.kids.map((k) => (k.id === kidId ? fn(k) : k)) });

function record(kid, { id, label, coins, icon }, countsForStreak) {
  const entry = { id, label, coins, icon, date: today(), time: now(), undone: false };
  const next = {
    ...kid,
    coins: Math.max(0, kid.coins + coins),
    earned: earnedOf(kid) + Math.max(0, coins),
    history: [entry, ...kid.history].slice(0, 100),
  };
  if (countsForStreak && kid.lastActive !== today()) {
    next.streak = kid.lastActive === yesterday() ? kid.streak + 1 : 1;
    next.lastActive = today();
  }
  return next;
}

export const award = (kidId, item, id) => (s) =>
  mapKid(s, kidId, (k) => record(k, { ...item, id }, item.coins > 0));

export const adjust = (kidId, coins, reason, id) => (s) =>
  mapKid(s, kidId, (k) =>
    record(k, { id, coins, label: reason || (coins > 0 ? "Bonus coins" : "Coins deducted"), icon: coins > 0 ? "⭐" : "📉" }));

export const undo = (kidId, entryId) => (s) =>
  mapKid(s, kidId, (k) => {
    const hit = k.history.find((h) => h.id == entryId);
    if (!hit || hit.undone) return k;
    return {
      ...k,
      coins: Math.max(0, k.coins - hit.coins),
      earned: Math.max(0, earnedOf(k) - Math.max(0, hit.coins)),
      history: k.history.map((h) => (h.id == entryId ? { ...h, undone: true } : h)),
    };
  });

export const redeem = (kidId, reward, id) => (s) =>
  mapKid(s, kidId, (k) =>
    k.coins < reward.cost ? k : record(k, { id, label: `🎁 ${reward.label}`, coins: -reward.cost, icon: reward.icon }));

const addSubmission = (s, sub) => ({
  ...s,
  submissions: [{ ...sub, date: today(), time: now(), status: "pending" }, ...s.submissions].slice(0, 200),
});

export const submitDeed = (kidId, label, icon, coinsHint, id) => (s) =>
  addSubmission(s, { id, kidId, label, icon: icon || "📝", coinsHint });

export const hasPendingReward = (s, kidId, rewardId) =>
  s.submissions.some((x) => x.kidId === kidId && x.rewardId === rewardId && x.status === "pending");

export const requestReward = (kidId, reward, id) => (s) =>
  hasPendingReward(s, kidId, reward.id)
    ? s
    : addSubmission(s, { id, kidId, label: reward.label, icon: reward.icon, type: "reward", rewardId: reward.id, rewardCost: reward.cost });

const setSubmission = (s, id, patch) => ({
  ...s,
  submissions: s.submissions.map((x) => (x.id == id ? { ...x, ...patch } : x)),
});
const pending = (s, id) => s.submissions.find((x) => x.id == id && x.status === "pending");

export const approve = (subId, coins, id) => (s) => {
  const sub = pending(s, subId);
  if (!sub) return s;
  const next = setSubmission(s, subId, { status: "approved", coinsAwarded: coins });
  return mapKid(next, sub.kidId, (k) => record(k, { id, label: sub.label, coins, icon: sub.icon }, true));
};

export const approveReward = (subId, id) => (s) => {
  const sub = pending(s, subId);
  const kid = sub && s.kids.find((k) => k.id === sub.kidId);
  if (!kid || kid.coins < sub.rewardCost) return s;
  const reward = { label: sub.label, icon: sub.icon, cost: sub.rewardCost };
  return redeem(kid.id, reward, id)(setSubmission(s, subId, { status: "approved" }));
};

export const reject = (subId, note) => (s) => setSubmission(s, subId, { status: "rejected", rejectNote: note });
export const addKid = (kid) => (s) => ({ ...s, kids: [...s.kids, kid] });
export const updateKid = (kidId, patch) => (s) => mapKid(s, kidId, (k) => ({ ...k, ...patch }));
export const deleteKid = (kidId) => (s) =>
  s.kids.length <= 1
    ? s
    : { ...s, kids: s.kids.filter((k) => k.id !== kidId), submissions: s.submissions.filter((x) => x.kidId !== kidId) };
export const updateSettings = (patch) => (s) => ({
  ...s,
  settings: { ...s.settings, ...patch },
  ...(patch.parentName ? { parent: { ...s.parent, name: patch.parentName } } : {}),
});
export const setRewards = (rewards) => (s) => ({ ...s, rewards });

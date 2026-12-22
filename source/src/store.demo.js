// Sample data, saved only in this browser. Never talks to a server.
import { defaultState, newKid, today } from "./logic.js";

export const isDemo = true;
const KEY = "heroboard-demo";
let memory = null;

function sample() {
  const at = { date: today(), time: "08:00", undone: false };
  const kid = (name, avatar, accent, coins, earned, streak) => ({
    ...newKid(name, avatar, accent),
    coins,
    earned,
    streak,
    lastActive: today(),
    history: [{ id: Math.random(), label: "Read a book", coins: 10, icon: "📖", ...at }],
  });
  return {
    ...defaultState(),
    kids: [kid("Maya", "🦄", "purple", 42, 92, 3), kid("Leo", "🐯", "blue", 28, 45, 1)],
  };
}

export async function loadState() {
  try {
    memory = JSON.parse(localStorage.getItem(KEY)) ?? memory;
  } catch {}
  return (memory ??= sample());
}

export async function saveState(_familyId, state) {
  memory = state;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

export async function uploadPhoto(_familyId, _kidId, file) {
  return { photoUrl: URL.createObjectURL(file) };
}

export const auth = null;
export const photoLink = async () => null;

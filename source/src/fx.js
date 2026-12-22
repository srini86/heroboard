// Confetti, flying coins and sounds, with no libraries.
let muted = false;
try {
  muted = localStorage.getItem("heroboard-muted") === "1";
} catch {}
export const isMuted = () => muted;
export function toggleMuted() {
  muted = !muted;
  try {
    localStorage.setItem("heroboard-muted", muted ? "1" : "0");
  } catch {}
  return muted;
}

let audio;
function notes(freqs, gap = 0.09, type = "triangle") {
  if (muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    freqs.forEach((f, i) => {
      const t = audio.currentTime + i * gap;
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = type;
      osc.frequency.value = f;
      vol.gain.setValueAtTime(0.12, t);
      vol.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(vol).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  } catch {}
}
export const sounds = {
  coin: () => notes([988, 1319]),
  win: () => notes([523, 659, 784, 1047], 0.11),
  oops: () => notes([262, 196], 0.14, "sine"),
};

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function particle(text, style) {
  const el = document.createElement("span");
  el.className = "particle";
  el.textContent = text;
  Object.assign(el.style, style);
  document.body.appendChild(el);
  return el;
}

export function confetti(count = 70) {
  if (calm()) return;
  const colours = ["#ff6b35", "#5b6ef5", "#00b894", "#fd79a8", "#ffbe00"];
  for (let i = 0; i < count; i++) {
    const el = particle("", {
      left: Math.random() * 100 + "vw", top: "-12px", width: "8px", height: "14px",
      background: colours[i % colours.length],
    });
    el.animate(
      [{ transform: "none" }, { transform: `translate(${Math.random() * 120 - 60}px, 105vh) rotate(${Math.random() * 900}deg)` }],
      { duration: 1400 + Math.random() * 1200, easing: "cubic-bezier(.2,.6,.6,1)" },
    ).onfinish = () => el.remove();
  }
}

export function flyCoins(from, to, count = 8) {
  if (calm() || !from || !to) return;
  const b = to.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const el = particle("🪙", { left: from.x - 10 + "px", top: from.y - 10 + "px", fontSize: "20px" });
    const dx = b.x + b.width / 2 - from.x;
    const dy = b.y + b.height / 2 - from.y;
    el.animate(
      [
        { transform: "scale(.6)" },
        { transform: `translate(${Math.random() * 90 - 45}px, ${-30 - Math.random() * 50}px) scale(1.3)`, offset: 0.35 },
        { transform: `translate(${dx}px, ${dy}px) scale(.7)` },
      ],
      { duration: 800, delay: i * 45, easing: "ease-in", fill: "backwards" },
    ).onfinish = () => el.remove();
  }
}

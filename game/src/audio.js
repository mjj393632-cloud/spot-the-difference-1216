// Procedural WebAudio: soft glasshouse chimes, no audio files.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  found(streak = 1) {
    const base = 660 + Math.min(streak, 8) * 45;
    tone(base, 0, 0.28, "sine", 0.13);
    tone(base * 1.5, 0.07, 0.34, "sine", 0.1);
    tone(base * 2, 0.14, 0.3, "triangle", 0.05);
  },
  wrong() { tone(196, 0, 0.22, "triangle", 0.11); tone(147, 0.05, 0.26, "triangle", 0.09); },
  hint() { tone(1175, 0, 0.4, "sine", 0.08); tone(1568, 0.1, 0.45, "sine", 0.06); },
  click() { tone(880, 0, 0.08, "triangle", 0.05); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.12, 0.55, "sine", 0.11)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, "triangle", 0.09)); },
  tick() { tone(1047, 0, 0.06, "square", 0.025); },
};

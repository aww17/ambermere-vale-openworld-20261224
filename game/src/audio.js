// Generated sound only — soft WebAudio chimes, steps and a festival bell.
// Nothing loads, nothing is sampled; M mutes.

let ctx = null;
let master = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensure() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      // One warm master chain for every voice: gentle lowpass into a
      // modest master gain, so stacked chimes never clip or turn harsh.
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5200;
      master = ctx.createGain();
      master.gain.value = 0.85;
      lp.connect(master).connect(ctx.destination);
      master = lp;
    } catch { ctx = null; master = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master || ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sfx = {
  pickup() { tone(660, 0.16, 'triangle', 0.12); tone(990, 0.22, 'triangle', 0.1, 0.07); },
  collect() { tone(880, 0.14, 'sine', 0.11); tone(1320, 0.2, 'sine', 0.09, 0.06); },
  deliver() { [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.09)); },
  beacon() { tone(392, 0.7, 'sine', 0.13); tone(587, 0.7, 'sine', 0.08, 0.05); },
  bell() {
    tone(330, 1.8, 'sine', 0.16); tone(495, 1.4, 'sine', 0.08);
    tone(330, 1.8, 'sine', 0.14, 0.55); tone(660, 1.1, 'sine', 0.07, 0.55);
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, 1.15 + i * 0.12));
  },
  cart() { tone(220, 0.18, 'triangle', 0.08, 0, 120); },
  step() { tone(140 + Math.random() * 40, 0.07, 'sine', 0.028); },
  greet() { tone(740, 0.12, 'sine', 0.07); tone(988, 0.16, 'sine', 0.06, 0.08); },
};

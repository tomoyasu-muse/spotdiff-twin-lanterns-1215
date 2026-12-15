// Synthesized WebAudio sound for Twin Lanterns — no audio files.
// A soft festival palette: plucked pentatonic chimes for finds, a low
// wooden buzz for mistakes, a glassy sweep for hints, and little
// arpeggios for clearing a scene and winning the campaign.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.16, at = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

export const sfx = {
  unlock() { ensure(); },
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  click() { tone(660, { type: 'triangle', dur: 0.08, gain: 0.07 }); },
  // Each successive find climbs the pentatonic ladder.
  found(n) {
    const f = PENTA[Math.min(n, PENTA.length - 1)];
    tone(f, { type: 'triangle', dur: 0.42, gain: 0.2 });
    tone(f * 2, { type: 'sine', dur: 0.3, gain: 0.08, at: 0.02 });
    tone(f * 1.5, { type: 'sine', dur: 0.36, gain: 0.1, at: 0.09 });
  },
  wrong() {
    tone(140, { type: 'square', dur: 0.22, gain: 0.07, slide: -50 });
    tone(98, { type: 'triangle', dur: 0.28, gain: 0.12, slide: -30 });
  },
  hint() {
    tone(1318.5, { type: 'sine', dur: 0.5, gain: 0.1, slide: 660 });
    tone(1975.5, { type: 'sine', dur: 0.4, gain: 0.05, at: 0.08 });
  },
  tick() { tone(1046.5, { type: 'sine', dur: 0.07, gain: 0.05 }); },
  clear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.5, gain: 0.16, at: i * 0.13 }));
  },
  win() {
    [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.65, gain: 0.16, at: i * 0.15 }));
    tone(261.63, { type: 'sine', dur: 1.4, gain: 0.1, at: 0.1 });
  },
  over() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.45, gain: 0.13, at: i * 0.18 }));
  },
};

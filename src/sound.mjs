// Lightweight synthesized chess audio cues (Web Audio API, no external files).

let ctx = null;
let enabled = true;

function getCtx() {
  if (!enabled || typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function setSoundEnabled(value) {
  enabled = Boolean(value);
}

export function isSoundEnabled() {
  return enabled;
}

function tone(freq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  move() {
    tone(240, 0.07, 'triangle', 0.09);
    tone(150, 0.06, 'sine', 0.06, 0.015);
  },
  capture() {
    tone(190, 0.09, 'sawtooth', 0.07);
    tone(110, 0.1, 'triangle', 0.09, 0.02);
  },
  check() {
    tone(520, 0.1, 'triangle', 0.08);
    tone(660, 0.14, 'triangle', 0.08, 0.08);
  },
  correct() {
    tone(440, 0.1, 'sine', 0.07);
    tone(554.37, 0.14, 'sine', 0.07, 0.07);
  },
  error() {
    tone(220, 0.12, 'sawtooth', 0.06);
    tone(175, 0.16, 'sawtooth', 0.06, 0.09);
  },
  reveal() {
    tone(330, 0.11, 'triangle', 0.06);
    tone(392, 0.13, 'triangle', 0.06, 0.09);
    tone(493.88, 0.18, 'triangle', 0.07, 0.18);
  },
  victory() {
    tone(523.25, 0.13, 'triangle', 0.08, 0);
    tone(659.25, 0.13, 'triangle', 0.08, 0.1);
    tone(783.99, 0.24, 'triangle', 0.09, 0.2);
  },
  draw() {
    tone(392, 0.14, 'sine', 0.06, 0);
    tone(392, 0.2, 'sine', 0.06, 0.14);
  }
};

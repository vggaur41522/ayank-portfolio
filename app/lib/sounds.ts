// Web Audio API sound synthesizer — no external files needed
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.18, attack = 0.005, decay = 0.1) {
  const ac = getCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  gain.gain.setValueAtTime(0, ac.currentTime);
  gain.gain.linearRampToValueAtTime(gainVal, ac.currentTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + attack + decay);
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + duration);
}

function chord(freqs: number[], duration: number, type: OscillatorType = 'sine', gainVal = 0.12) {
  freqs.forEach((f, i) => setTimeout(() => tone(f, duration, type, gainVal), i * 30));
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Soft UI click */
export function playClick() {
  tone(880, 0.08, 'sine', 0.12, 0.002, 0.06);
}

/** Scoop added — juicy pop */
export function playScoop() {
  tone(660, 0.06, 'sine', 0.15, 0.002, 0.05);
  setTimeout(() => tone(880, 0.1, 'sine', 0.12, 0.002, 0.08), 60);
}

/** Block mined — 8-bit thunk */
export function playMine() {
  tone(220, 0.05, 'square', 0.14, 0.001, 0.04);
  setTimeout(() => tone(160, 0.08, 'square', 0.1, 0.001, 0.07), 30);
}

/** Diamond found — sparkle arpeggio */
export function playDiamond() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.15, 'sine', 0.15, 0.003, 0.12), i * 60));
}

/** Level up — ascending fanfare */
export function playLevelUp() {
  [392, 523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.18, 0.005, 0.15), i * 70));
}

/** Achievement unlocked — short cheer */
export function playAchievement() {
  chord([523, 659, 784], 0.25, 'sine', 0.14);
  setTimeout(() => chord([659, 784, 1047], 0.3, 'sine', 0.14), 200);
}

/** Combo — quick rising tones */
export function playCombo() {
  [440, 550, 660].forEach((f, i) => setTimeout(() => tone(f, 0.1, 'sine', 0.13, 0.002, 0.08), i * 45));
}

/** Error / wrong code */
export function playError() {
  tone(180, 0.18, 'sawtooth', 0.12, 0.002, 0.15);
  setTimeout(() => tone(140, 0.22, 'sawtooth', 0.1, 0.002, 0.18), 100);
}

/** Access granted — triumphant */
export function playAccessGranted() {
  [330, 392, 494, 659].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.16, 0.005, 0.18), i * 100));
  setTimeout(() => chord([523, 659, 784], 0.4, 'sine', 0.14), 500);
}

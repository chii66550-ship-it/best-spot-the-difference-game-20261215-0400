// audio.js — every sound in Twin Lanterns, synthesised with WebAudio.
// No audio files: a found difference gets a soft two-note chime (rising with each
// find, so a level literally climbs a scale), a mistake a low wooden knock, a hint
// a gentle shimmer, and finishing a level a small lantern-lit arpeggio. The context
// is created lazily on the first user gesture, as browsers require.

let context = null;
let master = null;

export function ensureAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
}

function tone(freq, start, duration, type = 'sine', gain = 0.22) {
  if (!context) return;
  const osc = context.createOscillator();
  const env = context.createGain();
  const t0 = context.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// A pentatonic ladder: the nth find of a level chimes the nth rung.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

export function playFound(foundCount) {
  const base = LADDER[Math.min(foundCount - 1, LADDER.length - 1)];
  tone(base, 0, 0.5, 'sine', 0.24);
  tone(base * 2, 0.02, 0.34, 'sine', 0.08);
  tone(base * 1.5, 0.09, 0.42, 'triangle', 0.12);
}

export function playMistake() {
  tone(147, 0, 0.22, 'triangle', 0.2);
  tone(110, 0.03, 0.26, 'sine', 0.16);
}

export function playHint() {
  tone(1318.5, 0, 0.5, 'sine', 0.1);
  tone(1760, 0.12, 0.55, 'sine', 0.08);
  tone(2637, 0.24, 0.5, 'sine', 0.05);
}

export function playLevelComplete() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    tone(freq, i * 0.13, 0.7, 'triangle', 0.18);
    tone(freq * 2, i * 0.13, 0.4, 'sine', 0.05);
  });
}

export function playClick() {
  tone(880, 0, 0.09, 'triangle', 0.08);
}

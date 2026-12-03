// Sounds, synthesized with WebAudio: no audio files, no network, just a few
// oscillators. The context is created on the first user gesture, so the game
// stays silent until the player interacts.
import { MUTE_KEY } from './config.js';

let context = null;
let muted = false;
try {
  muted = window.localStorage.getItem(MUTE_KEY) === '1';
} catch {
  muted = false;
}

/** True when sound is off. */
export function isMuted() {
  return muted;
}

/** Flip the mute switch (persisted) and return the new state. */
export function toggleMute() {
  muted = !muted;
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Storage can be off: the switch then lasts this visit only.
  }
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (context === null) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

/** One short tone: `frequency` Hz, `seconds` long, `type` wave, `gain` volume. */
function tone(frequency, seconds, type = 'sine', gain = 0.12, when = 0) {
  const ctx = audio();
  if (ctx === null) return;
  const start = ctx.currentTime + when;
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(volume);
  volume.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

/** A tile is picked. */
export function playSelect() {
  tone(620, 0.07, 'triangle', 0.08);
}

/** A step is undone. */
export function playUndo() {
  tone(340, 0.06, 'triangle', 0.06);
}

/** A word was found: a rising three-note chime. */
export function playFound() {
  tone(523.25, 0.12, 'sine', 0.12);
  tone(659.25, 0.12, 'sine', 0.12, 0.09);
  tone(783.99, 0.2, 'sine', 0.12, 0.18);
}

/** A hidden word was found: the chime, one octave brighter. */
export function playTarget() {
  tone(659.25, 0.12, 'sine', 0.12);
  tone(830.61, 0.12, 'sine', 0.12, 0.09);
  tone(1046.5, 0.22, 'sine', 0.13, 0.18);
}

/** A guess was not a word: a low buzz. */
export function playWrong() {
  tone(160, 0.18, 'sawtooth', 0.07);
}

/** A round is cleared: a little fanfare. */
export function playClear() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((frequency, i) => tone(frequency, 0.16, 'triangle', 0.12, i * 0.11));
}

/** The clock ran out. */
export function playTimeout() {
  tone(392, 0.25, 'sine', 0.1);
  tone(311.13, 0.4, 'sine', 0.1, 0.22);
}

/** The last ten seconds: a soft tick each second. */
export function playTick() {
  tone(880, 0.05, 'square', 0.04);
}

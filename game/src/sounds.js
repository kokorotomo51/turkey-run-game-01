// Synthesized sound effects for Gobble Gallop. No audio files: every sound is
// an oscillator and a gain envelope built with the Web Audio API, so the game
// loads nothing over the network and stays silent until the first gesture.

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

// The context can only start after a key press or a click; call this from
// every input handler so the first gesture unlocks sound.
export function unlockAudio() {
  if (context === null) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      context = new AudioContext();
    }
  }
  if (context !== null && context.state === 'suspended') {
    context.resume();
  }
}

function tone(freqStart, freqEnd, seconds, kind, loudness, when = 0) {
  if (context === null || muted) return;
  const start = context.currentTime + when;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = kind;
  osc.frequency.setValueAtTime(freqStart, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + seconds);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(loudness, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noiseBurst(seconds, loudness, when = 0) {
  if (context === null || muted) return;
  const start = context.currentTime + when;
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  const gain = context.createGain();
  gain.gain.setValueAtTime(loudness, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(gain);
  gain.connect(context.destination);
  source.start(start);
}

export function playJump() {
  tone(320, 640, 0.16, 'sine', 0.16);
}

export function playGobble() {
  tone(520, 260, 0.09, 'square', 0.07);
  tone(480, 240, 0.09, 'square', 0.07, 0.09);
  tone(560, 300, 0.12, 'square', 0.07, 0.18);
}

export function playCorn() {
  tone(880, 1320, 0.09, 'sine', 0.18);
  tone(1320, 1760, 0.1, 'sine', 0.14, 0.07);
}

export function playFeather() {
  tone(660, 660, 0.08, 'triangle', 0.16);
  tone(880, 880, 0.08, 'triangle', 0.16, 0.08);
  tone(1100, 1100, 0.14, 'triangle', 0.16, 0.16);
}

export function playStumble() {
  noiseBurst(0.18, 0.22);
  tone(220, 70, 0.28, 'sawtooth', 0.16);
}

export function playAlarm() {
  tone(740, 740, 0.11, 'square', 0.1);
  tone(560, 560, 0.11, 'square', 0.1, 0.12);
}

export function playStageClear() {
  tone(523, 523, 0.1, 'triangle', 0.16);
  tone(659, 659, 0.1, 'triangle', 0.16, 0.1);
  tone(784, 784, 0.16, 'triangle', 0.16, 0.2);
}

export function playCaught() {
  tone(300, 90, 0.5, 'sawtooth', 0.2);
  tone(150, 60, 0.6, 'square', 0.12, 0.1);
}

export function playEscaped() {
  const notes = [523, 659, 784, 1047, 784, 1047, 1319];
  notes.forEach((freq, i) => {
    tone(freq, freq, 0.16, 'triangle', 0.17, i * 0.13);
  });
}

export function playClick() {
  tone(700, 500, 0.06, 'sine', 0.1);
}

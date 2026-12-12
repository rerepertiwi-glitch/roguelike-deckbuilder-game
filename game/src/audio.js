// Synthesised sound: paper, wax, water and a small brass bell. No audio files.
let ctx = null;
let enabled = true;
export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!enabled) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
function noise(dur, gain = 0.08, freq = 900, delay = 0) {
  if (!enabled) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(a.destination);
    src.start(t);
  } catch { /* as above */ }
}
export const sfx = {
  draw: () => noise(0.09, 0.05, 2400),
  play: () => { noise(0.12, 0.07, 1600); tone(520, 0.12, 'triangle', 0.06, 760); },
  hit: () => { noise(0.16, 0.13, 420); tone(150, 0.2, 'sine', 0.16, 62); },
  block: () => tone(300, 0.16, 'square', 0.045, 210),
  burn: () => noise(0.3, 0.07, 700),
  coin: () => { tone(1320, 0.12, 'sine', 0.07); tone(1760, 0.18, 'sine', 0.06, null, 0.07); },
  bell: () => { tone(880, 0.7, 'sine', 0.09); tone(1318, 0.5, 'sine', 0.045); },
  hurt: () => tone(220, 0.24, 'sawtooth', 0.06, 110),
  heal: () => { tone(523, 0.22, 'sine', 0.07); tone(784, 0.3, 'sine', 0.07, null, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.09, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.09, null, i * 0.16)),
  click: () => tone(700, 0.06, 'triangle', 0.04),
};

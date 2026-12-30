// Small synthesized sounds (Web Audio), so there are no audio files to load.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
const last: Record<string, number> = {};

export function setSound(on: boolean) { enabled = on; }

export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { ctx = null; }
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, slide = 0, delay = 0) {
  if (!ctx || !master || !enabled) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, freq = 1200) {
  if (!ctx || !master || !enabled) return;
  const t = ctx.currentTime;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(master); s.start(t);
}

function limited(key: string, ms: number) {
  const now = performance.now();
  if ((last[key] ?? 0) + ms > now) return false;
  last[key] = now; return true;
}

export const sfx = {
  tick(pulse: boolean) { if (limited('tick', 100)) tone(pulse ? 180 : 120, pulse ? 0.35 : 0.12, 'sine', pulse ? 0.25 : 0.06, pulse ? -60 : -30); },
  hit() { if (limited('hit', 60)) noise(0.05, 0.08, 2400); },
  die() { if (limited('die', 50)) tone(320 + Math.random() * 120, 0.12, 'triangle', 0.08, -180); },
  treeHit(boss: boolean) { if (limited('tree', boss ? 0 : 140)) { noise(boss ? 0.25 : 0.08, boss ? 0.4 : 0.12, 300); tone(boss ? 70 : 110, 0.2, 'sine', boss ? 0.4 : 0.1, -30); } },
  boss() { tone(73, 1.4, 'sawtooth', 0.12, -10); tone(110, 1.4, 'sawtooth', 0.08, -15, 0.1); noise(0.8, 0.2, 200); },
  dig() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, 0, i * 0.08)); },
  amber() { [880, 1320, 1760].forEach((f, i) => tone(f, 0.3, 'sine', 0.08, 0, i * 0.05)); },
  spawn() { if (limited('spawn', 200)) tone(660, 0.12, 'sine', 0.05, 200); },
  unitDie() { if (limited('udie', 120)) tone(500, 0.2, 'sine', 0.07, -300); },
  thaw() { if (limited('thaw', 90)) { tone(1400 + Math.random() * 300, 0.12, 'sine', 0.05, -500); noise(0.05, 0.05, 4200); } },
  clink() { if (limited('clink', 160)) tone(2300 + Math.random() * 400, 0.06, 'triangle', 0.05, -200); },
  shard(n: number) { tone([784, 988, 1319][Math.min(2, Math.max(0, n - 1))], 0.22, 'sine', 0.1, 120); },
  shatter() { noise(0.18, 0.2, 5200); [1568, 1976, 2637].forEach((f, i) => tone(f, 0.25, 'triangle', 0.05, -300, i * 0.04)); },
  bell() { [880, 880].forEach((f, i) => { tone(f, 0.9, 'sine', 0.13, -8, i * 0.35); tone(f * 2.76, 0.4, 'sine', 0.04, 0, i * 0.35); }); },
  clang() { tone(420, 0.7, 'square', 0.06, -60); tone(1130, 0.5, 'triangle', 0.08, -90); noise(0.12, 0.25, 1800); },
  frost() { noise(0.5, 0.18, 6000); [1760, 1319, 988].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, -80, i * 0.07)); },
  folk() { [294, 349, 440, 349].forEach((f, i) => tone(f, 1.1, 'sine', 0.08, -4, i * 0.28)); },
  rot() { tone(160, 0.6, 'sawtooth', 0.06, -70); noise(0.4, 0.12, 260); },
  mend() { if (limited('mend', 380)) [659, 988].forEach((f, i) => tone(f, 0.4, 'sine', 0.05, 40, i * 0.07)); },
  kindle() { noise(0.35, 0.16, 700); [330, 440, 554].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, 60, i * 0.07)); },
  snuff() { noise(0.5, 0.2, 3200); tone(260, 0.5, 'sine', 0.09, -160); },
  ball() { if (limited('ball', 90)) { noise(0.09, 0.14, 3400); tone(900, 0.08, 'triangle', 0.04, -400); } },
  warm() { [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'sine', 0.07, 30, i * 0.09)); },
  stop() { [1760, 1480, 1175, 880].forEach((f, i) => tone(f, 1.6, 'sine', 0.05, -20, i * 0.12)); tone(110, 2.2, 'sine', 0.14, -20); },
  hoot() { [440, 392].forEach((f, i) => tone(f, 0.45, 'triangle', 0.16, -30, i * 0.3)); noise(0.3, 0.12, 2600); },
  evade() { noise(0.15, 0.15, 800); },
  memory() { [659, 784, 988, 1175].forEach((f, i) => tone(f, 1.1, 'sine', 0.06, 0, i * 0.16)); },
  chain() { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, 0, i * 0.035)); noise(0.2, 0.08, 5000); },
  pounce() { if (limited('pounce', 90)) { tone(240, 0.14, 'triangle', 0.12, -120); noise(0.07, 0.12, 1400); } },
  stone() { noise(0.25, 0.3, 240); tone(74, 0.28, 'sine', 0.26, -28); },
  pile() { if (limited('pile', 80)) noise(0.13, 0.12, 3000); },
  midsummer() { [196, 294, 392, 587, 784, 1175].forEach((f, i) => tone(f, 3.2, 'sine', 0.1, 40, i * 0.18)); noise(2.8, 0.1, 900); },
  strike() { if (limited('strike', 900)) tone(55, 1.1, 'sine', 0.32, -12); },
  /** A quiet chord, for the last pages. */
  chord(n: number) { [[262, 330, 392], [294, 349, 440], [220, 262, 330], [247, 330, 392]][n % 4].forEach((f, i) => tone(f, 3.4, 'sine', 0.05, 0, i * 0.22)); },
  win() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.8, 'triangle', 0.1, 0, i * 0.12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.7, 'sine', 0.1, 0, i * 0.18)); },
  click() { tone(700, 0.06, 'sine', 0.06); },
  buy() { tone(600, 0.1, 'sine', 0.08, 400); },
};

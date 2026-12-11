// All game sound, made in code with Web Audio (no audio files). Style A: music-box /
// soft chiptune with a warm touch: soft bells, plucked notes, a flute-like lead.
//
//   sfx('jump')            play a sound effect
//   music.play('village')  start a song (fades from the current one); music.stop()
//   setSoundOn(bool)       the 🔊 button; remembered in localStorage
//
// Safari only plays sound after a tap or key press, so the context is resumed on the first one.
// On iPhone the silent switch is respected (audio session "ambient").

import { SONGS } from './songs.js';

const STORE_KEY = 'cakrawala.sound';
let ctx = null;
let master, sfxBus, musicBus, wet;
let noiseBuf = null;
let soundOn = true;
const listeners = new Set();

try { soundOn = localStorage.getItem(STORE_KEY) !== 'off'; } catch (e) { /* ignore */ }

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* older Safari */ }
  buildGraph(new AC());
  return ctx;
}

function buildGraph(c) {
  ctx = c;
  master = ctx.createGain();
  master.gain.value = soundOn ? 0.8 : 0;
  master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master);
  // a little echo for warmth on the music
  const delay = ctx.createDelay(1); delay.delayTime.value = 0.27;
  const fb = ctx.createGain(); fb.gain.value = 0.28;
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2600;
  wet = ctx.createGain(); wet.gain.value = 0.22;
  musicBus.connect(delay); delay.connect(tone); tone.connect(fb); fb.connect(delay); tone.connect(wet); wet.connect(master);
  // white noise for puffs and whooshes
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

export function initAudio() {
  const unlock = () => {
    const c = ensure();
    if (c && c.state !== 'running') c.resume();
  };
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.visibilityState === 'hidden') ctx.suspend(); else if (soundOn) ctx.resume();
  });
}

export function isSoundOn() { return soundOn; }
export function setSoundOn(on) {
  soundOn = on;
  try { localStorage.setItem(STORE_KEY, on ? 'on' : 'off'); } catch (e) { /* ignore */ }
  if (ctx) master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
  listeners.forEach((fn) => fn(on));
}
export function onSoundChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// ---------------------------------------------------------------- instruments

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function freq(name) {
  if (typeof name === 'number') return name;
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) return 440;
  let n = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) + 1) * 12;
  return 440 * Math.pow(2, (n - 69) / 12);
}

function env(g, t, a, peak, decayTo, decayTime) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(decayTo, 0.0001), t + a + decayTime);
}

function osc(type, f, t, end, out, detune = 0) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.detune.value = detune;
  o.connect(out);
  o.start(t);
  o.stop(end);
  return o;
}

// soft music-box bell
function bell(f, t, dur, vel, out) {
  const g = ctx.createGain(); g.connect(out);
  const len = Math.max(0.7, dur * 1.6);
  env(g, t, 0.004, 0.32 * vel, 0.0001, len);
  osc('sine', f, t, t + len + 0.05, g);
  const g2 = ctx.createGain(); g2.gain.value = 0.18; g2.connect(g);
  osc('sine', f * 4.01, t, t + len * 0.5, g2);
  const g3 = ctx.createGain(); g3.gain.value = 0.08; g3.connect(g);
  osc('triangle', f * 2, t, t + len * 0.7, g3);
}

// plucked string / soft chip note
function pluck(f, t, dur, vel, out) {
  const g = ctx.createGain();
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 0.3);
  lp.connect(g); g.connect(out);
  const len = Math.min(0.55, Math.max(0.18, dur * 0.9));
  env(g, t, 0.004, 0.36 * vel, 0.0001, len);
  osc('triangle', f, t, t + len + 0.05, lp);
  const g2 = ctx.createGain(); g2.gain.value = 0.25; g2.connect(lp);
  osc('square', f, t, t + 0.06, g2);
}

// flute-like lead with a gentle vibrato
function flute(f, t, dur, vel, out) {
  const g = ctx.createGain(); g.connect(out);
  const end = t + Math.max(0.12, dur * 0.95);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.24 * vel, t + 0.05);
  g.gain.setValueAtTime(0.24 * vel, Math.max(t + 0.05, end - 0.08));
  g.gain.exponentialRampToValueAtTime(0.0001, end + 0.1);
  const o = osc('sine', f, t, end + 0.15, g);
  const g2 = ctx.createGain(); g2.gain.value = 0.12; g2.connect(g);
  const o2 = osc('triangle', f * 2, t, end + 0.15, g2);
  if (dur > 0.3) {
    const lfo = ctx.createOscillator(); lfo.frequency.value = 5.2;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(f * 0.007, t + 0.25);
    lfo.connect(depth); depth.connect(o.frequency); depth.connect(o2.frequency);
    lfo.start(t); lfo.stop(end + 0.15);
  }
}

function bass(f, t, dur, vel, out) {
  const g = ctx.createGain(); g.connect(out);
  const len = Math.min(0.9, dur * 0.9);
  env(g, t, 0.01, 0.42 * vel, 0.06 * vel, len);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.08);
  osc('triangle', f, t, t + len + 0.1, g);
  const g2 = ctx.createGain(); g2.gain.value = 0.3; g2.connect(g);
  osc('sine', f / 2, t, t + len + 0.1, g2);
}

const INSTRUMENTS = { bell, pluck, flute, bass };

function noise(t, len, vel, filterType, f0, f1, out = sfxBus, q = 1) {
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = filterType; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  const g = ctx.createGain();
  env(g, t, 0.005, vel, 0.0001, len);
  src.connect(f); f.connect(g); g.connect(out);
  src.start(t); src.stop(t + len + 0.05);
}

function sweep(type, f0, f1, t, len, vel, out = sfxBus) {
  const g = ctx.createGain(); g.connect(out);
  env(g, t, 0.005, vel, 0.0001, len);
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  o.connect(g); o.start(t); o.stop(t + len + 0.05);
}

// ---------------------------------------------------------------- sound effects

const VOICES = { // talk chirps: base pitch and speed per speaker
  default: [880, 0.07], celepuk: [520, 0.11], murai: [1250, 0.05], bangau: [760, 0.1], elang: [1000, 0.06],
};

const SFX = {
  jump: (t) => { sweep('triangle', 360, 820, t, 0.16, 0.35); sweep('sine', 720, 1500, t + 0.02, 0.1, 0.12); },
  flap: (t) => { noise(t, 0.16, 0.35, 'bandpass', 600, 2400, sfxBus, 1.5); sweep('sine', 500, 900, t, 0.1, 0.12); },
  land: (t) => noise(t, 0.12, 0.25, 'lowpass', 900, 200),
  peck: (t) => { sweep('square', 1900, 1200, t, 0.04, 0.12); noise(t, 0.05, 0.15, 'highpass', 3000, 5000); },
  hit: (t) => { sweep('sine', 340, 140, t, 0.14, 0.5); sweep('square', 900, 600, t, 0.03, 0.12); },
  pop: (t) => { sweep('sine', 420, 1400, t, 0.1, 0.4); noise(t + 0.03, 0.16, 0.25, 'bandpass', 2400, 800, sfxBus, 2); bell(freq('E6'), t + 0.06, 0.2, 0.5, sfxBus); },
  bump: (t) => { sweep('triangle', 260, 110, t, 0.2, 0.45); noise(t, 0.1, 0.2, 'lowpass', 600, 150); },
  wind: (t) => { noise(t, 0.32, 0.4, 'bandpass', 500, 2600, sfxBus, 2.5); sweep('sine', 600, 1100, t, 0.2, 0.1); },
  frost: (t) => { noise(t, 0.2, 0.25, 'highpass', 5000, 2500); [1568, 2093, 2637].forEach((f, i) => bell(f, t + i * 0.035, 0.15, 0.35, sfxBus)); },
  fire: (t) => { noise(t, 0.3, 0.45, 'lowpass', 3000, 400); sweep('sawtooth', 180, 90, t, 0.25, 0.08); },
  freeze: (t) => { [2093, 2637, 3136].forEach((f, i) => bell(f, t + i * 0.05, 0.2, 0.4, sfxBus)); noise(t, 0.25, 0.2, 'highpass', 6000, 3000); },
  shatter: (t) => { noise(t, 0.35, 0.5, 'highpass', 4000, 1500); [2637, 3520, 2349, 3136].forEach((f, i) => bell(f, t + i * 0.03, 0.12, 0.3, sfxBus)); },
  rune: (t) => ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => bell(freq(n), t + i * 0.06, 0.3, 0.55, sfxBus)),
  dropRune: (t) => ['G5', 'E5', 'C5'].forEach((n, i) => pluck(freq(n), t + i * 0.06, 0.15, 0.6, sfxBus)),
  heart: (t) => { bell(freq('A5'), t, 0.15, 0.6, sfxBus); bell(freq('E6'), t + 0.09, 0.3, 0.6, sfxBus); },
  hurt: (t) => { sweep('square', 520, 260, t, 0.18, 0.12); sweep('triangle', 300, 150, t, 0.22, 0.35); },
  faint: (t) => ['E5', 'C5', 'A4', 'F4'].forEach((n, i) => flute(freq(n), t + i * 0.16, 0.18, 0.8, sfxBus)),
  talk: (t, voice = 'default') => {
    const [base, step] = VOICES[voice] || VOICES.default;
    for (let i = 0; i < 4; i++) sweep('sine', base * (0.9 + Math.random() * 0.4), base * (1 + Math.random() * 0.3), t + i * step, step * 0.8, 0.18);
  },
  mapOpen: (t) => { noise(t, 0.45, 0.3, 'bandpass', 300, 2000, sfxBus, 1.2); bell(freq('G5'), t + 0.15, 0.4, 0.4, sfxBus); bell(freq('D6'), t + 0.25, 0.4, 0.35, sfxBus); },
  fly: (t) => { for (let i = 0; i < 6; i++) noise(t + i * 0.12, 0.09, 0.22, 'bandpass', 700, 1800, sfxBus, 2); },
  arrive: (t) => ['C5', 'G5', 'E6'].forEach((n, i) => bell(freq(n), t + i * 0.1, 0.4, 0.55, sfxBus)),
  locked: (t) => { sweep('triangle', 300, 200, t, 0.15, 0.3); sweep('triangle', 240, 160, t + 0.13, 0.18, 0.3); },
  tap: (t) => sweep('sine', 900, 1200, t, 0.05, 0.18),
  start: (t) => ['G4', 'C5', 'E5', 'G5'].forEach((n, i) => bell(freq(n), t + i * 0.08, 0.4, 0.6, sfxBus)),
  pause: (t) => { bell(freq('E5'), t, 0.2, 0.4, sfxBus); bell(freq('C5'), t + 0.08, 0.3, 0.4, sfxBus); },
  roar: (t) => { sweep('sawtooth', 140, 70, t, 0.7, 0.12); noise(t, 0.7, 0.35, 'lowpass', 500, 120); sweep('triangle', 110, 60, t, 0.8, 0.4); },
  rain: (t) => { for (let i = 0; i < 10; i++) noise(t + i * 0.09, 0.05, 0.12, 'highpass', 3000, 5000); },
  thunder: (t) => { noise(t, 0.08, 0.6, 'highpass', 2000, 4000); noise(t + 0.02, 1.2, 0.6, 'lowpass', 900, 60); sweep('sine', 70, 35, t, 1.0, 0.5); },
  bossDown: (t) => ['C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6'].forEach((n, i) => bell(freq(n), t + i * 0.11, 0.5, 0.6, sfxBus)),
  shard: (t) => { ['G5', 'B5', 'D6', 'G6'].forEach((n, i) => bell(freq(n), t + i * 0.09, 0.6, 0.6, sfxBus)); flute(freq('G5'), t + 0.4, 0.8, 0.6, sfxBus); },
  coin: (t) => { bell(freq('B5'), t, 0.08, 0.45, sfxBus); bell(freq('E6'), t + 0.07, 0.25, 0.5, sfxBus); },
  melt: (t) => { noise(t, 0.6, 0.45, 'lowpass', 4000, 300); sweep('sine', 700, 180, t, 0.5, 0.25); },
};

// loudness of each effect, measured with tests/sound_preview.py so they sit together evenly
const LEVEL = {jump: 0.98,  flap: 2.5,  land: 4.0,  peck: 2.82,  hit: 0.92,  pop: 0.92,  bump: 1.04,  wind: 2.16,  frost: 0.92,  fire: 1.35,  freeze: 0.88,  shatter: 0.78,  rune: 0.87,  dropRune: 0.66,  heart: 0.96,  hurt: 1.14,  faint: 0.93,  talk: 1.49,  mapOpen: 1.23,  fly: 4.0,  arrive: 1.03,  locked: 0.91,  tap: 2.73,  start: 0.89,  pause: 0.79};

const lastPlayed = {};
export function sfx(name, arg) {
  if (!soundOn) return;
  const c = ensure();
  if (!c || c.state !== 'running' || !SFX[name]) return;
  // the same sound at most every 40 ms (stops pile-ups)
  const now = c.currentTime;
  if (lastPlayed[name] && now - lastPlayed[name] < 0.04) return;
  lastPlayed[name] = now;
  // route this effect through its own level (the SFX functions send to sfxBus)
  const bus = sfxBus;
  const lvl = ctx.createGain();
  lvl.gain.value = LEVEL[name] ?? 1;
  lvl.connect(bus);
  sfxBus = lvl;
  try { SFX[name](now + 0.005, arg); } finally { sfxBus = bus; }
  setTimeout(() => lvl.disconnect(), 4000);
}

// ---------------------------------------------------------------- music

class MusicPlayer {
  constructor() {
    this.song = null;
    this.name = null;
    this.timer = null;
    this.gain = null;
  }

  play(name) {
    if (name === this.name) return;
    this.name = name;
    if (!name || !SONGS[name]) { this.stopNow(); return; }
    const start = () => {
      const c = ensure();
      if (!c) return;
      if (c.state !== 'running') { setTimeout(start, 300); return; }
      if (this.name !== name) return;
      this.fadeOutCurrent();
      const song = SONGS[name];
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 0.8);
      g.connect(musicBus);
      const beat = 60 / song.bpm;
      this.gain = g;
      this.song = {
        song, beat, gain: g,
        tracks: song.tracks.map((tr) => ({ ...tr, i: 0, next: ctx.currentTime + 0.1 })),
      };
      const playing = this.song;
      clearInterval(this.timer);
      this.timer = setInterval(() => this.tick(playing), 40);
    };
    start();
  }

  tick(p) {
    if (p !== this.song || !ctx) return;
    const ahead = ctx.currentTime + 0.25;
    for (const tr of p.tracks) {
      while (tr.next < ahead) {
        const [n, beats, v] = tr.notes[tr.i];
        const dur = beats * p.beat;
        if (n !== 'R') {
          const notes = Array.isArray(n) ? n : [n];
          for (const nn of notes) INSTRUMENTS[tr.inst](freq(nn), tr.next, dur, (v ?? 1) * (tr.vel ?? 1), p.gain);
        }
        tr.next += dur;
        tr.i = (tr.i + 1) % tr.notes.length;
      }
    }
  }

  fadeOutCurrent() {
    if (!this.gain || !ctx) return;
    const g = this.gain;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    setTimeout(() => g.disconnect(), 2500);
    this.gain = null;
  }

  stopNow() {
    clearInterval(this.timer);
    this.timer = null;
    this.fadeOutCurrent();
    this.song = null;
  }

  stop() { this.name = null; this.stopNow(); }
}

export const music = new MusicPlayer();

// ---- offline rendering for previews (tests/sound_preview.py): returns [left, right] samples
export async function renderOffline(what, seconds = 20, sampleRate = 44100) {
  const saved = { ctx, master, sfxBus, musicBus, wet, noiseBuf, soundOn };
  soundOn = true;
  buildGraph(new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate));
  if (SONGS[what]) {
    const song = SONGS[what];
    const beat = 60 / song.bpm;
    for (const tr of song.tracks) {
      let t = 0.1, i = 0;
      while (t < seconds - 0.5) {
        const [n, beats, v] = tr.notes[i];
        const dur = beats * beat;
        if (n !== 'R') (Array.isArray(n) ? n : [n]).forEach((nn) => INSTRUMENTS[tr.inst](freq(nn), t, dur, (v ?? 1) * (tr.vel ?? 1), musicBus));
        t += dur;
        i = (i + 1) % tr.notes.length;
      }
    }
  } else {
    // a reel of sound effects, one every 0.7 s
    const bus = sfxBus;
    what.forEach((name, i) => {
      const lvl = ctx.createGain(); lvl.gain.value = LEVEL[name] ?? 1; lvl.connect(bus);
      sfxBus = lvl;
      SFX[name](0.2 + i * 0.7, name === 'talk' ? 'celepuk' : undefined);
      sfxBus = bus;
    });
  }
  const buf = await ctx.startRendering();
  ({ ctx, master, sfxBus, musicBus, wet, noiseBuf, soundOn } = saved);
  return [Array.from(buf.getChannelData(0)), Array.from(buf.getChannelData(1))];
}

export const SFX_NAMES = Object.keys(SFX);

// Original songs for Cakrawala, written as note lists: [note, beats, velocity?].
// 'R' is a rest; an array of notes plays a chord. Every track in a song has the same
// total length, and all tracks loop together.

// Chord helper: a bar of "oom-pah-pah" (waltz) or "oom-pah" (4/4) from [root, [chord notes]].
function waltz(bars) {
  const bassT = [], chordT = [];
  for (const [root, chord] of bars) {
    bassT.push([root, 1]);
    bassT.push(['R', 2]);
    chordT.push(['R', 1]);
    chordT.push([chord, 1, 0.55]);
    chordT.push([chord, 1, 0.45]);
  }
  return { bassT, chordT };
}

function bounce(bars) {
  const bassT = [], chordT = [];
  for (const [root, fifth, chord] of bars) {
    bassT.push([root, 0.5], ['R', 0.5], [fifth, 0.5], ['R', 0.5], [root, 0.5], ['R', 0.5], [fifth, 0.5], ['R', 0.5]);
    chordT.push(['R', 0.5], [chord, 0.5, 0.4], ['R', 0.5], [chord, 0.5, 0.35], ['R', 0.5], [chord, 0.5, 0.4], ['R', 0.5], [chord, 0.5, 0.35]);
  }
  return { bassT, chordT };
}

// ---- Nest Village: cosy 3/4 waltz in F major (flute lead, music-box chords)
const villageMelody = [
  ['A4', 2], ['C5', 1], ['F5', 2], ['E5', 1], ['D5', 1], ['C5', 1], ['A4', 1], ['C5', 3],
  ['Bb4', 2], ['D5', 1], ['G5', 2], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['C5', 3],
  ['A4', 2], ['C5', 1], ['F5', 1.5], ['G5', 0.5], ['A5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 3],
  ['Bb4', 1], ['D5', 1], ['F5', 1], ['E5', 2], ['G5', 1], ['F5', 1], ['C5', 1], ['E5', 1], ['F5', 3],
];
const villageChords = waltz([
  ['F2', ['A4', 'C5']], ['F2', ['A4', 'C5']], ['D2', ['F4', 'A4']], ['F2', ['A4', 'C5']],
  ['Bb1', ['D4', 'F4']], ['G2', ['Bb4', 'D5']], ['C2', ['E4', 'G4']], ['C2', ['E4', 'Bb4']],
  ['F2', ['A4', 'C5']], ['F2', ['A4', 'C5']], ['G2', ['Bb4', 'D5']], ['C2', ['E4', 'G4']],
  ['Bb1', ['D4', 'F4']], ['C2', ['E4', 'G4']], ['C2', ['Bb4', 'E4']], ['F2', ['A4', 'C5']],
]);
// a few music-box sparkles on top, every 4 bars
const villageSparkle = [];
for (let i = 0; i < 4; i++) villageSparkle.push(['R', 9], ['C6', 1, 0.35], ['A5', 1, 0.3], ['F5', 1, 0.3]);

// ---- Cloud Kingdom: bouncy 4/4 in C major (pluck lead)
const cloudMelody = [
  ['C5', 0.5], ['E5', 0.5], ['G5', 0.5], ['E5', 0.5], ['A5', 1], ['G5', 1],
  ['F5', 0.5], ['E5', 0.5], ['D5', 0.5], ['E5', 0.5], ['C5', 2],
  ['D5', 0.5], ['F5', 0.5], ['A5', 0.5], ['F5', 0.5], ['B5', 1], ['A5', 1],
  ['G5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5], ['G5', 2],
  ['C6', 0.5], ['B5', 0.5], ['A5', 0.5], ['G5', 0.5], ['A5', 1], ['E5', 1],
  ['F5', 0.5], ['G5', 0.5], ['A5', 0.5], ['F5', 0.5], ['G5', 2],
  ['E5', 0.5], ['F5', 0.5], ['G5', 0.5], ['C6', 0.5], ['B5', 1], ['G5', 1],
  ['A5', 0.5], ['G5', 0.5], ['F5', 0.5], ['D5', 0.5], ['C5', 2],
];
const cloudChords = bounce([
  ['C2', 'G2', ['E4', 'G4']], ['F2', 'C3', ['F4', 'A4']], ['D2', 'A2', ['F4', 'A4']], ['G2', 'D3', ['G4', 'B4']],
  ['A2', 'E3', ['E4', 'A4']], ['F2', 'C3', ['F4', 'A4']], ['C2', 'G2', ['E4', 'G4']], ['G2', 'D3', ['F4', 'B4']],
]);

// ---- Sky Map: dreamy, slow 3/4 bell arpeggios with a soft flute
const arp = (a, b, c, d) => [[a, 0.5], [b, 0.5], [c, 0.5], [d, 0.5], [c, 0.5], [b, 0.5]];
const mapBells = [
  ...arp('C5', 'E5', 'G5', 'B5'), ...arp('C5', 'E5', 'G5', 'B5'),
  ...arp('A4', 'C5', 'E5', 'G5'), ...arp('A4', 'C5', 'E5', 'G5'),
  ...arp('F4', 'A4', 'C5', 'E5'), ...arp('F4', 'A4', 'C5', 'E5'),
  ...arp('G4', 'B4', 'D5', 'E5'), ...arp('G4', 'B4', 'D5', 'F5'),
].map(([n, b]) => [n, b, 0.5]);
const mapFlute = [['E5', 6], ['C5', 6], ['A4', 6], ['B4', 3], ['D5', 3]];

// ---- Title: happy little Garuda theme in G major
const titleMelody = [
  ['G4', 0.5], ['B4', 0.5], ['D5', 0.5], ['G5', 0.5], ['F#5', 1], ['D5', 1],
  ['E5', 0.5], ['G5', 0.5], ['C6', 0.5], ['B5', 0.5], ['A5', 2],
  ['A4', 0.5], ['C5', 0.5], ['E5', 0.5], ['A5', 0.5], ['G5', 1], ['E5', 1],
  ['F#5', 0.5], ['E5', 0.5], ['D5', 0.5], ['A5', 0.5], ['G5', 2],
];
const titleChords = bounce([
  ['G2', 'D3', ['B4', 'D5']], ['C3', 'G3', ['C5', 'E5']], ['A2', 'E3', ['C5', 'E5']], ['D3', 'A3', ['C5', 'F#5']],
]);

// ---- Boss: driving 4/4 in A minor (pluck lead, pulsing bass)
const bossMelody = [
  ['A4', 0.5], ['C5', 0.5], ['E5', 0.5], ['A5', 0.5], ['G5', 0.5], ['E5', 0.5], ['C5', 0.5], ['E5', 0.5],
  ['F5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 1], ['E5', 1],
  ['A4', 0.5], ['C5', 0.5], ['E5', 0.5], ['A5', 0.5], ['B5', 0.5], ['A5', 0.5], ['G5', 0.5], ['E5', 0.5],
  ['F5', 1], ['G5', 1], ['G#5', 1], ['E5', 1],
];
const pulse = (n, k) => Array.from({ length: k }, () => [n, 0.5]);
const bossBass = [...pulse('A2', 8), ...pulse('F2', 4), ...pulse('G2', 4), ...pulse('A2', 8), ...pulse('D2', 4), ...pulse('E2', 4)];
const bossHits = [
  [['A4', 'E5'], 1, 0.5], ['R', 1], [['A4', 'E5'], 1, 0.5], ['R', 1],
  [['F4', 'C5'], 1, 0.5], ['R', 1], [['G4', 'D5'], 1, 0.5], ['R', 1],
  [['A4', 'E5'], 1, 0.5], ['R', 1], [['A4', 'E5'], 1, 0.5], ['R', 1],
  [['D4', 'A4'], 1, 0.5], ['R', 1], [['E4', 'G#4'], 1, 0.5], ['R', 1],
];

// ---- Glitter Market: cheeky night-market tune, D major pentatonic (pluck lead, bell ostinato)
const marketMelody = [
  ['D5', 0.5], ['F#5', 0.5], ['A5', 1], ['B5', 0.5], ['A5', 0.5], ['F#5', 1],
  ['E5', 0.5], ['F#5', 0.5], ['E5', 0.5], ['D5', 0.5], ['B4', 2],
  ['A4', 0.5], ['B4', 0.5], ['D5', 1], ['E5', 0.5], ['F#5', 0.5], ['A5', 1],
  ['B5', 0.5], ['A5', 0.5], ['F#5', 0.5], ['E5', 0.5], ['F#5', 2],
  ['A5', 0.5], ['B5', 0.5], ['D6', 1], ['B5', 0.5], ['A5', 0.5], ['F#5', 1],
  ['E5', 0.5], ['D5', 0.5], ['E5', 0.5], ['F#5', 0.5], ['A5', 2],
  ['B5', 0.5], ['A5', 0.5], ['F#5', 0.5], ['E5', 0.5], ['D5', 0.5], ['E5', 0.5], ['F#5', 1],
  ['E5', 0.5], ['B4', 0.5], ['D5', 1], ['R', 2],
];
const marketChords = bounce([
  ['D2', 'A2', ['F#4', 'A4']], ['B1', 'F#2', ['D4', 'F#4']], ['G2', 'D3', ['B4', 'D5']], ['A2', 'E3', ['C#5', 'E5']],
  ['D2', 'A2', ['F#4', 'A4']], ['B1', 'F#2', ['D4', 'F#4']], ['G2', 'A2', ['B4', 'E5']], ['D2', 'A2', ['F#4', 'A4']],
]);
// a little gamelan-like bell pattern ticking along (8 bars)
const marketTicks = [];
for (let i = 0; i < 8; i++) marketTicks.push(['A5', 0.5, 0.35], ['R', 0.5], ['F#5', 0.5, 0.3], ['A5', 0.5, 0.35], ['R', 0.5], ['B5', 0.5, 0.3], ['A5', 0.5, 0.35], ['R', 0.5]);

export const SONGS = {
  boss: {
    bpm: 144,
    tracks: [
      { inst: 'pluck', notes: bossMelody, vel: 1 },
      { inst: 'bass', notes: bossBass, vel: 0.9 },
      { inst: 'bell', notes: bossHits, vel: 0.8 },
    ],
  },
  village: {
    bpm: 104,
    tracks: [
      { inst: 'flute', notes: villageMelody, vel: 1 },
      { inst: 'bass', notes: villageChords.bassT, vel: 0.9 },
      { inst: 'bell', notes: villageChords.chordT, vel: 0.8 },
      { inst: 'bell', notes: villageSparkle, vel: 1 },
    ],
  },
  cloud: {
    bpm: 128,
    tracks: [
      { inst: 'pluck', notes: cloudMelody, vel: 1 },
      { inst: 'bass', notes: cloudChords.bassT, vel: 0.85 },
      { inst: 'bell', notes: cloudChords.chordT, vel: 0.7 },
    ],
  },
  market: {
    bpm: 116,
    tracks: [
      { inst: 'pluck', notes: marketMelody, vel: 1 },
      { inst: 'bass', notes: marketChords.bassT, vel: 0.85 },
      { inst: 'bell', notes: marketChords.chordT, vel: 0.6 },
      { inst: 'bell', notes: marketTicks, vel: 0.7 },
    ],
  },
  map: {
    bpm: 76,
    tracks: [
      { inst: 'bell', notes: mapBells, vel: 0.9 },
      { inst: 'flute', notes: mapFlute, vel: 0.6 },
    ],
  },
  title: {
    bpm: 120,
    tracks: [
      { inst: 'bell', notes: titleMelody, vel: 1 },
      { inst: 'bass', notes: titleChords.bassT, vel: 0.85 },
      { inst: 'pluck', notes: titleChords.chordT, vel: 0.6 },
    ],
  },
};

// total beats of each track (used by the checker so loops stay in step)
export function trackLengths(song) {
  return song.tracks.map((t) => t.notes.reduce((s, n) => s + n[1], 0));
}

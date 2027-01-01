// Chord maths: parsing names, transposing, and finding fretboard shapes.
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// The spelling players usually expect for each root.
export const ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const OPEN_STRINGS = [40, 45, 50, 55, 59, 64];

const CHORD = /^([A-G][#b]?)((?:maj|min|dim|aug|sus|add|m|M|\+|°)?\d*(?:(?:maj|sus|add|b|#|\/)\d+)*)(?:\/([A-G][#b]?))?$/;

export function parseChord(name) {
  const m = CHORD.exec(name);
  return m && { root: m[1], quality: m[2], bass: m[3] || '' };
}
export const isChord = (name) => CHORD.test(name);

export function pitch(note) {
  const shift = note[1] === '#' ? 1 : note[1] === 'b' ? -1 : 0;
  return (LETTER[note[0]] + shift + 12) % 12;
}

export function transposeChord(name, steps) {
  const c = parseChord(name);
  if (!c || steps % 12 === 0) return name;
  const move = (note) => (pitch(note) + steps + 120) % 12;
  const root = ROOTS[move(c.root)];
  const scale = root.includes('b') || root === 'F' ? FLATS : SHARPS;
  return root + c.quality + (c.bass ? '/' + scale[move(c.bass)] : '');
}

const ALIAS = { min: 'm', min7: 'm7', M7: 'maj7', M: '', maj: '', sus: 'sus4', '+': 'aug', '°': 'dim', '7sus': '7sus4', '6/9': '69' };
export const normalQuality = (q) => ALIAS[q] ?? q;

// Semitones above the root.
export const INTERVALS = {
  '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11],
  6: [0, 4, 7, 9], m6: [0, 3, 7, 9], sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10],
  add9: [0, 2, 4, 7], 9: [0, 2, 4, 7, 10], dim: [0, 3, 6], aug: [0, 4, 8], m7b5: [0, 3, 6, 10],
};

// Low E to high E; x = muted.
const OPEN = {
  C: 'x32010', D: 'xx0232', E: '022100', F: '133211', G: '320003', A: 'x02220', B: 'x24442',
  Am: 'x02210', Dm: 'xx0231', Em: '022000', Bm: 'x24432',
  C7: 'x32310', D7: 'xx0212', E7: '020100', G7: '320001', A7: 'x02020', B7: 'x21202',
  Am7: 'x02010', Dm7: 'xx0211', Em7: '022033',
  Cmaj7: 'x32000', Dmaj7: 'xx0222', Emaj7: '021100', Fmaj7: 'xx3210', Gmaj7: '320002', Amaj7: 'x02120',
  Dsus2: 'xx0230', Asus2: 'x02200', Dsus4: 'xx0233', Esus4: '022200', Asus4: 'x02230', Gsus4: '330013',
  A7sus4: 'x02030', D7sus4: 'xx0213', E7sus4: '020200',
  Cadd9: 'x32030', Gadd9: '320203', Dadd9: 'x54230', Eadd9: '024100',
  C6: 'x32210', D6: 'xx0202', E6: '022120', G6: '320000', A6: 'x02222',
  'G/B': 'x20003', 'D/F#': '200232', 'C/G': '332010', 'C/E': '032010', 'C/B': 'x22010', 'Am/G': '302210',
  'D7/F#': '200212', 'Bm/F#': '224432', 'E/G#': '422100', 'A/C#': 'x42220', 'A/E': '002220',
  'Em/D': 'xx0000', 'G/F#': '220003', 'F/C': 'x33211', 'F/A': 'x03211', 'A/G': '302220', 'D/A': 'x00232',
};
// Movable shapes as offsets from the root fret: E = root on 6th string, A = 5th.
const MOVABLE = {
  '': { E: '022100', A: 'x02220' }, m: { E: '022000', A: 'x02210' }, 5: { E: '022xxx', A: 'x022xx' },
  7: { E: '020100', A: 'x02020' }, m7: { E: '020000', A: 'x02010' }, maj7: { E: '0x110x', A: 'x02120' },
  6: { A: 'x02222' }, m6: { A: 'x02212' }, sus2: { A: 'x02200' }, sus4: { E: '022200', A: 'x02230' },
  '7sus4': { E: '020200', A: 'x02030' }, add9: {},
  dim: { A: 'x0121x' }, m7b5: { A: 'x0101x' }, aug: { E: '032110' }, 9: { A: 'x32333' },
};
const frets = (s, add = 0) => [...s].map((c) => (c === 'x' ? -1 : Number(c) + add));

/** Returns { frets: [6 numbers, -1 muted], approx } or null for an unknown chord. */
export function shapeFor(name) {
  const c = parseChord(name);
  if (!c) return null;
  const q = normalQuality(c.quality);
  const spelled = [c.root, ROOTS[pitch(c.root)]];
  for (const r of spelled) {
    const s = OPEN[r + q + (c.bass ? '/' + c.bass : '')];
    if (s) return { frets: frets(s), approx: false };
  }
  // A slash or extended chord without its own shape falls back to a playable relative.
  if (c.bass) return withApprox(shapeFor(c.root + c.quality));
  const shapes = MOVABLE[q];
  if (!shapes) {
    const simpler = q.startsWith('maj') ? 'maj7' : q.startsWith('m') ? 'm7' : /^\d/.test(q) ? '7' : '';
    return withApprox(shapeFor(c.root + simpler));
  }
  if (q === '9' || q === 'add9') { // C-style shapes: the root is three frets above the lowest one
    const base = (pitch(c.root) - 9 - 3 + 24) % 12;
    const f = q === '9'
      ? [-1, base + 3, base + 2, base + 3, base + 3, base + 3]
      : [-1, base + 3, base + 2, base, base + 3, -1];
    return { frets: f, approx: false };
  }
  const options = Object.entries(shapes).map(([string, s]) => {
    const at = (pitch(c.root) - (string === 'E' ? 4 : 9) + 12) % 12;
    return { at, frets: frets(s, at) };
  });
  options.sort((a, b) => a.at - b.at);
  return { frets: options[0].frets, approx: false };
}
const withApprox = (shape) => shape && { ...shape, approx: true };

const DEGREES = { I: [0, ''], ii: [2, 'm'], iii: [4, 'm'], IV: [5, ''], V: [7, ''], vi: [9, 'm'], bVII: [10, ''] };
/** numerals('G', 'I V vi IV') -> 'G D Em C' */
export const numerals = (key, pattern) => pattern.split(' ')
  .map((d) => (d === '/' ? d : ROOTS[(pitch(key) + DEGREES[d][0]) % 12] + DEGREES[d][1])).join(' ');

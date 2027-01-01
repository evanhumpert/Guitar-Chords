import test from 'node:test';
import assert from 'node:assert/strict';
import { isChord, transposeChord, shapeFor, parseChord, pitch, normalQuality, INTERVALS, OPEN_STRINGS, ROOTS, numerals } from '../js/music.js';
import { parseSheet, formatSheet, chordsIn, importText, labelStanzas, buildSheet, relaySections, spreadChords } from '../js/sheet.js';
import { CATALOG, sameSong } from '../js/catalog.js';
import { cleanTitle, mergeResults } from '../js/lyrics.js';
import { CHARTS, buildChart } from '../js/charts.js';
import { TRADITIONAL } from '../js/traditional.js';

test('recognises chord names, not words', () => {
  for (const c of ['C', 'F#m7', 'Bbmaj7', 'D/F#', 'A7sus4', 'Cadd9', 'D6/9', 'Bm7b5', 'E5']) assert.ok(isChord(c), c);
  for (const c of ['Chorus', 'Bridge', 'Verse 1', 'And', 'Hello', 'Am I']) assert.ok(!isChord(c), c);
});
test('transposes', () => {
  assert.equal(transposeChord('D/F#', 2), 'E/G#');
  assert.equal(transposeChord('Am7', -2), 'Gm7');
  assert.equal(transposeChord('E/G#', 1), 'F/A');
  assert.equal(transposeChord('C', -14), 'Bb');
  assert.equal(numerals('G', 'I V vi IV'), 'G D Em C');
});

function checkShape(name) {
  const s = shapeFor(name);
  assert.ok(s, `${name} has a shape`);
  assert.equal(s.frets.length, 6);
  if (s.approx) return;
  const c = parseChord(name);
  const root = pitch(c.root);
  const want = INTERVALS[normalQuality(c.quality)].map((i) => (root + i) % 12);
  const got = s.frets.map((f, i) => (f < 0 ? null : (OPEN_STRINGS[i] + f) % 12)).filter((n) => n !== null);
  const allowed = new Set([...want, ...(c.bass ? [pitch(c.bass)] : [])]);
  for (const n of got) assert.ok(allowed.has(n), `${name} ${s.frets} has a wrong note ${n}`);
  const needed = want.filter((n) => n !== (root + 7) % 12); // the fifth is often left out
  for (const n of needed) assert.ok(got.includes(n), `${name} ${s.frets} misses ${n}`);
  assert.equal(got[0], c.bass ? pitch(c.bass) : root, `${name} bass note`);
  const used = s.frets.filter((f) => f > 0);
  if (used.length) assert.ok(Math.max(...used) - Math.min(...used) <= 3, `${name} stretch`);
}
test('every diagram contains the right notes', () => {
  for (const r of ROOTS) for (const q of Object.keys(INTERVALS)) checkShape(r + q);
  for (const s of CATALOG) for (const c of Object.values(s.prog).join(' ').split(/[\s]+/).filter((x) => x && x !== '/')) {
    assert.ok(isChord(c), `${s.title}: ${c}`);
    checkShape(c);
  }
  for (const s of TRADITIONAL) chordsIn(parseSheet(s.text)).forEach(checkShape);
  for (const c of ['C/G', 'C/E', 'C/B', 'Am/G', 'E/G#', 'A/C#', 'A/E', 'Em/D', 'G/F#', 'F/C', 'F/A', 'A/G', 'D/A', 'Db', 'A#m']) checkShape(c);
});
test('library is well formed', () => {
  const all = [...CATALOG, ...TRADITIONAL];
  assert.equal(new Set(all.map((s) => s.id)).size, all.length);
  for (const s of CATALOG) assert.ok(s.title && s.artist && s.style && s.capo >= 0 && s.prog.verse && s.prog.chorus, s.title);
});
test('sheets round-trip, including mid-word and trailing chords', () => {
  for (const t of ['[Verse]\nA[G]mazing [C]grace [D]\n\nend', '[G] [D] [Em]', 'tail[F]']) assert.equal(formatSheet(parseSheet(t)), t);
  for (const s of TRADITIONAL) assert.equal(formatSheet(parseSheet(s.text)), s.text);
});
test('imports chords written above lyrics', () => {
  const out = importText('[Verse 1]\nG       D\nOne two three four\nAm  C\n\n| G  D | x2\nlast line');
  assert.equal(out, '[Verse 1]\n[G]One two [D]three four\n[Am] [C]\n\nla[G]st [D]line');
  assert.equal(importText('{soc}\n[G]la la\n{eoc}'), '[Chorus]\n[G]la la');
});
test('guesses choruses and bridge', () => {
  const ly = 'a one\na two\n\nsing it\nloud now\n\nb one\nb two\n\nsing it\nloud now\n\nc one\nc two\n\nsing it\nloud now';
  assert.deepEqual(labelStanzas(ly).map((s) => s.type), ['Verse', 'Chorus', 'Verse', 'Chorus', 'Bridge', 'Chorus']);
  const sheet = buildSheet(ly, { verse: 'G D / C', chorus: 'Am F', bridge: '' });
  assert.ok(sheet.startsWith('[Verse]\n[G]a [D]one\n[C]a two\n\n[Chorus]\n[Am]sing [F]it'));
  const redone = relaySections(sheet, { verse: 'E', chorus: 'B7' }, 0, 'Chorus');
  assert.ok(redone.startsWith('[Chorus]\n[B7]a one\n[B7]a two\n\n[Chorus]\n[Am]sing'));
});
test('spreads chords over short and long lines', () => {
  assert.equal(spreadChords('a b c d', ['G', 'D']), '[G]a b [D]c d');
  assert.equal(spreadChords('hey', ['G', 'D']), '[G]hey [D]');
});
test('matches songs across spellings', () => {
  assert.ok(sameSong({ title: 'Hey Jude - Remastered 2015', artist: 'Beatles' }, { title: 'Hey Jude', artist: 'The Beatles' }));
  assert.ok(!sameSong({ title: 'Hurt', artist: 'Nine Inch Nails' }, { title: 'Hurt', artist: 'Johnny Cash' }));
});
test('tidies and merges online results', () => {
  assert.equal(cleanTitle('Zach Bryan - Pink Skies', 'Zach Bryan'), 'Pink Skies');
  assert.equal(cleanTitle('Bohemian Rhapsody - Queen', 'Queen'), 'Bohemian Rhapsody');
  assert.equal(cleanTitle('Weezer', 'Weezer'), 'Weezer');
  const row = (id, trackName, artistName, plainLyrics = 'la') => ({ id, trackName, artistName, plainLyrics });
  const out = mergeResults([row(1, 'Song A', 'Cover Band'), row(2, 'X - Song A', 'X'), row(3, 'Song A', 'X'), row(4, 'X - Song B', 'X'), row(5, 'C', 'X', null)]);
  assert.deepEqual(out.map((s) => s.id), ['lrc:2', 'lrc:1', 'lrc:4']);
});
test('line-by-line charts are valid and land on the right word', () => {
  for (const [id, chart] of Object.entries(CHARTS)) {
    assert.ok(CATALOG.some((s) => s.id === id), id);
    assert.equal(chart.rows.filter((r) => !/^[#=]/.test(r)).length, chart.lines, id);
    const text = buildChart(Array(chart.lines).fill('a b c d e f g h i j').join('\n'), chart);
    for (const c of text.matchAll(/\[([^\]]+)\]/g)) if (!/^(Intro|Verse|Chorus|Bridge|Outro|Solo|Riff|Instr)/.test(c[1])) checkShape(c[1]);
  }
  const chart = { lines: 2, rows: ['#Verse', 'G:1 D:e', '#Riff', '= D D6', '-'] };
  assert.equal(buildChart('one two\n\nthree', chart), '[Verse]\none [G]two [D]\n\n[Riff]\n[D] [D6]\nthree');
  assert.equal(buildChart('one\ntwo\nthree', chart), null);
  assert.equal(buildChart('one\ntwo', chart), null);
});

// A song is stored as plain text with [C]inline chords and [Chorus] headers.
import { isChord } from './music.js';

export function parseSheet(text) {
  return text.replace(/\r/g, '').split('\n').map((raw) => {
    const line = raw.trimEnd();
    if (!line.trim()) return { kind: 'blank' };
    const head = /^\s*\[([^\]]+)\]\s*$/.exec(line);
    if (head && !isChord(head[1])) return { kind: 'section', label: head[1] };
    if (/^\s*[eBGDAEb]?\s*\|[-\d|hpbrx~/\\ ]{4,}/.test(line)) return { kind: 'tab', text: line };
    return { kind: 'line', words: parseWords(line) };
  });
}

// A word holds parts so that a chord can sit over a syllable without the word wrapping.
function parseWords(line) {
  const words = [];
  let word = null;
  let chord = '';
  const push = (text) => {
    if (!word) words.push((word = []));
    word.push({ chord, text });
    chord = '';
  };
  for (const token of line.split(/(\[[^\]]+\]|\s+)/)) {
    if (!token) continue;
    const c = /^\[([^\]]+)\]$/.exec(token);
    if (c && isChord(c[1])) {
      if (chord) { push(''); word = null; }
      chord = c[1];
    } else if (/^\s+$/.test(token)) {
      if (chord) push('');
      word = null;
    } else push(token);
  }
  if (chord) push('');
  return words;
}

export function formatSheet(rows) {
  return rows.map((r) => {
    if (r.kind === 'section') return `[${r.label}]`;
    if (r.kind === 'tab') return r.text;
    if (r.kind === 'line') return r.words.map((w) => w.map((p) => (p.chord ? `[${p.chord}]` : '') + p.text).join('')).join(' ');
    return '';
  }).join('\n');
}

export const chordsIn = (rows) => [...new Set(rows.flatMap((r) => (r.words || []).flat().map((p) => p.chord).filter(Boolean)))];

const FILLER = /^(\||\|\||:|-|–|%|N\.?C\.?|\(?x\d+\)?)$/i;
function isChordLine(line) {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  const chords = tokens.filter(isChord);
  return chords.length > 0 && tokens.every((t) => isChord(t) || FILLER.test(t));
}

/** Turns pasted "chords above lyrics" text (or ChordPro) into our inline format. */
export function importText(text) {
  const lines = text.replace(/\r/g, '').replace(/\t/g, '    ')
    .replace(/\[\/?(?:ch|tab)\]/g, '') // markup some tab sites leave behind
    .split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const directive = /^\s*\{\s*([^:}]+)(?::\s*([^}]*))?\}\s*$/.exec(lines[i]);
    if (directive) {
      const key = directive[1].trim().toLowerCase();
      const start = /^(?:start_of_|so)(chorus|verse|bridge|c|v|b)$/.exec(key);
      if (start) out.push(`[${{ c: 'Chorus', v: 'Verse', b: 'Bridge' }[start[1][0]]}]`);
      else if (/^c(omment)?$/.test(key) && directive[2]) out.push(`[${directive[2].trim()}]`);
      continue;
    }
    if (!isChordLine(lines[i])) { out.push(lines[i].trimEnd()); continue; }
    const marks = [...lines[i].matchAll(/\S+/g)].filter((m) => isChord(m[0]));
    const next = lines[i + 1];
    const lyric = next !== undefined && next.trim() && !isChordLine(next) && parseSheet(next)[0].kind === 'line' && !next.includes('[');
    if (!lyric) { out.push(marks.map((m) => `[${m[0]}]`).join(' ')); continue; }
    let merged = next.trimEnd();
    for (const m of marks.reverse()) {
      merged = merged.padEnd(m.index);
      merged = merged.slice(0, m.index) + `[${m[0]}]` + merged.slice(m.index);
    }
    out.push(merged.trim());
    i++;
  }
  return out.join('\n').trim();
}

const plain = (line) => line.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();

/** Splits plain lyrics into stanzas and guesses which are verse, chorus and bridge. */
export function labelStanzas(lyrics) {
  const stanzas = lyrics.replace(/\r/g, '').split(/\n\s*\n/)
    .map((s) => s.split('\n').map((l) => l.trim()).filter((l) => l && !/^\[[^\]]*\]$/.test(l))).filter((s) => s.length);
  const sets = stanzas.map((s) => new Set(s.map(plain)));
  const types = sets.map((a, i) => {
    const repeated = sets.some((b, j) => i !== j
      && [...a].filter((l) => b.has(l)).length >= Math.max(1, Math.min(a.size, b.size) * 0.6));
    return repeated ? 'Chorus' : 'Verse';
  });
  const last = types.lastIndexOf('Chorus');
  const before = types.slice(0, last).filter((t) => t === 'Chorus').length;
  if (before >= 2 && types[last - 1] === 'Verse') types[last - 1] = 'Bridge';
  return stanzas.map((lines, i) => ({ type: types[i], lines }));
}

/** Spreads chords evenly over the words of a lyric line. */
export function spreadChords(line, chords) {
  const words = line.split(/\s+/).filter(Boolean);
  if (!words.length) return chords.map((c) => `[${c}]`).join(' ');
  const fit = chords.slice(0, words.length);
  fit.forEach((c, i) => {
    const at = Math.floor((i * words.length) / chords.length);
    words[chords.length > words.length ? i : at] = `[${c}]` + words[chords.length > words.length ? i : at];
  });
  return [...words, ...chords.slice(words.length).map((c) => `[${c}]`)].join(' ');
}

const patternLines = (p) => (p || '').split(/\s+\/\s+/).map((l) => l.split(/\s+/).filter(isChord)).filter((l) => l.length);
export const patternFor = (prog, label) => {
  const l = label.toLowerCase();
  if (l.startsWith('chorus')) return prog.chorus || prog.verse;
  if (l.startsWith('bridge')) return prog.bridge || prog.verse;
  return prog.verse || prog.chorus;
};
export const applyPattern = (lines, pattern) => {
  const p = patternLines(pattern);
  return p.length ? lines.map((l, i) => spreadChords(l, p[i % p.length])) : lines;
};

export function buildSheet(lyrics, prog) {
  return labelStanzas(lyrics)
    .map((s) => [`[${s.type}]`, ...applyPattern(s.lines, prog ? patternFor(prog, s.type) : '')].join('\n'))
    .join('\n\n');
}

/** Lays a pattern over one section again (or all when index is null), dropping chords already there. */
export function relaySections(text, prog, index = null, newLabel = null) {
  const rows = parseSheet(text);
  let label = 'Verse';
  let line = 0;
  let active = index === null;
  const out = rows.map((r, i) => {
    if (r.kind === 'section') {
      active = index === null || i === index;
      label = i === index && newLabel ? newLabel : r.label;
      line = 0;
      return `[${label}]`;
    }
    if (r.kind !== 'line' || !active) return formatSheet([r]);
    const words = r.words.map((w) => w.map((p) => p.text).join('')).filter(Boolean).join(' ');
    const p = patternLines(patternFor(prog, label));
    if (!words) return formatSheet([r]);
    return p.length ? spreadChords(words, p[line++ % p.length]) : words;
  });
  return out.join('\n');
}

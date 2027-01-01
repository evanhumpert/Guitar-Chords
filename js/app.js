import { transposeChord, isChord, ROOTS, numerals, INTERVALS, shapeFor } from './music.js';
import { parseSheet, formatSheet, chordsIn, importText, buildSheet, relaySections } from './sheet.js';
import { CATALOG, normal, sameSong } from './catalog.js';
import { TRADITIONAL } from './traditional.js';
import { CHARTS, buildChart } from './charts.js';
import { searchOnline, lyricsFor, lyricsById } from './lyrics.js';
import { diagram, strum } from './diagram.js';
import { store, persist, byRecent, keep } from './store.js';

const LIBRARY = [...CATALOG, ...TRADITIONAL];
// Songs opened as plain lyrics that have since joined the library: use the library's version with chords.
for (const s of Object.values(store.songs)) {
  if (!s.id.startsWith('lrc:') || s.edited) continue;
  const better = LIBRARY.find((l) => sameSong(l, s));
  if (!better) continue;
  delete store.songs[s.id];
  if (s.fav && !store.songs[better.id]) store.songs[better.id] = { shift: 0, ...better, fav: true, opened: s.opened };
}
const $ = (id) => document.getElementById(id);
const view = $('view');
const dialog = $('sheet');

/** h('button.primary', { onclick }, ...children). Text is always inserted as text, never HTML. */
function h(spec, props, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const n = document.createElement(tag);
  if (cls.length) n.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on') || k === 'value') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return n;
}
let toastTimer;
function toast(text) {
  $('toast').textContent = text;
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2400);
}
function save() { if (!persist()) toast('Storage is full, so this change was not saved'); }
function openDialog(title, ...kids) {
  dialog.replaceChildren(h('div.dhead', null, h('h1', null, title), h('button.icon', { 'aria-label': 'Close', onclick: () => dialog.close() }, '×')), ...kids.flat().filter(Boolean));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

// ---------- Song lists ----------
const online = new Map(); // results from this visit, so opening one needs no second request
const link = (s, tag) => h('li', null, h('a', { href: '#/song/' + encodeURIComponent(s.id) }, h('b', null, s.title), h('span', null, s.artist || 'Unknown artist')), tag && h('em', null, tag));
const list = (songs, tag) => h('ul.list', null, songs.map((s) => link(s, tag?.(s))));

let query = '';
let style = 'All';
let searching;
function homeView() {
  const results = h('div');
  const input = h('input', { type: 'search', placeholder: 'Song, artist, or both', 'aria-label': 'Search songs', autocomplete: 'off', enterkeyhint: 'search', value: query });
  let timer;
  input.oninput = () => {
    query = input.value;
    clearTimeout(timer);
    searching?.abort();
    local();
    timer = setTimeout(remote, 450);
  };
  input.onkeydown = (e) => { if (e.key === 'Enter') { input.blur(); clearTimeout(timer); remote(); } };
  let remoteBox = h('div');

  function matches() {
    const q = normal(query).split(' ').filter(Boolean);
    const pool = [...byRecent((s) => !LIBRARY.some((l) => l.id === s.id)), ...LIBRARY];
    return pool.filter((s) => { const text = normal(s.title) + ' ' + normal(s.artist || ''); return q.every((w) => text.includes(w)); });
  }
  function local() {
    remoteBox = h('div');
    if (!query.trim()) {
      const styles = ['All', ...new Set(LIBRARY.map((s) => s.style))];
      const recent = byRecent().slice(0, 5);
      results.replaceChildren(
        ...(recent.length ? [h('h2', null, 'Recently played'), list(recent)] : []),
        h('h2', null, 'Songs with chords'),
        h('div.chips', null, styles.map((s) => h('button', { 'aria-pressed': String(s === style), onclick: () => { style = s; local(); } }, s))),
        list(LIBRARY.filter((s) => style === 'All' || s.style === style).sort((a, b) => a.title.localeCompare(b.title, 'en', { ignorePunctuation: true }))),
      );
      return;
    }
    const found = matches();
    results.replaceChildren(...(found.length ? [h('h2', null, 'With chords'), list(found)] : []), remoteBox);
    remoteBox.append(h('p.soft', null, 'Searching online…'));
  }
  async function remote() {
    const q = query.trim();
    if (q.length < 2) return remoteBox.replaceChildren();
    searching?.abort();
    const mine = (searching = new AbortController());
    const box = remoteBox;
    try {
      const shown = matches();
      const hits = (await searchOnline(q, mine.signal)).map((s) => LIBRARY.find((l) => sameSong(l, s)) || s)
        .filter((s, i, all) => all.indexOf(s) === i && !shown.some((x) => x.id === s.id));
      if (mine.signal.aborted) return;
      hits.forEach((s) => s.lyrics && online.set(s.id, s));
      box.replaceChildren(...(hits.length
        ? [h('h2', null, 'More songs online'), list(hits, (s) => (s.lyrics ? 'Lyrics' : 'Chords'))]
        : [h('p.soft', null, shown.length ? 'No other songs found online.' : 'No songs found. Check the spelling, or add the song yourself in Saved.')]));
    } catch (e) {
      if (mine.signal.aborted) return;
      box.replaceChildren(h('p.soft', null, navigator.onLine ? 'The online lyrics service did not answer.' : 'You are offline, so only songs on this phone are shown.'), h('button', { onclick: () => { box.replaceChildren(h('p.soft', null, 'Searching online…')); remote(); } }, 'Try again'));
    }
  }
  view.replaceChildren(h('h1', null, 'Fretbook'), input, results);
  local();
  if (query.trim()) remote();
}

function savedView() {
  const songs = byRecent(keep);
  view.replaceChildren(h('h1', null, 'Saved'),
    h('button.primary', { onclick: () => textEditor(null) }, 'Add a song'),
    songs.length ? list(songs) : h('p.soft', null, 'Songs you star or edit show up here and work offline. You can also paste in chords you found elsewhere.'));
}

let root = 'C';
function chordsView() {
  // Listed by hand because objects put number-like keys (5, 6, 7) first.
  const first = ['', 'm', '7', 'm7', 'maj7', 'sus2', 'sus4', 'add9'];
  const qualities = [...first, ...Object.keys(INTERVALS).filter((q) => !first.includes(q))];
  view.replaceChildren(h('h1', null, 'Chords'),
    h('div.chips', null, ROOTS.map((r) => h('button', { 'aria-pressed': String(r === root), onclick: () => { root = r; const x = view.querySelector('.chips').scrollLeft; chordsView(); view.querySelector('.chips').scrollLeft = x; } }, r))),
    h('p.soft', null, 'Tap a chord to hear it.'),
    h('div.grid', null, qualities.map((q) => h('button', { onclick: () => strum(root + q) }, root + q, diagram(root + q)))));
}

// ---------- Song page ----------
let song = null;
let editing = false;
const shown = (c) => transposeChord(c, song.shift || 0);

async function songView(id) {
  song = store.songs[id];
  if (!song) {
    const base = LIBRARY.find((s) => s.id === id) || online.get(id);
    if (!base && !id.startsWith('lrc:')) return view.replaceChildren(h('h1', null, 'Song not found'), h('a.btn', { href: '#/' }, 'Back to songs'));
    song = { shift: 0, capo: 0, ...base, id };
  }
  if (song.text) return ready();
  return fetchLyrics();
}
async function fetchLyrics() {
  const mine = song;
  drawSong(h('p.soft', null, 'Getting the lyrics…'));
  let problem;
  try {
    if (mine.id.startsWith('lrc:') && !mine.lyrics) Object.assign(mine, await lyricsById(mine.id));
    const chart = CHARTS[mine.id];
    const exact = chart && await lyricsById(`lrc:${chart.lyricsId}`).catch(() => null);
    const lyrics = exact?.lyrics || mine.lyrics || await lyricsFor(mine);
    if (lyrics) {
      const charted = chart && buildChart(lyrics, chart);
      mine.charted = !!charted;
      mine.text = charted || buildSheet(lyrics, mine.prog);
      delete mine.lyrics;
    } else problem = 'No lyrics were found for this song.';
  } catch {
    problem = navigator.onLine ? 'The lyrics service did not answer.' : 'You are offline. Lyrics load once you are connected.';
  }
  if (song !== mine || !location.hash.startsWith('#/song/')) return;
  if (!problem) return ready();
  drawSong(h('div.note', null, problem, h('div.wrap', null, h('button', { onclick: fetchLyrics }, 'Try again'), h('button', { onclick: () => textEditor(song) }, 'Paste them in'))), patternTable());
}
function patternTable() {
  if (!song.prog) return null;
  return h('div.lyrics', null, ['verse', 'chorus', 'bridge'].filter((k) => song.prog[k]).map((k) => [
    h('div.sec', null, k[0].toUpperCase() + k.slice(1)),
    ...song.prog[k].split(' / ').map((l) => h('div.row', null, l.split(' ').map((c) => h('button.word', { onclick: () => chordDialog(shown(c)) }, h('span.part', null, h('i', null, shown(c))))))),
  ]).flat());
}
function ready() {
  song.opened = Date.now();
  store.songs[song.id] = song;
  save();
  drawSong();
}

function drawSong(...body) {
  document.title = (song.title || 'Song') + ' | Fretbook';
  const rows = song.text ? parseSheet(song.text) : [];
  const chords = chordsIn(rows);
  const auto = song.text && song.prog && !song.edited && !song.charted;
  const web = encodeURIComponent(`${song.title || ''} ${song.artist || ''}`);
  const star = h('button.icon', { 'aria-label': 'Save song', 'aria-pressed': String(!!song.fav), onclick: () => {
    song.fav = !song.fav; star.setAttribute('aria-pressed', String(song.fav)); save(); toast(song.fav ? 'Saved' : 'Removed from saved');
  } }, '★');
  view.classList.toggle('editing', editing);
  view.replaceChildren(...[
    h('div.song-head', null,
      h('button.icon', { 'aria-label': 'Back', onclick: () => (visited ? history.back() : (location.hash = '#/')) }, '‹'),
      h('div', null, h('h1', null, song.title || 'Loading…'), h('span.soft', null, [song.artist, song.capo ? `Capo ${song.capo}` : ''].filter(Boolean).join(', '))),
      song.text && star),
    chords.length > 0 && !editing && h('div.chips', { id: 'strip' }, chords.map((c) => h('button', { onclick: () => chordDialog(shown(c)) }, shown(c)))),
    editing && h('div.note', null, 'Tap a word to set its chord. Tap a section name to change what it is.'),
    auto && !editing && h('div.note', null, 'Chord positions are estimated from the song’s usual pattern, so changes may land a word or two off. Use Edit to move them.'),
    song.text && !chords.length && !editing && h('div.note', null, 'No chords for this song yet.', h('div.wrap', null, h('button.primary', { onclick: patternDialog }, 'Add a chord pattern'), h('button', { onclick: () => textEditor(song) }, 'Paste a chord sheet'))),
    ...body,
    rows.length > 0 && lyricsNode(rows),
    song.title && h('div.wrap', null,
      h('a.btn', { href: 'https://www.youtube.com/results?search_query=' + web, target: '_blank', rel: 'noopener noreferrer' }, 'Listen on YouTube'),
      h('a.btn', { href: 'https://www.ultimate-guitar.com/search.php?search_type=title&value=' + web, target: '_blank', rel: 'noopener noreferrer' }, 'Compare tabs online')),
  ].filter(Boolean));
  drawBar();
}

function lyricsNode(rows) {
  return h('div.lyrics', { style: `--size:${store.size}px` }, rows.map((r, ri) => {
    if (r.kind === 'blank') return h('div.gap');
    if (r.kind === 'tab') return h('pre.tab', null, r.text);
    if (r.kind === 'section') return editing ? h('div', null, h('button.sec', { onclick: () => sectionDialog(rows, ri) }, r.label)) : h('div.sec', null, r.label);
    const bare = !editing && !r.words.some((w) => w.some((p) => p.chord));
    return h(bare ? 'div.row.bare' : 'div.row', null, r.words.map((w) => {
      const parts = w.map((p) => h('span.part', null, h('i', null, p.chord ? shown(p.chord) : ''), h('span', null, p.text || ' ')));
      return editing ? h('button.word', { onclick: () => wordDialog(rows, w) }, parts) : h('span.word', null, parts);
    }));
  }));
}

// ---------- Play bar ----------
function drawBar() {
  $('bar')?.remove();
  if (!song?.text) return;
  const bar = h('div', { id: 'bar' });
  if (editing) bar.append(h('button', { onclick: () => textEditor(song) }, 'Edit as text'), h('button', { onclick: patternDialog }, 'Pattern'), h('button.primary', { onclick: () => { editing = false; redraw(); } }, 'Done'));
  else if (scroller) bar.append(h('button', { 'aria-label': 'Slower', onclick: () => speed(-1) }, 'Slower'), h('button.primary', { onclick: stopScroll }, `Stop (${store.speed})`), h('button', { 'aria-label': 'Faster', onclick: () => speed(1) }, 'Faster'));
  else bar.append(h('button.primary', { onclick: startScroll }, 'Scroll'), h('button', { onclick: adjustDialog }, song.shift ? `Key ${song.shift > 0 ? '+' : ''}${song.shift}` : 'Key & size'), h('button', { onclick: () => { editing = true; redraw(); } }, 'Edit'));
  document.body.append(bar);
}
const redraw = () => { const y = scrollY; drawSong(); scrollTo(0, y); };

let scroller = null;
let wake = null;
function speed(by) { store.speed = Math.min(10, Math.max(1, store.speed + by)); save(); drawBar(); }
function startScroll() {
  let last = performance.now();
  let y = scrollY;
  const step = (now) => {
    const limit = document.documentElement.scrollHeight - innerHeight;
    if (Math.abs(scrollY - y) > 3) y = scrollY; // the player moved the page by hand
    y += Math.min(now - last, 100) / 1000 * (4 + store.speed * 5);
    last = now;
    scrollTo(0, y);
    if (y >= limit) return stopScroll();
    scroller = requestAnimationFrame(step);
  };
  scroller = requestAnimationFrame(step);
  lockScreen();
  drawBar();
}
function stopScroll() { cancelAnimationFrame(scroller); scroller = null; drawBar(); }
async function lockScreen() {
  try { if (!wake || wake.released) wake = await navigator.wakeLock?.request('screen'); } catch { /* the phone may refuse, e.g. on low battery */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.classList.contains('playing')) lockScreen(); });

// ---------- Dialogs ----------
function chordDialog(name) {
  const shape = shapeFor(name);
  openDialog(name, diagram(name) || h('p.soft', null, 'No diagram for this chord.'),
    shape?.approx && h('p.soft', null, 'This is a simpler shape that works in its place.'),
    shape && h('div.wrap', null, h('button.primary', { onclick: () => strum(name, song?.capo) }, 'Play sound')));
}
function stepper(label, get, change) {
  const out = h('output', null, String(get()));
  const go = (d) => () => { change(d); out.textContent = String(get()); redraw(); save(); };
  return h('div.stepper', null, h('span', null, label), h('button', { 'aria-label': `${label} down`, onclick: go(-1) }, '−'), out, h('button', { 'aria-label': `${label} up`, onclick: go(1) }, '+'));
}
function adjustDialog() {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  openDialog('Key & size',
    stepper('Transpose', () => song.shift || 0, (d) => { song.shift = clamp((song.shift || 0) + d, -11, 11); }),
    stepper('Capo', () => song.capo || 0, (d) => { song.capo = clamp((song.capo || 0) + d, 0, 11); }),
    stepper('Text size', () => store.size, (d) => { store.size = clamp(store.size + d, 12, 30); }),
    h('p.soft', null, 'Transpose changes the chord shapes. To keep the original pitch, move the capo the opposite way.'));
}
const commit = (text) => { song.text = text; song.edited = true; save(); redraw(); };

function wordDialog(rows, word) {
  const set = (i, chord) => { word[i].chord = chord ? transposeChord(chord, -(song.shift || 0)) : ''; commit(formatSheet(rows)); dialog.close(); };
  const known = [...new Set([...chordsIn(rows), ...Object.values(song.prog || {}).join(' ').split(' ').filter(isChord)])];
  let part = 0;
  const input = h('input', { placeholder: 'Another chord, like F#m7', autocapitalize: 'characters', autocomplete: 'off', 'aria-label': 'Chord name' });
  const submit = () => (isChord(input.value.trim()) ? set(part, input.value.trim()) : toast('That is not a chord name'));
  input.onkeydown = (e) => e.key === 'Enter' && submit();
  const picks = h('div.wrap', null, word.length > 1 && word.map((p, i) => h('button', { 'aria-pressed': String(i === 0), onclick: (e) => { part = i; [...picks.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, p.text || '·')));
  openDialog(`Chord over “${word.map((p) => p.text).join('') || '…'}”`, word.length > 1 && picks,
    h('div.wrap', null, known.map((c) => h('button', { onclick: () => set(part, shown(c)) }, shown(c)))),
    input, h('div.wrap', null, h('button.primary', { onclick: submit }, 'Set chord'), h('button', { onclick: () => set(part, '') }, 'Remove chord')));
}
function sectionDialog(rows, index) {
  openDialog('This section is a…', h('div.wrap', null, ['Verse', 'Chorus', 'Bridge'].map((t) => h('button', { onclick: () => {
    if (song.prog) commit(relaySections(song.text, song.prog, index, t));
    else { rows[index].label = t; commit(formatSheet(rows)); }
    dialog.close();
  } }, t))), song.prog && h('p.soft', null, 'Its chords are laid out again with that section’s pattern.'));
}
const PRESETS = ['I V vi IV', 'vi IV I V', 'I vi IV V', 'I IV V', 'I IV / I V', 'I V ii IV', 'ii V I', 'I bVII IV'];
function patternDialog() {
  const old = song.prog || {};
  const keySelect = h('select', null, ROOTS.map((r) => h('option', { value: r }, r)));
  keySelect.value = 'G';
  const fields = Object.fromEntries(['verse', 'chorus', 'bridge'].map((k) => [k, h('input', { value: old[k] || '', placeholder: k === 'verse' ? 'G D / Em C' : 'Same as verse', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' })]));
  let target = fields.verse;
  Object.values(fields).forEach((f) => { f.onfocus = () => { target = f; }; });
  const chips = h('div.wrap');
  const drawChips = () => chips.replaceChildren(...PRESETS.map((p) => h('button', { onclick: () => { target.value = numerals(keySelect.value, p); } }, numerals(keySelect.value, p))));
  keySelect.onchange = drawChips;
  drawChips();
  openDialog('Chord pattern', h('p.soft', null, 'Chords are spread over each line of lyrics. Use / to start the next line.'),
    Object.entries(fields).map(([k, f]) => h('label', null, k[0].toUpperCase() + k.slice(1), f)),
    h('label', null, 'Common patterns in the key of', keySelect), chips,
    h('button.primary', { onclick: () => {
      const prog = Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.value.trim().replace(/\s*\/\s+|\s+\/\s*/g, ' / ')]));
      const bad = Object.values(prog).join(' ').split(/\s+/).find((c) => c && c !== '/' && !isChord(c));
      if (bad) return toast(`“${bad}” is not a chord name`);
      if (!prog.verse && !prog.chorus) return toast('Enter a pattern for the verse or chorus');
      if (song.edited && chordsIn(parseSheet(song.text)).length && !confirm('This replaces the chords now on the song. Continue?')) return;
      song.prog = prog;
      song.shift = 0;
      commit(relaySections(song.text, prog));
      dialog.close();
    } }, 'Use this pattern'));
}
function textEditor(target) {
  const title = h('input', { value: target?.title || '', autocomplete: 'off' });
  const artist = h('input', { value: target?.artist || '', autocomplete: 'off' });
  const area = h('textarea', { value: target?.text || '', spellcheck: 'false', autocapitalize: 'off', placeholder: '[Verse]\nG        D\nYour lyrics here\n\nor [G]like this' });
  openDialog(target ? 'Edit as text' : 'Add a song', h('label', null, 'Title', title), h('label', null, 'Artist', artist),
    h('label', null, 'Lyrics and chords (chords above the words, or in [brackets])', area),
    h('div.wrap', null, h('button.primary', { onclick: () => {
      if (!title.value.trim() || !area.value.trim()) return toast('Add a title and some lyrics');
      const s = target || { id: 'my:' + Date.now(), shift: 0, capo: 0 };
      Object.assign(s, { title: title.value.trim(), artist: artist.value.trim(), text: importText(area.value), edited: true, opened: Date.now() });
      store.songs[s.id] = s;
      save();
      dialog.close();
      if (target) redraw(); else location.hash = '#/song/' + encodeURIComponent(s.id);
    } }, 'Save'),
    target && store.songs[target.id] && h('button', { onclick: () => {
      const mine = target.id.startsWith('my:');
      if (!confirm(mine ? 'Delete this song?' : 'Discard your changes and go back to the original?')) return;
      delete store.songs[target.id];
      save();
      dialog.close();
      editing = false;
      if (mine) location.hash = '#/saved'; else songView(target.id);
    } }, target.id.startsWith('my:') ? 'Delete song' : 'Reset song')));
}

// ---------- Routing ----------
let visited = false;
const offsets = {};
let current = null;
function route() {
  const path = location.hash.slice(1) || '/';
  if (current !== null) visited = true;
  if (scroller) stopScroll();
  if (dialog.open) dialog.close();
  editing = false;
  searching?.abort();
  current = path;
  const onSong = path.startsWith('/song/');
  document.body.classList.toggle('playing', onSong);
  view.classList.remove('editing');
  $('bar')?.remove();
  document.querySelectorAll('#tabs a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + path));
  if (onSong) {
    let id = '';
    try { id = decodeURIComponent(path.slice(6)); } catch { /* malformed link: shows "not found" */ }
    lockScreen();
    songView(id);
    return scrollTo(0, 0);
  }
  song = null;
  wake?.release?.();
  wake = null;
  document.title = 'Fretbook';
  (path === '/saved' ? savedView : path === '/chords' ? chordsView : homeView)();
  scrollTo(0, offsets[path] || 0);
}
addEventListener('scroll', () => { if (current && !current.startsWith('/song/')) offsets[current] = scrollY; }, { passive: true });
history.scrollRestoration = 'manual';
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

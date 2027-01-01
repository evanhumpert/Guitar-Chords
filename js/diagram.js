import { shapeFor, OPEN_STRINGS } from './music.js';
const NS = 'http://www.w3.org/2000/svg';
const make = (tag, attrs, text) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text !== undefined) n.textContent = text;
  return n;
};

export function diagram(name) {
  const shape = shapeFor(name);
  if (!shape) return null;
  const f = shape.frets;
  const used = f.filter((x) => x > 0);
  const base = Math.max(...used, 0) <= 4 ? 1 : Math.min(...used);
  const words = f.map((x) => (x < 0 ? 'muted' : x === 0 ? 'open' : `fret ${x}`)).join(', ');
  const svg = make('svg', { viewBox: '0 0 120 130', class: 'diagram', role: 'img', 'aria-label': `${name}, low to high: ${words}` });
  const x = (i) => 20 + i * 17;
  const y = (i) => 24 + i * 24;
  for (let i = 0; i < 6; i++) svg.append(make('line', { x1: x(i), x2: x(i), y1: y(0), y2: y(4), stroke: 'currentColor', opacity: 0.5 }));
  for (let i = 0; i < 5; i++) svg.append(make('line', { x1: x(0), x2: x(5), y1: y(i), y2: y(i), stroke: 'currentColor', opacity: i || base > 1 ? 0.5 : 1, 'stroke-width': i || base > 1 ? 1 : 4 }));
  if (base > 1) svg.append(make('text', { x: 14, y: y(0) + 16, 'font-size': 11, 'text-anchor': 'end', fill: 'currentColor' }, base));
  f.forEach((n, i) => {
    if (n > 0) svg.append(make('circle', { cx: x(i), cy: y(n - base) + 12, r: 7, fill: 'var(--chord)' }));
    else svg.append(make('text', { x: x(i), y: 15, 'font-size': 12, 'text-anchor': 'middle', fill: 'currentColor' }, n ? '×' : '○'));
  });
  return svg;
}

let audio;
export function strum(name, capo = 0) {
  const shape = shapeFor(name);
  if (!shape) return;
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  let t = audio.currentTime + 0.02;
  shape.frets.forEach((fret, i) => {
    if (fret < 0) return;
    const src = audio.createBufferSource();
    src.buffer = pluck(440 * 2 ** ((OPEN_STRINGS[i] + fret + capo - 69) / 12));
    const gain = audio.createGain();
    gain.gain.value = 0.22;
    src.connect(gain).connect(audio.destination);
    src.start(t);
    t += 0.035;
  });
}
// Karplus-Strong plucked string.
function pluck(freq) {
  const rate = audio.sampleRate;
  const buf = audio.createBuffer(1, rate * 2, rate);
  const d = buf.getChannelData(0);
  const n = Math.round(rate / freq);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  for (let i = n + 1; i < d.length; i++) d[i] = 0.498 * (d[i - n] + d[i - n - 1]);
  return buf;
}

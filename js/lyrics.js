// Lyrics come from LRCLIB (https://lrclib.net), a free community lyrics service with no key needed.
import { normal, sameSong } from './catalog.js';
const API = 'https://lrclib.net/api';

async function get(path, signal) {
  const timeout = AbortSignal.timeout(15000);
  const res = await fetch(API + path, { signal: signal ? anySignal(signal, timeout) : timeout });
  if (!res.ok) throw new Error(`Lyrics service answered ${res.status}`);
  return res.json();
}
function anySignal(...signals) {
  const c = new AbortController();
  for (const s of signals) {
    if (s.aborted) c.abort(s.reason);
    s.addEventListener('abort', () => c.abort(s.reason), { once: true });
  }
  return c.signal;
}
const toSong = (r) => ({ id: `lrc:${r.id}`, title: r.trackName, artist: r.artistName, lyrics: r.plainLyrics });

/** Any song by title, artist, or both; one entry per song. */
export async function searchOnline(query, signal) {
  const rows = await get('/search?q=' + encodeURIComponent(query), signal);
  const seen = new Set();
  return rows.filter((r) => r.plainLyrics && r.trackName && r.artistName).map(toSong).filter((s) => {
    const key = normal(s.title) + '|' + normal(s.artist);
    return !seen.has(key) && seen.add(key);
  }).slice(0, 25);
}

export async function lyricsFor(song) {
  const rows = await get(`/search?track_name=${encodeURIComponent(song.title)}&artist_name=${encodeURIComponent(song.artist)}`);
  const hits = rows.filter((r) => r.plainLyrics && r.trackName && r.artistName && sameSong({ title: r.trackName, artist: r.artistName }, song));
  // Prefer the version that is split into stanzas, so verse and chorus can be told apart.
  hits.sort((a, b) => stanzas(b) - stanzas(a));
  return hits[0]?.plainLyrics || null;
}
const stanzas = (r) => (/\n\s*\n/.test(r.plainLyrics) ? 1 : 0);

export async function lyricsById(id) {
  const r = await get('/get/' + encodeURIComponent(id.slice(4)));
  return toSong(r);
}

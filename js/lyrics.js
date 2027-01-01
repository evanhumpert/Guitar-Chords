// Lyrics come from LRCLIB (https://lrclib.net), a free community lyrics service with no key needed.
import { normal, sameSong } from './catalog.js';
const API = 'https://lrclib.net/api';

async function get(path, signal, retry = true) {
  const timeout = AbortSignal.timeout(15000);
  const res = await fetch(API + path, { signal: signal ? anySignal(signal, timeout) : timeout });
  if (res.status === 429 && retry) { // asked to slow down: wait as told (within reason), then try once more
    const wait = Math.min(Number(res.headers.get('retry-after')) || 2, 8);
    await new Promise((done) => setTimeout(done, wait * 1000));
    signal?.throwIfAborted();
    return get(path, signal, false);
  }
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
/** Many uploads are titled "Artist - Title" or "Title - Artist"; keep just the title. */
export function cleanTitle(title, artist) {
  const parts = title.split(' - ');
  const kept = parts.filter((p) => normal(p) !== normal(artist));
  return kept.length ? kept.join(' - ').trim() : title;
}
const toSong = (r) => ({ id: `lrc:${r.id}`, title: cleanTitle(r.trackName, r.artistName), artist: cleanTitle(r.artistName, r.trackName), lyrics: r.plainLyrics });

/** One entry per song; songs with the most uploads (usually the well-known version) come first. */
export function mergeResults(rows) {
  const groups = new Map();
  for (const s of rows.filter((r) => r.plainLyrics && r.trackName && r.artistName).map(toSong)) {
    const key = normal(s.title) + '|' + normal(s.artist);
    if (groups.has(key)) groups.get(key).count++;
    else groups.set(key, { song: s, count: 1 });
  }
  return [...groups.values()].sort((a, b) => b.count - a.count).map((g) => g.song);
}

/** Any song by title, artist, or both; one entry per song. */
export async function searchOnline(query, signal) {
  return mergeResults(await get('/search?q=' + encodeURIComponent(query), signal));
}

export async function lyricsFor(song) {
  const rows = await get(`/search?track_name=${encodeURIComponent(song.title)}&artist_name=${encodeURIComponent(song.artist)}`);
  const hits = rows.filter((r) => r.plainLyrics && r.trackName && r.artistName && sameSong(toSong(r), song));
  // Prefer the version that is split into stanzas, so verse and chorus can be told apart.
  hits.sort((a, b) => stanzas(b) - stanzas(a));
  return hits[0]?.plainLyrics || null;
}
const stanzas = (r) => (/\n\s*\n/.test(r.plainLyrics) ? 1 : 0);

export async function lyricsById(id) {
  const r = await get('/get/' + encodeURIComponent(id.slice(4)));
  return toSong(r);
}

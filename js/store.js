// Songs you open are kept on this device so they work offline.
const KEY = 'fretbook';
const LIMIT = 80;
let data = { songs: {}, size: 17, speed: 3 };
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* start fresh */ }

export const store = data;
export const keep = (s) => s.fav || s.edited;
export function persist() {
  const loose = Object.values(data.songs).filter((s) => !keep(s)).sort((a, b) => b.opened - a.opened);
  for (const s of loose.slice(LIMIT)) delete data.songs[s.id];
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}
export const byRecent = (filter = () => true) => Object.values(data.songs).filter(filter).sort((a, b) => b.opened - a.opened);

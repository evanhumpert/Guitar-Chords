// Line-by-line charts, for songs whose chord positions have been worked out rather than estimated.
// No lyrics here: each row is one lyric line, and "Am:4" puts Am over word 4 (counting from 0; "e" = after the line).
// "#Name" starts a section, "=" is an instrumental row, "-" is a line with no change.
// Word positions belong to one version of the lyrics, named by its LRCLIB id.
const rows = (text) => text.trim().split('\n').map((r) => r.trim());

export const CHARTS = {
  // Chords: guitartabsexplorer.com/eagles/new-kid-in-town-chords. The closing vamp repeats its last pattern.
  'cat:eagles-new-kid-in-town': { lyricsId: 8159884, lines: 42, rows: rows(`
#Intro
= E F#m B F#m B A B E
#Verse 1
E:0 F#m:8 B:e
A:0 B:1 E:4
E:0 F#m:6 B:7
A:0 B:2 E:8 G#sus4:e G#7:e
#Chorus
C#m:0 F#:e
C#m:0 F#:4
C#m:0 F#:1
F#m:0 B7:4
#Verse 2
E:0 F#m:7 B:9
A:0 B:1 E:5
E:0 F#m:6 B:7
A:2 B:3 E:6 G#sus4:e G#7:e
#Chorus
C#m:0 F#:e
C#m:0 F#:4
C#m:0 F#:3
F#m7:0 B7:3
#Instrumental
= E B A B E A E F#m E
#Bridge
B7:0 E:7
B7:0 C#m:7
B:1 F#7:2
Am7:0 C:3 D:e
#Verse 3
G:0 Am7:8 D:9
C:0 D:2 G:6
G:0 Am7:6 D7:7
C:2 D:6 G:9 B7:e
#Chorus
Em7:0 A:e
Em7:0 A:5
Em7:0 A:1
Am7:0 B7:3 E:6 G#m7:e A:e
-
B7:0 E:5 G#m7:e A:e
B7:0 E:5 G#m7:e A:e Am7:e
#Outro
E:1 C#m:5 E:e
E:1 C#m:5
E:2
C#m:2
E:2
C#m:2
E:2
C#m:2
E:2
C#m:2
E:2`) },
  // Chords: heartwoodguitar.com/chords/harvest-moon-neil-young
  'cat:neil-young-harvest-moon': { lyricsId: 7119897, lines: 28, rows: rows(`
#Intro
= D D6 Dmaj7 D6
#Verse 1
Em:0
D:5
Em:0
D:5
G:0
D:5
G:0
D:6
#Chorus
A7sus4:0
A7:0
A7sus4:0
A7:0
#Riff
= D D6 Dmaj7 D6
#Verse 2
Em:0
D:4
Em:0
D:6
G:0
D:5
G:0
D:5
#Chorus
A7sus4:0
A7:0
A7sus4:0
A7:0
#Riff
= D D6 Dmaj7 D6
#Solo
= G D G D
#Chorus
A7sus4:0
A7:0
A7sus4:0
A7:0
#Riff
= D D6 Dmaj7 D6 D`) },
  // Chords: guitartabsexplorer.com/eagles/tequila-sunrise-chords
  'cat:eagles-tequila-sunrise': { lyricsId: 7452723, lines: 21, rows: rows(`
#Verse 1
G:0
D:0 Am:4
D7:0 G:1
#Verse 2
G:0
D:0 Am:7
D7:0 G:3
#Bridge
Em:4 C:e
Em:0 C:2 Em:5
Am:1 D7:4
#Verse 3
G:0
D:0 Am:6
D7:0 G:3
#Verse 4
G:0
D:0 Am:6
D7:1 G:2
#Bridge
Am:0 D:2
Bm:0 E:3 Am:6
B7:0 Em7:3 A:e
#Verse 5
G:0
D:0 Am:6
D7:0 G:1`) },
};

/** Combines a chart with its lyrics, or returns null when they are a different version. */
export function buildChart(lyrics, chart) {
  const lines = lyrics.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length !== chart.lines) return null;
  const out = [];
  let n = 0;
  for (const row of chart.rows) {
    if (row[0] === '#') { out.push(...(out.length ? [''] : []), `[${row.slice(1)}]`); continue; }
    if (row[0] === '=') { out.push(row.slice(2).split(' ').map((c) => `[${c}]`).join(' ')); continue; }
    const words = lines[n++].split(/\s+/);
    const count = words.length;
    for (const mark of row === '-' ? [] : row.split(' ')) {
      const [chord, at] = mark.split(':');
      if (at === 'e') words.push(`[${chord}]`);
      else if (Number(at) < count) words[at] = `[${chord}]${words[at]}`;
      else return null;
    }
    out.push(words.join(' '));
  }
  return out.join('\n');
}

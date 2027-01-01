# Fretbook

A guitar chords app for your phone's browser. Search for a song and play along with chords over the lyrics.

- Chord patterns for well-known popular songs, plus complete sheets for traditional songs
- Online search for other songs' lyrics, with tools to add chords
- Transpose, capo, text size, auto-scroll, tappable chord diagrams with sound
- Tap any word to move or change a chord, or paste in a chord sheet
- Songs you have opened work offline; edits and saved songs stay on your device

## Where the music comes from

Lyrics for popular songs are not stored in this repository. They are requested from
[LRCLIB](https://lrclib.net) by your phone when you open a song. `js/catalog.js` holds simplified chord
patterns, which the app spreads across the lyrics, so **chord positions are estimates**.
`js/charts.js` holds line-by-line charts for songs whose positions have been worked out properly.
`js/traditional.js` holds public-domain songs in full.

## Run it

There is no build step: it is a static site, served over HTTPS for offline use.

    npm start      # http://localhost:8080
    npm test

To add a song with chords, add a line to `js/catalog.js`, and optionally a chart to `js/charts.js`.

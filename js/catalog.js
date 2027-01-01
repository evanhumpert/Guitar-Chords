// Chord patterns for popular songs. No lyrics here: those are looked up when a song is opened.
// title | artist | capo | style | verse | chorus | bridge     ("/" = next lyric line)
// Patterns are simplified for playing along, with shapes written relative to the capo.
const RAW = `
Wonderwall|Oasis|2|Rock|Em7 G / Dsus4 A7sus4|Cadd9 Em7 / G Em7|Cadd9 Dsus4 / Em7
Don't Look Back in Anger|Oasis|0|Rock|C G / Am E7 / F G / C G|C G / Am E7 / F G / C G|F Fm / C
Knockin' on Heaven's Door|Bob Dylan|0|Folk|G D Am / G D C|G D Am / G D C|
Blowin' in the Wind|Bob Dylan|7|Folk|G C / G / G C / D|C D / G Em / C D / G|
Like a Rolling Stone|Bob Dylan|0|Folk|C Dm / Em F / G|C F G|
Don't Think Twice, It's All Right|Bob Dylan|4|Folk|C G Am / F C G|C G Am / F C G|
Let It Be|The Beatles|0|Rock|C G / Am F / C G / F C|Am G / F C / C G / F C|
Hey Jude|The Beatles|0|Rock|F C / C7 F / Bb F / C7 F|F C / C7 F / Bb F / C7 F|F7 Bb / Gm C7 / F
Yesterday|The Beatles|0|Rock|F / Em7 A7 Dm / Bb C F / Dm G Bb F|A7 Dm / Gm C F|A7 Dm / Gm C F
Here Comes the Sun|The Beatles|7|Rock|D / G A7|D / D / G A7|F C / G D
Twist and Shout|The Beatles|0|Rock|D G A|D G A|
Love Me Do|The Beatles|0|Rock|G C|G C|D C G
Imagine|John Lennon|0|Rock|C Cmaj7 F|F G / C E7|F Am / Dm G
Hallelujah|Leonard Cohen|0|Folk|C Am / C Am / F G / C G / C F G / Am F / G E7 / Am|F / Am / F / C G C|
Stand by Me|Ben E. King|2|Soul|G / Em / C D / G|G / Em / C D / G|
Lean on Me|Bill Withers|0|Soul|C F C / C G / C F C / C G C|C F C / C G / C F C / C G C|
Ain't No Sunshine|Bill Withers|0|Soul|Am Em G Am|Am Em G Am|
(Sittin' On) The Dock of the Bay|Otis Redding|0|Soul|G B7 / C A|G E / G E / G A / G E|G D C
My Girl|The Temptations|0|Soul|C F|C Dm / F G / C|
Hotel California|Eagles|0|Rock|Bm F# / A E / G D / Em F#|G D / F# Bm / G D / Em F#|
Creep|Radiohead|0|Rock|G B / C Cm|G B / C Cm|G B / C Cm
High and Dry|Radiohead|0|Rock|F#m A E|F#m A E|
Zombie|The Cranberries|0|Rock|Em C / G D|Em C / G D|
Riptide|Vance Joy|1|Pop|Am G C|Am G C|Am G / C F
Perfect|Ed Sheeran|1|Pop|G Em / C D|Em C / G D|
Thinking Out Loud|Ed Sheeran|0|Pop|D D/F# / G A|D D/F# / G A|
Shape of You|Ed Sheeran|2|Pop|Bm Em / G A|Bm Em / G A|
Photograph|Ed Sheeran|4|Pop|C / Am / G / F|C G / Am F|
Castle on the Hill|Ed Sheeran|0|Pop|D G / Bm A|D G / Bm A|
Someone Like You|Adele|2|Pop|G Bm/F# / Em C|G D / Em C|D Em C
Rolling in the Deep|Adele|3|Pop|Am Em / G Em G|Am G / F G|
Take Me Home, Country Roads|John Denver|2|Country|G Em / D C G|G D / Em C / G D / C G|Em D G / C G D
Leaving on a Jet Plane|John Denver|0|Folk|G C / G C / G C / D|G C / G C / G C / D|
Wish You Were Here|Pink Floyd|0|Rock|C D / Am G / D C / Am G|C D / Am G / D C / Am G|
Comfortably Numb|Pink Floyd|0|Rock|Bm A / G Em Bm|D A / D A / C G|
A Horse with No Name|America|0|Folk|Em D|Em D|
Sweet Home Alabama|Lynyrd Skynyrd|0|Rock|D C G|D C G|
Simple Man|Lynyrd Skynyrd|0|Rock|C G Am|C G Am|
Free Bird|Lynyrd Skynyrd|0|Rock|G D / Em F / C D|G D / Em F / C D|
Free Fallin'|Tom Petty|3|Rock|D G / G D A|D G / G D A|
Learning to Fly|Tom Petty and the Heartbreakers|0|Rock|F C / Am G|F C / Am G|
Mary Jane's Last Dance|Tom Petty and the Heartbreakers|0|Rock|Am G / D Am|Em A / Em A G|
I Won't Back Down|Tom Petty|0|Rock|Em D G / Em D G / Em D C / Em D G|C G D|
Ring of Fire|Johnny Cash|0|Country|G C G / G D G|D C G / D C G / G C G / D C G|
Folsom Prison Blues|Johnny Cash|0|Country|E / E E7 / A E / B7 E|E / E E7 / A E / B7 E|
Hurt|Johnny Cash|0|Country|Am C D|G Am / F C / G Am / F G|
Jolene|Dolly Parton|4|Country|Am C / G Am / G Em / Am|Am C / G Am / G Em / Am|
The Gambler|Kenny Rogers|0|Country|G C G / C G D / G C G / C G D G|G C G / C G D / G C G / C G D G|
Wagon Wheel|Old Crow Medicine Show|2|Country|G D / Em C / G D / C|G D / Em C / G D / C|
Tennessee Whiskey|Chris Stapleton|0|Country|A Bm / Bm A|A Bm / Bm A|
I'm Yours|Jason Mraz|4|Pop|G D / Em C|G D / Em C|
Hey There Delilah|Plain White T's|0|Pop|D F#m / D F#m / Bm G / A Bm|D Bm|G A / D Bm
Boulevard of Broken Dreams|Green Day|1|Rock|Em G / D A|C G / D Em|
Good Riddance (Time of Your Life)|Green Day|0|Rock|G Cadd9 D / Em D Cadd9 G|Em G / Em D G|
Wake Me Up When September Ends|Green Day|0|Rock|G / Em / C Cm / G|Em Bm / C G / Em Bm / C D|
Basket Case|Green Day|0|Rock|D A / Bm F#m / G D / A|G A / D / G A / D|
Chasing Cars|Snow Patrol|0|Rock|A E / D A|A E / D A|
The Scientist|Coldplay|0|Rock|Dm Bb / F|Bb F / C|
Yellow|Coldplay|4|Rock|G / D / C|Em D / C|
Fix You|Coldplay|3|Rock|C Em / Am G|F C / G|C F / C G
Viva la Vida|Coldplay|1|Rock|C D / G Em|C D / G Em|
Fast Car|Tracy Chapman|2|Folk|Cadd9 G / Em D|C G / Em D|
Tears in Heaven|Eric Clapton|0|Rock|A E F#m / D A E|F#m C#7 / A7 F#7 / Bm E / A|
Wonderful Tonight|Eric Clapton|0|Rock|G D / C D|C D / G Em|
Brown Eyed Girl|Van Morrison|0|Rock|G C / G D|C D / G Em / C D / G|
Have You Ever Seen the Rain|Creedence Clearwater Revival|0|Rock|C / C / C G / C|F G / C Am / F G / C|
Bad Moon Rising|Creedence Clearwater Revival|0|Rock|D A G / D|G / D / A G / D|
Proud Mary|Creedence Clearwater Revival|0|Rock|D / D / D / D|A / Bm / D / D|
Nothing Else Matters|Metallica|0|Rock|Em D C / G B7 Em|Em D C / G B7 Em|
Mad World|Gary Jules|1|Pop|Em G / D A|Em A|
Love Story|Taylor Swift|2|Pop|C / F / Am / F|C G / Am F|
Blank Space|Taylor Swift|5|Pop|C / Am / F / G|C / Am / F / G|
Shake It Off|Taylor Swift|0|Pop|Am / C / G|Am / C / G|
All Too Well|Taylor Swift|0|Pop|C G / Am F|C G / Am F|
You Belong with Me|Taylor Swift|0|Pop|G D / Am C|G D / Am C|
Stay with Me|Sam Smith|0|Pop|Am F C|Am F C|
Let Her Go|Passenger|7|Folk|Am F / G Em|F C / G Am / F C / G|
All of Me|John Legend|1|Pop|Em C / G D|G Em / C D|Am G D
Counting Stars|OneRepublic|4|Pop|Am C / G F|Am C / G F|
Apologize|OneRepublic|3|Pop|Am F / C G|Am F / C G|
Radioactive|Imagine Dragons|2|Rock|Am C / G D|Am C / G D|
Demons|Imagine Dragons|3|Rock|C G / Am F|C G / Am F|
Ho Hey|The Lumineers|0|Folk|C F C|Am G C / Am G F C|
Little Talks|Of Monsters and Men|1|Folk|Am F C|C G F|
Hey, Soul Sister|Train|4|Pop|C G / Am F|F G / C G|
Royals|Lorde|0|Pop|D / D / C / G|D / D / C / G|
Say Something|A Great Big World|0|Pop|Bm G / D A|Bm G / D A|
Someone You Loved|Lewis Capaldi|1|Pop|C G / Am F|C G / Am F|
Say You Won't Let Go|James Arthur|3|Pop|G D / Em C|G D / Em C|
Budapest|George Ezra|5|Pop|C / C / F / C|G F / C|
Don't Stop Believin'|Journey|0|Rock|E B / C#m A / E B / G#m A|E B / C#m A / E B / G#m A|
With or Without You|U2|0|Rock|D A / Bm G|D A / Bm G|
I Still Haven't Found What I'm Looking For|U2|1|Rock|C / C / F / C|G F / C|
Every Breath You Take|The Police|1|Rock|G Em / C D / Em|C G / A D|
No Woman, No Cry|Bob Marley & The Wailers|0|Reggae|C G / Am F|C G / Am F|
Three Little Birds|Bob Marley & The Wailers|0|Reggae|A E / A D / A E / D A|A / D A|
Redemption Song|Bob Marley & The Wailers|0|Reggae|G Em / C G Am|G C D / G C D / Em C D G|
Dreams|Fleetwood Mac|0|Rock|F G|F G|
Landslide|Fleetwood Mac|3|Rock|C G/B / Am7 D7/F#|G D7/F# / Em C / G/B Am7 D7/F#|
American Pie|Don McLean|0|Folk|G D Em / Am C / Em D|G C / G D|
Hound Dog|Elvis Presley|0|Rock|C / C / F C / G F C|C / C / F C / G F C|
Can't Help Falling in Love|Elvis Presley|0|Pop|C Em Am / F C G / F G Am F / C G C|C Em Am / F C G / F G Am F / C G C|Em B7
The Sound of Silence|Simon & Garfunkel|6|Folk|Am G / Am / F C / F C / F C / G Am|Am G / Am / F C / F C / F C / G Am|
Heart of Gold|Neil Young|0|Folk|Em C / D G|Em G / C G|
Piano Man|Billy Joel|0|Pop|C G F C / F C D G|C G F C / F C D G|
Closing Time|Semisonic|0|Rock|G D / Am C|G D / Am C|
Iris|Goo Goo Dolls|0|Rock|D Em G / Bm A G|Bm A G|
Sex on Fire|Kings of Leon|0|Rock|E / C#m A|E C#m A|
Mr. Brightside|The Killers|0|Rock|D D/F# G|D G / Bm A|
Californication|Red Hot Chili Peppers|0|Rock|Am F|C G / F Dm|
Under the Bridge|Red Hot Chili Peppers|0|Rock|E B / C#m A|F#m E / B F#m|
Otherside|Red Hot Chili Peppers|0|Rock|Am F / C G|Am F / C G|
Come as You Are|Nirvana|0|Rock|Em D|Em G|
Smells Like Teen Spirit|Nirvana|0|Rock|F5 Bb5 / Ab5 Db5|F5 Bb5 / Ab5 Db5|
All the Small Things|blink-182|0|Rock|C G / F G|C G / F|
Flowers|Miley Cyrus|0|Pop|Am Dm / G C|Am Dm / G C|
Stay|Rihanna|0|Pop|C Dm / Am F|C Dm / Am F|
Diamonds|Rihanna|0|Pop|G Bm / A F#m|G Bm / A F#m|
Halo|Beyoncé|0|Pop|A / Bm / F#m / D|A / Bm / F#m / D|
Just the Way You Are|Bruno Mars|0|Pop|F / Dm / Bb F|F / Dm / Bb F|
The Lazy Song|Bruno Mars|4|Pop|G D C|G D C|
Count on Me|Bruno Mars|0|Pop|C Em / Am G F|F G / Am G F|
Somebody That I Used to Know|Gotye|0|Pop|Dm C|Dm C / Bb C|
Pumped Up Kicks|Foster the People|1|Pop|Em G / D A|Em G / D A|
Last Kiss|Pearl Jam|0|Rock|G Em / C D|G Em / C D|
You Can't Always Get What You Want|The Rolling Stones|0|Rock|C F|C F / C F / C F / D F C|
All Along the Watchtower|Jimi Hendrix|4|Rock|Am G / F G|Am G / F G|
Hey Ya!|Outkast|0|Pop|G C / D E|G C / D E|
Valerie|Amy Winehouse|1|Soul|D / Em|G F#m / G F#m / G F#m / Em A|
Back to Black|Amy Winehouse|0|Soul|Dm Gm / Bb A7|Dm Gm / Bb A7|
Dust in the Wind|Kansas|0|Folk|C G/B Am / G Dm Am|D G Am|
Behind Blue Eyes|The Who|0|Rock|Em G D / Cadd9 A|C D G / C D E|
Torn|Natalie Imbruglia|0|Pop|F / Am / Bb|F C / Dm Bb|
What's Up?|4 Non Blondes|2|Rock|G Am / C G|G Am / C G|
Save Tonight|Eagle-Eye Cherry|0|Pop|Am F C G|Am F C G|
Bitter Sweet Symphony|The Verve|0|Rock|E Bm / D A|E Bm / D A|
Despacito|Luis Fonsi|0|Pop|Bm G / D A|Bm G / D A|
Summer of '69|Bryan Adams|0|Rock|D / A|Bm A / D G|F Bb / C
Livin' on a Prayer|Bon Jovi|0|Rock|Em / Em / C D / Em|Em C D / G C D|
Wanted Dead or Alive|Bon Jovi|0|Rock|D / C G / C G / F D|C G / F D|
Every Rose Has Its Thorn|Poison|0|Rock|G Cadd9|G Cadd9 / D Cadd9|
Patience|Guns N' Roses|0|Rock|C G / A D|C G / C Em / C G / D|
Sweet Child O' Mine|Guns N' Roses|0|Rock|D / C / G / D|A C D|
Watermelon Sugar|Harry Styles|0|Pop|Dm Am / C G|Dm Am / C G|
Dance Monkey|Tones and I|2|Pop|Em C / D Bm|Em C / D Bm|
Blinding Lights|The Weeknd|1|Pop|Em Bm / D A|Em Bm / D A|
Shallow|Lady Gaga|0|Pop|Em D G / C G D|Am D / G D Em / Am D / G D Em|
New Kid in Town|Eagles|0|Rock|E / F#m B / A B / E|C#m F# / C#m F# / C#m F# / F#m B7|B7 E / B7 C#m / B F#7 / Am7 C D
Harvest Moon|Neil Young|0|Folk|Em / D / Em / D / G / D / G / D|A7sus4 / A7|
Tequila Sunrise|Eagles|0|Rock|G / D Am / D7 G|G / D Am / D7 G|Em C / Em C / Am D7
`;
export const normal = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\s-\s.*$/, '').replace(/['’.]/g, '').replace(/&/g, 'and')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const slug = (s) => normal(s).replace(/ /g, '-');

export const CATALOG = RAW.trim().split('\n').map((row) => {
  const [title, artist, capo, style, verse, chorus, bridge] = row.split('|');
  return { id: `cat:${slug(artist)}-${slug(title)}`, title, artist, capo: Number(capo), style, prog: { verse, chorus, bridge } };
});

const words = (s) => normal(s).replace(/^the /, '').split(' feat')[0];
export const sameSong = (a, b) => {
  if (normal(a.title) !== normal(b.title)) return false;
  const [x, y] = [words(a.artist), words(b.artist)];
  return !!x && !!y && (x.includes(y) || y.includes(x));
};

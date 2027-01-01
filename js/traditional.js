// Complete sheets for public-domain songs, available offline.
const song = (title, artist, text) => ({ id: 'pd:' + title.toLowerCase().replace(/[^a-z]+/g, '-'), title, artist, capo: 0, style: 'Traditional', text: text.trim() });
export const TRADITIONAL = [
song('Amazing Grace', 'John Newton', `
[Verse 1]
A[G]mazing grace, how [C]sweet the [G]sound
That saved a wretch like [D]me
I [G]once was lost, but [C]now am [G]found
Was [Em]blind, but [D]now I [G]see

[Verse 2]
'Twas [G]grace that taught my [C]heart to [G]fear
And grace my fears re[D]lieved
How [G]precious did that [C]grace ap[G]pear
The [Em]hour I [D]first be[G]lieved

[Verse 3]
Through [G]many dangers, [C]toils and [G]snares
I have already [D]come
'Tis [G]grace hath brought me [C]safe thus [G]far
And [Em]grace will [D]lead me [G]home`),
song('House of the Rising Sun', 'Traditional', `
[Verse 1]
There [Am]is a [C]house in [D]New Or[F]leans
They [Am]call the [C]Rising [E]Sun
And it's [Am]been the [C]ruin of [D]many a poor [F]boy
And [Am]God, I [E]know I'm [Am]one

[Verse 2]
My [Am]mother [C]was a [D]tailor[F]
She [Am]sewed my [C]new blue [E]jeans
My [Am]father [C]was a [D]gamblin' [F]man
[Am]Down in [E]New Or[Am]leans

[Verse 3]
Oh [Am]mother, [C]tell your [D]child[F]ren
Not to [Am]do what [C]I have [E]done
[Am]Spend your [C]lives in [D]sin and mise[F]ry
In the [Am]House of the [E]Rising [Am]Sun`),
song('Auld Lang Syne', 'Robert Burns', `
[Verse]
Should [G]auld acquaintance [D]be forgot
And [G]never brought to [C]mind
Should [G]auld acquaintance [D]be forgot
And [C]days of [D]auld lang [G]syne

[Chorus]
For [G]auld lang [D]syne, my dear
For [G]auld lang [C]syne
We'll [G]take a cup of [D]kindness yet
For [C]days of [D]auld lang [G]syne`),
song('Oh! Susanna', 'Stephen Foster', `
[Verse]
I [G]come from Alabama with my banjo on my [D]knee
I'm [G]going to Louisiana, my true love [D]for to [G]see
It [G]rained all night the day I left, the weather it was [D]dry
The [G]sun so hot I froze to death, Susanna [D]don't you [G]cry

[Chorus]
[C]Oh! Susanna, oh [G]don't you cry for [D]me
I [G]come from Alabama with my banjo [D]on my [G]knee`),
song('Home on the Range', 'Traditional', `
[Verse]
Oh [G]give me a home where the [C]buffalo roam
Where the [G]deer and the antelope [D]play
Where [G]seldom is heard a dis[C]couraging word
And the [G]skies are not [D]cloudy all [G]day

[Chorus]
[G]Home, [D]home on the [G]range
Where the [Em]deer and the [A]antelope [D]play
Where [G]seldom is heard a dis[C]couraging word
And the [G]skies are not [D]cloudy all [G]day`),
song('When the Saints Go Marching In', 'Traditional', `
[Verse 1]
Oh when the [C]saints go marching in
Oh when the saints go marching [G]in
Oh Lord I [C]want to [C7]be in that [F]number
When the [C]saints go [G]marching [C]in

[Verse 2]
Oh when the [C]sun refuse to shine
Oh when the sun refuse to [G]shine
Oh Lord I [C]want to [C7]be in that [F]number
When the [C]sun re[G]fuse to [C]shine`),
song('Swing Low, Sweet Chariot', 'Traditional', `
[Chorus]
Swing [D]low, sweet [G]chari[D]ot
Coming for to carry me [A]home
Swing [D]low, sweet [G]chari[D]ot
Coming for to [A]carry me [D]home

[Verse]
I [D]looked over Jordan and [G]what did I [D]see
Coming for to carry me [A]home
A [D]band of angels [G]coming after [D]me
Coming for to [A]carry me [D]home`),
song('Red River Valley', 'Traditional', `
[Verse]
From this [G]valley they [D]say you are [G]going
We will miss your bright eyes and sweet [D]smile
For they [G]say you are [G7]taking the [C]sunshine
That has [D]brightened our pathway a [G]while

[Chorus]
Come and [G]sit by my [D]side if you [G]love me
Do not hasten to bid me a[D]dieu
But re[G]member the [G7]Red River [C]Valley
And the [D]cowboy who loved you so [G]true`),
song('Scarborough Fair', 'Traditional', `
[Verse 1]
[Am]Are you going to [G]Scarborough [Am]Fair
[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme
Re[Am]member me to [C]one who lives [G]there
[Am]She once [G]was a true love of [Am]mine

[Verse 2]
[Am]Tell her to make me a [G]cambric [Am]shirt
[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme
With[Am]out no seams nor [C]needle[G]work
[Am]Then she'll [G]be a true love of [Am]mine`),
song('Oh My Darling, Clementine', 'Traditional', `
[Verse]
In a [G]cavern, in a canyon, excavating for a [D]mine
Dwelt a miner, forty-[G]niner, and his [D]daughter Clemen[G]tine

[Chorus]
Oh my [G]darling, oh my darling, oh my darling Clemen[D]tine
You are lost and gone for[G]ever, dreadful [D]sorry, Clemen[G]tine`),
song('Danny Boy', 'Frederic Weatherly', `
[Verse]
Oh Danny [C]boy, the [C7]pipes, the pipes are [F]calling
From glen to [C]glen, and [Am]down the mountain[G]side
The summer's [C]gone, and [C7]all the roses [F]falling
It's you, it's [C]you must [G]go and I must [C]bide

[Chorus]
But come ye [C]back when [F]summer's in the [C]meadow
Or when the [Am]valley's [F]hushed and white with [G]snow
It's I'll be [C]here in [F]sunshine or in [C]shadow
Oh Danny [Am]boy, oh Danny [C]boy, I [G]love you [C]so`),
song('Silent Night', 'Joseph Mohr', `
[Verse]
[G]Silent night, holy night
[D]All is calm, [G]all is bright
[C]Round yon Virgin [G]Mother and Child
[C]Holy Infant so [G]tender and mild
[D]Sleep in heavenly [G]peace
[G]Sleep in [D]heavenly [G]peace`),
song('Jingle Bells', 'James Lord Pierpont', `
[Verse]
[G]Dashing through the snow in a one-horse open [C]sleigh
[Am]O'er the fields we [D]go, laughing all the [G]way
[G]Bells on bobtail ring, making spirits [C]bright
What [Am]fun it is to [D]ride and sing a sleighing song to[G]night

[Chorus]
[G]Jingle bells, jingle bells, jingle all the way
[C]Oh what fun it [G]is to ride in a [A]one-horse open [D]sleigh
[G]Jingle bells, jingle bells, jingle all the way
[C]Oh what fun it [G]is to ride in a [D]one-horse open [G]sleigh`),
song('Down in the Valley', 'Traditional', `
[Verse 1]
[G]Down in the valley, the valley so [D]low
Hang your head over, hear the wind [G]blow

[Verse 2]
[G]Roses love sunshine, violets love [D]dew
Angels in heaven know I love [G]you`),
];

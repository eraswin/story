# Story Library

Short, illustrated, interactive history lessons, kept in the order the events happened. Each story is a deck of a few slides: a picture to explore on every slide (a map that changes by year, a plan with points to tap, a voyage to play), notes beside it that can be read aloud, and recall cards at the end. Pages work on phones and laptops, in light and dark mode.

Open `index.html` in a browser to see the library, or turn on GitHub Pages for this repository (Settings → Pages → deploy from the `main` branch) to get a public link.

## Stories

| # | Story | Period | Slides |
|---|-------|--------|--------|
| 1 | [Rise and Fall of Rome](stories/rise-and-fall-of-rome/index.html) | 753 BC to AD 476 | 7 |
| 2 | [The Middle Ages](stories/the-middle-ages/index.html) | AD 476 to 1353 | 9 |
| 3 | [Birth of the Renaissance](stories/birth-of-the-renaissance/index.html) | 1095 to the 1400s | 12 |
| 4 | [Fall of Constantinople](stories/fall-of-constantinople/index.html) | 1300 to 1453 | 5 |
| 5 | [Three Pillars of the Renaissance](stories/three-pillars-of-the-renaissance/index.html) | 1270 to the 1600s | 19 |
| 6 | [The Reformation](stories/the-reformation/index.html) | 1517 to 1648 | 19 |
| 7 | [The Age of Discovery](stories/the-age-of-discovery/index.html) | 1415 to 1750 | 20 |
| 8 | [The Industrial Revolution](stories/the-industrial-revolution/index.html) | 1700 to 1914 | 26 |
| 9 | [The American Revolution](stories/the-american-revolution/index.html) | 1651 to 1791 | 23 |
| 10 | [The French Revolution](stories/the-french-revolution/index.html) | 1643 to 1815 | 37 |

## How it is built

Plain HTML, CSS and JavaScript, with no build step.

```
index.html                     the library home page: a timeline drawn to scale, then the covers in date order
assets/stories.js              the list of stories, sorted by date; the home page and the "Before this / Next story" links read it
assets/portrait.css            shared look of the portrait stories 1 to 5: heading block, the text, theme tags, chains of events, the folded "More to know" box
assets/deck.css                shared look of every deck: header, progress steps, slides, notes, maps and markers, tap points, recall cards, Back/Next bar
assets/deck.js                 shared deck engine: slide navigation, keyboard arrows, read aloud, recall cards, links to the stories before and after, plus drawing helpers
stories/<name>/index.html      the story's slides
stories/<name>/style.css       the story's colours, typefaces and the styles of its pictures
stories/<name>/script.js       draws the story's pictures and what tapping them does, then calls Story.start(...)
stories/<name>/cover.svg       the cover shown in the library
```

A story may add its own data files: each story keeps its map geometry in `map-data.js`. The Rome, Middle Ages and Renaissance maps, and the Atlantic map in Three Pillars of the Renaissance, are drawn from Natural Earth coastlines, which are public domain. The spread of the Black Death in the Middle Ages story is shaded out from the towns whose arrival dates are recorded, so it is approximate. The borders of the Italian states in the Renaissance story are approximate too: they moved often, and many small states are left out. On the Atlantic map, the Cathay and Cipangu that Columbus expected are rough shapes after Martin Behaim's globe of 1492, not traced from it. In The Reformation, the coasts, lakes and rivers come from Natural Earth too, but the shaded areas are drawn by hand and approximate: the faiths of Europe about 1600, the outline of the Holy Roman Empire, the Huguenot areas of France, the areas of the Peasants' War, and the Dutch and Swiss borders of 1648. The states on its Princes slide are made up, to show how the Empire worked. The Age of Discovery uses a world map drawn from Natural Earth in the same way; its shaded areas are approximate too: the Ottoman lands in 1451 and 1520, the Aztec and Inca empires, and the Old and New Worlds. Its voyage routes are simplified, the lines of 1493 and 1494 are drawn where they are usually placed, and the slave-trade numbers by century are estimates from the records of slave voyages. The Industrial Revolution draws Britain and Europe from Natural Earth's finer 1:10m coastlines and the world from the 1:50m ones; a few small rivers (the Mersey, Irwell, Tyne, Tees and Clyde) are drawn by hand. Its shaded areas are approximate: Britain's coalfields, the damp cotton district of Lancashire, Wallonia's coal and iron belt, the Ruhr, Bergslagen, Norrland and the cotton South of the United States. Its canal, railway and voyage routes are simplified, and only a few early railway lines are drawn. The shares of world manufacturing on its last slide are Paul Bairoch's estimates, as given by Paul Kennedy. The American Revolution draws eastern North America from Natural Earth's 1:10m coastlines and reuses the world map of The Industrial Revolution. Its colonies are drawn as the modern states that grew from them (outlines from the US Census Bureau, by way of the us-atlas package), cut off at the Proclamation line of 1763: Massachusetts includes Maine, Virginia includes West Virginia, and Vermont, which New York and New Hampshire both claimed, is left pale. All of this is approximate, as are the Proclamation line itself, the French, British and Spanish claims of 1754 and 1763, and the borders of 1783. Routes of marches and voyages are simplified, and the coast round Boston is the modern one. The French Revolution draws Europe from Natural Earth's 1:10m coastlines and the world from the 1:50m ones. Its 83 departments of 1790 are Natural Earth's modern departments merged back where they were later split (Paris and its ring, Seine-et-Oise, Rhône-et-Loire, Corsica, Tarn-et-Garonne, Belfort), so their borders are approximate, and Savoy, Nice and Avignon, not yet French in 1790, are left pale. The old provinces are approximate too: groups of those departments. Napoleon's Europe about 1811, New France in 1754, the Louisiana Purchase and Saint-Domingue are rough hand-drawn shapes. The size of Napoleon's army in Russia follows Charles Minard's chart of 1869 (about 422,000 men at the Niemen, 100,000 at Moscow and 10,000 back at the Niemen), with the band narrowing evenly in between. The plans of Versailles and of Paris in 1789, and the road to Versailles, are drawn by hand and not to scale.

### Adding a story

1. Make a folder `stories/<name>/` with the files above. The slide markup follows the existing stories: each slide is a `<section class="slide">` holding `.in` with an `h2`, a `.pic`, a `.cap` note and a `.txt` block; text with class `say` is what the Listen button reads. Stories 1 and 2 are background and carry their own storyline, stories 3, 4 and 5 carry the Renaissance chapter between them, and from The Reformation on each story carries the full text of its own chapter. Every story uses the portrait layout: put `class="portrait"` on `<body>`, and each slide becomes one column of heading, text, picture and note, at every width.
2. Load `../../assets/stories.js` and `../../assets/deck.js` before the story's own scripts. In `script.js`, draw the pictures, then call `Story.start({slug: '<name>', names: [...], recall: [[question, answer], ...]})`. Use `Story.onLeave(fn)` to stop animations when the reader changes slide.
3. Set the story's colours in `style.css` on `:root`: `--pri` (buttons and progress), `--acc` (anything to tap), `--onAcc`, `--hot` (years and highlights), `--display` and `--text` (typefaces).
4. Add an entry to `assets/stories.js` (with `from` and `to` years, negative for BC) and a row to the table above, in date order. The home page timeline and the links between stories update themselves. A story that starts early but mostly follows on from another can set `fileAt`, the year to file it under: Three Pillars of the Renaissance starts in 1270 but is filed at 1453, after Fall of Constantinople. The American Revolution starts with the Navigation Act of 1651 but is filed at 1763, after The Industrial Revolution, as in the source chapters. The French Revolution starts with Louis XIV in 1643 but is filed at 1789, after The American Revolution.

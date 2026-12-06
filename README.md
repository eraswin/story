# Story Library

Short, illustrated, interactive history lessons. Each story is a deck of a few slides: a picture to explore on every slide (a map that changes by year, a plan with points to tap, a voyage to play), notes beside it that can be read aloud, and recall cards at the end. Pages work on phones and laptops, in light and dark mode.

Open `index.html` in a browser to see the library, or turn on GitHub Pages for this repository (Settings → Pages → deploy from the `main` branch) to get a public link.

## Stories

| # | Story | Period | Slides |
|---|-------|--------|--------|
| 1 | [Fall of Constantinople](stories/fall-of-constantinople/index.html) | 1300–1453 | 5 |

## How it is built

Plain HTML, CSS and JavaScript, with no build step.

```
index.html                     the library home page (its STORIES list names every story)
assets/deck.css                shared look of every deck: header, progress steps, slides, notes, tap points, recall cards, Back/Next bar
assets/deck.js                 shared deck engine: slide navigation, keyboard arrows, read aloud, recall cards, plus drawing helpers
stories/<name>/index.html      the story's slides
stories/<name>/style.css       the story's colours, typefaces and the styles of its pictures
stories/<name>/script.js       draws the story's pictures and what tapping them does, then calls Story.start(...)
stories/<name>/cover.svg       the cover shown in the library
```

A story may add its own data files (the Constantinople story keeps its map geometry in `map-data.js`).

### Adding a story

1. Make a folder `stories/<name>/` with the files above. The slide markup follows the existing story: each slide is a `<section class="slide">` holding `.in` with an `h2`, a `.pic`, a `.cap` note and a `.txt` block; text with class `say` is what the Listen button reads.
2. In `script.js`, draw the pictures, then call `Story.start({names: [...], recall: [[question, answer], ...]})`. Use `Story.onLeave(fn)` to stop animations when the reader changes slide.
3. Set the story's colours in `style.css` on `:root`: `--pri` (buttons and progress), `--acc` (anything to tap), `--onAcc`, `--hot` (years and highlights), `--display` and `--text` (typefaces).
4. Add an entry to `STORIES` in `index.html` and a row to the table above.

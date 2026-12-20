# CLAUDE.md

Context for working on this repository. Read README.md too: it has the story table and the file layout.

## What this is

A library of short, illustrated, interactive history lessons ("stories"), kept in the order the events happened. Plain HTML, CSS and JavaScript with no build step and no dependencies. The home page `index.html` shows a timeline drawn to scale and the story covers; each story is a deck of slides in `stories/<slug>/`.

Stories so far, in library order:

| # | Slug | Period | Slides | Colour | Typefaces |
|---|------|--------|--------|--------|-----------|
| 1 | `rise-and-fall-of-rome` | 753 BC to AD 476 | 7 | `#b3261e` | Cinzel, Alegreya Sans |
| 2 | `the-middle-ages` | AD 476 to 1353 | 9 | `#2b4c9b` | Alegreya, Alegreya Sans |
| 3 | `birth-of-the-renaissance` | 1095 to the 1400s | 12 | `#1d6b5a` | EB Garamond, Alegreya Sans |
| 4 | `fall-of-constantinople` | 1300 to 1453 | 5 | `#6b2d8e` | Cinzel, Alegreya Sans |
| 5 | `three-pillars-of-the-renaissance` | 1270 to the 1600s | 19 | `#a8641a` | Crimson Pro, Source Sans 3 |
| 6 | `the-reformation` | 1517 to 1648 | 19 | `#8a2453` | Spectral, Literata (UnifrakturMaguntia for the theses sheet) |
| 7 | `the-age-of-discovery` | 1415 to 1750 | 20 | `#0b6a83` | IM Fell English, Source Serif 4 |
| 8 | `the-industrial-revolution` | 1700 to 1914 | 26 | `#46566a` | Zilla Slab, Libre Franklin |
| 9 | `the-american-revolution` | 1651 to 1791 | 23 | `#22386b` | Libre Caslon Text, Public Sans |
| 10 | `the-french-revolution` | 1643 to 1825 | 46 | `#a3243b` | Bodoni Moda, Mulish |
| 11 | `expansion-and-civil-war` | 1776 to 1877 | 25 | `#4f3f86` | Old Standard TT, Work Sans |
| 12 | `the-unification-of-italy` | 1796 to 1871 | 17 | `#2f7a45` | Playfair Display, Nunito Sans |
| 13 | `the-unification-of-germany` | 1806 to 1871 | 22 | `#36363c` | Merriweather, Fira Sans |
| 14 | `imperialism` | 1482 to 1999 | 35 | `#866412` | Fraunces, Hanken Grotesk |
| 15 | `the-first-world-war` | 1871 to 1923 | 42 | `#56652f` | Oswald, Barlow |
| 16 | `the-russian-revolution` | The 800s to 1991 | 59 | `#c4451c` | Rubik, PT Serif |
| 17 | `the-league-of-nations` | 1795 to 1946 | 38 | `#2e6da4` | Jost, Lora |
| 18 | `fascism-in-italy` | 1883 to 1945 | 24 | `#7a5230` | Raleway, Libre Baskerville |
| 19 | `nazism-in-germany` | 1871 to 1945 | 38 | `#584a5e` | IBM Plex Sans, IBM Plex Serif |
| 20 | `the-second-world-war` | 1919 to 1945 | 42 | `#3f5e5a` | Archivo, Noto Serif |

## How the owner works with you

1. They paste a **storyline**, or point you to a chapter file in `chapters/` (gitignored: the source texts stay out of the repo). It is headed sections of prose, sometimes a table. You turn it into a new story. The book lays its chapters out as long question-and-answer notes (definitions, stages, causes, consequences, each going over the same years again); the story must instead be told in date order, as one chain of cause and effect, with those causes told where they act: see "A story, not a question bank" below. A chapter file can hold more than one part: build only the part asked for, and each other part becomes its own story later.
2. Keep the library **chronological**, sorted by the `from` year in `assets/stories.js`. Follow the owner's ordering when they give one. A story that starts early but mostly follows another sets `fileAt`, the year to file it under. Three Pillars starts in 1270 but has `fileAt: 1453`, so it comes after Fall of Constantinople, and its timeline bar still starts at 1270. The Age of Discovery starts in 1415 but has `fileAt: 1519`, so it follows The Reformation, as in the source chapter (Part B, then Part C). The American Revolution starts in 1651 but has `fileAt: 1763`, so it follows The Industrial Revolution (Chapter 3, then Chapter 4). The French Revolution starts with Louis XIV in 1643 but has `fileAt: 1789`, so it follows The American Revolution. The owner asked for the chapter `After_Nepolean.md` (Europe after Napoleon: the Congress of Vienna, Metternich, the alliances and the Age of Congresses) to be added to The French Revolution after its last slide, in date order: slides 37 to 45, before Quick recall. Their `data-src` names the file (`After_Nepolean §2A c`), since the story now draws on two chapters. The Holy Alliance paragraph is split: its founding in 1815 sits with the Quadruple Alliance, its end in 1825 after the Congress of Verona. The chapter file `Unification_Italy_Germany` has two parts, A (Italy) and B (Germany), each with its own introduction, summary and questions, so it became two stories, in that order; the chapter's closing comparisons of the two unifications, and of Cavour and Bismarck, end the Germany story. The lives of Mazzini, Garibaldi and Cavour, which the chapter gives as single paragraphs, are split by period (`SPLIT` in the slide data) so that each part sits with the years it describes. The First World War (`First_World_War.md`, one part) starts with the unifications and alliances of 1871 but has `fileAt: 1914`. The owner found its first version, the chapter's paragraphs reordered by period, repetitive and incoherent (nationalism came back three times, and the empires and the nationalities sat between Bismarck's alliances and the Triple Entente), so in December 2026 it was retold in our own words as one story (see "A story, not a question bank"), in date order as far as that stays coherent, one thread at a time: nationalism told once, on two slides in a row (the double edge, with the unifications, Social Darwinism and France's revenge; then the empires of many nations, Russia first, as the owner asked, then Austria-Hungary, Italia irredenta and the Balkans with pan-Serbism); the alliances as one unbroken thread (Bismarck's web, 1871 to his fall in 1890, with the revived Three Emperors' League of 1881 to explain the Reinsurance Treaty; France finds friends, 1894 to 1904, with imperialism, the economic rivalry and Germany's fleet as the reasons Britain turned to France; the Moroccan Crisis as Germany's test of the Entente; the Triple Entente of 1907 and the two camps); then the arms race, the crises from 1908 to 1913, Sarajevo and the July crisis (the Schlieffen Plan told there once), the world taking sides and the war in date order (the blockade and the colonies before the Eastern Front, so that it leads into Turkey closing the Straits), with total war at the end of 1916, where Russia's failure to produce leads into its collapse. Why the Central Powers lost follows the armistice, then the new nations, the treaties and the League, women, money and society (with the cost of $338 billion and the art of despair, from the legacy), democracy and dictatorship (with the ex-soldiers who followed fascism), and the legacy (the dead and the road to another war). Facts in the old slides that the chapter got wrong stay corrected. The Russian Revolution and the Soviet Union (`Russian_Revolution.md`, Chapter 9, one part) starts with Kievan Rus' in the 800s but has `fileAt: 1917`, so it comes between The First World War (Chapter 8) and The League of Nations (Chapter 10). Its causes of revolution are told reign by reign (the Decembrists and Nicholas I, Alexander II, Alexander III, Russia about 1900, Lenin, Nicholas II and the parties, 1905, the war), then 1917 month by month, the civil war and Lenin's state, Stalin, Khrushchev, Brezhnev, Gorbachev, the revolutions of 1989 country by country and the end of the USSR; the chapter's reasons for the collapse follow, and its legacy of the revolution comes last, except its paragraph on the revolutions the Russian example inspired in 1918 and 1919, which sits with the Comintern. At 59 slides it is the longest story, so its progress steps have a 1px gap. The League of Nations (`League_of_Nations.md`, one part) starts with Kant in 1795 but has `fileAt: 1920`. Its early efforts run from Kant to the IPU and The Hague, then the plans of 1914 to 1918, the Covenant and the organs of the League, the disputes in date order (the successes and failures of the chapter interleaved by year), and the chapter's four reasons for failure after the last events, before the legacy. The chapter `Fascism_Nazism.md` (Chapter 12) has two parts, A (Fascism in Italy) and B (Nazism), each with its own introduction, summary and questions, so it became two stories, filed at 1922 and 1933 after The League of Nations. In Fascism in Italy the factors of 1919 to 1922 come before the growth of fascism, the list of reasons for its growth stays whole (its item k, on the divided opposition, has a slide of its own), and the fascist state is told measure by measure, then foreign policy, the war, the end and the verdict. In Nazism in Germany the Weimar chapter sections are reordered by date (the Spartacist paragraphs of the introduction and of the challenges sit together in January 1919; Versailles comes with the ‘democracy without democrats’ paragraphs), Hitler's youth in Vienna (from the racism section) sits with his early life, the sentence on the yellow star (1941) is split from the Nuremberg Laws paragraph and moved to the Holocaust slide, and the comparison of Fascism and Nazism ends the account of the Nazi state, before foreign policy. Both stories link to each other in their ‘How this story is told’ box. The Second World War (`Second_World_War.md`, Chapter 13, one part) starts with the peace of 1919 but has `fileAt: 1939`. Its causes, which the chapter gives by theme, are told by date: the peace, the League and power politics of the 1920s, the German economy, the first phase of appeasement (1924 to 1929), the Depression, then each aggression of the 1930s with the matching items of the economic causes and of the examples of appeasement (lists split across slides keep their letters with `start`), the Nazi persecution of the Jews before the war (the first paragraphs of the Holocaust section), Spain, the reasons for appeasement at 1937, Austria, the Sudeten crisis (with the nationalism section), Munich and 1939. The war follows in date order, with Japan's road to war and America before Pearl Harbor as two background slides before Pearl Harbor, the rest of the Holocaust section after Barbarossa, Stalingrad before El Alamein, the Nuremberg Trials with the cost of the war, and the consequences last. The United States in the 19th Century (`USA.md`, two parts: A, expansion, and B, the Civil War) became one story, The United States: Expansion and Civil War, at the owner's request, after The French Revolution: it starts with the thirteen states of 1776 and has `fileAt: 1789`, the same year as The French Revolution, and is listed after it in `assets/stories.js` (the sort keeps ties in order). The two parts are interleaved by date: the acquisitions of 1783, 1803 and 1819, then slavery from 1619 to the Missouri Compromise, the two economies, state rights (with the nullification crisis), the abolitionists, Texas, Oregon and the war with Mexico (with the first part of the cause on westward expansion), Manifest Destiny, the 1850s, 1860 and secession, Fort Sumter, the two sides, the war in three slides with the Emancipation Proclamation between them, Lincoln's death, the results, Reconstruction from 1865, Alaska in 1867 (with the sentence on the sixfold growth), and Reconstruction to 1877. The numbered lists (the seven acquisitions, the six causes, the three amendments) are split across slides and keep their numbers with `start`; the Lincoln box is split at 1860 and 1865, and the sentence on the right to secede is moved to 1860 with its subject written out (‘The Southern states held the view…’). The chapter's four Civil Services questions are on the recall slide. Imperialism (`Imperialism.md`, one part, no chapter number) starts with the trading empires of the 1480s and ends with the Panama Canal in 1999, but has `fileAt: 1875`, when the New Imperialism began, so it sits between The Unification of Germany and The First World War. The chapter is written as answers to long exam questions (the four stages, the New Imperialism, its five causes, Africa, Asia, Latin America, the effects), each running over the same centuries again. At the owner's request (December 2026) it was retold as one story in our own words that moves forward in time (see "A story, not a question bank" below): Portugal and Spain (1482–1600); the Dutch, the French and the English (1600–1674, with Portugal's losses and the Dutch Cape of 1652); Britain against France (1746–1763); the Americas break free (1776–1825, with Australia and the British Cape); a relative calm (1815–1854: free trade, Singapore, the Great Trek, the first Afghan war, New Zealand, Hong Kong, the Boer republics); explorers and missionaries (1853–1862); France and Russia in Asia (1856–1868); diamonds, the canal and Stanley (1867–1871). The causes of the New Imperialism then come as events: new nations and national pride (1870–71); the depression of 1873, with tariffs, raw materials and capital, after which the New Imperialism is named and set against the old; and the creed of race (Darwin in 1859 to Rhodes in 1877). Africa in 1880, the two roads to India (1875–1882: the canal shares, Quetta, the second Afghan war, Egypt), the Congo and Berlin (1874–1885), the tools of conquest (1884), Italy and Germany (1882–1896, to Adowa), Burma and Indochina (1883–1899), Cairo to the Cape (1881–1898, with the gold of 1886 and the Rhodes box), the United States (1889–1898), China (1894–1900), the war with Spain (1895–1902, with Kipling's poem of 1899 and the Platt box), the Boer War, who gains (1902: trusts, loans, popular empire, Hobson), Panama (1903–1914), Africa fights back (1895–1908), Japan defeats Russia and old rivals settle (1904–1907), the Union of South Africa (1910, with 1913 and 1948), Africa in 1914, the world divided and the two armed camps (1914, with Lenin's book of 1916), what colonial rule did, 1919 to 1945, neo-colonialism (after 1945, with the canal handed back in 1999) and the effects follow. The recall slide lists the four stages, the five causes and the effects for revision, with the chapter's ten Civil Services questions. Its `script.js` keeps the pictures in groups (`LIB[n]`, each a list of steps with a `show(G, i)`), and `PLAN`, at the end, deals the steps out to the slides in date order, with a new label where two steps on one slide share a year: to move a picture to another slide, edit `PLAN`.
3. **Previous year questions.** `pyq/` (gitignored, like `chapters/`) holds the owner's photos of questions from two earlier exam papers. From December 2026, every question that the slides covered so far are enough to answer gets a slide of its own straight after the first slide that makes it answerable, so that students see while they learn that the topic is examined. Check `pyq/` for every new story. The owner chose not to name the exam on the slides: each is headed just "Previous year question". Keep the question and its options in the exam's own words; the explanations are our own text. If a question needs a fact the slides lack, add it to the slide where it belongs. For Q56 (who suggested summoning the Estates General), the owner chose Necker, the answer many Indian textbooks give, so a note on The French Revolution's slide 10 says that Necker urged it, and the explanation adds that Lafayette had asked for it in 1787. Placed so far (December 2026):
   - Three Pillars of the Renaissance: the written question on humanism, before Quick recall.
   - The Reformation: Q55 after England.
   - The Industrial Revolution: Q95 after Why Britain?; Q57 after The factory system.
   - The American Revolution: Q54 after Features of the Constitution.
   - The French Revolution: Q90 after The Sun King; Q56 after The spark; Q91 after The Bastille; the written question on Rousseau after The Terror.
   - The First World War: Q99 after The Triple Entente; Q58 after America enters.
   - The League of Nations: Q96 (Versailles) after A League of victors; Q59 after A Covenant without teeth.
   - The Russian Revolution: Q97 after The purges.
   - Nazism in Germany: Q60 after The Führer; Q100 after Persecution.
   - The United States: Expansion and Civil War: none (Q58 names Lincoln, but only as a wrong answer, and is placed in The First World War).
   - Imperialism: Q89 (when apartheid became official) after The Union of South Africa, whose 1948 step says it; the chapter itself stops at 1910.

   Still waiting for a story that covers them:
   - Q53 (Kant on the Enlightenment): `Role_of_Ideas.md`.
   - Q98: the UN Charter at San Francisco.
   - Morley–Minto, Simla 1945 and Partition.
   - The written questions on the North-East, Security Council reform and terrorism.

   The markup is described under "Previous year question slides" below. A one-off generator wrote these slides; like the map generators, it is not in the repo.
4. Build the story (below), test it on a laptop and a phone in light and dark mode, then **commit to `main` and push**. That has been the workflow so far. Open a pull request only if asked.
5. Report briefly:
   - what the slides are;
   - any facts in the storyline you corrected, and why;
   - which previous year questions you placed, and which still wait for a story;
   - then ask for the next storyline.

## Building a story

Each story folder holds these files:

- `index.html`: the slides.
- `style.css`: the story's theme and the styles of its pictures.
- `script.js`: draws every picture and wires up what tapping does, then calls `Story.start`.
- `cover.svg`: the library cover, 640×400 with no text, in the story's colour.
- `map-data.js` (optional): generated map geometry; see Maps below.

Then:

- Add an entry to `assets/stories.js`: `slug`, `title`, `from`, `to`, an optional `fileAt`, `when`, `c` (colour), `blurb`, and `parts` (the slide titles).
- Add a row to the README table.
- The home page timeline and the "Before this / Next story" links update themselves.

### A story, not a question bank

The book writes each chapter as notes for long exam answers. It opens with a definition, then answers "What were the stages?", "What were the causes?", "What were the consequences?", and each answer runs over the same centuries again, so the same events come back under different headings. The owner teaches from these stories, and in December 2026 asked for them to be told as a story instead: this happened, because of that, and as a result this followed. So, from Imperialism on:

- **Retell the chapter in our own words as one story that moves forward in time.** Slides follow one another by date. A slide may look back briefly for a cause, but the story never goes back to retell a period. Within a slide, tell the events in date order and link them ("so", "because", "in return", "as a result").
- **The book's underlying questions become part of the story.** Each cause, factor or stage is told on the slide where it begins to act, as the reason for what happens there (in Imperialism, national pride with the unifications of 1870–71, the economic causes with the depression of 1873, Social Darwinism with Rhodes in 1877), and comes back, in the tags and the "Themes at work" box, wherever it acts again. A stage is named when the story reaches it, not listed in advance; a "why it happened" section (why Europe won, what favoured it) goes at the point in time when it decided events.
- **Keep every fact of the chapter**, with its definitions and quotations, which students need for their exams. Corrections are made and reported as before. The recall slide may still list the stages, causes and effects for revision.
- **Mark each paragraph with the chapter sections it draws on** (`data-src="§C a; §C c, part 1"`), so that the owner can check that nothing is lost; check it, and check the facts against the chapter, before committing.
- **Chronological as far as possible, but not at the cost of coherence** (the owner, December 2026, on The First World War). Tell a force such as nationalism once, where it starts to act, not in pieces on several slides; follow a chain of events, such as the alliances from Bismarck to the Triple Entente, as one unbroken thread over consecutive slides, and bring in a parallel cause (imperialism, trade) inside that thread as the reason for its next step, instead of on a slide between its links. A slide may run a few years past the start of the next one when that keeps a thread whole.
- The stories before Imperialism keep the book's own words, reordered by date, except The First World War, retold at the owner's request. Rewrite another only if the owner asks.

### Chronological order, themes repeated

From story 6 on, the owner asked for this:

- **Tell the story in date order**, even when the source is not. Source chapters often explain the causes first and then go back and forth between themes. Reorder every paragraph by the period it describes, so the slides run forward in time. Split a paragraph that spans two periods and put each part where it belongs.
- **Use every paragraph of the source exactly once** (up to The Unification of Germany; from Imperialism on, the chapter is retold instead, as above). Mark each part with its source section in a hidden attribute, `<h3 class="sec" data-src="§n">` (a paragraph moved on its own gets `data-src` on its `<p>`), so the owner can find it in the chapter. Readers never see it.
- **Repeat the themes and factors as needed.** When a cause or theme (religious, intellectual, political, economic, social) recurs in a later period, say so again on that slide instead of sending the reader back. Use the theme tags in the heading (`p.tags` of `.tg.rel/.int/.pol/.eco/.soc`) and a short "Themes at work" box (`.themes`) in your own words.

### Our own text

From December 2026 the owner asked for this: the text on the slides is the library's own official text, not a copy of a book.

- **Nothing a reader sees mentions the chapter or a source.** No "the chapter says", "the chapter lists", "as given in the chapter", "the full chapter" in a blurb, or "Chapter §n" labels. State the fact outright ("Bismarck had three aims", not "The chapter lists Bismarck's three aims"). This covers the text, notes, tap points, picture labels, `aria-label`s, recall cards, the "How this story is told" box and the blurbs in `assets/stories.js`.
- **Cross-references to other chapters of a book** ("as seen in the previous chapter", "given in the chapter on the Russian Revolution") point to one of our stories instead, or are dropped where no story covers it yet.
- To refer a note to the slide's own text, say "above" ("set out in the list above"): in the portrait layout the text comes before the picture.
- "Chapter" as an ordinary word stays ("the bloodiest chapter in British naval history").
- Corrections are still made and still reported to the owner.

### Full text, portrait layout

From story 6 on, this is the default:

- **The full chapter text goes on the slides**, not a summary of it (from Imperialism on, retold as a story in our own words, with every fact kept): first the text, then the picture to explore. Corrections follow the rules below.
- **Portrait layout:** put `class="portrait"` on `<body>`. The `.portrait` rules in deck.css turn each slide into one column at every width, like a page of a book: the heading, then the text, then the picture with its controls, then the note. The progress steps drop their labels, since there are too many to fit.
- Stories 1 and 2 are background to the chapters and have no chapter file: their text is the storyline the owner pasted. They were converted to the portrait layout in December 2026, at the owner's request, so every story now uses it. Their year tracks became chains (a title and a "why it mattered" for each step), and the fact boxes went into "More to know".
- Stories 3, 4 and 5 were converted in December 2026, when the owner asked for the chapter `Renaissance.md` to be fitted across them: story 3 has its Introduction, Medieval Period and "Why Italy?", story 4 the paragraph on 1453, and story 5 the Features, the Fields, the Spread and the Legacy, with people and works in date order and the three features repeated on every slide. They load `assets/portrait.css` (after deck.css) for the heading block, text, tags, chains and the folded "More to know" box (`details.more`), which holds the fact boxes that used to sit beside the pictures. Their pictures keep their old element ids (`#cap2`, `#map6`), so those no longer match the slide numbers.

### Slides

- **One slide per period**, or per storyline section in stories 1 and 2, or more when a section is long.
- **Last slide:** "Quick recall" with `#qa`, `#revealAll` and `#restart`.
- **Slide markup:** `<section class="slide" id="sN" aria-label="Short name">` > `.in`, containing:
  - the heading: `.hd` holding `p.kick` (the dates and the subject), `h2.say` and, where the story has themes, `p.tags`;
  - `.pic`: the picture plus the controls under it;
  - `.cap.note.say#capN`: the note that changes when the reader taps (`aria-live="polite"`);
  - `.txt`: the storyline text.
- **Keep the storyline's own words** in `.txt` as `.say` paragraphs (up to The Unification of Germany; from Imperialism on, see "A story, not a question bank"). Only fix factual errors, and tell the owner about each one. Past examples:
  - Pico *wrote* the Oration in 1486; it was printed in 1496.
  - Petrarch's Italian poems are the Songbook and the Triumphs.
  - Giotto was born "about 1270".
- **Everything else is your own writing:** notes, tap-point texts, recall cards. Write plain, short sentences with dates. Use British spelling ("centre", "colour"). Do not state anything you are not sure of; leave it out instead.
- **Every slide gets something to explore:**
  - a map that changes by year or mode;
  - numbered tap points (`.hs`);
  - toggles (`.opts` button groups with `aria-pressed`);
  - something to drag, play, carve or peel.

  Each control updates the note.
- **Clear, not fragmented.** Students must be able to follow what they explore without extra effort. The owner rejected a first version of The Industrial Revolution's slide 3: one map where each year added a marker or two, with a one-line fact in the note. It was too fragmented to see what was happening. Make the steps read as a chain of cause and effect:
  - each step gets a picture made for its one idea: a map when the place matters, a simple diagram when it does not (a power passing from the monarch to Parliament, money going round);
  - keep labels few, and put a one-line title above the picture that says what it shows;
  - the note says what happened, then why it mattered (`p.why`), linked to the step before;
  - a Next button at the end of the note moves to the next step and scrolls the new picture into view.

  The model is that slide, rebuilt from the owner's own five steps: heading, date, what happened, then "Why this mattered", "The hidden link" or "The deal". If you add something, it has to be clear.

  The Industrial Revolution's `script.js` has a `chain(slide, steps, show)` helper for this. Each step has `lab`, `ft` (the title), `h`, `p`, `w` (why it mattered) and optionally `wl`. `show(i)` draws the picture. Slides 3, 13, 15 and 23 use it: the track sits above the picture, and each step redraws a map view or a diagram. Where the reasons are parallel rather than a sequence, set each problem beside its answer instead of scattering labels on a map (slide 20). After the owner's review, the same story's other "explore the map" slides with scattered pills became chains as well. The American Revolution was built this way from the start: its `script.js` has the same `chain` helper plus `stage(n)`, which gives a chain one map figure (`#mN`) and one diagram figure (`#dN`) and swaps between them with `G.map(...)` and `G.dia(...)`, and a small kit of drawn things for diagrams (`man`, `boat`, `chest`, `sheet`, `hall`, `tag`).

### Shared engine (`assets/deck.js`, `assets/deck.css`)

`window.Story` gives you these helpers:

- `$`, `$$` (selectors);
- `RM` (prefers-reduced-motion);
- `f1` (round to 1 decimal);
- `smooth` (Catmull-Rom SVG path);
- `pct` / `place` (put HTML over an SVG point);
- `note(el, {h, p})`, with optional `yr` (a date above the heading), `who`, `why` (the "Why it mattered" box; `whyl` changes its label) and `ft` (sets the slide's `.figt` title);
- `onLeave(fn)`: stop animations when the slide changes;
- `start({slug, names, recall})`: `names` are the short progress-bar labels; `recall` is `[[question, answer], ...]`.

The engine also handles:

- slide navigation, by swiping, Back/Next or the left and right arrow keys;
- the progress steps;
- the Listen button, which reads every `.say` element on the current slide aloud;
- the recall cards;
- the links to the stories before and after;
- chains: a `.pic.chain` holding a `.track` gets a Next button after the note (the engine adds it and keeps it in step with the track);
- a note that starts blank is filled with the picture's title (`.figt`) and its instruction (`.xp`);
- previous year question slides (`.slide.xq`, below): it gives them the label "Previous year question" in the progress steps and on the Next button, so a story's `names` list leaves them out; it marks their steps in the accent colour and wires up their answers.

### Previous year question slides

A `<section class="slide xq" id="pyq-a56" aria-label="Previous year question" data-src="pyq/<photo> Q56">` goes straight after the slide that makes the question answerable. It holds `.in` with:

- `.hd`: `p.kick` "Previous year question" and `h2.say`, the question as set;
- `.txt`: one `p.pql`, saying that the slides so far are enough to answer it;
- `.pic`: `p.xp`, then `.pq[data-ans="D"][data-back="s2 s10"]`. Inside it, one `button.pqo.say[data-k="A"]` per option (`<b>A</b><span>text</span>`), then one hidden `.pqx[data-k="A"]` per option holding an `h3` and a `p` that say why it is right or wrong. After it comes `button.pqshow` ("Show the answer");
- `.cap.note` with a short "Your answer" prompt.

Tapping an option marks it Right or Wrong and puts its explanation in the note. "Show the answer" adds the right one's explanation and the first `p` of every other one. `data-back` lists the slide ids that teach the answer, and each becomes a "Learnt on: Slide n" button that jumps back there (`[data-go]`).

A written question is a `.pq.essay` with no `data-ans`. It has one `button.pqo` per point of an answer (`data-k` 1, 2, …), each with its `.pqx`, and a hidden `.pqend` conclusion; `button.pqshow` ("Show all the points") lists every point.

### Pictures

- **Structure:** each picture is `.fig` (a CSS container, `container-type: inline-size`) holding an `<svg viewBox>` and an `.ov` overlay of absolutely positioned HTML. A helper places items as percentages of the viewBox (`xy(x, y, w, h)` in the story scripts, or `Story.place`).
- **Text:** put labels that must stay readable on a phone in the HTML overlay, not as SVG text, and shrink them with `@container (max-width:520px)`.
- **Phones:** `.opt` items hide in pictures narrower than 520px; use that for secondary labels. Test at 390px wide. Check that nothing overlaps and nothing spills sideways (`scrollWidth` must equal the viewport width).
- **Animations:** respect `Story.RM` and stop them in `Story.onLeave`.
- **Dark mode:** colours use `light-dark()` variables. Pictures keep their own paper or sky colours. Check text on pressed or lit buttons in dark mode.

### Gotchas we have hit

- The deck listens for ArrowLeft and ArrowRight on `window`. A draggable control with its own arrow-key handling must call `e.stopPropagation()`.
- deck.css already uses some class names. Don't reuse `.nm` (the next-slide name in the Next button) or `.ghost` (the story links).
- deck.css hides `.steps button span` below 600px. Don't override that outside a `min-width` media query, or the phone progress bar fills with ellipses.
- Playwright cannot click elements with a bobbing animation (`.medal`, for example) without `{force: true}`.
- A forced Playwright click lands on whatever is on top, and the fixed Back/Next bar covers the bottom of the screen. In tall portrait slides, scroll each control to the middle of the screen (`scrollIntoView({block: 'center'})`) before clicking it.
- Map regions that overlap show a darker band if each path has its own `fill-opacity`. Put the region paths in one group with the opacity on the group (`.rgns` in The Reformation), and dim individual regions with a paler colour, not opacity.
- `vector-effect: non-scaling-stroke` does not reach inside a `<use>`, so a coastline drawn with `<use href="#land">` gets thick on a close-up view. Set its `stroke-width` from the view's width instead (The Industrial Revolution does `vb[2]/750`).
- Map markers for capitals use the class `.cap` too, so select the note as `.cap.note`, never `.cap`.
- A chapter file may be a scan with broken words, lost quote marks and stray fragments (Renaissance.md). Repair those quietly, but list anything you had to restore or correct.
- deck.js puts the "Before this / Next story" links into the first `.tools` element it finds, so use `.tools` only on the recall slide.
- A tap point too close to the bottom or the side of a picture sticks out of it, and focusing it scrolls the picture inside its frame. Keep tap points at least 60 units (of a 1000-wide picture) from every edge.
- A year track shows a marker's label only on the step where it is new, so give each step few new markers and check that step by itself.
- A marker near the edge of a map needs its label on the inner side (`a-l` for London on an Atlantic map, `a-t` for a port on the American coast), or the label is clipped.
- deck.css styles the header's `.bar` (`display:flex; align-items:center`). Don't use `.bar` for a picture's own bars without resetting `align-items`, or their children collapse to no height (The French Revolution's `.sh .bar`).
- A route hidden by its dash offset still shows its arrowhead (`marker-end`). The unification stories hide the markers of routes that are not drawn (`.route:not(.on):not(.done){marker:none!important}`).
- Diagrams 1000 units wide leave their labels too small on a phone. The unification stories draw them 720 wide, stacked in rows, with at most a few words per label. `.fig.dg .lbx` sets the font size of diagram labels, so a class such as `.lbx.big` needs `.fig.dg` in front of it to take effect there.
- A diagram's width is often called `W` (`const W=720`). In The First World War, `W` is also the world map data (`D.w`), so a slide that declares its own `W` and then reads `W.side` or `W.cs` breaks the whole script. Use another name, or `D.w`, there.
- The admin-1 shapefile has several records under one code in some countries (Bosnia's cantons, Ireland's councils, Tehran and Alborz). Their rings must be stitched into one unit, dropping the shared edges, before the topology is built, or the borders between them stay in the unions.
- A button or label at the top of a picture (`.act` at `top:8%`, a marker label with `a-t`) pokes out on a phone, where the picture is only about 200px high. Put buttons at least 12% down, give markers near an edge a label on the inner side, and drop a marker whose place is outside the current view.
- A route drawn with `vector-effect: non-scaling-stroke` measures its dashes in screen pixels, so `pathLength="1"` no longer works and, in a close view, the route draws as broken dashes and loses its arrowhead. The League of Nations draws routes in map units, with a width set from the view (`--rw`).
- A country coloured light blue looks like sea or a lake. Keep blues for the sea, and for one highlighted state at most (League blue in The League of Nations).
- A Lambert map centred far to the east turns its western edge: in The Russian Revolution's frame for the Soviet Union (centre 95° E), European Russia is tilted by about 45°. Use that frame for the whole Union, Siberia and Central Asia, and the Europe frame for anything west of the Urals; for Afghanistan and the Far East its own Miller world frame is less tilted.
- Every slide that calls `G.dia` needs a diagram figure (`dl` in the slide data), and every slide that calls `G.map`, `G.rus` or `G.world` a map figure; a missing one throws and stops the deck.
- In The French Revolution, a chain step drawn on the world frame returns `FW` as the last item of the array its `m()` gives. Put after the closing bracket, it becomes a property of the step instead, and the world view is drawn with the Europe coastline: slide 34's St Helena map showed this until December 2026.
- On a phone a whole-Europe map is only about 360px wide. Labels collide there that look fine on a laptop. Check every map at 390px and prefer labelled tap points (`.hs.pill`) to a label plus a numbered tap point.
- Every story from 6 on styles `.pyq`, `.pyq li` (italic) and `.pyq span` (muted) in its `style.css`, for the list of Civil Services questions (`ol.pyq`) that nine of them show on their recall slide. The previous year question slides are therefore `.slide.xq`, not `.pyq`.
- deck.js gives every `.pic.chain` holding a `.track` its own Next button after the note. The stories whose `chain()` writes a Next button into the note (The American Revolution onwards) use a plain `.pic`; with both, each step shows two Next buttons.
- Routes drawn with `pathLength="1"` need their width in map units (`--rw`, set from the view's width), not `vector-effect: non-scaling-stroke`, or they draw as broken dashes: the same as for The League of Nations, and The United States: Expansion and Civil War hit it again.
- In Imperialism, a region drawn with an empty fill (`rg('zan', '')`) comes out black, not plain: use `LANDF` (`var(--land)`) for a region that should look like plain land.
- Since question slides sit among the slides, a slide's place in the deck no longer matches its id (`#s12` can be the 13th slide). Tests and links must find slides by their order in `#deck` or by id, never by building `#s${i}`.

## Maps

`map-data.js` files hold SVG paths generated from **Natural Earth** land (the `world-atlas` npm package, `land-50m.json` TopoJSON), which is public domain. The generators were one-off Python scripts. Each:

- decodes the TopoJSON arcs;
- simplifies them (Douglas-Peucker);
- projects each frame as equirectangular, scaled by the cosine of a standard parallel (`x = (lon - lon0) * k * cos(par)`, `y = (lat1 - lat) * k`);
- writes `const D = {frame: {v: viewBox, paths..., C: {named points}}}`.

The Reformation's `map-data.js` holds a single Europe frame (`D.K` is its scale) with lakes and rivers, named views as viewBox crops (`D.v`), hand-drawn regions (`D.R`) and places (`D.C`). Its script projects any other longitude and latitude with the same formula (`ll(lon, lat)`), so a slide can use its own closer view. The Age of Discovery's `map-data.js` holds one world frame in the Miller projection (`D.top` is its top latitude), with the same parts; its paths use relative coordinates, and coastlines that cross the 180° meridian are unwrapped and drawn on both sides of the map. The Industrial Revolution's `map-data.js` holds two frames: `D.e`, Europe and Britain in a Lambert conformal conic projection from the finer 1:10m land (its constants `n`, `F`, `R`, `L0`, `rt`, `xo` are in the file, and the script's `llE` uses them), and `D.w`, the world in Miller as before (`llW`). Each frame has views `v`, regions `R2` and places `C`, and the script's `frame(F)` gives each its own markers, labels and `build`. The American Revolution's `map-data.js` holds `D.a`, eastern North America in a Lambert conformal conic projection (`llA`), with the colonies as modern state outlines (`S`, from the us-atlas package), regions `R2`, lines `L` and places `C`, and `D.w`, the world frame copied from The Industrial Revolution. Its views are made in the script (`vA(lon, lat, w, h)` and `vW(lon0, lon1, top, bottom)`), not stored in the file. The French Revolution's `map-data.js` holds `D.e`, Europe from Portugal to Moscow and Egypt in a Lambert conformal conic projection (`llE`), and `D.w`, the world in Miller (`llW`). `D.e` also holds France's 83 departments of 1790, made from Natural Earth's 1:10m admin-1 departments (the shapefile, read without a GIS library): the shared borders were turned into arcs, simplified once, and stitched into unions, so the departments merged back to 1790 (`fr90`), the old provinces (`p_...`, coloured by `D.e.PC` so that neighbours differ) and the Vendée share exact edges. `D.e.L` holds the department and province border lines. Its states of Europe in 1815 (`vfra`, `vpru`, `vaus`, `vrus`, `vgc` for the German Confederation, the Italian states `vsar`, `vlv`, `vpar`, `vmod`, `vtus`, `vpap`, `vnap` and the rest, with parts such as `vpruW`, `vpos`, `vcpol`, `vgal`, `vgen`, `vven` and `vdw` for the Duchy of Warsaw) were added later with the unification generator, which uses the same projection, and `D.e.L` gained `v15` (the borders of 1815) and `vgc` (the border of the German Confederation). The script's `st15(hi, {gc, add})` colours them. Its other regions (Napoleon's Europe about 1811, New France, Louisiana) are hand-drawn in longitude and latitude and clipped to land in the page. The First World War's `map-data.js` holds `D.e`, Europe, North Africa and West Asia (centre 16° E, `llE` as before), built the same way but stored without repeats: `D.e.A` holds disjoint region shapes (atoms, each a group of admin-1 units that always move together) and `D.e.G` lists the atoms of each state or group (`fr`, `de`, `ah`, `ru`, `ot` and the rest for 1914; `rs12`, `ot12` and so on for the Balkans of 1912; `pl`, `cs`, `yu`, `su` and so on for 1923; `bl` for Brest-Litovsk; `pGer`, `pCze` and so on for the peoples of Austria-Hungary). The script joins the atoms of a group into one path (`M.rg`), and `rgx(include, exclude)` subtracts groups. `D.e.H` holds hand-drawn regions (the Sykes–Picot zones), `D.e.L` the borders of 1912, 1914 and 1923 (`b12`, `b14`, `b23`). `D.w` is the world in Miller with today's countries (`cs`, by name) and `side`, a string of six letters per country, one for each date on the world map (A Allied, a Allied colony, C Central, c Central colony, N neutral, n neutral colony, B broke off relations, Q Russia out of the war). The Russian Revolution's `map-data.js` comes from the League's generator, patched again: `D.e` keeps the states of 1914 and 1923 and adds `ru53` and `ot53` (1853), `pl39s`, `pl39g`, `de39` and `bess` (1939 to 1940), the Cold War states (`gdr`, `frg`, `pol`, `cssr`, `hun`, `rou`, `bgr`, `yug`, `su45` and the rest, listed as `CW` in the kit) and those of 1991 (`M91`), with hand-drawn `pale` and `reds19`; its border lines are stored once, keyed by a mask of the eras they belong to (`D.e.LE` names them: `b14`, `b23`, `bcw`, `b91`), and `M.bl(era)` joins them. `D.r` is northern Eurasia in its own Lambert projection (centre 95° E, `llR`, views `vR`), built from admin-1 units with `ru14`, `su22`, `rsfsr22`, `ukr22`, `blr22`, `tsfsr`, the fifteen republics (`SOV15`) and their neighbours, `famine`, `virgin`, `sakS` and `manch`, railways in `D.r.L` and modern borders `b91`. Its world frame has no rivers or hand-drawn regions. The League of Nations' `map-data.js` comes from the same generator, patched: `D.e` keeps the states of 1923 (with `saar` apart, and `b23` and `b36` border lines, before and after the Saar's return) and adds `aland`, `upsil` and `upPL` (Upper Silesia and its Polish share of 1922), `mosul` and `sudet`, and a hand-drawn `rhine`; `D.w` has every country of today, drawn finer in the Horn of Africa, north-east Asia and South America, with `rivers` and hand-drawn regions `H` (`manchukuo`, clipped to China in the page, and `chaco`). Its script's `EU(o)` colours the 1920s states, any other group named in `o` drawn on top. The two unification stories share one generator and the same `D.e` frame and projection. Their states of the 1800s are groups of Natural Earth admin-1 units (Italian provinces, French departments, German Länder, Polish voivodeships and so on), stitched by the same topology code. Where an old border cuts across a modern unit, the generator splits the unit along a hand-drawn polyline that enters and leaves it once, snapping both ends to existing vertices so that neighbours still share exact edges (Latina and Frosinone are merged first, so one line can cross both). Each story's `D.e.R2` holds its states and groups (Italy: `sar`, `lomb`, `ven`, `pap`, `nap`, `napF`, `kIt`; Germany: `pruW`, `pruE`, `pruX`, the middle states, `gc`, `hre`, `pru66`, `ngc`, `reich`, `zv34`, `zv54`, `cis`, `trans` and others), and `D.e.L` the state borders (`st15`, `st`).

Fascism in Italy and Nazism in Germany share one `map-data.js`: the `D.e` of The Russian Revolution (states of 1914, 1923, 1939 and the Cold War, `M.bl(era)` border lines) and the `D.w` of The League of Nations (with `W.H.manchukuo`). Their smaller regions (the Rhineland, the Ruhr, the Sudetenland, Danzig, the Corridor, occupied France in 1940, German-held Italy, the eastern fronts) are lists of longitude and latitude in each `script.js` (`RHINE`, `RUHR`, `BOHBOX`/`CZCORE`, `OCC40`, `ITN43`, `F41`, `F42`), drawn with `zone()` or `band()` and clipped to a state's shape with `clipTo(groups, svg)`, which writes a `<clipPath>` with a fresh id each time. Their diagrams of parliaments use `hemi(cx, cy, r, [[seats, colour], ...])`. The Second World War shares the file too; its Pacific maps call `wrapWorld(G)` after `G.world(...)`, which copies the countries a second time 360° to the east, so a view can run past 180° (points east of it are given as `wp(lon, lat)`, adding 360 to a western longitude).

The United States: Expansion and Civil War has its own `map-data.js`: one Lambert conformal conic frame of North America (standard parallels 33° and 45° N, centre 96° W, `llU`; longitudes east of 180° are written as west of it, so Alaska and Chukotka join), from Natural Earth's 1:10m admin-1 units, simplified as one coverage with `shapely.coverage_simplify` so that neighbours share exact edges, then with the coasts that belong to one unit only simplified more in the far north. `S` holds today's states (Washington DC inside Maryland), `X.mex` Mexico, `X.can` and `X.rus` rough polygons for Canada and Russia's Far East that the page clips to land and draws under the states, `X.east` the land east of the Proclamation line (a clip for the thirteen states of 1776), `L.st` and `L.nat` the border lines, `RV` single rivers (the Rio Grande, Gila, Mississippi and Missouri are joined across reservoirs) and `R2` the regions, built with shapely from the states and hand-drawn lines: `fl19`, `lp`, `tx45`, `or46`, `mc48`, `gd53`, `orc`, `ut50`, `nm50`, `kt`, `nt`, `mne` (Minnesota east of the Mississippi) and `flpar` (Louisiana's Florida parishes). The United States of 1783 is drawn in the page as the states east of the Mississippi with `mne`, under `fl19` (`us83()` in the script). Its views are made in the script (`vLL(west, south, east, north)` gives the box round a longitude and latitude rectangle).

Imperialism has its own `map-data.js`: one world frame in the Miller projection (`x = K·(lon+180)`, `y = K·(top − miller(lat))`, `K` = 10 units a degree, `llW` in the script; views `vLL(west, south, east, north)`), built from Natural Earth's 1:10m admin-1 units of the whole world, simplified once as a coverage and dissolved into today's countries (`c`, by ISO code) and their borders (`b`), with coasts simplified more outside the regions the story looks at closely. It ships no land outline: the script puts every country path in a hidden `<g id="landW">` and draws it twice, a thick coast stroke first and the land fill over it, so only the outer half of the stroke shows and borders between countries disappear. `R2` holds regions made of admin-1 units (`bengal`, `carn`, `baluch`, `mm26`, `mm52`, `cochin`, `annam`, `tonkin`, the spheres `cn_ru`, `cn_de`, `cn_br`, `cn_fr`, `cn_jp`, `za_cape`, `za_natal`, `za_ofs`, `za_tvl`, `volta`, `jub`, `zan`, `uz_tash`, `uz_sam`) or cut with hand-drawn lines (Africa's footholds of 1880 `dz_n`, `sn80`, `ga80`, `gh80`, `ng80`, `sl80`, `ao80`, `mz80`, `gw80`, `ls80`; `ma_es`, `ma_ju`, `png_de`, `akc`, `per_ru`, `per_br`, `canal`, `sakh_s`, `kwantung`, `amur58`, `uss60`, `us_e`, `lou`, `fl_sp`, `can_e`, `nf`, `maasai`). The script's `O14` gives each country's ruler in 1914 and `emp14(show)` paints the empires, the powers not in `show` pale. Pacific views pass `wrap: true` to `M.build`, which draws the world a second time 360° east (give points east of 180° as `lon + 360`).

**The generator scripts are not in this repo.** To change a map, write a generator in the same way, or edit `map-data.js` by hand for small changes. Approximate shapes, such as borders of states, plague spread, or Cathay and Cipangu on the 1492 map, must be described as approximate in the README.

## Testing

Serve the repo root (for example `python3 -m http.server 8765`) and open `index.html`; the pages work from a plain static server. Playwright checks used so far:

- **Viewports:** 1280×860 laptop and 390×844 phone, each in light and dark (`colorScheme`).
- **Every slide:** click through each slide's controls in turn and take screenshots. Look at them: check labels for overlaps and clipping, and that the pictures read clearly.
- **Previous year questions:** on each question slide, tap a wrong answer and then "Show the answer", and check that the slide before names it on its Next button and that each "Learnt on" button lands on the right slide.
- **Errors:** collect `console` errors and `pageerror`s, and ignore Google Fonts failures when offline.
- **Overflow:** `document.documentElement.scrollWidth` must equal the viewport width.
- **Overlaps:** after each click, compare the bounding boxes of the visible labels, markers and tap points (the `.hs span`, not the 44px button) in each `.fig`, and flag any pair that overlaps or any label that pokes out of the picture. Take every element in the `.ov` overlay that holds text of its own (and every button in the `.pic`), not a list of label classes: the older stories use their own (`.city em`, `.tag7`, `.fnm`, `.mw`, `.side`, `.act`). Multiply the opacity of each element and its parents up to the figure: opacity is not inherited, so a label inside a faded-out group still reports 1 and shows up as a false overlap.
- **Home page:** check that it lists every story in order, and that each story's prev/next links point at its neighbours.

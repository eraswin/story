# The Soviet Union from 1945 to 1991 (parked)

These are the slides cut from **The Russian Revolution and the Soviet Union** in December 2026, when the owner split its chapter (`chapters/Russian_Revolution.md`) in three:

1. up to the start of the Second World War: the story `stories/the-russian-revolution/`, as it was, ending with the Nazi-Soviet Pact of August 1939 and the legacy of the revolution;
2. during the war: two passages added to `stories/the-second-world-war/` (Tito's resistance on slide 25; the Soviet part in defeating fascism on slide 37);
3. from 1945 to 1991: these files, to be fitted into a Cold War story when the owner adds that chapter, in date order with it.

They are not pages. `slides.html` and `script.js` are pieces to copy into a story.

## What is here

`slides.html`:

- the rest of the old slide 31 (`§16B`, second paragraph, and the `§19A` box on the Soviet bloc); its first sentence, on the Soviet part in defeating fascism, is now told in The Second World War, so do not tell it again;
- the old slides 32 to 57, as they were: Khrushchev and the Secret Speech, 1956 in Poland and Hungary, the Thaw, Brezhnev, the Prague Spring, détente, Afghanistan, Solidarity, Gorbachev's four reforms, leaving Afghanistan, the revolutions of 1989 country by country, Tito's Yugoslavia and its break-up, the republics and the coup, December 1991, and the four slides on why the Soviet Union collapsed;
- the summary items on Khrushchev, Brezhnev, Gorbachev and the collapse, from the recall slide;
- six Civil Services questions on the Soviet Union after 1945 (2022, 2018, 2017, 2016, 2010, 2002), from the recall slide.

`script.js`:

- the old slide 1 (a timeline from 1917 to 1991, with the eras of Khrushchev, Brezhnev and Gorbachev);
- the old slide 31 whole: its steps for 1939 to 1940 and 1941 to 1945 are now told in The Second World War, but its step for 1945 to 1948 (the satellites, drawn with `COLD()` and `BCW`) belongs here;
- the blocks of the old slides 32 to 57, with `causeD`, the helper of the four "why" slides;
- six recall cards on the years after 1945.

The slide ids (`s32` to `s57`) and the figure ids (`#m32`, `#d32`, `#track32`, `#cap32` and so on) are the old ones: renumber them for their new story.

## What they need

- The kit at the top of `stories/the-russian-revolution/script.js` (lines 1 to 370 or so): `chain`, `stage` (with `G.map`, `G.rus` and `G.world`), the views `vE`, `vR` and `vW`, `EU`, `COLD`, `SOV15`, the colours, and the drawn people and things (`khrush`, `brezh`, `gorby`, `tank`, `missile`, `wallB` and the rest).
- Its `map-data.js`: the Cold War states of `D.e` (`gdr`, `frg`, `pol`, `cssr`, `hun`, `rou`, `bgr`, `yug`, `su45` and the rest), the states of 1991, the border lines `bcw` and `b91`, and the frame `D.r` of northern Eurasia with the fifteen republics.
- The styles of their pictures in `stories/the-russian-revolution/style.css`, which still holds them.
- The whole story as it was before the split is in git at commit `dcea3c6` (`stories/the-russian-revolution/`).

## Faults to fix when they are used

These slides are the chapter's paragraphs reordered by date, and they repeat themselves in places (found in December 2026, before the split):

- The four "Why the Soviet Union collapsed" slides go back over 1985 to 1991 by theme, retelling glasnost, the end of the Brezhnev Doctrine, the economy, the arms race, Afghanistan, Chernobyl and the nationalities. Put each new fact where it happened (the fall in oil prices and the empty shops with perestroika, the miners' strike of 1989, Reagan's Strategic Defense Initiative with "new thinking", Yeltsin against Ligachev with democratisation), and keep one short slide that lists the factors for revision.
- Chernobyl is told twice, in two versions: "reported with unprecedented frankness" on Glasnost, "the authorities tried to cover it up" on the last "why" slide. Both are true in turn (a cover-up for the first days, then openness): tell it once, in that order.
- Afghanistan's toll is told three times: on leaving Afghanistan, on what the Afghan war did, and on "why it collapsed". The withdrawal is also told twice (on "new thinking" and on leaving Afghanistan).
- "Yugoslavia under Tito" goes back to 1918 in the middle of 1989. Tell Tito's Yugoslavia after 1945, where the Soviet bloc is formed, and his death in 1980 with Brezhnev's years; its break-up of 1990 to 1992 can stay with 1989.
- The Polish slide of 1980 recalls the communist government formed in Warsaw in 1945: that belongs with the forming of the bloc.
- Check `pyq/` for questions that these slides make answerable, as for every story.

/* Every story in the library, in the order the events happened (sorted by `from`).
   The home page draws its timeline and covers from this list, and each deck uses it to link
   to the story before and after it.
   slug = folder in stories/; from, to = years shown on the timeline (negative = BC);
   when = the same span in words; c = the story's own colour; parts = its slide titles. */
window.STORIES = [
  {
    slug: 'rise-and-fall-of-rome', title: 'Rise and Fall of Rome', from: -753, to: 476,
    when: '753 BC to AD 476', c: '#b3261e',
    blurb: 'From huts on the Tiber to an empire around the Mediterranean: the Republic, Augustus and the Pax Romana, the aqueducts, concrete and roads, and the slow fall of the West.',
    parts: ['From village to empire', 'Water for a million people', 'Concrete and the Pantheon', 'Roads that stitched an empire', 'Too big for one ruler', 'The West falls', 'Quick recall']
  },
  {
    slug: 'the-middle-ages', title: 'The Middle Ages', from: 476, to: 1353,
    when: 'AD 476 to 1353', c: '#2b4c9b',
    blurb: 'After Rome: a world centred on God, an Earth-centred cosmos, Viking raids and feudal oaths, Roland and the scholars, and the Black Death that loosened serfdom.',
    parts: ['After Rome', 'An Earth-centred cosmos', 'Raiders from the sea and the steppe', 'Land for loyalty: the feudal pyramid', 'Words for God and for the lord', 'Reason as the buttress of faith', 'The Black Death', 'Fewer hands, higher wages', 'Quick recall']
  },
  {
    slug: 'birth-of-the-renaissance', title: 'Birth of the Renaissance', from: 1095, to: 1500,
    when: '1095 to the 1400s', c: '#1d6b5a',
    blurb: 'Why it began in Italy: Roman ruins and a sea full of trade, city-states that kept their freedom, a business class that prized talent, the Medici Bank, and patrons who made artists famous.',
    parts: ['Living among the ruins', 'At the crossroads of the sea', 'Many cities, no king', 'Citizens in charge', 'Talent over birth', 'The Medici Bank', 'Art for the city’s glory', 'Life in this world', 'From craftsman to genius', 'Quick recall']
  },
  {
    slug: 'fall-of-constantinople', title: 'Fall of Constantinople', from: 1300, to: 1453,
    when: '1300 to 1453', c: '#6b2d8e',
    blurb: 'How the Ottoman Turks took the last of the Roman Empire, and how Greek scholars fleeing the city carried the classics to Italy and helped start the Renaissance.',
    parts: ['Anatolia slips away', 'The fall: 29 May 1453', 'Greek scholars flee to Italy', 'The classics come back to life', 'Quick recall']
  }
].sort((a, b) => a.from - b.from);

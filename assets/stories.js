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
    slug: 'fall-of-constantinople', title: 'Fall of Constantinople', from: 1300, to: 1453,
    when: '1300 to 1453', c: '#6b2d8e',
    blurb: 'How the Ottoman Turks took the last of the Roman Empire, and how Greek scholars fleeing the city carried the classics to Italy and helped start the Renaissance.',
    parts: ['Anatolia slips away', 'The fall: 29 May 1453', 'Greek scholars flee to Italy', 'The classics come back to life', 'Quick recall']
  }
].sort((a, b) => a.from - b.from);

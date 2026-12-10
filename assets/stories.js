/* Every story in the library, in the order the events happened (sorted by `from`).
   The home page draws its timeline and covers from this list, and each deck uses it to link
   to the story before and after it.
   slug = folder in stories/; from, to = years shown on the timeline (negative = BC);
   when = the same span in words; c = the story's own colour; parts = its slide titles.
   fileAt (optional) = the year to file the story under instead of `from`, for a story that
   starts early but mostly follows on from another; its timeline bar still starts at `from`.
   The Age of Discovery is filed at 1519 so that it follows The Reformation.
   The American Revolution starts with the Navigation Act of 1651 but is filed at 1763, after The Industrial Revolution.
   The French Revolution starts with Louis XIV in 1643 but is filed at 1789, after The American Revolution.
   The Unification of Italy and The Unification of Germany are told as a pair, and their `from` years keep them in that order.
   The First World War starts with the unifications and alliances of 1871 but is filed at 1914, after The Unification of Germany.
   The League of Nations starts with Kant's essay of 1795 but is filed at 1920, the year the League began, after The First World War. */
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
    blurb: 'In date order: what the Renaissance was, the medieval world it left behind, and the five reasons it began in Italy: Roman ruins, a sea full of trade, free city-states, town life that prized talent, and the wealth of the Medici Bank.',
    parts: ['The Renaissance: a rebirth that began in Italy', 'The medieval view of the world', 'Living among the ruins', 'At the crossroads of the sea', 'Many cities, no king', 'Citizens in charge: drawing lots in Florence', 'Talent over birth', 'The Medici Bank', 'Art for the city’s glory', 'Life in this world', 'From craftsman to genius', 'Quick recall']
  },
  {
    slug: 'fall-of-constantinople', title: 'Fall of Constantinople', from: 1300, to: 1453,
    when: '1300 to 1453', c: '#6b2d8e',
    blurb: 'How the Ottoman Turks took the last of the Roman Empire in 1453, and how Greek scholars fleeing the city made Italy the bridge by which the classics reached Europe.',
    parts: ['Anatolia slips away', 'The fall: 29 May 1453', 'Greek scholars flee to Italy', 'The classics come back to life', 'Quick recall']
  },
  {
    slug: 'three-pillars-of-the-renaissance', title: 'Three Pillars of the Renaissance', from: 1270, to: 1630, fileAt: 1453,
    when: '1270 to the 1600s', c: '#a8641a',
    blurb: 'In date order: humanism, a secular outlook and individualism, traced from Giotto and Petrarch through Valla, Pico, Leonardo, Michelangelo, Raphael, Erasmus, Machiavelli and Copernicus to Shakespeare, with the spread north of the Alps and the legacy.',
    parts: ['Three pillars: humanism, a secular outlook and individualism', 'Giotto paints people with weight and feeling', 'Writers who put people at the centre', 'Back to the classics, and a new map of history', 'Brunelleschi turns seeing into geometry', 'Questioning old authorities: wealth, pleasure and a forgery', 'Pico: the creature that chooses what to become', '1492: lands the ancients never knew', 'Leonardo: the universal man', 'Michelangelo: heroic people in marble and paint', 'Raphael: The School of Athens', 'The Renaissance crosses the Alps', 'Back to the sources: Erasmus and the Christian humanists', 'Two handbooks: The Prince and The Courtier', '1543: two books that looked again', 'New voices, and new knowledge', 'The Elizabethan Age: Shakespeare’s stage', 'The legacy of the Renaissance', 'Quick recall']
  },
  {
    slug: 'the-reformation', title: 'The Reformation', from: 1517, to: 1648,
    when: '1517 to 1648', c: '#8a2453',
    blurb: 'Told in date order: Luther’s Theses and the break with Rome, the towns, the peasants and the princes, Zwingli, Calvin and Henry VIII, the Council of Trent, and the wars that ended at Westphalia.',
    parts: ['The Reformation: one Church breaks apart', 'A Church at the centre of medieval life', 'Reformers before the Reformation', 'Why the time was ripe: five causes', 'Martin Luther: from law student to doctor of theology', '1517: the Ninety-Five Theses', 'Pope against monk: the break with Rome', 'Luther refuses to recant', 'The towns take up the new faith', 'The revolution of the common man', 'The princes take charge, and a name is born: Protestant', 'Beyond Germany: Zwingli, Calvin and the three branches', 'England: a king’s Reformation', 'The Counter Reformation', 'France: the Huguenots and the Wars of Religion', 'The Thirty Years’ War and the Peace of Westphalia', 'What the Reformation left behind', 'Renaissance and Reformation compared', 'Quick recall']
  },
  {
    slug: 'the-age-of-discovery', title: 'The Age of Discovery', from: 1415, to: 1750, fileAt: 1519,
    when: '1415 to 1750', c: '#0b6a83',
    blurb: 'Told in date order: the spice routes and Prince Henry, Dias, da Gama, Columbus and Magellan, Tordesillas, the conquistadors, silver and the Price Revolution, the Columbian Exchange, the slave trade, and why Europe won.',
    parts: ['The Age of Discovery: gold, God and glory', 'The riches of the East, and the middlemen', 'What Europe knew, and wanted to know', 'Prince Henry sends ships down Africa', 'Ships that could sail the open ocean', 'Constantinople falls to the Ottoman Turks', 'Round Africa to India: Dias and da Gama', 'Columbus sails west to reach the East', 'Dividing the world at Tordesillas', 'Brazil, and a continent named America', 'The Portuguese take the Indian Ocean', 'Conquistadors: Mexico, Peru and silver', 'Magellan and Elcano: round the world', 'Trade moves west, and prices soar', 'The Columbian Exchange', 'The Dutch, English and French join the race', 'The Atlantic slave trade', 'Why Europe won', 'What the discoveries changed', 'Quick recall']
  },
  {
    slug: 'the-industrial-revolution', title: 'The Industrial Revolution', from: 1700, to: 1914,
    when: '1700 to 1914', c: '#46566a',
    blurb: 'Told in date order: trade and farming before the machines, why Britain led, cotton, coal, iron, canals and steam, the factory and its towns, the Luddites and the Chartists, the spread to Europe, America and Japan, and the Second Industrial Revolution.',
    parts: ['The Industrial Revolution: from cottage to factory', 'The Commercial Revolution: trade makes Western Europe rich', 'Parliament wins, and Britain settles down', 'Reason, hard work and the pursuit of wealth', 'The Agricultural Revolution', 'Why Britain? Coal, water, money and markets', 'Cotton: the race between spinning and weaving', 'Coal and iron: the Darbys and Henry Cort', 'Canals and turnpike roads', '1776: Watt’s engine and The Wealth of Nations', 'The factory system', 'Cotton is king', 'America’s first mills', 'Long hours in mills and mines', 'Machine breakers and the first unions', 'The railway age', 'Factory towns: crowded, smoky and sick', 'Two new classes: the bourgeoisie and the proletariat', 'The Chartists: votes for working men', 'The Continent: slow to start, quick to follow', 'Belgium, Germany, France and Sweden', 'A mixed blessing', 'Japan: industry by plan', 'The Second Industrial Revolution', 'America takes the lead, and the world divides', 'Quick recall']
  },
  {
    slug: 'the-american-revolution', title: 'The American Revolution', from: 1651, to: 1791, fileAt: 1763,
    when: '1651 to 1791', c: '#22386b',
    blurb: 'Told in date order: thirteen colonies and Salutary Neglect, the French and Indian War, the Stamp Act and the Tea Party, Lexington, the Declaration of Independence, Saratoga and Yorktown, the Peace of Paris, and the Constitution with its checks and balances.',
    parts: ['The American Revolution: thirteen colonies become a nation', 'Thirteen colonies along the Atlantic coast', 'Trade laws on paper, freedom in practice', 'Why the colonists came to think differently', 'The French and Indian War: Britain wins a continent', 'Britain sends the bill: Grenville’s Acts and the Stamp Act', 'New duties, and blood in Boston', 'The Tea Act and the Boston Tea Party', 'The Intolerable Acts and the First Continental Congress', 'Lexington and Concord, and the Second Continental Congress', 'Common Sense: from protest to independence', 'The Declaration of Independence', 'The Revolution as a civil war', 'Saratoga, and a war around the world', 'Yorktown, and why the Americans won', 'The Peace of Paris', 'What the Revolution changed, and for whom', 'From the Articles of Confederation to the Convention', 'Nine states, and a Bill of Rights', 'Major features of the US Constitution', 'Separation of powers, and checks and balances', 'The legacy of American independence', 'Quick recall']
  },
  {
    slug: 'the-french-revolution', title: 'The French Revolution', from: 1643, to: 1815, fileAt: 1789,
    when: '1643 to 1815', c: '#a3243b',
    blurb: 'Told in date order: Louis XIV and the Old Regime, the three estates, the philosophes and the empty treasury, 1789 and the Rights of Man, the Republic and the Terror, the Directory, and Napoleon’s reforms, empire and fall, with the legacy.',
    parts: ['The French Revolution: from subjects to citizens', 'The Sun King: ‘I am the state’', 'Louis XV: an empire lost, and ‘after me, the deluge’', 'One kingdom, many rules', 'Three estates: rights for some, burdens for the rest', 'The Third Estate: money without rank, work without bread', 'The philosophes: Montesquieu, Voltaire and Rousseau', 'Models abroad, free trade and a reading public', 'Louis XVI, the American war and an empty treasury', '‘The train laid by philosophy was fired by finance’', 'From the Estates General to the National Assembly', '14 July 1789: the fall of the Bastille', 'The night of 4 August, and the Rights of Man', 'The women march to Versailles', 'The Church remade: the Civil Constitution of the Clergy', 'The Constitution of 1791: a king under the law', 'The flight to Varennes, and a new Assembly', 'Émigrés and kings against the Revolution', 'The sans-culottes, Valmy and the Republic', 'The Reign of Terror', 'After the Terror: Thermidor and the Directory', 'Napoleon Bonaparte: from Corsica to power', 'A monarchy under the name of a Republic', 'Order from Paris: prefects, police, money and schools', 'The Concordat and the Legion of Honour', 'Saint-Domingue becomes Haiti, and Louisiana is sold', 'The Civil Code: heir and enemy of the Revolution', 'Marengo to Tilsit: Napoleon defeats the coalitions', 'Britain, Trafalgar and the Continental System', 'The Grand Empire', 'The Revolution carried across Europe', 'Portugal and Spain: the Spanish Ulcer', '1812: the march to Moscow and back', 'Leipzig, Elba and Waterloo', 'Why Napoleon fell', 'The legacy of the French Revolution', 'Quick recall']
  },
  {
    slug: 'the-unification-of-italy', title: 'The Unification of Italy', from: 1796, to: 1871,
    when: '1796 to 1871', c: '#2f7a45',
    blurb: 'Told in date order: Napoleon’s Italy and the Congress of Vienna, the Carbonari and Young Italy, the failure of 1848, Cavour’s Piedmont and the war of 1859, Garibaldi’s Thousand, Venetia in 1866 and Rome in 1870, and the making of Italians.',
    parts: ['Italy: from ‘a geographical expression’ to a nation', 'Napoleon in Italy: new laws, new roads, a taste of unity', '1815: the old rulers return, and Austria keeps watch', 'Secret societies, risings and Young Italy', '1848: a reforming pope, risings everywhere, and war with Austria', 'The Roman Republic, and what 1848 taught', 'Cavour makes Piedmont a model state', 'The Crimean War: a seat among the great powers', 'Orsini’s bombs and the Compact of Plombières', '1859: Magenta, Solferino, and a sudden peace', 'Villafranca, and the central states vote to join', '1860: Garibaldi and the Thousand', 'Teano, and the Kingdom of Italy', '1866: Venetia, won through Prussia’s victory', '1870: Rome, the capital at last', 'Making Italians: the new kingdom and its problems', 'Quick recall']
  },
  {
    slug: 'the-unification-of-germany', title: 'The Unification of Germany', from: 1806, to: 1871,
    when: '1806 to 1871', c: '#36363c',
    blurb: 'Told in date order: Napoleon ends the Holy Roman Empire, the German Confederation, the Zollverein and the railways, the failure of 1848, Bismarck’s ‘blood and iron’ and his three wars, and the German Empire of 1871, with the two unifications compared.',
    parts: ['Germany: from hundreds of states to one empire', 'Napoleon ends the Holy Roman Empire', 'French ideas, French rule, and the War of Liberation', '1815: a confederation of princes, not of people', 'Metternich’s decrees, and the liberals’ answer', 'The Zollverein: one market before one state', 'Roads, railways, coal and iron', '1848: the Frankfurt Parliament offers a crown', 'After 1848: from ideals to Prussian power', 'The army crisis, and Bismarck’s ‘blood and iron’', '1864: the Danish War over Schleswig and Holstein', 'Gastein, and the isolation of Austria', '1866: the Seven Weeks War', 'What 1866 changed', 'France, the Spanish crown and the Ems telegram', '1870–71: Sedan, Paris and the Hall of Mirrors', 'The Paris Commune and the Treaty of Frankfurt', 'Why France lost and Prussia won', 'The German Empire, and a new balance in Europe', 'Italy and Germany: two unifications compared', 'Cavour and Bismarck compared', 'Quick recall']
  },
  {
    slug: 'the-first-world-war', title: 'The First World War', from: 1871, to: 1923, fileAt: 1914,
    when: '1871 to 1923', c: '#56652f',
    blurb: 'Told in date order: nationalism, Bismarck’s alliances, empires and the arms race, the crises from Morocco to the Balkan Wars, Sarajevo and the July crisis, the Western, Eastern and other fronts, the war at sea, Russia’s revolutions and America’s entry, the collapse of 1918, total war, and the new Europe it left behind.',
    parts: ['The First World War: ‘the war to end all wars’', 'Nationalism: a double-edged weapon', 'Bismarck’s web: keeping France alone', 'Empires, markets and a ‘place in the sun’', 'Peoples who wanted nations of their own', 'Two armed camps: the Triple Alliance and the Triple Entente', 'The Moroccan Crisis: Germany tests the Entente', 'The arms race: armies, conscription and the Dreadnought', 'The Bosnian Crisis: Austria takes Bosnia', 'The Agadir Crisis: a gunboat and a warning', 'The First Balkan War: the Ottomans driven out of Europe', 'The Second Balkan War: Serbia grows, Austria loses patience', 'Sarajevo, 28 June 1914: the spark', 'One week: how a local war became a world war', 'The world takes sides', 'War as celebration: ‘over by Christmas’', 'The Schlieffen Plan fails at the Marne', 'Deadlock: 400 miles of trenches', 'The Eastern Front: Tannenberg, Galicia and the fall of Serbia', 'Britain blockades Germany', 'A world war: colonies and their soldiers', 'Turkey joins the war, and Gallipoli', 'New weapons, no breakthrough', 'West Asia: the Arab revolt and the Sykes–Picot Agreement', 'Verdun: ‘bleed France white’', 'Jutland: the only great battle of the fleets', 'The Somme: the bloodiest day', 'Russia: defeats, hunger and the March Revolution', 'Unrestricted submarine warfare, and the convoys', 'America enters the war', '1917: Nivelle, Passchendaele and Cambrai', 'The Bolsheviks take power, and Brest-Litovsk', 'The Spring Offensive: Germany’s last throw', 'The Hundred Days, the armistices and the Kaiser’s fall', 'Why the Central Powers lost', 'A total war', 'New nations and fallen empires', 'Democracy, revolution and dictatorship', 'Women, money and society after the war', 'Five peace treaties and the League of Nations', 'The legacy of the First World War', 'Quick recall']
  },
  {
    slug: 'the-league-of-nations', title: 'The League of Nations', from: 1795, to: 1946, fileAt: 1920,
    when: '1795 to 1946', c: '#2e6da4',
    blurb: 'Told in date order: Kant’s league of peace, the Concert of Europe, the Red Cross and The Hague, the plans of the war years, the Covenant and how the League worked, its successes of the 1920s, Manchuria, Abyssinia and the other failures of the 1930s, why it failed, and the United Nations.',
    parts: ['The League of Nations: a parliament of the world', 'An old dream: Kant’s ‘league of peace’', 'The Concert of Europe: great powers meeting in congress', 'Henry Dunant, the Red Cross and the Geneva Convention', 'Parliaments and judges: the IPU and the Hague Conventions', '‘A League of Nations’: the war gives the idea a name', 'Statesmen draw up plans: Cecil, Wilson and Smuts', 'Paris, 1919: the Covenant of the League', 'Collective security: Articles 8, 10 and 16', 'The United States stays out', 'How the League worked: the Assembly', 'The Council: great powers and elected members', 'The Secretariat, the World Court and the ILO', 'Commissions and committees, and what became of them', 'Mandates: colonies held in trust', 'Workers, health and refugees', '1921: the Åland Islands, Upper Silesia and Albania', 'Corfu, 1923: a great power defies the League', '1925: Greece and Bulgaria, and Mosul', 'Germany joins: Geneva at the centre of the world', 'Against slavery', 'Manchuria, 1931: the first great test', 'The World Disarmament Conference', 'The Chaco War: Bolivia against Paraguay', 'Leticia: the first peacekeepers', '1934: the League at its largest', 'The Saar: governed by the League, decided by a vote', 'Abyssinia, 1935: Mussolini’s war', 'Sanctions without teeth', 'The Spanish Civil War', '1937: Japan’s war on China', 'An empty Council: 1937 to 1940', 'Why the League failed: a League of victors', 'Why the League failed: unanimity, and the great powers missing', 'Why the League failed: a Covenant without teeth', 'Why the League failed: the Depression and the dictators', 'From the League to the United Nations', 'Quick recall']
  }
].sort((a, b) => (a.fileAt ?? a.from) - (b.fileAt ?? b.from));

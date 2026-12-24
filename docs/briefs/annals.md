# Annals: briefs

Each brief below names the sheets of one group, the question that each answers, and what must stay open. The facts themselves live in `sources/<group>/`, each with its chapter, and are not repeated here.

<a id="coldfire"></a>
## The Coldfire Trilogy

**Works** `nightborn-coldfire-rising`, `dominion`, `black-sun-rising`, `when-true-night-falls`, `crown-of-shadows` · **Sheet** `coldfire`, `coldfire-bond`, `coldfire-longmonth`, `coldfire-forest`, `coldfire-genealogy`, `coldfire-east`, `coldfire-timeline`, `coldfire-phase`, `coldfire-camp` redrawn · **Form** cutaway · **Order** B · **Size** L

### The picture

Nine sheets, one question each. None repeats what another tells.

| Sheet | Question | What one sees |
| --- | --- | --- |
| `coldfire` | What draws all the power of the West, and every traveler sooner or later, to the Forbidden Forest? | A dark land under pale threads of power. They all bend north and run together into one black wood, a sun that drinks light. |
| `coldfire-bond` | How do a priest and a murderer come to save each other again and again, and what does each of them pay for it? | One long black hill, from night at its foot to day at its top. The same two figures climb it, and each time one hauls the other. |
| `coldfire-longmonth` | What does Tarrant do with the one month that Damien wins for him in Hell? | A pit at one end, a burning mountain at the other, and one narrow road by night between them. |
| `coldfire-forest` | What lies under the roof of the Forbidden Forest, and does the Hunter rule it or does it rule him? | A wood cut open like a chest that still has its lid, with a castle of black glass in the middle. |
| `coldfire-genealogy` | Who are the children of Gerald Tarrant, and which of them does he let live? | An old tree that has been cut back again and again, with one green shoot, before a tree of many colors. |
| `coldfire-east` | What is wrong with the land that looks like the Prophet’s dream come true? | A woman in white as tall as a mountain, and in the water at her feet another face. |
| `coldfire-timeline` | What has been given up for power on Erna, and what did each gift buy? | A line of fires that goes away over a dark plain into twelve hundred years. |
| `coldfire-phase` | What are the four kinds of fae, which of them must be feared, and when? | One street cut open, with the hours passing along it from noon to three minutes of true night. |
| `coldfire-camp` | What is killing the settlers of the first camp, and where does it come from? | A ring of lamps on a huge dark plain, and over it the things that rise out of the sleepers. |

**Why these.** On Erna whatever people fear takes a shape, and whatever they give up buys power. Every sheet shows one of these two at work.

### Composition

One cast of figures in `tools/generators/coldfire/cast.js` and one palette in `common.js` hold the nine together. Damien stands in warm light, and Tarrant has cold blue light on his face. The fae has the same four colors on every sheet. The two volumes about the first settlers have a sheet and the first fires of the line, so that nobody has to begin with them.

### What must be on it

- All five volumes, each on a sheet that a reader of that volume alone can follow.
- Damien, Tarrant, Ciani, Senzei, Hesseth, Jenseny, the Patriarch, Andrys and Narilka, Amoril, Karril and Calesta, each as the books dress them.
- The Forest, the rakhlands, Jaggonath, Mercia, the Black Lands and Mount Shaitan.
- The four kinds of fae, and what each of them does.
- What only one person claims, with that person’s name.

### Words

Captions are short and in the present tense. A date stands on a sheet only where a page gives it. A note does not give away in an early volume what a later one shows.

### Sources

| Source | Use it for |
| --- | --- |
| C. S. Friedman, *Black Sun Rising*, *When True Night Falls* and *Crown of Shadows* (DAW Books, 1991, 1993 and 1995) | Everything about Damien and Tarrant, by chapter |
| C. S. Friedman, *Nightborn: Coldfire Rising*, with *Dominion* (DAW Books, 2023) | The first settlers, and the year 613, by chapter |

### Traps

- The volumes do not agree on how many settlers landed or how far away the Earth is. Give each number with its volume.
- The author’s notes outside the books give years to the Revival and to the schism. No volume does, so no sheet does.
- Nobody can say whether the stranger on the Black Ridge is Tarrant. Draw an outline.
- The seven Survivors have no names, and all of them are men.
- No page gives a scale for the lands. Positions on the maps are guesses, and the maps say so.
- Everybody on the sheets is dressed, and nothing is gory. The books are cruel enough in words.

### Done when

- A passer-by can say in one sentence what each sheet is about, and a reader of the books finds in each something not seen before.
- Every place, person and event has a note and a chapter, and what the books leave open looks open.
- Someone who drew none of the sheets has accepted each one, and `node tools/check-verdicts.js` says so for the group.
- `node tools/check-sources.js` and `node tools/review.js` report nothing that must be fixed.

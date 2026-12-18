# British fiction: briefs

Eleven groups, nineteen books, all in the public domain. Every contents table below was checked against the Project Gutenberg text named in the brief, unless an item is marked *check*.

<a id="great-expectations"></a>
## Great Expectations

**Works** `great-expectations` · **Sheet** `great-expectations` new · **Form** map · **Order** A · **Size** L

### The picture

One river drawn twice, one strip above the other. The upper strip is London, from Hammersmith to Greenwich, where Pip learns to be a gentleman. The lower strip is the same Thames running on to the sea, past the marsh where he fed a convict. Magwitch comes up the river to see what his money has made, and the boat that should carry him to safety goes back down it, past the marshes, into the path of a steamer.

**Why this one.** The book begins and ends its danger on one reach of water. Pip believes that his fortune comes from the bride in the brick house. It comes from the man on the mud. A map shows the two places only a few miles apart, on the same marsh road, and shows the river that joins them to the Temple stairs. The bride’s house gets its own sheet, below.

**What there is now.** No sheet. `data/plates/britain.json` has 50 places and 70 dated scenes for this book, with chapters. The ledger proposed in the reading note is not to be used.

### Composition

Chart `land`, with `"panels": { "y": [430] }`. Real ground in both strips, each with its own scale bar. Write “Scales differ” under the title. North is up in both.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Upper strip, London | 14, 14, 1372, 416 | The Thames in three great bends, streets only round the places used, parks as quiet green. |
| Lower strip, to the sea | 14, 430, 1372, 516 | The Thames widening from 25 units to over 100 at the right edge. Kent below it, Essex above it. |
| Title box | 60, 770, 360, 150 | “The Thames”, “Great Expectations”, “Charles Dickens”, “Scales differ”. It stands on the chalk hills of Kent, which the book passes over. |
| Compass | 500, 850 | Small, in the same empty hills. |

Place things by longitude and latitude with these two rules, then check each against the coast in the kit:

- Upper strip: x = 14 + (longitude + 0.245) × 5277, y = 14 + (51.5247 − latitude) × 8462.
- Lower strip: x = 14 + (longitude − 0.030) × 2195, y = 430 + (51.522 − latitude) × 3534.

The widest, darkest water and the most drawing are at the lower right. Make the marsh there the richest part of the map: dykes, sluices, gates, banks, mud outside the sea wall. Let the hills south of the Dover road and the fields of Essex stay plain. Use one strong colour, the orange of fire, for five things only: the forge, the torches on the marsh, the limekiln, the gun at Walworth and the lamp in the window of the Ship. The eye enters at the hulk, climbs to London with Pip and comes back down with the boat.

### What must be on it

Checked in the text (Project Gutenberg 1400). “Guess” means that the book gives no fixed spot.

**Upper strip**

| Place | At (x, y) | Draw and say | Chapter |
| --- | --- | --- | --- |
| Little Britain | 791, 79 | Jaggers’s office, “just out of Smithfield”. Main place. Label above. | 20 |
| Newgate | 769, 90 | Blank wall. Pip is shown round it the day he meets Estella. | 20, 32 |
| Cross Keys, Wood Street | 809, 86 | Coach sign. Label to the right. | 20 |
| Barnard’s Inn | 727, 73 | Pip and Herbert’s first rooms, top floor. Label to the left. | 21 |
| Gerrard Street | 615, 124 | Jaggers’s house, south side, Soho. Molly’s wrists. | 26 |
| The Hummums | 660, 117 | Covent Garden. Pip hides here on the night of “Don’t go home”. | 45 |
| Garden-court, the Temple | 721, 130 | Main place. A tall last house by the river, one lit window at the top. | 39 |
| Temple stairs | 724, 140 | Pip’s boat. The escape starts here at half past eight. | 46, 54 |
| Old London Bridge | 843, 154 | Many narrow arches, to be shot with the tide. | 46, 54 |
| Walworth, the Castle | 829, 309 | Wemmick’s tiny house with drawbridge, flagstaff and gun. Main place. | 25, 37 |
| The waterside theatre | 905, 140, guess | Wopsle sees a man sitting behind Pip “like a ghost”. | 47 |
| Mill Pond Bank | 1135, 262, guess | Three storeys of bow window. The book says only “between Limehouse and Greenwich”. Main place. | 46, 54 |
| The Pockets’ house, Hammersmith | 131, 280 | A house by the river, two boats. | 22, 23 |
| To Richmond, ten miles | 24, 400, at the edge | An arrow off the sheet. Estella’s house near the Green. | 33, 38 |

**Lower strip**

| Place | At (x, y) | Draw and say | Chapter |
| --- | --- | --- | --- |
| Gravesend | 757, 714 | The floating Custom House, two emigrant ships, a troop transport at anchor. | 54 |
| The Halfway House | 640, 800, guess | On the Dover road. Pip gets down here and walks, to enter the town unseen. | 49 |
| The market town | 1049, 896 | Cathedral tower, castle. The book never names it. Dickens’s model is Rochester. Main place. | 8, 19, 49 |
| Miss Havisham’s house | 1056, 910 | A dark roof beside the town. Join it by a note to the second sheet. | 8 |
| The village and the forge | 1135, 712, guess | A few roofs among alders and pollards, the forge with its orange light, the Three Jolly Bargemen. Four miles from the town. Main place. | 1, 2, 10 |
| The finger-post | 1112, 742, guess | Where Pip cries and says goodbye. | 19 |
| The churchyard | 1104, 666 | Small church, nettles, two stones and five little lozenges. A mile or more from the village. The model is Cooling. Main place. | 1 |
| The old Battery | 1122, 594, guess | A mound and an old gun. | 3 |
| Beacon and gibbet | 1072, 584 and 1096, 580, guess | The only two upright things on the river’s edge. | 1 |
| The ditch | 1172, 606, guess | East of the Battery. The two convicts fight and are taken. | 5 |
| The hulk | 1180, 556, guess | A black ship with no masts, chained, “like a wicked Noah’s ark”. Main place. | 5 |
| The limekiln and sluice-house | 992, 616, guess | Orange smoke, a small stone-quarry, a broken sluice. Miles from the Battery and on the far side from home. | 53 |
| Last green barge and squat lighthouse on piles | 880, 600, guess | They rest here among slimy stones and eat. | 54 |
| The Ship | 1262, 590, guess | A lone inn, a stone causeway, one lit window. | 54 |
| Interception | 1318, 548, guess | The Hamburg steamer, a four-oared galley, an upturned boat. Main place. | 54 |
| Towards the Nore | 1372, 620 | Italic, off the edge. | 54 |

Water labels: “Thames” along the river in both strips, “The Pool” from 900 to 1100 in the upper strip, “the long reaches below Gravesend” in the lower one. Land labels: “KENT” and “ESSEX” at 24. Draw the Dover road from the upper strip’s south-east corner, over Shooter’s Hill, by Gravesend to the town.

**Hours of the escape**, set small along the lower river: “8.30, high water”, “9, the ebb begins”, “off Gravesend with the tide”, “3, the tide turns”, “dark, four or five miles more”, “next day 1.30, smoke”.

### Journeys

One volume, “Great Expectations”. Seven routes.

| Route | Stops | Chapters |
| --- | --- | --- |
| Pip, two days on the marsh | The forge → Churchyard → The forge → The old Battery → The forge → Churchyard → The ditch → The hulk | 1–6 |
| Pip, off to be a gentleman | The forge → Finger-post → Market town → Cross Keys → Little Britain → Barnard’s Inn → Hammersmith | 19–22 |
| Magwitch, first time | The hulk → Churchyard → The old Battery → The ditch → The hulk | 1–5 |
| Magwitch, second time | Garden-court → Mill Pond Bank → Gravesend → The Ship → Interception. Open with a break: he lands at Portsmouth, off the sheet. | 39–46, 54 |
| The rowers: Pip, Herbert, Startop | Temple stairs → Old London Bridge → Mill Pond Bank → Gravesend → last green barge → The Ship → Interception | 54 |
| Pip, the letter from Orlick | Garden-court → Market town → Limekiln and sluice-house → Market town → Garden-court | 52–53 |
| Compeyson | The ditch → The hulk, then a break of many years → The waterside theatre → Interception | 5, 47, 54 |

Regions for the menu: “Round Little Britain”, “The Pool”, “The marshes”, “The long reaches”, “The market town”.

### Words

- Name: “The Thames”. Title box as above.
- Sheet note: “The river is real and each strip is to scale. Dickens never names the village or the town. Cooling and Rochester are the places he had in mind, and the sheet puts them there. The kiln, the Battery, the hulk and the inn stand where his words allow. The two men row all day with the tide, rest at the Ship, and are caught the next afternoon.”
- A note for the hulk: “A prison ship lies just off the mud, without masts, held by rusty chains. Magwitch gets ashore from it with an iron on his leg. The next night, Christmas, he is rowed back by torchlight, and Pip watches from the bank.”
- A note for Mill Pond Bank: “Mrs Whimple lets the top floor. Herbert’s Clara lives below with her father, who roars and bangs on the floor. Magwitch stands at the window and draws the blind when Pip rows by.”
- Captions: “Don’t go home”, “The tide turns”, “Five little stones”, “Compeyson drowns here”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 1400](https://www.gutenberg.org/cache/epub/1400/pg1400.txt), 1867 edition | Everything. Chapter 54 gives the whole escape with its hours. |
| [Medway Council on Restoration House](https://www.medway.gov.uk/directory_record/503/restoration_house) | The model for the house, after Dickens’s friend Forster. |
| [CAMRA on the Ship and Lobster](https://camra.org.uk/pubs/ship-lobster-gravesend-175147) | A local claim to be the Ship. Use it only to see that the claim exists. |
| Natural Earth or OpenStreetMap for the coast, with its licence line | The banks. The estuary wall has changed, so keep the shore simple. |

### Traps

- Pip’s fortune does not come from Miss Havisham. No route may say that it does.
- The convicts caught in chapter 5 and the limekiln of chapter 53 are in different parts of the marsh. The text says that they are miles apart and that Pip walks with his back to the hulks.
- The inn in chapter 54 is far below Gravesend, after a day’s rowing and four or five miles in the dark. The pub that claims the honour stands almost at Gravesend. Keep the guess and say so.
- Magwitch goes under with Compeyson, frees himself and comes up hurt. He dies later, in the prison infirmary (56). Compeyson’s body is found later, miles away (55).
- It is two steamers, Hamburg first and Rotterdam behind.
- Wemmick works in Little Britain and lives at Walworth. Do not put the Castle in the City.
- The London of the story is before the railways. No railway lines, no Embankment, no Tower Bridge.

### Done when

- The same river can be followed with a finger from Hammersmith to the hulk, across the two strips.
- The lower right is the darkest and fullest part of the sheet.
- The forge, the churchyard, the Battery and the hulk can each be read without zooming.
- Choosing “The rowers” lights both strips.
- Orange appears in five places and nowhere else.
- Every guessed place is an estimate, with a dashed badge.

### Second sheet: Satis House

**Works** `great-expectations` · **Sheet** `satis-house` new · **Form** cutaway · **Order** A · **Size** M

#### The picture

Miss Havisham’s house, cut open from the barred gate to the garden wall, with every clock at twenty minutes to nine. Underneath it, the same plot of ground many years on: no house, no brewery, only the wall of the old garden, mist and two people walking away. Everything above is the yellow of old satin. One figure is on fire.

**Why a sheet of its own.** Pip first comes here as a small boy and is still here on the book’s last page. Each visit changes what he thinks he is. The rooms stay exactly the same, which is why one drawing can hold all the visits.

#### Composition

Main ground line at y = 720. The order of the yards is the book’s. How far apart they stand is a guess.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 40, 40, 300, 130 | “Satis House”, “Great Expectations”, “Charles Dickens”. |
| Gate and front courtyard | 30, 540, 230, 180 | Barred gate, paving with grass in every crack. |
| The house | 270, 190, 570, 530 | Old brick, two floors and a roof, some windows bricked up, bars on the rest. |
| Cellars | 300, 720, 500, 60 | Barrels. “Enough strong beer to drown the Manor House.” |
| Back yard and detached house | 850, 470, 160, 250 | Two small floors, a clock on the outside wall. |
| The brewery | 1020, 330, 200, 390 | One lofty room, a gallery high up, iron stairs, a great beam. |
| The garden | 1230, 560, 156, 160 | Old wall, weeds, broken frames. |
| The ground, later | 14, 800, 1372, 146 | A low strip of mist under a rising moon, a rough fence, green mounds, the garden wall under the garden above. |

The table with the cake is the longest thing in the house and sits in its middle. Windows give no daylight upstairs: light comes only from candles and the fire. The strong colour is the orange of Miss Havisham’s burning dress, seen at the hearth of the long room and nowhere else. The eye goes to the flame, along the table, across the landing to the dressing-table, then down the stairs to the gate.

#### What must be on it

| Room or thing | Draw | Chapter |
| --- | --- | --- |
| Front entrance | Two chains across it, outside. Visitors use a side door. | 8 |
| Porter’s room, just inside the side door | Orlick, keys on the wall, a patchwork bed, a gun over the chimney-piece | 29 |
| Dark passage and stairs | Estella with one candle, Pip behind her | 8 |
| Stairs | Jaggers coming down as Pip goes up | 11 |
| Dressing-room, first floor left | Draped table, gilded looking-glass, half-packed trunks, Miss Havisham in white gone yellow, one shoe on and one on the table. Two children playing cards. | 8 |
| Landing | A light garden-chair on wheels | 12 |
| The long room, first floor right | Shut out from the day. Long table, black heap that was the bride-cake, cobwebs, spiders, beetles on the hearth, mice. Miss Havisham pointing with her stick. At the hearth the same figure in flames, Pip with his coat. | 11, 49 |
| Detached house, ground floor | Low gloomy room, three ladies and a gentleman waiting for her money, snow at the window | 11 |
| Detached house, upper floor | Pip awake in bed. He sees her walk with a bare candle across the yard, in the passage. | 38 |
| Brewery floor | Cold coppers, a figure in yellow white hanging from the beam by the neck, drawn as a faint outline. It is Pip’s fancy. | 8, 49 |
| Brewery gallery | Estella going out high up “into the sky” | 8 |
| Yard | Empty casks, Estella walking on them, a dovecote blown crooked on its pole | 8 |
| Garden | Pip and Herbert fight, a bottle of water and a sponge by the wall. Broken cucumber frames. | 11 |
| The ground, later | A gate in a rough fence, a bench, Pip and Estella leaving in moonlit mist | 59 |

Clocks at 8.40: her watch, the clock in the dressing-room, the clock on the detached house. Draw all three so that the hands can be read when enlarged.

#### Journeys

One volume. Routes by visit, so that the reader can compare them: “First visit, beggar my neighbour” (8), “Her birthday” (11), “Thanking the wrong person” (19), “Estella back from abroad” (29), “The night walk”, for Miss Havisham (38), “The last visit” (49), “The empty ground” (59). Each runs from the gate through the rooms in the table and back.

#### Words

- Name: “Satis House”.
- Sheet note: “The rooms, the yards and what stands in them are Dickens’s. He says that the dressing-room and the long room face each other across a landing, that the brewery is at the side with a lane to it, and that the garden lies behind. The distances are a guess. Below is the same ground years later, when only the garden wall is left.”
- A note for the table: “The wedding breakfast was laid on the day that Compeyson’s letter came. Nothing has been moved since. Miss Havisham says that she will lie here when she is dead, and after the fire the surgeon has her bed put on it.”
- Captions: “Twenty minutes to nine”, “Her name is Estella”, “It is only his fancy”, “There was no house now”.

#### Sources

[Project Gutenberg 1400](https://www.gutenberg.org/cache/epub/1400/pg1400.txt), chapters 8, 11, 12, 13, 19, 22, 29, 38, 44, 49 and 59. Nothing else. Do not copy Restoration House in Rochester or any film set.

#### Traps

- The fire is in the long room, not in the dressing-room. Pip pulls the cloth off the table, cake and all, to smother it.
- She dies later of shock, and not in the flames.
- The house does not burn down. It is sold for old building materials and pulled down (57, 58).
- The hanging figure never existed. Keep it an outline.
- She has one shoe on and one on the table. She is not barefoot and her dress is not black.

#### Done when

- The long table is what you see first, and the flame second.
- All three clocks say 8.40.
- The garden wall above and the garden wall below line up.
- Pip can be found in at least six rooms.
- Cover the title: the cake and the bride name the book.

<a id="jane-eyre"></a>
## Jane Eyre

**Works** `jane-eyre` · **Sheet** `jane-eyre` new · **Form** cutaway · **Order** A · **Size** L

### The picture

Five houses in a row, cut open, in the order in which Jane lives in them: Gateshead, Lowood, Thornfield, Moor House, Ferndean. Thornfield stands in the middle and is twice the size of the others, three storeys and a roof, with a locked room on the third. A single road runs under all five, and Jane walks it from left to right. The only leg she walks with nothing is the one between Thornfield and Moor House.

**Why this one.** Each part of the novel is a house, each house has one room that decides things, and in each room somebody is shut in or let out. A map cannot show this, because Brontë blanks out the county names. Five seconds with the sheet should tell you that the biggest house has someone hidden at the top.

**What there is now.** No sheet. The register has 76 dated events, 21 places and 34 relations in `data/plates/britain.json`, read from the Gutenberg text. The proposals in the reading note (a ledger, a transect) are not to be used.

### Composition

Ground line at y = 690 across the whole sheet. Above it the houses, below it the road and the land that each house stands on.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Gateshead | 30, 330, 220, 360 | Two floors. The red-room is upstairs and is the only strong red on the sheet. |
| Lowood | 270, 400, 210, 290 | Long and low, behind a wall taller than a girl. |
| Thornfield | 500, 110, 430, 580 | Three storeys, attic, flat roof with battlements. |
| Moor House | 950, 450, 200, 240 | Small, low roof, firs all leaning one way. |
| Ferndean | 1170, 420, 200, 270 | Dark, trees close on both sides and above the roof. |
| The road | 14, 690, 1372, 170 | Runs under every house, with a milestone between each pair. |
| Title box | 40, 40, 330, 130 | “Jane Eyre”, “Charlotte Brontë”, “Five houses, in the order she lives in them”. |

Sky: cold grey at Gateshead and Lowood, low red evening behind Thornfield, flat white over the moor, green dusk at Ferndean. Rooms are pale, so the figures read. Red is kept for the red-room, the fire in Rochester’s bed and the flames on the roof. Jane wears the same plain dark dress in every room, and a reader can find her by it.

The eye enters at the red-room, climbs to the locked room at the top of Thornfield, drops to the road, and ends at the two figures at Ferndean.

### What must be on it

Every item has been checked in the text (Project Gutenberg 1260).

**Gateshead** (ch. 1–4, and again 21–22)

| Room or thing | Draw | Where in the book |
| --- | --- | --- |
| Window-seat | Jane, ten, cross-legged behind a scarlet curtain with a book of birds | 1 |
| Red-room | Square, large. Mahogany bed, red curtains, white chair, a looking-glass between two windows. Jane alone, door locked. | 2 |
| Nursery | Bessie, a doll, a small fire | 4 |
| Mrs Reed’s bedroom | The same house eight years on. Mrs Reed in bed, Jane beside her, grown up. Draw it faintly and label it “The first of May, eight years on”. | 21 |

**Lowood** (ch. 5–10)

| Room or thing | Draw | Where |
| --- | --- | --- |
| Schoolroom | Benches of girls in brown, about eighty in the book, so a block of small heads. Jane standing on a stool. | 5, 7 |
| Miss Temple’s room | Fire, seed-cake, Helen and Jane | 8 |
| Miss Temple’s room, at night | Helen’s crib. Jane asleep beside her. | 9 |
| Garden | High wall, covered verandah, small beds with owners | 5 |
| Beyond the wall | A grey stone: “Resurgam” | 9 |

**Thornfield** (ch. 11–27)

| Level | Draw | Where |
| --- | --- | --- |
| Roof | Flat leads, battlements, a trap-door. Rooks level with it. Bertha on the roof with flames behind her, drawn as a pale ghost of the later night. | 11, 12, 36 |
| Third storey | A long low passage with two rows of small black doors. The tapestried room with the great cabinet (twelve apostles). Behind a hanging, a room without a window, a fire behind a high guard, Grace Poole at the fire and a figure in the dark. | 11, 20, 26 |
| Second floor, the gallery | Rochester’s door and Jane’s door. His bed curtains burning, Jane with a jug. In Jane’s closet the wedding dress, and the veil in two pieces on the floor. | 15, 25 |
| Ground floor | Hall. Drawing-room with guests and the curtain recess where Jane sits. Mrs Fairfax’s small room with Adèle. | 13, 17 |
| Orchard, right of the house | A horse-chestnut split down the middle | 23 |
| Left of the house | A lane, a stile, a horse down on ice | 12 |

**Moor House**, also called Marsh End (ch. 28–35)

| Room or thing | Draw | Where |
| --- | --- | --- |
| Kitchen | Hannah, a bright fire, Diana and Mary with a dictionary. Jane outside, looking in at the low window. | 28 |
| Parlour | St. John at a book, Jane with a grammar | 34 |
| Outside | An avenue of old firs, aslant from the wind | 30 |
| Further along the road | The village school at Morton, one room | 31 |

**Ferndean** (ch. 37)

| Room or thing | Draw | Where |
| --- | --- | --- |
| The wood | Iron gates between granite pillars, a grassy track, branches meeting over it | 37 |
| Parlour | A low fire, the old dog, Rochester leaning on the mantelpiece, Jane with a tray and a glass of water | 37 |

**The road.** Milestones with what the book says: none between Gateshead and Lowood, where the book only says that the day seemed endless (5); “a hundred miles” between Gateshead and Thornfield (21); “two days by coach, all her money” from Thornfield to a whitewashed pillar where four roads meet, Whitcross (28); “thirty miles” from Thornfield to Ferndean (36).

### Journeys

One volume, “Jane Eyre”. Five routes.

| Route | Stops | Chapters |
| --- | --- | --- |
| Jane, the five houses | Window-seat → Red-room → Nursery → Schoolroom → Miss Temple’s room → Mrs Fairfax’s room → The gallery → The orchard → Whitcross → Kitchen at Moor House → Morton school → Parlour at Moor House → Thornfield in ruins → Parlour at Ferndean | 1–37 |
| Jane, back to Gateshead | The gallery → Mrs Reed’s bedroom → The stile | 21–22 |
| Jane, one night on the third storey | Her bedroom → The tapestried room → The orchard | 20 |
| Bertha, let out at night | Locked room → Rochester’s bedroom → Locked room → The tapestried room → Jane’s closet → The roof | 15, 20, 25, 36 |
| Rochester | Hay Lane → Rochester’s bedroom → The orchard → Locked room → The roof → Parlour at Ferndean | 12, 15, 23, 26, 36, 37 |

Regions for the menu: the five houses, and “The third storey”, framed tight.

### Words

- Name: “Five Houses”. Title box as above.
- Sheet note: “Jane lives in five houses. The rooms and what stands in them are Brontë’s. How the rooms join is a guess, and the houses are not to one scale. The road is drawn straight, because the book hides the names of the counties.”
- A note in the right tone, for the red-room: “Her uncle died here nine years before. Jane is locked in for hitting back at John Reed. She sees a light move on the wall, screams, and is pushed back inside.”
- Captions on the sheet: “The red-room”, “No window”, “The veil, torn in two”, “Four roads meet”, “Thirty miles”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 1260](https://www.gutenberg.org/cache/epub/1260/pg1260.txt), third edition | Everything. Chapters are numbered 1 to 38. Search for each noun in the tables above. |
| `data/plates/britain.json`, entry `jane-eyre` | Dates and relations, already tied to chapters |

Nothing else is needed. Do not use film sets or photographs of houses said to have inspired Thornfield. Leave Haddon Hall and North Lees out.

### Traps

- Thornfield has three storeys, with attics above and a flat roof reached by a ladder. The locked room opens off the tapestried room on the *third* storey. It is not in the attic, whatever films do.
- Bertha tears the veil in Jane’s bedroom two nights before the wedding and leaves it on the floor (25). She has already bitten and stabbed Mason (20).
- Rochester’s fire (15) and the fire that destroys the house (36) are different nights. Show the second only on the roof, as a pale afterimage.
- Moor House and Marsh End are one house. Whitcross is a signpost and not a village.
- Helen Burns dies in Miss Temple’s room, of consumption, while typhus is in the school.
- Adèle is Rochester’s ward. The book does not settle that he is her father.

### Done when

- Cover the title: anyone who has read the book names it from the third storey alone.
- Thornfield is the largest thing on the sheet, and red appears in three places only.
- Jane can be found in every house by her dress.
- Choosing “Bertha, let out at night” lights a path inside one house.
- All 25 rooms and things above are drawn, each with a note and a chapter.

<a id="middlemarch"></a>
## Middlemarch

**Works** `middlemarch` · **Sheet** `middlemarch` new · **Form** family tree · **Order** A · **Size** L

### The picture

The county above, the town below, and one hidden marriage that ties them together. In the upper half stand the Brookes, the Chettams, Casaubon and Will Ladislaw. In the lower half stand the Vincys, the Garths, the Featherstones and Lydgate. One man belongs to both, the banker Bulstrode. His first wife was Will’s grandmother, and the money that made him should have gone to Will’s mother.

**Why this one.** Everybody in the book turns out to be somebody’s cousin, heir or creditor, and Eliot lets us find it out slowly. A reader who has just finished it wants to see the whole web at once. Three wills and a lie decide who marries whom. A plan of the town could not show that, because Eliot never lays the town out.

**What there is now.** No sheet. `data/plates/britain.json` has 58 dated scenes and 26 relations, checked against the text. Leave the bars and debt columns of the reading note alone.

### Composition

Chart `genealogy`. Two wide bands, one above the other, with a clear gap between them. Time runs down inside each band.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 40, 30, 270, 96 | “Middlemarch”, “George Eliot”, “The county and the town”. |
| Upper band, “The county” | 24, 84, 1352, 364 | Tint pale green. Rows at y = 120, 220, 325, 415. The title box covers its empty corner. |
| Lower band, “The town” | 24, 456, 1352, 440 | Tint pale brick. Rows at y = 478, 560, 665, 760, 850. |
| Key | 24, 906, 1352, 34 | Families at the left, kinds of line at the right. |

Dorothea is a little left of the middle of the upper band, with her two husbands on either side of her: Casaubon above, Will to the right. Bulstrode stands at x = 1060, under his first wife and directly above his second, so that his two marriages make one long vertical line from the county to the town. Draw that line heavier than any other and give it the strong colour, a dark violet. Nothing else is violet.

Seven quiet family colours: Brooke, Chettam, Casaubon and Ladislaw, Dunkirk and Bulstrode, Vincy and Lydgate, Featherstone, Garth. Cards 34 high. Main people are larger and have `major`: Dorothea, Casaubon, Will, Bulstrode, Rosamond, Lydgate, Fred, Mary, Peter Featherstone, Caleb Garth.

### What must be on it

Centres are given as x, y. Checked in the text (Project Gutenberg 145).

| Row | People, left to right, with the second line of the card |
| --- | --- |
| Upper 1, y = 120 | Casaubon’s mother, “the younger sister” at 400 · Aunt Julia, “disowned for marrying” at 540 · Mr Ladislaw, “Polish refugee” at 690 · Mr Dunkirk, “pawnbroker, Highbury” at 880 · Mrs Dunkirk, “a rich widow” at 1060 |
| Upper 2, y = 220 | Dowager Lady Chettam at 90 · The sisters’ parents, “dead” at 225 · Mr Brooke, “of Tipton Grange” at 345 · Edward Casaubon, “of Lowick Manor” at 470 · Will’s father, “a musician, died young” at 615 · Sarah Dunkirk, “ran away to the stage” at 800 · Nicholas Bulstrode, “the banker” at 1060 · John Raffles, “paid to keep quiet” at 1230 |
| Upper 3, y = 325 | Sir James Chettam, “of Freshitt Hall” at 90 · Celia Brooke at 215 · Dorothea Brooke at 390 · Will Ladislaw at 690 |
| Upper 4, y = 415 | Arthur Chettam at 90 · “A small row of cousins” at 215 · Dorothea’s son, “inherits Tipton” at 475 · A second child at 600 |
| Lower 1, y = 478 | One card at 490: Solomon, Jonah, Jane Waule, Martha Cranch, “the waiting relations” |
| Lower 2, y = 560 | Susan Garth at 90 · Caleb Garth, “land agent” at 215 · Caleb’s sister, “first wife” at 355 · Peter Featherstone, “of Stone Court” at 490 · Lucy’s sister, “second wife” at 625 · Lucy Vincy, “an innkeeper’s daughter” at 765 · Walter Vincy, “mayor” at 905 · Harriet Bulstrode at 1060 · Sir Godwin Lydgate, “baronet” at 1310 |
| Lower 3, y = 665 | Joshua Rigg, “gets the land” at 490 · Kate and Ellen Bulstrode at 1060 · Captain Lydgate at 1310 |
| Lower 4, y = 760 | Christy and Alfred at 75 · Jim, Ben and Letty at 200 · Mary Garth at 340 · Fred Vincy at 640 · Bob and Louisa at 775 · Rosamond Vincy at 910 · Tertius Lydgate, “surgeon” at 1085 |
| Lower 5, y = 850 | Three boys, “real Vincys, all but one” at 490 · A baby, “lost” at 900 · Four children at 1020 · An elderly rich physician, “second husband” at 1180 |

The joke at the centre of the lower band is deliberate. Rigg, who gets the land that Fred expected, stands exactly above the sign that marries Fred to Mary.

### Links

| Link | Kind | Where in the book |
| --- | --- | --- |
| Casaubon’s mother and Aunt Julia | sisters | 9 |
| Julia and Mr Ladislaw → Will’s father | marriage, child | 9, 37 |
| Will’s father and Sarah Dunkirk → Will | marriage, child | 37, 60, 61 |
| Mr and Mrs Dunkirk → Sarah | marriage, child. A son also died. | 61 |
| Mrs Dunkirk and Bulstrode | marriage, violet, secret | 61 |
| Bulstrode and Harriet Vincy → Kate, Ellen | marriage, children | 11, 31, 74 |
| Raffles to Bulstrode | knows the secret. Dashed, label “blackmail”. | 53, 61 |
| Raffles to Rigg | stepfather, dashed. Run it from Raffles down to y = 512, left to x = 557, down to Rigg. | 41 |
| Dorothea and Casaubon | first marriage, no children | 10 |
| Dorothea and Will → a son, a second child | second marriage | Finale |
| Sir James and Celia → Arthur and others | marriage | 29, 50, Finale |
| Peter Featherstone to his two wives | two marriages, no children | 11, 23 |
| Peter Featherstone to Rigg | father outside marriage. Use `inferred`: the relations say it, the book lets it stand. | 35, 40, 41 |
| Caleb to the first wife, Lucy to the second | brother and sister, sisters | 11, 23 |
| Caleb and Susan → Christy, Mary, Alfred, Jim, Ben, Letty | children. Mary is the eldest. | 24, 40 |
| Walter and Lucy → Fred, Rosamond, Bob, Louisa | children | 11, 16, 57 |
| Walter and Harriet | brother and sister | 13 |
| Fred and Mary → three boys | marriage | Finale |
| Rosamond and Lydgate → a baby lost, four children | marriage | 36, 58, Finale |
| Rosamond and the physician | second marriage | Finale |
| Sir Godwin → Captain Lydgate, and uncle of Lydgate | son, uncle | 36, 58, 65 |

Three annotations, under 40 words each:

| Box | Words |
| --- | --- |
| The codicil, 790, 285, 235, 100 | “Casaubon leaves Dorothea everything, and takes it away again if she marries Will Ladislaw. Nobody had thought of it until he forbade it. She marries Will and loses Lowick.” (50, Finale) |
| What Bulstrode hid, 1120, 285, 250, 110 | “Mrs Dunkirk asked for her lost daughter before she would marry him. He had found Sarah and paid Raffles to say nothing. The whole fortune came to him.” (61) |
| Two wills, 40, 815, 330, 76 | “Featherstone’s first will gave Fred ten thousand pounds. The second gave everything to Rigg. On his last night he offered Mary money to help him burn one.” (33, 35) |

### Journeys

One volume, “Middlemarch”. Money walks from person to person. These six routes are the second reason for the sheet.

| Route | Stops | Chapters |
| --- | --- | --- |
| Fred’s bill | Fred → Caleb → Susan → Mary | 23–25 |
| Stone Court | Peter Featherstone → Rigg → Bulstrode → Fred | 35, 53, Finale |
| The Dunkirk money | Mr Dunkirk → Mrs Dunkirk → Bulstrode → Will, who refuses it | 61 |
| The thousand pounds | Bulstrode → Lydgate → Dorothea → Lydgate → Bulstrode | 70, 76, 81, 85 |
| Lowick Manor | Casaubon → Dorothea, then a break: she gives it up | 50, Finale |
| Tipton Grange | Mr Brooke → Dorothea’s son | 1, Finale |

### Words

- Name: “The county and the town”.
- Sheet note: “Two worlds that hardly dine together. The families are Eliot’s, and unnamed people are given the description the book gives them. The dark line is Bulstrode’s. He married Will Ladislaw’s grandmother for her money, and later the mayor’s sister. Choose a route to see who pays for whom.”
- A note for Mary: “She sits up with Featherstone on his last night. He offers her his money to open the iron chest and burn a will. She refuses, and so, without knowing it, she costs Fred his ten thousand pounds.”
- A note for Harriet: “She learns from her brother what the town says of her husband. She takes off her ornaments, puts on a plain black gown, and goes down to sit beside him.”

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 145](https://www.gutenberg.org/cache/epub/145/pg145.txt) | Everything. Chapters 9, 11, 23, 35, 37, 41, 53, 60, 61 and the Finale hold nearly all the kinships. |
| `data/plates/britain.json`, entry `middlemarch` | Dates and line numbers |

### Traps

- Will is not Casaubon’s nephew. He is the grandson of Casaubon’s aunt, a “second cousin” as Casaubon says.
- Will is Mrs Dunkirk’s grandson and not Bulstrode’s.
- Mary is the niece of Featherstone’s *first* wife. Fred and Rosamond are nephew and niece of the *second*. Neither has his blood.
- Mary is not Rigg’s rival. She wanted nothing and got nothing.
- The first will would have been good for Fred. If Mary had burned the second, the lawyer says, the gain would still have been doubtful (52).
- Dorothea has a son and at least one more child: the Finale speaks of “two cousins visiting Tipton”.
- Lydgate dies at fifty. Rosamond marries again.
- Farebrother, Mrs Cadwallader, Brooke’s tenants and the doctors are not family. Leave them out, and say in Mary’s note that Farebrother loved her too.

### Done when

- The violet line from Mrs Dunkirk through Bulstrode to Harriet is what you see first.
- Fred, the marriage sign and Mary stand in one line with Rigg above the sign.
- No more than three lines cross on the whole sheet.
- About 45 cards, none closer than 16 to its neighbour.
- Choosing “The thousand pounds” lights both bands.

<a id="moonstone"></a>
## The Moonstone

**Works** `the-moonstone` · **Sheet** `the-moonstone` new · **Form** cutaway · **Order** A · **Size** L

### The picture

Lady Verinder’s house on the Yorkshire coast, cut open on the night of 21 June 1848, in heavy rain. Nearly every room is dark. One man has come down a flight of stairs with a candle, fast asleep, and stands at a cabinet. Behind the door, through the crack, a second man watches him. In the doorway opposite, a girl in white watches him too. Along the foot of the sheet runs the diamond’s own road, out of a temple in India, up to that room, and back to the temple after eight centuries.

**Why this one.** The whole riddle is who went through which door. Collins gives the rooms exactly: whose door opens on whose, where the cabinet stands, where the wet paint is. Draw them in order and the reader can watch the theft that none of the narrators could explain.

**What there is now.** No sheet. `data/plates/britain.json` has 31 dated scenes, and a full list of the hands that the stone passes through. Its route for “Moonstone” stops at Benares. This sheet takes the stone all the way.

### Composition

Chart `elevation`. The house above, the diamond’s road below.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 36, 36, 280, 120 | “The Moonstone”, “Wilkie Collins”, “One night and eight centuries”. |
| Terrace and shrubbery | 14, 330, 310, 260 | Terrace steps, dark bushes, the road behind a fence. |
| The house | 330, 70, 790, 520 | Roof to y = 120, servants’ floor 120 to 200, best bedrooms 205 to 325, Rachel’s floor 330 to 470, ground floor 475 to 590. |
| Back court and the sands | 1130, 300, 256, 290 | Kennels, a path under firs, a small bay between two rocks. |
| The diamond’s road | 14, 620, 1372, 326 | A loop. The upper lane runs left to right, the lower lane comes back. |

Rachel’s floor is the tallest, the palest and the most carefully drawn. Figures are 24 units high there and 22 elsewhere. Everything round it is in blue-black rain. Use one strong colour, the yellow of the diamond. It marks the stone and nothing else: in the open drawer, in Godfrey’s hand, and once at each stop of the road below. The candle is pale, not yellow. The eye lands on the sleepwalker’s candle, finds the two watchers, follows the stone out through Godfrey’s window, round the loop and into the forehead of the god.

### What must be on it

Checked in the text (Project Gutenberg 155). “First” and “Second” are the two periods of the book.

**The two floors of the theft**, all on the night of the 21st. The order of the rooms is the book’s. Jennings follows the same walk a year later: out of the bedroom, along a corridor, down the stairs, along a second corridor, in at the painted door.

| Room | Box (x, y, w, h) | Draw | Where in the book |
| --- | --- | --- | --- |
| Franklin’s room, upper floor | 760, 205, 170, 120 | Bed, brandy and water on the table, a large arm-chair. A pale second Franklin asleep in the chair, for when he has come back. | Second, Sixth Narrative, 3 |
| Godfrey’s room, next to it | 935, 205, 175, 120 | A door between the two rooms, not quite shut. Godfrey back in his own room with the stone in his hand. | same |
| Upper corridor and stairs | 620, 205, 135, 265 | Bare walls, only doors. The stairs go down to the lower corridor. | Second, Fourth Narrative |
| Lower corridor | 725, 330, 125, 140 | A small marble Cupid on a stand. Godfrey in dressing-gown and slippers at the crack of the painted door. | same, and Sixth Narrative, 3 |
| Rachel’s sitting-room, the “boudoir” | 485, 330, 235, 140 | An Indian cabinet without a lock in the corner by the window, a drawer out, Franklin with his candle on top of it. A sofa, three mirrors. The door painted with griffins, birds, flowers and cupids, and a smear just under the lock. | First, 8, 11, 12 |
| Rachel’s bedroom | 345, 330, 135, 140 | Rachel in a white dressing-gown at her open door. She sees him in one of the mirrors. | Second, Third Narrative, 7 |

**The rest of the house**

| Room | Draw | Where |
| --- | --- | --- |
| Servants’ floor, right | Rosanna’s room the next night: a fire in June, a nightgown being ironed, two maids with their ears to the door. Label it “The next night”. | First, 14, 15. Second, Third Narrative, 3–5 |
| Servants’ floor, left | Penelope asleep | First, 11 |
| Drawing-room | Empty chairs after the birthday dinner, a piano, a locket | First, 10, 11 |
| Hall | A looking-glass in an old oak frame, a billiard-table, a side-table with brandy and soda | First, 11, 16 |
| Library | A desk and a lamp, out | First, 11 |
| Betteredge’s room | The old man awake in bed, his pipe and *Robinson Crusoe* beside him | First, 1, 11 |
| Servants’ stair, far right | Runs from the offices to the servants’ floor | First, 16 |
| Terrace | Three men in white with small drums, gone from here by night. Show them outside the fence, with a boy who looks into ink in his palm. | First, 3 |
| Road | The doctor, Mr Candy, driving home wet through in an open gig | First, 10 |
| Back court | Two kennels. A mastiff and a bloodhound, loose, going back in out of the rain. | First, 10, 11 |
| The firs | A quarter of a mile of path | First, 4 |
| The Shivering Sand | North Spit and South Spit. Between them a brown sheet that dimples. A chain goes down under a ledge to a tin case with a stained nightgown in it. | First, 4, 19. Second, Third Narrative, 3 |
| Cobb’s Hole | One fisherman’s cottage, to the south. Limping Lucy with a letter. | First, 15. Second, Third Narrative, 3 |

**The diamond’s road.** Each stop is a small scene about 130 wide with the stone in yellow and its date beneath.

| Lane and x | Scene | Words under it |
| --- | --- | --- |
| Left end, 30 to 215, full height | The moon-god on an antelope, four arms to the four corners, the stone in his forehead. A crowd in white with torches. | “Somnauth, until the eleventh century. And again in 1850.” |
| Upper, 230 | The shrine at Benares, pillars of gold, three Brahmins | “Carried off by night” |
| Upper, 370 | An officer of Aurungzebe’s army with sacks of plunder | “Seized, about 1700” |
| Upper, 510 | An armoury on fire. Herncastle with a torch in one hand and a dagger dripping in the other, the stone in its handle. Three dead men. | “Seringapatam, 4 May 1799” |
| Upper, 660 | A lonely old man in a villa with dogs, cats and birds. A banker’s strong-box. | “Fifty years in London” |
| Upper, 810 | Franklin galloping | “To the bank at Frizinghall, 25 May 1848” |
| Link up to the house, x = 960 | A thin road rising to the hall door | “Her birthday, 21 June” |
| Link down from Godfrey’s room, x = 1150 | A thin road falling | “Friday” |
| Lower, 1040 | Mr Luker’s parlour at Lambeth, a calendar card that says 23 June | “Pledged for £2,000” |
| Lower, 880 | A banker’s counter in Lombard Street | “A year in the dark” |
| Lower, 710 | The Wheel of Fortune, near Lower Thames Street. A low garret with a trap-door open to the roof, a man on the bed with a pillow over his face, a false beard, an empty box. | “June 1849” |
| Lower, 490 | A ship without wind, a boat pulling away from it | “Three days becalmed” |
| Lower, 260 | A hill by the sea, the crowd parting in three directions | “They never meet again” |

Two small insets close the right end. At 980, 640, 400, 130: the same three rooms in outline, one year later, with a piece of crystal lying on the floor at the door, Franklin asleep on the sofa, and Jennings, Bruff and Betteredge looking in. Words: “25 June 1849, the same walk with a piece of glass”. At 1200, 790, 180, 130: Sergeant Cuff among his roses at Dorking with a finger up. Words: “He was right about Rosanna and wrong about Rachel”.

### Journeys

One volume. Seven routes.

| Route | Stops | Where |
| --- | --- | --- |
| Franklin, asleep | Franklin’s room → Stairs → Painted door → Cabinet → Stairs → Franklin’s room | Third Narrative 7, Sixth Narrative 3 |
| Godfrey, behind him | Godfrey’s room → Franklin’s room → Stairs → Painted door → Stairs → Godfrey’s room | Sixth Narrative 3 |
| Rachel, watching | Rachel’s bedroom → Cabinet → Rachel’s bedroom | Third Narrative 7 |
| Rosanna, next day and after | Franklin’s room → Rosanna’s room → Frizinghall → Rosanna’s room → Cobb’s Hole → Shivering Sand | First 12–19, Third Narrative 3–5 |
| The stone | Every stop of the road, with the cabinet, Franklin’s room and Godfrey’s room in the middle | Prologue to Epilogue |
| The three Brahmins | Terrace → Lambeth → Wheel of Fortune → the ship → Somnauth | First 3, Epilogue |
| Franklin and the glass, a year later | Franklin’s room → Painted door → Cabinet → the floor by the door | Fourth Narrative, 25 June |

### Words

- Name: “The Night of the Birthday”.
- Sheet note: “Franklin Blake took the stone in his sleep. The doctor had put laudanum in his drink to win an argument. Rachel saw him and said nothing, to save him. Godfrey saw them both. The rooms are in the order that Collins gives. The shape of the house is a guess. Below, the stone’s road from Somnauth and back.”
- A note for the painted door: “Franklin and Rachel paint it together and finish it at three on the birthday afternoon. The paint takes twelve hours to dry. By three in the morning it carries a smear, so whoever made it has paint on their clothes.”
- A note for Godfrey’s room: “Franklin puts the stone in his hand and asks him to take it to the bank. Godfrey sees that Franklin will remember nothing. He owes money he has stolen. He keeps it.”
- Captions: “Asleep, with a candle”, “She sees him in the glass”, “The smear”, “She makes another by morning”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 155](https://www.gutenberg.org/cache/epub/155/pg155.txt) | Everything. First Period 8 to 12 for the house. Second Period, Third Narrative 3 to 7, Fourth Narrative (the journal) and Sixth Narrative for what happened. Prologue and Epilogue for India. |
| `data/plates/britain.json`, entry `the-moonstone` | The list of hands, in order |

### Traps

- Franklin takes the stone. Godfrey steals it. The Indians only take it back. Keep the three acts apart.
- Nobody in the house knows that Franklin was drugged until Jennings works it out a year later. The drug is laudanum, given by Mr Candy through Godfrey.
- The smear is on the door, under the lock. The stained nightgown is Franklin’s. Rosanna hides it to protect him.
- Rosanna drowns herself in the sand. The tin case is tied under the South Spit.
- It rains all that night, so no moon shines on the house. The stone has its own “moony gleam”, seen earlier, with the shutters closed.
- The painted door belongs to the sitting-room and not to the bedroom. The men sleep one flight higher, so both of them come down the stairs.
- The Brahmins are not villains or jugglers. Draw them as three grave men in plain white. No turbans with jewels, no knives.
- The repeat of the walk is on 25 June 1849. Franklin drops the glass and falls asleep on the sofa.
- “Wednesday” is the birthday. The stone is in Lambeth by Friday night.

### Done when

- With the title covered, the candle, the crack of the door and the girl in white can all be seen at arm’s length.
- On Rachel’s floor the three people can each see the next, and the sight lines are clear of furniture.
- Yellow appears only as the stone, about fourteen times.
- The road below can be followed from the god’s forehead round to the god’s forehead.
- The rain covers the outside and stops at the walls.
- Choosing “Godfrey, behind him” lights a short path down one flight of stairs and back up.

<a id="pride-prejudice"></a>
## Pride and Prejudice

**Works** `pride-and-prejudice` · **Sheet** `pride-and-prejudice` new · **Form** map · **Order** A · **Size** L

### The picture

Three maps side by side. On the left, Longbourn and the fields round it, where Elizabeth walks: one mile to Meryton, three miles to Netherfield, over stiles and through mud. On the right, the park at Pemberley, as she sees it in chapter 43, from the lodge up through the wood to the place where the wood stops and the house appears across the valley. In the middle, England from Brighton to the Peak, with the roads that join the two estates and every journey the plot needs. One scarlet line runs through all three panels: Wickham’s, from the steward’s house at Pemberley to Meryton, Brighton, a lodging in London and the road north to Newcastle.

**Why this one.** The novel is about who can go where, and at whose cost. Elizabeth goes where other people’s carriages take her. Darcy calls fifty miles “little more than half a day’s journey”. Lydia’s flight is a road that the searchers lose at Clapham. The tour that should have gone to the Lakes is cut short, which is why Elizabeth is at Pemberley on the day Darcy comes home early. The home she will lose by the entail stands on the left, and the house she might be mistress of stands on the right.

**What there is now.** No sheet. `data/plates/britain.json` has 72 scenes, 30 places and 8 routes for this book, tied to chapters. The folding panorama in the reading note is not to be used.

### Composition

Chart `land`, `"panels": { "x": [370, 1030] }`. Write “Scales differ” under the title. North is up in all three panels.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Longbourn panel | 14, 14, 356, 932 | Invented ground at 150 units to the mile. Hedged fields, lanes, one small market town. |
| England panel | 370, 14, 660, 932 | Real ground from the Peak to the Channel, at 4.9 units to the mile. |
| Pemberley panel | 1030, 14, 356, 932 | Invented ground. A valley across the middle, the house above it, the wood and the lodge below. |
| Title box | 735, 125, 285, 150 | Over the Wash and Norfolk, where nothing happens. “Pride and Prejudice”, “Jane Austen”, “Longbourn, the roads, Pemberley”, “Scales differ”. |
| Compass and scale bar | 960, 880 | In the Channel. The bar reads “50 miles” and is 245 long. |

England panel rule: x = 370 + (longitude + 2.08) × 208.1, y = 14 + (53.45 − latitude) × 338.9. Draw the coast with `map.js` from the kit. Draw the Great North Road from London by Barnet, Hatfield, Stevenage and Stamford to the top edge, and the Brighton road by Clapham and Epsom. Keep other roads out.

Colours: the two estate panels in summer greens, the England panel in pale parchment with quiet grey roads. Elizabeth’s routes are dark ink. The one strong colour is militia scarlet, for Wickham’s route and for the three places where the regiment is: Meryton, Brighton, Newcastle. The eye starts at Longbourn, follows the ink up the tour road to Pemberley, crosses into the right panel, and then catches the scarlet coming back down through London.

### What must be on it

Checked in the text (Project Gutenberg 1342, chapters I to LXI).

**Longbourn panel.** Longbourn house at 190, 700. One mile is 150 units. The three distances in the first rows are the book’s. Everything else here is an estimate.

| Place | At (x, y) | Draw and say | Chapter |
| --- | --- | --- | --- |
| Longbourn house | 190, 700 | Main place. A plain gentleman’s house, the paddock in front, the lawn. Note the entail: it goes to Mr Collins. | 7, 13 |
| The little copse | 120, 760 | A small wood beside the lawn, benches in it, a gravel walk to it. Elizabeth reads Mrs Gardiner’s letter here. Lady Catherine calls it “a prettyish kind of a little wilderness” and demands a promise here. | 49, 52, 56 |
| Meryton | 230, 555 | Main place, one mile from Longbourn. A market street, the assembly rooms, the Philipses’ house with its parlour window, the regiment’s head-quarters in scarlet. | 3, 7, 15, 16 |
| Meryton street | 250, 540, `minZoom` 1.5 | Darcy and Bingley ride up to Wickham and Denny. Caption: “One looked white, the other red”. | 15 |
| Field path with stiles | from Meryton to Netherfield | A dotted path across four fields, three stiles, puddles. Elizabeth walks it alone. | 7 |
| Netherfield Park | 170, 250 | Main place, three miles from Longbourn. A larger house in a park. Bingley’s ball. | 1, 7, 18, 53 |
| Lucas Lodge | 320, 440 | About a mile from Meryton. Charlotte runs out from here to meet Mr Collins in the lane. | 5, 22 |
| The lane towards the Lucases’ | 290, 600 | Kitty leaves Darcy and Elizabeth here. Caption: “The second proposal”. | 58 |
| Oakham Mount | 70, 430 | A hill with a view, “a nice long walk”. | 59 |
| Haye Park, the great house at Stoke, Purvis Lodge | 300, 230 · 60, 160 · 320, 860, `minZoom` 1.5 | Three houses Mrs Bennet wants for Lydia. | 50 |
| To Ashworth | an arrow at the left edge | “Ten miles: too far off”. | 50 |
| The town of —— and its inn | 250, 905 | Mr Bennet’s carriage meets the sisters here. Lydia shows off her bonnet. | 39 |
| To London | an arrow at the bottom edge | “Twenty-four miles”. | 27 |

**England panel**

| Place | At (x, y) | Draw and say | Chapter |
| --- | --- | --- | --- |
| Longbourn and Meryton | 782, 560, estimate | Main place. A ring that points to the left panel. | 7, 27 |
| London | 785, 671 | Main place. Small marks, `minZoom` 2, for Gracechurch Street (the Gardiners), Grosvenor Street at 772, 671 (Mr Hurst’s house), and a mark with the words “—— Street” for Wickham’s lodging. | 21, 25, 27, 52 |
| St Clement’s | 778, 664, `minZoom` 2 | Lydia is married here, in Wickham’s parish. Darcy is present. | 51 |
| Hunsford and Rosings | 817, 752 | Main place. “Hunsford, near Westerham, Kent.” Captions: “The first proposal” and “A letter in the grove”. | 13, 28, 34, 35 |
| Brighton | 774, 905 | The camp. Scarlet tents. | 39, 41 |
| Epsom | 747, 731 | “Where they last changed horses.” | 46, 47 |
| Clapham | 774, 688 | “The chaise dismissed, a hackney coach”. The trail ends here. | 46 |
| Barnet and Hatfield | 761, 622 · 756, 586 | Inns on the north road. Colonel Forster asks at both and finds nothing. | 46 |
| Cambridge | 828, 436 | Old Mr Darcy pays for Wickham here. | 35 |
| Oxford, Blenheim, Warwick, Kenilworth, Birmingham | 541, 589 · 520, 559 · 472, 411 · 477, 390 · 407, 343 | Small dots on the tour road. | 42 |
| Matlock, Chatsworth, Dovedale | 480, 119 · 468, 89 · 433, 146, `minZoom` 1.5 | The sights of Derbyshire. Chatsworth is a separate house, not Pemberley. | 42 |
| Bakewell | 454, 94 | They leave it before the visit. | 43 |
| Lambton | 470, 65, estimate | Main place. Mrs Gardiner once lived here. The party stays at the inn. | 42, 44, 46 |
| Pemberley | 445, 55, estimate | Main place, within five miles of Lambton and “not in their direct road”. A ring that points to the right panel. | 42 |
| Ramsgate | an arrow at the right edge, y = 730 | “Ramsgate, last summer”: Wickham and Georgiana. | 35 |
| Edge arrows at the top | Lakes at x = 380, Gretna Green at x = 420, Newcastle at x = 470 | “The Lakes, the tour given up”. “Gretna Green, where all believed they had gone”. “Newcastle, a place quite northward”. | 42, 46, 53 |

**Pemberley panel.** The order of things is the book’s. Every position is an estimate.

| Place | At (x, y) | Draw and say | Chapter |
| --- | --- | --- | --- |
| The lodge | 1200, 920 | The park’s lowest point. | 43 |
| The wood | 1060 to 1370, 640 to 900 | A wide wood, the carriage road winding up through it for half a mile. | 43 |
| The eminence | 1180, 630 | Where the wood stops. Caption: “To be mistress of Pemberley might be something”. | 43 |
| The valley and stream | across the panel at y = 480 to 540 | The stream widened in front of the house into a broad natural reach. Its banks are not formal. | 43 |
| The bridge | 1180, 505 | A carriage bridge. | 43 |
| Pemberley House | 1200, 330 | Main place. A large stone house on rising ground. Note: the miniatures, Wickham’s among Darcy’s, in the dining-parlour, and the portrait in the gallery. | 43 |
| Lawn to the river | 1200, 420 | In front of the house, down to the water. | 43 |
| Lawn with oaks and Spanish chestnuts | 1200, 262 | Behind the house, between it and the hills. The saloon faces north onto it, its windows opening to the ground. | 45 |
| The ridge of woody hills | 1040 to 1380, 40 to 230 | Behind the house. | 43, 45 |
| The road to the stables | 1290, 300 | Darcy comes from here, twenty yards off. Caption: “Their eyes instantly met”. | 43 |
| The glen and the simple bridge | 1345, 520 | The valley narrows. The walk turns back here. | 43 |
| Where Mr Gardiner watches trout | 1290, 558 | On the open south bank, on the way back. Darcy offers him the fishing. | 43 |
| The water-plant | 1245, 552 | Mrs Gardiner takes her husband’s arm. Darcy walks with Elizabeth. | 43 |

### Journeys

One volume, “Pride and Prejudice”. Eight routes.

| Route | Stops | Chapters |
| --- | --- | --- |
| Elizabeth, on foot to Netherfield | Longbourn house → Meryton → Field path → Netherfield Park | 7 |
| Elizabeth, to Kent and back | Longbourn → London → Hunsford and Rosings → London → The town of —— → Longbourn | 27–39 |
| Elizabeth and the Gardiners | Longbourn → Oxford → Blenheim → Warwick → Kenilworth → Birmingham → Matlock → Bakewell → Lambton → Pemberley, and in the right panel Lodge → Eminence → Bridge → House → Stables road → Glen → Trout → Water-plant → House. Back: Lambton → Longbourn, one night on the road. | 42–47 |
| Wickham, in scarlet | Pemberley → Cambridge → London → Ramsgate → Meryton → Brighton → Epsom → Clapham → “—— Street” → St Clement’s → Longbourn → Newcastle | 35, 15, 41, 46, 51, 53 |
| Lydia | Longbourn → Brighton → Epsom → Clapham → “—— Street” → St Clement’s → Longbourn → Newcastle | 41–53 |
| The search | Brighton → Clapham → Barnet → Hatfield → Longbourn for Colonel Forster. Then a dashed arrow north to Gretna Green, with a `break`: “They never went”. | 46–48 |
| Darcy, hunting for them | Pemberley → London → Pemberley → St Clement’s → Netherfield | 52, 53 |
| Lady Catherine | Hunsford and Rosings → Longbourn → The little copse → London | 56, 58 |

Regions for the menu: “Longbourn and Meryton”, “London and the Brighton road”, “Kent”, “Derbyshire”, “Pemberley park”.

### Words

- Name: “Longbourn to Pemberley”. Title box as above.
- Sheet note: “Three scales. England is real, and the towns stand where they are. Austen names Westerham, Bakewell, Clapham and Epsom but never places Longbourn, Meryton, Lambton or Pemberley, so those are guesses, kept to her distances: one mile, three miles, twenty-four miles to London, five miles from Lambton. The scarlet line is Wickham.”
- A note for Clapham: “Colonel Forster traces the chaise from Epsom to here. Here they get into a hackney coach and are lost. Everyone else believes they went north to Scotland. They went into London.”
- A note for the eminence: “The carriage climbs half a mile through the wood and comes out on the top. Across the valley stands the house, with the stream swelled in front of it. Elizabeth thinks that to be mistress of it might be something.”
- Captions: “Only three miles”, “Fifty miles of good road”, “The trail ends here”, “Ten miles round”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 1342](https://www.gutenberg.org/cache/epub/1342/pg1342.txt), George Allen edition | Everything. Chapters 7, 27, 42, 43, 46, 52 and 56 hold the places. Headings XIII and XIV have no full stop, so search for them by name. |
| [Wikipedia, Westerham](https://en.wikipedia.org/wiki/Westerham), and the page of each town in the England table | Longitude and latitude. The positions above come from these. |
| `data/plates/britain.json`, entry `pride-and-prejudice` | Scenes and routes, already tied to chapters |

### Traps

- Pemberley is not Chatsworth. Austen sends the party to Chatsworth as a separate sight. It is not Lyme Park either, which is a television set.
- Lambton is not Bakewell. Elizabeth tells Darcy that they had left Bakewell before coming.
- Lydia and Wickham never went to Gretna Green. Lydia’s note said so, and the trail stops at Clapham.
- Edward Street is Mrs Younge’s house. The couple’s own street is left blank in the book: “—— Street”.
- Austen does not say which St Clement’s. Do not choose one.
- Rosings is Lady Catherine’s house. The proposal is refused in the Parsonage, and Darcy hands over his letter in the grove by the park.
- Elizabeth walks to Netherfield from Meryton, where she leaves Kitty and Lydia. Jane rode there the day before, in the rain.

### Done when

- The scarlet line can be followed through all three panels without lifting a finger, except at the Ramsgate and Newcastle edge arrows.
- In the right panel the house, the valley and the wood stand one above the other, and the eminence faces the house.
- Clapham, the dashed line north and the word “Gretna” are readable without zooming.
- Every guessed place is an estimate with a dashed badge, and the left panel shows the three distances in words.
- Choosing “Elizabeth and the Gardiners” lights the centre and the right panels.

<a id="sherlock-holmes"></a>
## Sherlock Holmes

**Works** `a-study-in-scarlet` `the-sign-of-the-four` `the-hound-of-the-baskervilles` `the-valley-of-fear` `the-adventures-of-sherlock-holmes` `the-memoirs-of-sherlock-holmes` `the-return-of-sherlock-holmes` `his-last-bow` `the-case-book-of-sherlock-holmes` · **Sheet** `sherlock-holmes` redraw · **Form** city map · **Order** A · **Size** L

### Sheets now

| Sheet | Verdict | What is wrong |
| --- | --- | --- |
| `sherlock-holmes`, “Sherlock Holmes’s London” | redraw | At whole-sheet view it shows two names, 221B Baker Street and Woolwich, on a pale field of dashed lines. Nearly all of the other 113 places are hidden behind `minZoom`. The frame runs from Kensington to Plumstead and from Hampstead to Beckenham, so the West End, where most of the cases happen, is a strip about 450 by 250 in the upper left. Streets are dashed like footpaths. Hyde Park and Regent’s Park are rough polygons. Cover the title and nothing says Holmes. It is the forms page’s own failure: “forty addresses crowded into one corner at a scale chosen to fit one villa outside the town”. The data is good: the routes per volume, the notes and the estimates are careful and should be kept. |

The manual lists this sheet as a model. Until it is redrawn, it should not be one.

### The picture

London as a cab driver of 1890 knew it, from Baker Street to the Isle of Dogs, at one and a half times the present scale. The Thames runs across the whole sheet and leaves at the right towards Barking. Every case that happens in the frame has its title printed at its address, so that the map reads as a table of contents: “The Red-Headed League” at Saxe-Coburg Square, “The Blue Carbuncle” at the Alpha Inn, “The Empty House” opposite 221B. Cases further out are arrows at the edge, on their true bearing, with the title and the distance. One strong colour, gaslight yellow, marks 221B and nothing else. Every route on the sheet starts or ends there.

**Why this one.** Holmes’s cases begin in one room and go out by cab, train or police launch. A reader who knows the stories wants to find each one, and wants to see how close Lauriston Gardens is to the Oval, and the Lyceum to Westminster Stairs. The suburbs are where one villa stands. They belong at the edge.

### Composition

Chart `land`, `survey` true, `layout` urban. Keep the id `sherlock-holmes` and every place id. Frame: longitude −0.210 to +0.010, latitude 51.540 to 51.447. One mile is 145 units.

- Real places: x = 14 + (longitude + 0.210) × 6236, y = 14 + (51.540 − latitude) × 10018.
- Estimates: convert the present position with x′ = 1.53 x − 29, y′ = 1.61 y − 139. Then check that each still lies in the district the story names, and move it if not.

| Part | Box or point | What fills it |
| --- | --- | --- |
| Title box | 1030, 30, 330, 150 | Over Hackney and Stepney, where nothing happens. “Sherlock Holmes’s London”, “Arthur Conan Doyle”, “Nine books, 1887–1927”. |
| The core | 180 to 900, 120 to 620 | Marylebone, the West End, the Strand, the City. Blocks drawn here. |
| South of the river | 380 to 900, 380 to 946 | Lambeth, Kennington, Brixton, Camberwell: the Study in Scarlet and Sign of the Four country. Main streets only. |
| Down the river | 850 to 1386, 300 to 640 | The Pool, Limehouse, the West India Docks, the loop round the Isle of Dogs. |
| Compass and scale bar | 1150, 880 | “1 mile”, 145 long. |

Draw these streets solid and named at whole-sheet view, in this weight order: the Thames, then Oxford Street, Baker Street, the Strand, Fleet Street, Holborn, Whitehall, Regent Street, Piccadilly, Pall Mall, Park Lane, Edgware Road, Marylebone and Euston Road, Kensington High Street, Kennington Road, Brixton Road, Westminster Bridge Road. Draw blocks only within the core, and let them fade outwards. Railway termini as small dark buildings. Parks from survey data, not by hand. Gaslight yellow is for 221B alone. Other places are ink. Estimates have dashed badges.

The eye lands on the yellow at 221B, at 335, 176, follows the routes out to the titles, runs down the river with the police launch, and leaves at the right edge.

### What must be on it

**At whole-sheet view.** These places are `major` or have `minZoom` 1, with their case title as a caption in italics.

| Place, as named in `places.json` | At (x, y) | Caption | Book |
| --- | --- | --- | --- |
| 221B Baker Street | 335, 176 | none: the yellow says it | all |
| Bart’s laboratory | 699, 239 | “You have been in Afghanistan” | A Study in Scarlet |
| 3 Lauriston Gardens | converted | “A Study in Scarlet” | A Study in Scarlet |
| Lyceum Theatre | 577, 299 | “The third pillar from the left” | The Sign of the Four |
| Westminster Stairs | converted | “The Sign of the Four”, where the launch waits | The Sign of the Four |
| Northumberland Hotel | converted | “The Hound of the Baskervilles”, the stolen boot | The Hound |
| Briony Lodge | converted | “A Scandal in Bohemia” | Adventures |
| Saxe-Coburg Square | converted | “The Red-Headed League” | Adventures |
| The Bar of Gold | converted | “The Man with the Twisted Lip” | Adventures |
| The Alpha Inn | converted | “The Blue Carbuncle” | Adventures |
| Lancaster Gate | converted | “The Noble Bachelor” | Adventures |
| Threadneedle Street | converted | “The Beryl Coronet” | Adventures |
| Waterloo Bridge | converted | “The Five Orange Pips” | Adventures |
| Pall Mall | 494, 346 | “The Greek Interpreter”: Mycroft and the Diogenes Club | Memoirs |
| Foreign Office | converted | “The Naval Treaty” | Memoirs |
| Brook Street | converted | “The Resident Patient” | Memoirs |
| Vere Street | converted | “The Final Problem”: a brick falls | Memoirs |
| Camden House | converted | “The Empty House” | Return |
| Pitt Street | converted | “The Six Napoleons” | Return |
| 16 Godolphin Street | converted | “The Second Stain” | Return |
| Caulfield Gardens | converted | “The Bruce-Partington Plans” | His Last Bow |
| Lower Burke Street | converted | “The Dying Detective” | His Last Bow |
| Great Orme Street | converted | “The Red Circle” | His Last Bow |
| 36 Poultney Square | converted | “Lady Frances Carfax” | His Last Bow |
| Café Royal | converted | “The Illustrious Client” | Case-Book |
| Little Ryder Street | converted | “The Three Garridebs” | Case-Book |
| The Haven, Lewisham | 1292, 805 | “The Retired Colourman” | Case-Book |
| Mrs Merrilow’s | converted | “The Veiled Lodger” | Case-Book |
| Paddington, Euston, Victoria, Waterloo, Charing Cross, London Bridge | 217, 241 · 494, 130 · 425, 463 · 618, 384 · 544, 335 · 789, 371 | Station names only | several |

Everything else in `places.json` keeps its `minZoom`, lowered so that each appears by 2.5 at most.

**Edge arrows.** Each is an estimate at the edge, on the bearing from 221B, with title and distance.

| Place id | Edge | Words |
| --- | --- | --- |
| Toward Hampstead | top, x = 230 | “Appledore Towers, Hampstead: Charles Augustus Milverton” |
| Toward Chiswick | left, y = 515 | “Chiswick: Beppo is caught” |
| Pondicherry Lodge | bottom, x = 777 | “Pondicherry Lodge, Upper Norwood: the Agra treasure” |
| Deep Dene House | bottom, x = 728 | “Lower Norwood: The Norwood Builder” |
| Fairbank, Streatham | bottom, x = 553 | “Fairbank, Streatham: the coronet” |
| Toward Beckenham | bottom, x = 1186 | “The Myrtles, Beckenham: The Greek Interpreter” |
| The Cedars, Lee | right, y = 720 | “The Cedars, near Lee: a seven-mile drive” |
| Torrington Lodge | right, y = 690 | “Blackheath: McFarlane’s parents” |
| Woolwich | right, y = 590 | “Woolwich Arsenal: the plans” |
| Barking Level | right, along the river | “Barking Level and Plumstead Marshes: the Aurora runs into the south bank” |

Crystal Palace, Royal Albert Dock, Wandsworth Common and Blackheath Station stay as small details by their arrows.

### Journeys

Keep the nine volumes and every route in `books/`. Re-fit each leg in `passages.json` to the new frame. Legs that leave the frame end at the edge arrow. Check four in the reader. “The police launch” must run the whole width of the river. “Mr Melas” must leave by the bottom edge. “Holmes, hunted” must cross the core. “Watson, sent to Lewisham” must reach The Haven.

Regions for the menu: “Baker Street and Marylebone”, “The West End”, “The City and the Pool”, “Lambeth and Brixton”, “Down the river”.

### Words

- Name: “Sherlock Holmes’s London”. Title box as above.
- Sheet note: keep the present note, and add: “Cases outside the frame are arrows at the edge, on their true bearing from Baker Street. The country cases, Dartmoor, Birlstone and the Reichenbach Falls among them, are not on this sheet.”
- A note in the right tone, for the Lyceum: “Mary Morstan has been told to stand at the third pillar from the left at seven. A coachman takes the three of them south over the river, so fast that Holmes calls out the streets to keep his bearings.”
- Captions are the case titles above, in italics, with no quotation marks on the sheet.

### Sources

| Source | Use it for |
| --- | --- |
| The texts already in `geography.json`: [Project Gutenberg 244](https://www.gutenberg.org/cache/epub/244/pg244.txt), 2097, 2852, 3289, 1661, 834, 108, 2350 and 69700 | Every address and caption |
| [Wikipedia, Baker Street](https://en.wikipedia.org/wiki/Baker_Street), and the page of each station and street in the tables | Longitude and latitude for real places |
| The present `land.json` | The river and docks, which are right. Re-project them. |

### Traps

- 221B is an invented number. The sheet keeps it as an estimate on Baker Street, between Marylebone Road and the bend at Blandford Street, as now.
- The Sign of the Four is set in 1888. Tower Bridge was not built. Leave it off.
- Kingsway and Aldwych were cut in 1905, after nearly all the London cases. Leave them off.
- Saxe-Coburg Square, Upper Swandam Lane, Lauriston Gardens, Poultney Square and Lower Burke Street are invented. They stay estimates.
- The Lyceum meeting leads south to Thaddeus Sholto’s house, not to Pondicherry Lodge. They go on to Norwood after.
- Do not show 221B as a museum or a blue plaque.

### Done when

- At whole-sheet view at least 28 case titles can be read, and none touches another.
- Cover the title: the case names alone say whose map it is.
- Yellow appears at 221B and nowhere else.
- The river runs from the left edge to the right edge, and the police launch route follows it.
- Every place id in the present `places.json` is still there, in the frame or as an edge arrow.

### Second sheet: 221B and Camden House

**Works** `a-study-in-scarlet` `the-sign-of-the-four` `the-hound-of-the-baskervilles` `the-valley-of-fear` `the-adventures-of-sherlock-holmes` `the-memoirs-of-sherlock-holmes` `the-return-of-sherlock-holmes` `his-last-bow` `the-case-book-of-sherlock-holmes` · **Sheet** `baker-street` new · **Form** cutaway · **Order** A · **Size** M

#### The picture

Baker Street at night, cut across, with two houses facing each other over the road. On the left, 221B, open from the cellar to the roof. In the window of the sitting-room on the first floor, Holmes’s silhouette, which is a wax bust. On the right, Camden House, empty and dark. In its front room, Holmes and Watson crouch in a corner, and a man kneels at the window with an air-gun. A thin line runs from the gun across the street to the head in the window.

**Why a sheet of its own.** Every one of the nine books begins in, or comes back to, one sitting-room. Its objects are known by heart: the jack-knife in the mantelpiece, the slipper, the letters V. R. in bullet holes. The night of “The Empty House” puts that room and the house opposite in one sight line, which only a cutaway can draw.

#### Composition

Ground line at y = 760. Below it, cellars and the street’s pavement vaults. Above it, the two houses with the road between.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 40, 40, 300, 130 | “221B and Camden House”, “Sherlock Holmes”, “Arthur Conan Doyle”. |
| 221B | 60, 190, 560, 570 | Four floors: ground, first, second, attic. The first floor is the tallest and best lit. |
| Baker Street | 620, 560, 200, 200 | A gas-lamp, a hansom at the kerb, fog. Street boys on the pavement. |
| Camden House | 820, 190, 420, 570 | The same height. Dark, empty, dust on the floor. |
| Behind Camden House | 1240, 400, 146, 360 | A deserted yard, a wooden gate, a narrow passage. |
| Cellars | 60 to 1240, 760 to 930 | A kitchen under 221B, a guess. Empty cellars under Camden House. |

The rooms of 221B are lamplit. Camden House is blue-black. Gaslight yellow is the strong colour: the lamp behind the bust, the street-lamp, and nothing else. The eye goes to the lit window, then across the street to the dark one, finds the gun, then goes back into 221B, room by room.

#### What must be on it

**221B**

| Room or thing | Draw | Story and book |
| --- | --- | --- |
| Hall and stair | Seventeen steps from the hall to the first floor. Number them small. | A Scandal in Bohemia, Adventures |
| Sitting-room | One large airy room, two broad windows to the street. Draw them as a bow, which a later story calls it. | A Study in Scarlet ch. 2 · The Beryl Coronet |
| The bust in the window | A wax head and shoulders in Holmes’s dressing-gown, lit from behind. A hole through the head. | The Empty House, Return |
| Mantelpiece | Letters pinned to the wood by a jack-knife. A bottle at the corner, a neat morocco case. | The Musgrave Ritual, Memoirs · The Sign of the Four ch. 1 |
| By the fire | Cigars in the coal-scuttle, tobacco in the toe of a Persian slipper. | The Musgrave Ritual |
| The opposite wall | “V. R.” in bullet holes. | The Musgrave Ritual |
| Chemical table | Bottles, test-tubes, an acid-burned top. | A Study in Scarlet · The Empty House |
| Bedroom door off the sitting-room | Holmes coming through it. Inside, a gramophone playing the Hoffmann Barcarolle. In the bow window, behind a curtain, the dummy. | The Mazarin Stone, Case-Book |
| Holmes’s bedroom | Holmes in bed, gaunt. Watson hidden behind the head of the bed. A small ivory box on the table. | The Dying Detective, His Last Bow |
| Mrs Hudson, by the bust | Low in the sitting-room, moving the bust every quarter of an hour. She works from the front, so that her shadow never shows. | The Empty House |
| Street door | Street boys running in: “the Baker Street division”. | A Study in Scarlet ch. 6 · The Sign of the Four |
| On the sitting-room table | A battered felt hat, and a goose. Mortimer’s stick, “Penang lawyer”. The cipher page with “Porlock”. | The Blue Carbuncle · The Hound ch. 1 · The Valley of Fear ch. 1 |

**Camden House and behind it**

| Room or thing | Draw | Story |
| --- | --- | --- |
| Front room | Bare, dusty. Holmes and Watson in the corner. | The Empty House |
| The window | Colonel Moran, an elderly man in an opera hat and evening dress, crouching at the window, which he has raised half a foot. The air-gun, which looks like a stick. | The Empty House |
| Back of the house | The yard, the wooden gate, the passage to Blandford Street. Holmes and Watson came in this way, through mews and stables. | The Empty House |

#### Journeys

Nine volumes. Each lights the rooms its stories use. Routes: “Watson, the night Holmes returned” (passage → yard → front room of Camden House → 221B), “Colonel Moran” (front door of Camden House → window), “Count Sylvius” (street door → sitting-room → bow window), “Culverton Smith” (street door → bedroom), “The Irregulars” (street → stair → sitting-room).

#### Words

- Name: “221B and Camden House”.
- Sheet note: “Doyle never draws the house. He gives seventeen steps, two bedrooms and one sitting-room with broad windows on the first floor, and a house opposite. The rest of the plan is a guess. Objects from many stories are shown together. The bust and the gun are one April evening in 1894.”
- A note for the bust: “Monsieur Oscar Meunier of Grenoble made it in wax. Mrs Hudson moves it every quarter of an hour, working from the front so that her shadow never shows. Moran’s bullet goes through the head and flattens on the wall.”
- Captions: “Seventeen steps”, “V. R.”, “Every quarter of an hour”, “Behind the head of the bed”.

#### Sources

[Project Gutenberg 108](https://www.gutenberg.org/cache/epub/108/pg108.txt) for The Empty House, [834](https://www.gutenberg.org/cache/epub/834/pg834.txt) for The Musgrave Ritual, [1661](https://www.gutenberg.org/cache/epub/1661/pg1661.txt) for the steps and the bow window, [244](https://www.gutenberg.org/cache/epub/244/pg244.txt) for the rooms, [2350](https://www.gutenberg.org/cache/epub/2350/pg2350.txt) for The Dying Detective, [69700](https://www.gutenberg.org/cache/epub/69700/pg69700.txt) for The Mazarin Stone. Nothing else. No museum, no television set.

#### Traps

- The bust is shot from Camden House, not from the street.
- The Mazarin Stone uses a dummy and is told in the third person. It is a different night from The Empty House.
- Watson has moved out in some stories. Draw his bedroom only as “Watson’s room, upstairs”, a guess.
- The word deerstalker is not in the stories. Holmes wears an ear-flapped travelling cap on a train in Silver Blaze. Put no hat on him indoors.

#### Done when

- The sight line from the gun to the bust is clear of every object.
- All ten things on the sitting-room list can be found with the picture at full size.
- Yellow is in two places only.
- Choosing The Return lights the bust, both houses and the yard.

<a id="tale-two-cities"></a>
## A Tale of Two Cities

**Works** `a-tale-of-two-cities` · **Sheet** `two-cities` new · **Form** city map · **Order** A · **Size** L

### The picture

London on the left and Paris on the right, drawn to one scale, face each other across a narrow middle panel that holds the road between them. Each city has the same set of places: a bank, a court, a prison, a home, a crowd. In London they are drawn in ink. In Paris the same kinds of place are stained red: wine running in the gutter of Saint Antoine, a word written on a wall in it, the Bastille, the guillotine. Darnay is tried in both cities. Carton walks in both.

**Why this one.** The title is the picture. Dickens pairs the cities chapter by chapter, and the plot moves people between them along one road. At one scale the reader can compare the walks that matter: from Soho to the Old Bailey, and from La Force to the guillotine.

**What there is now.** No sheet. `data/plates/britain.json` has 56 scenes, 40 places and 5 short routes. Do not use the braid proposed in the research file.

### Composition

Chart `land`, `survey` true, `layout` urban, `"panels": { "x": [560, 840] }`. Write “Scales differ” under the title: the two cities share one scale, the road does not.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| London, 1775–1792 | 14, 14, 546, 932 | 128 units to the kilometre. Fields at the top, the City in the middle, the Thames, Lambeth below. |
| The road | 560, 14, 280, 932 | Title box at the top, a small true map of the road in the middle, compass at the bottom. |
| Title box | 575, 30, 250, 170 | “A Tale of Two Cities”, “Charles Dickens”, “London, the road, Paris”, “Scales differ”. |
| Map of the road | 561, 260, 278, 440 | Kent, the Strait of Dover, Picardy and the Île-de-France, at 155 units to a degree of latitude. |
| Paris, 1775–1793 | 840, 14, 546, 932 | The same 128 units to the kilometre. The road from the north at the top, the wall crossing the panel with its barrier, the Seine near the bottom. |

Rules:

- London: x = 14 + (longitude + 0.1440) × 8859, y = 14 + (51.543 − latitude) × 14234.
- Road: x = 561 + (longitude + 0.25) × 99.2, y = 260 + (51.62 − latitude) × 155.
- Paris: x = 840 + (longitude − 2.3195) × 9367, y = 14 + (48.912 − latitude) × 14234.

Street plans of the period: [Horwood’s London](https://en.wikipedia.org/wiki/Richard_Horwood) of the 1790s and the [Turgot plan of Paris](https://en.wikipedia.org/wiki/Turgot_map_of_Paris), with the [wall of the Fermiers généraux](https://en.wikipedia.org/wiki/Wall_of_the_Fermiers_g%C3%A9n%C3%A9raux) added, since it stands by 1791. Draw the main streets and the river from these. Draw blocks only near the places below.

Colours: both cities on the same pale paper. London’s ink is grey-brown. Paris uses the same ink, and wine red is the one strong colour, used in Paris only: the spilled cask, the word on the wall, the Bastille, the guillotine. The eye starts at the guillotine, runs east along the Seine to the Bastille and the wine-shop, jumps across the road panel to London, and finds the same court, prison and bank in grey.

### What must be on it

Checked in the text (Project Gutenberg 98: Book the First, Second and Third). “Estimate” means that Dickens gives a district and not a spot.

**London**

| Place | At (x, y) | Draw and say | Book, chapter |
| --- | --- | --- | --- |
| Tellson’s Bank, by Temple Bar | 298, 432 | Main place. A dark old house beside the Bar, a stool outside it for Jerry Cruncher. | II, 1 |
| The Old Bailey and Newgate | 388, 401 | Main place. Caption: “The first trial, 1780”. Darnay is tried for treason and freed because Carton looks like him. | II, 2–3 |
| Hanging-sword-alley, Whitefriars | 346, 434, estimate | Jerry’s lodging. | II, 1 |
| The Temple | 318, 445 | Stryver’s chambers, King’s Bench Walk. Carton works for him at night. | II, 5 |
| The tavern | 360, 425, estimate | Down Ludgate Hill to Fleet Street and up a covered way. Carton and Darnay dine after the trial. | II, 4 |
| Doctor Manette’s house | 130, 420, estimate | Main place. “A quiet street-corner not far from Soho-square”. A plane-tree in the yard, a golden arm on the wall of the hall, the echoing footsteps. | II, 6 |
| Fleet Street | 330, 440 | Cly’s funeral procession, a mob behind it. | II, 14 |
| Saint Pancras church | 136, 129 | “Far off in the fields”. Fields round it. Jerry digs at night and finds the coffin full of stones. | II, 14 |
| London Bridge | 512, 511 | The road to Dover starts here. | I, 2 |
| Vauxhall Gardens | 220, 804, `minZoom` 1.5 | Stryver’s plan for courting Lucie. | II, 12 |

**The road**, at 155 units to a degree

| Place | At (x, y) | Draw and say | Book, chapter |
| --- | --- | --- | --- |
| Shooter’s Hill | 592, 283 | The Dover mail climbs it in the mud, November 1775. Caption: “Recalled to life”. | I, 2 |
| Dover, the Royal George | 716, 336 | Lucie hears that her father is alive. | I, 4 |
| The packet | in the strait | A small ship. | I, 4 |
| Calais | 770, 364 | The packet’s port. | I, 4 · II, 3 |
| Beauvais | 794, 599 | Manette’s birthplace. Darnay passes through it under escort at dusk, 1792. | III, 1, 10 |
| The Marquis’s château and village | an arrow off the road at 820, 470 | Caption: “Dickens does not say where”. The fountain where Gaspard hangs. | II, 8–9, 15 |
| Paris | 819, 688 | Join it to the Paris panel’s top edge with a dashed line. | — |

**Paris**

| Place | At (x, y) | Draw and say | Book, chapter |
| --- | --- | --- | --- |
| The isolated house | 1217, 64, estimate | Two-thirds of a league past the North Barrier. Manette is brought here in December 1757. | III, 10 |
| The North Barrier | 1217, 408, estimate | A gate in the wall. Darnay is taken here, and the coach leaves here at the end. | III, 1, 13 |
| Defarge’s wine-shop | 1355, 861, estimate | Main place. In the narrow street of Saint Antoine, a broken cask, the gutter red, “BLOOD” written on a wall. The garret over the fifth floor, where Manette makes shoes. | I, 5–6 |
| The Bastille | 1306, 851 | Main place. Red. “One Hundred and Five, North Tower”. Defarge searches the cell after the fall. | I, 6 · II, 21 |
| La Force | 1178, 817 | Darnay’s prison. An upper window he can sometimes reach at three in the afternoon. | III, 1, 5 |
| The wood-sawyer’s corner | 1190, 790, estimate | From two to four every day, in all weathers, Lucie waits here. | III, 5 |
| The Conciergerie | 1084, 805 | Carton changes clothes with Darnay here. | III, 13 |
| The Tribunal | 1080, 815 | Captions: “The second trial, freed” and “The third trial, condemned”. | III, 6, 9–10 |
| The Abbaye | 981, 840 | Gabelle writes from this prison. | II, 24 |
| Tellson’s, Paris | 1000, 830, estimate | In the Saint Germain quarter, a courtyard with a grindstone. The mob sharpens its blades. | III, 2 |
| The family’s lodging | 1010, 810, estimate | “High up in a removed by-street” near the bank. Miss Pross and Madame Defarge fight here, and Madame Defarge dies. | III, 3, 14 |
| Pont-Neuf | 1048, 790 | Miss Pross crosses it to shop. | III, 8 |
| Good Republican Brutus of Antiquity | 1040, 770, estimate | The wine-shop where she meets her brother Solomon. | III, 8 |
| The street by the fountain | 1250, 760, estimate | The Marquis’s carriage kills Gaspard’s child. | II, 7 |
| The guillotine | 856, 674, estimate | Main place, red. Carton and the seamstress. | III, 15 |

### Journeys

Three volumes, the book’s three books: “Recalled to Life”, “The Golden Thread”, “The Track of a Storm”. Nine routes.

| Route | Stops | Book |
| --- | --- | --- |
| Lorry, 1775 | Tellson’s → London Bridge → Shooter’s Hill → Dover → Calais → Paris → Wine-shop → back to Dover with Manette | I |
| Manette | Isolated house → The Bastille → Wine-shop → Doctor Manette’s house → La Force → The Tribunal | I–III |
| Darnay | Old Bailey → Doctor Manette’s house → The Temple → Dover → Beauvais → North Barrier → La Force → The Tribunal → The Conciergerie → North Barrier, as Carton | II–III |
| Carton | The Temple → The tavern → Doctor Manette’s house → Good Republican Brutus → The Conciergerie → The guillotine | II–III |
| Lucie | Dover → Wine-shop → Doctor Manette’s house → Tellson’s, Paris → The family’s lodging → The wood-sawyer’s corner → North Barrier | I–III |
| Jerry Cruncher | Hanging-sword-alley → Tellson’s → Old Bailey → Fleet Street → Saint Pancras church, and later The family’s lodging | II–III |
| Madame Defarge | Wine-shop → The Bastille → The Tribunal → The family’s lodging | II–III |
| The Marquis | The street by the fountain → The château | II |
| Miss Pross | The family’s lodging → Pont-Neuf → Good Republican Brutus → The family’s lodging | III |

Regions for the menu: “The City and Temple Bar”, “Soho”, “The road”, “Saint Antoine and the Bastille”, “The islands and the prisons”.

### Words

- Name: “Two Cities”. Title box as above.
- Sheet note: “London and Paris at one scale. The streets are from plans of the period. Dickens names the bank, the courts, the prisons and the quarters, but not the street-corner in Soho, the wine-shop or the lodging, so these are placed in the districts he names. The road between is drawn smaller. Red marks what Paris spills.”
- A note for the wine-shop: “A cask falls from a cart and breaks. The whole street kneels to drink the wine from the stones. A tall joker dips his finger in the lees and writes BLOOD on the wall.”
- A note for the Tribunal: “Darnay is acquitted here, and is arrested again the same night. At the next hearing a paper that Defarge found in the Bastille is read out. It is in Manette’s own hand.”
- Captions: “Recalled to life”, “One Hundred and Five, North Tower”, “Three in the afternoon”, “Dickens does not say where”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 98](https://www.gutenberg.org/cache/epub/98/pg98.txt) | Everything. The chapters restart in each book: give book and chapter. |
| [Horwood](https://en.wikipedia.org/wiki/Richard_Horwood), [Turgot](https://en.wikipedia.org/wiki/Turgot_map_of_Paris), [the Fermiers généraux wall](https://en.wikipedia.org/wiki/Wall_of_the_Fermiers_g%C3%A9n%C3%A9raux) | The streets and the wall. Use the scans they link to, which are in the public domain. |
| [La Force on Wikipedia](https://en.wikipedia.org/wiki/La_Force_Prison) and [Place de la Concorde](https://en.wikipedia.org/wiki/Place_de_la_Concorde) | Where La Force stood, and where the guillotine stood in 1793 |
| `data/plates/britain.json`, entry `a-tale-of-two-cities` | Scenes, already tied to chapters |

### Traps

- Dickens never names the square of the guillotine. In late 1793 it stood in the Place de la Révolution. Keep it an estimate and say so.
- Dickens names the North Barrier only for 1757. The barriers that Darnay and the escaping coach pass are not named. The sheet uses the north one because the road to the coast leaves by it. Say so in its note.
- Darnay is held in La Force, and moved to the Conciergerie only before the end. The Abbaye is Gabelle’s prison.
- The garret is in Saint Antoine, over the wine-shop. It is not in the Bastille.
- Manette is “the Doctor of Beauvais”. The 1757 house is outside Paris, not in Beauvais.
- The wall of the Fermiers généraux is not there in 1757 or 1775. Draw it, and say in the note that it belongs to 1792 and 1793.
- Carton and Darnay look alike, but Carton is not related to anyone in the book. No family lines.
- Jerry’s coffin at Saint Pancras holds stones. Cly turns up alive in Paris as a spy.

### Done when

- London and Paris have the same scale bar, and the two panels can be compared street for street.
- Red appears in Paris only, in four places.
- Darnay can be found at three trials: one in London, two in Paris.
- Choosing “The Track of a Storm” lights the road and Paris, and leaves London dark except Soho and the Temple.
- Every estimate has a dashed badge and a note that says which district Dickens gives.

<a id="woman-in-white"></a>
## The Woman in White

**Works** `the-woman-in-white` · **Sheet** `woman-in-white` new · **Form** board · **Order** A · **Size** M

### The picture

Two white ribbons run across the sheet, one above the other: Laura above, Anne below. They are two women who look alike, daughters of one father. Each ribbon carries a name, written along it in coloured ink. In the middle of the sheet, six days of July 1850 are spread wide, one column to a day. On the 25th Anne’s ribbon ends at a house in St John’s Wood. On the 26th Laura arrives in London by train. On the 27th Laura is taken into an asylum in Anne’s clothes. There the names cross: Laura’s ribbon carries “Anne Catherick” and Anne’s grave carries “Laura, Lady Glyde”. At the right end, the names cross back, when the false inscription is struck off the stone.

**Why this one.** The plot is one swap, and it fails by one day. Fosco: “Dead on the 25th, and Lady Glyde was not to arrive in London till the 26th!” Walter proves it with papers: a death certificate, a letter, a stable’s order book. A map of Cumberland, Hampshire and London cannot show a date. A board can show the two lives, the six days and the papers in one sight.

**What there is now.** No sheet. `data/plates/britain.json` has 72 scenes and the July 1850 chronology, with a note on the variant date. Its proposals are not to be used.

### Composition

Board. Across: time, in four zones of different scale, each labelled at the top. Down: what each band holds.

| Zone across | x | Scale |
| --- | --- | --- |
| Before | 40 to 230 | Order only. “Years before” at the top. |
| 31 July 1849 to 21 July 1850 | 250 to 630 | 32.5 to a month: 31 July 1849 at 255, 22 December at 410, 11 June 1850 at 591. |
| 22 to 27 July 1850 | 640 to 1000 | 60 to a day: 22nd at 670, 23rd at 730, 24th at 790, 25th at 850, 26th at 910, 27th at 970. Thin vertical day rules. |
| After | 1010 to 1370 | Order only, ending with the heir. |

| Band down | y | What it holds |
| --- | --- | --- |
| Title box | 30, 30, 320, 140 | “The Woman in White”, “Wilkie Collins”, “Two women, one name”. |
| Narrators | 380 to 1370, 30 to 170 | Thin bars over the time each narrator tells, stacked where they overlap. |
| Laura | 200 to 380 | Her ribbon, about 40 thick, with figures in white at the marks. |
| The crossing | 390 to 520 | Between 850 and 1000 the name tags cross here in a large X. |
| Anne | 530 to 720 | Her ribbon to the 25th. From the burial, the tombstone. |
| The papers | 760 to 940 | Each paper drawn as a small page, pinned by a fine line to its mark above. |

Colour for one distinction only: the name. The name “Laura” (Laura Fairlie, Lady Glyde) is in blue ink, the name “Anne Catherick” is in ochre. Ribbons, figures and papers are black, grey and white. Squint, and the blue and the ochre change places in the middle and change back at the right. The eye starts at the X, drops to the certificate and the order book below it, and then follows the ribbons outwards.

### What must be on it

Checked in the text (Project Gutenberg 583). It follows Collins’s corrected text of 1861: Marian’s Blackwater diary begins on 11 June.

**Laura’s ribbon**

| Mark | x | Name tag from here | Where in the book |
| --- | --- | --- | --- |
| Born, 27 March 1829 | 60 | Laura Fairlie, blue | The Tombstone |
| Walter arrives at Limmeridge as drawing-master | 262 | — | First Epoch, Hartright |
| Married to Sir Percival, 22 December 1849 | 410 | Lady Glyde, blue | Tombstone, Marian |
| Italy, the tomb of Cecilia Metella | 480 | — | Second Epoch, Marian |
| Blackwater Park, 11 June 1850 | 591 | — | Marian |
| The boat-house: Anne speaks to her | 598 | — | Marian, 17–19 June |
| Leaves Blackwater by train | 910 | — | Michelson |
| Arrives at Waterloo Bridge station at three. Fosco’s fly takes her to a house near Leicester Square, not to St John’s Wood | 925 | — | Fosco |
| Drugged. Her clothes taken at night, Anne’s put on her | 950 | — | Fosco |
| Into the asylum, 27 July | 970 | Anne Catherick, ochre | Hartright, Third Epoch |
| Marian finds her and gets her out, 15 October | 1060 | no tag: grey dashes | Hartright |
| At her own grave at Limmeridge | 1090 | — | Second Epoch, Hartright |
| Hiding in London, then Fulham | 1130 | — | Hartright |
| Marries Walter | 1200 | — | Hartright |
| Limmeridge: her uncle’s tenants hear the papers read | 1260 | Laura, blue again | Hartright, conclusion |
| A son, born in February | 1330 | — | Hartright, conclusion |

**Anne’s ribbon**

| Mark | x | Name tag | Where |
| --- | --- | --- | --- |
| A girl of eleven at Limmeridge school. Mrs Fairlie gives her Laura’s old white frocks: “I will always wear white as long as I live.” | 150 | Anne Catherick, ochre | First Epoch, Mrs Fairlie’s letter |
| Shut in a private asylum by Sir Percival | 230 | — | Gilmore, Hartright |
| On the road at night, the last day of July 1849 (the year follows from the stone). She touches Walter’s shoulder. | 255 | — | Hartright |
| At Mrs Fairlie’s grave, washing the marble cross, three months later | 358 | — | Hartright |
| The boat-house at Blackwater | 598 | — | Marian |
| Brought to 5 Forest Road, St John’s Wood, Wednesday 24 July | 790 | — | Fosco |
| Dies there, of an aneurism, 25 July | 850 | the ribbon ends | The Doctor, Fosco |
| Buried at Limmeridge as Lady Glyde, in Mrs Fairlie’s grave, as she had wished | 880 to 1250 | Laura, Lady Glyde, blue, cut on a stone | The Tombstone |
| The inscription struck off | 1260 | Anne Catherick, July 25th, 1850, ochre | Hartright, conclusion |

Draw the tombstone large in Anne’s band, from 1020 to 1240, with the full inscription as the book gives it: “Sacred to the Memory of Laura, Lady Glyde … Born March 27th, 1829; married December 22nd, 1849; died July 25th, 1850.” At 1260 draw it again, small, with one line.

**The papers**, each pinned to its mark

| Paper | x | Words on it, at most twelve |
| --- | --- | --- |
| Mrs Fairlie’s letter | 150 | “I will always wear white” |
| Anne’s anonymous letter to Laura | 350 | A warning against the marriage |
| The marriage settlement | 400 | Her £20,000 to him if she dies childless |
| Marian’s diary, Fosco’s postscript | 603 | “Admirable woman” in his hand |
| The certificate | 850 | “Lady Glyde … died … 25th July 1850 … Aneurism” |
| Sir Percival’s letter | 870 | Dated from Hampshire, 25 July. Lady Glyde travels on the 26th. |
| The livery stable’s order book | 910 | “July 26th, 1850. Brougham to Count Fosco, 5 Forest Road. Two o’clock. (John Owen).” |
| The asylum owner’s word | 970 | Received on the twenty-seventh of July |
| The marriage register at Old Welmingham | 1150 | Burned in the vestry, with Sir Percival |
| Fosco’s confession | 1220 | Written on slips through one night, till four |

**The narrators**, in the order they tell: Walter Hartright, Vincent Gilmore, Marian Halcombe, Marian again, Frederick Fairlie, Eliza Michelson, Hester Pinhorn, the Doctor, Jane Gould, the Tombstone, Walter, Mrs Catherick, Walter, Count Fosco, Walter. Fosco’s bar stands over the six days, so the reader sees that the middle of the story is told near the end.

### Links

| From | To | Kind | Where |
| --- | --- | --- | --- |
| Laura’s white frocks | Anne at eleven | Fine grey line, “her clothes” | First Epoch |
| Anne’s clothes | Laura on the 27th | Fine grey line, “her clothes” | Fosco |
| Laura | Anne | Dotted, “half-sisters: Walter’s inference” | Hartright, after Mrs Catherick |
| The certificate | Anne’s death | Solid, labelled “Lady Glyde” | The Doctor |
| The order book and the letter | Laura on the 26th | Solid | Hartright, Fosco |

### Words

- Name: “Two Women, One Name”.
- Sheet note: “Laura Fairlie and Anne Catherick look alike. On 25 July 1850 Anne dies under Laura’s name. The next day Laura comes to London, and the day after she is shut away under Anne’s. Walter undoes it with papers that prove the order of two days. The dates are those of Collins’s corrected text.”
- A note for the order book: “Fosco orders a fly for two o’clock on the 26th to meet Lady Glyde at the station. Walter finds the entry and the driver. It shows that she was alive a day after her death was registered.”
- A note for the tombstone: “Anne lies beside Mrs Fairlie, as she wished, under Laura’s name. The stone is the only narrator that does not speak.”
- Captions: “Dead on the 25th”, “Arrives on the 26th”, “Her clothes”, “Struck off”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 583](https://www.gutenberg.org/cache/epub/583/pg583.txt) | Everything. The Several Narratives, Fosco’s narrative and Walter’s conclusion hold the six days. |
| [Andrew Gasson, a chronological study](https://wilkiecollinssociety.org/the-woman-in-white-a-chronological-study/), Wilkie Collins Society | How Collins moved the dates in 1861 after The Times found the error |
| `data/plates/britain.json`, entry `the-woman-in-white` | The scenes and the variant date, with line numbers |

### Traps

- The serial and the first edition say 28 July. The corrected text, which Gutenberg prints, says 25 July. Use 25 July and say so in the note. Do not mix dates from the two texts.
- Anne dies of a heart disease, an aneurism. Fosco did not kill her. His plan needed her alive one day longer.
- The house where Laura is drugged is near Leicester Square, not Fosco’s house in St John’s Wood. Fosco’s own fly, ordered from St John’s Wood, carries her there.
- Laura and Anne are half-sisters only by Walter’s reasoning. Draw the link dotted.
- Sir Percival’s secret is a forged entry in a marriage register: his parents never married. It is not his wife’s money. He dies in a fire in the vestry, where the book is kept.
- The woman on the road is Anne, not Laura. The title belongs to Anne.
- Marian is Laura’s half-sister on the mother’s side. Do not join her to Anne.

### Done when

- At a squint, the blue and the ochre are seen to cross in the middle and cross back at the right.
- The six July days are wider than the year before them.
- The certificate and the order book sit one column apart, under the 25th and the 26th.
- The tombstone is the largest object on the sheet, and its inscription can be read at full size.
- Every mark has a narrator, and Fosco’s bar is over the six days.

<a id="wuthering-heights"></a>
## Wuthering Heights

**Works** `wuthering-heights` · **Sheet** `wuthering-heights` new · **Form** family tree · **Order** A · **Size** M

### The picture

Two houses four miles apart, and two families who marry across the gap twice. On the left are the Earnshaws of Wuthering Heights, on the right the Lintons of Thrushcross Grange. In the middle stands Heathcliff, black. He has no parents on the tree, only a dashed line from the Earnshaw children: a child brought home from the streets of Liverpool. From his card two black arrows rise, one to each house. Under each house a row of small chips names its owners in turn, and Heathcliff’s chip is the only black one in both rows. Across the top runs the window ledge Lockwood reads in the oak closet, with its three scratched names. Under them, the two Catherines show which names each of them bore. The mother was born an Earnshaw and married a Linton. The daughter was born a Linton, married a Heathcliff, and is to marry an Earnshaw.

**Why this one.** The book is a story of inheritance told by a servant to a tenant. A reader loses track of who is whose cousin, and how a foundling ends up owning both houses. A tree with the property beside it shows both at once. The names on the ledge are the book’s own diagram of it, and Lockwood reads them in chapter III, long before he can understand them.

**What there is now.** No sheet. Another lane was asked to draw this tree as a kit example, but its kit tree is Middlemarch. Draw this one from this brief.

### Composition

Chart `genealogy`. Earnshaws left, Lintons right, Heathcliff in the middle. Generations run down. Cards 34 high. Heathcliff, both Catherines, Edgar, Hindley, Hareton and Linton Heathcliff get `major` and larger cards.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 24, 24, 330, 120 | “Wuthering Heights”, “Emily Brontë”, “Two houses, three generations”. |
| The window ledge | 380, 28, 996, 92 | A long board of dark oak, the three names cut into it in pale scratched capitals, evenly spaced. Under each name, the key described below. |
| Wuthering Heights | 40, 150, 300, 110 | A low stone farmhouse, a few stunted firs and gaunt thorns all leaning one way. Over the door, small: “1500 · Hareton Earnshaw”. |
| Its owners | 40, 268, 300, 26 | Four chips. |
| Thrushcross Grange | 1060, 150, 300, 110 | A house in a park, trees round it. |
| Its owners | 1060, 268, 300, 26 | Five chips. |
| The tree | 24, 320, 1352, 480 | Rows at y = 350, 500, 700. |
| The graves | 560, 820, 280, 120 | Three headstones on a slope, heath over the low wall. |
| Key | 24, 906, 520, 34 | Earnshaw, Linton, Heathcliff, kinds of line. |

Colour: Earnshaw cards in peat brown, Linton cards in a quiet park green, Heathcliff in black. The black is used for nothing else but his card, his two arrows and his two owner chips. At a squint the eye should see a dark figure in the middle reaching into both corners.

**The window ledge.** The names in the book’s order: “Catherine Earnshaw”, “Catherine Heathcliff”, “Catherine Linton”. Under each, two small marks labelled “mother” and “daughter”. A filled dot means a name she was born with, an open ring a name she married into. A dashed ring with a date means a marriage still to come.

| Name on the ledge | Mother | Daughter |
| --- | --- | --- |
| Catherine Earnshaw | filled dot, born 1765 | dashed ring, “1803” |
| Catherine Heathcliff | nothing: “never hers” | open ring, “1801” |
| Catherine Linton | open ring, “1783” | filled dot, born 1784 |

### What must be on it

Checked in the text (Project Gutenberg 768). The book prints only two years, 1801 and 1802, and one more in Nelly’s story: “the summer of 1778”. Every other year below follows from those three and from the ages and intervals Nelly gives. C. P. Sanger first worked the dates out in 1926.

**Row 1, y = 350**

| Person | x | Second line |
| --- | --- | --- |
| Mr Earnshaw | 140 | “died one October evening, 1777” |
| Mrs Earnshaw | 310 | “died about 1773” |
| Mr Linton | 1090 | “magistrate, died of the fever 1780” |
| Mrs Linton | 1260 | “nursed Catherine, died 1780” |

**Row 2, y = 500**

| Person | x | Second line |
| --- | --- | --- |
| Frances | 90 | “Hindley’s wife, died 1778” |
| Hindley Earnshaw | 240 | “1757–1784, ruined by gaming” |
| Heathcliff, a son | 365 | Small, faded card: “died in childhood” |
| Catherine Earnshaw | 490 | “1765–1784” |
| Heathcliff | 700 | “a foundling with one name, died 1802” |
| Isabella Linton | 920 | “died near London, 1797” |
| Edgar Linton | 1150 | “died 1801” |

**Row 3, y = 700**

| Person | x | Second line |
| --- | --- | --- |
| Hareton Earnshaw | 165 | “born June 1778” |
| Catherine Linton, her daughter | 560 | “born 20 March 1784” |
| Linton Heathcliff | 810 | “1784–1801” |

**Others**

| Person | Box centre | Second line, and link |
| --- | --- | --- |
| Ellen Dean | 330, 620 | “Hindley’s foster-sister, who tells the story”. Dotted to Hindley, “foster-sister”. |
| Mr Lockwood | 1200, 760 | “tenant of the Grange, 1801”. Dotted to Heathcliff, “landlord”. |

**The owner chips**

| House | Chips, left to right |
| --- | --- |
| Wuthering Heights | Mr Earnshaw, to 1777 · Hindley, 1777–1784 · Heathcliff, 1784–1802 · Hareton, from 1802 |
| Thrushcross Grange | Mr Linton, to 1780 · Edgar, 1780–1801 · Linton, 1801 · Heathcliff, 1801–1802 · Catherine, from 1802 |

**The graves.** Three headstones: Catherine’s in the middle, grey and half buried in heath. Edgar’s on the Grange side, with turf and moss at its foot. Heathcliff’s on the other, still bare. A caption: “He bribed the sexton to pull away the side of her coffin, and slide his out too.”

### Links

| Link | Kind | Where in the book |
| --- | --- | --- |
| Mr and Mrs Earnshaw → Hindley, Catherine, the son who died | children. Bar at y = 420. | IV |
| Earnshaw bar → Heathcliff | dashed, grey. Extend the bar to x = 700. Label “brought from the streets of Liverpool, 1771”. | IV |
| Mr and Mrs Linton → Isabella, Edgar | children. Bar at y = 430. | VI |
| Hindley and Frances → Hareton | marriage, about 1777. Child. | VI, VIII |
| Catherine and Edgar → Catherine | marriage, 1783. Run the line from Catherine up to y = 462, right over Heathcliff and Isabella to Edgar. Drop the child at x = 560. | IX, XVI |
| Heathcliff and Isabella → Linton | marriage, eloped January 1784. Line at y = 500. | XII, XVII |
| Catherine and Linton | marriage, 1801, “forced”. Line at y = 700. | XXVII, XXVIII |
| Catherine and Hareton | dashed. Label “to marry on New Year’s Day”. Line at y = 760. | XXXIV |
| Heathcliff → his Heights chip | black arrow, “mortgagee, 1784” | XVII |
| Heathcliff → his Grange chip | black arrow, “claims the lands, 1801” | XXX |

Run the two black arrows up from the top of Heathcliff’s card to y = 312, then out along that line to the chips. They must not touch a card in row 1.

### Words

- Name: “Wuthering Heights: Two Houses”.
- Sheet note: “Mr Earnshaw brings a foundling home to the Heights and names him Heathcliff, after a son who died. Thirty years later Heathcliff owns the Heights and holds the Grange. The Heights comes to him on Hindley’s debts. The Grange comes through his son Linton, who dies soon after his forced marriage. When Heathcliff dies the two houses go back to the last Earnshaw and the last Linton, who are to marry.”
- A note for the Heights chips: “Hindley mortgaged every yard of land he owned to pay for his gaming. Heathcliff was the mortgagee.”
- A note for the Grange chips: “Edgar’s land could pass only to a male heir. He had no son, so it went to his sister’s boy. Heathcliff kept the lands in Linton’s right and Catherine’s: ‘I suppose legally,’ says Nelly.”
- A note on the ledge: “Lockwood reads these names on his first night. One Catherine was born under the first and married under the third. The other moves through them in the opposite order.”

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 768](https://www.gutenberg.org/files/768/768-h/768-h.htm) | Everything. The family in IV, VI, VIII, IX, XVI and XVII. The property in XVII and XXX. The graves in XVI, XXIX and XXXIV. |
| [Wikipedia, “Wuthering Heights”](https://en.wikipedia.org/wiki/Wuthering_Heights) | The entail on the Grange explained, and Sanger’s work on the dates |
| `data/plates/britain.json`, entry `wuthering-heights` | Places and scenes, with chapters |

### Traps

- Two Catherines. Never call the daughter “Cathy” on the sheet. The book uses that name for both.
- “Linton” is a person as well as a surname. Label him “Linton Heathcliff” in full.
- Heathcliff was never adopted and never married Catherine. Draw no line between them. The ledge says what there is to say.
- The son who died in childhood was named Heathcliff. Do not join him to the living Heathcliff.
- Hareton is Hindley’s son, not Heathcliff’s. In II Lockwood guesses wrongly about everybody. Use none of his guesses.
- Lockwood rents the Grange, not the Heights. His landlord is Heathcliff.
- Isabella dies in the south, near London, not on the moor.
- Joseph and Zillah are servants. Leave them off the tree.

### Done when

- At a squint, a black card in the middle reaches into both top corners.
- The three ledge names, and the dots and rings under them, can be read without the text.
- Catherine’s marriage line passes over Heathcliff, and her daughter’s two husbands stand on either side of her.
- Every year on a card follows from the text or is shown as “about”.
- Heathcliff’s chip is black in both owner rows, and nothing else is black.

<a id="frankenstein"></a>
## Frankenstein

**Works** `frankenstein` · **Sheet** `frankenstein` new · **Form** board · **Order** A · **Size** M

### The picture

A section cut through the book, like a section cut through the ground. The book runs left to right, from Walton’s first letter to his last. The top layer is Walton, writing to his sister. Hanging under it, nearly as wide, is Victor, telling his life to Walton on the ship. Under Victor, in the middle, a narrower layer: the Creature, telling Victor his story by a fire in a hut on the glacier. At the bottom of that shaft lies the smallest layer: Safie’s letters to Felix, which the Creature copied in his hovel. One thin line climbs from those letters straight up through every layer to Walton, because Victor shows them to him on 26 August. At the far right, the Creature rises into Walton’s layer and speaks to him without anyone between them.

**Why this one.** Nobody in Frankenstein speaks to the reader directly. Every word reaches Margaret Saville inside Walton’s letters, and the Creature’s words come through two people first. The reader needs to see how deep each voice sits and for how long it holds the floor. A map would show where things happen, but not who is telling them.

**What there is now.** No sheet. Another lane is drawing an example board of these frames for the manual. Its box layout differs, but the facts must agree with this brief. A second sheet below maps the pursuit to the ice.

### Composition

Board. Across: the text, by words. The book has about 75,200 words. Run x from 40 to 1360, so one unit is about 57 words. Down: depth. Each voice hangs under the voice that carries it.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 24, 24, 360, 120 | “Frankenstein”, “Mary Shelley”, “Voices within voices”. |
| Chapter ruler | 40, 160, 1320, 30 | Ticks at the chapter starts below, numbers above. |
| Walton | 40, 200, 1320, 90 | Pale ice blue. |
| Victor | 137, 290, 1131, 130 | Warm ochre. |
| The Creature | 586, 420, 266, 140 | Dark green. |
| Safie’s letters | 716, 560, 12, 90 | Rose. Their substance takes under 200 words, about 4 units. Widen to 12 so it can be seen, and say so in its note. |
| Layer notes | 40, 690, 1320, 200 | One note per layer, set under its own layer. |
| Key | 40, 906, 700, 30 | Colours and marks. |

**Chapter ticks**, in the Gutenberg 84 text (the 1831 edition): Letter 1 at 40, Letter 2 at 61, Letter 3 at 84, Letter 4 at 89. Chapter 1 at 137, 2 at 169, 3 at 208, 4 at 255, 5 at 299, 6 at 341, 7 at 389, 8 at 451, 9 at 506, 10 at 545, 11 at 586, 12 at 637, 13 at 674, 14 at 709, 15 at 742, 16 at 795, 17 at 852, 18 at 886, 19 at 936, 20 at 982, 21 at 1044, 22 at 1109, 23 at 1169, 24 at 1215. “Walton, in continuation” at 1268.

Colour for one distinction only: the speaker. The ice blue, ochre, green and rose are the four voices, and nothing else on the sheet uses them. At a squint the reader sees a stepped shaft going down in the middle of the book.

### What must be on it

Checked in the text (Project Gutenberg 84, compared with the 1818 text, Gutenberg 41445).

| Layer | Speaks to | Where and when | Words | Note to set under it |
| --- | --- | --- | --- | --- |
| Robert Walton | His sister, Margaret Saville, in England | St Petersburgh, Archangel, then his ship in the ice. 11 December to 12 September. | About 10,800, or 14 in every 100 | “Walton writes down Victor’s story each night, as nearly as he can in Victor’s own words. Victor reads the notes and corrects them.” |
| Victor Frankenstein | Walton | Aboard the ship, over a week in late August | About 49,200, or 66 in every 100 | “Told as a warning: ‘Learn my miseries and do not seek to increase your own.’” |
| The Creature | Victor | In a hut on the mountain, by a fire the Creature has lit | About 15,100, or 20 in every 100 | “His tale fills chapters 11 to 16. Every word comes to us through Victor and then Walton.” |
| Safie | Felix | Paris, while her father is in prison | Under 200 words, in chapter 14 | “The Creature copied Safie’s letters to Felix in his hovel. He gives Victor the substance, then the copies.” |

**Things pinned in the layers**, as small paper shapes:

| Thing | Layer | x | Label |
| --- | --- | --- | --- |
| Elizabeth’s letter | Victor | 365 | “Geneva, March 18th” |
| His father’s letter | Victor | 401 | “Geneva, May 12th: William is dead” |
| Three books | Creature | 745 | “Paradise Lost, Plutarch’s Lives, the Sorrows of Werter” |
| Victor’s journal, from the coat pocket | Creature | 759 | “He reads how he was made” |
| Safie’s letters | Safie | 722 | “Copies, in French” |
| Elizabeth’s letter | Victor | 1134 | “Geneva, May 18th” |

**The climbing line.** From Safie’s letters at 722 straight up, then right along the top of Walton’s layer to 1268. Label it “Shown to Walton, 26 August”. Walton says these letters, and the figure seen from the ship, convinced him more than anything Victor said.

**The Creature at the surface.** At 1326 a green step rises from nothing into Walton’s layer. Label: “Midnight. Over Victor’s body, the Creature speaks to Walton.” It is the only time the Creature speaks to anyone in the frame without Victor between them.

**Edition note**, small, beside the ruler: “Chapters of the 1831 text. In the 1818 text the Creature speaks in volume II, chapters III to VIII.”

### Words

- Name: “Voices within Voices”.
- Sheet note: “Mary Shelley’s Frankenstein comes to us as letters from an explorer to his sister. Inside the letters, Victor tells his life. Inside Victor’s life, the Creature tells his. Inside the Creature’s story, a family he watches tells theirs. The deeper the voice, the more hands it passes through.”
- Captions: “Who speaks”, “to whom”, “for how long”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 84](https://www.gutenberg.org/files/84/84-h/84-h.htm) | The 1831 text, chapter starts, word counts |
| [Project Gutenberg 41445](https://www.gutenberg.org/ebooks/41445) | The 1818 text, for the volume and chapter note |
| `data/plates/britain.json`, entry `frankenstein` | Scenes and places, with chapters |

### Traps

- Count words, not pages or chapters. The chapters differ in length by three to one.
- The Creature’s story begins with chapter 11 and ends with chapter 16. Chapter 17 opens with Victor again: “The being finished speaking.”
- Walton’s journal entries in Letter 4 (5, 13 and 19 August) belong to Walton’s layer.
- The Creature has no name. Do not call him Frankenstein.
- Safie’s letters were in French, written with the help of an old servant who knew it.
- Margaret never answers. Do not draw her as a speaker.

### Done when

- At a squint, a stepped shaft goes down in the middle of the book.
- Each layer’s width matches its share of words, within a few units.
- The climbing line and the Creature’s last speech can be found without the key.
- The ruler can be read and gives both editions.

### Second sheet: The pursuit to the ice

**Works** `frankenstein` · **Sheet** `frankenstein-pursuit` new · **Form** map · **Order** A · **Size** M

#### The picture

Europe from Ireland to the Urals, and the Arctic sea above it. One heavy line runs from Geneva down the Rhone to the Mediterranean, by ship to the Black Sea, then north through the steppe and the Russian forest to a frozen shore, and out onto the ice. There it stops at a broken edge. A short way beyond is Walton’s ship. A fainter line shows Victor’s earlier travels across Europe and Britain, so the reader sees that the chase is the longest journey in the book. In a panel on the right, a plan of the ice shows the last six weeks: a sledge passing half a mile off, a man on a floe at dawn, and a figure leaping from a cabin window into the dark.

**Why this one.** The book ends in a place no one names. The chase runs across half a continent, and Shelley gives only the rivers, the seas and the cold. A map makes the distance real and shows how far north Victor dies.

#### Composition

Chart `land`. Two panels, `"panels": { "x": [876] }`.

| Panel | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| The map | 24, 24, 840, 880 | North up. Lambert conformal conic on a sphere of radius 1: standard parallels 45° N and 70° N, central meridian 24° E, latitude of origin 58° N. Then x = 24 + (X + 0.4105) × 1147.3 and y = 24 + (0.3836 − Y) × 1147.3. Trace the coasts and rivers from Natural Earth through the same projection. Graticule every 10°, so the meridians lean together toward the pole. |
| Title box | 40, 690, 160, 120 | Over the Atlantic: “Frankenstein”, “Mary Shelley”, “The pursuit to the ice”. |
| On the ice | 890, 24, 486, 912 | A plan, not to scale. See below. |
| Scale bar and compass | 600, 860, 240, 40 | 500 miles. North arrow. |

Land in pale stone, sea in grey-blue, the sea ice as white with a blue edge. Colour for one distinction only: the pursuit line is deep red. Victor’s earlier travels are thin grey. Walton’s route is thin blue.

#### What must be on it

Places, with lon/lat and their position on the sheet. Estimates get dashed badges.

| Place | Lon, lat | x, y | Label |
| --- | --- | --- | --- |
| Geneva | 6.147, 46.202 | 251, 664 | “Home. The graves of William, Elizabeth and his father.” |
| Évian | 6.583, 46.383 | 258, 662 | “Elizabeth killed, the wedding night” |
| Chamounix | 6.870, 45.923 | 260, 672 | “The glacier. The Creature tells his tale.” |
| Ingolstadt | 11.425, 48.763 | 332, 630 | “The university. The Creature is made.” |
| Naples | 14.275, 40.735 | 345, 796 | “Victor born” |
| Lyon | 4.835, 45.764 | 232, 667 | Unlabelled point on the Rhone |
| Mouth of the Rhone | 4.846, 43.331 | 218, 714 | Estimate. “The blue Mediterranean. He hides in a ship for the Black Sea.” |
| Bosporus | 29.075, 41.119 | 573, 796 | Unlabelled |
| North shore of the Black Sea | 33.5, 46.3 | 625, 685 | Estimate. “He escaped, I know not how.” |
| St Petersburgh | 30.309, 59.938 | 557, 423 | “Walton, 11 December” |
| Archangel | 40.538, 64.543 | 633, 319 | “Walton hires his ship, 28 March” |
| A hamlet on the shore | 52.0, 68.3 | 695, 220 | Estimate. “He took a sledge and dogs, and the winter food.” |
| Walton’s ship | 45.0, 76.0 | 599, 89 | Estimate. “Many hundred miles from any land, as Walton believed.” |

Earlier travels, thin grey, through: Geneva, Ingolstadt, Geneva, Chamounix, Geneva, Strasburgh (284, 623), Mainz (297, 598), Cologne (286, 576), Rotterdam (262, 549), London (206, 539), Oxford (195, 530), Matlock (201, 503), the Cumberland lakes (196, 475), Edinburgh (205, 445), Perth (206, 436), an Orkney island (230, 391, estimate), Ireland (158, 439, estimate), Havre (195, 577), Paris (218, 599), Geneva, Évian.

**The pursuit**, deep red, in five legs:

| Leg | Through | Caption |
| --- | --- | --- |
| 1 | Geneva, Lyon, the mouth of the Rhone | “The windings of the Rhone” |
| 2 | By sea: past Bonifacio (271, 770), Messina (359, 850), Cape Matapan (470, 895), the Dardanelles (532, 817), the Bosporus, to the north shore. Dashed, for a ship. | “The fiend is on the same ship” |
| 3 | North shore, the steppe (757, 621), (755, 498), (706, 390), (706, 286), the hamlet. A loose wavering line. Every point is a guess. | “The courses of the rivers”. Region labels “Tartary” at 798, 618 and “Russia” at 661, 454, with no borders. |
| 4 | The hamlet, north over the sea ice to the floe | “Three weeks on the Frozen Ocean” |
| 5 | The floe, drifting to the ship | “The ice split” |

Along leg 3, three small marks for the Creature’s inscriptions, cut on trees and stones. Caption them: “My reign is not yet over”, “a dead hare; eat and be refreshed”, “Prepare! Your toils only begin.”

**Walton’s route**, thin blue: St Petersburgh to Archangel overland, then out of the White Sea and north to the ship. From the ship, a short blue arrow pointing back south-west: “12 September: returning to England.”

**On the ice**, the right panel, a plan of the last scene, top to bottom:

| Mark | Where in the panel | Label |
| --- | --- | --- |
| The ship in the pack ice | centre, 1130, 520 | “Walton’s ship” |
| The Creature’s sledge | 1000, 230, heading up | “31 July, about two o’clock. A gigantic figure on a dog sledge, half a mile off, going north.” |
| A crack across the ice | 950 to 1360, at y = 400 | “The ground sea. Before night the ice broke.” |
| Victor on a floe | 1260, 660 | “1 August, morning. One dog alive.” |
| An arrow southward from the ship | 1130, 600 to 1130, 880 | “11 September: the passage south is free” |
| The Creature leaping from the cabin window onto an ice raft | 1180, 470 | “Borne away by the waves and lost in darkness and distance.” Fade his raft into the top right corner. |

Down the right edge of the panel, Walton’s dates, small: 11 December, 28 March, 7 July, 5 August, 13 August, 19 August, 26 August, 2 September, 5 September, 7 September, 12 September.

#### Journeys

Three routes: “Victor’s pursuit”, “Victor’s travels before”, “Walton”. Give the pursuit `major`. Every estimated point has a note saying it is placed by guess.

#### Words

- Name: “The Pursuit to the Ice”.
- Sheet note: “After the deaths of Elizabeth and his father, Victor follows the Creature from Geneva for many months. He goes down the Rhone, across the sea to the Black Sea, and north through Tartary and Russia to a frozen shore. From there he crosses the ice by sledge for three weeks. Walton’s ship takes him off a floe. The book names no coast and no latitude for the end, so the shore and the ship are placed by guess.”

#### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 84](https://www.gutenberg.org/files/84/84-h/84-h.htm) | The pursuit in chapter 24. The ice in Letter 4 and in Walton’s continuation. |
| [Natural Earth, 1:50m physical vectors](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) | Coasts, rivers and the Arctic sea, public domain |
| `data/plates/britain.json`, entry `frankenstein` | Places and routes already found, with chapters |

#### Traps

- The book names no Mediterranean port, no Black Sea landing, no Arctic coast and no latitude. Mark all of them as guesses.
- “Tartary” meant the steppe from the Crimea eastward into Asia. Draw no border round it.
- Walton sails from Archangel, not from England.
- The ship is never said to reach the pole. Walton turns back on 12 September.
- The Creature does not die on the page. He is last seen going north on an ice raft.
- Victor buys his sledge and dogs some weeks before the coast. At the hamlet he trades it for one made for the ice.
- Do not straighten the land route into a road. Victor follows clues, the reports of peasants and the Creature’s own marks.

#### Done when

- At a squint, a red line climbs from Geneva to the top of the map.
- The grey earlier travels are visible but plainly second.
- Every guessed place has a dashed badge and a note.
- The ice panel can be read top to bottom as the last six weeks.
- Meridians converge, so the north feels far.

<a id="last-man"></a>
## The Last Man

**Works** `the-last-man` · **Sheet** `the-last-man` new · **Form** map · **Order** A · **Size** L

### The picture

A map from England to Rome, and one band across it whose width is the number of people still alive. It leaves London a hundred units wide: all that remained of England, not quite two thousand people. It crosses to Paris, sets out again from Versailles, and wastes away across Burgundy. At Dijon it is four units wide. Past Geneva it breaks into four separate threads: Adrian, Lionel, Clara and the boy Evelyn. One thread ends at Lake Como. Two end in the Adriatic. One reaches the shore near Ravenna, crosses the Apennines and enters Rome by the Porta del Popolo. From Rome a dotted line goes down the Tiber to the sea. It is a voyage the last man means to make, not one he makes. A narrow column at the right gives the count, date by date.

**Why this one.** The Last Man is a census that falls to one. Mary Shelley gives the numbers herself, and where they go: two thousand, fifteen hundred, eighty, fifty, four, three, one. A map with a band, in the manner of Minard’s map of Napoleon’s Russian campaign, lets the reader see the whole human race shrink along a road. No other picture of this book makes the same point.

**What there is now.** No sheet. `data/plates/britain.json` has 100 scenes, 33 places and five routes. `research/expansion-v6/plague-census.json` checks the counts at Dijon and the Jura against the text.

### Composition

Chart `land`. Two panels, `"panels": { "x": [1140] }`.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| The map | 24, 24, 1108, 912 | North up. x = 24 + (lon + 1.5) × 51.6, y = 24 + (52.3 − lat) × 74.2. This stretches latitude to keep shapes true near 46° N. Frame: 1.5° W to 20° E, 40.0° N to 52.3° N. |
| Title box | 700, 40, 420, 140 | Over Germany, which the story never enters: “The Last Man”, “Mary Shelley”, “From a nation to one man”. |
| Key, scale bar and compass | 30, 720, 230, 200 | Over Spain, which the story never enters. Band width: 1 unit for 20 people. 100 miles. North arrow. |
| The count | 1148, 24, 228, 912 | A column of rows, one per count. See below. |

Land pale, sea grey-blue, the Alps and the Apennines in light hachure. Colour for one distinction only: the band is a dark sepia, and nothing else on the sheet is that colour. The dotted voyage and the frame marker at the Sibyl’s cave are grey.

**Band widths.** 1 unit for every 20 people. 2,000 is 100 units, 1,500 is 75, 300 is 15, 80 is 4, 50 is 2.5. Below fifty, the scale cannot show people. From the sources of the Arveiron on, draw four threads, each 1.2 units wide and 3 units apart. Label each with its name at the point where it ends.

### What must be on it

Checked in the text (Project Gutenberg 18247, Colburn’s 1826 text).

**Places**, with lon/lat and their position on the sheet. Estimates get dashed badges.

| Place | Lon, lat | x, y | Label |
| --- | --- | --- | --- |
| Windsor | −0.604, 51.484 | 70, 85 | “Windsor Castle. Idris is buried here.” |
| London | −0.128, 51.507 | 95, 83 | “The muster, 20 November 2097” |
| Dover | 1.313, 51.128 | 169, 111 | “The sea has flooded the town” |
| Calais | 1.859, 50.951 | 197, 124 | “Twelve hours at sea, rowing” |
| Paris | 2.352, 48.857 | 222, 280 | “The impostor-prophet keeps some behind” |
| Versailles | 2.130, 48.805 | 211, 283 | “1,500 set out, 18 June 2098” |
| Fontainebleau | 2.701, 48.405 | 241, 313 | Unlabelled |
| Villeneuve-la-Guyard | 3.062, 48.341 | 259, 318 | Unlabelled |
| Auxerre | 3.567, 47.798 | 285, 358 | Unlabelled |
| Dijon | 5.042, 47.322 | 362, 393 | “Just eighty of us, 1 August” |
| Dole | 5.490, 47.093 | 385, 410 | Unlabelled |
| The foot of the Jura | 5.71, 46.84 | 396, 429 | Estimate. “Fifty, under a walnut tree” |
| Ferney | 6.108, 46.256 | 417, 472 | “An organ playing in the church” |
| Geneva | 6.143, 46.204 | 419, 476 | Unlabelled |
| The sources of the Arveiron | 6.93, 45.93 | 459, 497 | Estimate. “Four only excepted, the last of the species” |
| Milan | 9.190, 45.464 | 576, 531 | “Winter, in the Vice-Roy’s palace” |
| The Villa Pliniana, Lake Como | 9.140, 45.858 | 573, 502 | “Evelyn dies of typhus” |
| Venice | 12.316, 45.441 | 737, 533 | “Out past the Lido” |
| The storm | 13.2, 44.6 | 783, 595 | Estimate. “We three, alone” |
| The shore near Ravenna | 12.30, 44.43 | 736, 608 | Estimate. “Cast ashore” |
| Ravenna | 12.200, 44.418 | 731, 609 | Unlabelled |
| Forli | 12.041, 44.223 | 723, 623 | “White paint, three languages” |
| Spoleto | 12.739, 42.734 | 759, 734 | “Twenty-five days alone” |
| Rome, by the Porta del Popolo | 12.476, 41.912 | 745, 795 | “2100, last year of the world” |
| The Sibyl’s cave, near Naples | 14.035, 40.848 | 826, 874 | Grey. “Here, in 1818, the leaves are found” |
| Edge arrow, east | | 1132, 862 | “Constantinople, 2092: the plague is first met” |
| Edge arrow, south-east | | 1132, 930 | “Greece, where Clara wished to go” |

**The band**, left to right:

| Leg | Through | Width | Edges |
| --- | --- | --- | --- |
| 1 | London to Paris, “by different routes” | 65 | Dashed. The roads are not given. Two-thirds of the people go ahead in late November. |
| 2 | Windsor, Dover, Calais, Paris, from 1 January 2098 | 15 | Solid. Adrian’s division, 300. |
| 3 | Paris to Versailles | 75 | Solid. 1,400 mustered, about fifty French join. |
| 4 | Versailles, Fontainebleau, Villeneuve-la-Guyard, Auxerre, Dijon | 75 tapering to 4 | Solid. The book gives no count between the two ends. Taper evenly and put no numbers on the way. |
| 5 | Dijon, Dole, the foot of the Jura | 2.5 | Thirty die in a week at Dijon. |
| 6 | The Jura, Ferney, Geneva, the sources of the Arveiron | 2.5 narrowing to four threads | By the autumn equinox, four are left. |
| 7 | Over the Alps to Milan, then to the Pliniana | four threads | Draw the crossing dashed. The pass is not named. |
| 8 | The Pliniana, down the Po and the Brenta to Venice | three threads | Evelyn’s thread ends at the Pliniana, under a cypress. |
| 9 | Venice, out to sea, to the storm | three threads | Adrian’s and Clara’s threads end at the storm. |
| 10 | The storm, the shore near Ravenna, Forli, Spoleto, Rome | one thread | Small white ticks at towns along the way for the painted notices. |

At Ferney, draw a separate stub of two threads beside the band, ending at once. Label: “A father and his daughter, not of the fifty. She dies, and he twelve hours later.”

**The voyage that is only planned.** A grey dotted line from Rome down the Tiber to the sea, and off the bottom of the map. Label: “He means to go with books and his dog: past Naples, through Scylla and Charybdis, round Asia Minor and Syria, past the Nile, to the pillars of Hercules.”

**The count**, the right column. One row each: date, count, a short bar at the band’s width, place.

| Date | Count | Place and words |
| --- | --- | --- |
| 2092 | — | “Plague in Constantinople” |
| Summer 2096 | 1,000 | “London holds no more” |
| 20 November 2097, see the note | 2,000 | “Not quite two thousand: all that remained of England” |
| 1 January 2098 | 300 | “Adrian’s division leaves” |
| June 2098 | 1,400 | “Mustered, and about fifty French join” |
| 18 June 2098 | 1,500 | “Leave Versailles” |
| 1 August 2098 | 80 | “Enter Dijon” |
| A week later | 50 | “The foot of the Jura” |
| The autumn equinox, 2098 | 4 | “The sources of the Arveiron” |
| Winter 2098 | 4 | “Milan” |
| Summer 2099 | 3 | “Evelyn dies at Como” |
| 15 August 2099 | 3 | “Leave the Pliniana for Rome” |
| At sea | 1 | “Cast ashore near Ravenna” |
| 1 January 2100 | 1 | “And a dog. St Peter’s.” |

### Journeys

One route per leg of the band, all with `major`, named as in the table above. A separate route, “The planned voyage”, without `major`, drawn dotted. Give every estimated point a note saying it is placed by guess.

### Words

- Name: “The Last Man: From a Nation to One”.
- Sheet note: “In Mary Shelley’s novel a plague empties the world at the end of the twenty-first century. In November 2097 the English who are left, not quite two thousand, set out for Switzerland. Fifteen hundred leave Versailles in June 2098. Eighty reach Dijon, and fifty the Jura. Four cross the Alps. Lionel Verney, the last, comes to Rome alone.”
- A note for Rome: “On the first day of 2100, as near as he can find it by the stars, Verney climbs St Peter’s and carves the year on its topmost stone.”
- A note for the Sibyl’s cave: “The book’s own frame. A visitor to Naples in 1818 finds the story written on leaves in the Sibyl’s cave.”

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 18247](https://www.gutenberg.org/cache/epub/18247/pg18247.txt) | Everything. The counts in volume III. |
| `research/expansion-v6/plague-census.json` | Line numbers for the counts at Dijon and the Jura |
| `data/plates/britain.json`, entry `the-last-man` | Places and routes already found |
| [Natural Earth, 1:50m physical vectors](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) | Coasts, rivers and lakes |

### Traps

- The book says the plan to leave was made “in the autumn of this year 2096”. Yet a letter dated 30 December 2097 comes before the last party leaves on 1 January 2098, and the others had gone only “some weeks” before. Use November 2097 for the muster and say so in the note.
- The father and daughter at Ferney are not among the fifty. Lionel had called the fifty the only people left alive.
- The four are Adrian, Lionel, Clara and Evelyn. Idris, Alfred, Raymond and Perdita are dead before the band leaves England.
- The voyage at the end is a plan. The book stops before he sails.
- The pass over the Alps is not named. Do not choose one.
- The counts between Versailles and Dijon are not given. Put none on the map.
- Lionel tells it, but the frame belongs to an unnamed visitor of 1818. Keep the cave grey and small.

### Done when

- At a squint, a dark band goes from England to Burgundy and thins to a hair before the Alps.
- The four threads can be counted, and each ends where its person dies.
- Every count in the right column matches a width on the map.
- Every guessed place has a dashed badge.
- The planned voyage is plainly dotted and grey.

# Voyages and wagers: briefs

Thirteen groups, fifteen works. Every old book here has a free text, and the contents tables were checked against it. Chapter numbers are those of the edition named in each brief. *One Hundred Years of Solitude* and *Pedro Páramo* are in copyright, and their briefs were written from the repository’s records and published guides.

<a id="don-quixote"></a>
## Don Quixote

**Works** `don-quixote-part-one` `don-quixote-part-two` · **Sheet** `three-sallies` new · **Form** map · **Order** A · **Size** L

### The picture

Two maps side by side at different scales. On the left, La Mancha, large: the unnamed village, and two loops of road that leave it and come back, the second ending at the bottom of the Sierra Morena. On the right, eastern Spain, small: a third road that runs north-east to the Ebro, bends round Saragossa without entering it, reaches the sea at Barcelona, and turns home. At every place where Don Quixote meets something, two words stand side by side: what is there, in ink, and what he sees, in red. “Windmills” and “thirty giants”. “An inn” and “a castle”. “Two flocks of sheep” and “two armies”.

**Why this one.** The book is three sallies from one village, and every adventure is a thing seen as another thing. The red words carry that in five seconds. The detour round Saragossa is the one place where the second part answers a rival book: Don Quixote refuses to set foot in the city where Avellaneda’s false sequel had sent him (II.LIX). No other book has that road.

**What there is now.** No sheet. `data/plates/travel.json` has 52 events for Part I and the inns, roads and links between them, read from Ormsby. Most of its places are “Unlocated road scenes”. The register’s two marks (the inn in I.XXXV, the city skipped in II.LIX) stay as they are.

### Composition

Chart `land`, real ground from Natural Earth with `map.js`. Two panels, `"panels": {"x": [707]}`. Each panel has its own `conic` projection. Write “Scales differ” under the title. North is up in both.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| La Mancha | 14, 14, 686, 932 | Longitude 4.30° W to 2.55° W, latitude 38.25° N to 39.95° N. About 4.7 units to the kilometre. The Guadiana and its lagoons, the Toledo hills at the top left, the Sierra Morena as a broad dark range along the bottom. |
| Eastern Spain | 714, 14, 672, 932 | Longitude 2.0° W to 2.6° E, latitude 37.9° N to 42.7° N. About 1.75 units to the kilometre. The Ebro from upper left to its delta, the Pyrenees as a faint top edge, the Iberian hills empty in the lower left, the Mediterranean in the lower right. |
| Title box | 1056, 790, 320, 140 | In the sea south of the Cabo de la Nao. It covers Formentera, which the book never names. |
| Compass | 1330, 560 | Small, in the sea. |

Rough sheet positions, for checking the projection. La Mancha panel: x = 14 + (longitude + 4.30) × 392, y = 50 + (39.95 − latitude) × 505. Eastern panel: x = 714 + (longitude + 2.0) × 146, y = 40 + (42.6 − latitude) × 194.

The eye enters at the village, in the middle of the left panel, follows the second loop south to the Sierra Morena and back, crosses to the right panel along the break, and runs up the Ebro to the crossed-out Saragossa and on to the sea. Plain ink for land and roads, pale ochre for La Mancha’s plain, grey-green for the hills. Red is kept for what Don Quixote sees and for the ring round Saragossa. Nothing else is red.

Draw the royal road from Toledo through Puerto Lápice to the pass at Despeñaperros as a faint road named “The road to Andalusia”. The book calls Puerto Lápice “a great thoroughfare” (I.VIII), and most of Part I happens on or near this road. Part I’s unplaced episodes are estimates strung along it in story order.

### What must be on it

**Named places** (real, by coordinates from Wikipedia).

| Place | Latitude, longitude | Rough x, y | What the book says | Chapter |
| --- | --- | --- | --- | --- |
| The village | estimate at Argamasilla de Alba, 39.129, −3.089 | 489, 465 | “A village of La Mancha, the name of which I have no desire to call to mind”. Major. | I.I |
| Puerto Lápice | 39.324, −3.481 | 335, 366 | The road they follow after the windmills | I.VIII |
| El Toboso | 39.518, −2.998 | 524, 268 | Dulcinea’s town. Sancho only pretends to go in Part I. They ride in at midnight in Part II. Major. | I.XXXI, II.IX |
| Campo de Montiel | region title over 38.75, −3.0 | 518, 660 | The plain he crosses on both sallies | I.II, I.VII |
| Sierra Morena | range title along 38.4 | 120–620, 830 | Sancho leads him in to hide from the Brotherhood. Major. | I.XXIII–XXVI |
| Viso del Marqués, Almodóvar del Campo | 38.522, −3.563 · 38.719, −4.167 | 303, 771 · 66, 672 | Where Sancho means to come out of the sierra | I.XXIII |
| Toledo, the Alcaná | 39.857, −4.024 | 122, 97 | Where the narrator buys Cide Hamete’s papers from a boy | I.IX |
| Cave of Montesinos | 38.940, −2.808 | 599, 560 | Lowered on a rope. He says he spent three days below. Major. | II.XXII–XXIII |
| Lagunas de Ruidera | 38.959, −2.900 | 563, 550 | The lagoons that Montesinos names as Ruidera’s daughters | II.XXIII |
| The duke’s castle | estimate at Pedrola, 41.783, −1.217 | 828, 198 | Where he is treated as a knight-errant for the first time. Major. | II.XXX–LVII |
| Barataria | estimate at Alcalá de Ebro, 41.817, −1.183 | 833, 192, label to the right | “One of the largest [villages] the duke possessed”, given to Sancho as an island | II.XLV–LIII |
| Saragossa | 41.650, −0.883 | 877, 224 | Never entered. Draw a red ring with a red stroke across it. | II.IV, II.LIX |
| Barcelona and its strand | 41.383, 2.177 | 1324, 276 | They reach the strand on St John’s Eve. Major. | II.LXI–LXV |
| Roque Guinart’s wood | estimate near Oristà, 41.935, 2.062 | 1290, 200 | Bandits hanging from the trees | II.LX |

**What is there, and what he sees.** Each pair is one place. Ink name first, red caption under it, italic, at most four words. All are estimates except where a place above holds them.

| Ink | Red | Chapter | Where on the sheet |
| --- | --- | --- | --- |
| An inn | a castle | I.II | Near the village, toward Campo de Montiel |
| Thirty or forty windmills | giants | I.VIII | Estimate at Campo de Criptana, 39.40, −3.117 (478, 328). Tradition, not text. |
| Two friars and a coach | magicians and a stolen princess | I.VIII | On the road to Puerto Lápice |
| The inn of Juan Palomeque | a castle | I.XVI–XVII, XXXII–XLVI | Beside the road, half-way down. The biggest estimate in Part I. |
| Two flocks of sheep | two armies | I.XVIII | South of the inn |
| A burial party by night | a slain knight’s bier | I.XIX | Further south |
| Six fulling hammers | none: he hears them all night | I.XX | Beside a stream |
| A barber’s basin | Mambrino’s helmet | I.XXI | On the road |
| A chain of galley slaves | wronged men | I.XXII | At the foot of the sierra |
| Wine-skins | the giant Pandafilando | I.XXXV | At Juan Palomeque’s inn |
| Three village girls on asses | Dulcinea, enchanted | II.X | Just outside El Toboso |
| A lion in a cage | a lion | II.XVII | On the road. For once he sees what is there, and the note says so. |
| Puppets | Moors | II.XXVI | At the inn of Master Pedro, near the cave |
| A boat tied to a poplar | an enchanted bark | II.XXIX | On the Ebro, upstream of the castle |
| Water mills | a fortress | II.XXIX | On the Ebro |
| A wooden horse | Clavileño, flying | II.XLI | At the duke’s castle |
| Samson Carrasco | the Knight of the White Moon | II.LXIV | On Barcelona’s strand |

**Other stops**, estimates in ink with no red caption: the players’ cart of “The Cortes of Death” (II.XI, he accepts that they are players), the oak where Andrés is flogged (I.IV), the goatherds’ camp (I.XI), Grisóstomo’s grave (I.XIII), the carriers’ meadow (I.XV), Cardenio’s rocks in the heart of the sierra (I.XXIII–XXIV), the penance (I.XXV, the letter dated “the twenty-seventh of August”), the wood of the Knight of the Mirrors (II.XIV), Don Diego de Miranda’s house (II.XVIII), Camacho’s wedding (II.XX–XXI), the braying town (II.XXVII), the inn where he hears of Avellaneda (II.LIX, west of Saragossa on the road from the castle), the bulls (II.LVIII), the six hundred pigs (II.LXVIII), the hare at the village entrance (II.LXXIII).

### Journeys

Two volumes, “Part I” and “Part II”.

| Route | Stops | Chapters |
| --- | --- | --- |
| Don Quixote, the first sally | The village → An inn → The oak → The village | I.II–V |
| Don Quixote and Sancho, the second sally | The village → Windmills → Two friars → Goatherds’ camp → Grisóstomo’s grave → Carriers’ meadow → Juan Palomeque’s inn → Two flocks → Burial party → Fulling hammers → Barber’s basin → Galley slaves → Sierra Morena → Juan Palomeque’s inn → The village | I.VII–LII |
| Sancho, with the letter | Sierra Morena → Juan Palomeque’s inn → Sierra Morena. He never reaches El Toboso. | I.XXV–XXIX |
| Home in a cage | Juan Palomeque’s inn → The village, on an ox-cart, six days | I.XLVI–LII |
| Don Quixote and Sancho, the third sally | The village → El Toboso → Three girls → Cortes of Death → Wood of the Mirrors → Lion in a cage → Don Diego’s house → Camacho’s wedding → Cave of Montesinos → Master Pedro’s inn → Braying town ‖ The Ebro → Water mills → The duke’s castle → Inn of Avellaneda’s book → Roque Guinart’s wood → Barcelona → The duke’s castle ‖ The village | II.VIII–LXXIV |
| Sancho, governor | The duke’s castle → Barataria → The duke’s castle | II.XLIV–LV |
| Samson Carrasco | The village → Wood of the Mirrors → The village ‖ Barcelona → The village | II.XII–XV, LXIV–LXV |

Two breaks, both with the book’s reason: “By stages as already described or left undescribed, two days after quitting the grove” they reach the Ebro (II.XXIX), and the long road home after the second stay at the castle is told in a few chapters with no places (II.LXXI–LXXIII). Draw each as a dotted arrow from the edge of one panel to the other, captioned “Two days, by stages left undescribed”.

Regions: “The village and El Toboso”, “The road south”, “The Sierra Morena”, “Montesinos”, “The Ebro and the castle”, “Barcelona”.

### By volume

| Volume | Lights up | Adds |
| --- | --- | --- |
| Part I | The left panel only: two loops from the village, the sierra, Juan Palomeque’s inn, Toledo’s papers | Nine red captions. No route in the right panel. |
| Part II | El Toboso, Montesinos, the whole right panel, Saragossa’s red ring | Seven red captions, and the road that refuses Saragossa |

### Words

- Name: “Three Sallies”. Title box: “Three Sallies”, “Don Quixote · Miguel de Cervantes”, “Scales differ”.
- Sheet note: “Don Quixote rides out three times from a village Cervantes will not name. Red words say what he sees, ink what is there. Most places in Part I are estimates, strung along the road to Andalusia in story order. The village is drawn at Argamasilla de Alba, the windmills at Campo de Criptana and the duke’s castle at Pedrola, by tradition and not by the text. Translation by John Ormsby.”
- Note for Saragossa: “Don Quixote was on his way to the jousts here. At an inn he hears that a false sequel has already sent him to Saragossa. He turns for Barcelona, to prove the other book a liar.”
- Note for the windmills: “Thirty or forty windmills stand on the plain. He charges the first, and a sail lifts him and Rocinante and throws them across the field. He says an enchanter turned the giants into mills.”
- Captions are the red words above, and “Two days, by stages left undescribed”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 996](https://www.gutenberg.org/cache/epub/996/pg996.txt), Ormsby’s translation | Every place and caption. Part II’s chapters restart at I. Search “thirty or forty”, “two flocks”, “fulling hammers”, “water mills”, “set foot in Saragossa”, “Saint John”. |
| `data/plates/travel.json`, entries `don-quixote-part-one` and `don-quixote-part-two` | The order of Part I’s scenes, already tied to chapters |
| [Wikipedia, Puerto Lápice](https://es.wikipedia.org/wiki/Puerto_L%C3%A1pice), [El Toboso](https://es.wikipedia.org/wiki/El_Toboso), [Cueva de Montesinos](https://es.wikipedia.org/wiki/Cueva_de_Montesinos), [Pedrola](https://en.wikipedia.org/wiki/Pedrola), [Alcalá de Ebro](https://en.wikipedia.org/wiki/Alcal%C3%A1_de_Ebro) | Coordinates in the tables above |
| [Natural Earth](https://www.naturalearthdata.com/), `ne_10m_land` and `ne_10m_rivers_lake_centerlines` | Coasts, the Ebro and the Guadiana |

### Traps

- The village has no name. Draw it as an estimate, label it “The village”, and say in its note that Argamasilla is a tradition.
- In Part I Sancho never reaches El Toboso. He stays at the inn and invents the visit (I.XXXI). Do not draw a Part I route into El Toboso.
- Barataria is a village, not an island. Do not draw it in the sea.
- The duke’s castle is not Saragossa. They never enter Saragossa at all, and the ring must not look like a visit.
- Ormsby spells it Saragossa, Rocinante, Dapple, Dorothea, Cardenio, Luscinda. Use his spellings. Write Cide Hamete Benengeli in full once.
- Avellaneda’s sequel is a real book of 1614. It is not on the map. Its only trace is the red ring.
- The captive’s tale (Algiers) and the Florentine tale are stories told at the inn. Leave their places off the sheet.
- Do not draw the windmills of Consuegra or any photograph’s mills. Draw thirty or forty small post mills, as the text says.

### Done when

- Cover the title: anyone who has read the book names it from the red “giants” beside the windmills.
- The left panel shows two loops from one village, and the right panel one road that goes round Saragossa.
- There are exactly sixteen red captions and one red ring, and nothing else is red.
- Choosing “Part I” lights no route in the right panel. Choosing “Part II” lights routes in both.
- Every estimate has a note that says it is an estimate.

<a id="eighty-days"></a>
## Around the World in Eighty Days

**Works** `around-the-world-in-eighty-days` · **Sheet** `eighty-days` new · **Form** map · **Order** A · **Size** L

### The picture

The northern hemisphere seen from above the North Pole, with London at the bottom, so that Fogg’s journey east is one ring round the pole. Round the pole itself, in the empty Arctic, a dial of days: “10th day” to “80th day”, each set at the longitude Fogg had reached on that day. Where he went fast the days stand far apart, where he waited they crowd. At each port a short dated caption says where he stands against his own timetable. The captions that say he is behind are red. The last red caption, at London, is wrong: he is a day early.

On the right, two small maps at larger scale for the two stretches of land where everything happens: the railway across India, with its fifty-mile gap, and the Pacific Railroad across the plains, with the bridge at Medicine Bow and the sledge to Omaha.

**Why this one.** The book is a race against a printed table, and it is won by a day that nobody can see. A ring round the pole shows that he goes east all the way. The dial shows where the days went. The red shows when he was losing.

**What there is now.** The kit lane has drawn a first version as its example (`examples/kit/eighty-days.js`, picture in `.scratch/briefs/kit/out/eighty-days.png`). Keep its projection, its coasts and its India panel. It lacks dates, gains and losses, the dial, the American plains and a route you can see. Its sea lanes are too faint to follow.

### Composition

Chart `land`. Keep the draft’s split: `"panels": {"x": [952]}`, the globe `polar([476, 482], 464, { edge: -10, up: 180 })`. Write “Scales differ” under the title.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| The globe | 14, 14, 938, 932 | The northern hemisphere to 10° S, London at the bottom, the Pacific at the top. |
| The dial of days | a ring at latitude 74° N round the pole, about 74 units from it | Eight words in ink, size 12. |
| The Telegraph’s table | in the Pacific, top left, as the draft has it | Eight lines and the total, as printed in ch. III |
| Title box | 1004, 28, 330, 150 | At the top of the right panel. |
| India | 952, 200, 434, 320 | Longitude 72.0° E to 89.5° E, latitude 16.6° N to 28.0° N. The railway band only: Bombay to Calcutta, the Ganges and the Jumna, the Vindhya hills, Bundelcund. |
| The plains | 952, 600, 434, 260 | Longitude 123° W to 95° W, latitude 36° N to 46° N. San Francisco to Omaha, the Rockies, the Great Salt Lake, the Platte. |

Cut each of the two insets to its own box with `shores(p, outlines, { box })`, and leave a band of plain sea between them and under the title box.

Draw the route strong. Lay every sea lane four times, a unit apart, as the kit’s notes advise. Draw rail as `rail`. The eye goes from London up the left side through Suez to India, round the top through Hong Kong and Yokohama, down the right side to New York, and back to London. On the way it meets the red at Hong Kong, at Fort Kearney, at New York and at London.

Colours: pale sea, warm land, dark ink for the route. Red only for the four captions that say he is behind.

### What must be on it

**Stops**, real places, with the book’s dates. Captions are at most seven words.

| Stop | Latitude, longitude | Caption | Chapter |
| --- | --- | --- | --- |
| London, Charing Cross | 51.508, −0.125 | “2 Oct, 8.45 p.m.” Major. | IV |
| Paris | 48.857, 2.352 | none | VII |
| Turin, by Mont Cenis | 45.07, 7.69 | none | VII |
| Brindisi | 40.638, 17.946 | none | VII |
| Suez | 29.967, 32.55 | “9 Oct: neither gained nor lost” | VII |
| Aden | 12.80, 45.03 | none | IX |
| Bombay | 18.94, 72.84 | “20 Oct: two days gained” Major. | IX, XI |
| Calcutta | 22.568, 88.37 | “25 Oct: the exact date” | XIV |
| Singapore | 1.29, 103.85 | “Half a day gained” | XVII |
| Hong Kong | 22.28, 114.16 | “6 Nov: twenty-four hours behind”, red. Major. | XVIII |
| Off Shanghai | 31.38, 121.50 | “The Tankadere’s gun” | XXI |
| Nagasaki | 32.745, 129.874 | none | XXIV |
| Yokohama | 35.444, 139.638 | “14 Nov: the Long Noses” | XXIII–XXIV |
| The 180th meridian | 180, about 40 | “23 Nov: half-way, 52 days gone” | XXIV |
| San Francisco | 37.77, −122.42 | “3 Dec: neither gained nor lost” Major. | XXIV–XXV |
| New York | 40.71, −74.00 | “11 Dec: the China gone, 45 minutes”, red. Major. | XXXII |
| Queenstown | 51.851, −8.297 | “By train to Dublin” | XXXIII |
| Liverpool | 53.41, −2.99 | “21 Dec, 11.40 a.m.: arrested” | XXXIV |
| London, the Reform Club | same point | “8.50 p.m.: five minutes late”, red. A second caption under it in ink: “It was Friday.” | XXXIV, XXXVII |

**India panel**

| Place | Latitude, longitude | What happens | Chapter |
| --- | --- | --- | --- |
| Bombay, Malabar Hill | 18.95, 72.80 | Passepartout enters the pagoda and loses his shoes | X |
| Burhampoor | 21.30, 76.23 | On the line | X |
| Kholby | estimate, fifty miles short of Allahabad on the line | “The railway isn’t finished.” Fogg buys Kiouni for £2,000. | XI |
| Pagoda of Pillaji | estimate, about half-way to Allahabad, past the Vindhias | Aouda on the pyre. Draw a small temple. | XII–XIII |
| Allahabad | 25.45, 81.85 | The line begins again | XIV |
| Benares | 25.32, 83.00 | Sir Francis Cromarty leaves them | XIV |
| Calcutta | 22.568, 88.37 | Passepartout is fined for the pagoda | XV |

**Plains panel**

| Place | Latitude, longitude | What happens | Chapter |
| --- | --- | --- | --- |
| San Francisco | 37.77, −122.42 | The election riot, Colonel Stamp Proctor | XXV |
| Great Salt Lake and Ogden | 41.228, −111.968 | The Mormon lecture | XXVII |
| Medicine Bow | 41.899, −106.202 | The train jumps the shaky bridge, which falls behind it | XXVIII |
| Fort Kearney | 40.65, −99.0 | The Sioux attack, two miles short of the fort. Passepartout is carried off. Red caption: “Twenty hours behind”. | XXIX–XXX |
| Omaha | 41.259, −95.938 | The sledge arrives. Trains east. | XXXI |

Draw the sledge’s leg from Fort Kearney to Omaha as its own route line, straight across the snow: “two hundred miles” by sail (XXXI).

**The dial of days**, ring at 74° N. Each word stands at the longitude where Fogg was at noon that day, taken from the dated stops above. Between dated stops the position is worked out from the dates, and the note says so.

| Word | Date | Longitude |
| --- | --- | --- |
| 10th day | 12 Oct | 39° E, in the Red Sea |
| 20th day | 22 Oct | 79° E, at Kholby |
| 30th day | 1 Nov | 106° E, out of Singapore |
| 40th day | 11 Nov | 121.5° E, off Shanghai |
| 50th day | 21 Nov | 172° E, in the Pacific |
| 60th day | 1 Dec | 135° W, near San Francisco |
| 70th day | 11 Dec | 78° W, on the last train to New York |
| 80th day | 21 Dec | 3° W, Liverpool |

Sea titles in italics for the steamers: “Mongolia” (Brindisi to Bombay), “Rangoon” (Calcutta to Hong Kong), “Tankadere” (Hong Kong to Shanghai), “Carnatic” (Hong Kong to Yokohama, Passepartout alone), “General Grant” (Shanghai to San Francisco), “Henrietta” (New York to Queenstown).

### Journeys

One volume. Four routes.

| Route | Stops | Chapters |
| --- | --- | --- |
| Phileas Fogg | London → Paris → Turin → Brindisi → Suez → Aden → Bombay → Kholby → Pillaji → Allahabad → Calcutta → Singapore → Hong Kong → Off Shanghai → Nagasaki → Yokohama → San Francisco → Ogden → Medicine Bow → Fort Kearney → Omaha → New York → Queenstown → Liverpool → London | IV–XXXVII |
| Passepartout | As Fogg to Hong Kong → Yokohama on the Carnatic, alone → as Fogg to Fort Kearney ‖ Fort Kearney | XXII–XXX |
| Fix | London ‖ Suez → as Fogg to Liverpool | VI–XXXIV |
| Aouda | Pillaji → as Fogg to London | XIII–XXXVII |

Breaks: Fix goes ahead to Suez by another way and waits (VI). Passepartout is carried off by the Sioux to a place the book does not give, and comes back with the soldiers (XXX). Moves between globe and inset keep the draft’s breaks.

Regions: “The northern hemisphere”, “India”, “The plains”, “Hong Kong to Yokohama”, “The Atlantic”.

### Words

- Name: “Round the World Eastward”. Title box: “Round the World Eastward”, “Around the World in Eighty Days · Jules Verne”, “Scales differ”.
- Sheet note: “Fogg leaves the Reform Club at 8.45 p.m. on 2 October 1872 and must be back by 8.45 p.m. on 21 December. Each port gives the date in the book and where he stands against his timetable. Red means behind. The dial round the pole shows where he was on every tenth day. From the Pacific on, the book’s dates are Fogg’s own count, a day ahead of London’s. Translation by George M. Towle.”
- Note for Kholby: “The papers said the line was open. It stops here, fifty miles short of Allahabad. Fogg buys the elephant Kiouni for two thousand pounds and spends the two days he has gained.”
- Note for London: “He reaches the terminus at ten minutes to nine and thinks he has lost by five minutes. Going east, he has gained a day. It is Friday, and he wins on Saturday with seconds to spare.”

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 103](https://www.gutenberg.org/cache/epub/103/pg103.txt), Towle’s translation | Every date, caption and steamer. Fogg’s notebook is in ch. VII, the Telegraph’s table in ch. III, the explanation of the day in ch. XXXVII. |
| `examples/kit/eighty-days.js` | Projection, coasts and the India panel. Keep them. |
| [Wikipedia](https://en.wikipedia.org/wiki/Medicine_Bow,_Wyoming) pages for each stop | Coordinates in the tables. Fort Kearney is spelt Kearny today. |
| `data/plates/travel.json`, entry `around-the-world-in-eighty-days` | Events already tied to chapters |

### Traps

- Fogg does not gain the day by crossing a date line. Verne explains it as four minutes for every degree he went east, adding up to twenty-four hours (XXXVII). The 180th meridian on 23 November is only half-way. Do not draw a jump there.
- There is no balloon in the book. The balloon is from the 1956 film. Leave it out.
- Fogg never lands at Shanghai. The Tankadere fires her gun off the mouth of the river and he boards the San Francisco steamer at sea (XXI).
- The steamer from Shanghai is the General Grant, by Nagasaki and Yokohama. At Yokohama Fogg goes aboard the Carnatic only to look for Passepartout.
- The table in ch. III is the Daily Telegraph’s, in Towle. Other translations give another paper.
- Kholby and the pagoda of Pillaji are invented. They are estimates.
- From Queenstown they go by train to Dublin and by boat to Liverpool, not by sea round Ireland.
- Print the book’s dates. Do not correct them. Say in the note that after the Pacific they are a day ahead of London.

### Done when

- The route can be followed round the pole with a finger at whole-sheet view.
- The eight words of the dial stand round the pole, close together from the 20th to the 40th day and far apart from the 60th to the 80th.
- Exactly four captions are red, and the last of them sits at London.
- Kholby, Pillaji and Allahabad are separate and readable in the India panel, and Medicine Bow, Fort Kearney and Omaha in the plains panel.
- Choosing “Passepartout” shows his lone leg on the Carnatic.

<a id="gatsby-shandy"></a>
## The Great Gatsby and Tristram Shandy

**Works** `the-great-gatsby` · **Sheet** `west-egg` new · **Form** map · **Order** A · **Size** M

The two works share a group and nothing else. Each gets its own sheet: a map for *Gatsby*, a timeline for *Tristram Shandy*.

### The picture

The north shore of Long Island and Manhattan on one sheet, at one scale, about fifty units to the kilometre. At the right, two peninsulas face each other across Manhasset Bay: West Egg, where Gatsby’s house stands beside Nick’s bungalow, and East Egg, where the Buchanans’ house looks back. At the end of the Buchanans’ dock a single green light. From West Egg the motor road runs south-west, joins the railway for a quarter of a mile at the valley of ashes, where Wilson’s garage stands under the eyes of Doctor T. J. Eckleburg, then crosses Queens to the Queensboro Bridge and the city. The green light is the only strong colour.

**Why this one.** The book is a summer of drives between the Eggs and the city, and the drives pass through the ashes. The fatal one returns along the same road. A reader looks for the light, the bridge and the garage, and finds them where Fitzgerald put them.

**What there is now.** No sheet. The register’s mark asks who was at the wheel when Myrtle died. The map shows the road on which that question arises. Keep the mark.

### Composition

Chart `land`, real ground. Longitude 74.01° W to 73.68° W, latitude 40.720° N to 40.890° N, north up. Rough positions: x = 14 + (longitude + 74.01) × 4158, y = 14 + (40.890 − latitude) × 5483. Natural Earth is too coarse here. Take the coast from OpenStreetMap and print its licence line. Leave `survey` out.

| Part | Box or point | What fills it |
| --- | --- | --- |
| The Eggs and the bay | 1080 to 1386, 200 to 620 | Great Neck peninsula (West Egg), Manhasset Bay, Manhasset Neck (East Egg). The most detailed part. |
| The road and the ashes | 560 to 1100, 620 to 880 | The motor road and the railway, side by side for a short stretch at the valley |
| The city | 14 to 360, 280 to 820 | Manhattan from Penn Station to 158th Street, Central Park, the East River and the bridge |
| The Bronx | 300 to 800, 14 to 420 | Faded, unnamed. The title box sits here. |
| Title box | 430, 60, 330, 150 | Over the Bronx, which the book never enters |
| Compass | 1060, 90 | In the Sound |

The eye starts at the green light, crosses the bay to Gatsby’s lawn, follows the road down into the grey of the ashes, and climbs over the bridge into the city. Pale sand for land, grey-blue for water, ash grey for the valley. Green only for the light and the short line of its reflection across the bay. Gatsby’s car is cream, not yellow. Give the routes the reader’s colours, not the car’s.

### What must be on it

| Place | Latitude, longitude, or estimate | What the book says | Chapter |
| --- | --- | --- | --- |
| West Egg | region title on Great Neck peninsula, 40.80, −73.74 | “The less fashionable of the two” | I |
| East Egg | region title on Manhasset Neck, 40.84, −73.70 | The white palaces across the courtesy bay | I |
| Gatsby’s house | estimate, 40.817, −73.725, on West Egg’s east shore. Major. | “A factual imitation of some Hôtel de Ville in Normandy”, a tower, a marble swimming pool, forty acres. Draw the tower and the pool. | I, III, VIII |
| Nick’s bungalow | estimate, just south of Gatsby’s | “A weather-beaten cardboard bungalow at eighty a month” | I, V |
| The Buchanans’ house | estimate, 40.838, −73.705, on East Egg’s west shore. Major. | “A cheerful red-and-white Georgian Colonial mansion, overlooking the bay”, its lawn running a quarter of a mile from the beach | I |
| The green light | at the end of the Buchanans’ dock, in the bay | “A single green light, minute and far away” | I, V, IX |
| Long Island Sound | sea title | “The great wet barnyard of Long Island Sound” | I |
| The valley of ashes | ash-grey area at Flushing Meadows, 40.746, −73.845 | Ashes grow “like wheat into ridges and hills” | II |
| Wilson’s garage | estimate where road and railway meet at the valley’s edge. Major. | Myrtle dies on the road outside | II, VII |
| Doctor T. J. Eckleburg | a billboard beside the garage | Blue eyes a yard high, yellow spectacles | II, VIII |
| The small foul river | Flushing River, 40.765, −73.843, with a drawbridge | Trains wait while barges pass | II |
| Port Roosevelt | estimate on the road east of the valley | Red-belted ocean-going ships. Wilson walks through it. | IV, VIII |
| Gad’s Hill | estimate further east on the road | Wilson buys a sandwich he does not eat | VIII |
| Astoria | region title, 40.772, −73.930 | The elevated’s girders, where Tom catches the blue coupé | IV, VII |
| Queensboro Bridge | 40.757, −73.955. Major. | “The city seen for the first time”, and a hearse heaped with blooms | IV |
| The Plaza Hotel | 40.7645, −73.9744. Major. | The tea garden where Jordan tells Daisy’s story, and the suite on the hot day | IV, VII |
| Central Park | area, 40.783, −73.965 | Nick and Jordan in a victoria | IV |
| Wolfsheim’s cellar | estimate on Forty-second Street, minZoom 1.5 | Lunch, and the cuff buttons | IV |
| Pennsylvania Station | 40.7506, −73.9935 | Tom and Myrtle leave the train. Nick waits for the four o’clock. | II |
| Myrtle’s apartment | 158th Street, 40.835, −73.945. Major. | “One slice in a long white cake of apartment-houses” | II |
| The railway | Great Neck to Penn Station, drawn as `rail` | Nick commutes on it. It runs beside the road at the ashes. | II, III |

Edge arrows, at the left edge unless stated: “Louisville, 1917: Daisy at eighteen, Camp Taylor” (IV, VIII), “Little Girl Bay, Lake Superior: Dan Cody’s yacht” (VI), “The Middle West: Nick goes home” (IX), and at the right edge “Oxford, and the war” (IV, VIII).

### Journeys

One volume. Seven routes.

| Route | Stops | Chapter |
| --- | --- | --- |
| Nick, the first evening | Nick’s bungalow → The Buchanans’ house → Nick’s bungalow | I |
| Tom and Myrtle | The Buchanans’ house → Wilson’s garage → Pennsylvania Station → Myrtle’s apartment | II |
| Gatsby and Nick, to lunch | Gatsby’s house → Port Roosevelt → The valley of ashes → Queensboro Bridge → Wolfsheim’s cellar | IV |
| Tom, the hot day | The Buchanans’ house → Gatsby’s house → Wilson’s garage → Astoria → The Plaza Hotel → Wilson’s garage → The Buchanans’ house. He drives Gatsby’s car in with Nick and Jordan, and his own coupé back. | VII |
| Gatsby and Daisy, the hot day | Gatsby’s house → The Plaza Hotel in Tom’s blue coupé → Wilson’s garage in Gatsby’s car, Daisy at the wheel → The Buchanans’ house → Gatsby’s house | VII–VIII |
| George Wilson | Wilson’s garage → Port Roosevelt → Gad’s Hill → Gatsby’s house. On foot all the way. | VIII |
| Myrtle | Wilson’s garage → Pennsylvania Station → Myrtle’s apartment ‖ Wilson’s garage | II, VII |

Regions: “The Eggs and the bay”, “The valley of ashes”, “Midtown”, “The road”.

### Words

- Name: “West Egg and the City”. Title box: “West Egg and the City”, “The Great Gatsby · F. Scott Fitzgerald”, “Summer 1922”.
- Sheet note: “West Egg and East Egg are Fitzgerald’s names for the Great Neck and Manhasset Neck peninsulas. The houses, the garage, Port Roosevelt and Gad’s Hill are placed where the text puts them, and every one of them is an estimate. The valley of ashes was a real ash dump at Corona, now Flushing Meadows.”
- Note for the garage: “George Wilson’s garage stands where the motor road runs beside the railway. Myrtle lives upstairs. On the hot day she runs out at Gatsby’s car, thinking Tom is in it, and is killed.”
- Note for the green light: “It burns all night at the end of Daisy’s dock. Gatsby reaches toward it on the first night Nick sees him. Once Daisy is beside him, Nick says, it is a green light on a dock again.”
- Captions: “The green light”, “Eyes of Doctor T. J. Eckleburg”, “Daisy at the wheel”, “On foot all night”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 64317](https://www.gutenberg.org/cache/epub/64317/pg64317.txt) | Every place and route. Search “courtesy bay”, “green light”, “quarter of a mile”, “158th Street”, “Port Roosevelt”, “circus wagon”, “blue coupé”. |
| [Wikipedia, Kings Point](https://en.wikipedia.org/wiki/Kings_Point,_New_York), [Sands Point](https://en.wikipedia.org/wiki/Sands_Point,_New_York), [Manhasset Bay](https://en.wikipedia.org/wiki/Manhasset_Bay), [Flushing Meadows–Corona Park](https://en.wikipedia.org/wiki/Flushing_Meadows%E2%80%93Corona_Park), [Queensboro Bridge](https://en.wikipedia.org/wiki/Queensboro_Bridge) | Coordinates, and the ash dump |
| [OpenStreetMap](https://www.openstreetmap.org/) | Coasts and the railway at this scale, with its licence line |

### Traps

- Gatsby’s car is “a rich cream colour” (IV). Only a witness at the garage calls it yellow (VII). Do not paint it yellow on the sheet.
- On the way in, Tom drives Gatsby’s car with Nick and Jordan, and Gatsby drives Daisy in Tom’s coupé. On the way back they swap. Daisy is driving when Myrtle dies.
- West Egg is on the west of the bay, East Egg on the east. Gatsby looks east to the light.
- Myrtle’s apartment is on 158th Street, far up the West Side, not in midtown.
- No modern roads. The Long Island Expressway and the Grand Central Parkway did not exist. Draw one motor road.
- Do not use stills from the 1974 or 2013 films for the houses.

### Done when

- Cover the title: the green light on its dock across a narrow bay says Gatsby.
- One road leads from the Eggs through a grey valley to a bridge, and a garage stands where road and railway meet.
- Green appears in one place only.
- Choosing “Gatsby and Daisy, the hot day” runs from the Plaza back through the garage to the Eggs.
- The Bronx is quiet and holds only the title box.

### Second sheet: Tristram Shandy

**Works** `tristram-shandy` · **Sheet** `shandy-lines` new · **Form** timeline · **Order** A · **Size** M

#### The picture

Sterne’s own crooked lines, drawn from his own dates. Across the sheet run the nine volumes in the order a reader meets them, each as wide as it is long. Down the sheet runs the time of the story, from Trim’s wound at Landen in 1693 to Tristram writing in 1766. Each episode is a dot where its page and its date cross, and one line joins the dots in reading order. The line plunges back to Namur, crawls for four volumes through the single day of Tristram’s birth, leaps forward to Bobby’s death and the sash window, falls back to Le Fever and the bowling green, jumps to Tristram fleeing Death across France, and ends in 1713 with Uncle Toby and the Widow Wadman. The day of the birth is a red band across the whole sheet, and it is the only red.

**Why this one.** In Volume VI, chapter XL, Sterne draws four lines and says they are the paths of his first four volumes. This sheet draws the same thing from the book’s dates, so that a reader can see why it took four volumes to get Tristram born. No other book could produce this line.

#### Composition

Chart `timeline`, `archetype` `warp`, `mode` `narrative`. The page across, the story down.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 40, 30, 330, 140 | “The Crooked Lines”, “Tristram Shandy · Laurence Sterne”, “The page across, the story down” |
| Reading axis | 400 to 1370 across the top, y = 70 | Nine columns, Volumes I to IX, each as wide as its share of Gutenberg 1079’s lines. Under each, its year: 1759, 1759, 1761, 1761, 1762, 1762, 1765, 1765, 1767. |
| Story axis | down the left, 40 to 380, y 190 to 930 | Four segments with breaks: 1693–1717 (y 190 to 470), 5 November 1718 alone (y 490 to 690, the red band), 1719–1758 (y 710 to 800), 1759–1766 (y 820 to 930) |
| The line | 400 to 1370, 190 to 930 | One continuous line through every dot in reading order |
| Notes | two `annotations` in the gaps, under 40 words each | Sterne’s four lines, and the torn-out chapter |

The red band takes a fifth of the height for one day, because the first four volumes give it that much. Three ink tints for the dots, by who the episode belongs to: the household, Toby and Trim, Tristram himself. Red only for the band.

#### What must be on it

Gutenberg 1079 prints Sterne’s nine volumes in four parts and numbers chapters straight through each part. In the table, “G2.V” is part 2, chapter V. Sterne’s volumes fall as follows: I = G1.I–XXV, II = G1.XXVI–XLIV, III = G1.XLV–LII and G2.I–XXXIV, IV = G2.XXXV–LXVII, V = G3.I–XLIII, VI = G3.XLIV–LXXXIII, VII = G3.LXXXIV–CII and G4.I–XXIV, VIII = G4.XXV–LIX, IX = G4.LX–XCII. Label the sheet with Sterne’s volumes.

| Event | Story date | Where in Gutenberg 1079 | Sterne |
| --- | --- | --- | --- |
| The clock, and the night he was begotten | first Sunday night of March 1718 | G1.I–IV | I |
| “On the fifth day of November, 1718” | 5 Nov 1718 | G1.V | I |
| Alas, poor Yorick: the black page | undated: put it in the gap after 1719 with a dashed dot | G1.XII | I |
| The marriage settlement and the false alarm | September 1717 | G1.XV | I |
| “This very day … March 9, 1759” | 9 Mar 1759 | G1.XVIII | I |
| Toby: “I wonder what’s all that noise” | 5 Nov 1718 | G1.XXI | I |
| “This very rainy day, March 26, 1759” | 26 Mar 1759 | G1.XXI | I |
| Toby wounded at Namur | 1695 | G1.XXI, XXV | I |
| Four years confined, the map of Namur | 1695–1699 | G1.XXV–XXIX | I–II |
| Trim’s knee at Landen | 1693 | G1.XXX | II |
| Obadiah’s horse knocks Dr Slop into the mud | 5 Nov 1718 | G1.XXXIV | II |
| Trim reads the sermon | 5 Nov 1718 | G1.XL–XLII | II |
| The forceps crush the back of Toby’s hands | 5 Nov 1718 | G2.VIII–IX | III |
| Ernulphus’s curse | 5 Nov 1718 | G2.II–V | III |
| Slawkenbergius’s tale | a tale, no date: a hollow dot on the line’s path | G2.XXXV | IV |
| Susannah forgets “Trismegistus”: the child is christened Tristram | 5 Nov 1718 | G2.XLIII–XLIX | IV |
| Walter and Toby leave the stairs | 5 Nov 1718 | G2.XLVI–XLVIII | IV |
| News of Bobby’s death | after 1718, year not given | G3.II–VII | V |
| The sash falls. Tristram is five. | about 1723 | G3.XVII | V |
| “10th, 1761”, writing | 1761 | G3.XVII | V |
| Le Fever dies at the inn | summer 1706, when Dendermond was taken | G3.XLIX–LIV | VI |
| The bowling-green sieges | 1702–1713 | G3.LXIV–LXXII | VI |
| The peace of Utrecht ends the game | 1713 | G3.LXXIII | VI |
| Sterne draws the four lines | about 1761, writing | G3.LXXXIII | VI |
| Death at the door: off to Dover | 1762, the post-road book’s year | G3.LXXXIV | VII |
| Calais, Montreuil, Abbeville, Paris | 1762 | G3.XCIII–C | VII |
| Auxerre: three journeys at once | 1762, with an earlier family journey folded in | G4.IX | VII |
| Down the Rhône to Avignon, and the dance | 1762 | G4.XXII–XXIV | VII |
| Toby’s amours begin | 1713 | G4.XXV onward | VIII |
| Trim’s King of Bohemia | 1713 | G4.XLIII | VIII |
| Writing, “August 1766” | 1766 | G4.LX | IX |
| Trim’s stick | 1713 | G4.LXIII | IX |
| Maria of Moulins | 1762 | G4.LXXXIII | IX |
| The two blank chapters, filled later | 1713 | G4.LXXVII–LXXVIII, then after LXXXIV | IX |
| A cock and a bull | 1713 or after | G4.XCII | IX |

Annotations: “In Volume VI Sterne draws four lines and says they are the paths of his first four volumes. This line is drawn from the book’s own dates.” And: “Chapter 24 of Volume IV is torn out. Sterne says so, and the page numbers jump.”

#### Words

- Name: “The Crooked Lines”. Sheet note: “Each dot is an episode, placed across by where it falls in the book and down by when it happens. One line joins them in the order you read them. The red band is 5 November 1718, the day of Tristram’s birth, which takes up most of four volumes. Undated episodes are hollow.”
- Event note, in the right tone, for the sash: “Tristram is five. Susannah lifts him to the nursery window, and the sash, whose weights Trim has taken for cannon, comes down.”

#### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 1079](https://www.gutenberg.org/cache/epub/1079/pg1079.txt) | Every event. Its note 29 marks where Volume VI began in the first edition, at G3.XLIV. |
| `data/plates/travel.json`, entry `tristram-shandy` | Events already tied to Gutenberg lines |

#### Traps

- Gutenberg’s “Volume the Second” is Sterne’s Volume III. Do not label the columns with Gutenberg’s four parts.
- Namur is 1695 and Landen 1693. Le Fever dies in 1706. Utrecht is 1713. Toby’s courtship follows Utrecht, five years before Tristram is born.
- The timeline cannot draw Sterne’s own four squiggles. Do not fake them with links. Quote them in the annotation.
- Bobby’s death and the sash have no printed year. The sash date comes from “I was five years old”. Mark both as inferred.

#### Done when

- At a glance the line zigzags like Sterne’s own, and runs flat along the red band for most of the first four columns.
- Red appears only in the band.
- Every dot has a locator that a reader can find in Gutenberg 1079.
- The nine columns carry Sterne’s volume numbers and their years.

<a id="gulliver"></a>
## Gulliver’s Travels

**Works** `gullivers-travels` · **Sheet** `gulliver-scales` new · **Form** cutaway · **Order** A · **Size** L

### The picture

Four tall scenes side by side, one for each voyage, and in each the same man at the same size, a hundred units tall, in the same blue coat. In Lilliput he sits chained at a temple door and the people on the ladders against him are eight units high. In Brobdingnag a girl of nine, Glumdalclitch, stands from the ground to near the top of the sheet and holds his travelling box in one hand, with Gulliver at its window. In Laputa he hangs on a seat at the end of a chain under the flat stone belly of the flying island, and above him, cut open in the stone, lies the loadstone that steers it, three times his length. In the land of the Houyhnhnms he stands in a horse’s house of wattled timber, beside the horse who owns him, while naked Yahoos sit in a tree outside. A strip of sea runs under all four, with the ship of each voyage and the position Gulliver gives.

**Why this one.** The book is a measuring game. Swift gives the ratios: people “not six inches high” (I.I), a girl “not above forty feet high, being little for her age” (II.II), a loadstone “six yards” long (III.III). Keep Gulliver the same and let the world change round him. Cover the title and the four scales still say *Gulliver*.

**What there is now.** No sheet. The register’s mark, about the gaps in Gulliver’s log, is answered by the strip of sea, which prints his positions as he gives them.

### Composition

Chart `elevation`, `"panels": {"x": [350, 700, 1050]}`. Ground line y = 820 in every panel. Sea strip y 850 to 946 across the whole sheet.

**One scale for Gulliver.** Gulliver is 100 units tall, so one foot is 16.7 units. Everything Gulliver stands beside is drawn at that scale, from the book’s figures. The only thing not to scale is the flying island’s thickness, which is cut short with a break line.

| Panel | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Lilliput | 14, 14, 336, 836 | Low land, tiny trees, the temple and the city wall in the middle distance. Most of the panel is sky. The title box sits in it. |
| Brobdingnag | 357, 14, 336, 836 | Glumdalclitch, 667 units tall, standing in a field of corn as tall as she is |
| Laputa | 707, 14, 336, 836 | The island’s underside across the top, 14 to 270, the chain down the middle, Balnibarbi and the roofs of Lagado at the bottom |
| The Houyhnhnms | 1057, 14, 329, 836 | The horse’s house cut open along its length, a tree with Yahoos to the left |
| Title box | 30, 40, 304, 150 | In Lilliput’s sky |
| Sea strip | 14, 850, 1372, 96 | Four ships, four positions |

The eye goes from the small blue coat in Lilliput to the same coat in a giant’s hand, up the chain to the stone, and into the horse’s house. Sky pale, ground warm. The one strong colour is Gulliver’s blue coat, so that he can be found in each scene at once. Brobdingnag’s people are dressed in dull browns and greys. The Houyhnhnms are grey and sorrel, as the text says.

### What must be on it

**Lilliput** (Part I)

| Thing | Size in units | Draw | Where in the book |
| --- | --- | --- | --- |
| Gulliver | 100 standing, about 60 sitting | Sitting at the temple door, left leg chained with “fourscore and eleven chains” | I.I |
| Lilliputians | 8 | Forty on ladders and on his legs, archers on the roof, more on the ground as a `crowd` | I.I |
| The temple | gate 67 high, 33 wide | “An ancient temple, esteemed to be the largest in the whole kingdom”. A small window each side of the gate, about 8 units off the ground. | I.I |
| Trees | 117 tall at most | “The tallest trees … seven feet high” | I.II |
| Fields | squares about 670 across, shown in the distance | “Forty feet square, resembled so many beds of flowers” | I.II |
| Mildendo | city wall 42 high | The wall Gulliver steps over, the palace roofs behind it | I.IV |
| The emperor | 9, on horseback | Riding up to look | I.II |

**Brobdingnag** (Part II)

| Thing | Size in units | Draw | Where |
| --- | --- | --- | --- |
| Glumdalclitch | 667 tall | A girl of nine, plain dress, looking down at the box | II.II |
| The travelling box | 200 wide, 167 high | “About twelve feet square, and ten high”, with a ring on top, sash windows, Gulliver at one | II.IV |
| Gulliver | 100 | At the window | II.IV |
| Corn | 667 high | “The corn rising at least forty feet” behind her | II.I |
| A wasp | 17 long | “As large as partridges”, flying at the box | II.III |
| The eagle | partly off the top edge | The ring of a box in its beak, faint, as a promise of the ending | II.VIII |

**Laputa** (Part III)

| Thing | Size in units | Draw | Where |
| --- | --- | --- | --- |
| The island’s underside | across the panel, 14 to 270 | “One even regular plate of adamant”. Galleries and stairs at the rim on the left. A break line through the stone, with “cut short: 300 yards thick”. | III.III |
| The loadstone | 300 long, 150 thick | “In shape resembling a weaver’s shuttle”, on an axle in a ring, in a cave cut open in the adamant | III.III |
| The chain and seat | from the lowest gallery down to y 560 | “A chain was let down … with a seat fastened to the bottom” | III.I |
| Gulliver | 100 | On the seat, looking up | III.I |
| Lagado | roofs and a ruined field at y 820 | The Academy as one roof, labelled. A small figure at a bench with cucumbers. | III.IV–V |

**The Houyhnhnms** (Part IV)

| Thing | Size in units | Draw | Where |
| --- | --- | --- | --- |
| The house | 300 long, 140 high | “Timber stuck in the ground, and wattled across; the roof was low and covered with straw”. Three rooms. | IV.II |
| The mare, colt and foal | horse scale | “Sitting on their haunches upon mats of straw” in the third room | IV.II |
| The grey horse | horse at about 90 to the withers | At the door, beckoning | IV.II |
| The sorrel nag | horse scale | Leading a Yahoo on a withe | IV.II |
| Gulliver | 100 | Beside the Yahoo, being compared | IV.II |
| Yahoos | about 95 | Three in a tree, hairy, naked, above Gulliver’s first position | IV.I |

**The sea strip**, captions under each ship, at most seven words.

| Ship | Caption | Where |
| --- | --- | --- |
| The Antelope, wrecked | “30° 2′ S, north-west of Van Diemen’s Land” | I.I |
| The box in the sea | “Picked up at 44° N, 143°” | II.VIII |
| The Hopewell, and a canoe | “Set adrift at 46° N, longitude 183” | III.I |
| The Adventurer | “Mutiny. Set ashore, place not given.” | IV.I |

### Journeys

One volume. One route, “Gulliver”, through the four panels from left to right, with a break between panels: “Home to England, and out again”. Inside each panel, a short walk in story order: Lilliput, beach → temple → city wall. Brobdingnag, the corn → the box. Laputa, the ground → the chain → the gallery. Houyhnhnms, the tree → the door → the third room.

Regions: the four panels, named “Lilliput”, “Brobdingnag”, “Laputa and Balnibarbi”, “The Houyhnhnms”.

### Words

- Name: “Gulliver’s Four Scales”. Title box: “Gulliver’s Four Scales”, “Gulliver’s Travels · Jonathan Swift”, “One man, one size”.
- Sheet note: “Gulliver is drawn the same size in every scene. Everything around him is drawn to the figures he gives: Lilliputians under six inches, a nine-year-old giant forty feet tall, a loadstone six yards long. Only the flying island’s thickness is cut short. The positions at sea are his own, and do not all fit a real ocean.”
- Note for Glumdalclitch: “The farmer’s daughter is nine and forty feet tall, small for her age. She names him Grildrig, sews his clothes and carries his box. She is not there when the eagle takes it.”
- Captions: “Not six inches high”, “Little for her age”, “Six yards long”, “Mats of straw”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 829](https://www.gutenberg.org/cache/epub/829/pg829.txt) | Every size and caption. Search “six inches”, “not above forty feet”, “twelve feet square”, “partridges”, “7837”, “weaver’s shuttle”, “seat fastened”, “wattled”, “mats of straw”. |
| `docs/kit.md` | `person` at scale 6.25 for Gulliver, `horse`, `crowd`, `tree`, `ship`, `boat` |

### Traps

- Lilliputians are under six inches, a twelfth of Gulliver. Do not draw them at a quarter of his height, as illustrators often do.
- Brobdingnagians are about twelve times Gulliver. Glumdalclitch is shorter because she is a child.
- The flying island’s underside is flat adamant. It is not a floating rock with a pointed base.
- Laputans are human-sized. Only the island is large.
- The Houyhnhnms are ordinary horses in size. Do not make them tall.
- Do not add the Struldbrugs, Glubbdubdrib or the Japanese episode as scenes. They are in Part III but have nothing to measure.
- The ship of Part IV is the Adventurer. The ship of Part II is the Adventure.

### Done when

- The blue coat is found in all four panels in under five seconds, and it is the same size in each.
- Glumdalclitch is the tallest figure on the sheet, and the Lilliputians the smallest.
- The loadstone is longer than Gulliver by three times.
- The sea strip prints four positions, and the one for Part IV says that none is given.
- Every size in the tables above can be checked with a ruler against “one foot is 16.7 units”.

<a id="heart-of-darkness"></a>
## Heart of Darkness

**Works** `heart-of-darkness` · **Sheet** `heart-of-darkness` new · **Form** cutaway · **Order** A · **Size** L

### The picture

One long river scene, read from left to right as Marlow goes up it, with the sky darkening as he goes. Above it, a narrow band for Europe: the yawl Nellie at Gravesend where he tells the story, the Company’s office with two women knitting black wool, and, at the right, the Intended’s drawing room with its grand piano. Below, the river itself: the coast where a French warship shells the bush, the Company’s station with a boiler in the grass and the grove of death, the two-hundred-mile tramp on foot, the Central Station with the sunk steamer, the long reaches upstream, the wood-pile and its note, the attack in the fog, and at the far right the Inner Station, Kurtz’s house with heads on the posts round it. The forest closes in and rises toward the right. Ivory is the only bright thing on the sheet: tusks at the stations, tusks on the steamer’s deck, and the keys of the piano at the end.

**Why this one.** Conrad names no river, no country and no station. A map would add what the book leaves out. What the book gives is a sequence of stations, each worse than the last, and a single line of travel into the dark and back. A frieze keeps his order and his silence. The ivory joins the two bands.

**What there is now.** No sheet. The register’s mark follows what Marlow says, and to whom. This sheet shows where each thing was said.

### Composition

Chart `elevation`. Horizon y = 640 for the river band, where the water meets the far bank. The Europe band is separate, above.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Europe band | 14, 14, 1372, 210 | Three small scenes, each cut open: the Nellie at dusk (14 to 440), the Company’s office (470 to 900), the Intended’s drawing room (930 to 1386) |
| Title box | 40, 250, 320, 140 | Over the open sea at the mouth, where the sky is still light |
| The coast | 14 to 210, 400 to 946 | Surf, a flat shore, the French man-of-war offshore |
| The Company’s station | 210 to 450 | A rocky slope with three barracks, the boiler, the upturned truck, the chain gang, the hole, and the grove of death fifty feet below the accountant’s door |
| The tramp | 450 to 620 | A path over empty hills, abandoned villages, the carriers |
| The Central Station | 620 to 860 | Sheds, the manager’s hut, the steamer pulled up on the bank, the grass shed burning |
| Upriver | 860 to 1080 | The steamer under way, the wood-pile hut with the board, snags |
| The fog | 1080 to 1210 | The steamer’s pilot-house cut open, the helmsman on the floor, sticks flying |
| The Inner Station | 1210 to 1386 | A house on a slope, posts with round knobs, the woman on the bank, Kurtz carried on a stretcher |

Water level y 760. The river is wide at the left and narrows to a reach at the right. The trees on the banks grow from 40 units high at the left to 300 at the right and close over the top. Sky from pale grey at the left to near black at the right. People stand 22 units tall. Ivory, a warm white, is the strong colour, and nothing else is bright.

The eye starts at the Nellie, top left, drops to the coast, runs along the river to the heads at the right, and climbs to the Intended’s room above them, where the piano is the last ivory.

### What must be on it

| Scene | Draw | Where in the book |
| --- | --- | --- |
| The Nellie | “A cruising yawl” at anchor, five men on deck, one sitting cross-legged like a Buddha. Dark air above Gravesend. | I |
| The Company’s office | A narrow street, a staircase, two women on straw-bottomed chairs knitting black wool, a map on the wall with a large yellow patch in the centre | I |
| The French man-of-war | At anchor, firing into the bush, no shed on shore | I |
| The Company’s station | “Thirty miles higher up”. Three wooden barracks on a rocky slope. “A boiler wallowing in the grass”. “An undersized railway-truck lying there on its back”. A chain gang of six. A hole dug for nothing. | I |
| The grove of death | Fifty feet below the accountant’s door. Shapes of men in the shade. | I |
| The accountant | In a high starched collar and white cuffs, at a desk in his hut | I |
| The tramp | “A caravan of sixty men”, “a two-hundred-mile tramp”. A dead man on the path. | I |
| The Central Station | The steamer “at the bottom of the river” and raised, sheds, the brickmaker, the grass shed “burst into a blaze” | I |
| The wood-pile | A reed hut, a stack of wood, a board: “Wood for you. Hurry up. Approach cautiously.” Inside, the book by Towson. | II |
| The steamer | A small stern-wheeler with a pilot-house on the upper deck and a boiler forward. Drawn at the Central Station, at the wood-pile and in the fog. | II |
| The fog and the attack | About eight miles below Kurtz’s station. Sticks flying, the helmsman fallen in the pilot-house, his blood on Marlow’s shoes. | II |
| The Russian | On the bank, in clothes of bright patches, “like a harlequin” | II–III |
| The Inner Station | A house on a slope. Posts in front, each topped with a round knob that is a head. | III |
| The woman | On the bank, in striped and fringed cloths, arms raised | III |
| Kurtz | On a stretcher, carried down to the steamer | III |
| Kurtz’s death | In the steamer’s cabin, a candle: “The horror! The horror!” | III |
| The Intended’s room | A year later. Tall marble fireplace, a grand piano “like a sombre and polished sarcophagus”, a woman in black | III |

Ivory, wherever it appears: a pile of tusks at the Central Station, a load on the steamer going down, the piano keys.

### Journeys

One volume. Three routes.

| Route | Stops | Part |
| --- | --- | --- |
| Marlow | The Nellie ‖ The Company’s office → The coast → The Company’s station → The tramp → The Central Station → The wood-pile → The fog → The Inner Station → The Central Station ‖ The Intended’s room ‖ The Nellie | I–III |
| Kurtz | The Inner Station → The steamer’s cabin, where he dies | III |
| The ivory | The Inner Station → The Central Station → The coast ‖ The Intended’s room | I–III |

Breaks: “Marlow tells the story on the Nellie” before the office, and “A year later, in the sepulchral city” before the drawing room.

Regions: “Europe”, “The coast and the Company’s station”, “The Central Station”, “Up the river”, “The Inner Station”.

### Words

- Name: “Up the River”. Title box: “Up the River”, “Heart of Darkness · Joseph Conrad”, “Conrad names no place”.
- Sheet note: “Marlow’s journey, left to right, as he tells it on the Nellie. Conrad names neither the river nor the stations, and the sheet does not either. Distances are his: thirty miles to the first station, two hundred on foot to the second, two months upriver to the last. The scenes are not to one scale along the river.”
- Note for the Company’s station: “A boiler lies in the grass and a truck on its back. Men in chains carry earth. Below the accountant’s door, in a grove, men lie down to die.”
- Captions: “Knitting black wool”, “Into the yellow”, “Wood for you. Hurry up.”, “Eight miles below”, “The horror”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 219](https://www.gutenberg.org/cache/epub/219/pg219.txt) | Every scene. Parts are I, II and III. Search “black wool”, “boiler wallowing”, “grove of death”, “two-hundred-mile”, “bottom of the river”, “Hurry up”, “eight miles”, “sarcophagus”. |
| `data/plates/travel.json`, entry `heart-of-darkness` | Who hears what, in order |

### Traps

- Do not name the Congo, Matadi, Kinshasa, Stanley Falls or Brussels on the sheet. Conrad does not. Say in the note that he does not.
- Do not draw Kurtz’s station as a fort or a temple. It is a house with posts.
- The steamer is small and patched, a stern-wheeler. Not a paddle steamer with side wheels, not a sea steamer.
- The heads face the house, not the river (III). Draw them small and dark, not as skulls on spikes.
- No scenes from *Apocalypse Now*.
- The two women knit in the Company’s office, at the start. They are not in the Intended’s house.

### Done when

- At a glance the sheet darkens from left to right, and the forest closes over the right end.
- Ivory is the only bright colour and appears in at least three places, the last of them the piano.
- No real place name appears in the river band.
- Choosing “The ivory” runs from the heads back to the coast and jumps to the drawing room.
- Every one of the seventeen scenes above is drawn.

<a id="hundred-years"></a>
## One Hundred Years of Solitude

**Works** `one-hundred-years-of-solitude` · **Sheet** `buendia-tree` new · **Form** family tree · **Order** A · **Size** L

### The picture

The Buendía family, seven generations down the sheet, with two first names repeated all the way. Every José Arcadio is a warm brown card and every Aureliano a slate-blue one, so that the colours alternate down the page like a pattern in a weave. At the very top, above the founders, sit an aunt and an uncle who married and had a son with a pig’s tail. At the very bottom sits the last child, also with a pig’s tail. These two cards are the only red on the sheet. Between them run the cousins who married anyway, the colonel’s seventeen sons, the twins who may have been swapped, the boy hidden in a basket, and the aunt and nephew who did not know.

**Why this one.** Readers lose their way in this book because the names repeat. A tree is the one tool that sorts them, and it is what readers draw for themselves. The colours by first name show García Márquez’s pattern: Úrsula says the Aurelianos are withdrawn and the José Arcadios impulsive, until the twins break the rule.

**What there is now.** No sheet. `data/plates/travel.json` has 44 family links for the entry `one-hundred-years-of-solitude`, down to the last child. They leave out the aunt, the uncle and the first pig’s tail. Add them.

### Composition

Chart `tree`. Time runs down. Rows 80 apart, eight rows from y = 150 to y = 710. Title box at the top right, 1056, 20, 320, 140. Generation labels as `bands` down the left edge: “Before Macondo”, then “First” to “Seventh”. The space under the last row, y 760 to 946, holds the annotations and the closing line.

Order the families so that couples stand side by side.

| Row (y) | Left to right |
| --- | --- |
| 0 (150) | Úrsula’s aunt, José Arcadio Buendía’s uncle, at x 900 and 1040 |
| 1 (230) | Nicanor Ulloa, Rebeca Montiel, José Arcadio Buendía, Úrsula Iguarán, Apolinar Moscote, the son with a pig’s tail (x 970) |
| 2 (310) | Rebeca, José Arcadio, Pilar Ternera, Aureliano Buendía, Remedios Moscote, Amaranta, Pietro Crespi |
| 3 (390) | Arcadio, Santa Sofía de la Piedad, Aureliano José, then the seventeen Aurelianos (five named cards and one card for the other twelve) |
| 4 (470) | Remedios the Beauty, José Arcadio Segundo, Petra Cotes, Aureliano Segundo, Fernanda del Carpio |
| 5 (550) | José Arcadio, Renata Remedios (Meme), Mauricio Babilonia, Amaranta Úrsula, Gastón |
| 6 (630) | Aureliano Babilonia, under Meme and Mauricio |
| 7 (710) | Aureliano, under the last union |

Pilar Ternera stands between the brothers José Arcadio and Aureliano, because she has a son by each. Petra Cotes stands between the twins, because she is the lover of both. Draw the twins’ link as an arc over her.

Houses, five tints: “José Arcadio” (warm brown, includes Arcadio), “Aureliano” (slate blue, includes Aureliano José and the seventeen), “Úrsula, Amaranta and Remedios” (sage, the women’s names), “Married in” (grey), “Lovers and strangers” (pale sand). Red only for the two pig’s tails and their annotation.

### What must be on it

| Person | Epithet | Note on the card | Certainty |
| --- | --- | --- | --- |
| Úrsula’s aunt and José Arcadio Buendía’s uncle | “the warning” | Their marriage joins the two families before the book begins | canonical |
| The son with a pig’s tail | “the first tail” | Lives his whole life in baggy trousers | canonical |
| José Arcadio Buendía | “founder of Macondo” | Ends tied to the chestnut tree | canonical, `major` |
| Úrsula Iguarán | “his cousin and wife” | Lives past a hundred and runs the house through six generations | canonical, `major` |
| Nicanor Ulloa and Rebeca Montiel | “Rebeca’s parents” | Their bones arrive in a canvas bag | inferred |
| Apolinar Moscote | “first magistrate” | | canonical |
| José Arcadio | “eldest son” | Leaves with the gypsies, returns tattooed, marries Rebeca, shot by an unknown hand | canonical |
| Aureliano Buendía | “the colonel” | Thirty-two risings, lost them all. Makes little gold fish. | canonical, `major` |
| Amaranta | “never married” | Weaves her own shroud | canonical, `major` |
| Rebeca | “adopted daughter” | Eats earth. Edge to Úrsula as `adopted`. | canonical |
| Pilar Ternera | “reads the cards” | Mother by both brothers. Lives past 145. | canonical |
| Remedios Moscote | “the colonel’s child wife” | Dies pregnant | canonical |
| Pietro Crespi | “the Italian” | Engaged to Rebeca, refused by Amaranta, kills himself | canonical |
| Arcadio | “schoolmaster tyrant” | Shot by a firing squad | canonical |
| Santa Sofía de la Piedad | “Arcadio’s woman” | Leaves the house at the end, nobody knows where | canonical |
| Aureliano José | “in love with his aunt” | Shot in the wars | canonical |
| Aureliano Triste, Centeno, Serrador, Arcaya | “one of the seventeen” | Stay in Macondo | canonical |
| Aureliano Amador | “the last of the seventeen” | Escapes, killed at the house door years later | canonical |
| Twelve more Aurelianos | “seventeen mothers” | Marked with ash crosses, hunted down | canonical |
| Remedios the Beauty | “rises to heaven” | Goes up while folding sheets | canonical |
| José Arcadio Segundo | “twin, survives the massacre” | Wakes on a train of the dead. Nobody believes him. | `disputed` name |
| Aureliano Segundo | “twin, the feaster” | Lives with Petra, married to Fernanda | `disputed` name, `major` |
| Petra Cotes | “lover of both twins” | Her animals breed while he is with her | canonical |
| Fernanda del Carpio | “the outsider bride” | Hides her grandson | canonical |
| José Arcadio | “sent to Rome” | Killed in his bath for his gold | canonical |
| Renata Remedios (Meme) | “sent to a convent” | Never speaks again | canonical |
| Mauricio Babilonia | “yellow butterflies” | Shot as a chicken thief, lies in bed for life | canonical |
| Amaranta Úrsula | “back from Brussels” | Dies after the last birth | canonical, `major` |
| Gastón | “her Belgian husband” | Leaves | canonical |
| Aureliano Babilonia | “found in a basket” | `false-belief`: Fernanda says he is a foundling | canonical, `major` |
| Aureliano | “the second tail” | Born with a pig’s tail, eaten by ants | canonical, `major` |

Unions with children: the aunt and uncle, Nicanor and Rebeca Montiel, the founders, José Arcadio and Pilar, Aureliano and Pilar, the colonel and “seventeen women” (one union to the band), Arcadio and Santa Sofía, Aureliano Segundo and Fernanda, Meme and Mauricio, Amaranta Úrsula and Aureliano Babilonia. Marriages without children as single edges: José Arcadio and Rebeca, the colonel and Remedios Moscote. Draw the last union’s sign in row 6 beside Aureliano Babilonia, with a line up to Amaranta Úrsula in row 5. Her son is one row under his father and two under her.

**Annotations**, three, under 40 words each:

1. By the top cards: “Úrsula and José Arcadio Buendía are cousins. Their families warn them of the aunt and uncle whose son had a pig’s tail. They marry anyway, and Úrsula fears it for a hundred years.”
2. By the twins: “Úrsula thinks the twins swapped names as boys. When they die on the same day, the mourners bury each in the other’s grave.”
3. By the bottom cards: “Neither lover knows she is his aunt until he reads it in Melquíades’s parchments, on the last page.”

### Words

- Name: “The House of Buendía”. Title box: “The House of Buendía”, “One Hundred Years of Solitude · Gabriel García Márquez”, “Seven generations, two names”.
- Sheet note: “Cards are coloured by first name, not by blood: brown for José Arcadio, blue for Aureliano. Generations follow the longest line, so the last lovers stand a row apart. The book gives no years. Built from guides and the repository’s records, not the text.”
- Closing line under the tree, in italic: the epigraph Aureliano reads at the end, “The first of the line is tied to a tree and the last is being eaten by the ants.”

### Sources

| Source | Use it for |
| --- | --- |
| `data/plates/travel.json`, entry `one-hundred-years-of-solitude` | 44 links with chapter numbers, the twins, the seventeen |
| `research/expansion-v2/hundred-years.md` | Why the last lovers sit in different rows, and the chapter for each change |
| [Wikipedia, characters](https://en.wikipedia.org/wiki/One_Hundred_Years_of_Solitude#Characters) | Every card above, generation by generation |
| [LitCharts, chapter 2](https://www.litcharts.com/lit/one-hundred-years-of-solitude/chapter-2) | The aunt, the uncle and the first pig’s tail |
| The Gregory Rabassa translation (Harper Perennial) | Spelling of names, if a bought or library copy is to hand |

### Traps

- The novel is in copyright. Do not copy passages. The repository’s records cite chapter rows in a transcription on people.duke.edu. Use the chapter numbers and do not take text from that page.
- Guides disagree on the count: SparkNotes says six generations, Wikipedia seven. Number from the founders, as here.
- There are two José Arcadios called only “José Arcadio”: the eldest son and the one sent to Rome. Use the epithet to tell them apart, never a Roman numeral.
- Arcadio is the son of José Arcadio and Pilar, not of Rebeca.
- Rebeca and José Arcadio have no children.
- Do not give Remedios Moscote a child. She dies pregnant.
- Do not join Prudencio Aguilar to the tree. The founder kills him, and a tree has no line for a killing. He belongs in no annotation either.

### Done when

- The two red cards, top and bottom, are the first thing seen.
- Brown and blue alternate down the main line from the founder to the last child.
- The final union is drawn with the line from row 5 to row 6 and does not cross another card.
- 36 people, no one twice. Count crossings with `review.js`: at most three.
- The three annotations fit in gaps without covering a line.

<a id="moll-flanders"></a>
## Moll Flanders

**Works** `moll-flanders` · **Sheet** `moll-flanders` new · **Form** board · **Order** A · **Size** L

### The picture

A graph of one woman’s money across her life, drawn as a gold line that climbs, crashes and climbs again. Across the bottom runs her age, from her birth in Newgate to “almost seventy”. Up the side runs her stock in pounds, on a scale that grows by tens. Over the line, a strip of coloured bands shows the men she lived on: two brothers, a draper, a half-brother, a gentleman at Bath, a highwayman, a bank clerk, then the same highwayman again. Under the line, a row of twelve small dots marks the children she bore, most of them left behind. Grey rings float above the gold where other people believed she was rich: £1,500, then £15,000. Two black blocks at the bottom mark Newgate, once at birth and once at sixty.

**Why this one.** Defoe counts. Moll tells the reader her stock after every turn: “about £1200 in my pocket”, “I could hardly muster up £500”, “£700 by me in money”. No other form shows that the story is a ledger in prose. The gap between the gold line and the grey rings is the book’s comedy: everyone marries her for money she does not have.

**What there is now.** No sheet. `data/plates/travel.json` has 90 events for `moll-flanders` but no sums.

### Composition

Chart `diagram`, archetype board, 1400 × 960. Title box at 30, 24, 320, 130, top left, where she has no money yet.

| Part | Where | Notes |
| --- | --- | --- |
| Age axis | y 780, x 110 to 1360 | x = 110 + age × 17.8. Ticks at 0, 10 to 70. |
| Money axis | x 100, y 200 to 760 | y = 760 − 140 × log₁₀(pounds). Lines at £1, £10, £100, £1,000, £10,000, faint. |
| Men strip | y 166 to 196 | One band per man, spanning the years she was with him |
| The gold line | across the plot | About 22 dots joined by links |
| Grey rings | above the gold | Four believed fortunes |
| Children | y 812 | Twelve dots at the age of each birth, coloured as the father’s band, hollow if the child died |
| Places | y 850 to 900 | One word each at the age she was there |
| Newgate | y 780 to 946 at age 0 and age 60 | Two black blocks |

Squint and the shape must be there: a rise to £1,200 at twenty-four, a fall to under £50 at forty-three, a second rise to £700 as a thief, a dip in Newgate, and a slow rise in America. Gold is the only strong colour. Men’s bands in six quiet tints. Grey for what others believed.

### What must be on it

**The gold line.** Ages are worked out from the text, and marked *about* in the reader.

| Age | Pounds | Card text (12 words at most) | Search pg370 for |
| --- | --- | --- | --- |
| 0 | 0 | Born in Newgate, mother transported | “pleaded her belly” |
| 18 | 105 | A purse of a hundred guineas from the elder brother | “an hundred guineas” |
| 19 | 500 | His bond of £500 to let her marry Robin | “offer you £500” |
| 24 | 1,200 | A widow “with about £1200 in my pocket” | “£1200 in my pocket” |
| 26 | 500 | The draper breaks. She flees to the Mint. | “hardly muster up £500” |
| 27 | 400 | Gives her new husband £160, £180 and linen | “about £160” |
| 34 | 250 | Back from Virginia, the cargo spoiled | “between two or three hundred pounds” |
| 38 | 210 | Two hundred guineas from the Bath gentleman | “about two hundred guineas by me” |
| 42 | 450 | He repents and sends £50 | “about £450” |
| 42 | 380 | A goldsmith breaks, £70 lost | “lost £70” |
| 43 | 31 | Shows Jemy a £20 bill and eleven guineas | “eleven guineas” |
| 43 | 15 | Her income: £15 a year | “about £15” |
| 48 | 10 | The bank clerk dies. “Friendless and helpless.” | “eight-and-forty” |
| 49 | 10 | Half of a £20 watch | “allowed us £20” |
| 51 | 200 | Her share comes to near £200 | “near £200 in money for my share” |
| 54 | 500 | Near £500, and no wish to stop | “near £500 by me” |
| 57 | 700 | “The richest of the trade in England” | “£700 by me in money” |
| 60 | 246 | In Newgate, transported. £246 in hand, more in the bank. | “£246 some odd shillings” |
| 61 | 354 | With Jemy’s £108 | “£354 between us” |
| 62 | 200 | Land in Maryland for £35 | “land for £35” |
| 63 | 100 | Her son pays £100 a year from the York River plantation | “£100 a year” |
| 69 | 300 | Produce £300 a year. Home, almost seventy. | “£300 sterling a year” |

**Grey rings**, each linked by a thin grey line down to the gold dot of the same age.

| Age | Pounds | Who believed it |
| --- | --- | --- |
| 27 | 1,500 | The captain, from the gossip she started |
| 42 | 5,000 | Lancashire: her “friend” raised it from £500 |
| 42 | 15,000 | What Jemy was told. Draw this ring at the top edge with an arrow. |
| 42 | 1,000 a year | What she was told of Jemy |

**The men**, as bands in the strip.

| Ages | Man | Children |
| --- | --- | --- |
| 17 to 19 | The elder brother at Colchester, her lover | none |
| 19 to 24 | Robin, the younger brother, husband | two, left with his parents |
| 24 to 26 | The gentleman draper, husband | one, buried |
| 27 to 34 | The captain in Virginia, husband and half-brother | three, one dead |
| 36 to 42 | The gentleman at Bath | three, only the first lived |
| 42 to 43 | Jemy of Lancashire, husband | one, given away for £10 |
| 43 to 48 | The bank clerk, husband | two |
| 60 to 70 | Jemy again | none |

Between 48 and 60 the strip has no man. Put the single word “Thief” there, in the gold.

**Places**, one word each at the age.

| Place | Age | Longitude, latitude |
| --- | --- | --- |
| Newgate | 0, 60 | −0.102, 51.516 |
| Colchester | 3 to 19 | 0.900, 51.890 |
| The Mint | 26 | −0.096, 51.502 |
| Redriff (Rotherhithe) | 26 | −0.044, 51.500 |
| York River, Virginia | 27 to 34 | −76.40, 37.25 |
| Bath | 36 | −2.360, 51.381 |
| Liverpool | 42 | −2.992, 53.407 |
| Brickhill and Dunstable | 43 | −0.674, 51.982 and −0.521, 51.886 |
| Bartholomew Close, the first child robbed | 49 | −0.098, 51.519 |
| Potomac, then Maryland | 61 to 69 | Westmoreland County, −76.80, 38.11 |

### Words

- Name: “Moll’s Stock”. Title box: “Moll’s Stock”, “Moll Flanders · Daniel Defoe”, “Her money, as she counts it”.
- Sheet note: “Every sum is Moll’s own. The ages are worked out from the few she gives: about twenty-five at Redriff, forty-two after Bath, forty-eight when the bank clerk dies, almost seventy at the end. The money scale grows by tens. Grey rings are what others believed she had.”
- Note for the £15,000 ring: “Her Lancashire friend told Jemy she had £15,000. Jemy’s sister was not his sister, and his estate was not his. Each married the other for money neither had.”
- Note for the twelve dots: “Twelve children by six men. Four died young. She leaves the rest with fathers, grandparents, nurses and a woman from Hertford.”

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 370](https://www.gutenberg.org/cache/epub/370/pg370.txt) | Every sum and age. The text has no chapters: use the search phrases above. |
| `data/plates/travel.json`, entry `moll-flanders` | The order of episodes and the people |
| `examples/board/decameron.json` | How a board is written |

### Traps

- The scale must be by tens. A straight scale makes everything under £100 vanish, and that is half her life.
- Do not add a sum Moll does not give. Where she gives none, as after the bank clerk’s death, give the dot no number and say “little left”.
- Robin and his elder brother are two men. The captain is her half-brother, not her brother: they share a mother.
- Jemy is the same man twice. Use one tint for both bands.
- Brocade worth £46 sends her to Newgate. It is not on the gold line, because it was taken from her.
- Defoe writes “Virginia” for the whole of the Chesapeake. She settles in Maryland at the end.
- Defoe’s ages do not quite add up. Five years with Robin and two with the draper put her at twenty-six at Redriff, where she later says twenty-five. Follow the order of events and round.

### Done when

- With the words covered, the gold line shows two climbs and two falls.
- Twelve child dots, four hollow.
- The grey ring for £15,000 is the highest mark on the sheet and the gold never reaches it.
- Every gold dot opens with a sum and a search phrase.
- No more than 110 marks.

<a id="pedro-paramo"></a>
## Pedro Páramo

**Works** `pedro-paramo` · **Sheet** `comala` new · **Form** cutaway · **Order** A · **Size** L

### The picture

Comala cut through like a slice of earth. Above the ground line, the empty town under a white-hot sky: a road coming down from a crossroads, a house where a hanged man still cries, an empty street, a church and a plaza, a house with half its roof fallen in, and on a rise at the right the great estate of the Media Luna, with a man sitting in a chair by its gate looking at dead fields. Below the ground line, the graves. In one, Juan Preciado and the beggar Dorotea lie side by side and talk. In the next, a woman’s voice rises from a coffin. Thin rose-coloured lines rise from the graves through the earth to the surface: the voices that fill the town. One of them, Juan’s own, runs all the way back up to the road where he arrived, because the whole first half of the book is told from the grave.

**Why this one.** Rulfo’s twist is a place: half way through, the reader learns that Juan has been talking from under the ground all along. A cutaway is the only form that shows both levels at once. It also shows what the town is: a ruin above, a crowd below.

**What there is now.** No sheet. `data/plates/travel.json` lists 25 places for `pedro-paramo`, including “Burial shared by Juan and Dorotea” and “Susana’s attributed grave”. The register’s mark asks when the listener entered. The sheet answers by drawing the voice lines.

### Composition

Chart `elevation`. Ground line y = 560, flat through the town, rising to y = 470 under the Media Luna at the right. Title box at 1056, 790, 320, 140, in the earth at the bottom right.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| The road down | 14, 120, 290, 440 | A road from Los Encuentros at the top left, falling to the edge of town. Two small figures and burros. |
| Eduviges’s house | 304, 330, 250, 230 | Cut open: a front room crowded with other people’s things, Juan’s bed, and a locked room |
| Street, church and plaza | 554, 300, 250, 260 | An empty street, the church cut open, the plaza in front |
| The house of Donis and his sister | 804, 360, 210, 200 | Half the roof fallen in, sky through it, a bed, a heap of mud |
| The Media Luna | 1014, 200, 372, 270 | The gate, a chair beside it, Susana’s room cut open with a lamp, dead fields behind |
| The graves | 400, 600, 600, 250 | Under the plaza: Juan and Dorotea in one grave, Susana San Juan in the next, five more small graves |
| A memory | 14, 600, 300, 330 | Under the road: a mine shaft, a girl on a rope, bones at the bottom |

People 20 units tall. The sky is near white, the earth above ground pale dust, the earth below a deep warm brown that darkens downward. Rose is the only strong colour, kept for the voice lines. Two time layers above ground: what Juan sees, drawn solid, and what the voices tell of years before, drawn faint. A small key says which is which.

### What must be on it

| Thing | Draw | Where in the book |
| --- | --- | --- |
| Los Encuentros | A crossroads, a few stones | Juan meets the muleteer here, at the start |
| Juan and Abundio | Juan on foot, the muleteer with burros, going down | The opening. Abundio says he is Pedro’s son too, and points: all the land you can see is the Media Luna. |
| Eduviges Dyada | A woman at her door who says she expected him | Early |
| The locked room | A shut door, and inside a faint hanged man | Toribio Aldrete, hanged there by Fulgor Sedano. His cries wake Juan. |
| Damiana Cisneros | Leading Juan along an empty street. Faint: she is dead. | Early |
| The church | Cut open. Faint: Father Rentería at the altar, coins in his hand. | Miguel Páramo’s funeral |
| The plaza | Juan lying in it, small | Where he was found dead. Dorotea says so in the grave. |
| Donis and his sister | Alive, the last people in town. The roof half fallen, the bed, the sister turning to mud. | Middle of Juan’s story |
| The Media Luna gate | A chair beside it, Pedro Páramo sitting, Damiana faint beside him | The end |
| Abundio again | Drunk, coming up the road to the gate with a knife | The end |
| Susana’s room | A lamp, a bed, Justina beside it, faint | Susana’s last days |
| Dead fields | Stony ground behind the estate | Pedro lets the town starve after Susana dies |
| The shared grave | Juan and Dorotea side by side | The middle of the book, when the reader learns where Juan is |
| Susana’s grave | A coffin next to theirs, a voice rising from it | Dorotea names the voice as Susana’s |
| Other graves | Five small ones, each with a short rose line and no name | The murmurs |
| The mine | A shaft, a girl lowered on a rope, a skeleton below | Susana’s memory of her father and the Andromeda mine |

**Voice lines.** Rose, thin, curving up through the earth. Label each in small italic at its top.

| From | To | Label |
| --- | --- | --- |
| Juan’s grave | The road at Los Encuentros, dashed | “Told from here” |
| Dorotea | The plaza | “Dorotea” |
| Susana’s coffin | Her room at the Media Luna | “Susana San Juan” |
| Each small grave | The street | No label. Group them with one caption: “The murmurs”. |

### Journeys

One volume. Three routes.

| Route | Stops |
| --- | --- |
| Juan Preciado | Los Encuentros → Eduviges’s house → the street with Damiana → the house of Donis and his sister → the plaza ‖ the shared grave |
| Abundio Martínez | Los Encuentros ‖ Gamaliel’s shop → the Media Luna gate |
| Susana San Juan | The mine ‖ Comala → her room at the Media Luna → her grave |

Break notes: “Years later” before Abundio’s second stop, and “He dies of the murmurs” before the grave.

**Real places**, for the note only. Rulfo’s Comala is invented. It takes the name of Comala in Colima (−103.784, 19.395). Juan comes from Colima, where his mother went to her sister (−103.728, 19.243). Sayula, named in the book, is real (−103.609, 19.857). Rulfo grew up near San Gabriel, Jalisco (−103.748, 19.704). Do not place the sheet on a map.

### Words

- Name: “Comala, Above and Below”. Title box: “Comala, Above and Below”, “Pedro Páramo · Juan Rulfo”, “The town and its graves”.
- Sheet note: “Juan comes to Comala to find his father and finds the dead. Half way through the book he is in his grave, talking to Dorotea, and the reader learns that his arrival was told from there. Solid: what Juan sees. Faint: what the voices tell of years before. The town is invented.”
- Note for the shared grave: “Juan Preciado and Dorotea, buried together. She hears his story and corrects it: he did not die where he thought.”
- Captions: “Los Encuentros”, “Told from here”, “The murmurs”, “Media Luna”.

### Sources

| Source | Use it for |
| --- | --- |
| `data/plates/travel.json`, entry `pedro-paramo` | The 25 places, the order of scenes, who claims to be whose son |
| `research/expansion-v2/pedro-paramo.md` | When the listener changes, and why Juan’s place of death is in doubt |
| [Wikipedia](https://en.wikipedia.org/wiki/Pedro_P%C3%A1ramo) | Plot and every person above |
| Margaret Sayers Peden’s translation (Grove Press) | Names and the order of fragments, from a bought or library copy |

### Traps

- The novel is in copyright. Quote nothing longer than a name.
- The repository’s records cite page numbers in a PDF of the whole novel on a private website. Do not open it or copy from it. Use the page numbers only as an order.
- Donis and his sister are alive. Draw them solid, not faint.
- Juan dies in the town, not on the road. He is found in the plaza.
- Pedro Páramo is not in a grave on this sheet. He dies at his gate, at the end, and the book leaves him there.
- Do not draw Comala as green. That is his mother’s memory. The town he finds is hot and bare.
- The muleteer at the start and the Abundio who kills Pedro may be the same man. The book never settles it. Do not join them with a line.

### Done when

- At a glance the sheet reads as two layers, a dead town and a crowded earth.
- Rose is used only for voices, and Juan’s voice line reaches the road.
- The shared grave is directly under the plaza where he was found.
- Faint and solid are told apart without the key.
- Nothing on the sheet is copied from the text.

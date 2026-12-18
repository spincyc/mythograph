# Poetry & storytelling: briefs

Ten groups and fourteen works, from Apollonius to Boccaccio. Every text is free in an old translation, and each brief names the one its contents table was checked against. Line, canto and tale numbers are those of the edition named in the brief.

<a id="argonautica"></a>
## Argonautica

**Works** `argonautica` · **Sheet** `argo` new · **Form** map · **Order** A · **Size** L

### The picture

The whole sea world of the Greeks, from the mouth of the Rhone to the Caucasus, drawn from real coasts. One dark line leaves Pagasae, runs east through the Hellespont and the Bosporus, along the south shore of the Black Sea to the Phasis, and comes back by a road no ship could take. It sails up the Danube, crosses the Balkans on a river that does not exist, comes out in the Adriatic, climbs the Po, crosses into the Rhone, turns back from the Ocean, and comes down to the Tyrrhenian Sea. Then it rounds Sicily, is blown to Libya, and goes overland on men’s shoulders before it finds the sea again. The real rivers are thin grey. The rivers that Apollonius invented, and the Argo’s passage along them, are red.

**Why this one.** The outward voyage follows a coast that Greek sailors knew stage by stage, and the poem names every cape. The homeward voyage follows a map that Argus says is carved on pillars at Aea (IV.257–293), and it cannot be sailed. Five seconds with the sheet should show a loop that is sound in the east and impossible in the west. No other voyage poem has this shape.

**What there is now.** No sheet. `data/plates/poetry.json` has 55 events, 31 places and 26 legs under `argonautica`, cited by paragraph of the Gutenberg text. Use them for the order of stops. Ignore the itinerary rows and filters proposed in `research/expansion-v3/argonautica.md`.

### Composition

Chart `land`, `survey: true`, real coasts from Natural Earth through the kit’s `map.js`. Lambert conformal conic on a sphere of radius 1: standard parallels 35° N and 47° N, central meridian 23° E, latitude of origin 40° N. Then x = 14 + (X + 0.3225) × 2127.1 and y = 14 + (0.2198 − Y) × 2127.1. This puts 2° E to 44° E across the full width and 29° N to 51° N down the sheet. Graticule every 5°, faint. No panels.

| Part | Box or point | What fills it |
| --- | --- | --- |
| Title box | 30, 770, 320, 150 | In the Sahara, south of the Lesser Syrtis. Nothing of the poem lies under it. |
| Compass | 1181, 74 | In the steppe north of the Caucasus, turned to the meridian 43° E. |
| Scale bar | 60, 935 | 500 km, under the title box. |
| The carried ship | 560 to 610, 770 to 810 | The Argo drawn upside down on twelve small figures, between the Syrtis and the lake. The largest drawing on the sheet. |
| Black Sea | 860 to 1240, 280 to 420 | The longest stretch of water the route runs along. Label “Pontus” at 18. |

Land pale stone, sea grey-blue, the Ocean beyond the Celtic lakes darker and unlabelled except “Ocean”. The route in dark brown ink, 2.4 wide, with a small arrowhead every 120 units. Red is kept for the invented rivers: the Ister’s branch to the Adriatic, the junction of Eridanus and Rhodanus, and the Rhodanus’s arm to the Ocean. The real Danube, Po and Rhone stay thin grey beside them, so a reader sees both.

The eye starts at Pagasae, runs east along the Black Sea, turns at Aea, and follows the red rivers west across Europe.

### What must be on it

Checked in R. C. Seaton’s translation (Loeb, 1912), using the Theoi text, which prints the Greek line numbers. Gutenberg 830 is the same translation without numbers. Book and line are given as I.609. *Estimate* means the poem gives no fixed place, and the badge is dashed.

**Outward, Books I–II**

| Place | Lon, lat | x, y | Draw | Lines |
| --- | --- | --- | --- | --- |
| Pagasae, under Pelion | 22.94, 39.33 | 698, 506 | Major. A beach and the hull launched on rollers. | I.317–401 |
| Lemnos | 25.06, 39.87 | 758, 486 | Major. Women in armour on the shore. Small: a chest adrift with an old man, “Thoas, set adrift”. | I.609–909 |
| Samothrace, the island of Electra | 25.53, 40.47 | 771, 463 | Night landing for the mysteries. | I.915–921 |
| Cyzicus and Bear Mountain | 27.89, 40.39 | 837, 463 | Six-armed earthborn men on the hill. Caption “Night: friends fight friends”. | I.936–1077 |
| Cius, in Mysia | 29.17, 40.43 | 873, 459 | A spring in a wood, a jar sinking. Caption “Hylas taken. Heracles left behind.” | I.1172–1357 |
| Bebrycia | 29.05, 40.95 | 869, 441 | Two boxers. `minZoom` 1.5. | II.1–97 |
| Phineus’s house | 29.07, 41.20 | 868, 431 | On the Thracian shore, facing Bithynia. Two winged women over a table. | II.178–300 |
| Floating Islands, later the Islands of Turning | 21.0, 37.25 | 641, 582 | Estimate, at the Strophades. Where the sons of Boreas turn back from the Harpies. Small, `minZoom` 2. | II.284–297 |
| Cyanean Rocks | 29.13, 41.23 | 870, 430 | Major. Two dark rocks at the Bosporus mouth and a dove with its tail cut short. | II.549–606 |
| Thynias | 30.27, 41.20 | 902, 429 | A small island. Apollo passing at dawn. | II.669–719 |
| Land of the Mariandyni | 31.42, 41.29 | 933, 423 | A boar, and two barrows. Caption “Idmon and Tiphys die”. | II.720–898 |
| Sinope | 35.15, 42.03 | 1032, 383 | Town. | II.946–961 |
| Halys mouth | 35.95, 41.73 | 1056, 391 | River mouth. On the return, an altar to Hecate. | II.366; IV.241–252 |
| Thermodon and the Amazons | 36.97, 41.25 | 1086, 404 | Three small cities inland. | II.962–1000 |
| Chalybes, Tibareni, Mossynoeci | 38 to 40, 40.9 to 41.0 | 1100 to 1160, 410 | Three peoples named along the coast, 12 italic, no marks. | II.1001–1029 |
| Island of Ares | 38.43, 40.93 | 1128, 409 | Birds dropping feathers like arrows. Four men from a wreck. | II.1030–1230 |
| Caucasus | 43.5, 43.0 | 1249, 306 | Range. An eagle flying over it. Caption “Prometheus’s eagle”. | II.1246–1259 |

**Aea, Books III–IV.** Draw these as a cluster with `minZoom` 1.5 round the city. Positions inside it are estimates. The poem says only that Caucasus and the city lay on the left as the ship came upriver, and the plain and grove of Ares on the right (II.1262–1281).

| Place | Draw | Lines |
| --- | --- | --- |
| Phasis mouth and the backwater | Reeds, the Argo hidden | II.1260–1285 |
| Aea, the palace of Aeetes | Major. Vines over a court, four fountains | III.210–248 |
| Temple of Hecate | Medea and Jason | III.948–1145 |
| Plain of Ares | Two bronze-footed bulls breathing fire, a plough, armed men springing from the furrows | III.1278–1407 |
| Grove of Ares | An oak with the fleece on a branch and a serpent round it | IV.109–182 |
| The Circaean plain | A row of willows with dead men bound with cords hung from the tops | III.200–209 |

**Homeward, Book IV**

| Place | Lon, lat | x, y | Draw | Lines |
| --- | --- | --- | --- | --- |
| Peuce and the Fair Mouth | 29.6, 45.0 | 873, 290 | A three-cornered island in the delta. The Colchians take the Fair Mouth. | IV.303–315 |
| Where the Ister divides | 22.5, 44.6 | 687, 312 | Estimate. Red begins here. Caption “Ister divides, says Argus”. | IV.282–293 |
| The Ister’s source | off the sheet, north | arrow at 862, 29 | Arrow and “To the Rhipaean mountains, beyond the North Wind” | IV.286–287 |
| Brygean isles of Artemis | 14.4, 44.7 | 474, 297 | Major. Two islands, one with a temple. Caption “Apsyrtus killed”. | IV.330–481 |
| Land of the Hylleans | 16.4, 43.5 | 523, 346 | Coast. | IV.522–551 |
| Issa, Corcyra the Black, Melite | 16.1 to 17.5, 42.75 to 43.05 | 514 to 551, 361 to 375 | Three islands. Corcyra dark with woods. Nymphaea, Calypso’s island, as an unlabelled dot beyond. | IV.563–575 |
| Electris | 13.0, 45.3 | 440, 271 | Estimate. Caption “The beam speaks”. | IV.503–506, 576–591 |
| Eridanus and Phaethon’s lake | 12.5, 44.95 | 426, 282 | The Po in red from here upstream. Poplars, smoke from the water, amber drops. | IV.595–626 |
| Where Rhodanus meets Eridanus | 8.43, 46.53 | 330, 209 | Estimate, at the triple watershed. Caption “A roar of mingling waters”. | IV.627–630 |
| Celtic lakes | 8.5, 47.3 | 336, 181 | Estimate. Three lakes, the red arm going on toward the Ocean. | IV.634–638 |
| Hercynian rock | 10.0, 48.6 | 381, 139 | Estimate. A crag. Caption “Hera cries out”. | IV.639–644 |
| Rhone mouth and the Stoechades | 6.4, 43.0 | 254, 328 | Seven mouths, small islands. | IV.645–653 |
| Aethalia | 10.25, 42.78 | 356, 354 | Elba. Pebbles on the beach. | IV.654–658 |
| Aeaea, Circe’s island | 13.07, 41.23 | 425, 420 | Major. Circe and beasts of mixed shape on the shore. | IV.659–752 |
| Anthemoessa | 14.4, 40.6 | 459, 447 | Estimate. The Sirens. A man swimming. | IV.885–921 |
| Lilybaeum | 12.43, 37.8 | 392, 544 | Caption “Butes set down by Cypris”. | IV.912–919 |
| Scylla, Charybdis and the Wandering Rocks | 15.63, 38.25 | 486, 537 | Rocks with fire, Nereids tossing the ship like a ball. Do not confuse with the Cyanean Rocks. | IV.922–963 |
| Thrinacia | 14.5, 37.5 | 451, 562 | Cattle on a meadow. | IV.964–981 |
| Drepane | 19.92, 39.62 | 612, 494 | Major. A cave. Caption “Married on the fleece”. | IV.982–1222 |
| Echinades | 21.1, 38.5 | 645, 536 | Where the north wind strikes. Caption “Nine days and nights”. | IV.1228–1235 |
| Syrtis | 18.5, 31.2 | 556, 804 | Estimate. Shoals and weed, the hull aground. | IV.1235–1250 |
| Tritonian lake and the Hesperides | 20.1, 32.1 | 608, 773 | Estimate. A lake. A dead serpent by a tree, three nymphs half turned to a poplar, an elm and a willow. | IV.1381–1460 |
| Where Canthus and Mopsus die | near the lake | 590, 790 | Two small graves. | IV.1485–1536 |
| Carpathus | 27.15, 35.6 | 825, 641 | Island. | IV.1635–1637 |
| Crete, Dicte’s haven | 25.45, 35.15 | 774, 660 | Major. A bronze man on a cliff with a rock raised. | IV.1638–1693 |
| Anaphe | 25.77, 36.36 | 783, 615 | A light in the dark. | IV.1694–1730 |
| Calliste | 25.43, 36.4 | 772, 614 | A clod falling into the sea. Caption “Later named Thera”. | IV.1731–1764 |
| Aegina | 23.43, 37.75 | 713, 565 | Men racing with water jars. | IV.1765–1772 |

### Journeys

Four volumes, “Book I” to “Book IV”. Six routes.

| Route | Stops | Lines |
| --- | --- | --- |
| The Argo, outward | Pagasae → Lemnos → Samothrace → Cyzicus → Cyzicus again by night → Cius → Bebrycia → Phineus’s house → Cyanean Rocks → Thynias → Mariandyni → Sinope → Thermodon → Island of Ares → Phasis | I–II |
| The Argo at Aea | Phasis backwater → Aea → Temple of Hecate → Plain of Ares → Grove of Ares → Phasis mouth | III.1–IV.211 |
| The Argo, homeward | Phasis → Halys → Peuce → where the Ister divides → Brygean isles → Hylleans → Corcyra the Black → Electris → Eridanus → the meeting of the rivers → Celtic lakes → back down → Stoechades → Aethalia → Aeaea → Anthemoessa → Wandering Rocks → Thrinacia → Drepane → Echinades → Syrtis → Tritonian lake → Carpathus → Crete → Anaphe → Calliste → Aegina → Pagasae | IV |
| Apsyrtus and the Colchians | Phasis → Fair Mouth → across to the Adriatic ahead of the Argo → Brygean isles | IV.303–338 |
| The second Colchian fleet | Phasis → Cyanean Rocks, then a break: “The poem does not say their road” → Drepane | IV.1000–1007 |
| Heracles | Pagasae → Cius, then a break → Hesperides, a day before the Argo | I.1273–1357; IV.1436–1482 |

The carrying of the ship, Syrtis to the lake, is a dotted line on land: “Twelve days and nights”. Regions for the menu: “Thessaly and the islands”, “The Propontis and the Bosporus”, “The south shore of the Pontus”, “Aea”, “The Ister and the Adriatic”, “The rivers of the Celts”, “The western sea”, “Libya”.

### By volume

| Book | What lights up | What it adds |
| --- | --- | --- |
| I | Pagasae to Cius | The launch, Lemnos, the night battle at Cyzicus, Hylas |
| II | Bebrycia to the Phasis | Phineus, the rocks, two deaths, the island of birds |
| III | Aea only | The palace, the temple, the plain and the bulls |
| IV | Every red river, and the route home | The fleece, Apsyrtus, Circe, Drepane, Libya, Talos |

### Words

- Name: “The Long Sea-Paths”. Title box: “Argonautica”, “Apollonius of Rhodes”, “Out by the Pontus, home by rivers no ship could sail”.
- Sheet note: “The coasts are real. The outward voyage follows a shore Greek sailors knew, and its stops can be placed. The homeward voyage follows the poem’s own geography: the Ister splits in two, the Po joins the Rhone, and the Rhone runs on to the Ocean. Those rivers are drawn in red. Places marked as estimates have no fixed site in the poem.”
- Note for where the Ister divides: “Argus tells the heroes of pillars at Aea, carved with every road by land and sea. On them the Ister splits, one branch to the Black Sea and one to the Adriatic. No such branch exists.”
- Note for Crete: “Talos, the last man of bronze, keeps the Argo off with rocks. Medea bewitches him with her eyes. He grazes his ankle on a crag, and the ichor runs out like molten lead.”
- Captions: “Hylas taken”, “The dove loses its tail”, “Apsyrtus killed”, “The beam speaks”, “Hera cries out”, “Twelve days and nights”, “Later named Thera”.

### Sources

| Source | Use it for |
| --- | --- |
| [Theoi, Seaton’s translation, Book I](https://www.theoi.com/Text/ApolloniusRhodius1.html) (and pages 2, 3, 4) | Every line number above. The bracketed numbers are the Greek lines at the start of each paragraph. |
| [Project Gutenberg 830](https://www.gutenberg.org/ebooks/830) | The same translation in one file, for searching |
| [Dickinson College Commentaries, IV.625–682](https://dcc.dickinson.edu/apollonius-argonautica/argonautica-iv-625-682) | The Eridanus–Rhodanus crossing and the triple watershed used for the junction estimate |
| [Pleiades](https://pleiades.stoa.org/) | Coordinates for ancient sites. Search each name. |
| `data/plates/poetry.json`, entry `argonautica` | The order of landfalls |

### Traps

- Two sets of rocks. The Cyanean, or Clashing, Rocks stand at the Bosporus (II.549). The Planctae, or Wandering Rocks, lie near Scylla in the west (IV.922). Draw both and keep their names apart.
- Two men called Argus: the builder of the ship, and a son of Phrixus found on the island of Ares. Two men called Ancaeus: one from Tegea, who shares the middle bench with Heracles, and one from Samos, who takes the helm after Tiphys dies (II.864–898).
- Heracles leaves the poem in Mysia. Do not put him on the ship after Cius.
- Apsyrtus is a grown man leading a fleet. Jason kills him in the porch of Artemis’s temple, cuts off his extremities, and licks and spits the blood three times (IV.452–481). Do not draw the other story, of a child cut up and thrown into the sea.
- The storm that drives them to Libya rises off the Echinades, with Pelops’s land just in sight (IV.1228–1235). It does not start at Cape Malea.
- Phineus lives on the European shore, opposite Bithynia (II.177–178). Amycus is on the Asian shore.
- The poem ends at Pagasae. Leave out Pelias’s death, Medea’s children and Corinth. They belong to other books.
- Do not route the red river up the Sava or any real valley to make it plausible. Draw it as the poem has it.

### Done when

- With the title covered, a reader names the poem from the red rivers alone.
- The red is on the invented rivers and nowhere else, and the real Danube, Po and Rhone can be seen beside it.
- The ship carried on men’s shoulders in Libya is the largest drawing on the sheet.
- Choosing “Book III” lights Aea and nothing else. Choosing “Book IV” lights every red line.
- All 51 places and scenes above are drawn, with a note and a line number.

<a id="metamorphoses"></a>
## Metamorphoses

**Works** `ovid-metamorphoses` · **Sheet** `metamorphoses` new · **Form** cutaway · **Order** A · **Size** L

### The picture

One landscape cut open from the stars to the dead, and every part of it used to be a person. A giant mountain on the left holds up the sky, and it is Atlas. The laurel by the river is Daphne, the spider in the loom is Arachne, the rock that drips on the hill is Niobe, the two trees by the little temple are Baucis and Philemon, the kingfishers over the sea are Ceyx and Alcyone, the bright star over Rome is Caesar. The land runs from Greece on the left to Sicily and Italy on the right, so that the eye moves through the poem roughly in its own order, from the flood to Rome. Under the ground lies the house of the dead, with Orpheus turning round and a stream running underneath it from Greece to Sicily.

**Why this one.** Ovid’s poem is a catalogue of how the world got its trees, birds, stones and stars. A map of Greece with dots would show where; a timeline would show when. Only a landscape shows the claim the poem makes, that the world around us is full of people. Five seconds should show a hillside that is half human.

**What there is now.** No sheet. `data/plates/poetry.json` has 84 events under `ovid-metamorphoses`, keyed by book and line of Kline’s translation, which follows the Latin numbering. Ignore the comparison panels in the reading note and in `research/expansion-v2/metamorphoses.md`.

### Composition

Chart `elevation`. The ground line runs at y = 700 from x = 420 to x = 1060, rises on the left into two mountains, and drops on the right into the sea.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 1050, 30, 330, 130 | Top right, in the sky over the sea. “Metamorphoses”, “Ovid”, “Everything here was once someone”. |
| Atlas | 14, 60, 230, 640 | The tallest thing on the sheet. A mountain with a bearded head for its peak, forest for hair, ridges for shoulders, and the stars resting on them. |
| Parnassus | 240, 300, 200, 400 | Two peaks. A small boat on top. Stones rolling downhill and turning into people as they go. |
| The sky | 250, 14, 790, 230 | Quiet dark blue at the top fading to dawn at the horizon. Constellations and birds only. |
| Greek plain | 420, 450, 640, 250 | River valleys, groves and pools. The densest part. |
| Sea | 1060, 640, 326, 240 | Surface at y = 640. Waves, a rock with dogs, a whirlpool. |
| Sicily | 1110, 380, 160, 260 | An island rising out of the sea, Etna smoking. |
| Italy | 1290, 330, 96, 310 | A coast at the right edge with seven small hills and a temple. |
| Underworld | 14, 760, 1046, 186 | A dark vault under the land. The Styx, a throne, the shades. |

Draw each person as what they became, with a faint human outline in pale line laid over six of them, caught halfway: Daphne, Actaeon, Arachne, Niobe, Myrrha, Atlas. Use three sizes: Atlas; the six halfway figures and the other major items, 40 to 70 units tall; everything else 18 to 30.

Colours: four quiet tints for sky, stone, green and water, and pale bone for the underworld. Red is for one thing only: what grew from blood. That is six items: the mulberries, the hyacinth from Hyacinthus, the anemone, Ajax’s flower, the coral, and the swallow’s breast.

The eye lands on Atlas, crosses the plain past Daphne and the pool of Narcissus, goes out over the sea to the star above Rome, and drops to Orpheus in the dark.

### What must be on it

Checked in Brookes More’s translation (1922) on Theoi, which prints the Latin line numbers. Book and line as VIII.712. Every item is labelled with the person’s name, not the species. The note says what they became and why.

**The sky**

| Person | Becomes | Draw at | Where |
| --- | --- | --- | --- |
| Callisto and Arcas | Two neighbouring constellations | 300, 60 | II.496–507 |
| Ariadne | A crown of stars | 640, 50 | VIII.176–182 |
| Hercules | Taken up to the stars | 820, 70 | IX.262–272 |
| Julius Caesar | A star with a trail of fire | 1330, 180 | XV.843–850 |
| Phaethon | Not changed. Draw his chariot falling in flames from the top left down to the Eridanus. | 300, 40 to 560, 620 | II.301–328 |
| Coronis’s raven | White feathers turned black | 470, 160 | II.534–632 |
| Nyctimene | An owl | 520, 200 | II.589–595 |
| The daughters of Pierus | Nine magpies | 380, 230 | V.294–299, 670–678 |
| Procne and Philomela, and Tereus | A swallow with a red breast, a nightingale, a hoopoe | 760, 210 | VI.667–674 |
| Scylla, daughter of Nisus | The bird ciris, chased by her father as a sea-eagle | 900, 170 | VIII.142–151 |
| Daedalion | A hawk | 960, 230 | XI.339–345 |
| Memnon | Birds rising from his pyre and fighting | 1060, 210 | XIII.600–619 |

**Mountain and stone**

| Person | Becomes | Draw at | Where |
| --- | --- | --- | --- |
| Atlas | A mountain, by Medusa’s head | 14 to 244 | IV.651–663 |
| Deucalion and Pyrrha’s stones | Stones become men and women | 340, 420 | I.398–415 |
| Lycaon | A wolf on the slope | 280, 640 | I.232–239 |
| Battus | A stone, the touchstone | 450, 660 | II.705–707 |
| Aglauros | A dark stone statue in a doorway | 600, 600 | II.819–832 |
| Echo | Her bones turn to stone, her voice stays. Draw a grey rock by the pool with no figure. | 690, 650 | III.396–401 |
| Phineus and his men | Statues in a wedding hall, as Perseus holds up the head | 520, 500 | V.177–235 |
| Niobe | A marble rock on Sipylus, weeping | 880, 470 | VI.303–312 |
| Lichas | A rock in the sea off Euboea | 1080, 690 | IX.211–229 |
| Anaxarete | A stone statue at a window | 1330, 560 | XIV.750–758 |

**Plain, grove and pool**

| Person | Becomes | Draw at | Where |
| --- | --- | --- | --- |
| Daphne | A laurel by the river Peneus, Apollo’s hand on the bark | 470, 560 | I.548–567 |
| Io | A white heifer, Argus with a hundred eyes beside her, and a peacock with his eyes in its tail | 560, 680 | I.610–723 |
| Syrinx | Reeds by the Ladon, Pan holding a pipe | 620, 690 | I.689–712 |
| Phaethon’s sisters | Poplars on the bank of the Eridanus, dropping amber | 560, 620 | II.340–366 |
| Cycnus, friend of Phaethon | A swan on the Eridanus | 600, 650 | II.367–380 |
| Callisto | A bear, before she rises to the sky | 360, 660 | II.476–495 |
| Actaeon | A stag at the pool of Gargaphie, his hounds on him | 650, 560 | III.187–252 |
| Narcissus | A white and gold flower at the edge of a pool | 700, 670 | III.494–510 |
| Pyramus and Thisbe | A mulberry by a tomb, its fruit red | 760, 600 | IV.125–127, 158–166 |
| Clytie | A sunflower-like flower turning to the sun | 800, 680 | IV.256–270 |
| The daughters of Minyas | Bats in a cut-open house with looms | 840, 560 | IV.389–415 |
| Cadmus and Harmonia | Two snakes | 900, 680 | IV.563–603 |
| Arachne | A spider in a loom, Pallas over her | 950, 560 | VI.129–145 |
| The Lycian peasants | Frogs in a pond | 980, 690 | VI.313–381 |
| Baucis and Philemon | An oak and a linden by a small temple that was their hut. Below them a marsh with water birds, where the village was. | 1000, 500 | VIII.611–720 |
| Perdix | A partridge falling from a citadel wall | 1030, 600 | VIII.236–259 |
| Dryope | A lotus tree, with her baby at its foot | 930, 610 | IX.324–393 |
| Cyparissus | A cypress, a dead stag beside it | 720, 520 | X.106–142 |
| Hyacinthus | A red flower marked with the letters AI AI, and a discus | 760, 690 | X.162–219 |
| Myrrha | A myrrh tree dripping, a baby in the trunk | 860, 600 | X.489–513 |
| Atalanta and Hippomenes | Two lions yoked to Cybele’s car | 1000, 680 | X.686–704 |
| Adonis | A red anemone | 1040, 690 | X.708–739 |

**Rivers and springs**

| Person | Becomes | Draw at | Where |
| --- | --- | --- | --- |
| Cyane | A pool, the ground split where Dis drove under it | 1150, 600 | V.409–437 |
| Arethusa | A stream from Elis that runs under the earth and rises in Ortygia | 590, 700 to 1250, 630 | V.572–641 |
| Byblis | A spring | 450, 690 | IX.655–665 |
| Acis | A river running down Etna to the sea | 1200, 560 | XIII.870–897 |
| Egeria | A spring in a grove in Italy | 1320, 620 | XV.479–551 |

**The sea and Italy**

| Person | Becomes | Draw at | Where |
| --- | --- | --- | --- |
| Ajax | A red flower on the shore at Troy, the same flower as Hyacinthus’s | 1050, 660 | XIII.382–398 |
| Hecuba | A dog barking on the Thracian shore | 1070, 620 | XIII.565–571 |
| The Tyrrhenian sailors | Dolphins | 1150, 680 | III.670–686 |
| Medusa’s blood | Red coral on the sea floor | 1120, 860 | IV.740–752 |
| Ceyx and Alcyone | Two kingfishers over the waves | 1180, 280 | XI.731–748 |
| Aesacus | A diving bird | 1240, 660 | XI.784–795 |
| Glaucus | A sea god with a green beard and a fish’s tail | 1300, 720 | XIII.898–965 |
| Scylla | A rock with dogs at her waist, by a whirlpool | 1090, 600 | XIV.40–74 |
| Aeneas’s ships | Sea nymphs where the ships were | 1270, 640 | XIV.527–565 |
| Picus | A woodpecker | 1340, 400 | XIV.388–396 |

**The underworld**

| Scene | Draw | Where |
| --- | --- | --- |
| Pluto and Proserpina | A throne, a pomegranate with seven seeds gone. Ascalaphus, who told, as a screech-owl on its back. | V.385–571 |
| Orpheus and Eurydice | At the upward path, Orpheus turning, Eurydice slipping back | X.1–63 |
| The punished, still for once | Ixion’s wheel stopped, Tantalus not reaching, Sisyphus sitting on his stone | X.40–44 |
| Juno at the threshold | Juno sending Tisiphone up | IV.432–480 |

### By volume

Fifteen volumes, “Book I” to “Book XV”. Each lights the items whose lines fall in that book. Books I to IV light the left half, VIII to X the middle, XI to XV the sea and Italy, so that stepping through the books moves the light from left to right. Book VII has one item of its own: the ants of Aegina that become men, the Myrmidons (VII.622–660). Draw them as a line of ants climbing an oak at 420, 640 and turning into men at the top.

| Book | Lights |
| --- | --- |
| I | Deucalion’s stones, Lycaon, Daphne, Io, Syrinx |
| II | Phaethon, his sisters, Cycnus, Callisto and Arcas, the raven, Nyctimene, Battus, Aglauros |
| III | Actaeon, Narcissus, Echo, the sailors |
| IV | Pyramus and Thisbe, Clytie, Minyas’s daughters, Cadmus and Harmonia, Atlas, the coral, Juno below |
| V | Phineus, Cyane, Arethusa, Proserpina, Pierus’s daughters |
| VI | Arachne, Niobe, the peasants, Procne, Philomela, Tereus |
| VII | The Myrmidons |
| VIII | Scylla and Nisus, Ariadne, Perdix, Baucis and Philemon |
| IX | Lichas, Hercules, Dryope, Byblis |
| X | Orpheus, Cyparissus, Hyacinthus, Myrrha, Atalanta, Adonis |
| XI | Daedalion, Ceyx and Alcyone, Aesacus |
| XII | No item of its own. Light Caeneus as a bird with golden wings rising from a heap of trees at 1010, 140 (XII.522–531). Mopsus names the bird. Nestor also reports that others thought Caeneus went down to Tartarus, so say both in the note. |
| XIII | Ajax’s flower, Hecuba, Memnon’s birds, Acis, Glaucus |
| XIV | Scylla, Aeneas’s ships, Picus, Anaxarete |
| XV | Egeria, Caesar |

### Words

- Name: “Everything Here Was Someone”. Title box as above.
- Sheet note: “Ovid’s world is full of people in other shapes. Each tree, stone, spring, bird and star here was once someone, and each is drawn where its story is set, from Greece on the left to Sicily and Rome on the right. The land is one invented view, not a map. Red marks what grew from blood.”
- Note for Daphne: “Apollo chases her along the Peneus. She begs her father to change her, and bark closes over her as he reaches her. He makes the laurel his tree.”
- Note for Baucis and Philemon: “An old couple take in two strangers who are gods. Their village drowns and their hut becomes a temple. They ask to die together, and turn into an oak and a linden side by side.”
- Captions: “He looked back”, “Still weeping”, “The sky on his shoulders”, “From his blood”, “She runs under the sea”.

### Sources

| Source | Use it for |
| --- | --- |
| [Theoi, Brookes More’s translation, Book 1](https://www.theoi.com/Text/OvidMetamorphoses1.html), and pages 2 to 15 | Every line number above. The bracketed numbers are the Latin lines. The capital headings give the episodes. |
| [Project Gutenberg 21765](https://www.gutenberg.org/ebooks/21765) and [26073](https://www.gutenberg.org/ebooks/26073) | Riley’s prose translation of 1851, Books I–VII and VIII–XV, for a second reading of hard passages |
| `data/plates/poetry.json`, entry `ovid-metamorphoses` | Book and line ranges for 84 episodes |

### Traps

- Two Scyllas. Nisus’s daughter becomes a bird in VIII. The sea nymph becomes a rock in XIV. Keep them far apart.
- Two swans called Cycnus: Phaethon’s friend (II) and the son of Neptune killed by Achilles (XII). Draw only the first.
- Ovid’s Latin does not say which sister becomes the nightingale. Label the two birds “Procne and Philomela” together and do not assign them.
- Atlas is turned to stone by Perseus with Medusa’s head. He is not holding a globe.
- Hyacinthus’s flower is not the modern hyacinth. It is marked with the letters AI AI. Ajax’s flower (XIII.394–398) is the same flower, and Ovid says so.
- Narcissus’s flower is white around gold (III.509–510).
- Orpheus loses Eurydice on the way up, not at the throne.
- Pygmalion’s statue turns into a woman. It is the reverse of the rest, so leave it out.

### Done when

- With the title covered, a reader names the poem from the mountain that is a man and the tree that is a girl.
- Red appears on six things only, and each grew from blood.
- Choosing “Book I” lights the left third. Choosing “Book XIV” lights the sea.
- The underworld can be read on its own: the throne, Orpheus turning, the stopped wheel.
- All 63 items in the tables, and the Myrmidons and Caeneus, are drawn and labelled with a person’s name, each with a note and a line.

<a id="oresteia"></a>
## The Oresteia

**Works** `agamemnon` `libation-bearers` `the-eumenides` · **Sheet** `oresteia` new · **Form** cutaway · **Order** A · **Size** L

### The picture

Three places side by side, as the trilogy moves: the palace of Agamemnon at Argos with his tomb before it, the temple of Apollo at Delphi, and Athens with its two hills. The palace is cut open and is the largest thing on the sheet. Its great doors are drawn twice, side by side, because the plays show them twice: once with Clytaemestra standing over Agamemnon and Cassandra, once with Orestes standing over Clytaemestra and Aegisthus, holding up the same robe. A thin red thread runs from killing to killing in the order they happened, from a feast long ago to the son’s sword, and stops at two urns of pebbles on the hill in Athens. Along the skyline, across the whole sheet, nine beacon fires run from Troy on the right to the palace roof on the left, where a watchman lies like a dog.

**Why this one.** Every death in the trilogy is paid for with another, inside one house, and the house itself seems to remember. The family is too small for a tree, under twenty people, and a tree would hide what matters: that the killings happen in rooms, behind one door, and that a court ends them. The doors drawn twice show the design of the plays in one glance. The red thread shows the chain, and where it is cut.

**What there is now.** No sheet. `data/plates/poetry.json` has dates, places and relations under `agamemnon`, `libation-bearers` and `the-eumenides`, keyed to the Greek line numbers. Ignore the comparison designs in `research/expansion-v3/oresteia.md`.

### Composition

Chart `elevation`. Ground line at y = 720 under Argos, rising to the rock of Delphi and to the two hills of Athens. No frames between the three places. A deep cleft at x = 705 and at x = 965 separates them.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| The skyline | 14, 14, 1372, 170 | A low blue-grey chain of peaks and sea gaps. Nine fires, right to left. Not to scale. |
| Aulis, told | 20, 190, 180, 160 | In pale line only, like a memory: the fleet beached, an altar, a girl in a saffron robe lifted over it. |
| The palace | 120, 230, 480, 490 | Roof, upper floor, great hall, the bath chamber, the doors. |
| The doors, twice | 250, 600, 240, 120 | Two openings side by side at the foot of the palace, each with its tableau. |
| Before the palace | 120, 720, 480, 60 | A purple cloth from a chariot to the doors. The old men of the chorus. |
| The tomb | 560, 560, 140, 160 | A mound with an altar. Under the ground at 560, 740, 140, 120, the dead king, faint. |
| Delphi | 710, 250, 250, 470 | The temple on its rock, cut open. |
| Athens, the citadel | 975, 300, 190, 420 | The old image of Athena in its shrine. |
| Athens, the Hill of Ares | 1170, 380, 216, 340 | Jurors, two urns, Athena standing. |
| Under the hill | 1100, 730, 286, 216 | A cave, lit by torches, the procession going down into it. |
| Title box | 30, 790, 330, 140 | Under Argos, where nothing is buried. |

Draw people 22 units tall. Stone in warm greys, the palace darker inside than outside. Purple, deep and quiet, is used twice: the cloth Agamemnon walks on, and the robes of the procession at the end. Red is used for blood only: the six numbered killings, the thread joining them, and Orestes’ hands at Delphi.

The eye starts at the watchman, drops into the bath chamber, crosses to the doors drawn twice, then follows the thread right to the urns, where it stops.

### What must be on it

Line numbers are the Greek lines, as printed in H. W. Smyth’s translation on Perseus. E. D. A. Morshead’s verse translation (Gutenberg 8604) is the old text to read. It has no line numbers.

**The skyline**, the beacon speech, Agamemnon 281–316

| Fire | x | Between it and the next fire |
| --- | --- | --- |
| Ida | 1340 | Sea |
| The Hermaean crag on Lemnos | 1230 | Sea |
| Athos | 1120 | A long leap over the sea |
| Macistus | 1000 | Euripus |
| Messapion | 880 | The plain of the Asopus |
| Cithaeron | 760 | The water of Gorgopis |
| Aegiplanctus | 640 | The headland over the Saronic gulf |
| Arachnaeus | 520 | Down to the city |
| The roof of the Atreidae | 300 | Here the watchman, propped on one elbow, sees it (1–39) |

**Argos**

| Place | Draw | Lines |
| --- | --- | --- |
| The roof | The watchman, the fire on the roof | Ag. 1–39, 264 |
| The roof, again | Children sitting on the roof edge, like figures from a dream, holding their own flesh. Pale. Red disc 1. | Ag. 1217–1222 |
| The great hall | Feast tables. In pale line: Atreus serving Thyestes, a man seated apart breaking off toes and fingers. Red disc 1 again, joined. | Ag. 1590–1602 |
| Aulis, told | Iphigenia gagged, lifted like a young goat, her saffron robe falling. Red disc 2. | Ag. 184–247 |
| Before the palace | Agamemnon stepping from a chariot onto purple cloths. Cassandra left in the chariot. The old men of the chorus with staffs. | Ag. 782–957 |
| The bath chamber | A tub, a man caught in a robe thrown like a fishing net. Clytaemestra striking. Red disc 3. | Ag. 1107–1129, 1379–1387 |
| The doors, first | Clytaemestra standing over Agamemnon in the bath robe, Cassandra dead beside him. Aegisthus arriving with guards. Red disc 4 on Cassandra. | Ag. 1372–1447, 1577–1611 |
| The tomb | A lock of hair on the mound, two sets of footprints, Electra and a chorus of women in black with libation jars. Orestes and Pylades half hidden. | Lib. 1–21, 164–234 |
| Under the tomb | Agamemnon, faint, as the children call on him | Lib. 306–478 |
| The palace gate | Orestes and Pylades as travellers from Phocis, knocking | Lib. 560–565, 653–718 |
| The nurse | Cilissa crossing the court with her message | Lib. 730–782 |
| Inside | Aegisthus falling. Red disc 5. | Lib. 869–893 |
| The doors, second | Orestes with a sword over Clytaemestra and Aegisthus, holding up the robe. Clytaemestra’s breast bared, drawn small and plainly. Red disc 6. Behind Orestes, women like Gorgons in black with snakes, seen by him alone. | Lib. 892–930, 973–1062 |

**Delphi**

| Place | Draw | Lines |
| --- | --- | --- |
| Before the temple | The Pythia on hands and knees, crawling out | Eum. 34–38 |
| The inner shrine | Orestes at the navel-stone, his hands red, an olive branch and a sword. Around him the Furies asleep on seats, black, without wings. | Eum. 40–59 |
| Beside him | Apollo with his bow. Hermes ready to lead Orestes away. | Eum. 64–93 |
| Rising from the floor | Clytaemestra’s ghost, waking them | Eum. 94–139 |

**Athens**

| Place | Draw | Lines |
| --- | --- | --- |
| The citadel | Orestes clasping the ancient image of Athena. The Furies in a ring round him, singing the binding song. | Eum. 232–396 |
| The Hill of Ares | Jurors in a row, Athena, two urns, a heap of pebbles. Apollo as witness. The play does not give the number of jurors, so draw ten and say so in the note. | Eum. 566–777 |
| Athena’s pebble | Held up in her hand, above the urns. Caption “The votes are equal”. The red thread ends at the urns. | Eum. 734–753 |
| Orestes leaving | Small, on the road west, toward Argos | Eum. 754–777 |
| Under the hill | The procession with torches, women in purple robes, the Furies going down into a cave as honoured guests | Eum. 1004–1047 |

### The red thread

Six killings in the order they happened, numbered on the sheet. The thread joins them and stops at the urns. It does not go on.

| No. | Who dies | By whom | Where on the sheet | Told or seen |
| --- | --- | --- | --- | --- |
| 1 | The children of Thyestes | Atreus, their uncle | Roof and great hall | Told by Cassandra and Aegisthus |
| 2 | Iphigenia | Agamemnon, her father | Aulis | Told by the chorus |
| 3 | Agamemnon | Clytaemestra, his wife | Bath chamber, then the first doors | Heard, then shown |
| 4 | Cassandra | Clytaemestra | First doors | Shown |
| 5 | Aegisthus | Orestes, his cousin | Inside, then the second doors | Heard, then shown |
| 6 | Clytaemestra | Orestes, her son | Second doors | Shown |

### Journeys

Three volumes, one for each play. Each lights its own places. “Agamemnon” lights the skyline, Aulis, the roof, the chariot, the bath and the first doors. “The Libation Bearers” lights the tomb, the gate, the hall and the second doors. “The Eumenides” lights Delphi and Athens.

| Route | Stops | Lines |
| --- | --- | --- |
| The beacon | Ida → Lemnos → Athos → Macistus → Messapion → Cithaeron → Aegiplanctus → Arachnaeus → the roof | Ag. 281–316 |
| Agamemnon | Aulis → chariot → purple cloth → bath chamber → first doors | Ag. |
| Cassandra | Chariot → before the doors → first doors | Ag. 1035–1330 |
| Orestes | Tomb → gate → inside → second doors → Delphi → the citadel → the Hill of Ares → the road to Argos | Lib.–Eum. |
| The Furies | Behind the second doors → Delphi → the citadel → the Hill of Ares → under the hill | Lib. 1048–Eum. 1047 |

### Words

- Name: “The House of Atreus”. Title box: “The Oresteia”, “Aeschylus”, “Argos, Delphi, Athens”.
- Sheet note: “Three plays in three places. The palace at Argos is cut open to show the rooms the plays speak of. The same doors are drawn twice, because each killer stands in them over two bodies. The red thread joins six killings in the order they happened. It stops at Athens, where a court decides. Positions and rooms are drawn from the plays, not from any real building.”
- Note for the bath chamber: “Clytaemestra throws a robe over Agamemnon in his bath, like a net over fish. She strikes him twice, and a third time when he has fallen.”
- Note for Athena’s pebble: “Athena says before the count that Orestes wins if the votes are equal. They are. The Furies lose their case and are given a home under the hill instead.”
- Captions: “He looked for this light for a year”, “The same doors”, “The votes are equal”, “Seen by Orestes alone”.

### Sources

| Source | Use it for |
| --- | --- |
| [Smyth, Agamemnon, on Perseus](http://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0004) | Line numbers. The same translation for the other plays: 1999.01.0008 (Libation Bearers) and 1999.01.0006 (Eumenides). |
| [Perseus source files, Agamemnon](https://raw.githubusercontent.com/PerseusDL/canonical-greekLit/master/data/tlg0085/tlg005/tlg0085.tlg005.perseus-eng3.xml) | The same text as one file, for searching |
| [Project Gutenberg 8604](https://www.gutenberg.org/ebooks/8604) | Morshead’s verse, to read the plays |
| `data/plates/poetry.json`, entries `agamemnon`, `libation-bearers`, `the-eumenides` | Relations and line keys |

### Traps

- Agamemnon dies in his bath, inside. Nobody sees it on stage. The audience hears him cry out twice (Ag. 1343–1345).
- The weapon is not settled in the plays. Cassandra speaks of a horn, Clytaemestra of blows, and Orestes of Aegisthus’s sword staining the robe (Lib. 1010–1011). Draw a short blade and say nothing more.
- Aegisthus is Agamemnon’s cousin and the youngest son of Thyestes, spared as a baby (Ag. 1605). He is not Clytaemestra’s brother.
- The Furies at Delphi have no wings (Eum. 51). They are black and sleeping.
- The jury’s own votes are equal, and Athena’s rule decides. Whether her pebble is counted in the tie is argued over. Draw the pebble in her hand, not in an urn.
- Electra does not appear in the Eumenides, and Pylades speaks only three lines (Lib. 900–902).
- Morshead spells the beacons “Messapius” and “Arachne’s peak”. Use Smyth’s names on the sheet: Messapion and Arachnaeus.
- Leave out Euripides and Sophocles. In Aeschylus there is no Chrysothemis and no Tauris.

### Done when

- With the title covered, a reader names the trilogy from the doors drawn twice.
- The red thread can be followed with a finger from disc 1 to disc 6, and it ends at the urns.
- Nine fires stand on the skyline, and the last one is on the palace roof.
- Choosing “The Eumenides” lights Delphi and Athens and nothing at Argos.
- Every place in the tables has a note with a play and line.

<a id="theban-plays"></a>
## The Theban Plays

**Works** `oedipus-the-king` `oedipus-at-colonus` `antigone` · **Sheet** `oedipus` new · **Form** board · **Order** A · **Size** M

### The picture

A board in two parts. The upper part is the family, drawn as a tree, with one knot in it that no other family tree has: Jocasta’s card has two husbands, one on each side, and the second is her son. The line of that second marriage slants down a whole generation, from her row to his, and their four children hang from it. Red links mark who killed whom, and red rings mark those who killed themselves. The lower part is the road of Oedipus, nine small drawn stations from left to right: a baby with pinned ankles passed from hand to hand on a mountain, a palace at Corinth, the oracle, the place where three roads meet, the Sphinx on her rock, the palace doors at Thebes, a blind man led by his daughter, and a grove where he disappears.

**Why this one.** The plays turn on two things: whose child Oedipus is, and how one hand passed him to another until he came home without knowing it. The slanted marriage line shows the first in five seconds. The road shows the second, and the same two shepherds who passed the baby come back in the ninth station of the first play to answer for it.

**What there is now.** No sheet. `data/plates/poetry.json` has relations under `oedipus-the-king`, `oedipus-at-colonus` and `antigone`, cited by line of the Gutenberg file of Storr’s translation, not by verse line. Use them as a check list. The sheet note must say that the board is a family tree, as forms.md asks.

### Composition

Board. Upper part, y 170 to 650: generations run down, houses across. Lower part, y 690 to 930: the road, in the order of Oedipus’s life, left to right.

| Part | Box or centre | What fills it |
| --- | --- | --- |
| Title box | centre 205, 95 (40 to 370, 30 to 160) | “The House of Labdacus”, “Sophocles”, “Oedipus the King · Oedipus at Colonus · Antigone” |
| Band “Corinth” | 50, 280, 320, 90 | Polybus and Merope |
| Band “House of Labdacus” | 400, 160, 420, 490 | Labdacus, Laius, Jocasta, Oedipus, and his four children |
| Band “House of Menoeceus” | 830, 160, 520, 490 | Menoeceus, Creon, Eurydice, Haemon, Megareus |
| Band “The road of Oedipus” | 30, 680, 1340, 250 | Nine stations |

Jocasta belongs to both houses. Let her card overlap the boundary between the two bands, which meet at x = 820.

**Cards**, centre points, 120 to 140 wide and 40 high:

| Row | y | Cards, left to right (x) |
| --- | --- | --- |
| 0 | 190 | Labdacus (480), Menoeceus (885), Teiresias (1220) |
| 1 | 320 | Polybus (130), Merope (290), Laius (480), Jocasta (760), Creon (1010), Eurydice (1200) |
| 2 | 450 | Oedipus (620) |
| 3 | 600 | Polyneices (480), Eteocles (620), Ismene (760), Antigone (900), Haemon (1080), Megareus (1240) |

**Links.** Plain ink for blood and marriage, dashed for adoption and betrothal, red for killing.

| From | To | Kind | Route |
| --- | --- | --- | --- |
| Labdacus | Laius | Father | Straight down |
| Menoeceus | Jocasta and Creon | Father | A bracket at y = 240, down to each |
| Laius = Jocasta | Oedipus | Marriage, and their son | Marriage sign at 620, 320. Straight down from it to Oedipus. |
| Jocasta = Oedipus | Polyneices, Eteocles, Ismene, Antigone | Marriage, and their children | From Jocasta’s lower edge down-left to Oedipus’s right edge, a slanted line with its marriage sign at 725, 400. From the sign straight down to a bus at y = 560. |
| Polybus = Merope | Oedipus | Raised him, dashed | From the sign at 210, 320, down to y = 470, then right to Oedipus’s left edge |
| Creon = Eurydice | Haemon, Megareus | Marriage, and their sons | Sign at 1105, 320, down to a bus at y = 560 |
| Haemon | Antigone | Betrothed, dashed | Short, between the cards |
| Teiresias | Creon | Warns, plain | Short diagonal |
| Oedipus | Laius | Red: kills him | From Oedipus’s upper left corner to Laius’s lower edge. Label “Where three roads meet”. |
| Polyneices | Eteocles | Red, both ways | Between the cards. Label below: “Each kills the other”. |
| Creon | Antigone | Red, dashed: walls her up alive | From Creon’s lower edge to Antigone’s right edge |

**Red rings**, on the card edge, each with its own note: Jocasta (hangs herself), Antigone (hangs herself in the vault), Haemon (his own sword), Eurydice (a sword, at the altar). A short red bar across the eyes of Oedipus’s card: he blinds himself.

**The road**, nine stations 150 apart, centred at x = 100, 250, 400, 550, 700, 850, 1000, 1150, 1300. Each is a small drawing in a box about 120 × 120 at y 720 to 840, with a name at y 865 and a caption at y 895. A thin ink path joins them in order.

Colour for one distinction only: red for blood shed by kin. Bands are pale greys of slightly different warmth. At a squint, the reader should see the slanted line and four red marks around it.

### What must be on it

Checked in R. C. Jebb’s prose translation on Perseus, with Sophocles’s line numbers. OT is Oedipus the King, OC Oedipus at Colonus, Ant. Antigone.

**People**

| Card | Epithet | Note says | Where |
| --- | --- | --- | --- |
| Labdacus | Laius’s father | Son of Polydorus, son of Cadmus | OT 267–268 |
| Laius | King of Thebes | Told he would die by his son’s hand. Pins the baby’s ankles and sends him to die. | OT 711–719 |
| Jocasta | Wife twice | Gives the baby away. Marries Oedipus. Hangs herself when she understands. | OT 1171–1173, 1263–1264 |
| Oedipus | Son and husband | Kills Laius with his staff. Answers the Sphinx. Blinds himself with Jocasta’s brooches. | OT 800–813, 1268–1279 |
| Polybus | King of Corinth | Childless, so takes the baby as his own | OT 774, 1023–1024 |
| Merope | Queen of Corinth | Oedipus flees Corinth to keep from her | OT 775, 990–997 |
| Menoeceus | Creon’s father | | OT 69–70, 85 |
| Creon | Jocasta’s brother | Brings the oracle. Seizes the daughters at Colonus. Forbids the burial. | OT 69–107; OC 818–847; Ant. 192–210 |
| Teiresias | Blind prophet | Names Oedipus as the killer. Later warns Creon. | OT 350–462; Ant. 988–1090 |
| Eteocles | The younger son | Holds Thebes against his brother | OC 374–376 |
| Polyneices | The elder son | Cursed by his father at Colonus. Lies unburied. | OC 1254–1446; Ant. 21–30 |
| Ismene | Antigone’s sister | Brings news to Colonus. Will not help bury Polyneices. | OC 324–509; Ant. 1–99 |
| Antigone | Her father’s guide | Leads her father. Buries her brother. | OC 1–20; Ant. 1–99, 441–525 |
| Eurydice | Creon’s wife | Kills herself at the altar, cursing Creon as the killer of her sons | Ant. 1282–1305 |
| Haemon | Creon’s son | Betrothed to Antigone. Spits at his father, then falls on his sword. | Ant. 568–574, 1231–1239 |
| Megareus | Creon’s elder son | Died earlier, nobly. Eurydice mourns him. | Ant. 1303 |

**The road of Oedipus**

| Station | Draw | Caption | Where |
| --- | --- | --- | --- |
| Thebes | A baby with pinned ankles in a woman’s hands, a servant taking him | “Three days old” | OT 717–719, 1171–1173 |
| Cithaeron | A winding glen, two shepherds, the baby passing between them | “Out of pity” | OT 1022–1040, 1133–1145, 1177–1180 |
| Corinth | A palace, a king and queen with a small boy | “The son of Polybus” | OT 774–793 |
| Delphi | A tripod and smoke | “You will kill your father” | OT 787–793 |
| Where three roads meet | A fork of three roads in a narrow pass, a carriage, a staff raised, bodies | “From Delphi and from Daulia” | OT 730–734, 800–813 |
| The Sphinx | A winged woman on a rock above Thebes | “The riddle answered” | OT 35–36, 391–398 |
| The doors at Thebes | Palace doors. A noose inside. The two shepherds before the king, face to face again. | “Both hands come back” | OT 1110–1185, 1237–1279 |
| The road out | A blind old man with a staff, a girl leading him | “Led by Antigone” | OC 1–20 |
| Colonus | A grove of laurel, olive and vine, a bronze threshold. Theseus with a hand over his eyes. Oedipus gone. | “Only Theseus knows” | OC 16–18, 54–58, 1579–1666 |

### Journeys

Three volumes, one for each play, in story order. “Oedipus the King” lights Laius, Jocasta, Oedipus, Creon, Teiresias, Polybus and Merope, and stations one to seven. “Oedipus at Colonus” lights Oedipus, Antigone, Ismene, Creon, Polyneices and stations eight and nine. “Antigone” lights Antigone, Ismene, Creon, Eurydice, Haemon, Megareus, Teiresias and both brothers. Selecting a person lights their links. Selecting “Oedipus” lights the whole road.

### Words

- Name: “The House of Labdacus”.
- Sheet note: “A family tree drawn as a board, so that killings can be shown. Plain lines join parents to children and husbands to wives. Red links join killer and killed, and red rings mark those who killed themselves. Below runs the road of Oedipus, from the mountain where he was given away to the grove where he vanished. Line numbers are Sophocles’s.”
- Note for the slanted marriage: “Oedipus marries the widowed queen of Thebes as the reward for answering the Sphinx. She is his mother. Neither knows it until the shepherd who saved him is questioned.”
- Note for Cithaeron: “Jocasta’s servant was told to leave the baby to die. Out of pity he gave it to a shepherd from Corinth, who carried it to his childless king.”
- Captions: as in the table, and “Each kills the other”, “Where three roads meet”.

### Sources

| Source | Use it for |
| --- | --- |
| [Jebb, Oedipus Tyrannus, on Perseus](http://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0191) | Every OT line above |
| [Perseus source files for Jebb](https://github.com/PerseusDL/canonical-greekLit/tree/master/data/tlg0011) | OC is tlg007 and Antigone tlg002, the files ending perseus-eng2, for searching |
| [Project Gutenberg 31](https://www.gutenberg.org/ebooks/31) | Storr’s verse translation, the one the register cites |
| `data/plates/poetry.json`, three entries | The relation list, as a check |

### Traps

- In Sophocles Polyneices is the elder son (OC 374–376, 1292–1295). Other versions reverse it.
- Creon’s son who died earlier is Megareus (Ant. 1303). Do not call him Menoeceus, which is Euripides.
- Oedipus kills Laius with his staff, not a sword (OT 810–812). One servant escapes and is the same man who gave the baby away (OT 756–764, 1110–1185).
- Jocasta hangs herself. Oedipus blinds himself with her brooches. He does not kill himself.
- The road is in the order of Oedipus’s life. The plays were written in another order (Antigone first, Colonus last). Say so in the note on the volumes.
- Nobody sees Oedipus die. The messenger looks back and sees only Theseus shielding his eyes (OC 1645–1652). Do not draw a grave or a chasm.
- Antigone is not married to Haemon. They are betrothed.

### Done when

- At a squint, the slanted marriage line and four red marks around it can be seen before any name is read.
- No link passes through a card, and no two links cross.
- The two shepherds appear twice on the road: at Cithaeron and at the doors of Thebes.
- Choosing “Antigone” lights the right half of the family and nothing on the road.
- All 16 cards and 9 stations have a note and a line number.

<a id="golden-ass"></a>
## The Golden Ass

**Works** `the-golden-ass` · **Sheet** `golden-ass` new · **Form** board · **Order** B · **Size** M

### The picture

The book laid out from left to right, eleven books long, with a donkey walking along the top of it. For the first quarter he is a young man on a white horse. Then he is an ass, and at every change of master he carries something else on his back: stolen goods, a girl escaping, firewood, a goddess’s image, a soldier’s helmet and spear. Under the donkey, each master’s name stands on a strip as long as his time with him. Under the masters hang the stories he overhears, each a card as wide as the story is long. One of them, Cupid and Psyche, is far larger than the rest, a book inside the book. Five small red roses are set along the top, where he sees roses and cannot or dare not eat them. The fifth he eats.

**Why this one.** The Golden Ass is a chain of hands and a sack of stories. Lucius can do nothing but carry and listen, and the book is what he hears. A map of Greece would be nearly empty, because the towns are unnamed for most of the way. The board shows how the stories crowd round each master, and how long the wait for the roses is.

**What there is now.** No sheet. `data/plates/poetry.json` has events under `the-golden-ass`, cited by book and Gutenberg line. Use them as a check. The register’s own question, about the roses, is the red thread of this board.

### Composition

Board. Across: the text of Adlington’s translation, measured in lines of Gutenberg 1666, from line 314 (Book I) to line 7190 (the end). x = 40 + (line − 314) × 0.192. Down: the walker, his masters, and what he hears.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 40, 24, 330, 120 | “The Golden Ass”, “Apuleius, in William Adlington’s translation of 1566”, “Ten masters, fifteen stories, five roses” |
| Ruler | 40, 160, 1320, 24 | Book starts at the x below. Book numbers above the line. |
| The walker | 40, 194, 1320, 130 | The drawn figure at each master, with what he carries |
| Masters | 40, 332, 1320, 44 | One strip for each, as long as his time |
| Stories | 40, 400, 1320, 500 | Cards hanging on thin lines from the point where each is told |

Book starts: I at 40, II at 156, III at 278, IV at 388, the Cupid and Psyche chapter at 488, VI (after it) at 700, VII at 729, VIII at 842, IX at 954, X at 1105, XI at 1245. Adlington does not head a Fifth Book. Say so in the ruler’s note.

The donkey is drawn twelve times, 60 to 80 units long, always walking right. Pale paper, ink figures, strips and cards in two warm greys. Red is for the roses only. At a squint the reader sees a procession across the top and one large block hanging in the middle.

### What must be on it

Checked in William Adlington’s translation (1566, Gutenberg 1666). Adlington numbers his chapters straight through, 1 to 48. They are given as ch. Adlington’s spellings are kept in the notes and explained in the traps.

**The walker and his masters**

| Master | x from–to | The figure carries | Ch. |
| --- | --- | --- | --- |
| On the road, then a guest of Milo at Hypata | 40–368 | Lucius as a man on his white horse | 1–16 |
| The robbers | 368–781 | Sacks of Milo’s goods, then the girl Charite on his back as they escape | 17–27 |
| Charite’s household: the horsekeeper’s wife, then a cruel boy | 781–891 | A mill wheel, then a load of firewood on a steep hill | 27–31 |
| The herdsmen, fleeing after Charite dies | 891–922 | Women, children, hens, kids and puppies | 33–36 |
| Philebus and the priests of the Syrian goddess | 922–981 | The goddess’s image under a canopy | 36–39 |
| The baker | 981–1061 | Blindfold, turning a millstone | 39–42 |
| The gardener | 1061–1107 | Herbs for market, the gardener riding home | 42–43 |
| The soldier | 1107–1157 | Baggage topped with a helmet, a shield and a long spear | 43–45 |
| Two brothers, a cook and a pastry baker | 1157–1180 | Their goods by day. At night he eats their leftovers. | 45 |
| Thiasus of Corinth | 1180–1247 | Lying at table, a cup in front of him | 45–46 |
| Isis | 1247–1360 | Asleep on the beach at Cenchreae under the moon. Then a priest holds out a garland, and Lucius stands as a man with a shaven head. | 46–48 |

**The roses**, red, on the walker’s row

| No. | x | What happens | Ch. |
| --- | --- | --- | --- |
| 1 | 370 | Roses on the image of the goddess Epona in the stable. A groom beats him off. | 17 |
| 2 | 392 | Fresh roses in a garden on the road. He passes them up, afraid the robbers would kill him if he changed in front of them. | 18 |
| 3 | 398 | What look like roses by a river are oleander, poison. A gardener beats him. | 18 |
| 4 | 1230 | Before the theatre at Corinth he hopes for roses and finds none | 46 |
| 5 | 1250 | The priest’s garland. He eats it and is a man again. | 47 |

**The stories he hears**, each a card hung from the x where it begins

| Story | Told by, to | x, width | Ch. |
| --- | --- | --- | --- |
| Socrates and the witch Meroe | Aristomenes, to Lucius on the road | 67, 61 | 3–5 |
| The Chaldean Diophanes | Milo, at supper | 205, 20 | 10 |
| Thelyphron and the corpse | Thelyphron (Adlington: Bellephoron), at Byrrhena’s dinner | 225, 55 | 11 |
| Lamachus, Alcimus and Thrasyleon in the bear’s skin | The robbers, of their dead | 403, 63 | 19–20 |
| Cupid and Psyche | An old woman, to Charite in the cave | 488, 212 | 22 |
| “The robber was Lucius” | A robber back from Hypata, blaming the man the ass really is | 731, 30 | 24 |
| How Tlepolemus and Charite died | A young man of Charite’s household, to the herdsmen | 844, 47 | 32 |
| A wife who killed herself and her child | Heard at a village inn on the flight | 916, 6 | 35 |
| The lover in the tub | Heard while with the priests | 970, 11 | 38 |
| Barbarus, Myrmex and Philesitherus | An old woman, to the baker’s wife | 1014, 47 | 41 |
| Three brothers killed by a rich neighbour | Heard at the gardener’s host’s farm | 1074, 33 | 42 |
| The stepmother and the poison | Heard at the captain’s house | 1107, 50 | 44 |
| The woman condemned to the beasts | Thiasus’s household | 1180, 50 | 46 |

Stack short cards in two rows where they would touch. Cupid and Psyche is drawn as an open book, 212 wide and the full depth of the stories row, with six small scenes inside: Psyche left on the rock; the palace of voices; the lamp and the drop of oil; the ants sorting grain for Venus; the jar filled at the Styx; the box from Proserpina. Under it: “The ass listens.”

### Journeys

One volume. Selecting a master lights his strip, the figure above it and the stories below. Selecting a rose lights the five roses. Selecting Cupid and Psyche lights the book and the cave above it.

### Words

- Name: “Ten Masters and a Goddess”.
- Sheet note: “Lucius is changed into an ass by mistake and passes from master to master until Isis gives him back his shape. Across the board runs the book, measured in lines of Adlington’s translation. Along the top, what he carries for each master. Below, the stories told in his hearing, each as long as it is in the book. The red roses are the cure he keeps missing.”
- Note for rose 2: “He sees fresh roses in a garden and could eat them. He does not, because the robbers would kill a man they found among their loot.”
- Note for Cupid and Psyche: “An old woman tells it to comfort Charite, a captive in the robbers’ cave. It fills more of the book than any other story. The ass hears it all and is sorry he has no pen and ink.”
- Captions: “He wanted to be a bird”, “Not yet”, “Blindfold at the mill”, “He eats the garland”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 1666](https://www.gutenberg.org/ebooks/1666) | Adlington’s text, chapter headings and the line count used for x |
| `data/plates/poetry.json`, entry `the-golden-ass` | Events and the rose passages, as a check |

### Traps

- Adlington calls the hero Apuleius in his chapter headings and Lucius in the text. Use Lucius on the sheet.
- Adlington’s spellings: Hipate or Hippata for Hypata, Fotis for Photis, Bellephoron for Thelyphron, Lamathus and Alcinus for Lamachus and Alcimus, Philesiterus for Philesitherus, Lepolemus for Tlepolemus, Charites for Charite, Hippone for Epona, Psyches for Psyche. Use the usual spelling on the sheet and give Adlington’s in the note.
- Adlington says Cenchreae is a town “of all the Carthaginians”. The Latin says Corinthians. Draw it as the port of Corinth.
- Lucius wanted to become a bird like Pamphile, and took the wrong box (ch. 17).
- Charite is rescued by her bridegroom in disguise. She dies later, by her own hand, after blinding the man who killed him (ch. 32).
- Thiasus is Lucius’s last master. The show at Corinth never happens, because the ass runs away to the beach first.

### Done when

- At a squint, a procession runs across the top and one large book hangs in the middle.
- Five red roses can be counted, and the last is the only one he eats.
- Every master’s strip has the right length within 10 units.
- All 11 masters, 5 roses and 13 stories have a note and a chapter.

<a id="paradise-lost"></a>
## Paradise Lost

**Works** `paradise-lost` · **Sheet** `paradise-lost` new · **Form** cutaway · **Order** A · **Size** L

### The picture

Milton’s universe in one upright section. At the top, Heaven, a wide floor of light with opal towers and sapphire battlements. Hanging under it by a golden chain, small as a star beside the moon, the created World: a closed sphere with one opening at the top, where a stair of gold comes down from Heaven’s gate. All round and below it, Chaos, dark and churning. At the bottom, Hell, a vault of fire with a lake, a palace and a gate nine layers thick. Satan is the only red on the sheet, and he can be found in every place he goes: chained on the lake, at the gate, falling through a void in Chaos, walking on the World’s outer shell, on the sun’s edge, perched on a tree as a cormorant, squatting at Eve’s ear as a toad. Beside the section, at a larger scale, the garden of Eden on its mountain, from the wall to the gate where the two are sent out.

**Why this one.** The poem is built on a vertical journey: down from Heaven, up from Hell, across Chaos, into a garden on a hill. Milton gives the geography with care, and it is not a map of the earth. A reader who loves the poem wants to see the stair, the chain, the bridge and the gate in one view.

**What there is now.** No sheet. `data/plates/poetry.json` has events and places under `paradise-lost`. Ignore the sequence charts in `research/expansion-v2/paradise-lost.md`.

### Composition

Chart `elevation` with `"panels": {"x": [940]}`. Left panel, the universe, not to scale. Right panel, Eden, at a larger scale. Say “Scales differ” under the title.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Heaven | 14, 14, 916, 190 | Gold-white light. Battlements along the lower edge at y = 200. A gate at x 430 to 510. Light at the top centre, with no figure. |
| The World | centre 470, 330, radius 95 | A sphere, cut open to show the earth at its centre and the spheres round it. An opening at the top. |
| The golden chain | 560, 200 to 535, 260 | From Heaven’s floor to the World’s shell |
| The stair | 450, 200 to 470, 235 | Gold steps from Heaven’s gate down to the opening |
| Chaos | 14, 210, 916, 570 | Dark, rough, full of small fragments in every direction. The throne of Chaos and Night at 230, 520. |
| Hell | 14, 790, 916, 156 | Red-brown vault, fire, the lake in the middle |
| Hell’s gate | 420, 760, 100, 40 | Nine layers drawn as stripes: three brass, three iron, three rock |
| Title box | 600, 560, 310, 130 | In Chaos, right of the World’s fall line. “Paradise Lost”, “John Milton”, “Heaven, Chaos, the World and Hell. Scales differ.” |
| Eden | 950, 14, 436, 932 | The mountain, the wall, the garden, the gate, the plain below |

Quiet colours: white-gold for Heaven, ink-black and grey for Chaos, deep blue for the World, red-brown for Hell, green for Eden. Satan is drawn in one strong red, always the same red, at 22 units tall, in each of his forms. The bridge that Sin and Death build in Book X is pale stone, the only straight line through Chaos.

The eye starts at the red figure on the lake, climbs through the gate and Chaos to the World, and crosses into Eden.

### What must be on it

Checked in Gutenberg 26 (the 1674 text of twelve books). The file has no line numbers. Count the lines of verse in each book. The count matches the standard numbering in every book except Book III, where the file has one extra line before line 99. The numbers below are standard.

**Hell**

| Thing | Draw | Lines |
| --- | --- | --- |
| The burning lake | Satan in red, chained on the fire, Beelzebub beside him | I.192–241 |
| Pandemonium | A temple-like palace that rises like a mist from the ground, with Mulciber, its builder, small beside it | I.670–798 |
| The council | Satan on a high throne inside Pandemonium | II.1–505 |
| The four rivers and Lethe | Four streams across the floor of Hell, and a slow fifth | II.575–586 |
| The frozen continent | Ice and hail beyond Lethe | II.587–603 |
| The gate | Nine-fold, reaching to the roof. Sin beside it: a woman to the waist, a serpent below, hounds round her. Death: a black shape with a crown and a dart. | II.643–673 |
| The gate opened | Sin turns the key. It cannot be shut again. | II.871–889 |

**Chaos**

| Thing | Draw | Lines |
| --- | --- | --- |
| The void | Satan, in red, dropping straight down. Caption “Ten thousand fathom deep”. | II.927–938 |
| The bog | Satan half flying, half wading | II.939–950 |
| The throne of Chaos and Night | A dark pavilion on the waste. Night in black beside Chaos. Rumour, Chance and Discord round them. | II.959–967 |
| The bridge | From Hell’s gate up to the World’s outer shell, broad and arched, built by Sin and Death. Pale stone. | II.1024–1030; X.282–324 |
| The nine days’ fall | A stream of falling angels from the breach in Heaven’s wall down to Hell, drawn to the left of the bridge | VI.856–877 |

**Heaven**

| Thing | Draw | Lines |
| --- | --- | --- |
| Opal towers and sapphire battlements | Along Heaven’s floor | II.1047–1050 |
| The gate and the stair | Gold steps. Caption “Such as Jacob saw”. | III.501–525 |
| The north of Heaven | Satan’s palace, on the left | V.689–766 |
| The war | Rebel cannon on wheels, angels throwing hills, the Son’s chariot | VI.469–523, 637–669, 749–866 |
| The breach | An opening in the crystal wall, on the left | VI.856–862 |
| The golden compasses | Small, at the gate, the Son marking the World’s circle | VII.224–231 |

**The World**

| Thing | Draw | Lines |
| --- | --- | --- |
| The golden chain | Gold | II.1051–1053 |
| The outer shell | A dark convex surface. Satan walking on it, in red. | III.418–430 |
| The Paradise of Fools | On the shell, a wind blowing cowls, hoods and papers away | III.440–497 |
| The opening | At the top, where the stair comes down | III.526–543 |
| The sun | Uriel with his back turned. Satan in red as a young cherub, asking the way. | III.588–742 |
| Raphael’s descent | A six-winged angel coming down through the opening | V.247–287 |
| The scales | Gold scales in the sky between Virgo and Scorpio | IV.996–1004 |

**Eden**, right panel, at a larger scale

| Thing | Draw | Lines |
| --- | --- | --- |
| Niphates | A peak at the far left of the panel, Satan in red on its top | III.742; IV.1–31 |
| The mountain | Steep sides of thicket, a high green wall of trees on top | IV.131–149 |
| The wall leaped | Satan, in red, clearing it in one bound | IV.179–183 |
| The east gate | Two rocky pillars, Gabriel between them, angels on guard | IV.178–180, 542–554 |
| The Tree of Life | Highest in the middle. Satan on it as a red cormorant. | IV.194–198 |
| The Tree of Knowledge | Beside it | IV.220–222 |
| The river | A river going in under the mountain, rising as a fountain, then dividing into four | IV.223–240 |
| The bower | A roof of laurel and myrtle, flowers for a floor | IV.690–719 |
| At Eve’s ear | A red toad, and Ithuriel touching it with his spear | IV.799–819 |
| The serpent | A red serpent on its coils, Eve at the tree | IX.494–784 |
| The hill of vision | Michael and Adam on the highest hill | XI.376–380 |
| The way out | The gate, a flaming sword, cherubim. Adam and Eve going down to the plain, hand in hand. | XII.624–649 |

### Journeys

Twelve volumes, “Book I” to “Book XII”. Six routes.

| Route | Stops | Books |
| --- | --- | --- |
| Satan, out of Hell | Burning lake → Pandemonium → Hell’s gate → the void → the throne of Chaos → the outer shell → the Paradise of Fools → the opening → the sun → Niphates | I–III |
| Satan, in Eden | The wall → Tree of Life → the bower → out at the gate | IV |
| Satan, the return | Round the earth seven nights → up through the river as mist → the serpent → over the bridge → Pandemonium | IX–X |
| Raphael | Heaven’s gate → the opening → Eden → back | V–VIII |
| The rebel angels | The north of Heaven → the war → the breach → nine days down → the lake | V–VI |
| Sin and Death | Hell’s gate → along the bridge → the outer shell → the World | II, X |

### By volume

| Book | What lights up |
| --- | --- |
| I | The lake, Pandemonium |
| II | The council, the rivers, the gate, Chaos, the chain |
| III | Heaven’s gate, the stair, the shell, the Paradise of Fools, the sun |
| IV | Eden: the wall, the trees, the bower, the toad, the scales |
| V | Raphael’s descent, the north of Heaven |
| VI | The war, the breach, the fall |
| VII | The compasses, the World |
| VIII | Raphael leaving |
| IX | The mist, the serpent, the tree |
| X | The bridge, the hiss in Pandemonium |
| XI | The hill of vision |
| XII | The way out |

### Words

- Name: “Heaven, Chaos and the Hanging World”.
- Sheet note: “Milton’s universe, drawn upright: Heaven above, Hell at the bottom, and between them Chaos, where the created World hangs from Heaven by a golden chain. Satan is in red wherever he goes. Eden is drawn larger on the right. The section is not to scale. Milton gives Hell’s distance only as three times the distance from the centre of the World to its outer pole.”
- Note for the bridge: “After the Fall, Sin and Death build a road over Chaos from Hell’s gate to the outside of the World, along Satan’s track. It makes the way between them easy.”
- Note for the void: “Satan’s wings fail in an empty place, and he falls ten thousand fathoms. A cloud of fire and nitre blows him up again.”
- Captions: “Ten thousand fathom deep”, “Such as Jacob saw”, “Squat like a toad”, “Hand in hand”, “Nine days they fell”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 26](https://www.gutenberg.org/ebooks/26) | The text. Count lines as described above. |
| [The Milton Reading Room, Dartmouth](https://milton.host.dartmouth.edu/reading_room/pl/book_1/text.shtml) | Line numbers printed in the margin, to check the count |
| `data/plates/poetry.json`, entry `paradise-lost` | Places and events, as a check |

### Traps

- Hell is not under the earth. It is at the bottom of Chaos, far below the hanging World (I.71–74). Do not put Hell inside the sphere.
- The World is the whole created universe, sun, stars and all, inside one shell. The earth is at its centre. Draw it as a sphere, not as the earth.
- The stair and the bridge are different. The stair goes from Heaven to the World’s top opening. The bridge goes from Hell to the World’s outer shell, and it is built only in Book X.
- Satan takes many forms: a cherub at the sun, a cormorant, a toad, a mist, a serpent. He is a serpent only in Book IX and again in X, when all the devils are turned into serpents.
- Sin is Satan’s daughter, and Death their son (II.746–814). Do not draw Death as a skeleton with a scythe. Milton gives a shapeless black shape with a crown and a dart.
- The cormorant sits on the Tree of Life, not on the Tree of Knowledge.
- Gutenberg 26 is one line long in Book III. Check any Book III number against Dartmouth before using it.

### Done when

- With the title covered, a reader names the poem from the World hanging on its chain.
- Satan can be found in red in at least eleven places, and nothing else is red.
- The bridge is the only straight line across Chaos.
- Choosing “Book II” lights the gate and Chaos. Choosing “Book XII” lights the way out of Eden.
- Every thing in the tables has a note with book and line.

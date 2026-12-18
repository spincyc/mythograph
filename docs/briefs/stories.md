# Communities & short fiction: briefs

Fourteen groups and fourteen works: four long novels, three medieval narratives, two books of linked lives in small towns, and five short stories. Every text is out of copyright, and every place, letter, chapter and line below was checked in the edition named in each brief.

<a id="liaisons"></a>
## Les Liaisons dangereuses

**Works** `les-liaisons-dangereuses` · **Sheet** `liaisons` new · **Form** board · **Order** A · **Size** M

### The picture

All 175 letters of the novel, each drawn as one thin upright line. Across, the letters in the order printed, from 3 August to 14 January. Down, the nine people who write or receive them, with Merteuil and Valmont in the middle two rows. Each line starts with a small tick on the writer’s row and ends on the reader’s row. Because half the book passes between the two libertines, their rows are joined by a dense comb of short strokes that runs nearly the whole width and then stops dead in early December. After that only the bystanders write: Mme de Volanges, Mme de Rosemonde, a valet, a stranger.

One red thread runs through it. Merteuil’s letters 81 and 85, her own life story and the trap she set for Prévan, go to Valmont in September. The red line runs along Valmont’s row while he keeps them, rises to Danceny’s row on 7 December when Valmont gives him his papers as he dies, and ends in a red diamond: published, and all Paris reads them.

**Why this one.** The novel is nothing but letters, and its plot is who writes to whom, who reads whose, and who gets hold of them in the end. A map of Paris and a country house would show nothing. The comb shows at a glance who carries the book, when the middle falls silent, and how two letters out of 175 ruin the woman who wrote them.

**What there is now.** No sheet. `data/plates/stories.json` has 59 events and 15 relations under `les-liaisons-dangereuses`, cited by line in Gutenberg 52006. Use them for notes. The reading note proposes a grid of printed segments: do not use it.

### Composition

Chart `board`. Across: letter number. Down: people.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 22, 22, 330, 120 | “Les Liaisons dangereuses”, “Choderlos de Laclos, 1782”, “Each line is one letter, from the writer’s tick to the reader”. `cartouche` [187, 82]. |
| Captions | 190, 30, 1188, 165 | Nine captions with straight leader rules down to their letters (table below) |
| Row names | 30, 222, 150, 580 | One name per row, set at the row’s y, anchor start at x = 30 |
| The letters | 184, 222, 1056, 580 | The comb |
| How each ends | 1252, 222, 122, 580 | One plain card per row, level with it |
| Dates and parts | 184, 805, 1056, 55 | An `axis` at y = 812 and the four part names below it |
| Foot | 184, 872, 1190, 60 | One `text`, width 1000: how the letters reached the book (see Words) |

**Rows**, as `band` washes 40 high, alternating two very pale tints, label on the left: Sophie Carnay y = 250, Cécile Volanges 315, Danceny 380, Merteuil 450, Valmont 520, Tourvel 590, Rosemonde 655, Mme de Volanges 720, Others 785. Merteuil and Valmont are 70 apart and in the middle. Row order matters: every heavy pair (Merteuil and Valmont, Valmont and Tourvel, Cécile and Sophie, Cécile and Danceny, Tourvel and Rosemonde, Rosemonde and Mme de Volanges) sits on neighbouring rows, so most strokes are short.

**Letters.** x(n) = 190 + 6 × (n − 1), so letter 1 is at 190 and letter 175 at 1234. A letter is a vertical stroke at x(n) from the writer’s row y to the reader’s row y, weight 1.2, ink, with a tick 4 wide across its top or bottom end on the writer’s row. Draw them as one `shape` per writer (eight shapes: Valmont, Merteuil, Cécile, Tourvel, Danceny, Mme de Volanges, Rosemonde, Others), each a `path` of `M x y V y` strokes and `M x−2 y H x+2` ticks, with an id and a note. Leave the fourteen key letters out of these shapes and draw each as its own `link` between points, weight 2.4, with id, note and locator.

**Parts**, as `band` washes behind everything, from y 222 to 800: Part One, letters 1–50, x 187–487. Part Two, 51–87, x 487–709. Part Three, 88–124, x 709–931. Part Four, 125–175, x 931–1237. Their names go under the axis at y 850, centred: “Part One · 1–50”, “Part Two · 51–87”, “Part Three · 88–124”, “Part Four · 125–175”.

**Axis** at y = 812 from x 190 to 1234, ticks at letters 1 “3 August”, 50 “1 September”, 96 “1 October”, 128 “1 November”, 148 “1 December”, 175 “14 January”. The ticks name dates, but the scale is letter order. Say so in the note.

Colour: ink and two pale tints only, and red for letters 81, 85 and 169, the thread and the diamond. Nothing else is red.

The eye enters at the dense comb between the middle rows, runs right along it, finds the red strokes at 81 and 85, follows the thread to the diamond, and drops to the fates column.

### What must be on it

**Every letter.** Code: C Cécile, S Sophie Carnay, M Merteuil, V Valmont, T Tourvel, D Danceny, Vo Mme de Volanges, R Rosemonde, O others (named in the notes). Checked against every heading in Gutenberg 52006.

| Part | Letters, writer → reader |
| --- | --- |
| One | 1 C→S, 2 M→V, 3 C→S, 4 V→M, 5 M→V, 6 V→M, 7 C→S, 8 T→Vo, 9 Vo→T, 10 M→V, 11 T→Vo, 12 C→M, 13 M→C, 14 C→S, 15 V→M, 16 C→S, 17 D→C, 18 C→S, 19 C→D, 20 M→V, 21 V→M, 22 T→Vo, 23 V→M, 24 V→T, 25 V→M, 26 T→V, 27 C→M, 28 D→C, 29 C→S, 30 C→D, 31 D→C, 32 Vo→T, 33 M→V, 34 V→M, 35 V→T, 36 V→T, 37 T→Vo, 38 M→V, 39 C→S, 40 V→M, 41 T→V, 42 V→T, 43 T→V, 44 V→M, 45 T→Vo, 46 D→C, 47 V→M, 48 V→T, 49 C→D, 50 T→V |
| Two | 51 M→V, 52 V→T, 53 V→M, 54 M→V, 55 C→S, 56 T→V, 57 V→M, 58 V→T, 59 V→M, 60 D→V, 61 C→S, 62 Vo→D, 63 M→V, 64 D→Vo, 65 D→C, 66 V→M, 67 T→V, 68 V→T, 69 C→D, 70 V→M, 71 V→M, 72 D→C, 73 V→C, 74 M→V, 75 C→S, 76 V→M, 77 V→T, 78 T→V, 79 V→M, 80 D→C, 81 M→V, 82 C→D, 83 V→T, 84 V→C, 85 M→V, 86 O (the Maréchale)→M, 87 M→Vo |
| Three | 88 C→V, 89 V→D, 90 T→V, 91 V→T, 92 D→V, 93 D→C, 94 C→D, 95 C→V, 96 V→M, 97 C→M, 98 Vo→M, 99 V→M, 100 V→M, 101 V→O (Azolan), 102 T→R, 103 R→T, 104 M→Vo, 105 M→C, 106 M→V, 107 O (Azolan)→V, 108 T→R, 109 C→M, 110 V→M, 111 O (Gercourt)→Vo, 112 R→T, 113 M→V, 114 T→R, 115 V→M, 116 D→C, 117 C→D, 118 D→M, 119 R→T, 120 V→O (Father Anselme), 121 M→D, 122 R→T, 123 O (Father Anselme)→V, 124 T→R |
| Four | 125 V→M, 126 R→T, 127 M→V, 128 T→R, 129 V→M, 130 R→T, 131 M→V, 132 T→R, 133 V→M, 134 M→V, 135 T→R, 136 T→V, 137 V→T, 138 V→M, 139 T→R, 140 V→M, 141 M→V, 142 V→M, 143 T→R, 144 V→M, 145 M→V, 146 M→D, 147 Vo→R, 148 D→M, 149 Vo→R, 150 D→M, 151 V→M, 152 M→V, 153 V→M, 154 Vo→R, 155 V→D, 156 C→D, 157 D→V, 158 V→M, 159 M→V, 160 Vo→R, 161 T→no one, 162 D→V, 163 O (Bertrand)→R, 164 R→O (Bertrand), 165 Vo→R, 166 O (Bertrand)→R, 167 O (unsigned)→D, 168 Vo→R, 169 D→R, 170 Vo→R, 171 R→D, 172 R→Vo, 173 Vo→R, 174 D→R, 175 Vo→R |

Totals to check against: Valmont writes 51, Merteuil 27, Cécile 25, Tourvel 24, Danceny 19, Mme de Volanges 13, Rosemonde 9, others 7. Sophie Carnay writes none and receives 11.

**The fourteen key letters**, drawn heavier, each with a note:

| Letter | Date | What it is | Caption on the sheet |
| --- | --- | --- | --- |
| 2 M→V | 4 Aug | Merteuil asks Valmont to seduce Cécile, to spite Gercourt, who is to marry her | yes |
| 4 V→M | 5 Aug | He refuses: he is at his aunt’s château besieging Mme de Tourvel | no |
| 48 V→T | 30 Aug | Written in bed with Émilie as his desk, sent open to Merteuil to be posted from Paris (47) | yes |
| 81 M→V | 20 Sept | Her life and principles: “je suis mon ouvrage”. Red. | yes |
| 85 M→V | 25 Sept | How she lured and disgraced Prévan. Red. | no |
| 96 V→M | 1 Oct | With the key Cécile copied for him, he enters her room at night | no |
| 100 V→M | 3 Oct | “Tourvel est partie”: she has fled to Paris in the night | yes |
| 125 V→M | 29 Oct | “La voilà donc vaincue”: Tourvel gives way | yes |
| 141 M→V | 24 Nov | The model letter with the refrain “Ce n’est pas ma faute”, which Valmont sends Tourvel | yes |
| 153 V→M | 4 Dec | His ultimatum. Her answer is written at its foot: “Eh bien! la guerre.” | yes |
| 161 T→no one | 5 Dec | Tourvel’s last letter, in delirium. Heading “à...”. Draw a short dashed stroke rising 30 from her row and fading out. | no |
| 163 Bertrand→R | 7 Dec | Valmont dies of two sword wounds after the duel, and hands Danceny his papers | yes |
| 169 D→R | 12 Dec | Danceny sends Rosemonde the correspondence and admits he published two letters. Red. | no |
| 175 Vo→R | 14 Jan | Merteuil has had smallpox, lost an eye, lost her lawsuit and left for Holland with her diamonds | yes |

**Captions**, each a `text` at size 12 with a `rule` from just under it straight down to its letter. Placed so that no leader crosses another caption:

| Letter | x | Baseline y | Anchor | Words |
| --- | --- | --- | --- | --- |
| 2 | 196 | 184 | start | “2 · Seduce Cécile, writes Merteuil” |
| 48 | 472 | 156 | start | “48 · Written on Émilie’s back” |
| 81 | 670 | 184 | end | “81 · ‘I am my own work’” |
| 100 | 784 | 184 | start | “100 · Tourvel has fled” |
| 125 | 934 | 156 | end | “125 · ‘So she is beaten’” |
| 141 | 1030 | 128 | end | “141 · ‘It is not my fault’” |
| 153 | 1102 | 100 | end | “153 · ‘Very well: war’” |
| 163 | 1162 | 72 | end | “163 · Valmont dies in a duel” |
| 175 | 1234 | 44 | end | “175 · Smallpox, an eye, Holland” |

**The red thread.** A `link`, red, weight 2, no arrow, from (670, 526) along y = 526 to (1169, 526), up to (1169, 392), then to a red `dot`, shape diamond, r = 5, at (1192, 350), label “published” on the right. Strokes 81, 85 and 169 are red. x = 1169 falls between letters 162 and 163 so the rise touches no stroke.

**How each ends**, one `card` shape `plain`, width 118, in the right column, centred on its row:

| Row | Card | Where |
| --- | --- | --- |
| Sophie Carnay | Never writes a word | none of her letters is printed |
| Cécile | Takes the postulant’s habit | 175 |
| Danceny | Leaves for Malta | 174, 175 |
| Merteuil | Smallpox, one eye, flees to Holland | 173, 175 |
| Valmont | Killed by Danceny, 7 December | 163 |
| Tourvel | Dies in the convent, 8 December | 165 |
| Rosemonde | All the papers come to her | 169, note 55 |
| Mme de Volanges | Lets her daughter take the veil | 170, 175 |
| Others | Azolan, Anselme, Gercourt, the Maréchale, Bertrand, a stranger | as listed |

### Words

- Name: “175 Letters”. Title box as above.
- Sheet note: “Every letter in the book, in the order printed. Each line runs from a tick on the writer’s row to the reader’s row. Half the book passes between Merteuil and Valmont, and their rows fall silent after 6 December. Red follows two of her letters, which Valmont kept, gave Danceny as he died, and Danceny published. The dates are the book’s own. The year is never given, and the scale across is letter order, not time.”
- Note for Valmont’s shape: “Valmont writes 51 letters, more than anyone: 33 to Merteuil, 12 to Tourvel, the rest to Cécile, Danceny, his valet and a priest. His last, on 6 December, is to Merteuil.”
- Note for letter 125: “Valmont tells Merteuil that Tourvel has given way, the evening before. He is surprised to find the conquest still charms him. Merteuil reads it as love.”
- Note for the red thread: “Valmont keeps Merteuil’s letters. Dying, he has his papers given to Danceny, who lets two of them go round Paris. One tells her life, the other clears Prévan.”
- Foot text: “How the letters reached the book: Valmont’s papers through Danceny, Tourvel’s at her death, Mme de Volanges’s own, all given to Mme de Rosemonde (note 55).”

### Sources

| Source | Use it for |
| --- | --- |
| [Gutenberg 52006](https://www.gutenberg.org/cache/epub/52006/pg52006.txt), French text of 1913 | Every heading and date. Search “LETTRE”. Footnotes 54 and 55 are in letters 168 and 169. |
| [Gutenberg 45512](https://www.gutenberg.org/cache/epub/45512/pg45512.txt), *Dangerous Connections*, English of 1784 | English wording for notes. Same numbering. Its four volumes end at letters 50, 87 and 124, which confirms the parts. |
| `data/plates/stories.json`, entry `les-liaisons-dangereuses` | Events and line numbers for notes |
| `examples/board/frankenstein.json` | How shapes, links and text are written |

### Traps

- Letter 40 is printed in two pieces, with “Suite de la lettre XL” after letter 42. It is one letter. Draw it once, at 40.
- Letters 35, 36, 91 and 116 to 118 carry dates earlier than their neighbours. Keep printed order. Do not sort by date.
- Merteuil’s reply “Eh bien! la guerre.” is written at the foot of Valmont’s letter 153. It is not a separate letter. There are 175.
- Letter 161 has no reader. Do not attach it to Valmont.
- Merteuil’s letters headed “Du château de...” from 121 to 146 come from her own country house, not from Mme de Rosemonde’s.
- Sophie Carnay never writes. Nor does Gercourt appear, except in letter 111 from Bastia.
- Films change the ending: in the 1988 film Merteuil is booed at the opera. In the book it is the Comédie-Italienne (173), and smallpox and Holland follow (175).
- The novel gives Tourvel no first name. Call her Mme de Tourvel or “la Présidente”.

### Done when

- Cover the title: the comb between two middle rows, stopping in December, and one red thread name the book.
- 175 strokes are drawn, and the counts per writer match the totals above.
- Red appears on three strokes, the thread and one diamond, and nowhere else.
- Every caption’s leader runs straight down without crossing another caption.
- Selecting Valmont’s shape or any key letter opens its note with letter number and date.

<a id="udolpho"></a>
## The Mysteries of Udolpho

**Works** `mysteries-of-udolpho` · **Sheet** `udolpho` new · **Form** cutaway · **Order** A · **Size** L

### The picture

The castle of Udolpho on the brow of its precipice in the Apennines, at night, cut open from the gateway to the ruined chapel, with the vaults below. Every room where Emily is frightened is open to view, and in each she stands with her lamp: the gateway tower with the iron chair and the curtain, the picture gallery with the black veil, her own remote chamber with the staircase door that bolts on the wrong side, the east turret where her aunt lies, the vault with an open grave. A narrow right-hand panel shows the second house of terrors, the north apartments of Château-le-Blanc above the sea, where the pall moves on the Marchioness’s bed and Ludovico vanishes.

**Why this one.** The novel lives in its rooms, and Radcliffe frightens Emily room by room and explains each fright volumes later. A cutaway lets the reader see all the rooms at once, with what Emily thought was in each and what was really there. Covered up, nobody could take it for another castle: two round towers grown with grass, a veil over a recess, an iron chair, a Venice glass that bursts.

**What there is now.** No sheet. `data/plates/stories.json` has 65 events, 16 places and 6 routes under `mysteries-of-udolpho`, cited by line in Gutenberg 3268. They agree with the text and are the source for most notes. The reading note’s two-row timeline is not to be used.

### Composition

Two panels, divided by a rule at x = 1010.

| Part | Box (x, y, w, h) | What fills it |
| --- | --- | --- |
| Title box | 30, 30, 330, 140 | In the night sky over the valley: “The Castle of Udolpho”, “Ann Radcliffe, 1794”, “What Emily saw by lamplight, and what it was” |
| Udolpho | 80, 150, 900, 410 | The castle above ground, ground line (top of the rock) at y = 560 |
| The rock | 14, 560, 990, 386 | Vaults and passages cut in it down to y = 680. Below that the cliff face falls to dark woods along the bottom edge, with the road climbing from the lower left to the gate. |
| Château-le-Blanc | 1016, 22, 362, 600 | The north apartments in section, the watch-tower, the moon rising out of the sea |
| Below the château | 1016, 622, 362, 324 | The vaults where the pirates keep their spoil, a cave on the shore, the sea |

Inside the Udolpho panel, left to right (west to east, as if seen from the south: a guess, see Traps):

| Part | x | What fills it |
| --- | --- | --- |
| Gateway | 90–300 | Two round towers to y = 170, each with an overhanging embattled turret and long grass on top. Between them a curtain wall with a pointed arch and a portcullis. Over the arch, the portal chamber (y 380–460) and the upper chamber above it (y 300–380). A spiral stair in the right-hand tower. |
| First court | 300–410 | Open to the sky. High black walls, weeds, buttresses, iron gates on the right |
| Second court | 410–480 | Open, grass-grown, briony and nightshade on the walls |
| Main block | 480–800 | Ground floor: the great hall, two storeys high (y 380–560), marble pillars, part of the roof fallen in. Upper floor (y 300–380): the marble staircase coming up from the hall at x 600–650, the corridor, the picture chamber (x 650–740), Emily’s chamber at the corridor’s end (x 740–800). Roofs, turrets and slender watch-towers above. |
| East wing | 800–880 | The chapel, roofless and in ruins (y 400–560). Its vault below ground (y 560–650) with an open grave and heaped earth. |
| East turret | 880–960 | A tall turret to y = 160. Madame Montoni’s chamber near the top, its stair winding down, a door at the foot onto the east rampart. |
| East rampart | 940–1000, y 540 | The rampart walk running off the panel’s right edge, a cannon at its end, an arch carrying a small watch-tower |

The walk along the front of the main block at y 545 is the rampart under Emily’s casement, where a figure stands at night.

Colour: night blue sky, grey stone, dark larch and oak inside, black woods. The one strong colour is lamplight: a warm gold pool in each room where Emily stands with her lamp. Rooms she never enters stay dark. Blood is dark brown, never red. Emily is the same small figure in a pale dress in every room, so she can be counted.

The eye enters at the lit gateway tower, crosses the courts to the veil, climbs to the turret, drops into the vault, and leaves right to the château by the sea.

### What must be on it

Places are Radcliffe’s. How they join is a guess. References are volume and chapter of Gutenberg 3268.

**Udolpho**

| Room or thing | Draw | Where |
| --- | --- | --- |
| The approach | Towers and battlements lit by the last sun on the brow of a precipice, woods below. The carriage on a heathy rock at the gate. | II.5 |
| The gateway | Two round towers, grass growing from their turrets, a portcullis, the portal bell | II.5 |
| The portal chamber | Oak wainscot, one grated window onto the court, an iron chair fixed in the middle with rings for arms and feet, an iron ring on a chain from the ceiling. A curtain drawn back on a corpse on a low couch, blood on the floor. Emily with the lamp. | III.1 |
| The tower stair | Spiral, black with age, an old suit of armour hung on the wall. Barnardine with a torch, in a long dark cloak and flat velvet cap. | III.1 |
| The courts | Two, the second wilder. Draw the funeral crossing them by night: three men, a body, one light. | II.5, III.5 |
| The great hall | Marble pillars, a hole in the roof. Montoni at table with his captains. A glass of Venice crystal bursting in his hand. | II.5, II.10 |
| The marble staircase and corridor | Emily and Annette climbing with a light | II.5 |
| The picture chamber | A picture of a soldier on horseback spearing a man, with Montoni’s face. Next to it a frame of uncommon size under a veil of black silk, over a recess. Emily lifting the veil. | II.5, II.6 |
| Emily’s chamber | “The double chamber”, over the rampart, at the end of the corridor. Walls of dark larch-wood, an old bed, a fire, a high casement. A second door onto a steep stair between two stone walls, with two bolts on the far side and a chair pushed against it. | II.5 |
| The private stair | Count Morano coming up it at night | II.6 |
| Under the casement | A figure standing on the rampart, opposite the window | III.2 |
| East turret | The blood-tracked stair. At the top a bed with curtains and Madame Montoni in it, wasted with fever. | II.10, III.3 |
| East rampart | A door from the foot of the turret stair. A cannon at the end. An arch from the south rampart carrying a watch-tower. | II.6, II.10 |
| Chapel and vault | The east wing and chapel in ruins. Below, the vault, heaped earth around an open grave, iron gates on the passage. | III.1, III.5 |
| Passages in the rock | A vaulted passage from the vault steps to the first court. Du Pont’s concealed door and passage inside the wall, coming out on the east rampart. | III.1, III.9 |
| The valley | A long troop of horse and foot winding down a far mountain toward the castle | II.6 |

**Château-le-Blanc**

| Room or thing | Draw | Where |
| --- | --- | --- |
| The tapestried room | Arras with scenes from old romances and Provençal verses under them | IV.4 |
| The Marchioness’s chamber | Dark arras, a bed with a canopy of dark green damask, curtains to the floor like a tent, a pall of black velvet to the floor. Emily with the lamp, the pall stirring. | IV.4 |
| Ludovico’s vigil | The same chamber: a fire, a sword on the table, Ludovico reading a volume of old Provençal tales | IV.6 |
| Behind the arras | A door and a private way down to the vaults | IV.14 |
| The vaults | Chests and bales of pirates’ spoil | IV.14 |
| The shore | A cave, a boat, the sea, the moon rising out of it | IV.5, IV.14 |
| The watch-tower | At the edge of the woods above the shore, Emily sitting at its foot | IV.5 |

### Journeys

One volume. Seven routes, each a person going from room to room in story order.

| Route | Stops | Where |
| --- | --- | --- |
| Emily, the first night | The approach → The gateway → First court → Second court → Great hall → Marble staircase → Picture chamber → Emily’s chamber | II.5 |
| Emily and Barnardine | Emily’s chamber → Chapel vault → First court → Tower stair → Portal chamber | III.1 |
| Emily, looking for her aunt | Corridor → East rampart → East turret | II.10, III.3 |
| Madame Montoni, carried to her grave | East turret → Second court → First court → Chapel vault | III.5 |
| Du Pont | Passages in the rock → East rampart → Under the casement | III.2, III.9 |
| The escape | Emily’s chamber → Passages in the rock → First court → The gateway → The valley | III.9 |
| Ludovico | The Marchioness’s chamber → Behind the arras → The vaults → The shore | IV.6, IV.14 |

Regions for the menu: the gateway, the main block, the east end, the vaults, Château-le-Blanc.

### Words

- Name: “The Castle of Udolpho”. Title box as above.
- Sheet note: “Udolpho cut open from the gateway to the ruined chapel, with Château-le-Blanc on the right. The rooms and what is in them are Radcliffe’s. She gives no plan, so how the rooms join is a guess, and the two castles are not to one scale. Gold marks the rooms Emily enters with her lamp. Each fright has a second note saying what it turned out to be.”
- Note for the veil: “Emily lifts the black veil, sees what is behind it, and faints. She thinks it is the murdered Laurentini. Three volumes later Radcliffe says it is a wax figure of a corpse, kept by the terms of an old will.”
- Note for the portal chamber: “Barnardine locks Emily in. Behind a curtain lies a body on a bloody couch, and she believes it is her aunt. It is a man killed in a fight in the castle. Her aunt is alive upstairs in the turret.”
- Captions: “Bolted on the other side”, “No picture”, “The Venice glass bursts”, “Her aunt is alive”, “The pall moves”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 3268](https://www.gutenberg.org/cache/epub/3268/pg3268.txt) | Everything. Four volumes, chapters numbered within each. Search “gateway”, “veil”, “double chamber”, “east rampart”, “portal”, “pall”. |
| `data/plates/stories.json`, entry `mysteries-of-udolpho` | 65 events with line numbers, for notes |
| `examples/kit/red-death.js` | How a row of rooms is laid out by arithmetic |

### Traps

- There are two curtains in two rooms. The black veil in the picture chamber hides a wax figure (IV.17). The curtain in the portal chamber hides a dead man from the fight (III.3). Do not merge them.
- Madame Montoni is not murdered. She dies of fever in the turret (III.5) and is buried in the chapel vault by night.
- The figure on the rampart and the lute are Du Pont’s, not Valancourt’s (III.9).
- Emily’s stair door has bolts only on the stair side. That is the point of it.
- The rampart runs round three sides along the precipice. The fourth side is the courts and the gateway (II.6). Radcliffe names a south and an east rampart and an east wing with the chapel. Nothing fixes the gateway’s side. Put it on the left and say so.
- Udolpho is invented. Do not draw any real castle, and nothing from *Northanger Abbey*, which parodies this book.
- Laurentini and Sister Agnes of the convent are the same woman. She does not appear in either castle on this sheet.

### Done when

- Cover the title: the grass-topped gateway, the iron chair and the veil name the book.
- Udolpho fills two thirds of the sheet. Château-le-Blanc is clearly a second, smaller house by the sea.
- Gold lamplight appears only in rooms Emily enters, and Emily can be counted in each.
- Every room in the tables is drawn and has a note with volume and chapter.
- Choosing “Emily and Barnardine” lights a path from her chamber down through the vault and up into the gateway tower.

<a id="roland"></a>
## The Song of Roland

**Works** `song-of-roland` · **Sheet** `rencesvals` new · **Form** cutaway · **Order** A · **Size** L

### The picture

A long section through the Pyrenees, cut from south on the left to north on the right. On the left, Sarraguce on its high mountain, where Ganelon sells the rearguard. Then the slopes covered with Saracens. In the middle the valley of Rencesvals between dark peaks, its floor strewn with the dead, and on a cliff at its Spanish end Roland lying under a pine by four marble terraces, his face to Spain, the horn and the sword under him, angels coming down. On the right, over the narrow passes, Charles and the main army descending into Gascony. From the cliff, gold arcs of sound spread rightward over the peaks to the king thirty leagues away. Under the ground line, a strip of five small scenes tells what follows: the sun held still, the drowned at the Sebre, the tombs at Blaive, the horn at Bordeaux, Ganelon torn apart at Aix.

**Why this one.** The poem turns on distance: the rearguard is left behind in a pass, and the one thing that can cross the mountains is the sound of a horn. A plain map would lose the height of the peaks that block the sound and hide the army. A section shows the barrier and the horn crossing it, and the poem itself keeps saying it: “High are the peaks, the valleys shadowful.”

**What there is now.** No sheet. `data/plates/stories.json` has 72 events, 6 places and routes under `song-of-roland`, cited by line in Gutenberg 391. The reading note’s three columns of requests are not to be used.

### Composition

Section, not to scale. Ground profile drawn as one ragged line across the sheet, rock below it cut and hatched.

| Part | x | Profile and what fills it |
| --- | --- | --- |
| Title box | 40–370, y 40–180 | In the sky over Spain: “Rencesvals”, “The Song of Roland, Scott-Moncrieff’s translation”, “From Sarraguce to France across the pass” |
| Sarraguce | 40–240 | A high mountain, summit at y = 430, the city on top: walls, towers, a mosque dome. Below the walls an orchard, a throne of blue marble, Marsile and his men, Ganelon among them. |
| The Sebre | 240–320 | The ground drops to y = 640. A deep river with a fast current, no boats on it at the battle. |
| The Saracen slopes | 320–620 | The ground climbs from y 640 to a ridge at y 300. Ranks of Saracens with spears (`crowd`, `pikes`) up the whole slope, the far ones fading into mist. |
| Oliver’s peak | 600–660 | The ridge’s top, y 290. Oliver on it, looking right along the valley. |
| Roland’s cliff | 660–780 | A shelf at y 470 above the valley’s Spanish end: two tall trees, one a pine, four terraces of polished marble, a great brown boulder with a nick in it. Roland on the grass, face down, head toward the left. Above him three angels coming down. |
| Rencesvals | 780–1000 | The valley floor at y 600, a little stream along it. The dead of both sides. The peers’ places marked (table below). Archbishop Turpin on a small hill. Gualter del Hum’s men on the crags above the right side. |
| The passes | 1000–1110 | The highest peaks, y 210 to 230, swarthy rock, a narrow defile cut through them |
| Gascony | 1110–1386 | The ground falls to y 620 and turns green: fields, a village. Charles’s army in a long column, banners, Charles with a white beard on horseback, Ganelon and Naimes beside him. |
| After | 14–1386, y 720–946 | Below a rule at y = 720, five scenes side by side, each about 270 wide (table below) |

The olifant’s sound: three gold arcs centred on Roland’s cliff (720, 450), each broken where a peak stands in front of it, reaching to Charles at x 1250. Caption “Thirty great leagues” above them at x 1050. Gold is the one strong colour and is used for nothing else, except the olifant’s gold bands at Bordeaux.

Sky: dusk, red-grey over Spain, darker toward France. The sun stands low over the valley as a pale disc, for laisse 180.

The eye enters at the orchard where the treason is sworn, climbs the Saracen slope, stops at the cliff, follows the gold over the peaks to Charles, and drops into the strip of scenes below.

### What must be on it

Numbers are laisses counted in order, 1 to 291. Gutenberg’s headings are misprinted in five places (see Traps).

**The section**

| Thing | Draw | Laisse |
| --- | --- | --- |
| Sarraguce | “That sits on high mountain”, the last city Charles has not taken | 1 |
| Marsile’s orchard | A throne of blue marble, 20,000 men around | 2 |
| The two oaths | Ganelon swears on the relics in the hilt of his sword Murgles. Marsile swears on a book of his law laid on a faldstool of ivory. | 46–47 |
| The Saracen host | Four hundred thousand in the mist beyond the peaks | 54–55 |
| Oliver’s lookout | Oliver on a lofty peak sees the pagans covering mountains and valleys | 80, 86 |
| The rearguard | Twenty thousand Franks and the twelve peers | 42, 64 |
| Gualter del Hum | A thousand men among ravines and crags | 65 |
| The passes | “High are the peaks, the valleys shadowful, / Swarthy the rocks, the narrows wonderful” | 66 |
| Charles and the army | Weeping as they come down and see Gascony, “Terra Major” | 66 |
| The horn | Roland sounds it with blood leaping from his mouth and his temples burst | 133–135 |
| Charles hears | Ganelon says Roland is out hunting a hare | 133–134 |
| The answer | Sixty thousand trumpets sound back after Roland’s last, feeble blast | 156 |
| Roland’s cliff | A crossbow’s shot toward Spain, two fair trees, four marble terraces | 168–169 |
| The boulder | Roland strikes it ten times with Durendal. The steel does not break. | 171–172 |
| Roland’s death | Under a pine, face to Spain, horn and sword beneath him, his right glove held up. Gabriel takes it. Cherubin and Saint Michael of the Peril carry his soul. | 174–176 |

**The dead on the valley floor**, small crosses with names, left to right in the order they fall:

| Peer | Killed by | Laisse |
| --- | --- | --- |
| Engelier of Gascony | Climborin | 114 |
| Samson the Duke | Valdabron | 116 |
| Anseis | Malquiant | 118 |
| Gerin, Gerier, Berenger | Grandonie | 120 |
| Ivon, Ivoire, Gerard of Roussillon | Marsile | 142 |
| Oliver | Wounded from behind by the Alcaliph, dies kneeling | 146, 150 |
| Archbishop Turpin | His wounds, going for water for Roland | 165–166 |

Otes, the twelfth peer, is found dead with Berenger (162) but the poem does not stage his death. Mark him without a killer.

**After**, the strip of scenes under the ground:

| Scene | Draw | Laisse |
| --- | --- | --- |
| The sun stands still | Charles kneeling on the grass, an angel beside him, the sun held over the valley | 179–180 |
| The Sebre | Pagans driven into a deep river with no boat, drowning | 180 |
| Blaive | Three white coffers at Saint Romain: Roland, Oliver, Turpin | 267 |
| Burdele | Over the altar of Saint Sevrin, the olifant bound in gold, pilgrims looking at it | 267 |
| Aix | Alde falling dead at Charles’s feet. Beyond, four stallions led toward a stream dragging Ganelon. Thirty of his kin hanged on a tree. | 268, 288–289 |

### Journeys

One volume. Five routes.

| Route | Stops | Laisses |
| --- | --- | --- |
| Ganelon’s treason | Marsile’s orchard → Sarraguce → Gascony (he rides home with the army) | 28–54, 66 |
| The main army | Rencesvals → The passes → Gascony | 66 |
| The Saracens | Sarraguce → The Saracen slopes → Rencesvals | 68–113 |
| Roland’s last walk | Rencesvals → Roland’s cliff | 168–176 |
| Charles comes back | Gascony → The passes → Rencesvals → The Sebre → Sarraguce → Blaive → Burdele → Aix | 136–268 |

### Words

- Name: “Rencesvals”. Title box as above.
- Sheet note: “The poem’s ground from Sarraguce to France, drawn as one cut through the mountains. It is not to scale. The poem names few places and gives one distance: the horn is heard thirty great leagues away. The order of the deaths and every object follow Scott-Moncrieff’s translation, by laisse.”
- Note for the cliff: “Roland walks a crossbow’s shot toward Spain and lies down under a pine by four marble terraces. He beats Durendal on a boulder and cannot break it. He holds up his glove to God, and Gabriel takes it.”
- Note for the horn: “Oliver asks three times and Roland refuses. When nearly all are dead he blows until his temples burst. Charles hears it in the passes. Ganelon says Roland is hunting a hare.”
- Captions: “High are the peaks”, “Thirty great leagues”, “Face to Spain”, “Ten blows, no break”, “Four stallions”.

### Sources

| Source | Use it for |
| --- | --- |
| [Project Gutenberg 391](https://www.gutenberg.org/cache/epub/391/pg391.txt), Scott-Moncrieff | Everything. Count laisses in order rather than trusting the headings. |
| `data/plates/stories.json`, entry `song-of-roland` | Events with line numbers, for notes |

Do not use the real site at Roncesvalles or modern maps of the Ibañeta pass. The poem’s ground is not the historical battle of 778.

### Traps

- Gutenberg 391 misprints five laisse headings. The second “CXXIV” is laisse 134, the one with the hare. “CXXVI” after CXXXV is 136, “CCXXXVII” is 137, the second “CLI” is 154, and “CCXC” after CCXIV is 215. Count headings in order.
- The poem has Saracens, not Basques. Draw no Basques.
- Roland lies with his face to Spain, so that Charles will find him turned toward the enemy (174). His head points left.
- Oliver is struck from behind by the Alcaliph (146), not by Roland. Later, blinded by blood, Oliver strikes Roland by mistake on the helmet. That blow does not kill him.
- Three laisses in a row tell the horn’s sounding. Draw the sound, not three numbered blasts. A fourth, feeble sounding comes later (156).
- Turpin is not one of the twelve peers. Gualter del Hum is not a peer either.
- Alde is Oliver’s sister and Roland’s betrothed. She is at Aix, never in Spain.

### Done when

- Cover the title: the cliff with the pine, the horn’s arcs blocked by peaks and the army beyond them name the poem.
- The profile’s highest peaks stand between Roland and Charles.
- Gold appears only in the horn’s arcs and the olifant at Bordeaux.
- The eleven named deaths stand on the valley floor in the order of the table, each with its laisse.
- Choosing “Charles comes back” lights a path from Gascony through the passes to the valley, then down to the scenes below.

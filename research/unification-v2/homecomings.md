# Exiles & Contested Homecomings

A town names a woman who asks for a different name. A father crosses his threshold twice. This comparison asks who can confer belonging when a journey ends.

[Data and checks](homecomings.json) · [Baseline 7b9839198fcd817a689c44932e546b735bba0bc4](https://github.com/spincyc/mythograph/tree/7b9839198fcd817a689c44932e546b735bba0bc4)

## 25 · Who gets to decide whether someone has come home?

Begin with two consecutive verses. Noemi returns to Bethlehem with Ruth. The women have no difficulty identifying her, yet the next verse calls their choice of name into question. Keep the women’s words and the returning woman’s request on separate cards. Move to Penelope. There the recognition test is hers to administer. The bed supplies the detail the returning husband must know.

### From the bed to the door

In Marseille the position of another bed brings an absent father to mind. The tenants can invite Edmond to visit again, and a transaction can give him the house. Neither act brings his father back. In Dublin Bloom has the reverse problem. Even an established occupant can arrive without the means of entry. Once inside he can open the door for Stephen.

The father in Luke goes out twice. He welcomes the returning son while he is still at a distance. Then he pleads with the elder son outside. Switch focus between the two sons and leave the latter appeal unanswered at the selected verse. A single household verdict would lose the second crossing.

### Who may stay and who may rule?

Don Quixote’s return carries a binding condition. Rāma receives a sign of authority held in trust. Stop at the return of the sandals before advancing to the following canto’s consecration. At Umuofia the calendar of exile can finish even as the conditions for recognition have changed. The final comparison uses a secondary guide. In the primary-only view the unresolved question of standing stays open.

### Three boundaries

Prospero can describe a route to Milan while still on the island. Aeneas leaves some of his company in a city that carries Trojan names, even as some settlers want to continue. Priam brings a body back to a household able to speak for its absent member. These cases test the limits of a return. Give the planned voyage, the settlement and the funeral separate endings.

## Evidence and route register

The five timeline hashes select events. The Marseille card indexes the broader return, with the detail of the rooms supplied by chapter 25. Bible references use the internal reader. Starter paths are local dossier pointers. Preserve their null hashes.

| Key | Witness and locator | Facet | Destination |
|---|---|---|---|
| bethlehem | Douay-Rheims Bible · Ruth 1:19 | public recognition | `#bible/RUT/1:19` |
| mara | Douay-Rheims Bible · Ruth 1:20 | self-description | `#bible/RUT/1:20` |
| bed | The Odyssey · Book XXIII · Butler file lines 10208–10242 | private proof | `#odyssey-timeline?event=od-bed` |
| rooms | The Count of Monte Cristo · Chapter 25 · The Unknown, file lines 11189–11247 | purchase after loss | `#monte-cristo-timeline?event=mc-genoa-yacht` |
| key | Ulysses · Episode 17 · 7 Eccles Street, file lines 28118–28191 | access restored | `#ulysses-timeline?event=ul-ep17` |
| embrace | Douay-Rheims Bible · Luke 15:20 | early welcome | `#bible/LUK/15:20` |
| outside | Douay-Rheims Bible · Luke 15:28 | refusal at the door | `#bible/LUK/15:28` |
| village | Don Quixote · II.LXXIII · Ormsby file lines 42525–42576 | compulsory residence | `research/expansion-v2/don-quixote.json#/timeline/events/135` |
| sandals | Rāmāyaṇa · VI.CXXIX · Griffith file lines 57936–57957 | delegation ends | `research/expansion-v3/ramayana.json#/events/27` |
| umuo | Things Fall Apart · Part 3, ch. 20, return · Obierika and the changed institutions | changed jurisdiction | `research/expansion-v3/things-fall-apart.json#/events/19` |
| milan | The Tempest · 5.1.365–369 · Folger through-line numbers 2329–2333 | future itinerary | `research/expansion/tempest.json#/timeline/events/31` |
| acesta | The Aeneid · Book V · Dryden file lines 5400–5486 | settlement after exile | `#aeneid-timeline?event=aen-ships-acesta` |
| hector | The Iliad · Book XXIV.718–776 · Butler file lines 14510–14560 | funerary reception | `#iliad-timeline?event=il-laments-hector` |

## Reader contract

Use four horizontal groups of equal-width cards. Pair Ruth 1:19 with 1:20 and Luke 15:20 with 15:28 using a labelled bracket. Use a dashed border for proposed travel. Print the same sequence as a table with scope and locator. Stack below 640px. No cross-world dates or success scores. Preserve entry order within each threshold. Household shows name and house. Authority shows standing. Limits shows limit. Primary only drops secondary material without filling gaps. Selecting a row expands the fact and locator and preserves focus on return.

In `atlas/reader/compare.js` the existing `openCompareEntry` selects Bible references first. Exclude starter rows from world lookup and route parsing. The primary-only projection yields 12 of 13 entries. Keyboard and print views retain the same two separate sons and two consecutive Ruth verses.

## Sources

- [Homer, Odyssey, tr. Samuel Butler, XXIII, Project Gutenberg 1727](https://www.gutenberg.org/cache/epub/1727/pg1727.txt)
- [Homer, Iliad, tr. Samuel Butler, XXIV, Project Gutenberg 2199](https://www.gutenberg.org/cache/epub/2199/pg2199.txt)
- [Virgil, Aeneid, tr. John Dryden, V, Project Gutenberg 228](https://www.gutenberg.org/cache/epub/228/pg228.txt)
- [Dumas, The Count of Monte Cristo, English, ch. 25, Project Gutenberg 1184](https://www.gutenberg.org/cache/epub/1184/pg1184.txt)
- [James Joyce, Ulysses, episode 17, Project Gutenberg 4300](https://www.gutenberg.org/cache/epub/4300/pg4300.txt)
- [Cervantes, Don Quixote, tr. John Ormsby, II.LXXIII, Project Gutenberg 996](https://www.gutenberg.org/cache/epub/996/pg996.txt)
- [Vālmīki, Rāmāyaṇa, tr. Ralph T. H. Griffith, VI.CXXIX, Project Gutenberg 24869](https://www.gutenberg.org/cache/epub/24869/pg24869.txt)
- [Shakespeare, The Tempest, Folger online edition, 5.1.365–369](https://www.folger.edu/explore/shakespeares-works/the-tempest/read/#line-5.1.365)
- [LitCharts, Things Fall Apart, ch. 20, opening and return to Umuofia](https://www.litcharts.com/lit/things-fall-apart/chapter-20)
- [Douay-Rheims 1899, Ruth 1:19 · data/bible/dra.txt line 7142](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/data/bible/dra.txt#L7142)
- [Douay-Rheims 1899, Ruth 1:20 · data/bible/dra.txt line 7143](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/data/bible/dra.txt#L7143)
- [Douay-Rheims 1899, Luke 15:20 · data/bible/dra.txt line 30322](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/data/bible/dra.txt#L30322)
- [Douay-Rheims 1899, Luke 15:28 · data/bible/dra.txt line 30330](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/data/bible/dra.txt#L30330)

## Evidence limits

Direct checks use the cited English editions and local Douay-Rheims verses. File lines are one-based physical lines including Gutenberg headers. The Achebe reference is secondary, limited to a chapter guide for the 1994 US paperback scope of the starter, ISBN 9780385474542. No direct access to chapter 20. Calendar values belong to the sheets. Primary marks refer to scenes and leave reconstructed event dates unconfirmed.

## Destination register

The links below target the full reader, the standalone Bible or a starter record at the stated commit. An embedded Bible card uses bibleRef. The standalone link omits the internal bible/ prefix. A starter has no live hash. Until it ships, open the linked lines or resolve its JSON pointer in an offline checkout. Keep starter cards out of the live sheet dispatcher. Only promote a starter after mapping its event to a registered sheet and replaying the check against that edition.

| Card | Reader | Local record |
|---|---|---|
| [bethlehem](https://spincyc.github.io/mythograph/bible.html#RUT/1:19) | bible | `data/bible/dra.txt L7142` |
| [mara](https://spincyc.github.io/mythograph/bible.html#RUT/1:20) | bible | `data/bible/dra.txt L7143` |
| [bed](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-bed) | timeline | `data/odyssey-timeline/geography.json /events/42` |
| [rooms](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-genoa-yacht) | timeline | `data/monte-cristo-timeline/geography.json /events/17` |
| [key](https://spincyc.github.io/mythograph/#ulysses-timeline?event=ul-ep17) | timeline | `data/ulysses-timeline/geography.json /events/44` |
| [embrace](https://spincyc.github.io/mythograph/bible.html#LUK/15:20) | bible | `data/bible/dra.txt L30322` |
| [outside](https://spincyc.github.io/mythograph/bible.html#LUK/15:28) | bible | `data/bible/dra.txt L30330` |
| [village](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/research/expansion-v2/don-quixote.json#L4087-L4100) | starter | `research/expansion-v2/don-quixote.json /timeline/events/135` |
| [sandals](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/research/expansion-v3/ramayana.json#L993-L1010) | starter | `research/expansion-v3/ramayana.json /events/27` |
| [umuo](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/research/expansion-v3/things-fall-apart.json#L916-L928) | starter | `research/expansion-v3/things-fall-apart.json /events/19` |
| [milan](https://github.com/spincyc/mythograph/blob/7b9839198fcd817a689c44932e546b735bba0bc4/research/expansion/tempest.json#L923-L937) | starter | `research/expansion/tempest.json /timeline/events/31` |
| [acesta](https://spincyc.github.io/mythograph/#aeneid-timeline?event=aen-ships-acesta) | timeline | `data/aeneid-timeline/geography.json /events/19` |
| [hector](https://spincyc.github.io/mythograph/#iliad-timeline?event=il-laments-hector) | timeline | `data/iliad-timeline/geography.json /events/30` |

Each destination includes a SHA-256 digest of the resolved object or verse, serialized as compact UTF-8 JSON with sorted keys. A changed digest calls for a fresh reading. The test checks the exact pointer or printed locator and rejects a damaged route for every card. Target resolution alone cannot establish an interpretation.

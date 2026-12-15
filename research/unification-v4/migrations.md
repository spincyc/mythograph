# 38 · Migrations, Exoduses & Foundings

[Atlas, evidence register and executable controls](migrations.json)

The first person to lay out the city of the Phaeacians is already dead when we meet Nausicaa. The opening of Book VI of the *Odyssey* can easily be read as a brisk change of scene. Ulysses sleeps, Minerva travels and Nausicaa is about to wake. Yet in the space it takes the goddess to get there, an entire people has left a dangerous neighbour behind, established a town and divided its land.

Open the Nausicaa mark twice. Read it first as a meeting with a stranger and then as an introduction to the people who will receive him. What did the hosts themselves need when they arrived? The wall later described to Ulysses was once somebody’s building project.

The [earlier comparative readings](../../data/comparisons.json) follow travellers across water and ask what a return requires. This one keeps the destination in view and asks who can make it a place to live. Give each card four fields for the departing group, the prior inhabitants or owners if named, the person who allocates land and the kind of right conferred. An empty field means the passage has left a question open.

## Eight stops

Use these hashes in the live reader. The four timeline links open existing events. Their narrower reading assignments follow the linked editions. Book and chapter positions carry the sequence where calendar dates are absent.

| Destination | Witness | Prompt |
|---|---|---|
| `#bible/EXO/12:37` | [Exodus 12, local line 1852](https://github.com/spincyc/mythograph/blob/c0bb7790c11306ba3d088615159a13e169831ac7/data/bible/dra.txt#L1852) | Who enters the approximate figure for the movement from Ramesse to Socoth? |
| `#bible/EXO/12:38` | [Line 1853](https://github.com/spincyc/mythograph/blob/c0bb7790c11306ba3d088615159a13e169831ac7/data/bible/dra.txt#L1853) | Retain the unnumbered company and animals in distinct rows. |
| `#bible/NUM/33:5` | [Numbers 33, line 4761](https://github.com/spincyc/mythograph/blob/c0bb7790c11306ba3d088615159a13e169831ac7/data/bible/dra.txt#L4761) | What work does the verb of camping do? Keep the spelling Soccoth here. |
| `#odyssey-timeline?event=od-day32-nausicaa` | [Butler VI](https://www.gutenberg.org/cache/epub/1727/pg1727.txt), 2687–2702 and 2906–2916 | Connect the earlier distribution of land to Nausicaa’s directions to the city. |
| `#aeneid-timeline?event=aen-dido-tyre` | [Dryden I](https://www.gutenberg.org/cache/epub/228/pg228.txt), 606–619 and 696–712 | Follow a purchase with Aeneas’s view of the inhabitants choosing sites and making laws. |
| `#aeneid-timeline?event=aen-delos-crete` | Dryden III, 2544–2564 and 2588–2593 | The leader assigns dwellings by lot. What becomes of that decision when the destination changes? |
| `#aeneid-timeline?event=aen-buthrotum` | Dryden III, 2790–2807 | Andromache remembers captivity and explains how Helenus gave a name to the rising walls. |
| `#bible/JOS/24:13` | [Josue 24, local line 6485](https://github.com/spincyc/mythograph/blob/c0bb7790c11306ba3d088615159a13e169831ac7/data/bible/dra.txt#L6485) | Who built the cities in which the recipients will live? |

## Register the inhabitants before drawing the houses

Leave the total on the first card blank. The Douay-Rheims passage gives about 600,000 men on foot, sets children apart and adds a mixed multitude without a number. The next destination earns a camp symbol. Even a count of every traveller would tell us little about the future population of that camp. Preserve both biblical spellings in the display.

At Scheria detach the earlier reign of Nausithous from the timeline’s reconstructed day 32. At Carthage distinguish the acquisition of land in the account of Dido’s flight from the subsequent scene of active construction. Select the people choosing plots. Dryden puts them beside those making laws and choosing a senate. The lines make civic decisions part of the labour of building.

Apply the same test in Crete. The ships have been drawn up, the young people are working the ground and Aeneas is encouraging marriages. Even the division of dwellings by lot has taken place. The epidemic and the direction to seek Italy do not cancel those earlier acts. Keep the foundation visible when the expedition resumes.

In the next view, join Crete and Epirus by the name Pergamus. Give the link a type of **shared name**. The first belongs to the Cretan town Aeneas describes, the second to the walls in Andromache’s account. The atlas assigns those scenes to years 2–3 and year 5 respectively within the voyage. Neither year follows from the shared name. End with Josue’s retrospective gift of already built cities and planted lands. A map that credits each arriving group with every structure it encounters would erase the labour at issue in the verse.

## Three research extensions

These are source-file links and stable anchor IDs. Keep them out of the live menu until corresponding reader marks exist.

* [Herodotus](../expansion-v5/herodotus.json), `migration`. In [Macaulay IV.11, 11625–11631](https://www.gutenberg.org/cache/epub/2707/pg2707.txt), pressure from the Massagetai sets the Scythians moving toward Kimmerian territory. Show two populations on the destination card and retain the narrator’s preference among accounts.
* [The Gallic War](../expansion-v5/gallic-war.json), `settle`. In [I.28, 1254–1269](https://www.gutenberg.org/cache/epub/10657/pg10657.txt), several groups receive orders to return and rebuild. The account distinguishes the Boii. Separate permission to settle, provision of land and subsequent equality of rights with the Aedui. Advancing the clock to the last step should change a civic label without moving the settlement.
* [Parallel Lives](../expansion-v5/parallel-lives.json), `union`. At [Theseus 746–756](https://www.gutenberg.org/cache/epub/674/pg674.txt), the problem of assembling dispersed communities for public business motivates persuasion after Aegeus’s death. Let readers hide all long-distance routes. The making of one political community remains visible.

## Rehearsal

Only `atlas` has the live registry shape. The counts and editorial constraints remain in `model`. Run the embedded Python with `jsonschema` installed. The Draft 2020-12 contract, four event names, four verse lines and three research pointers are checked offline. Nine mutations include assigning the meeting date to Scheria’s foundation and treating the settlement of the Boii as immediate political equality. Set `MIGRATIONS_TEXTS` to a directory of the five raw Gutenberg files named by numeric ID to repeat the source checks. The file lines belong to these English witnesses alone.

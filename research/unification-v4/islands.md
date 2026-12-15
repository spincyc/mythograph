# Islands, Prisons & Quarantines

[Comparative atlas 27 and replay controls](islands.json) · Power & Institutions

What has to change before someone can leave, and who still has authority after the crossing?

Calypso has just received an order from Jove. She must let Ulysses go. Her reply raises an eminently practical difficulty. Where is the ship supposed to come from? She has no crew to send, either. The order can travel on the feet of a god. The man whose future it settles must spend four days making a raft.

Put a second departing traveller alongside him. Gulliver’s master seems painfully aware that his guest cannot swim back where he came from. The community wants him gone. Six weeks of work with the sorrel nag produce the means to make that happen. If we give both men the same little boat on the map, we risk making Gulliver look as glad to get away as Ulysses. Keep a separate line for who wanted each departure.

## Four crossings and two reviews

The source columns use the [Butler Odyssey](https://www.gutenberg.org/cache/epub/1727/pg1727.txt), [English Monte Cristo](https://www.gutenberg.org/cache/epub/1184/pg1184.txt) and [local Douay-Rheims text](../../data/bible/dra.txt). Lines start at one and include the file header.

| Open | Local clock and source lines | What the mark can establish |
|---|---|---|
| [Ogygia](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-ogygia-exile) | XII, 5711–5715 and VII, 3207–3213 | The tenth night ends the drift. Seven years belong to the stay. In his retrospective account Ulysses leaves the reason for Calypso’s decision open. |
| [Mercury’s visit](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-day7-12-ogygia) | V, 2361–2369, 2384–2392 and 2484–2490 | The audience hears the order. Four days of work precede departure on the fifth. Preserve the sheet’s separate reconstructed day numbers. |
| [The boat to If](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-detention) | Chapters 8 and 14, 3471–3474, 3625–3637 and 5752–5755 | Confinement in the chamber on March 1 and the recalled arrest on February 28 date different actions. Neither fixes the boat’s departure hour. |
| [Tiboulen](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-escape-tiboulen) | Chapters 20–21, 9322–9324, 9472–9483, 9493–9501, 9574–9583 and 9900–9920 | The burial party carries the prisoner out. He reaches another island. Only later does Jacopo tell him it is February 28, 1829. |
| [Leviticus 13:4](https://spincyc.github.io/mythograph/bible.html#LEV/13:4) | 3053 · initial interval | Under the stated conditions a priest orders seven days apart. |
| [Leviticus 13:5](https://spincyc.github.io/mythograph/bible.html#LEV/13:5) | 3054 · seventh day | The specified finding at review leads to a second interval. |
| [Leviticus 13:6](https://spincyc.github.io/mythograph/bible.html#LEV/13:6) | 3055 · next inspection | The declaration depends on what the priest sees. Washing clothes is part of the prescription. |
| [Acts 28:11](https://spincyc.github.io/mythograph/bible.html#ACT/28:11) | 32622 · after three months | The ship has wintered on the island. The party sails. |
| [Acts 28:16](https://spincyc.github.io/mythograph/bible.html#ACT/28:16) | 32627 · Rome | Paul has permission to live separately with a soldier guarding him. |

Select Tiboulen and Rome together. In one scene the man has escaped and still has water on every side. In the other he has arrived in a city and still has a guard. At If the prison’s own arrangements for moving the dead carry Dantès across its boundary. His freedom depends on the error surviving just long enough. The narrator’s fourteen years run from arrest. Counting to the minute from the chamber scene would undo that distinction.

The word *quarantines* opens a question about enforced separation. Leviticus supplies a conditional ritual rule. Show its two decision points as hollow diamonds. A diagram that scheduled an automatic exit on day seven would erase the middle verse. An illustrated patient passing both inspections would turn a prescription into a case history. The three months in Acts belong on a voyage row. The verse gives no quarantine order.

## Starter comparisons

* [Gulliver’s Travels](../expansion-v3/gulliver.json), [Swift IV.X–XI](https://www.gutenberg.org/cache/epub/829/pg829.txt). Resolve events `verdict` at 8926–8946, `canoe` at 9017–9021 and `exile` at 9065–9073. Track pressure to leave, means and actual departure. Preserve February 15, 1714–15 at nine in the morning as one printed label.
* [Robinson Crusoe](../expansion-v4/robinson-crusoe.json), [Defoe XIX](https://www.gutenberg.org/cache/epub/521/pg521.txt), `release` at 9279–9285. Crusoe calls the departure a second deliverance from captivity. Keep his reported duration alongside the December 19, 1686 date he attributes to the ship. The narrator’s phrase supplies no jailer.

## Rendering and verification

Use parallel rows for authority, means, movement and residual custody. Read each work left to right on its own clock. A missing decision leaves an empty cell with a textual explanation. Selecting any observation opens its source without joining calendars. The two starters remain local research references. Only the nine resolved live targets go into the atlas payload.

The Python selfCheck requires jsonschema. Set ISLANDS_DIR to the directory containing 1727.txt, 1184.txt, 829.txt and 521.txt to replay the external files. File hashes use raw bytes. Passage hashes join the inclusive UTF-8 lines of each listed range in order using LF with no terminal separator. No French or Greek collation was undertaken.

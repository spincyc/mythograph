# Thucydides | The winter between two books

[Starter and executable checks](thucydides.json) · [Crawley, Project Gutenberg 7142](https://www.gutenberg.org/cache/epub/7142/pg7142.txt) · [Edition record](https://www.gutenberg.org/ebooks/7142)

At the end of Book V the Melians surrender. Open Book VI and the Athenians resolve to sail to Sicily. An independently coloured band for each book would hide the link between these events. They belong to the same winter. The caption at lines 12376–12377 anticipates year seventeen, but year sixteen only ends at 12536–12538.

The reading index covers all eight books and 26 chapters of the April 2026 English text. Count raw lines from one including the header. The JSON preserves the chapter XI caption as printed at 7002–7003, with the year number missing. The 54 anchors distinguish claims in the translation from the bracketed ending. No separate Greek witness was collated. Thucydides himself describes reconstruction of speeches and disagreements among observers at 521–536. A primary reference here verifies what the translation attributes to a speaker.

## Plate 1 · A war reckoned by seasons

Draw a pair of cells per war year with a separate strip for reading order. Start Book I in an undated prologue. At 3049–3064 the narrator announces the scheme and locates the Theban entry into Plataea in early spring. Open the first summer there. Display a short crease for the transition into winter where lines carry both seasons. At 5630 winter approaches, and 5641 confirms the season. Preserve that uncertainty at the boundary. At 14975 the opening spring takes the first slot of year nineteen.

| Focus | Reading lines | What follows the cursor |
|---|---|---|
| Treaty | 10717–10727, 10798–10801 | Ten summers and ten winters close the first war. Year eleven begins after the alliance. |
| Retrospect | 10813–10852 | The twenty-seven-year reckoning includes the treaty interval. Retain this as a statement about the whole. |
| Sicily | 12351–12363, 12380–12388, 12536–12555 | Move across the book break within winter sixteen. Advance to summer seventeen for the vote. |
| Letter | 14784–14799, 14808–14816 | Dispatch in summer eighteen and public reading in winter eighteen occupy different cells. |
| Ephesus | 18820–18833 | End on summer twenty-one. Give the bracketed forecast a margin note. No winter narrative survives here. |

Step through the 41 cues with the arrow keys. Toggle the chapter strip without moving the selected passage. Season labels show when the narrative takes up an event. The retrospective prisoner account at 16543–16559 spans a much longer duration than its position before the close of summer nineteen might suggest.

## Plate 2 · Whom did the retreat count?

Open the [Minard fixture](../diagrams-v3/minard.json) in sequence mode. Each of the 23 rows supplies a single observation. Group people and boats separately. Use crossbars, hatched estimates and arrows on bounds. Break the ribbon when the counted group changes. The unfilled space between observations exposes what the historian cannot supply.

| Passage | Display | Scope test |
|---|---|---|
| 12540–12555, 12910–12925, 13288–13329 | 60 ships approved, at least 100 galleys advised, 134 reviewed | The 100 Athenian vessels at the review include 40 troopships. Keep the two Rhodian fifty-oars outside 134. |
| 14914–14927, 15485–15496 | Ten ships dispatched at the solstice, about 73 in the later reinforcement | Do not assume disjoint contingents. The nearly 5,000 heavy infantry belong to the new arrival. |
| 15595–15613 | Deaths unknown at Epipolae | Survivors also abandon equipment. |
| 15755–15778, 15933–15944, 16201–16216 | 86 ships put out in one engagement, 18 taken, about 110 manned for a later attempt, about 60 judged usable afterward | The 110 include unsound vessels. Subtraction cannot establish 50 ships sunk. |
| 16275–16289, 16346–16358, 16447–16458 | At least 40,000 on the march, 6,000 surrender with Demosthenes | Track the rear division separately. |
| 16475–16519, 16543–16559 | About 300 get through and are caught. At least 7,000 prisoners taken overall | Private captures and escapes complicate the total. Neither 33,000 deaths nor 13,000 prisoners follows. |

Use the 17 [Pleiades](https://atlantides.org/downloads/pleiades/dumps/pleiades-places-latest.csv.gz) controls for a linked context inset. Keep contributor credits and [licence](https://creativecommons.org/licenses/by/4.0/) with it. Select Piraeus, Corcyra, Rhegium and Syracuse to open the corresponding passages. The [Assinarus record](https://pleiades.stoa.org/places/462105) identifies a river. Leave the crossing unpinned.

## Plate 3 · When information arrives

Lay out sender, relay, recipient and response in four columns. Show an empty cell wherever transmission is missing. At Plataea, switch between the alleged oath at 3151–3157 and its denial at 3158–3160. Both branches lead to the same reported execution of 180 prisoners. At Mitylene the first order actually reaches Paches before the reversal arrives, and the punishment of another group still follows (6234–6256).

Trace the report of Egestaean resources from 12540–12547 to the scouts at 13349–13373. Sixty talents brought to Athens and thirty obtainable later answer different questions. The repeated display of borrowed plate explains why separate demonstrations of wealth can mislead. At 16230–16256 a false warning buys time for the roads to be blocked. Compare Nicias sending a horseman to verify a surrender at 16460–16471 with Athens doubting even escaped soldiers at 16584–16592.

Toggle the cast overlay to distinguish patronymics, friendship, colleagues and surrender. Pericles fears the consequences of his friendship with Archidamus (3312–3318). The graph connects Archidamus to his father and son (3986–3992, 7031–7034). The appointments around Nicias change at 12548–12550, 14559–14563 and 14914–14927. Show these edges only in their cited contexts.

Run from the repository root. Optionally point `THUCYDIDES_TEXT` at the exact raw download to check its digest, headings and seasonal markers.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v5/thucydides.json"))["selfCheck"])'
```

# Le Morte d’Arthur | How many sat together?

[Data and controls](malory.json) · [Volume I, Gutenberg 1251](https://www.gutenberg.org/cache/epub/1251/pg1251.txt) · [Volume II, Gutenberg 1252](https://www.gutenberg.org/cache/epub/1252/pg1252.txt)

When Arthur counts his questers he finds 150 knights (II 8541–8544). The closing passage remembers 140 when the fellowship was whole (II 17332–17334). A reader watching the company scatter at Vagon might take the difference for a death toll. The figures describe two claims to completeness. Keep both and let the reader compare them with the later report of losses exceeding half (II 11951–11954).

## Find a passage even when the numbers repeat

I and II here identify the Gutenberg files. Count raw lines from one in each, including headers. Pollard describes modernized spelling, silent corrections and reliance on Sommer’s reprint of Caxton (I 894–909). The narrative, its rubrics and its closing matter are distinct voices. No separate consultation of the manuscript, early prints or the French books cited by the narrator underlies these readings.

The index records all 21 books with 503 body headings. The preface counts 507 (I 1028–1064). Books I, IV, VII and IX each have one fewer heading than promised. Use ordinal position for joins, retaining the printed numeral for display.

| ID | File and line | Printed numeral |
|---|---|---|
| b09-c38 | I 14279 | XXVIII |
| b09-c39 | I 14356 | XIX |
| b10-c30 | II 2652 | XXI |
| b12-c08 | II 7795 | VIlI, including a lowercase l |

Keep the shield question at I 14600–14605 adjacent to Tristram’s reply at II 882–889. Neither the intervening glossary nor the new table of contents advances story time. The 74 selected anchors cover every book.

## Plate 1 · A household under two names

Build a layered genealogy from 28 people and 34 typed edges. Filter marriage, descent, fosterage and office separately. The household of Ector takes in Arthur (I 1210–1228). Ector de Maris rides on the quest (II 10095–10104). Keep two nodes. At Carlion the king fathers Mordred without knowing his visitor is his maternal sister (I 2163–2174). Her four earlier sons reappear together at the burial (I 3061–3066). Selecting Beaumains reveals Gareth’s parentage to his confidants while Arthur and Gawaine still lack that knowledge (I 8275–8284).

Add a seat register. Leodegrance sends 100 knights. Merlin adds 28 and the text mentions two vacancies (I 3520–3533, 3547–3558). Against 150 that leaves twenty unexplained if the counts refer to a single seating. Leave the discrepancy visible. On the rescue at Carlisle, highlight the edge from the man who knighted Gareth to the younger man he unwittingly kills (I 8260–8264, II 15470–15481).

## Plate 2 · Who came back from Sarras?

Use five horizontal lanes. Advance by passage order, linking the preview at II 8109–8116 to Galahad’s seating at 8302–8311. Keep the Pentecost vigil between the two tellings. The vow at 8454–8462 allows longer than a year and a day. After Vagon (8556–8566), advance each lane independently.

* Gawaine reaches Michaelmas dissatisfied. Bors finds Percivale on shipboard. Galahad then joins them (10095–10104, 10943–10966, 11045–11063).
* Percivale’s sister asks for her body to travel separately (11605–11626). The father and son share another half-year aboard ship, with island adventures omitted (11723–11738). Separate them again on Monday (11747–11762).
* Launcelot wakes at Carbonek on day 25 and returns to Camelot (11855–11874, 11951–11959). The three companions reach Carbonek in another episode (12027–12042). They find the sister’s ship at Sarras (12198–12206). After two burials Bors returns and joins Launcelot in supplying the accounts stored at Salisbury (12290–12318).

Allow a keyboard step to the next shared episode. Use dashed connectors for omitted travel and list private durations beside the lane. Leave Vagon, Carbonek and Sarras unpinned.

## Plate 3 · An absent king and a forged vacancy

Follow Gawaine from doubt to an account repeated by Arthur (II 15533–15552, 15562–15577). At Cardiff Arthur delegates authority to Mordred (16187–16196). Switch to the forged death report and follow coronation at Canterbury, proposal at Winchester and Guenever’s escape to London (16501–16517). Arthur lands alive at Dover (16582–16591). The prophecy beside Salisbury (I 3091–3094), the archive and the Monday encounter after Trinity Sunday (II 16665–16678) need three separate marks.

Toggle the hermit’s uncertainty, Bedivere’s identification and the reported hope of return (16904–16920, 16935–16940, 16949–16954). The boat vanishes from view before any arrival in Avilion (16877–16895). Further switches compare seven companions in the heading with eight in the procession (17166–17191), then the incompatible English and French endings reported at 17322–17330.

The ten [GeoNames](https://download.geonames.org/export/dump/cities1000.zip) town controls carry [CC BY attribution](https://creativecommons.org/licenses/by/4.0/). Winchester as Camelot is a textual identification (I 3468, II 12946–12948). The claim that the down beside Salisbury lies near the sea requires a schematic location. Never snap it to a town centre.

Run from the repository root. Set `MALORY_TEXT` to a directory containing the raw `pg1251.txt` and `pg1252.txt` for optional hash and numeral checks.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v5/malory.json"))["selfCheck"])'
```

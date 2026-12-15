# Who inherits the Land?

**Spoilers through The Last Dark.** Begin with Thomas’s children. Roger belongs to the broken marriage with Joan. Elena is the daughter of Lena, whom Thomas raped. Selecting Thomas in the descent view reveals two branches. Selecting the household view restores Triock as foster father and keeps the assault visible without drawing a partnership between Thomas and Lena. The half-sibling connection is a deduction from parentage. It says nothing about contact between the children.

## Six ways to read the graph

| Preset | Reader action | Expected result |
|---|---|---|
| homes | Advance from the first volume to the second | Reveal Elena. Keep Roger’s maternal grandparents as one household. Their care of Roger appears in volume four. |
| descent | Follow Berek to Kevin | Four cards, three parent edges. Hide inferred links to see the limits of the intermediate reconstruction. |
| lords | Compare Elena and Hile Troy | The Council and Warward have separate leaders. Service after death confers no title. |
| craft | Trace Vain backward and forward | The Demondim’s creations branch. Vain and Findail contribute to the Staff Linden shapes. No parent arrows belong here. |
| riders | Pause at Reunion and then pass Earthblood | Retire the older rider’s appearance as Thomas. Roger wears that guise. Jeremiah is physically present under the croyel’s control. |
| heirs | Follow Anele’s gift | Sunder and Hollian are his parents. Power passing to Jeremiah and his later recovery of communication are separate events. Jump between `tc-anele` and `tc-bones`. |

The [author’s recap](https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf) at PDF pages 2–4 and 7–9 supplies the two households and the abduction. The [opening chapter](https://www.stephenrdonaldson.com/281776FatalRevenantChapter1a.pdf#page=2) gives Linden’s impression at Revelstone. Preserve that view in history even after the [later disclosure](https://en.wikipedia.org/wiki/Fatal_Revenant). In [Esmer’s account](https://www.stephenrdonaldson.com/FatalRevenantChapter2b7273ha.pdf#page=13), Kastenessen’s lore reaches the Dancers and Esmer. Cail has a parent edge. Kastenessen has a different relationship through power.

## Implementation

The companion JSON indexes 60 cards in five bands, 91 directed links, four household junctions and 11 reading gates. Pin card centres while filtering. Use text and line pattern together. Reserve solid descent lines for parent links, dotted lines for reconstruction and open diamonds for transfers. Offer a one-hop focus list for keyboard readers. Include each link’s evidence and witness locator. Reject future routes and labels in accessible text and search as well as on the canvas. Intersect the reading gate with the selected preset before collecting visible endpoints.

Wave 1 has no dedicated Covenant sketch. The household approach extends its separation of family and office. Exact route-name pointers connect 36 cards to 120 live route entries. Timeline jumps locate nearby scenes. They cannot establish kinship or unlock spoilers. The phase sheet’s second visit locates Elena. No Earth-to-Land conversion is required.

Only the author’s linked material was checked directly as primary evidence. The retrospective is a later account of earlier books. The ten complete copyrighted volumes were unavailable for collation. The JSON identifies secondary plot summaries and search excerpts for details including Galt, the Old Lords and the ending. Reading gates and geometry are editorial. The [author’s interview](https://www.stephenrdonaldson.com/fromtheauthor/gi_view.php?Month=05&NewWindow=yes&Year=2010) leaves the overlap of Berek and Kevin unresolved.

Run from repository root.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/companions-v3/lineages/covenant-genealogy.json"))["selfCheck"])'
```

The check resolves route pointers and timeline IDs, tests card clearance, and rejects early paternity, biological inheritance of magical power, a stale apparition, a fabricated union, a misplaced route and adoption substituted for the descent view.

# Homer | Two counts at the muster, two times at the hearth

Select Elephenor in the Catalogue of Ships. The fleet gains ten ships when you move from the [Greek Iliad](https://github.com/PerseusDL/canonical-greekLit/blob/daa9bbe6fd77ade271b9fd90838dddd1edb6ea55/data/tlg0012/tlg001/tlg0012.tlg001.perseus-grc2.xml) to [Butler](https://www.gutenberg.org/cache/epub/2199/pg2199.txt). Keep the same contingent selected. Its captain and Euboean places are still there. The difference lies in the number attached to the ships at 2.545 and English line 1124.

[Evidence, ranges and replay](homer.json) · [Baseline 8e5e1cc](https://github.com/spincyc/mythograph/tree/8e5e1ccf4c69729922f7f3328c3ff97ae81150cf)

## The muster

The 29 rows divide *Iliad* 2.494–759 and Butler lines 1080–1324. These are Achaean contingents. The preceding invocation, comparison of horses and warriors that follows, and later Trojan catalogue stay outside the sum. Each of the 46 commander occurrences and 187 homeland or landmark labels carries a Greek verse and a Butler line. A place repeated in two commands retains both occurrences. Use the row ID and zero-based position within the appropriate array.

| Read | Greek | PG 2199 | Implementation |
|---|---|---|---|
| Abantes | 2.536–545 | 1116–1124 | Greek 40, Butler 50. Show the two totals as independent results, 1,186 and 1,196. |
| Two Ajaxes | 2.527–535 and 557–558 | 1108–1114 and 1135–1136 | Index the Locrian and Salaminian commands separately. |
| Epeans | 2.615–624 | 1187–1194 | Four leaders each bring ten ships. Count forty once. |
| Cephallenians | 2.631–637 | 1202–1206 | Preserve the Greek ordering of Zacynthus and Samos. Butler reverses the pair. |
| A dead captain | 2.695–710 | 1262–1276 | Protesilaus precedes Podarces. The 40 ships belong to one succession. |
| An absent captain | 2.716–728 | 1283–1291 | Medon leads while Philoctetes is on Lemnos. Fifty oarsmen per vessel apply only here. |

For a companion to the [muster](https://spincyc.github.io/mythograph/#iliad-timeline?event=il-dream-muster), place commanders and territories in parallel columns. Let the count determine bar length on a shared scale from zero to 100. Show a split bar only on `ships-05`. No text assigns a universal crew size. A headcount inferred from the Boeotian complement alone would exceed the evidence.

## Where the eye stops and time moves

On the [shield](https://spincyc.github.io/mythograph/#iliad-timeline?event=il-achilles-shield), let the reader move through twelve passages from the frame to Oceanus (*Iliad* 18.478–608, PG 10911–11037). The bright circuit has three layers and the shield has five thicknesses. Neither count specifies the number of pictures. The two cities come together in the introductory phrase at 18.490. Keep the wedding and dispute in the first city and the siege in the second. The water on the rim has a specified position. The relative sizes of the dancing ground and cattle herd would be decisions by the illustrator.

In the [Greek Odyssey](https://github.com/PerseusDL/canonical-greekLit/blob/daa9bbe6fd77ade271b9fd90838dddd1edb6ea55/data/tlg0012/tlg002/tlg0012.tlg002.perseus-grc2.xml), a hand on a scar opens a history of naming and hunting. [Butler](https://www.gutenberg.org/cache/epub/1727/pg1727.txt) reaches the recognition at line 8700. Follow the infant’s name, the visit to Autolycus, [the wound](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-boar-scar) and the young man’s report to his parents. The [foot falls into the bath](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-day39-scar) only after all this, at 8761–8764. The six close readings cover 19.392–469. Butler line 8756 includes the return and its reception, so the two descriptive ranges touch on that line. The main scene partition gives each line one owner.

## Filter the appearances

| Poem | Books | Scenes | Appearance records | Retrospects | Descriptions |
|---|---|---|---|---|---|
| Iliad | 24 | 508 | 38 | 243 | 61 |
| Odyssey | 24 | 380 | 36 | 216 | 67 |

The disguise filter starts with 45 appearances and two voice impersonations. The additional records distinguish ten comparisons, nine transformations, two concealments, two constructed doubles, three recollections and one continuation. Each entry has directly inspected Greek verse cues. Use separate IDs even where a line names two gods or several forms.

- Read the diversion in *Iliad* 21.600 beside 22.227. Apollo draws Achilles away as Agenor, then Minerva approaches Hector as his brother. The PG entries begin at 12470 and 12699.
- In *Odyssey* 4.456–458, six transformations of Proteus occupy three Greek verses and three English lines. Four forms start on PG 1926. A unique index on line alone loses three.
- Noemon’s uncertainty about Mentor at 4.653–656 (2096–2099) belongs to the report. Do not create another departure. The general warning about gods as strangers at 17.484–487 (7866 onward) supplies no individual visitor.

Retrospects include prior lives, lineage episodes, songs, testimony, embedded reports and fabricated accounts. The 25 records tagged `cover` flag assumed identities or deceptive stories for review. Other reports also require judgment. Keep the voyage narrative nested in the Phaeacian performance, with a return to the audience at PG 5064. The broad ekphrasis index includes crafted objects, spaces, landscapes and visions. Isolated patronymics, passing epithets and every grammatical reference to the past are outside this scene-level definition. Completeness applies to the reading partition. Classification of brief allusions remains open to review.

## How to read a locator

Use the one-based physical line of the complete Gutenberg file, preserving front matter in the numbering. Each book begins after its heading and synopsis and ends at the last body line. Interior blank lines stay with the preceding scene. This partitions 14,251 *Iliad* lines and 10,207 *Odyssey* lines. The English hooks in `live` resolve against existing timeline event IDs. Only the links are proposed.

The [Perseus Digital Library](https://www.perseus.tufts.edu/) at Tufts provides the Greek TEI and revised Butler [Iliad](https://github.com/PerseusDL/canonical-greekLit/blob/daa9bbe6fd77ade271b9fd90838dddd1edb6ea55/data/tlg0012/tlg001/tlg0012.tlg001.perseus-eng4.xml) and [Odyssey](https://github.com/PerseusDL/canonical-greekLit/blob/daa9bbe6fd77ade271b9fd90838dddd1edb6ea55/data/tlg0012/tlg002/tlg0012.tlg002.perseus-eng4.xml) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The JSON identifies the individual editions and fixed revisions. No modified TEI is distributed.

Count the numbered Greek line elements. The Iliad has 15,687 and the Odyssey 12,107. Missing numbers are *Iliad* 9.458–461, 11.543 and 14.269, plus *Odyssey* 10.456, 16.101 and 23.49. These are observations about the files. The *Iliad* explicitly annotates the first omission. Never generate a citation by counting forward from the first element.

For every scene and motif, `search` suggests a Greek lookup window near the **opening line**. The bridge normalizes selected Latin and Greek names, finds five-word runs unique within each Butler version of the book and takes a longest chain increasing in both texts. The revised Butler line milestones around neighboring runs bound the window. Duplicate milestones widen the window and missing endpoints move outward. The algorithm does not infer an exact verse-by-verse translation. Cite the direct `verses`, `catalogue` and `panels` references separately.

## Replay the witnesses

The default offline check verifies partitions, pinned records, live joins, both fleet totals and sixteen deliberate failures. Review the embedded code before use. Run from the repository root.

```sh
python3 -c 'import json; exec(json.load(open("research/scenes-v2/homer.json"))["selfCheck"])'
```

To recheck the six source files, save each `sources[].url` unchanged as its `file` in a single directory. Set `MYTHOGRAPH_HOMER_DIR` to that directory for the same command. This pass verifies byte hashes, reads one Greek and two English editions per poem, regenerates the search windows, and checks every PG anchor and catalogue count. It checks the presence of the paired Greek name references. Their interpretation and the translation of place names still require editorial review.

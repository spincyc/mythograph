# Dune · Imperial time, desert crossings and the lives of memory

**Spoilers through Chapterhouse.** Select an event on the timeline and ask what survives the next discontinuity. A date can survive a change of dynasty. A memory can survive a death. The two require different kinds of evidence.

[The scene ledger](dune.json) joins all 52 live timeline events to six volumes. Use `order` for the atlas reading sequence. Its first three historical events are learned in the back matter. The 23 calendar rows and 12 distance measurements can focus nearby events even when the passage precedes that event. Use the locator for the actual scene.

## A calendar that shows its witnesses

Start at the Guild monopoly. The dated BG notation counts down through the Butlerian Jihad and Corrin. Leave the epoch unnumbered. In the [opening epigraph](https://penguinrandomhouselibrary.com/book/?isbn=9780441172719), Irulan associates Paul’s birth with Shaddam’s 57th year. [Appendix IV](https://www.tip.dhappy.org/old/text/Frank%20Herbert%20-%20Dune.html) gives Shaddam’s birth in 10,134 and accession in 10,156. Counting inclusively gives 10,190 or 10,212. Neither leaves fifteen years on Caladan before the atlas transfer in 10,191. Show both calculations as disputed and retain the live circa 10,175 as a separate estimate. The Baron’s death in 10,193 and the Regency in Irulan’s name in 10,196 also need separate markers.

| Reading point | Clock to show | Change of identity to inspect |
|---|---|---|
| [Dune Messiah](https://penguinrandomhouselibrary.com/book/?isbn=9780593098233) | Bronso measures the Jihad’s main drive at twelve standard years. | Follow Hayt from gift to recovery. Chani’s proposed return remains hypothetical. |
| [Children](https://penguinrandomhouselibrary.com/book/?isbn=9780593098240) | Nine years since Paul walked away. | Compare Stilgar’s bedside assessment of prenatal memory with Alia’s later possession. |
| [God Emperor](https://penguinrandomhouselibrary.com/book/?isbn=9780593098257) | About 3,500 years of rule. Benotto’s presentation belongs to a later frame. | Follow one continuing Leto and a changing succession of Duncans. |
| [Heretics](https://penguinrandomhouselibrary.com/book/?isbn=9780593098264) | About 1,500 years since Leto’s death. | Schwangyu counts twelve within this project. The child’s apparent age happens to be similar. |
| [Chapterhouse](https://penguinrandomhouselibrary.com/book/?isbn=9780593098271) | After Rakis. Leave the absolute date open. | Odrade’s father supplied the cells for the new Teg. Recovery of memories occurs later. |

## A journey measured in calls

Open the Arrakis panel at Habbanya Ridge and pair it with Cave of Birds as one camping stop. In Book III, after Stilgar names the camp, Paul expects at least ten days and nights beyond the ridge. Twenty planned thumpers imply at most two calls per cycle on average across that projected journey. A rider can change makers at exhaustion. Paul expects exceptional endurance from this one. Draw an open route with an elapsed-time bracket and suppress the distance counter.

The earlier harvester scene supplies a trap for a speed calculator. The aircraft reports its position about three kilometres from the crawler while the worm has an estimated 25 minutes to contact. Dividing those numbers assigns the aircraft’s position to the worm. Similarly the large maker’s territory measures area. Keep all 17 map controls in the coordinate systems of their respective sheets. The polar panel compresses the south and the later insets have independent scales.

## A family tree with a memory overlay

The 32 relations distinguish kinship, bodily succession, recollection, inherited voices and voluntary sharing. Use only `parent` for descent. A ghola link points from a source person toward a different body. A recall link points back. Keep the graph directed and allow this two-edge cycle. The Lampadas relay passes through Lucilla to Rebecca without creating a family relationship. Fourteen local identifiers include concepts, roles and unrealized possibilities. Keep them outside the 17 live genealogy nodes.

## Evidence limits and regression tests

Publisher excerpts from all six books were inspected in part. The descriptions above those excerpts provide secondary elapsed-time estimates for Books III–V. Selected passages from the unofficial first-novel transcription support the appendix and riding observations, pending edition collation. Later plot transitions carry separate synopsis citations in the JSON. The atlas spine is editorial. No complete licensed series, page alignment or token offsets were available.

Run the embedded Python check from the repository root. It resolves map controls, genealogy IDs and timeline locators, then requires twelve targeted mutations to fail, including a fabricated final year, fixed ride distance, false restoration and promoted synopsis evidence.

# The Last Man | Who is left to read?

Spoilers through the final boat. The [dossier](last-man.json) uses [Mary Shelley, Project Gutenberg 18247](https://www.gutenberg.org/cache/epub/18247/pg18247.txt), updated 12 October 2026. The title page names Henry Colburn and 1826. The electronic text was inspected directly. No separate print witness was collated.

The contents at lines 46–47 and the body at 1617 and 2139 both print Chapter IV twice. Preserve both occurrences. The physical ordinals `v1c04` and `v1c05` lead respectively to Raymond’s visit and Lionel’s reflection on love. The next heading is V. Across the three volumes the index contains 11, 9 and 10 chapters plus the introduction. Each unit has an independent digest and at least one of the 83 passage anchors.

## The procession

On the [Minard plate](../diagrams-v3/minard.json), use sequence spacing and print the quoted population beside each observation. Pin the departing company. Keep the earlier planning figures in the ledger.

| Lines | Observation | Rendering rule |
|---|---|---|
| 11636–11648 | Fewer than 2,000 expected | Preserve the strict upper bound. |
| 12157–12175 | Two-thirds ahead, Adrian’s division of 300 delayed | Resist reconstructing the total from the fraction. |
| 13666–13674 | Between 200 and 300 in the prophet’s faction | Retain a separate interval. |
| 13956–13969 | 1,400 at muster and about 50 French arrivals | Avoid inventing a reconciliation with the later departure. |
| 14412–14421 | 1,500 depart Versailles on 18 June | Start the survivor ribbon here. |
| 14691–14701 | 30 die in a week at Dijon. Fifty gather at the Jura. | Break the ribbon at Dijon. Give the deaths their own row. |
| 14971–14980 | Four remain near the Arveiron | Reveal Adrian, Lionel, Clara and Evelyn. |
| 15368–15378, 15556–15567 | Three leave after Evelyn’s burial and face the storm | Distinguish the loss at Como from the wreck. |
| 15838–15854 | Lionel finds himself alone in Ravenna | Count the surviving party. Leave the global claim attributed to Lionel. |

The family view explains who the four are. Lionel and Idris have three sons. Their unnamed middle child dies while Lionel is in Greece (7953–7961). Alfred dies before emigration (11869–11877). Clara, daughter of Perdita and Raymond, tends both boys. She and Evelyn are cousins. Keep the two Earls of Windsor on separate nodes.

## Two more plates

**Routes.** Compare the Athens landing with the later proposal to return there. At Venice the boat reaches open water, but Ravenna is the nearest named town after the wreck. The final voyage remains a plan. Modern locality controls come from [GeoNames cities1000](https://download.geonames.org/export/dump/cities1000.zip) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 27 matches include newspaper reports, correspondence and projected destinations. Leave the six uncertain or extended sites unpinned. The city of Como is a reference point for the villa ten miles away.

**Writing and reception.** Place the decipherer’s 1818 visit above Lionel’s account. Draw attention to the editor’s added connections at 215–230 and Lionel’s imagined readers at 16425–16450. The text supplies no physical chain connecting the finished book with the Sibylline fragments. The emigration proposal dates to autumn 2096. Lucy’s letter dated 30 December 2097 appears after the report of departure on 1 January 2098. The final 2100 inscription follows a rough calculation by the stars. Preserve each date’s basis.

## Replay

From the repository root, set `MYTHOGRAPH_PG_DIR` to the directory containing the pinned `18247.txt` and optionally `cities1000.txt`. Run `python3 -c 'import json;exec(json.load(open("research/expansion-v4/last-man.json"))["selfCheck"])'`. The offline run checks structure and ten failing mutations. The source replay adds the file digest, contents comparison, chapter ranges, passages, 35 graph edges and locality checks.

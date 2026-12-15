# Madame Bovary, a shutter, a closed cab and an open drawer

Spoilers through Berthe’s last move. The [dossier](madame-bovary.json) follows Eleanor Marx-Aveling’s English translation in [Project Gutenberg 2413](https://www.gutenberg.org/cache/epub/2413/pg2413.txt), updated 13 October 2026. Its 35 chapters divide 9, 15 and 11 across the three parts. All 79 passage anchors use one-based inclusive raw lines. The edition hash includes the Gutenberg wrapper. Each chapter and cited scene has its own digest for replay. No French edition was collated.

## What reaches Charles?

Begin with the shutter at the Bertaux, lines 866–896. Rouault explains what the signal will mean and Charles waits for it. At the ball, 1798–1812, broken glass admits an image of the farm to Emma alone. In Yonville the narrator and Emma give different accounts of Berthe’s fall.

1. **The fall** uses the [blocking grammar](../diagrams-v3/blocking.json). Scrub from Emma’s shove, 4151–4169, to her explanation during Charles’s arrival, 4168–4178. The scenes overlap at the injury. Put the light on the child in the first view and on the incoming observer in the second. The narrated sequence supports an inference about what Charles missed. Preserve his access to the aftermath.
2. **The closed cab** follows 9189–9254 through three stops, directions, public sightings and the exit. Read each list in textual order. After the return from the hills the bystanders supply a cluster of sightings without a recoverable continuous path. The translation leaves the hand beneath the blind and the veiled passenger unnamed. Keep that framing. Compare the Paris plan at 2034–2040 and the postponed flight through Marseilles to Genoa at 7377–7392. Both routes belong in a separate layer for imagined travel.
3. **The household ledger** follows notes, cash and claims in separate rows. At 10309–10349 four notes total 4,000 francs, while the expected 2,000 in cash becomes 1,800 after a 200 deduction. Retain the switch to crowns at 10354–10356. The later 700 signed by Emma and the 700 attributed to Charles have different signers. The 8,000 demand, the plea for 3,000 and the sale remainder of 12.75 measure different things. Avoid a running balance.

Use the weekly journey as the join between the last two plates. A fourth bill comes on Thursday, the day Emma travels under cover of lessons. Only at 13169–13172 does the claim for six months’ tuition confirm that she never took a lesson.

## Geography and care

The 19 checks against [GeoNames cities1000](https://download.geonames.org/export/dump/cities1000.zip) use modern locality centres under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Treat Oyssel as a bearing toward modern Oissel-sur-Seine. Keep six names without coordinates. Tostes has a tempting match in Tôtes, but the spelling alone gives insufficient grounds for a pin. Yonville stays schematic. The stated 24 miles to Rouen and the 18-mile journey between Tostes and the Bertaux are narrative distances. They cannot triangulate an estate.

Pin Berthe in the household graph. Madame Rollet’s nursing ends at 3811. The alibi at 6157–6177 conflicts with both the return home and the direction of the path. Keep Homais’s requested godparent role separate from the four children he names at 3152–3158. The grandmother’s care is a later role, and the aunt’s branch remains unspecified. Reveal the factory and the decoration together at 13493–13504.

## Verification

From the repository root, set `MYTHOGRAPH_PG_DIR` to a directory containing the pinned `2413.txt` and optionally `cities1000.txt`. Run `python3 -c 'import json;exec(json.load(open("research/expansion-v4/madame-bovary.json"))["selfCheck"])'`. Without the directory it runs the offline checks and ten deliberately failing mutations.

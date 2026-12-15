# The Golden Ass | Who recognizes Lucius?

[Starter data and checks](golden-ass.json) · [Adlington, Gutenberg 1666](https://www.gutenberg.org/cache/epub/1666/pg1666.txt) · [Selection](../expansion-v3/ranking.md)

At midnight Lucius peers through a crack to watch Pamphiles become an owl (1960–1972). Thousands of lines later two brothers peer through a hole to watch an ass eat their supper (6185–6192). The spectator has become the spectacle. Let the reader carry the same Lucius card through both doors.

## Reading order and identity

Use raw one-based lines, including Gutenberg’s header. The full English text identifies itself as a reprint of the 1639 edition at lines 38–42. The JSON indexes all 48 chapter rubrics and 104 passages. The fifth of eleven sections bears only the title of the marriage story at 2639. Keep its printed title. Chapter 22 includes the four tasks and the return to the listening ass. The heading for Book VI follows at 3743. Latin section numbers have not been collated.

| Open at | Follow through | Reader action |
|---|---|---|
| The greeting at 859 | The alleged culprit at 3930 is Lucius Apuleius. The speaker still understands at 2051. | Keep one protagonist through changes of name, speech and body. Leave the author biography outside the graph. |
| The captive’s account at 2594–2598 | She dreams a pursuer kills her cousin and intended husband at 2616–2623. | Advance to the rescue before revealing his identity. A later report at 4576–4589 gives a different death in the hunt. |
| The new recruit at 4015–4020 | Hemes claims Theron as father. The ass recognizes Lepolemus behind the name Hemus at 4152–4157. | Retire the false identity. Suppress the asserted father when laying out generations. Show the marriage at 4195–4196. |
| Venus at 3501–3511 | Jupiter rules on the marriage at 3719–3726. Pleasure is born at 3735. | Preserve both positions on legitimacy. Mark Cupid’s paternity as inferred from the union. |
| The uneaten roses at 2071–2087 and 2111–2120 | Intervention, deliberate refusal and the mistaken laurel at 2164–2174 precede the garland at 6818–6832. | Change form only on consumption. End with the Roman office at 7184–7194. |

## Mapping the voices

Start at [Hypata](https://pleiades.stoa.org/places/540827). Open the robbers’ Thebes–Platea journey in its own panel. Lucius hears their account at the unnamed den. His arrival in [Corinth](https://pleiades.stoa.org/places/570182) at 6265–6266 follows travel by both land and sea. Leave the intervening course blank.

Preserve *Carthaginians* at line 6581 alongside the reference to the Saronic sea at 6582. The [Saronic port](https://pleiades.stoa.org/places/570347) fits the context better than [the Argolid namesake](https://pleiades.stoa.org/places/570346). The atlas treats this match as an inference. The soldier’s Rome assignment at 6137 precedes Lucius’s own arrival around 12 December at 7102–7103. The year remains open.

The [Pleiades extract](https://atlantides.org/downloads/pleiades/dumps/pleiades-places-latest.csv.gz) supplies eleven representative points and creator credits. Compare six modern towns from [GeoNames](https://download.geonames.org/export/dump/cities1000.zip). Both datasets use [CC BY](https://creativecommons.org/licenses/by/4.0/). Keep their markers independent, especially at Corinth. Neither set locates a fictional house or a precise shore.

## Three plates

1. **What does an ass cost?** Start with the seventeen pence at 4965–4967. Show the next asking price as an outline at twenty-four (5264–5267). The gardener pays fifty at 5633–5635. The brothers together pay eleven at 6136–6144. Annotate the inferred forty-four with the multiplier at 6215–6217. Keep the two bakers separate.
2. **Through a hole in the door** uses [Wave 17 blocking](../diagrams-v3/blocking.json). Cut from the owl to the brothers. Add Thiasus as a viewer when laughter draws him to the opening at 6192–6196. Move the meal into the parlour. Reveal his name only at 6236.
3. **The return fare** folds Psyches’ descent back on itself. Spend one halfpenny and one sop going in, then the other sop and halfpenny coming out (3653–3669). Open the box after she returns. Link the gates of Proserpina to Lucius’s account at 7032–7048 as a thematic echo. Respect his refusal to supply a complete ritual sequence.

## Verification

Run from the repository root. Set `MYTHOGRAPH_PG_DIR` to a directory containing `1666.txt` to replay the 104 passage digests. An optional matching `pleiades-places-latest.csv.gz` in that directory enables ancient point checks. The JSON also pins the extracted GeoNames file for independent comparison.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v4/golden-ass.json"))["selfCheck"])'
```

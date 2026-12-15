# Eight journeys, a missing chapter and four era labels

[Audit data and executable checks](bible-travels-and-citations-audit.json) · [Reader audit](comparisons-25-audit.md) · [Compared trees](https://github.com/spincyc/mythograph/compare/24e3dd9c56429f42f675ae4d0523153d3b307c4e...44e8bd58c057771bb9ca1416b1f7bb99342aa932)

**The eight journeys landed. The live concordance still excludes chapter 96.** No file under `tools/` changed. There is no `tools/lint-canon.js` in the audited tree. The new [canon tests](../../tests/canon-oracles.test.js) explicitly require that exclusion at lines 220–222. Update that assertion with the data.

## What the verses establish

I read the 104 distinct [Douay passages](../../data/bible/dra.txt) in stop order. All 25 source links point to their stage openings in the cited Git revision. The pinned text matches the local edition. The JSON pairs each occurrence with its one-based line and label. Repeated addresses carry distinct steps. Pins identify places at atlas resolution and remain **inferred** as locations for individual acts.

| Journey | Stops | Verses | Pins | Breaks | Reading control |
|---|---:|---:|---:|---:|---|
| Philip | 11 | 9 | 5 | 3 | Three ACT 8:40 steps. Use 6:7 for Jerusalem context and 8:26 for the desert road. Gaza remains a direction. |
| Peter | 14 | 13 | 7 | 1 | ACT 9:38 supplies Joppe for 9:39. The report in chapter 11 adds no second trip. Leave 12:17 open. |
| David | 23 | 22 | 11 | 0 | Ramatha and Najoth share one verse. Two notes need longer citations, below. |
| Noemi | 13 | 13 | 7 | 0 | RUT 1:2 supplies names for 1:1. The harvest notice at 1:22 dates the arrival in 1:19. |
| Mantle | 15 | 14 | 7 | 1 | Two cross together, one returns. This edition records two blows at 2KI 2:14. |
| Jonas | 9 | 9 | 3 | 1 | Distinguish JON 2:1 confinement from 3:3 city size. Keep 2:11 unplaced. |
| Nehemias | 20 | 9 | 2 | 1 | The valley gate recurs. NEH 12:38 supplies seven ordered labels to the second choir. |
| Judas | 19 | 15 | 3 | 0 | Keep Bosor twice and both 1MA 5:52 steps unplaced. Mount Sion gets a city proxy. |
| **Total** | **124** | **104** | **45** | **7** | **79 unplaced** |

**Primary · citation boundaries.** David’s step 15 describes Saul turning back. [1SA 23:26–28](../../data/bible/dra.txt#L7833-L7835) adds the messenger and withdrawal after the opposing slopes. Step 23 ends the pursuit too early in its citation. [1SA 27:2–4](../../data/bible/dra.txt#L7929-L7931) separates the departure, residence and report to Saul. Extend the notes’ references through verses 28 and 4 respectively. No extra movement is required.

## The fifth Melville row

I re-extracted the [Gutenberg HTML](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0096). Its file digest matches [Wave 24](../scenes-v2/moby-dick.json). Under each named chapter heading, join paragraph text with spaces, lowercase, extract `[a-z]+` and hash the UTF-8 tokens joined by single spaces. All five chapter hashes agree. The [live grid](../../data/moby-dick-concordance/geography.json) has 13,652 measured tokens. Adding the 1,842 verified in chapter 96 gives **15,494**. The current zero token field signals missing coverage. Only the revised row can report zero for gold, coin and both doubloon forms. Its zero-based white offset is 1012 and whale offsets are 552 and 772.

**Primary · adjacency.** Count only a white offset followed immediately by a whale offset. Chapters 36 and 133 yield 14 of 18 and 7 of 17 respectively. Qualify the white motif note. The new whale density is 86 / 15,494 × 1,000 ≈ 5.55. Refresh the scope, labels, denominator, stop, footer, scrubber and measured-zero preset together. Retain the four-chapter snapshot for historical comparisons.

The hierarchy and ledger changed independently. Starbuck’s portrait belongs to [26](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0026). Split the second hierarchy stop’s locator so his choice of Queequeg points to [27](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0027), matching the fifth stop. The separated ledger accounts retain the [300th](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0016) and [90th](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0018) agreements.

## Citation and engineering ledger

The six changes outside research cover **96 paths**, including 90 JSON files. The sidecar’s `files` binds every path to its Git blob. Each `refs` pair counts records and integer references, respectively. All 2,270 references in 813 records resolve inside their local source arrays. The arrays with additions retain their original prefixes.

* **fd00ef0** applies [Wave 15](../audit-v2/new-collections-audit.md) corrections. Aeneas, Dracula and Monte Cristo now use local widths 154.4, 156.5 and 97.1. The Troad drops its numeric bar. The [Iliad XX](https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0134:book=20) route stays on the plain. [Dracula XI](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap11) and [XII](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap12) distinguish delayed Carfax delivery from the October wire. Benno reports the abbey handoff. The coerced admission stays disputed. Unsupported Piranesi and Suttree counts stay unavailable.
* **Primary · shortened citation.** The new locator for `aen-jupiter-prophecy` ends at I.274. The note goes on to Romulus and limitless rule. Extend it through [I.279](https://www.thelatinlibrary.com/vergil/aen1.shtml) to include the naming in 276 and the promise in 279.
* **Secondary · remaining checks.** Of eight appended sheet URLs, three point to primary texts above. The [Bruno biography](https://plato.stanford.edu/archives/spr2023/entries/bruno/) supports the historical transition, but `ae-campo-stake` still gives a novel as primary historical evidence. Separate the two scopes. The [Vineland study](https://journals.uco.es/Esferas/article/download/13014/12512#page=12) supports the screening. Two SuperSummary requests returned 429 and the Montana transfer failed twice. Those three readings remain unverified. All eight URLs and access limits are in `sources`.
* **Inferred · review queue.** Among 106 explicitly primary records with references, 15 Between Two Fires samples and five Vineland actions link exclusively to Wikipedia, SuperSummary or PynchonWiki. Require edition-level support before treating their URLs as primary. The narrow host screen in `supportingOnly` cannot certify the other records. The 14 Wave 24 target lists intersect six changed sheet directories by exact ID. Shared targets alone establish no import.
* **f9cb80b** removes generic kin from cycle detection. In the Titus cone with the blood lens the Parents row still counts four including two aunts, and the foster sibling edge remains. Prefer a generation label. The [era subtitle fallback](../../atlas/render/genealogy.js#L4045-L4048) can display a later form in progressive mode. Houwha shows Hoa three eras early and Damaya shows Syenite one era early. Alistair’s disputed spelling and Sahra’s inferred alias lose their qualifiers. Filter by era and preserve certainty. Keep Arkady’s same-era pairing.
* **be41e5d** adds synchronous navigation for hydrated shelf items and revises browser counts to 26 genealogies and 58 timelines. **e968691** adds ten comparisons and updates validation. See the [reader audit](comparisons-25-audit.md). **4d52ba9** adds the journeys. **78a184b** exercises presets, comparisons and selected canonical examples. A passing example cannot detect all changes to a valid source index.

## Replay

Run from the audited checkout with Git history, Python assertions enabled and Node. The self-check compares local fixtures offline and rejects 27 mutations. External retrieval is separate. The dry run covered 228 sheets and 40,849 stops. All 34 Node tests below passed. Browser parity was reviewed as a diff.

```sh
python3 -c 'import json; exec(json.load(open("research/audit-v3/bible-travels-and-citations-audit.json"))["selfCheck"])'
node tools/check.js
node --test tests/bible-travels.test.js tests/canon-oracles.test.js tests/dynamic-visual-forms.test.js
```

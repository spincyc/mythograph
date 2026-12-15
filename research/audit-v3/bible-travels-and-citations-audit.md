# Eight journeys, five measured chapters and the limits of canon lint

[Audit data and executable checks](bible-travels-and-citations-audit.json) · [Reader audit](comparisons-25-audit.md) · [Compared trees](https://github.com/spincyc/mythograph/compare/24e3dd9c56429f42f675ae4d0523153d3b307c4e...ed492428a7c4a52be100d9e397063343caf0d34c)

**All eight routes match the Douay text and all five Melville rows match the chapter extracts.** Starting at `44e8bd5`, I extended the audit through `ed49242` after ten more engineering commits arrived. These added chapter 96 and [canon lint](../../tools/lint-canon.js). The clean lint result still permits six reproducible errors. The most consequential unresolved reading issues are a Virgil citation that stops too soon, two dates that collapse a year and four genealogy subtitles that reveal later names or drop uncertainty.

## What the verses establish

I read the 104 distinct [Douay passages](../../data/bible/dra.txt) in stop order. All 25 source links point to their stage openings in the cited Git revision. The pinned text matches the local edition. The JSON pairs each occurrence with its one-based line and label. Repeated addresses carry distinct steps. Pins identify places at atlas resolution and remain **inferred** as locations for individual acts.

| Journey | Stops | Verses | Pins | Breaks | Reading control |
|---|---:|---:|---:|---:|---|
| Philip | 11 | 9 | 5 | 3 | Three ACT 8:40 steps. Use 6:7 for Jerusalem context and 8:26 for the desert road. Gaza remains a direction. |
| Peter | 14 | 13 | 7 | 1 | ACT 9:38 supplies Joppe for 9:39. The report in chapter 11 adds no second trip. Leave 12:17 open. |
| David | 23 | 22 | 11 | 0 | Ramatha and Najoth share one verse. Two notes depend on supporting verses below. |
| Noemi | 13 | 13 | 7 | 0 | RUT 1:2 supplies names for 1:1. The harvest notice at 1:22 dates the arrival in 1:19. |
| Mantle | 15 | 14 | 7 | 1 | Two cross together, one returns. This edition records two blows at 2KI 2:14. |
| Jonas | 9 | 9 | 3 | 1 | Distinguish JON 2:1 confinement from 3:3 city size. Keep 2:11 unplaced. |
| Nehemias | 20 | 9 | 2 | 1 | The valley gate recurs. NEH 12:38 supplies seven ordered labels to the second choir. |
| Judas | 19 | 15 | 3 | 0 | Keep Bosor twice and both 1MA 5:52 steps unplaced. Mount Sion gets a city proxy. |
| **Total** | **124** | **104** | **45** | **7** | **79 unplaced** |

**Primary · citation boundaries.** David’s step 15 describes Saul turning back. [1SA 23:26–28](../../data/bible/dra.txt#L7833-L7835) adds the messenger and withdrawal after the opposing slopes. Step 23 uses a departure verse for the whole episode. [1SA 27:2–4](../../data/bible/dra.txt#L7929-L7931) separates the departure, residence and report to Saul. The [new oracles](../../tests/bible-v2-oracles.test.js) from `47217aa` check both endpoints in [supporting verses](../bible-v2/bible-new-travels.json). Expose these references alongside the stops. No extra movement is required.

Twelve stops cite more than one line in the research witness. The combined set contains **113 unique addresses**. I matched each supporting passage to the full line, including its book code. The six-suite tests also cover the 42 wilderness stations, six refuge cities, Esther 10:4 through 16:24, the Gospel lists and 150 Psalm openings. These distinguish 103 local headings, two acclamations and 45 passages without local titles.

## The fifth Melville row

I re-extracted the [Gutenberg HTML](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0096). Its file digest matches [Wave 24](../scenes-v2/moby-dick.json). Under each named chapter heading, join paragraph text with spaces, lowercase, extract `[a-z]+` and hash the UTF-8 tokens joined by single spaces. All five chapter hashes agree. In `f24c176` the [live grid](../../data/moby-dick-concordance/geography.json) grows from 13,652 to **15,494** tokens. Chapter 96 contributes 1,842 tokens from 13 body paragraphs. Its white offset is 1012, whale offsets are 552 and 772, and all four money terms have measured zeros. The scope, footer, scrubber, labels, stop and preset now agree. The [regression tests](../../tests/canon-oracles.test.js#L219-L238) check positions and density.

**Primary · adjacency.** Count only a white offset followed immediately by a whale offset. Chapters 36 and 133 yield 14 of 18 and 7 of 17 respectively. The revised note counts 49 white hits across the five chapters. Only 30 immediately precede whale. Whale density is 86 / 15,494 × 1,000 ≈ 5.55.

The hierarchy and ledger changed independently. Starbuck’s portrait belongs to [26](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0026). The revised second hierarchy stop correctly places his choice of Queequeg in [27](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0027), matching the fifth stop. The separated ledger accounts retain the [300th](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0016) and [90th](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0018) agreements.

## Citation and engineering ledger

The 16 engineering commits affect **167 paths**, including 145 data JSON files. The sidecar’s `files` binds every changed path to its Git blob. Each `refs` pair counts records and integer references. All 6,683 references in 1,923 records resolve inside their local source arrays. Source lists retain their earlier prefixes.

* **fd00ef0** applies [Wave 15](../audit-v2/new-collections-audit.md) corrections. Aeneas, Dracula and Monte Cristo now use local widths 154.4, 156.5 and 97.1. The Troad drops its numeric bar. The [Iliad XX](https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0134:book=20) route stays on the plain. [Dracula XI](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap11) and [XII](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap12) distinguish delayed Carfax delivery from the October wire. Benno reports the abbey handoff. The coerced admission stays disputed. Unsupported Piranesi and Suttree counts stay unavailable.
* **Primary · shortened citation.** The new locator for `aen-jupiter-prophecy` ends at I.274. The note goes on to Romulus and limitless rule. Extend it through [I.279](https://www.thelatinlibrary.com/vergil/aen1.shtml) to include the naming in 276 and the promise in 279.
* **Secondary · remaining checks.** Of the first eight appended sheet URLs, three point to primary texts above. The [Bruno biography](https://plato.stanford.edu/archives/spr2023/entries/bruno/) supports the historical transition, but `ae-campo-stake` still gives a novel as primary historical evidence. Separate the two scopes. The [Vineland study](https://journals.uco.es/Esferas/article/download/13014/12512#page=12) supports the screening. Two SuperSummary requests returned 429 and the Montana transfer failed twice. Those three readings remain unverified. All eight URLs and access limits are in `sources`.
* **Inferred · review queue.** Among 111 explicitly primary records with references, 15 Between Two Fires samples and five Vineland actions link exclusively to Wikipedia, SuperSummary or PynchonWiki. Require edition-level support before treating their URLs as primary. The narrow host screen in `supportingOnly` cannot certify the other records. The 14 Wave 24 target lists intersect 21 changed sheet directories by exact ID. Shared targets alone establish no import.
* **f9cb80b** removes generic kin from cycle detection. In the Titus cone with the blood lens the Parents row still counts four including two aunts, and the foster sibling edge remains. Prefer a generation label. The [era subtitle fallback](../../atlas/render/genealogy.js#L4045-L4048) can display a later form in progressive mode. Houwha shows Hoa three eras early and Damaya shows Syenite one era early. Alistair’s disputed spelling and Sahra’s inferred alias lose their qualifiers. Filter by era and preserve certainty. Keep Arkady’s same-era pairing.
* **be41e5d** adds synchronous navigation for hydrated shelf items and revises browser counts to 26 genealogies and 58 timelines. **e968691** adds ten comparisons and updates validation. See the [reader audit](comparisons-25-audit.md). **4d52ba9** adds the journeys. **78a184b** exercises presets, comparisons and selected canonical examples. A passing example cannot detect all changes to a valid source index.

## Second set of engineering changes

**Source coverage.** Across the ten new commits, 65 files gain 770 source slots with 325 distinct URLs. Of these slots, 500 are selected by row-level `refs`. The remaining 270 are sheet-level bibliography across 18 files. This distinction matters when using a page to support one specific claim. In `69ab920` the [citation registry](../../data/citations.json) independently grows from 128 to 325 records. All 197 new primary labels match their destination book, chapter, canto or page. The check verifies 48 Woolf pages, 52 Dante cantos, 30 Homer books, 12 Virgil books and 55 Melville destinations.

I fetched 26 underlying pages. **308 of 308 distinct Gutenberg fragments** resolve by ID or named anchor in nine HTML editions. The ten Chinese Wikisource chapter titles match the requested numbers. The remaining requests cover two Digital Dante pages, two Mason–Dixon survey markers, the Hobb publisher record, a *Senlin Ascends* entry and [Westeros](https://www.westeros.org/Citadel/SSM/Entry/2787). Westeros returned 403. The sidecar records HTTP results and file hashes. These tests establish destinations. They cannot establish every claim in the prose.

**Inferred and secondary limits.** Keep the Wall schematic, the Mason–Dixon right-panel scale local and the two survey stones unsuitable for measuring a bearing. Earthsea now distinguishes the East Port landing from its Gont Port proxy. The railhead is a disembarkation point outside Babel Central. In Fitz’s account memory starts at the handover. The publisher and catalogue pages supply context, with no independent verification here of every scene. These distinctions should survive later conversions to coordinates.

**Timeline changes.** Between the two audit snapshots, 12 timelines retain 582 events in the same order. The only event fields changed are references (84), locators (368) and notes (340). See `timelineDiff` for each count. In `2de4161` the seven epic timelines retain coordinates, certainty, calendar fields and references. Keep the Broken Earth recap and Expanse plot guide secondary and the conflicting First Law accounts disputed. Dante’s revised crucifixion entry keeps 34 CE inferred. It depends on connecting the quake in Inferno XII.37–45 to the bridge anniversary in XXI.112–114. The following corrections concern the new Homer locators in `f24c176` and inherited chronology or direction claims beside new sources. Line numbers include each Gutenberg text file’s header.

| Evidence | Event | Reading and recommended correction |
|---|---|---|
| Primary | `od-orestes-menelaus` | [Butler Odyssey](https://www.gutenberg.org/cache/epub/1727/pg1727.txt) line 1375 sets up the plot. Cite 1378–1382 for the eighth year and same-day return. |
| Primary | `od-day29-31-storm` | Add 2495–2497 for the day 18 land sighting. At 2499 Neptune sees Odysseus. |
| Primary | `il-hector-dragged` | Add [Butler Iliad](https://www.gutenberg.org/cache/epub/2199/pg2199.txt) 13866–13867 and 14225–14229 for the twelfth dawn and Hermes’ count. |
| Primary | `il-priam-ransom` | The list stops at 14440. Add 14454–14465 for the funeral schedule and Achilles’ assent. |
| Disputed | `aen-anchises-dies`, `aen-sicily-games` | Both display canonical Year 7. [Dryden](https://www.gutenberg.org/cache/epub/228/pg228.txt) 4494–4499 marks a full year since burial. Lines 1192 and 5274 each reckon seven years of wandering. Preserve the anniversary and flag the reconstructed years. |
| Inferred | `md-gam7-bachelor` | Omit the westward heading. [Chapter 115](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0115) gives outward travel. Chapters 119 and 123 point eastward. The later compass problem in 124 cannot supply this bearing. |

**Tooling.** `8d7ca97` carries both explicit hatch opt-outs through compilation. An in-memory survey fixture checks civic, cemetery and district geometry plus SVG, including omitted defaults. Canvas consumes that shared geometry. `3ea8b99` adjusts contrast in three styles and changes the recursive liaison dash to 14 and 5. Both focused style tests pass. For `f1b0f6a`, `71a08ac` and `ed49242` see the [navigation audit](comparisons-25-audit.md) on comparison controls, the 132 stops and the six revised prompts.

## What canon lint misses

The CLI added in `a77809f` passes all 228 sheets. On the same corpus an offset of 1842 in chapter 96 correctly triggers one error. Each of the following isolated changes gets zero errors. These are test mutations. No such damage was found in the shipped records.

| Check | Undetected changes | Additional guard |
|---|---|---|
| Chapter 96 | Move white to 1013 or replace the digest with 64 zeros | Compare full vectors and digest to an independent extraction. |
| Iliad ledger | Replace the predecessor of `e5-loan` with a missing ID | Require an earlier entry in the same chain. All 36 entries across four ledgers pass the ordering and existence check. |
| Guided tour t01 | Spell `event` as `evnet` on r03 or set r04 depth to `oops` | Share the [field allowlist and value checks](../../tests/tours.test.js#L141-L207). |
| Dalloway mandala | Change step 930 to 930.5 | Require integer steps aligned to the scrubber. |

## Replay

Run from the audited checkout with Git history, Python assertions enabled and Node. The offline self-check compares local fixtures and rejects 34 mutations. External retrieval is separate. The dry run covered 228 sheets and 40,849 stops. All 53 tests in the seven files below passed, as did the two focused style tests. Canvas and browser parity were reviewed by diff for this dossier.

```sh
python3 -c 'import json; exec(json.load(open("research/audit-v3/bible-travels-and-citations-audit.json"))["selfCheck"])'
node tools/check.js
node tools/lint-canon.js
node --test tests/bible-travels.test.js tests/bible-v2-oracles.test.js tests/canon-oracles.test.js tests/compare-navigation.test.js tests/dynamic-visual-forms.test.js tests/lint-canon.test.js tests/tours.test.js
node --test --test-name-pattern='ordinary text and essential marks|genealogy and timeline relations retain' tests/styles.test.js
```

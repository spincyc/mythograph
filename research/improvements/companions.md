# Companion search and return paths

The highest priority is keeping the reader in the selected book. Of **219 route and book combinations across 165 journeys, 54 clicks on 40 journeys opened another book**. These are reproducible test cases, not a measure of reader traffic. The [payload](companions.json) lists all 54, the observed reference, the proposed local reference and the zero-based step.

## P1 · Prevent wrong destinations

**Only Josue → Israel → The people of Israel** opens Exodus 12:37. [The search filter](https://github.com/spincyc/mythograph/blob/a27137e/atlas/bible/reader.js#L236-L237) passes Josue to [the journey picker](https://github.com/spincyc/mythograph/blob/a27137e/atlas/bible/travel.js#L68-L89). The picker checks for membership in that book, then emits a button with no verse. Its [click handler](https://github.com/spincyc/mythograph/blob/a27137e/atlas/bible/travel.js#L506-L512) falls back to step zero. The first local stop is [Josue 3:1](https://github.com/spincyc/mythograph/blob/a27137e/data/bible/travels/exodus.json#L112), the departure from Setim. Carry each route’s own local verse and step. Check that scoped selection opens step 51 and unscoped selection still starts at Ramesse. The source counts that Josue visit as stop 52.

**Validate before offering a verse.** [Catalogue search](https://github.com/spincyc/mythograph/blob/a27137e/atlas/reader/search.js#L222-L246) returns both 1SA and 1KI for `1 Kings 30:1`. The [two naming conventions](https://github.com/spincyc/mythograph/blob/a27137e/data/bible/canon.json#L10-L12) warrant both for a bare title. Only 1SA reaches chapter 30. The same search offers Psalm 118:177, one beyond the last verse, and passes John 03:16 with a leading zero into a lookup keyed by 3:16. [Recovery](https://github.com/spincyc/mythograph/blob/a27137e/atlas/bible/reader.js#L656-L682) opens the book start and explicitly warns the reader. Use compact chapter lengths from this edition in both search paths and retain the warning for manual links. See `data/bible/dra.txt` lines 7976, 9531–9532, 16241 and 30850.

## P2 · Make the destination legible and reachable

* Searching **Saul** puts Paul (Acts 22:3) before Saul (1 Kings 9:3). Paul matches an [alias](https://github.com/spincyc/mythograph/blob/a27137e/data/bible/travels/acts.json#L6). Rank exact display names first and print the matched alias beside each alternative. Keep both travelers.
* None of the eight exact titles generated a study hit. [The build](https://github.com/spincyc/mythograph/blob/a27137e/tools/build.js#L11-L14) exposes a boolean. Emit the gallery ID, title, work and question for full editions. Reuse [site hashes](https://github.com/spincyc/mythograph/blob/a27137e/studies/index.html#L392-L407) and add an allowlisted initial ID in the embedded gallery. Preserve the source pages’ relative links.
* [An alphabet of prayer](https://github.com/spincyc/mythograph/blob/a27137e/studies/psalms/index.html#L229-L246) opens BibleGateway. Offer the bundled text as well. All **176** excerpt substrings and ordered term codes matched [Psalm 118](https://github.com/spincyc/mythograph/blob/a27137e/data/bible/dra.txt#L16066-L16241). Ten verses use two categories, seven use none, and verse 43 repeats one category. Distinguish two occurrences from two kinds. For that pane the site target is `bible.html#PSA/118:43/Text`. In the single file, relay through study, gallery and atlas with the [active frame check](https://github.com/spincyc/mythograph/blob/a27137e/atlas/reader/main.js#L37-L45) at each boundary. Return to the exact pane, filter and keyboard focus.

## P3 · Scope each literary link to the evidence

The following are proposed joins. Each study’s file and line ranges, target geography file, record IDs, return state and ambiguity guards appear under `studies` in the payload.

| Study ID | Safe destination | Guard |
| --- | --- | --- |
| names | Malazan genealogy, six people | Keep adoption, possession and alternate names distinct. |
| loops | Dark, three participants | Use Adam’s-world watchmaker. No inferred physical-copy transfer. |
| letters | 27 events matching 24 of 44 letter numbers | Letter 41 has three matches. Retain the signature and attribution hypothesis independently. |
| water | Dune, the earlier duel | The funeral requires its own event. |
| voices | Six Ulysses episode anchors | A word offset is local to its sample. |
| jade | Green Bone participants in four scenes | Preserve the family story as testimony. |
| whale | Moby-Dick era covering chapters 55–108 | None of the seven study chapters has an exact event date. |

## Evidence boundary

Primary findings use the [repository snapshot](https://github.com/spincyc/mythograph/tree/a27137e) and its bundled edition. Node VM probes ran the actual search and journey handlers against compiled Bible data with stub controls. The companion-only probe excludes ordinary map and sheet matches. The Psalm comparison used the raw stanza arrays before display deduplication. Proposed fixes and joins are editorial inferences. Browser history, focus restoration and offline navigation remain acceptance tests for `tests/bible_browser.py` and `tests/studies_browser.py`.

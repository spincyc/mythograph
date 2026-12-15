# What each comparative link actually opens

Baseline `24e3dd9c56429f42f675ae4d0523153d3b307c4e` · Wave 15 · [144 reviews and executable checks](comparisons-audit.json)

All 144 buttons have a data target in the complete build. **Only 115 hashes select a world through the atlas router.** The other 29 work through the Bible button handler. Eleven cards need tighter wording or a different landing point. The [source file](../../data/comparisons.json) remains unchanged.

|Destination|Count|Test and boundary|
|---|---:|---|
|Timeline|83|The exact event exists and the scope reproduces the sheet calendar plus evidence class. Twenty-five events anchor the central action, 55 provide context and three need correction. A linked event date cannot silently date a different witness.|
|Diagram or genealogy|27|The 24 diagram and three genealogy presets resolve. The live parameter decoder transfers every specified state value. Seven still need editorial changes.|
|Land or elevation|5|All five whole-sheet links resolve and named stops exist. None selects a specific stop. One map claims excessive calendar precision.|
|Douay-Rheims|29|All 29 observations match the local 1899 text under the printed book name. Retain the edition’s numbering and transcription.|

**Preserve card identity.** The 144 cards yield 134 distinct hashes. Use the atlas ID and original zero-based entry index when returning from a filtered view. For example, `selves/0–2` share one event. In [Butler, Odyssey II](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap02), recruitment in the prince’s guise intervenes between two Mentor appearances. A hash-keyed deduplication would lose two witnesses.

## Navigation changes to test

In [compare.js](../../atlas/reader/compare.js), `openCompareEntry` handles `bibleRef` before route parsing and before `pushCompareReturn`. [main.js](../../atlas/reader/main.js) handles compare hashes and registered world IDs in `syncFromHash`. It has no branch for `#bible/ACT/27:39`. Use [the chapter](https://ebible.org/engDRA/ACT27.htm#V39) to check that the creek is visible before the land is identified.

* In `syncFromHash`, before world lookup, recognize exactly `bible/<code>/<chapter>:<verse>`. Require membership in the edition, including verse bounds, and an available Bible reader. Delegate to `MR.openBible`. Reject `ACT/27:45` and show a missing-reader message in a collection-only build. For the separate Bible page use each row’s `standalone` address.
* In `openCompareEntry`, save the same atlas ID, entry index, query, domain and evidence filter as the sheet path. On iframe close consume the saved return once. For separate-page navigation restore from the originating history entry on Back. Verify `voyages/3` returns to the creek after visiting Melita. A browser replay is still needed.
* In `compare.js`, give inferred claims a distinct badge and require explicit primary evidence for the primary filter. The present default labels unknown classes primary. Keep the 138 primary, four secondary and two disputed incoming labels separate from the audit’s judgment. An editorial projection needs its own evidence field before it can inherit a passage badge.

## Corrections in order of use

Apply only `replaceFields` at each JSON pointer after verifying the original facet and hash. The patch proposals preserve the entry indices.

|Card|Correction|
|---|---|
|siege/7|Mark the Aren refugee total approximate and secondary. Focus the sanctuary ribbon.|
|succession/6|Label Ned’s execution as earlier context. The next board holds the letter dispute.|
|patronage/8|Open the Crown hub for the Shadow Office. The hypothesis lens emphasizes kinship.|
|pestilence/3|Remove the unsupported Gregorian conversion and quarantine-zone claim.|
|bootstrap/2|Describe the six named person chords. Object custody needs separate evidence.|
|flight/3|Use the Part VI arrival card with the two clock labels for the crossing.|
|flight/9|Keep the recording age strictly greater than four hours.|
|calendar/9|Open the afternoon stop and leave the second clock unnamed.|
|houses/4|Select the Countess’s two interruptions. The base script filters them out.|
|selves/7|Use the later restoration in the same volume as context. Keep Lucilla’s earlier observation distinct.|
|frames/6|Limit the first-tier description to imprints. The notebook belongs to tier II.|

The afternoon correction also affects [the mandala](../../data/mrs-dalloway-mandala/geography.json). In [Woolf’s novel](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html), the Warren Smiths are walking down Harley Street at noon. Use that action for `h12`, `sep-1200`, `rez-1200`, `noon-double`, the Harley Street stop, scrubber and `exact-noon-double`. Move the consultation and `soc-1200` commentary to a subsequent interval without assigning a minute. Remove the two-minute assertion from morning tick `c1132` and the legend. Mark the later pair `c1530/c1532` as estimated clock times with an explicit two-minute separation. Drop the church identification from the 930 callout and stop.

## Reproduction and limits

From the repository root, run with Python 3 and Node available.

```sh
python3 -c 'import json; exec(json.load(open("research/audit-v2/comparisons-audit.json"))["selfCheck"])'
```

The check replays the reader’s parser and preset constructor with side effects stubbed, checks all target pointers, resolves the proposed routes, rejects 144 damaged hashes and rejects 83 calendar substitutions. It reads the pinned local Bible text, including the anomalous token at Jeremias 36:23, line 20035. No transcription changes are proposed.

The timeline audit reproduces 79 witness joins from the later comparative series and four from the earlier registry. Bibliographic classifications there remain edition-specific. The audit checked live records, the local verses and selected public passages directly. It did not independently reread full copyrighted works or authenticate every external extract. Diagram and spatial source lists are leads, with the sheet itself cited as an editorial reconstruction. Neither a successful state transfer nor a checked citation proves pixel visibility or the truth of a narrator’s account.

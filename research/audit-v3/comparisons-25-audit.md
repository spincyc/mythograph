# Where 226 comparison cards and 132 guided tour stops land

[358 observations and executable checks](comparisons-25-audit.json) · [Starting tree 44e8bd5](https://github.com/spincyc/mythograph/tree/44e8bd58c057771bb9ca1416b1f7bb99342aa932) · [Audited through ed49242](https://github.com/spincyc/mythograph/tree/ed492428a7c4a52be100d9e397063343caf0d34c) · [Earlier review at 24e3dd9](../audit-v2/comparisons-audit.md)

**All 358 destinations resolve in the full reader.** The [25 comparisons](../../data/comparisons.json) contain 213 distinct hashes and the [14 guided tours](../../data/tours.json) contain 118. Across both files there are 314 distinct hashes. A shared destination can have multiple witnesses, prompts and reading thresholds. Keep the original zero-based comparison index or the tour and stop IDs for return navigation.

All 132 stops retain the order, citations, evidence classifications and inclusive reading thresholds of the [two original guides](../ux-v2/tours-and-bookmarks.md) and the [twelve later guides](../tours-v2/). The records ship in the repository. The reader can open their links individually. The reader and build sources at this revision have no consumer for the tour file. The existing “Active tours” heading in [explorer.js](../../atlas/reader/explorer.js) concerns genealogy chains and loops.

| Destination | Cards | Stops | What the checks establish |
|---|---:|---:|---|
| Timeline | 135 | 34 | Each event ID resolves once. The ledger stores calendar, event date, certainty and target locator beside the passage locator. |
| Diagram | 24 | 24 | Preset state transfers, including two explicit tour lenses. The afternoon clock at `calendar/9` selects scrubber value 930. |
| Genealogy | 3 | 16 | Presets transfer. Two stops also request named nodes in depth-one cones. |
| Whole sheet | 5 | 19 | The map opens. Three rewritten prompts guide readers to the original visits. The hash carries no stop ordinal or camera. |
| Douay-Rheims | 59 | 39 | All 98 links select 92 distinct [text lines](../../data/bible/dra.txt). Expanding every tour citation gives 132 verse references on 122 distinct lines. |

## What changed

The first 144 comparison cards match the earlier catalogue with exactly the [eleven Wave 15 corrections](../audit-v2/comparisons-audit.md) applied. These include the refugee estimate, the two different clock readings and the first tier of imprints. [Commit e968691](https://github.com/spincyc/mythograph/commit/e968691) added 82 cards. Every addition matches a unique live destination in its [Wave 20 proposal](../unification-v2/). Ten have revised labels or scopes. The revisions qualify Dracula’s year, remove Year 8 from two Aeneid headings and warn that the day before the betrothal is disputed. All other carried fields agree.

Ten engineering commits followed the starting tree. The refreshed timeline targets supply more precise Homer and Dante locators for 18 cards and 12 stops. The source labels stay local. For example, `law/3` derives from the Pope reading in [Law](../unification-v2/law.json), while its Iliad event now points to Butler. Both locate the appeal at the ships. Never transplant a file line number from one translation to the other.

The replay opens the Git objects behind all 132 tour source links at four historical revisions. Seven old offsets now point to different events. The original Days and News programs still fail against current array positions. The compiled links resolve by ID. Keep older pointers with the cited Git object and derive new pointers from event IDs.

| Historical key | Old index | Current index | Interpretation |
|---|---:|---:|---|
| late-letters/3 and [news-09](../tours-v2/news.md) | 28 | 30 | The current tour asks about the unknown hour. It separates the 28 October wire from the train on 29 October and the inquiry on 30 October. |
| trials/5 | 28 | 29 | Day V hearing at Nones. |
| chroniclers/5 | 22 | 24 | Collation of cylinders and typescript. |
| chroniclers/6 | 32 | 34 | Final Note after seven years. |
| law/2 | 25 | 27 | Piccadilly provides the setting. The exchange precedes the inventory. |
| [days-10](../tours-v2/days.md) | 38 | 40 | Index 38 now opens Day VI after Compline. Use the second Night on Day VII. |

## Read the six revised prompts

[The final revision](https://github.com/spincyc/mythograph/commit/ed492428a7c4a52be100d9e397063343caf0d34c) changed only these six prompts relative to the initial tour compilation. The ledger pins the current prompt hashes, one-based verse lines and every cited span. The original three map prompts and the Varna question account for the other four differences from research.

| Stop | Reading in the local edition | Boundary |
|---|---|---|
| sea-06 | [Jonas 1:5](../../data/bible/dra.txt#L22880), then 1:13 | Cargo goes overboard before Jonas descends. The crew tries to row back. |
| campaigns-10 | [4 Kings 25:3](../../data/bible/dra.txt#L10223) | Bread is gone. The verse supplies no death toll. |
| honour-10 | [Matthew 18:28](../../data/bible/dra.txt#L28470) | The servant enforces an existing debt. Forgiveness of his own debt gives no date for the other loan. |
| archives-01 | [2 Thessalonians 2:2](../../data/bible/dra.txt#L34373) | A warning about apparent authorship leaves the actual dispatch of a letter open. |
| loops-01 | [Genesis 27:22](../../data/bible/dra.txt#L750), read from 27:16 | The range supports how the disguise works. Naming the woman requires earlier context. |
| loops-04 | [Genesis 37:33](../../data/bible/dra.txt#L1117) and 27:16–23 | The earlier disguise uses multiple skins. Distinguish the coat Jacob identifies from the fate he infers. |

## Reader behavior and residual cases

The comparison labels count 215 primary, seven secondary and four disputed witnesses. Tours carry 111 primary, 17 secondary, two inferred and two disputed labels. These are the classifications supplied by the records. The elders’ conflicting tree names in Daniel 13 remain disputed testimony. Among primary timeline cards, 44 target events with inferred dating and four with disputed dating. Display the date qualification separately.

* **Fixed** · The [comparison renderer](../../atlas/reader/compare.js) displays the synthetic inferred badge as Inferred and a missing class as Unclassified. Its primary filter requires explicit primary. All 226 clicks restore the selected card in the harness. [The router](../../atlas/reader/main.js) validates Bible addresses against chapter lengths and consumes the hash before dispatch. Direct and standalone links agree on all 98 selected verses.
* **Same sheet** · Reopen `t01/r04` or `t02/r13` while already on the target genealogy. The cone focus survives, but the same-sheet branch omits the node selection callback sent on first load. Test selection and cone state separately.
* **Syntax** · A nonempty query on a Bible hash is refused. An empty value such as `#bible/ACT/27:39?x=` disappears in the decoder and opens the verse. The [canon linter](../../tools/lint-canon.js) also accepts three unpublished mutations in isolated fixtures, genealogy depth 9, fractional diagram step 930.5 and an unknown timeline key. The [compiled route tests](../../tests/tours.test.js) enforce stricter canonical parameters. Bring those constraints into the linter before accepting new records.
* **Counts** · The comparison loading message still says 15. The loaded count is data-driven.

## Reproduce

Run from the repository root with Git history, Python 3 and Node.js.

```sh
python3 -c 'import json; exec(json.load(open("research/audit-v3/comparisons-25-audit.json"))["selfCheck"])'
node --test tests/tours.test.js tests/compare-navigation.test.js
```

The audit rejects 1,221 substitutions covering 358 routes, 358 classifications, 135 calendar labels, 132 thresholds, 132 prompts, 39 Bible references and 67 extra step parameters. It separately reproduces the reader and lint edge cases above. The harness exercises the hash synchronizer, comparison renderer and entry handler, dynamic decoder and Bible resume function. DOM, loading and paint effects are stubbed. The seven engineering tests also passed, including compiled scene checks and inline, cached and fresh-page Bible returns with filters. Network races, browser layout and independent reauthentication of external copyrighted passages remain outside this replay.

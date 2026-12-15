# Where 226 comparison cards and 132 proposed tour stops land

[358 checks by card or step](comparisons-25-audit.json) · [Baseline 44e8bd5](https://github.com/spincyc/mythograph/tree/44e8bd58c057771bb9ca1416b1f7bb99342aa932) · [Earlier review at 24e3dd9](../audit-v2/comparisons-audit.md)

**All 25 live comparisons have resolvable button targets.** A pasted link has narrower coverage. The atlas router opens 167 sheet references. Its 59 Bible references require a button dispatch or a separate Bible page. The [catalogue](../../data/comparisons.json) contains 213 distinct hashes, so keep the original zero-based card index for the return trip.

**The 14 tours remain proposals.** No `data/tours.json` exists at this revision. The [two original tours](../ux-v2/tours-and-bookmarks.md) supply 14 stops. The [twelve later tours](../tours-v2/sea.md) supply 118 more. The 132 stops use 118 distinct addresses. Two historical checks fail after events moved, even though both hashes still land on the intended events.

| Reader destination | Live cards | Proposed stops | What the replay establishes |
|---|---:|---:|---|
| Timeline | 135 | 34 | Each event ID resolves once. The ledger keeps each local calendar, event date, certainty and event locator beside the passage locator. |
| Diagram | 24 | 24 | Preset state transfers, including two tour lens overrides. The afternoon clock at `calendar/9` selects scrubber value 930. |
| Genealogy | 3 | 16 | Presets transfer. The original tours also request two named nodes in depth-one cones. |
| Whole sheet | 5 | 19 | The map opens. Three original tour fixtures identify exact visits separately. No hash encodes those stop ordinals or a camera. |
| Douay-Rheims | 59 | 39 | All 98 uses resolve to 92 distinct lines in the [bundled text](../../data/bible/dra.txt). The ledger supplies one-based lines, line digests and standalone addresses. |

## What changed

The 144 old cards match the preceding catalogue with exactly the eleven field replacements from the earlier review applied. This includes the refugee estimate, the two different clock readings and the first tier of imprints. [Commit e968691](https://github.com/spincyc/mythograph/commit/e968691) added 82 cards. Every new card matches a unique live destination in its [Wave 20 proposal](../unification-v2/). Ten have revised labels or scopes. The revisions qualify Dracula’s year, remove Year 8 from two Aeneid headings and warn that the day before the betrothal is disputed. The other source fields carried into the live catalogue agree.

Treat historical array offsets as revision-specific. Lookup by event ID first. Retain original pointers with the original Git object, then regenerate pointers and destination digests for a new build.

| Historical key | Old event index | Current index | Action on import |
|---|---:|---:|---|
| late-letters/3 and [news-09](../tours-v2/news.md) | 28 | 30 | Keep the 28 October wire separate from the train on 29 October and inquiry on 30 October. Retire the tour instruction to flag a 30 October receipt. The [corrected event](../../data/dracula-timeline/geography.json) no longer says that. |
| trials/5 | 28 | 29 | Keep the Day V hearing at Nones. |
| chroniclers/5 | 22 | 24 | Use the collation of the cylinders and typescript. |
| chroniclers/6 | 32 | 34 | Preserve the final Note’s seven-year interval. |
| law/2 | 25 | 27 | Use Piccadilly as the setting. The deference exchange precedes the inventory. |
| [days-10](../tours-v2/days.md) | 38 | 40 | Index 38 now opens Day VI after Compline. Select the second Night on Day VII by ID. |

## Evidence and navigation risks

The comparison badges count 215 primary, seven secondary and four disputed witnesses. Tours carry 111 primary, 17 secondary, two inferred and two disputed labels. These are the classifications supplied by the records. The Acts and Daniel verse checks establish text and address. The elders’ conflicting tree names in Daniel 13 remain disputed testimony. Among live primary timeline cards, 44 target events with inferred dating and four with disputed dating. A primary report of a wreck does not certify a reconstructed day. Display the date qualification independently.

1. The [comparison renderer](../../atlas/reader/compare.js) gives a synthetic inferred card the CSS class `inferred` and the visible label **Primary**. The primary filter hides it, while retaining a card with no evidence field. Before importing `days-04` and `days-06`, render all four labels explicitly, require exact primary membership and count inferred omissions in the gap message. The loading message still says 15.
2. A Bible button calls `openBible` before saving the comparison return record. A pasted `#bible/ACT/27:39` returns from [world lookup](../../atlas/reader/main.js) without opening a book. Use `bible.html#ACT/27:39` for standalone links. Add edition-checked dispatch and restore the card index and filters on return. The [Bible reader](../../atlas/bible/reader.js) can fall back to a book’s start when a verse is missing. Validate the selected verse itself.
3. [Cross-sheet navigation](../../atlas/reader/dynamic-ui.js) gained a synchronous path for loaded shelf members. Comparison clicks use their own handler. The [parity changes](../../tests/browser_parity.py) refresh sheet counts. The [25-atlas test](../../tests/dynamic-visual-forms.test.js) checks a minimum entry count and world membership. Neither check alone exercises these returns or badge labels.

## Reproduce

Run from the repository root with Git history, Python 3 and Node.js.

```sh
python3 -c 'import json; exec(json.load(open("research/audit-v3/comparisons-25-audit.json"))["selfCheck"])'
node --test --test-name-pattern '25 cross-corpus' tests/dynamic-visual-forms.test.js
```

The audit rejects 358 broken routes, 358 unknown classifications, 135 calendar replacements, 39 shifted tour verse lines and 67 extra step parameters. The Node replay uses the actual hash synchronizer, comparison renderer and entry handler, dynamic decoder and Bible resume function. It stubs DOM, shelf loading and visual effects. Assertions reproduce the current reader defects so a fix calls for a new expectation. Browser layout, network races, proposed camera movements and independent authentication of copyrighted passages remain outside this replay.

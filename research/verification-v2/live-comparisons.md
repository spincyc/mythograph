# Live comparisons · A valid destination can still be the wrong witness

Replay 144 comparison cards in 15 atlas fixtures. Replace destinations with real neighbours, disturb witness data independently and check the identity a return bookmark must preserve.

[Data and checks](live-comparisons.json) · [Baseline ab465250965b46bdc1dae3ad5aad43ef9369c71b](https://github.com/spincyc/mythograph/tree/ab465250965b46bdc1dae3ad5aad43ef9369c71b)

## What counts as a successful comparison?

Three witnesses in `selves/0` through `selves/2` use the same link to the Odyssey assembly. Open the middle one and return. The expected selection is the card about recruitment in the prince’s guise. The destination hash alone cannot tell the three cards apart. Across [the live file](../../data/comparisons.json), 144 cards occupy 134 distinct addresses. Each fixture retains the original zero-based entry position, including when the primary filter hides earlier cards.

The test deliberately substitutes destinations that exist. An adjacent verse, another preset on the same diagram and a different registered map can all load successfully. An implementation that checks only for a successful load will miss these errors.

## Execute offline

Run from the repository root. The suite uses Python’s standard library and writes no files. It raises on a failed positive, a surviving mutation or a failure for the wrong reason.

```sh
python3 - <<'PY'
import json
with open('research/verification-v2/live-comparisons.json') as source:
    suite = json.load(source)
exec(suite['selfCheck'], {})
print(suite['expected'])
PY
```

| Atlas in fixture order | Cards | Primary indices retained | Bible page links | Editorial flags by raw index |
|---|---:|---:|---:|---|
| siege | 8 | 8 | 2 | 7 |
| succession | 11 | 9 | 3 | 6 |
| patronage | 10 | 10 | 2 | 8 |
| pestilence | 6 | 6 | 2 | 3 |
| oracles | 8 | 8 | 4 | — |
| bootstrap | 9 | 8 | 0 | 2 |
| deep | 8 | 8 | 2 | — |
| flight | 12 | 12 | 0 | 3, 9 |
| voyages | 12 | 12 | 4 | — |
| calendar | 12 | 11 | 2 | 9 |
| archive | 11 | 11 | 3 | — |
| houses | 9 | 9 | 0 | 4 |
| selves | 12 | 11 | 1 | 7 |
| maps | 8 | 8 | 2 | — |
| frames | 8 | 7 | 2 | 6 |
| **Total** | **144** | **138** | **29** | **11 cards** |

## What the assertions mean

Each fixture points to its atlas. Append `/entries/{index}` to its pointer for the source card. The card ID uses the atlas slug and that index. All references resolve against the complete collection.

* **83 timelines.** Find exactly one event by ID in `data/{world}/geography.json`. Preserve the date and locator on that event separately from the claim’s passage. Reconstruct the scope from the sheet calendar and the incoming evidence class. A context event cannot date a different incident.
* **24 diagrams and three genealogies.** Resolve the named preset and check the state fields independently of its label. Removing a focus, direction, filter set or step must fail even when the preset ID survives.
* **Three land maps and two elevations.** Keep a bare world hash and confirm the named settlement or estimate keys in `data/{world}/places.json`. The links have no point selector. The fixtures make no assertion about camera position.
* **29 Bible entries.** Require agreement between the internal token, button arguments, printed locator, verse text at the recorded line and separate-page address. Membership in the transcription is a stronger check than a chapter-and-verse pattern.

For example, [Acts 27:39](https://ebible.org/engDRA/ACT27.htm#V39) is `voyages/3`. The [comparison button](../../atlas/reader/compare.js#L378-L385) sends `ACT` and `27:39` to the reader. The internal token is `#bible/ACT/27:39`. The separate page needs `bible.html#ACT/27:39`. Feeding the page the internal token places `bible` where [resumeLocation](../../atlas/bible/reader.js#L662-L688) expects a book code. A numerically plausible `ACT/27:45` also fails because the chapter ends at 44. The test guards these destinations before reader fallback can conceal the error.

## Mutation budget

The twelve operation definitions live under `mutations`. The eight universal cases run once per card. The Python harness only counts the expected assertion code. A lookup exception or a different code stops the run.

| Cases | Application | Rejections |
|---|---|---:|
| DESTINATION, SHAPE | Valid but different destination, then malformed selection | 288 |
| SCOPE, BADGE, LOCATOR, CLAIM | Mix the clock, evidence level, passage or observation with another card | 576 |
| TARGET, RETURN | Damage the selected record or point the return bookmark at another index | 288 |
| STANDALONE, VERSE_BOUND, BUTTON | Three independent Bible channel failures per verse | 87 |
| PRIMARY_LIST | Renumber sparse results or drop the final visible index | 15 |
| **All mutations** | **15 atlas fixtures** | **1,254** |

## Interpretation limits

The claim window distinguishes swapped observations. It does not certify every word. Treat the 138 primary, four secondary and two disputed badges as inputs. For the eleven flagged exceptions inspect [Wave 15](../audit-v2/comparisons-audit.md) and the corresponding `replaceFields` in its JSON. A pass means the published records and their destinations match the expected baseline. It leaves the proposed corrections open.

The return test checks the expected identity supplied to navigation. [The Bible branch](../../atlas/reader/compare.js#L371-L400) exits before the ordinary sheet return snapshot. Verify actual focus, return-stack persistence, button availability and embedded navigation separately in the browser. In particular, the modal’s Bible token is unsuitable as a standalone atlas URL.

## Evidence limits

Offline contract tests against the pinned source files and the Douay-Rheims 1899 transcription. Primary status here concerns direct inspection of these records. The tests preserve incoming card labels and flag eleven editorial exceptions separately. They do not reverify complete copyrighted texts, rendered emphasis or browser history.

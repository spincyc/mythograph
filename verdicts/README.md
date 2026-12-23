# Verdicts

One file for each sheet, `<sheet>.json`, written by someone who looked at the pictures and did not draw them. [Stage 6 of the algorithm](../docs/algorithm.md#6--judge) says how to judge.

`node tools/check-verdicts.js --blank <sheet>` prints a verdict to fill in. `node tools/check-verdicts.js <sheet>` says whether the sheet stands accepted.

| Field | Meaning |
| --- | --- |
| `sheet` | The sheet’s id |
| `data_hash` | What was judged. The verdict lapses when anything in `data/<sheet>/` changes |
| `round` | Counted from 1 |
| `judge` | Who judged. No one judges a sheet twice |
| `scores` | `composition`, `craft`, `legibility` and `insight`, each out of 10 |
| `faults` | Each has `what` and `where`, and `misleads: true` when it tells the reader something false |
| `verdict` | `accept` or `return` |
| `return_to` | `draw`, `choose`, `source` or `read`; `null` when accepted |
| `earlier` | The verdicts of the rounds before, oldest first |

A sheet is accepted when every score is 7 or more, their mean is 7.5 or more, and no fault misleads. The checker refuses an `accept` below that bar.

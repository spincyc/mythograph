# Verdicts

One file for each sheet, `<sheet>.json`, with the word of people who looked at the pictures and did not draw them. [Stage 6 of the algorithm](../docs/algorithm.md#6--judge) says how to judge.

```sh
python3 tools/shots.py <sheet> --reader --select "journey=<name>" --out <folder>    # the pictures to look at
node tools/check-verdicts.js --blank <sheet> --maker "<who drew it>" > round.json   # a round to fill in
node tools/check-verdicts.js --blank <sheet> --mend > round.json                    # a short one, after a small mend
node tools/check-verdicts.js --record round.json                                    # puts it after the others
node tools/check-verdicts.js <sheet>                                                # does the sheet stand accepted?
node tools/check-verdicts.js --group <group>                                        # every sheet of a group
```

A file holds the `sheet` and its `rounds`, oldest first. Each round has these fields:

| Field | Meaning |
| --- | --- |
| `round` | Counted from 1 |
| `picture`, `words` | What was judged: a short mark for the picture, and one for the notes that open on a click. `--blank` writes both |
| `pack` | The path of the `pack.json` that `tools/shots.py` wrote. It has to hold the plate, the reader on a desktop and on a phone, and the reader with something chosen in it, all newer than the sheet. The file keeps a mark of each picture as `pictures` |
| `maker` | Who drew the sheet as it was judged. A name, not a part such as “the author” or “judge 1” |
| `judge` | Who judged. No one judges a picture of a sheet twice, and no one judges a sheet they made. Case, spaces, signs and numbers do not make a new name: “Ada 2” is “Ada” |
| `scores` | `composition`, `craft`, `legibility` and `insight`, each out of 10 |
| `faults` | Each has `what`, `where` and `misleads`: true when it tells the reader something that is not so, and false when it does not. Decide it [on the plate alone](../docs/algorithm.md#6--judge), with the notes and the key covered |
| `captions` | Only where a plate carries event captions (reference base maps and clean architectural cutaways may carry none). `--blank` prints each beside what its record says. Write `true` or `false` after reading both |
| `siblings` | Only where other plates show places of this one. `--blank` lists each `sheet` with how many `places` both show. Look at the two side by side and write `agrees`, `true` or `false`, and in `note` what differs |
| `answered` | Only after a return. What became of each fault of the round before. If one still stands, even in part, it is a fault of this round too. If it lies in what the plate says and not only in its craft, the sheet goes back |
| `verdict` | `accept` or `return` |
| `return_to` | `draw`, `choose`, `source` or `read`; `null` when accepted |

A sheet is accepted when every score is 7 or more, their mean is 7.5 or more, and no fault misleads. The judge lays the plate beside the real plates that its view names, and scores by [the scale that belongs to them](../docs/briefs/README.md#what-the-scores-mean), never by our other sheets. Rounds from before 2027 were scored without that comparison. They still say that a sheet may stand on the site, and nothing about how it would hang beside a real map. The checker refuses an `accept` below that bar. It also refuses one

- that names no fault, for no picture is without a weakest thing,
- with a caption that is not true, or a fault that is called false or wrong and is said not to mislead,
- while `tools/review.js` finds something that must be fixed,
- that leaves a sibling unanswered or does not agree with it, or while `tools/check-ground.js` or `tools/check-clock.js` finds a fault in the sheet,
- of a picture that an earlier round returned, unless it went back to `source` or `read` and its words have changed since.

None of this shows that a judge looked well. It shows what was in front of them.

**What ends a verdict.** The mark is taken from the plate at rest in its opening style, with the sheet’s name. A change that can be seen there ends the verdict, whether it came from the data or from the renderer. A corrected note that only opens on a click does not: the sheet then stands at `reread`. Someone who did not write the new words reads them against the sources and records a short round, from `--blank <sheet> --words`. It has `read`, which says what was read and held against what, and no scores. The judge of the picture may do it. The shaded relief under a map and the shapes of the fonts are not in the mark, so judge a sheet again when one of those changes.

**Small mends.** An accepted sheet may be made better without a new full round, as long as no more than a twentieth of the plate changes. Whoever judged it may look again, and so may anybody else who did not draw it. `--blank <sheet> --mend` gives a round with `mended`, which says what changed and what it was held against, `pack`, the new pictures (plates are enough), and `before`, the `pack.json` of the last full round. The checker compares the two and writes the share that changed as `changed`. It always compares with the last full round, so many small mends cannot add up to a picture that nobody judged. The scores of the full round stand. A sheet whose picture passed and that went back to `source` or `read` for its words alone is closed in the same short way, with `answered` for each fault.

**Rounds are only added.** `rounds.jsonl` has a line for each round of every sheet, with a seal made from that round and the one before. A round that is changed, dropped or written by hand no longer fits its seal. The checker also compares the ledger with the last commit, and fails when a line has gone.

**Who needs one.** Every `live` or `beta` sheet that is at standard 3 or is not in `tools/review/baseline.json`. With no arguments the checker looks at all of them, and says “not run” when there are none. A named sheet or group with nothing to look at fails.

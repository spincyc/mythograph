# Corpus depth review

The cold audit covers the 759 sheets on `main` at `e7d32d1c`. The starting inventory on `feature/mythograph` includes earlier source and terrain repairs. All three rows use the same priority rules. The starting inventory is available at `f94fd117:research/depth-audit.json`.

## Open work

| Revision | Sheets | Passing | Failing | P0 | P1 | P2 | Sheets with blocked sources | Plate entries with blocked sources |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cold audit | 759 | 42 | 717 | 339 | 221 | 157 | 266 | 200 |
| Starting inventory | 759 | 44 | 715 | 334 | 225 | 156 | 257 | 195 |
| Current inventory | 759 | 54 | 705 | 311 | 238 | 156 | 256 | 192 |

Of the 471 newer sheets in the cold audit, 259 were below the original family p10 and 370 were below p25. The reference uses the map directories from `0d0aa65` and their top-level JSON sizes at `e7d32d1c`. Each percentile uses sorted index `floor(n × p)`.

Open priorities count each failing sheet once. Plate findings are tracked by work. 41 current sheets need review solely because of their historical size band. The structural score counts each floor at most once. Increasing the byte count alone cannot clear a missing structural layer.

## Family medians

Each row uses the same six metrics. A zero can mean that the family does not use that layer. For diagrams, spec counts board primitives or top-level keys of the analytical specification. Source counts refer to the geography bibliography.

| Family | Population | Sheets | Routes | Stops | Events | Spec | Relief | Sources |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| land | Original cohort | 82 | 43 | 197 | 0 | 0 | 20 | 10 |
| land | Cold audit | 172 | 5 | 23 | 0 | 0 | 7 | 8 |
| land | Starting inventory | 172 | 5 | 23 | 0 | 0 | 7 | 8 |
| land | Current inventory | 172 | 8 | 42 | 0 | 0 | 8 | 8 |
| timeline | Original cohort | 58 | 20 | 109 | 43 | 0 | 0 | 22 |
| timeline | Cold audit | 163 | 2 | 29 | 29 | 0 | 0 | 6 |
| timeline | Starting inventory | 163 | 2 | 29 | 29 | 0 | 0 | 6 |
| timeline | Current inventory | 163 | 3 | 34 | 32 | 0 | 0 | 9 |
| genealogy | Original cohort | 28 | 6 | 35 | 0 | 0 | 0 | 29 |
| genealogy | Cold audit | 77 | 0 | 0 | 0 | 0 | 0 | 5 |
| genealogy | Starting inventory | 77 | 0 | 0 | 0 | 0 | 0 | 5 |
| genealogy | Current inventory | 77 | 4 | 14 | 0 | 0 | 0 | 7 |
| elevation | Original cohort | 38 | 14 | 56 | 0 | 0 | 0 | 6 |
| elevation | Cold audit | 62 | 6 | 30 | 0 | 0 | 0 | 3 |
| elevation | Starting inventory | 62 | 6 | 30 | 0 | 0 | 0 | 3 |
| elevation | Current inventory | 62 | 6 | 31 | 0 | 0 | 0 | 4 |
| stars | Original cohort | 10 | 84 | 345 | 0 | 0 | 0 | 11 |
| stars | Cold audit | 17 | 37 | 176 | 0 | 0 | 0 | 8 |
| stars | Starting inventory | 17 | 37 | 176 | 0 | 0 | 0 | 8 |
| stars | Current inventory | 17 | 37 | 176 | 0 | 0 | 0 | 8 |
| diagram | Original cohort | 72 | 0 | 0 | 0 | 12 | 0 | 7 |
| diagram | Cold audit | 268 | 0 | 0 | 0 | 38 | 0 | 3 |
| diagram | Starting inventory | 268 | 0 | 0 | 0 | 40 | 0 | 3 |
| diagram | Current inventory | 268 | 0 | 0 | 0 | 43 | 0 | 3 |

## Changed sheets

Each pair gives the starting and current count. The final column shows what remains on the [audit](depth-audit.json).

| Sheet | Routes | Stops | Events | Spec | Relief | Sources | Passages | Structures | Blocked URLs | Open priority |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `a-brightness-long-ago` | 1 → 9 | 4 → 65 | 0 | 0 | 0 → 1 | 1 → 7 | 3 → 50 | 122 → 173 | 0 | P1 |
| `a-brightness-long-ago-kin` | 0 → 5 | 0 → 32 | 0 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | P0 |
| `a-brightness-long-ago-stairs` | 0 | 0 | 0 | 48 → 54 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `a-brightness-long-ago-timeline` | 1 → 5 | 13 → 74 | 13 → 36 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | P0 |
| `a-song-for-arbonne` | 2 → 8 | 13 → 54 | 0 | 0 | 3 → 10 | 1 → 11 | 10 → 36 | 373 → 390 | 0 | Pass |
| `a-song-for-arbonne-kin` | 0 → 5 | 0 → 27 | 0 | 0 | 0 | 1 → 13 | 0 | 0 | 0 | P0 |
| `a-song-for-arbonne-score` | 0 | 0 | 0 | 47 → 54 | 0 | 2 → 6 | 0 | 0 | 0 | P1 |
| `a-song-for-arbonne-timeline` | 1 → 7 | 15 → 70 | 15 → 56 | 0 | 0 | 1 → 24 | 0 | 0 | 0 | P0 |
| `all-the-seas-of-the-world` | 4 → 10 | 10 → 46 | 0 | 0 | 8 | 1 → 10 | 6 → 30 | 260 → 373 | 0 | P1 |
| `all-the-seas-of-the-world-kin` | 0 → 4 | 0 → 22 | 0 | 0 | 0 | 1 → 11 | 0 | 0 | 0 | Pass |
| `all-the-seas-of-the-world-timeline` | 1 → 5 | 11 → 46 | 11 → 36 | 0 | 0 | 1 → 11 | 0 | 0 | 0 | P0 |
| `all-the-seas-of-the-world-watch` | 0 | 0 | 0 | 42 → 51 | 0 | 1 → 4 | 0 | 0 | 0 | P1 |
| `broken-empire` | 3 → 9 | 9 → 48 | 0 | 0 | 0 → 7 | 6 → 10 | 6 → 39 | 214 → 320 | 0 | P1 |
| `broken-empire-caravan` | 1 → 8 | 3 → 44 | 0 | 0 | 8 | 1 → 5 | 2 → 36 | 140 → 364 | 0 | P1 |
| `broken-empire-garden` | 1 → 8 | 7 → 65 | 0 | 0 | 0 | 1 → 5 | 6 → 57 | 214 → 321 | 0 | Pass |
| `broken-empire-garden-kin` | 0 → 6 | 0 → 35 | 0 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | P0 |
| `broken-empire-garden-timeline` | 1 → 5 | 12 → 67 | 12 → 34 | 0 | 0 | 1 → 6 | 0 | 0 | 0 | P0 |
| `broken-empire-kin` | 0 → 6 | 0 → 36 | 0 | 0 | 0 | 5 → 9 | 0 | 0 | 0 | P0 |
| `broken-empire-timeline` | 3 → 6 | 12 → 60 | 12 → 36 | 0 | 0 | 6 → 10 | 0 | 0 | 0 | P0 |
| `broken-empire-vault` | 1 → 6 | 3 → 34 | 0 | 0 | 0 | 1 → 5 | 2 → 28 | 142 → 461 | 0 | P1 |
| `broken-empire-voices` | 0 | 0 | 0 | 31 → 56 | 0 | 3 → 5 | 0 | 0 | 0 | P1 |
| `early-novels` | 1 → 11 | 3 → 79 | 0 | 0 | 0 | 1 → 11 | 2 → 68 | 86 → 106 | 0 | Pass |
| `early-novels-timeline` | 1 → 7 | 12 → 63 | 12 → 44 | 0 | 0 | 3 → 21 | 0 | 0 | 0 | P0 |
| `early-novels-towers` | 0 | 0 | 0 | 34 → 57 | 0 | 2 → 7 | 0 | 0 | 0 | P0 |
| `early-novels-zodiac` | 1 → 10 | 5 → 76 | 0 | 0 | 1 | 10 → 21 | 4 → 66 | 61 → 79 | 0 | Pass |
| `early-novels-zodiac-press` | 0 | 0 | 0 | 32 → 52 | 0 | 1 → 4 | 0 | 0 | 0 | P0 |
| `early-novels-zodiac-timeline` | 1 → 9 | 17 → 71 | 17 → 59 | 0 | 0 | 1 → 17 | 0 | 0 | 0 | P0 |
| `low-town` | 1 → 9 | 5 → 61 | 0 | 0 | 0 | 2 → 7 | 4 → 47 | 172 → 273 | 0 | P1 |
| `low-town-alleys` | 0 | 0 | 0 | 81 | 0 | 2 → 5 | 0 | 0 | 0 | P1 |
| `low-town-return` | 1 → 8 | 6 → 62 | 0 | 0 | 0 | 1 → 7 | 5 → 41 | 238 → 355 | 0 | P1 |
| `low-town-return-face` | 0 | 0 | 0 | 86 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `low-town-return-timeline` | 1 → 5 | 17 → 70 | 17 → 32 | 0 | 0 | 1 → 8 | 0 | 0 | 0 | P0 |
| `low-town-timeline` | 1 → 5 | 14 → 58 | 14 → 29 | 0 | 0 | 2 → 8 | 0 | 0 | 0 | P0 |
| `the-lions-of-al-rassan` | 1 → 9 | 5 → 48 | 0 | 0 | 3 → 6 | 1 → 8 | 4 → 39 | 122 → 130 | 0 | P1 |
| `the-lions-of-al-rassan-kin` | 0 → 5 | 0 → 28 | 0 | 0 | 0 | 1 → 12 | 0 | 0 | 0 | P1 |
| `the-lions-of-al-rassan-testimony` | 0 | 0 | 0 | 29 → 55 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `the-lions-of-al-rassan-timeline` | 1 → 6 | 13 → 65 | 13 → 53 | 0 | 0 | 1 → 12 | 0 | 0 | 0 | P0 |
| `written-on-the-dark` | 2 → 6 | 5 → 36 | 0 | 0 | 0 | 1 → 12 | 3 → 28 | 294 → 388 | 0 | P1 |
| `written-on-the-dark-kin` | 0 → 6 | 0 → 27 | 0 | 0 | 0 | 1 → 29 | 0 | 0 | 0 | P1 |
| `written-on-the-dark-score` | 0 | 0 | 0 | 66 → 72 | 0 | 1 → 4 | 0 | 0 | 0 | P0 |
| `written-on-the-dark-timeline` | 2 → 7 | 21 → 90 | 14 → 57 | 0 | 0 | 4 → 47 | 0 | 0 | 1 → 0 | Pass |
| `broken-empire-solomon` | 0 | 0 | 0 | 102 → 100 | 0 | 1 → 4 | 0 | 0 | 0 | P1 |
| `low-town-locket` | 0 | 0 | 0 | 38 → 52 | 0 | 1 → 7 | 0 | 0 | 0 | P1 |
| `low-town-locket-kin` | 0 → 5 | 0 → 25 | 0 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | P0 |
| `low-town-locket-study` | 1 → 8 | 8 → 63 | 0 | 0 | 0 | 1 → 7 | 7 → 46 | 211 → 361 | 0 | Pass |
| `low-town-locket-timeline` | 1 → 5 | 14 → 70 | 14 → 32 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | P0 |
| `low-town-tin` | 0 | 0 | 0 | 32 → 51 | 0 | 1 → 7 | 0 | 0 | 0 | P1 |
| `low-town-tin-kin` | 0 → 5 | 0 → 24 | 0 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | P0 |
| `low-town-tin-rooms` | 1 → 8 | 7 → 67 | 0 | 0 | 0 | 1 → 7 | 6 → 52 | 225 → 358 | 0 | P1 |
| `low-town-tin-timeline` | 1 → 6 | 16 → 74 | 16 → 35 | 0 | 0 | 1 → 8 | 0 | 0 | 0 | P0 |

## Reproduction

Run `node tools/depth.js --check` to verify the current inventory and `make depth-audit` for the strict gate. The report uses the counts, medians, sheets and plates in each manifest. To rebuild the cold audit using the current gate, run the following commands from the repository root.

```sh
mkdir -p .scratch/depth-main
git archive e7d32d1c data | tar -x -C .scratch/depth-main
node tools/depth.js --spec .scratch/depth-main/data/collection.json --write .scratch/depth-main/audit.json
git show f94fd117:research/depth-audit.json > .scratch/depth-main/start.json
```

# Corpus depth review

The cold audit covers the 759 sheets on `main` at `e7d32d1c`. The starting inventory on `feature/mythograph` includes earlier source and terrain repairs. All three rows use the same priority rules. The starting inventory is available at `f94fd117:research/depth-audit.json`.

## Open work

| Revision | Sheets | Passing | Failing | P0 | P1 | P2 | Sheets with blocked sources | Plate entries with blocked sources |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cold audit | 759 | 42 | 717 | 339 | 221 | 157 | 266 | 200 |
| Starting inventory | 759 | 44 | 715 | 334 | 225 | 156 | 257 | 195 |
| Current inventory | 759 | 394 | 365 | 50 | 176 | 139 | 199 | 132 |

Of the 471 newer sheets in the cold audit, 259 were below the original family p10 and 370 were below p25. The reference uses the map directories from `0d0aa65` and their top-level JSON sizes at `e7d32d1c`. Each percentile uses sorted index `floor(n × p)`.

Open priorities count each failing sheet once. Plate findings are tracked by work. The following counts can overlap. Below a floor means the sheet scores less than 1 before citation, integrity and reading checks.

| Revision | Below a floor | Kin without routes | Land with ≤2 routes | Boards with <25 marks | Historical size alone | Reading gaps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cold audit | 524 | 42 | 46 | 8 | 19 | 0 |
| Starting inventory | 524 | 42 | 46 | 2 | 20 | 0 |
| Current inventory | 158 | 0 | 2 | 0 | 4 | 21 |

## Family medians

A zero can mean that the family does not use that layer. For diagrams, spec counts board primitives or top-level keys of the analytical specification. Source counts refer to the geography bibliography.

| Family | Population | Sheets | Routes | Stops | Events | Spec | Relief | Sources |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| land | Original cohort | 82 | 43 | 197 | 0 | 0 | 20 | 10 |
| land | Cold audit | 172 | 5 | 23 | 0 | 0 | 7 | 8 |
| land | Starting inventory | 172 | 5 | 23 | 0 | 0 | 7 | 8 |
| land | Current inventory | 172 | 15 | 81 | 0 | 0 | 11 | 12 |
| timeline | Original cohort | 58 | 20 | 109 | 43 | 0 | 0 | 22 |
| timeline | Cold audit | 163 | 2 | 29 | 29 | 0 | 0 | 6 |
| timeline | Starting inventory | 163 | 2 | 29 | 29 | 0 | 0 | 6 |
| timeline | Current inventory | 162 | 9 | 102 | 57 | 0 | 0 | 16 |
| genealogy | Original cohort | 28 | 6 | 35 | 0 | 0 | 0 | 29 |
| genealogy | Cold audit | 77 | 0 | 0 | 0 | 0 | 0 | 5 |
| genealogy | Starting inventory | 77 | 0 | 0 | 0 | 0 | 0 | 5 |
| genealogy | Current inventory | 78 | 7 | 41 | 0 | 0 | 0 | 15 |
| elevation | Original cohort | 38 | 14 | 56 | 0 | 0 | 0 | 6 |
| elevation | Cold audit | 62 | 6 | 30 | 0 | 0 | 0 | 3 |
| elevation | Starting inventory | 62 | 6 | 30 | 0 | 0 | 0 | 3 |
| elevation | Current inventory | 62 | 9 | 45 | 0 | 0 | 0 | 7 |
| stars | Original cohort | 10 | 84 | 345 | 0 | 0 | 0 | 11 |
| stars | Cold audit | 17 | 37 | 176 | 0 | 0 | 0 | 8 |
| stars | Starting inventory | 17 | 37 | 176 | 0 | 0 | 0 | 8 |
| stars | Current inventory | 17 | 37 | 176 | 0 | 0 | 0 | 11 |
| diagram | Original cohort | 72 | 0 | 0 | 0 | 12 | 0 | 7 |
| diagram | Cold audit | 268 | 0 | 0 | 0 | 38 | 0 | 3 |
| diagram | Starting inventory | 268 | 0 | 0 | 0 | 40 | 0 | 3 |
| diagram | Current inventory | 268 | 0 | 0 | 0 | 64 | 0 | 6 |

## Changed sheets

474 sheets in 154 groups have changed measurements or findings. Each pair gives the starting and current count. The final column shows what remains on the [audit](depth-audit.json).

| Sheet | Routes | Stops | Events | Spec | Relief | Sources | Passages | Structures | Blocked URLs | Open priority |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `middle-earth-genealogy` | 7 | 35 | 0 | 0 | 0 | 54 | 0 | 0 | 0 | Pass |
| `wheel-of-time` | 352 | 996 | 0 | 0 | 52 | 5 | 93 | 0 | 16 | P2 |
| `wheel-of-time-genealogy` | 7 | 36 | 0 | 0 | 0 | 67 | 0 | 0 | 0 | Pass |
| `asoiaf-genealogy` | 7 | 47 | 0 | 0 | 0 | 96 | 0 | 0 | 1 | P2 |
| `first-law-genealogy` | 6 | 38 | 0 | 0 | 0 | 41 | 0 | 0 | 1 | P2 |
| `elderlings-genealogy` | 8 | 38 | 0 | 0 | 0 | 61 | 0 | 0 | 2 | P2 |
| `earthsea-genealogy` | 4 | 28 | 0 | 0 | 0 | 8 | 0 | 0 | 0 | P1 |
| `malazan-genealogy` | 8 | 55 | 0 | 0 | 0 | 97 | 0 | 0 | 1 | P1 |
| `black-company-genealogy` | 8 | 40 | 0 | 0 | 0 | 61 | 0 | 0 | 5 | P2 |
| `second-apocalypse-genealogy` | 6 | 26 | 0 | 0 | 0 | 41 | 0 | 0 | 2 | P2 |
| `green-bone-genealogy` | 5 | 23 | 0 | 0 | 0 | 26 | 0 | 0 | 9 | P0 |
| `wizard-knight-worlds` | 38 → 40 | 122 → 151 | 0 | 0 | 0 | 6 → 9 | 28 → 35 | 78 → 650 | 3 → 0 | P1 |
| `wizard-knight-mythgarthr` | 38 | 134 → 137 | 0 | 0 | 26 → 58 | 6 → 9 | 37 → 38 | 0 | 3 → 0 | Pass |
| `wizard-knight-timeline` | 17 | 104 → 124 | 38 → 43 | 0 | 0 | 16 → 29 | 0 | 0 | 2 → 0 | Pass |
| `wizard-knight-cosmology` | 0 | 0 | 0 | 7 | 0 | 6 → 14 | 0 | 0 | 3 → 0 | Pass |
| `sorcerers-house` | 25 → 6 | 166 → 23 | 0 | 0 | 0 | 5 → 12 | 51 → 16 | 85 → 223 | 3 → 0 | Pass |
| `sorcerers-house-letters` | 0 | 0 | 0 | 0 → 76 | 0 | 0 → 6 | 0 | 0 | 0 | Pass |
| `sorcerers-house-genealogy` | 0 → 8 | 0 → 25 | 0 | 0 | 0 | 0 → 13 | 0 | 0 | 0 | Pass |
| `gormenghast-genealogy` | 6 | 38 | 0 | 0 | 0 | 25 | 0 | 0 | 6 | P1 |
| `babel` | 104 | 517 | 0 | 0 | 0 | 8 | 93 | 106 | 0 | P1 |
| `piranesi` | 18 | 132 | 0 | 0 | 0 | 9 | 69 | 399 | 11 | P1 |
| `little-big-genealogy` | 3 | 22 | 0 | 0 | 0 | 13 | 0 | 0 | 3 | P2 |
| `urth` | 162 | 383 | 0 | 0 | 26 | 8 | 37 | 0 | 8 → 0 | Pass |
| `solar-whorl` | 86 | 270 → 273 | 0 | 0 | 0 | 8 → 10 | 41 | 96 → 668 | 7 → 0 | P1 |
| `solar-blue-green` | 59 | 199 | 0 | 0 | 10 → 48 | 13 | 40 → 46 | 0 | 0 | Pass |
| `solar-cycle-genealogy` | 8 | 44 | 0 | 0 | 0 | 29 → 20 | 0 | 0 | 11 → 0 | Pass |
| `solar-cycle-timeline` | 40 | 138 | 57 | 0 | 0 | 25 → 21 | 0 | 0 | 7 → 0 | P1 |
| `solar-cycle-epistemic` | 0 | 0 | 0 | 12 | 0 | 9 → 11 | 0 | 0 | 2 → 0 | Pass |
| `sun-eater-emesh` | 34 | 142 | 0 | 0 | 6 | 5 | 17 | 0 | 0 | P1 |
| `sun-eater-worlds` | 106 | 450 | 0 | 0 | 16 | 13 | 37 | 0 | 0 | Pass |
| `sun-eater-genealogy` | 4 | 21 | 0 | 0 | 0 | 14 | 0 | 0 | 2 | P1 |
| `broken-earth-genealogy` | 5 | 33 | 0 | 0 | 0 | 36 | 0 | 0 | 17 | P2 |
| `dune-arrakis` | 70 | 211 | 0 | 0 | 30 | 11 | 56 | 0 | 8 | P2 |
| `dune-imperium` | 84 | 177 | 0 | 0 | 0 | 4 | 24 | 0 | 8 | P1 |
| `dune-genealogy` | 5 | 34 | 0 | 0 | 0 | 49 | 0 | 0 | 11 | P2 |
| `foundation` | 68 | 223 | 0 | 0 | 0 | 3 | 34 | 0 | 9 | P1 |
| `foundation-trantor` | 37 | 173 | 0 | 0 | 0 | 3 | 31 | 0 | 8 | P1 |
| `foundation-genealogy` | 4 | 28 | 0 | 0 | 0 | 8 | 0 | 0 | 0 | P1 |
| `hyperion-web` | 76 | 345 | 0 | 0 | 0 | 11 | 131 | 0 | 5 | P2 |
| `hyperion` | 66 | 271 | 0 | 0 | 20 | 8 | 61 | 0 | 5 | P1 |
| `hyperion-genealogy` | 4 | 21 | 0 | 0 | 0 | 20 | 0 | 0 | 8 | P1 |
| `rifters-abyss` | 12 | 56 | 0 | 0 | 0 | 5 | 10 | 34 | 0 | P0 |
| `red-rising-mars` | 135 | 416 | 0 | 0 | 37 | 22 | 47 | 0 | 11 | P2 |
| `red-rising-mercury` | 46 | 194 | 0 | 0 | 13 | 11 | 64 | 0 | 0 | P2 |
| `red-rising-genealogy` | 6 | 38 | 0 | 0 | 0 | 101 | 0 | 0 | 0 | Pass |
| `dark-genealogy` | 9 | 43 | 0 | 0 | 0 | 17 | 0 | 0 | 2 | P1 |
| `iliad-genealogy` | 7 | 39 | 0 | 0 | 0 | 13 | 0 | 0 | 0 | P1 |
| `odyssey-genealogy` | 8 | 36 | 0 | 0 | 0 | 49 | 0 | 0 | 3 | P2 |
| `aeneid-genealogy` | 5 | 32 | 0 | 0 | 0 | 13 | 0 | 0 | 0 | Pass |
| `zafon-genealogy` | 5 | 27 | 0 | 0 | 0 | 28 | 0 | 0 | 15 | P1 |
| `monte-cristo-genealogy` | 5 | 32 | 0 | 0 | 0 | 92 | 0 | 0 | 0 | Pass |
| `pirate-freedom` | 28 → 26 | 106 → 126 | 0 | 0 | 35 | 11 → 13 | 42 → 55 | 0 | 13 → 0 | Pass |
| `pirate-freedom-timeline` | 6 → 7 | 67 → 85 | 26 → 30 | 0 | 0 | 13 → 36 | 0 | 0 | 1 → 0 | P1 |
| `pirate-freedom-forks` | 0 | 0 | 0 | 10 | 0 | 9 → 24 | 0 | 0 | 1 → 0 | Pass |
| `outer-dark` | 14 | 82 | 0 | 0 | 0 | 14 | 53 | 1497 | 2 | P1 |
| `vineland-genealogy` | 4 | 42 | 0 | 0 | 0 | 23 | 0 | 0 | 9 | P2 |
| `narnia` | 64 | 320 | 0 | 0 | 25 | 9 | 65 | 0 | 2 | P1 |
| `tain` | 12 | 86 | 0 | 0 | 15 | 6 | 68 | 572 | 0 | Pass |
| `treasure-island` | 9 | 69 | 0 | 0 | 18 | 1 | 24 | 0 | 0 | P0 |
| `sherlock-holmes` | 54 | 255 | 0 | 0 | 0 | 21 | 150 | 49 | 9 | P2 |
| `jane-eyre` | 5 | 32 | 0 | 0 | 0 | 1 | 26 | 1062 | 0 | P1 |
| `the-moonstone` | 7 | 46 | 0 | 0 | 0 | 1 | 30 | 1090 | 0 | P1 |
| `woman-in-white` | 0 | 0 | 0 | 222 | 0 | 2 | 0 | 0 | 0 | P1 |
| `middlemarch` | 6 | 21 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | P0 |
| `baker-street` | 17 | 49 | 0 | 0 | 0 | 9 | 21 | 640 | 0 | P1 |
| `satis-house` | 7 | 61 | 0 | 0 | 0 | 1 | 43 | 654 | 0 | P1 |
| `wuthering-heights` | 4 | 17 | 0 | 0 | 0 | 2 | 0 | 0 | 1 | P1 |
| `anna-karenina` | 7 | 44 | 0 | 0 | 0 | 1 | 34 | 1178 | 0 | P1 |
| `brothers-karamazov` | 5 | 31 | 0 | 0 | 0 | 3 | 26 | 1255 | 0 | P1 |
| `germinal` | 4 | 19 | 0 | 0 | 0 | 2 | 15 | 870 | 0 | P1 |
| `red-and-black` | 9 | 37 | 0 | 0 | 0 | 8 | 28 | 960 | 0 | P1 |
| `gilgamesh` | 7 | 32 | 0 | 0 | 0 | 3 | 25 | 1059 | 0 | P1 |
| `xibalba` | 5 | 59 | 0 | 0 | 0 | 2 | 48 | 1169 | 0 | P1 |
| `obra-dinn` | 14 | 115 | 0 | 0 | 0 | 59 | 88 | 890 | 0 | P1 |
| `rashomon` | 6 | 21 | 0 | 0 | 0 | 7 | 15 | 1264 | 1 | P1 |
| `outer-wilds` | 18 | 56 | 0 | 0 | 0 | 22 | 38 | 1225 | 0 | P1 |
| `borges-labyrinths` | 20 | 69 | 0 | 0 | 0 | 29 | 33 | 994 | 14 | P1 |
| `elsinore` | 18 | 31 | 0 | 0 | 0 | 2 | 22 | 1029 | 0 | P1 |
| `trial-attics` | 11 | 32 | 0 | 0 | 0 | 10 | 21 | 981 | 0 | P1 |
| `lear` | 21 | 30 | 0 | 0 | 0 | 2 | 20 | 994 | 0 | P1 |
| `helmer-flat` | 19 | 75 | 0 | 0 | 0 | 1 | 29 | 1169 | 0 | P1 |
| `poe` | 6 | 27 | 0 | 0 | 0 | 4 | 19 | 1274 | 0 | P1 |
| `bly` | 12 | 22 | 0 | 0 | 0 | 1 | 17 | 742 | 0 | P1 |
| `a-brightness-long-ago` | 1 → 17 | 4 → 132 | 0 | 0 | 0 → 1 | 1 → 9 | 3 → 107 | 122 → 225 | 0 | Pass |
| `a-brightness-long-ago-kin` | 0 → 11 | 0 → 74 | 0 | 0 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `a-brightness-long-ago-stairs` | 0 | 0 | 0 | 48 → 54 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `a-brightness-long-ago-timeline` | 1 → 11 | 13 → 172 | 13 → 120 | 0 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `a-song-for-arbonne` | 2 → 13 | 13 → 77 | 0 | 0 | 3 → 10 | 1 → 20 | 10 → 43 | 373 → 390 | 0 | Pass |
| `a-song-for-arbonne-kin` | 0 → 7 | 0 → 44 | 0 | 0 | 0 | 1 → 23 | 0 | 0 | 0 | Pass |
| `a-song-for-arbonne-score` | 0 | 0 | 0 | 47 → 66 | 0 | 2 → 11 | 0 | 0 | 0 | Pass |
| `a-song-for-arbonne-timeline` | 1 → 9 | 15 → 107 | 15 → 85 | 0 | 0 | 1 → 47 | 0 | 0 | 0 | Pass |
| `all-the-seas-of-the-world` | 4 → 17 | 10 → 70 | 0 | 0 | 8 | 1 → 21 | 6 → 46 | 260 → 440 | 0 | Pass |
| `all-the-seas-of-the-world-kin` | 0 → 8 | 0 → 47 | 0 | 0 | 0 | 1 → 21 | 0 | 0 | 0 | Pass |
| `all-the-seas-of-the-world-timeline` | 1 → 14 | 11 → 132 | 11 → 91 | 0 | 0 | 1 → 25 | 0 | 0 | 0 | Pass |
| `all-the-seas-of-the-world-watch` | 0 | 0 | 0 | 42 → 51 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `argonautica` | 1 → 13 | 6 → 95 | 0 | 0 | 30 | 11 → 16 | 5 → 78 | 51 → 63 | 0 | Pass |
| `argonautica-itinerary` | 0 | 0 | 0 | 9 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `argonautica-timeline` | 4 → 12 | 28 → 109 | 55 | 0 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `baroque-cycle` | 3 → 22 | 8 → 105 | 0 | 0 | 10 | 14 → 27 | 5 → 83 | 49 → 53 | 0 | Pass |
| `baroque-cycle-kin` | 0 → 8 | 0 → 42 | 0 | 0 | 0 | 3 → 13 | 0 | 0 | 1 → 0 | Pass |
| `baroque-cycle-reckoning` | 0 | 0 | 0 | 68 → 85 | 0 | 5 → 9 | 0 | 0 | 0 | Pass |
| `baroque-cycle-timeline` | 3 → 8 | 10 → 82 | 10 → 82 | 0 | 0 | 5 → 16 | 0 | 0 | 0 | Pass |
| `bomb-light` | 2 → 10 | 14 → 80 | 0 | 0 | 27 → 38 | 12 → 17 | 11 → 69 | 65 → 73 | 3 → 0 | P1 |
| `bomb-light-names` | 0 | 0 | 0 | 57 → 68 | 0 | 8 → 9 | 0 | 0 | 3 → 0 | Pass |
| `bomb-light-timeline` | 2 → 9 | 19 → 64 | 19 → 60 | 0 | 0 | 9 → 13 | 0 | 0 | 3 → 0 | P1 |
| `broken-empire` | 3 → 16 | 9 → 106 | 0 | 0 | 0 → 8 | 6 → 10 | 6 → 90 | 214 → 617 | 0 | Pass |
| `broken-empire-caravan` | 1 → 11 | 3 → 69 | 0 | 0 | 8 | 1 → 5 | 2 → 58 | 140 → 541 | 0 | Pass |
| `broken-empire-garden` | 1 → 8 | 7 → 65 | 0 | 0 | 0 | 1 → 5 | 6 → 57 | 214 → 321 | 0 | Pass |
| `broken-empire-garden-kin` | 0 → 9 | 0 → 55 | 0 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `broken-empire-garden-timeline` | 1 → 13 | 12 → 143 | 12 → 43 | 0 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `broken-empire-kin` | 0 → 11 | 0 → 71 | 0 | 0 | 0 | 5 → 9 | 0 | 0 | 0 | Pass |
| `broken-empire-timeline` | 3 → 16 | 12 → 196 | 12 → 80 | 0 | 0 | 6 → 10 | 0 | 0 | 0 | Pass |
| `broken-empire-vault` | 1 → 8 | 3 → 47 | 0 | 0 | 0 | 1 → 5 | 2 → 39 | 142 → 1045 | 0 | P1 |
| `broken-empire-voices` | 0 | 0 | 0 | 31 → 66 | 0 | 3 → 5 | 0 | 0 | 0 | Pass |
| `canterbury-tales` | 0 | 0 | 0 | 51 → 66 | 0 | 1 → 8 | 0 | 0 | 0 | Pass |
| `canterbury-tales-road` | 1 → 11 | 7 → 68 | 0 | 0 | 1 | 10 → 16 | 6 → 57 | 135 → 198 | 0 | Pass |
| `canterbury-tales-timeline` | 2 → 6 | 48 → 102 | 49 → 80 | 0 | 0 | 3 → 12 | 0 | 0 | 0 | Pass |
| `children-of-earth-and-sky` | 1 → 11 | 3 → 73 | 0 | 0 | 6 | 1 → 14 | 2 → 45 | 185 → 362 | 0 | Pass |
| `children-of-earth-and-sky-kin` | 0 → 7 | 0 → 38 | 0 | 0 | 0 | 2 → 15 | 0 | 0 | 0 | P1 |
| `children-of-earth-and-sky-timeline` | 1 → 8 | 15 → 129 | 15 → 66 | 0 | 0 | 2 → 14 | 0 | 0 | 0 | Pass |
| `children-of-earth-and-sky-wind` | 0 | 0 | 0 | 32 → 64 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `collaborations` | 0 | 0 | 0 | 100 → 123 | 0 | 4 → 8 | 0 | 0 | 0 | Pass |
| `collaborations-cage` | 0 | 0 | 0 | 121 → 133 | 0 | 2 → 7 | 0 | 0 | 0 | Pass |
| `collaborations-cobweb` | 0 | 0 | 0 | 34 → 62 | 0 | 2 → 9 | 0 | 0 | 0 | Pass |
| `collaborations-crest` | 0 | 0 | 0 | 51 → 63 | 0 | 3 → 7 | 0 | 0 | 0 | Pass |
| `collaborations-garden` | 0 | 0 | 0 | 51 → 68 | 0 | 3 → 8 | 0 | 0 | 0 | Pass |
| `collaborations-journal` | 0 | 0 | 0 | 50 → 84 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `cryptonomicon` | 1 → 10 | 7 → 92 | 0 | 0 | 0 → 15 | 4 → 27 | 6 → 80 | 221 → 109 | 3 → 0 | Pass |
| `cryptonomicon-itinerary` | 0 | 0 | 0 | 10 → 11 | 0 | 2 → 13 | 0 | 0 | 1 → 0 | Pass |
| `cryptonomicon-timeline` | 1 → 6 | 18 → 108 | 18 → 90 | 0 | 0 | 4 → 23 | 0 | 0 | 3 → 0 | Pass |
| `culture` | 3 → 12 | 12 → 63 | 0 | 0 | 0 | 9 → 10 | 9 → 42 | 0 | 7 → 0 | Pass |
| `culture-companions` | 0 | 0 | 0 | 85 | 0 | 7 → 8 | 0 | 0 | 6 → 0 | Pass |
| `culture-names` | 0 | 0 | 0 | 106 | 0 | 7 → 6 | 0 | 0 | 3 → 0 | Pass |
| `culture-names-timeline` | 2 → 8 | 14 → 55 | 14 → 55 | 0 | 0 | 8 | 0 | 0 | 4 → 0 | Pass |
| `culture-senses` | 0 | 0 | 0 | 115 | 0 | 5 → 6 | 0 | 0 | 0 | Pass |
| `culture-senses-timeline` | 3 → 14 | 18 → 65 | 18 → 65 | 0 | 0 | 10 → 15 | 0 | 0 | 1 → 0 | Pass |
| `culture-signals` | 0 | 0 | 0 | 52 | 0 | 2 → 4 | 0 | 0 | 0 | Pass |
| `culture-signals-timeline` | 2 → 10 | 18 → 62 | 18 → 62 | 0 | 0 | 3 → 9 | 0 | 0 | 0 | Pass |
| `culture-timeline` | 2 → 6 | 15 → 56 | 15 → 56 | 0 | 0 | 9 → 10 | 0 | 0 | 7 → 0 | Pass |
| `dandelion-dynasty-kin` | 4 | 12 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | P0 |
| `don-quixote` | 2 → 11 | 9 → 54 | 0 | 0 | 0 → 9 | 1 → 8 | 7 → 43 | 168 → 617 | 0 | Pass |
| `don-quixote-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 8 | 0 | 0 | 0 | Pass |
| `don-quixote-timeline` | 2 → 11 | 25 → 115 | 25 → 107 | 0 | 0 | 1 → 8 | 0 | 0 | 0 | Pass |
| `early-novels` | 1 → 11 | 3 → 79 | 0 | 0 | 0 | 1 → 11 | 2 → 68 | 86 → 106 | 0 | Pass |
| `early-novels-timeline` | 1 → 13 | 12 → 117 | 12 → 80 | 0 | 0 | 3 → 35 | 0 | 0 | 0 | Pass |
| `early-novels-towers` | 0 | 0 | 0 | 34 → 70 | 0 | 2 → 16 | 0 | 0 | 0 | Pass |
| `early-novels-zodiac` | 1 → 10 | 5 → 76 | 0 | 0 | 1 | 10 → 21 | 4 → 66 | 61 → 79 | 0 | Pass |
| `early-novels-zodiac-press` | 0 | 0 | 0 | 32 → 59 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `early-novels-zodiac-timeline` | 1 → 15 | 17 → 120 | 17 → 79 | 0 | 0 | 1 → 23 | 0 | 0 | 0 | Pass |
| `echoes-of-the-fall` | 3 → 10 | 14 → 51 | 0 | 0 | 1 → 6 | 2 → 25 | 11 → 37 | 169 → 175 | 0 | Pass |
| `echoes-of-the-fall-kin` | 0 → 6 | 0 → 38 | 0 | 0 | 0 | 4 → 23 | 0 | 0 | 0 | Pass |
| `echoes-of-the-fall-steps` | 0 | 0 | 0 | 45 → 62 | 0 | 2 → 7 | 0 | 0 | 0 | Pass |
| `echoes-of-the-fall-timeline` | 2 → 6 | 23 → 67 | 23 → 67 | 0 | 0 | 2 → 31 | 0 | 0 | 0 | Pass |
| `elder-race` | 2 → 11 | 7 → 57 | 0 | 0 | 0 | 3 → 10 | 5 → 45 | 73 → 1205 | 0 | P1 |
| `elder-race-timeline` | 2 → 8 | 23 → 103 | 23 → 103 | 0 | 0 | 2 → 10 | 4 → 12 | 0 | 0 | Pass |
| `elder-race-voices` | 0 | 0 | 0 | 51 → 59 | 0 | 4 → 8 | 0 | 0 | 0 | Pass |
| `empty-throne` | 3 → 9 | 8 → 39 | 0 | 0 | 0 | 16 → 34 | 5 → 30 | 344 → 1004 | 0 | P1 |
| `empty-throne-claims` | 0 | 0 | 0 | 48 → 63 | 0 | 7 → 28 | 0 | 0 | 0 | Pass |
| `empty-throne-kin` | 0 → 8 | 0 → 42 | 0 | 0 | 0 | 15 → 119 | 0 | 0 | 0 | Pass |
| `empty-throne-timeline` | 5 → 13 | 34 → 104 | 36 → 101 | 0 | 0 | 33 → 170 | 0 | 0 | 0 | P1 |
| `faerie-queene` | 5 → 9 | 19 → 50 | 0 | 0 | 0 | 6 | 12 → 34 | 282 → 772 | 0 | P1 |
| `faerie-queene-endings` | 0 | 0 | 0 | 44 → 64 | 0 | 4 | 0 | 0 | 0 | Pass |
| `faerie-queene-kin` | 3 → 10 | 10 → 47 | 0 | 0 | 0 | 4 → 12 | 0 | 0 | 0 | Pass |
| `faerie-queene-timeline` | 1 → 9 | 22 → 76 | 22 → 72 | 0 | 0 | 9 → 44 | 0 | 0 | 0 | P1 |
| `final-architecture` | 6 → 15 | 14 → 64 | 0 | 0 | 0 | 7 → 13 | 8 → 49 | 0 | 2 → 0 | Pass |
| `final-architecture-signals` | 0 | 0 | 0 | 58 | 0 | 7 → 9 | 0 | 0 | 2 → 0 | Pass |
| `final-architecture-timeline` | 3 → 13 | 27 → 104 | 27 → 101 | 0 | 0 | 10 → 15 | 0 | 0 | 2 → 0 | Pass |
| `fionavar` | 5 → 20 | 13 → 87 | 0 | 0 | 4 → 18 | 3 → 7 | 8 → 60 | 318 → 335 | 0 | Pass |
| `fionavar-kin` | 0 → 6 | 0 → 28 | 0 | 0 | 0 | 6 → 9 | 0 | 0 | 0 | Pass |
| `fionavar-timeline` | 3 → 9 | 28 → 101 | 28 → 101 | 0 | 0 | 3 → 8 | 0 | 0 | 0 | Pass |
| `fionavar-voices` | 0 | 0 | 0 | 43 → 58 | 0 | 3 → 6 | 0 | 0 | 0 | Pass |
| `gatsby-shandy` | 0 | 0 | 0 | 40 → 64 | 0 | 1 → 8 | 0 | 0 | 0 | Pass |
| `gatsby-shandy-land` | 3 → 15 | 13 → 80 | 0 | 0 | 3 → 6 | 1 → 10 | 8 → 46 | 100 | 0 | Pass |
| `gatsby-shandy-sterne` | 0 | 0 | 0 | 39 → 62 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `gatsby-shandy-sterne-land` | 1 → 13 | 7 → 61 | 0 | 0 | 3 → 12 | 10 → 34 | 6 → 43 | 47 → 107 | 0 | Pass |
| `gatsby-shandy-sterne-timeline` | 1 → 6 | 29 → 86 | 29 → 86 | 0 | 0 | 1 → 18 | 0 | 0 | 0 | Pass |
| `gatsby-shandy-timeline` | 1 → 6 | 23 → 49 | 23 → 64 | 0 | 0 | 1 → 10 | 0 | 0 | 0 | Pass |
| `genji-gardens` | 3 → 16 | 8 → 130 | 0 | 0 | 4 → 5 | 10 → 31 | 5 → 103 | 340 → 433 | 0 | Pass |
| `genji-kin` | 0 → 7 | 0 → 77 | 0 | 0 | 0 | 12 → 34 | 0 | 0 | 0 | Pass |
| `golden-ass` | 1 → 12 | 6 → 72 | 0 | 0 | 10 | 9 → 18 | 5 → 60 | 261 → 312 | 0 | Pass |
| `golden-ass-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `golden-ass-timeline` | 1 → 6 | 22 → 112 | 22 → 95 | 0 | 0 | 1 → 12 | 0 | 0 | 0 | Pass |
| `heart-of-darkness` | 2 → 9 | 10 → 50 | 0 | 0 | 3 → 8 | 3 → 6 | 8 → 37 | 134 → 194 | 0 | Pass |
| `heart-of-darkness-itinerary` | 0 | 0 | 0 | 10 | 0 | 3 → 6 | 0 | 0 | 0 | Pass |
| `heart-of-darkness-timeline` | 1 → 6 | 39 → 112 | 39 → 62 | 0 | 0 | 3 → 6 | 0 | 0 | 0 | Pass |
| `hierarchy` | 2 → 10 | 15 → 81 | 0 | 0 | 2 → 9 | 8 → 21 | 13 → 60 | 98 → 216 | 1 → 0 | Pass |
| `hierarchy-kin` | 0 → 10 | 0 → 53 | 0 | 0 | 0 | 7 → 18 | 0 | 0 | 1 → 0 | Pass |
| `hierarchy-timeline` | 2 → 9 | 28 → 177 | 28 → 90 | 0 | 0 | 7 → 20 | 0 | 0 | 1 → 0 | P1 |
| `hierarchy-witnesses` | 0 | 0 | 0 | 59 → 73 | 0 | 8 → 11 | 0 | 0 | 3 → 0 | Pass |
| `hundred-years` | 0 | 0 | 0 | 80 → 102 | 0 | 4 → 6 | 0 | 0 | 0 | Pass |
| `hundred-years-kin` | 0 → 6 | 0 → 42 | 0 | 0 | 0 | 15 → 20 | 0 | 0 | 0 | Pass |
| `hundred-years-macondo` | 2 → 13 | 11 → 102 | 0 | 0 | 0 → 1 | 2 → 20 | 9 → 72 | 151 → 405 | 0 | Pass |
| `kalevala` | 5 → 14 | 12 → 64 | 0 | 0 | 7 → 11 | 1 → 14 | 7 → 43 | 120 → 238 | 0 | Pass |
| `kalevala-kin` | 0 → 6 | 0 → 43 | 0 | 0 | 0 | 1 → 12 | 0 | 0 | 0 | Pass |
| `kalevala-lid` | 0 | 0 | 0 | 46 → 56 | 0 | 1 → 7 | 0 | 0 | 0 | P1 |
| `kalevala-timeline` | 1 → 8 | 20 → 94 | 20 → 72 | 0 | 0 | 1 → 18 | 0 | 0 | 0 | Pass |
| `kebra-nagast-land` | 3 → 16 | 7 → 87 | 0 | 0 | 6 → 8 | 15 → 48 | 3 → 67 | 19 → 209 | 0 | Pass |
| `kebra-nagast-timeline` | 1 → 7 | 32 → 89 | 32 → 89 | 0 | 0 | 22 → 72 | 0 | 0 | 0 | Pass |
| `laxdaela` | 0 | 0 | 0 | 105 → 56 | 0 | 1 → 12 | 0 | 0 | 0 | Pass |
| `laxdaela-kin` | 0 → 7 | 0 → 49 | 0 | 0 | 0 | 1 → 11 | 0 | 0 | 0 | Pass |
| `laxdaela-land` | 3 → 12 | 14 → 62 | 0 | 0 | 0 → 8 | 1 → 14 | 11 → 50 | 279 → 848 | 0 | Pass |
| `library-trilogy` | 4 → 13 | 12 → 66 | 0 | 0 | 2 → 6 | 3 → 10 | 8 → 53 | 296 → 405 | 0 | Pass |
| `library-trilogy-kin` | 0 → 7 | 0 → 43 | 0 | 0 | 0 | 5 → 10 | 0 | 0 | 1 → 0 | Pass |
| `library-trilogy-timeline` | 3 → 8 | 19 → 69 | 19 → 69 | 0 | 0 | 6 → 10 | 0 | 0 | 2 → 0 | Pass |
| `library-trilogy-witnesses` | 0 | 0 | 0 | 92 | 0 | 4 | 0 | 0 | 1 → 0 | Pass |
| `locked-tomb` | 3 → 15 | 8 → 74 | 0 | 0 | 0 | 7 → 20 | 5 → 52 | 0 | 4 → 0 | Pass |
| `locked-tomb-timeline` | 3 → 6 | 25 → 61 | 25 → 61 | 0 | 0 | 13 → 24 | 13 → 32 | 0 | 6 → 0 | Pass |
| `locked-tomb-voices` | 0 | 0 | 0 | 72 | 0 | 13 → 16 | 0 | 0 | 6 → 0 | Pass |
| `low-town` | 1 → 15 | 5 → 116 | 0 | 0 | 0 | 2 → 64 | 4 → 95 | 172 → 835 | 0 | Pass |
| `low-town-alleys` | 0 | 0 | 0 | 81 → 88 | 0 | 2 → 12 | 0 | 0 | 0 | Pass |
| `low-town-return` | 1 → 8 | 6 → 62 | 0 | 0 | 0 | 1 → 11 | 5 → 41 | 238 → 355 | 0 | P1 |
| `low-town-return-face` | 0 | 0 | 0 | 86 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `low-town-return-timeline` | 1 → 5 | 17 → 70 | 17 → 32 | 0 | 0 | 1 → 15 | 0 | 0 | 0 | P1 |
| `low-town-timeline` | 1 → 9 | 14 → 145 | 14 → 57 | 0 | 0 | 2 → 36 | 0 | 0 | 0 | Pass |
| `lusiads` | 1 → 12 | 3 → 77 | 0 | 0 | 16 | 11 → 29 | 2 → 65 | 92 → 166 | 0 | Pass |
| `lusiads-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `lusiads-timeline` | 1 → 8 | 22 → 74 | 22 → 74 | 0 | 0 | 3 → 11 | 0 | 0 | 0 | Pass |
| `mabinogion` | 0 | 0 | 0 | 229 → 230 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `mabinogion-journey` | 2 → 10 | 10 → 61 | 0 | 0 | 3 → 9 | 8 → 9 | 8 → 51 | 175 → 218 | 0 | Pass |
| `mabinogion-kin` | 0 → 5 | 0 → 34 | 0 | 0 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `mabinogion-timeline` | 1 → 7 | 28 → 157 | 28 → 72 | 0 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `malory` | 0 | 0 | 0 | 62 → 66 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `malory-kin` | 0 → 6 | 0 → 38 | 0 | 0 | 0 | 1 → 16 | 0 | 0 | 0 | Pass |
| `malory-shores` | 4 → 9 | 17 → 50 | 0 | 0 | 6 → 8 | 1 → 6 | 13 → 38 | 190 → 348 | 0 | Pass |
| `malory-timeline` | 5 → 7 | 49 → 94 | 25 → 58 | 0 | 0 | 1 → 23 | 0 | 0 | 0 | Pass |
| `martin-fierro` | 4 → 11 | 13 → 68 | 0 | 0 | 0 → 6 | 2 → 6 | 9 → 57 | 465 → 1765 | 0 | Pass |
| `martin-fierro-itinerary` | 0 | 0 | 0 | 10 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `martin-fierro-timeline` | 2 → 11 | 15 → 99 | 15 → 99 | 0 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `metamorphoses` | 0 | 0 | 0 | 136 | 0 | 3 → 4 | 0 | 0 | 0 | Pass |
| `metamorphoses-land` | 1 → 15 | 5 → 81 | 0 | 0 | 30 → 37 | 12 → 59 | 4 → 64 | 60 → 61 | 0 | Pass |
| `metamorphoses-timeline` | 4 → 12 | 32 → 108 | 39 → 129 | 0 | 0 | 9 → 19 | 0 | 0 | 0 | Pass |
| `moll-flanders` | 1 → 14 | 5 → 89 | 0 | 0 | 2 | 8 | 4 → 68 | 83 → 198 | 0 | Pass |
| `moll-flanders-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `moll-flanders-timeline` | 1 → 9 | 31 → 232 | 31 → 103 | 0 | 0 | 1 → 18 | 0 | 0 | 0 | Pass |
| `oresteia` | 0 | 0 | 0 | 67 → 71 | 0 | 3 → 6 | 0 | 0 | 0 | Pass |
| `oresteia-kin` | 0 → 13 | 0 → 65 | 0 | 0 | 0 | 3 → 6 | 0 | 0 | 0 | Pass |
| `oresteia-land` | 6 → 15 | 19 → 61 | 0 | 0 | 0 → 12 | 3 → 6 | 12 → 38 | 231 → 233 | 0 | Pass |
| `orlando-furioso` | 3 → 10 | 16 → 62 | 0 | 0 | 0 → 13 | 1 → 8 | 5 → 39 | 206 → 254 | 0 | Pass |
| `orlando-furioso-kin` | 0 → 5 | 0 → 35 | 0 | 0 | 0 | 1 → 10 | 0 | 0 | 0 | Pass |
| `orlando-furioso-ring` | 0 | 0 | 0 | 43 → 75 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `orlando-furioso-timeline` | 1 → 7 | 42 → 188 | 42 → 91 | 0 | 0 | 1 → 14 | 0 | 0 | 0 | Pass |
| `os-sertoes` | 1 → 11 | 4 → 83 | 0 | 0 | 0 → 10 | 3 → 16 | 3 → 67 | 209 → 263 | 0 | Pass |
| `os-sertoes-itinerary` | 0 | 0 | 0 | 10 | 0 | 3 → 4 | 0 | 0 | 0 | Pass |
| `os-sertoes-timeline` | 1 → 7 | 19 → 107 | 19 → 103 | 0 | 0 | 3 → 34 | 0 | 0 | 0 | Pass |
| `pan-tadeusz` | 0 | 0 | 0 | 71 → 78 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `pan-tadeusz-kin` | 0 → 6 | 0 → 41 | 0 | 0 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `pan-tadeusz-land` | 2 → 12 | 7 → 70 | 0 | 0 | 0 → 7 | 1 → 13 | 5 → 54 | 153 → 280 | 0 | Pass |
| `paradise-lost` | 3 → 12 | 13 → 53 | 0 | 0 | 0 | 1 → 13 | 9 → 34 | 295 → 627 | 0 | Pass |
| `paradise-lost-bridge` | 0 | 0 | 0 | 41 → 58 | 0 | 1 → 11 | 0 | 0 | 0 | Pass |
| `paradise-lost-kin` | 0 → 6 | 0 → 37 | 0 | 0 | 0 | 1 → 12 | 0 | 0 | 0 | Pass |
| `paradise-lost-timeline` | 1 → 6 | 28 → 105 | 28 → 50 | 0 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `parallel-lives` | 0 | 0 | 0 | 339 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `parallel-lives-kin` | 4 → 9 | 13 → 35 | 0 | 0 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `parallel-lives-land` | 3 → 12 | 11 → 58 | 0 | 0 | 19 | 14 → 31 | 8 → 44 | 151 | 0 | Pass |
| `pilgrims-progress` | 7 → 11 | 50 → 90 | 0 | 0 | 4 → 9 | 2 → 6 | 22 → 38 | 182 → 237 | 0 | Pass |
| `pilgrims-progress-crossings` | 0 | 0 | 0 | 99 → 103 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `pilgrims-progress-kin` | 0 → 7 | 0 → 49 | 0 | 0 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `pilgrims-progress-timeline` | 2 → 12 | 32 → 184 | 32 → 106 | 0 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `ramayana` | 2 → 12 | 12 → 70 | 0 | 0 | 8 → 15 | 3 → 9 | 9 → 46 | 208 | 0 | Pass |
| `ramayana-flight` | 0 | 0 | 0 | 38 → 70 | 0 | 3 → 4 | 0 | 0 | 0 | Pass |
| `ramayana-kin` | 3 → 11 | 14 → 68 | 0 | 0 | 0 | 3 → 9 | 0 | 0 | 0 | Pass |
| `ramayana-timeline` | 1 → 7 | 29 → 87 | 29 → 69 | 0 | 0 | 3 → 9 | 0 | 0 | 0 | Pass |
| `reamde-and-fall` | 0 | 0 | 0 | 84 | 0 | 8 → 9 | 0 | 0 | 0 | Pass |
| `reamde-and-fall-itinerary` | 0 | 0 | 0 | 10 | 0 | 6 → 7 | 0 | 0 | 0 | Pass |
| `reamde-and-fall-land` | 3 → 20 | 8 → 103 | 0 | 0 | 22 | 12 → 20 | 5 → 80 | 50 → 61 | 0 | Pass |
| `reamde-and-fall-timeline` | 2 → 8 | 22 → 88 | 22 → 60 | 0 | 0 | 12 → 19 | 3 | 0 | 0 | Pass |
| `red-chamber-kin` | 2 | 9 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | P0 |
| `river-of-stars` | 0 | 0 | 0 | 69 → 89 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `river-of-stars-kin` | 2 → 14 | 5 → 80 | 0 | 0 | 0 | 2 → 8 | 0 | 0 | 0 | Pass |
| `river-of-stars-road` | 1 → 16 | 5 → 89 | 0 | 0 | 1 → 11 | 1 → 6 | 4 → 66 | 288 → 385 | 0 | Pass |
| `river-of-stars-timeline` | 4 → 7 | 15 → 107 | 15 → 107 | 0 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `rizal` | 0 | 0 | 0 | 100 → 105 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `rizal-kin` | 0 → 8 | 0 → 50 | 0 | 0 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `rizal-land` | 2 → 11 | 14 → 57 | 0 | 0 | 1 → 6 | 2 → 9 | 12 → 46 | 184 → 261 | 0 | Pass |
| `robinson-crusoe` | 2 → 11 | 19 → 76 | 0 | 0 | 4 → 8 | 1 → 9 | 12 → 41 | 60 → 114 | 0 | Pass |
| `robinson-crusoe-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `robinson-crusoe-timeline` | 1 → 6 | 31 → 103 | 31 → 89 | 0 | 0 | 1 → 10 | 0 | 0 | 0 | Pass |
| `roland` | 1 → 16 | 6 → 94 | 0 | 0 | 11 → 12 | 9 | 5 → 65 | 67 → 227 | 0 | Pass |
| `roland-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `roland-timeline` | 1 → 6 | 38 → 79 | 38 → 79 | 0 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `sarantine-mosaic` | 2 → 15 | 10 → 104 | 0 | 0 | 0 | 4 → 8 | 8 → 74 | 606 → 832 | 0 | Pass |
| `sarantine-mosaic-gifts` | 0 | 0 | 0 | 66 → 80 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `sarantine-mosaic-kin` | 0 → 7 | 0 → 45 | 0 | 0 | 0 | 4 → 8 | 0 | 0 | 0 | Pass |
| `sarantine-mosaic-timeline` | 2 → 14 | 24 → 131 | 24 → 131 | 0 | 0 | 2 → 8 | 0 | 0 | 0 | Pass |
| `seveneves` | 1 → 13 | 2 → 70 | 0 | 0 | 0 | 4 → 14 | 1 → 57 | 0 | 2 → 0 | Pass |
| `seveneves-council` | 0 | 0 | 0 | 68 → 69 | 0 | 7 → 13 | 0 | 0 | 2 → 0 | Pass |
| `seveneves-timeline` | 1 → 9 | 20 → 166 | 20 → 78 | 0 | 0 | 7 → 16 | 0 | 0 | 2 → 0 | Pass |
| `shadows-of-the-apt` | 10 → 17 | 27 → 76 | 0 | 0 | 5 → 6 | 13 → 22 | 17 → 59 | 136 → 289 | 0 | Pass |
| `shadows-of-the-apt-kin` | 0 → 12 | 0 → 56 | 0 | 0 | 0 | 6 → 13 | 0 | 0 | 0 | Pass |
| `shadows-of-the-apt-timeline` | 10 | 30 → 76 | 30 → 76 | 0 | 0 | 13 → 23 | 0 | 0 | 0 | Pass |
| `shorter-works` | 0 | 0 | 0 | 49 → 74 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-beans` | 0 | 0 | 0 | 38 → 82 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-cable` | 5 → 12 | 20 → 53 | 0 | 0 | 30 | 17 → 20 | 15 → 36 | 0 | 0 | Pass |
| `shorter-works-crossroads` | 0 | 0 | 0 | 59 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shorter-works-gardens` | 0 | 0 | 0 | 39 → 80 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-jipi` | 0 | 0 | 0 | 60 → 101 | 0 | 2 → 6 | 0 | 0 | 1 → 0 | Pass |
| `shorter-works-lounge` | 0 | 0 | 0 | 38 → 117 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-mail` | 0 | 0 | 0 | 36 → 99 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-search` | 0 | 0 | 0 | 38 → 68 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-slashdot` | 0 | 0 | 0 | 40 → 71 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-smile` | 0 | 0 | 0 | 61 → 82 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shorter-works-tower` | 0 | 0 | 0 | 87 → 118 | 0 | 2 → 4 | 0 | 0 | 0 | Pass |
| `shorter-works-watch` | 0 | 0 | 0 | 64 → 115 | 0 | 2 → 5 | 0 | 0 | 1 → 0 | Pass |
| `simplicissimus` | 2 → 11 | 11 → 81 | 0 | 0 | 1 → 6 | 2 → 13 | 8 → 63 | 158 → 246 | 0 | Pass |
| `simplicissimus-itinerary` | 0 | 0 | 0 | 10 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `simplicissimus-timeline` | 1 → 6 | 23 → 87 | 23 → 84 | 0 | 0 | 2 → 17 | 0 | 0 | 0 | Pass |
| `snow-crash` | 2 → 12 | 12 → 93 | 0 | 0 | 0 | 11 → 21 | 10 → 81 | 122 → 293 | 0 | Pass |
| `snow-crash-cards` | 0 | 0 | 0 | 71 → 109 | 0 | 4 → 6 | 0 | 0 | 0 | Pass |
| `snow-crash-timeline` | 1 → 7 | 6 → 71 | 9 → 71 | 0 | 0 | 7 → 24 | 0 | 0 | 0 | Pass |
| `sprawl` | 0 | 0 | 0 | 76 | 0 | 10 → 15 | 0 | 0 | 6 → 0 | Pass |
| `sprawl-crossings` | 4 → 9 | 10 → 74 | 0 | 0 | 32 | 13 → 45 | 6 → 61 | 43 → 134 | 2 → 0 | Pass |
| `sprawl-escape` | 2 → 8 | 6 → 42 | 0 | 0 | 28 | 7 → 17 | 4 → 30 | 69 → 217 | 0 | Pass |
| `sprawl-fare` | 0 | 0 | 0 | 61 | 0 | 2 → 4 | 0 | 0 | 0 | Pass |
| `sprawl-hotel` | 0 | 0 | 0 | 63 → 103 | 0 | 2 → 11 | 0 | 0 | 0 | Pass |
| `sprawl-kin` | 0 → 8 | 0 → 43 | 0 | 0 | 0 | 8 → 18 | 0 | 0 | 6 → 0 | Pass |
| `sprawl-nighttown` | 2 → 8 | 6 → 35 | 0 | 0 | 0 | 2 → 7 | 4 → 27 | 193 → 947 | 0 | P1 |
| `sprawl-timeline` | 3 → 9 | 34 → 125 | 34 → 83 | 0 | 0 | 18 → 34 | 0 | 0 | 10 → 0 | Pass |
| `stormlight` | 5 → 30 | 16 → 151 | 0 | 0 | 0 | 9 → 39 | 11 → 96 | 450 → 1293 | 1 → 0 | Pass |
| `stormlight-accounts` | 0 | 0 | 0 | 53 | 0 | 6 | 0 | 0 | 1 → 0 | Pass |
| `stormlight-dawnshard` | 1 → 8 | 5 → 64 | 0 | 0 | 0 | 3 → 8 | 4 → 45 | 101 → 867 | 1 → 0 | P1 |
| `stormlight-dawnshard-timeline` | 1 → 6 | 9 → 77 | 9 → 77 | 0 | 0 | 3 → 8 | 0 | 0 | 1 → 0 | Pass |
| `stormlight-edgedancer` | 1 → 8 | 10 → 77 | 0 | 0 | 2 | 4 → 9 | 9 → 63 | 193 → 234 | 0 | Pass |
| `stormlight-edgedancer-timeline` | 1 → 6 | 12 → 86 | 12 → 85 | 0 | 0 | 4 → 9 | 0 | 0 | 0 | Pass |
| `stormlight-kin` | 0 → 11 | 0 → 61 | 0 | 0 | 0 | 6 → 20 | 0 | 0 | 0 | P1 |
| `stormlight-timeline` | 5 | 30 → 130 | 30 → 130 | 0 | 0 | 9 → 39 | 0 | 0 | 1 → 0 | Pass |
| `sundiata` | 0 | 0 | 0 | 36 → 66 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `sundiata-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 10 | 0 | 0 | 0 | Pass |
| `sundiata-land` | 4 → 8 | 20 → 46 | 0 | 0 | 6 | 3 → 11 | 15 → 36 | 132 → 232 | 0 | Pass |
| `sundiata-timeline` | 2 → 5 | 20 → 78 | 20 → 53 | 0 | 0 | 2 → 13 | 0 | 0 | 0 | Pass |
| `tacitus` | 0 | 0 | 0 | 78 → 87 | 0 | 8 → 9 | 0 | 0 | 0 | Pass |
| `tacitus-itinerary` | 0 | 0 | 0 | 10 | 0 | 7 → 11 | 0 | 0 | 0 | Pass |
| `tacitus-kin` | 0 → 6 | 0 → 38 | 0 | 0 | 0 | 17 → 37 | 0 | 0 | 0 | Pass |
| `tacitus-land` | 2 → 12 | 7 → 63 | 0 | 0 | 1 → 7 | 17 → 44 | 5 → 39 | 89 | 0 | Pass |
| `tacitus-timeline` | 1 → 7 | 29 → 105 | 29 → 67 | 0 | 0 | 30 → 50 | 0 | 0 | 0 | Pass |
| `termination-shock` | 3 → 14 | 12 → 77 | 0 | 0 | 2 → 24 | 6 → 18 | 9 → 63 | 95 → 265 | 0 | Pass |
| `termination-shock-itinerary` | 0 | 0 | 0 | 10 | 0 | 2 → 8 | 0 | 0 | 0 | Pass |
| `termination-shock-timeline` | 2 → 5 | 20 → 89 | 16 → 70 | 0 | 0 | 2 → 14 | 0 | 0 | 0 | P1 |
| `terra-ignota` | 6 | 14 | 0 | 0 | 0 | 6 | 8 | 284 | 0 | P0 |
| `terra-ignota-kin` | 5 | 14 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | P0 |
| `terrible-worlds` | 0 | 0 | 0 | 26 → 101 | 0 | 2 → 17 | 0 | 0 | 0 | Pass |
| `terrible-worlds-balcony` | 0 | 0 | 0 | 65 → 84 | 0 | 2 → 16 | 0 | 0 | 0 | Pass |
| `terrible-worlds-crypts` | 0 | 0 | 0 | 145 → 154 | 0 | 2 → 10 | 0 | 0 | 0 | Pass |
| `terrible-worlds-hunger` | 0 | 0 | 0 | 30 → 74 | 0 | 3 → 20 | 0 | 0 | 0 | Pass |
| `terrible-worlds-lift` | 0 | 0 | 0 | 82 → 102 | 0 | 2 → 17 | 0 | 0 | 0 | Pass |
| `terrible-worlds-meeting` | 0 | 0 | 0 | 140 → 129 | 0 | 4 → 15 | 0 | 0 | 0 | Pass |
| `terrible-worlds-ogres` | 0 | 0 | 0 | 62 → 74 | 0 | 3 → 20 | 0 | 0 | 0 | Pass |
| `terrible-worlds-underhill` | 0 | 0 | 0 | 70 → 80 | 0 | 2 → 8 | 0 | 0 | 0 | Pass |
| `terrible-worlds-zone` | 0 | 0 | 0 | 30 → 92 | 0 | 2 → 14 | 0 | 0 | 0 | Pass |
| `the-last-light-of-the-sun` | 3 → 15 | 14 → 83 | 0 | 0 | 4 → 17 | 1 → 17 | 11 → 59 | 358 → 368 | 0 | Pass |
| `the-last-light-of-the-sun-claim` | 0 | 0 | 0 | 46 → 58 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `the-last-light-of-the-sun-kin` | 0 → 6 | 0 → 35 | 0 | 0 | 0 | 3 → 21 | 0 | 0 | 0 | Pass |
| `the-last-light-of-the-sun-timeline` | 1 → 9 | 20 → 131 | 20 → 102 | 0 | 0 | 1 → 19 | 0 | 0 | 0 | Pass |
| `the-lions-of-al-rassan` | 1 → 14 | 5 → 80 | 0 | 0 | 3 → 6 | 1 → 14 | 4 → 65 | 122 → 136 | 0 | Pass |
| `the-lions-of-al-rassan-kin` | 0 → 9 | 0 → 52 | 0 | 0 | 0 | 1 → 20 | 0 | 0 | 0 | Pass |
| `the-lions-of-al-rassan-testimony` | 0 | 0 | 0 | 29 → 55 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `the-lions-of-al-rassan-timeline` | 1 → 13 | 13 → 133 | 13 → 95 | 0 | 0 | 1 → 25 | 0 | 0 | 0 | Pass |
| `theban-plays` | 0 | 0 | 0 | 92 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `theban-plays-kin` | 0 → 7 | 0 → 45 | 0 | 0 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `theban-plays-land` | 5 → 20 | 13 → 72 | 0 | 0 | 0 | 1 → 15 | 8 → 44 | 217 → 320 | 0 | Pass |
| `things-fall-apart-kin` | 0 → 6 | 0 → 46 | 0 | 0 | 0 | 3 → 25 | 0 | 0 | 0 | Pass |
| `things-fall-apart-land` | 11 → 19 | 24 → 60 | 0 | 0 | 0 → 6 | 1 → 27 | 13 → 40 | 124 → 192 | 0 | Pass |
| `three-kingdoms` | 0 | 0 | 0 | 205 → 206 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `three-kingdoms-kin` | 0 → 9 | 0 → 50 | 0 | 0 | 0 | 1 → 11 | 0 | 0 | 0 | Pass |
| `three-kingdoms-land` | 5 → 13 | 11 → 46 | 0 | 0 | 25 | 5 → 7 | 6 → 33 | 247 → 203 | 0 | Pass |
| `three-kingdoms-timeline` | 1 → 9 | 36 → 163 | 36 → 73 | 0 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `tigana` | 3 → 11 | 5 → 71 | 0 | 0 | 4 → 21 | 1 → 12 | 2 → 53 | 309 | 0 | Pass |
| `tigana-faces` | 0 | 0 | 0 | 31 → 72 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `tigana-kin` | 0 → 7 | 0 → 43 | 0 | 0 | 0 | 4 → 11 | 0 | 0 | 0 | P1 |
| `tigana-timeline` | 2 → 7 | 19 → 69 | 21 → 66 | 0 | 0 | 3 → 11 | 0 | 0 | 0 | Pass |
| `tom-jones` | 2 → 13 | 14 → 84 | 0 | 0 | 3 → 6 | 13 → 15 | 10 → 58 | 227 → 233 | 0 | Pass |
| `tom-jones-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `tom-jones-timeline` | 1 → 8 | 12 → 114 | 18 → 100 | 0 | 0 | 1 → 11 | 0 | 0 | 0 | Pass |
| `tyrant-philosophers` | 2 → 7 | 5 → 44 | 0 | 0 | 0 | 1 → 49 | 3 → 37 | 159 → 1546 | 0 | P1 |
| `tyrant-philosophers-gift` | 0 | 0 | 0 | 72 → 74 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `tyrant-philosophers-siege` | 0 | 0 | 0 | 79 → 91 | 0 | 4 → 28 | 0 | 0 | 0 | Pass |
| `tyrant-philosophers-tent` | 3 → 8 | 6 → 45 | 0 | 0 | 0 | 1 → 58 | 3 → 37 | 109 → 1539 | 0 | P1 |
| `tyrant-philosophers-tent-timeline` | 1 → 6 | 19 → 97 | 19 → 58 | 0 | 0 | 1 → 58 | 0 | 0 | 0 | P1 |
| `tyrant-philosophers-tent-voices` | 0 | 0 | 0 | 41 → 95 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `tyrant-philosophers-timeline` | 1 → 6 | 19 → 97 | 19 → 58 | 0 | 0 | 1 → 49 | 1 | 0 | 0 | P1 |
| `under-heaven` | 5 → 12 | 13 → 56 | 0 | 0 | 8 → 20 | 1 → 12 | 6 → 42 | 157 | 0 | Pass |
| `under-heaven-kin` | 0 → 9 | 0 → 47 | 0 | 0 | 0 | 1 → 10 | 0 | 0 | 0 | Pass |
| `under-heaven-letter` | 0 | 0 | 0 | 23 → 58 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `under-heaven-timeline` | 1 → 9 | 18 → 133 | 18 → 72 | 0 | 0 | 1 → 12 | 0 | 0 | 0 | Pass |
| `war-worlds` | 3 → 11 | 16 → 65 | 0 | 0 | 1 → 9 | 18 → 49 | 13 → 50 | 170 → 235 | 0 | Pass |
| `war-worlds-itinerary` | 0 | 0 | 0 | 10 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `war-worlds-timeline` | 2 → 5 | 15 → 59 | 15 → 59 | 0 | 0 | 1 → 28 | 0 | 0 | 0 | Pass |
| `water-margin` | 0 | 0 | 0 | 148 → 150 | 0 | 1 → 11 | 0 | 0 | 0 | Pass |
| `water-margin-kin` | 0 → 6 | 0 → 44 | 0 | 0 | 0 | 1 → 13 | 0 | 0 | 0 | Pass |
| `water-margin-land` | 4 → 11 | 16 → 65 | 0 | 0 | 0 → 8 | 1 → 15 | 10 → 52 | 206 | 0 | Pass |
| `water-margin-timeline` | 2 → 8 | 32 → 104 | 29 → 72 | 0 | 0 | 1 → 26 | 0 | 0 | 0 | Pass |
| `winesburg` | 0 | 0 | 0 | 114 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `winesburg-land` | 4 → 13 | 14 → 78 | 0 | 0 | 1 → 3 | 1 → 10 | 10 → 62 | 240 → 712 | 0 | Pass |
| `winesburg-timeline` | 1 → 9 | 15 → 111 | 15 → 97 | 0 | 0 | 1 → 9 | 0 | 0 | 0 | Pass |
| `written-on-the-dark` | 2 → 11 | 5 → 66 | 0 | 0 | 0 | 1 → 51 | 3 → 53 | 294 → 1020 | 0 | P1 |
| `written-on-the-dark-kin` | 0 → 7 | 0 → 37 | 0 | 0 | 0 | 1 → 38 | 0 | 0 | 0 | Pass |
| `written-on-the-dark-score` | 0 | 0 | 0 | 66 → 126 | 0 | 1 → 24 | 0 | 0 | 0 | Pass |
| `written-on-the-dark-timeline` | 2 → 8 | 21 → 107 | 14 → 69 | 0 | 0 | 4 → 70 | 0 | 0 | 1 → 0 | Pass |
| `ysabel` | 0 | 0 | 0 | 29 → 61 | 0 | 2 → 10 | 0 | 0 | 0 | Pass |
| `ysabel-aix` | 3 → 16 | 8 → 101 | 0 | 0 | 0 | 5 → 13 | 5 → 67 | 158 → 308 | 0 | Pass |
| `ysabel-kin` | 0 → 5 | 0 → 49 | 0 | 0 | 0 | 3 → 12 | 0 | 0 | 0 | Pass |
| `ysabel-timeline` | 1 → 11 | 19 → 265 | 19 → 111 | 0 | 0 | 5 → 13 | 0 | 0 | 0 | Pass |
| `chickamauga` | 0 | 0 | 0 | 235 → 240 | 0 | 2 → 6 | 0 | 0 | 0 | Pass |
| `chickamauga-land` | 1 → 8 | 12 → 66 | 0 | 0 | 1 | 1 → 7 | 11 → 53 | 361 → 414 | 0 | Pass |
| `conference-of-the-birds` | 0 | 0 | 0 | 156 → 160 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `conference-of-the-birds-land` | 2 → 9 | 10 → 58 | 0 | 0 | 14 | 4 → 5 | 8 → 49 | 174 → 353 | 0 | Pass |
| `house-of-leaves` | 2 → 10 | 7 → 63 | 0 | 0 | 0 | 5 → 119 | 5 → 53 | 147 → 1001 | 1 → 0 | P1 |
| `house-of-leaves-testimony` | 0 | 0 | 0 | 8 | 0 | 9 → 27 | 0 | 0 | 0 | Pass |
| `jataka-tales` | 0 | 0 | 0 | 79 → 88 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `jataka-tales-pond` | 1 → 8 | 3 → 45 | 0 | 0 | 0 | 1 → 5 | 1 → 25 | 214 → 516 | 0 | Pass |
| `kojiki` | 0 | 0 | 0 | 65 → 85 | 0 | 3 → 8 | 0 | 0 | 0 | Pass |
| `kojiki-land` | 2 → 17 | 8 → 98 | 0 | 0 | 0 | 2 → 41 | 6 → 81 | 283 → 643 | 0 | Pass |
| `made-things` | 0 | 0 | 0 | 113 | 0 | 8 → 13 | 0 | 0 | 0 | Pass |
| `made-things-land` | 3 → 18 | 6 → 116 | 0 | 0 | 0 | 2 → 51 | 3 → 95 | 337 → 1109 | 0 | Pass |
| `open-window` | 3 → 8 | 9 → 41 | 0 | 0 | 0 | 1 → 7 | 6 → 33 | 354 → 1032 | 0 | P1 |
| `open-window-testimony` | 0 | 0 | 0 | 8 → 9 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `pedro-paramo` | 1 → 8 | 8 → 70 | 0 | 0 | 0 | 2 → 5 | 7 → 62 | 280 → 787 | 0 | P1 |
| `pedro-paramo-testimony` | 0 | 0 | 0 | 8 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `pillow-book` | 3 → 15 | 9 → 59 | 0 | 0 | 0 → 6 | 3 → 14 | 6 → 44 | 266 → 460 | 0 | Pass |
| `pillow-book-cuckoos` | 0 | 0 | 0 | 143 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `service-model` | 0 | 0 | 0 | 77 → 119 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `service-model-register` | 0 | 0 | 0 | 136 → 139 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `service-model-schedule` | 0 | 0 | 0 | 90 → 117 | 0 | 1 → 6 | 0 | 0 | 0 | Pass |
| `signal-man` | 4 | 23 | 0 | 0 | 0 | 1 | 10 | 710 | 0 | P1 |
| `story-of-an-hour` | 2 → 6 | 7 → 38 | 0 | 0 | 0 | 3 → 5 | 5 → 32 | 157 → 512 | 0 | Pass |
| `story-of-an-hour-testimony` | 0 | 0 | 0 | 8 | 0 | 3 → 5 | 0 | 0 | 0 | Pass |
| `udolpho` | 2 | 15 | 0 | 0 | 0 | 1 | 13 | 335 | 0 | P1 |
| `broken-empire-solomon` | 0 | 0 | 0 | 102 → 107 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `collaborations-podcast` | 0 | 0 | 0 | 334 | 0 | 3 → 5 | 0 | 0 | 0 | Pass |
| `culture-earth-timeline` | 1 → 6 | 11 → 56 | 11 → 56 | 0 | 0 | 6 → 15 | 0 | 0 | 0 | Pass |
| `dogs-of-war` | 0 | 0 | 0 | 48 → 60 | 0 | 1 → 8 | 0 | 0 | 0 | Pass |
| `dogs-of-war-bear-head` | 0 | 0 | 0 | 125 → 133 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `dogs-of-war-bear-head-timeline` | 1 → 5 | 15 → 108 | 15 → 61 | 0 | 0 | 1 → 47 | 2 → 3 | 0 | 0 | Pass |
| `dogs-of-war-bee-speaker` | 0 | 0 | 0 | 61 → 70 | 0 | 2 → 9 | 0 | 0 | 0 | Pass |
| `dogs-of-war-bee-speaker-timeline` | 1 → 5 | 16 → 109 | 16 → 69 | 0 | 0 | 1 → 54 | 0 → 3 | 0 | 0 | P1 |
| `dogs-of-war-timeline` | 1 → 5 | 16 → 111 | 16 → 68 | 0 | 0 | 1 → 53 | 1 → 4 | 0 | 0 | Pass |
| `echoes-of-the-fall-basin` | 1 → 9 | 5 → 49 | 0 | 0 | 3 → 7 | 1 → 18 | 4 → 32 | 228 → 244 | 0 | Pass |
| `echoes-of-the-fall-basin-farewells` | 0 | 0 | 0 | 34 → 56 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `echoes-of-the-fall-basin-kin` | 0 → 6 | 0 → 38 | 0 | 0 | 0 | 2 → 17 | 0 | 0 | 0 | Pass |
| `echoes-of-the-fall-basin-timeline` | 1 → 5 | 21 → 72 | 21 → 72 | 0 | 0 | 1 → 25 | 0 | 0 | 0 | Pass |
| `final-architecture-child` | 0 | 0 | 0 | 74 → 78 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `final-architecture-child-flight` | 2 → 12 | 4 → 49 | 0 | 0 | 0 | 1 → 12 | 2 → 37 | 0 | 0 | P1 |
| `final-architecture-child-timeline` | 1 → 9 | 19 → 96 | 19 → 74 | 0 | 0 | 3 → 14 | 0 | 0 | 0 | P1 |
| `library-trilogy-missing-pages` | 0 | 0 | 0 | 101 → 105 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `low-town-locket` | 0 | 0 | 0 | 38 → 54 | 0 | 1 → 10 | 0 | 0 | 0 | P1 |
| `low-town-locket-kin` | 0 → 9 | 0 → 48 | 0 | 0 | 0 | 1 → 30 | 0 | 0 | 0 | P1 |
| `low-town-locket-study` | 1 → 8 | 8 → 63 | 0 | 0 | 0 | 1 → 7 | 7 → 46 | 211 → 361 | 0 | Pass |
| `low-town-locket-timeline` | 1 → 9 | 14 → 165 | 14 → 62 | 0 | 0 | 1 → 37 | 0 | 0 | 0 | P1 |
| `low-town-tin` | 0 | 0 | 0 | 32 → 53 | 0 | 1 → 8 | 0 | 0 | 0 | Pass |
| `low-town-tin-kin` | 0 → 9 | 0 → 44 | 0 | 0 | 0 | 1 → 28 | 0 | 0 | 0 | P1 |
| `low-town-tin-rooms` | 1 → 8 | 7 → 67 | 0 | 0 | 0 | 1 → 12 | 6 → 52 | 225 → 358 | 0 | P1 |
| `low-town-tin-timeline` | 1 → 6 | 16 → 74 | 16 → 35 | 0 | 0 | 1 → 13 | 0 | 0 | 0 | P1 |
| `shadows-of-the-apt-ironclad` | 0 | 0 | 0 | 123 | 0 | 3 → 4 | 0 | 0 | 0 | Pass |
| `shadows-of-the-apt-limnia` | 0 | 0 | 0 | 204 | 0 | 3 → 4 | 0 | 0 | 0 | Pass |
| `shadows-of-the-apt-old-blood` | 0 | 0 | 0 | 82 | 0 | 2 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds` | 0 | 0 | 0 | 54 → 94 | 0 | 3 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds-ascension` | 0 | 0 | 0 | 30 → 58 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds-belts` | 0 | 0 | 0 | 29 → 81 | 0 | 5 → 6 | 0 | 0 | 1 → 0 | Pass |
| `shared-worlds-blade` | 0 | 0 | 0 | 37 → 77 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds-cannon` | 0 | 0 | 0 | 78 → 105 | 0 | 2 → 5 | 0 | 0 | 0 | Pass |
| `shared-worlds-darkness` | 0 | 0 | 0 | 27 → 102 | 0 | 3 → 6 | 0 | 0 | 0 | Pass |
| `shared-worlds-deluge` | 0 | 0 | 0 | 63 → 106 | 0 | 6 → 8 | 0 | 0 | 0 | Pass |
| `shared-worlds-donald` | 0 | 0 | 0 | 27 → 80 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds-giants` | 0 | 0 | 0 | 25 → 79 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds-road` | 0 | 0 | 0 | 31 → 76 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds-ruin` | 0 | 0 | 0 | 63 → 96 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shared-worlds-stars` | 0 | 0 | 0 | 24 → 70 | 0 | 1 → 5 | 0 | 0 | 0 | Pass |
| `shared-worlds-web` | 0 | 0 | 0 | 35 → 83 | 0 | 1 → 4 | 0 | 0 | 0 | Pass |
| `shorter-works-graphomane` | 0 | 0 | 0 | 52 → 75 | 0 | 5 | 0 | 0 | 0 | Pass |
| `shorter-works-remarks` | 0 | 0 | 0 | 46 → 53 | 0 | 4 | 0 | 0 | 0 | Pass |
| `tyrant-philosophers-gate` | 1 → 6 | 3 → 42 | 0 | 0 | 0 | 1 → 80 | 2 → 36 | 204 → 1600 | 0 | P1 |
| `tyrant-philosophers-gate-pay` | 0 | 0 | 0 | 136 → 137 | 0 | 1 → 7 | 0 | 0 | 0 | Pass |
| `tyrant-philosophers-gate-timeline` | 1 → 6 | 16 → 94 | 16 → 55 | 0 | 0 | 1 → 84 | 1 | 0 | 0 | P1 |
| `tyrant-philosophers-window` | 2 → 7 | 6 → 45 | 0 | 0 | 0 | 1 → 75 | 4 → 38 | 152 → 1440 | 0 | P1 |
| `tyrant-philosophers-window-timeline` | 1 → 6 | 16 → 94 | 16 → 55 | 0 | 0 | 1 → 76 | 0 | 0 | 0 | P1 |

## Reproduction

Run `node tools/depth.js --check` to verify the current inventory and `make depth-audit` for the strict gate. Regenerate this report in a checkout containing both historical revisions.

```sh
mkdir -p .scratch/depth-main
git archive e7d32d1c data | tar -x -C .scratch/depth-main
node tools/depth.js --spec .scratch/depth-main/data/collection.json --write .scratch/depth-main/audit.json
git show f94fd117:research/depth-audit.json > .scratch/depth-main/start.json
node tools/depth-report.js .scratch/depth-main/audit.json .scratch/depth-main/start.json > research/depth-report.md
```

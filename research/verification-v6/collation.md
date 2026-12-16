# Checking passage references against the Gutenberg texts

[All works](register.md) · [Structured evidence](collation.json) · [Reading the two Rizal novels](asia.md#rizal)

All 2,595 passage digests in this sample match. In The Social Cancer, 33 ranges have moved forward two lines. The other 2,562 ranges still match at their recorded positions.

## A change of address in the first Rizal novel

Use the [Derbyshire translation of Noli Me Tángere](https://www.gutenberg.org/cache/epub/6737/pg6737.txt) only with the matching file digest. The [older record](../expansion-v4/rizal.json) describes 20,979 lines. This copy has 20,981. Each of the 63 chapter headings and titles, and the epilogue heading, occurs two lines later. That includes the first chapter at 1,925 and the epilogue at 19,183. The 23 scene passages and ten additional references below all match after that shift. The 35 checked passages of [El Filibusterismo](https://www.gutenberg.org/cache/epub/10676/pg10676.txt) still match at their original addresses.

Use the zero-based JSON paths in the first column to find each entry. Both sets of text line numbers start at one and include the last line. The shift is verified at these anchors. Other references, including the imprint, need their own checks.

| Path within rizal.json | Original | Checked copy |
|---|---:|---:|
| `/scenes/dinner` | 1928–1946 | 1930–1948 |
| `/scenes/return` | 2417–2419 | 2419–2421 |
| `/scenes/father` | 2448–2454 | 2450–2456 |
| `/scenes/marriage` | 3386–3400 | 3388–3402 |
| `/scenes/daughter` | 3402–3429 | 3404–3431 |
| `/scenes/compact` | 3461–3475 | 3463–3477 |
| `/scenes/departure` | 3790–3799 | 3792–3801 |
| `/scenes/town` | 4186–4196 | 4188–4198 |
| `/scenes/grave` | 4748–4760 | 4750–4762 |
| `/scenes/brothers` | 5292–5307 | 5294–5309 |
| `/scenes/alone` | 5550–5560 | 5552–5562 |
| `/scenes/pilot` | 7712–7731 | 7714–7733 |
| `/scenes/stone` | 10599–10613 | 10601–10615 |
| `/scenes/defense` | 11245–11274 | 11247–11276 |
| `/scenes/broken` | 11575–11586 | 11577–11588 |
| `/scenes/arrest` | 16553–16568 | 16555–16570 |
| `/scenes/letters` | 18337–18359 | 18339–18361 |
| `/scenes/swimmer` | 18655–18662 | 18657–18664 |
| `/scenes/cloister` | 18805–18824 | 18807–18826 |
| `/scenes/hut` | 18848–18853 | 18850–18855 |
| `/scenes/request` | 19123–19153 | 19125–19155 |
| `/scenes/smoke` | 19158–19176 | 19160–19178 |
| `/scenes/silence` | 19369–19385 | 19371–19387 |
| `/geography/controls/1701668/citation` | 1938–1938 | 1940–1940 |
| `/geography/controls/1724936/citation` | 1931–1931 | 1933–1933 |
| `/geography/controls/1696817/citation` | 3180–3180 | 3182–3182 |
| `/geography/controls/1688216/citation` | 3395–3395 | 3397–3397 |
| `/geography/controls/1703320/citation` | 3386–3386 | 3388–3388 |
| `/geography/controls/1730501/citation` | 3249–3249 | 3251–3251 |
| `/geography/controls/1685146/citation` | 3407–3407 | 3409–3409 |
| `/geography/controls/1696395/citation` | 3408–3408 | 3410–3410 |
| `/geography/controls/1697376/citation` | 3409–3409 | 3411–3411 |
| `/unplaced/0/citation` | 19998–19999 | 20000–20001 |

## What was compared

The sample covers expansion dossiers that name a Gutenberg cache text and store a numeric pair in `lines` alongside a hexadecimal passage hash. It includes repeated citations, overlapping passages and shortened digests. A whole-file hash on the Chickamauga edition is excluded from the passage count. The Sherlock Holmes tests here cover the Adventures corpus. Other collections, standalone verse identifiers, unpaired line references and editions in other formats are outside this test.

Decode UTF-8, split into lines counting blanks, select the inclusive range and join with LF, without a final separator. For the Adventures, join with one space as in the earlier test. Compare SHA-256 at the length stored by the dossier. The structured record pins all 42 distinct files by their raw bytes. Exact matches for the recorded hash lengths and these copies. Matching text does not establish a reading or identify the source of the change.

| Earlier dossier | Gutenberg text and number of references | Total |
|---|---|---:|
| [sherlock-holmes](../../research/expansion-v3/sherlock-holmes.md) | [1661](https://www.gutenberg.org/cache/epub/1661/pg1661.txt) × 36 | 36 |
| [anabasis](../../research/expansion-v4/anabasis.md) | [1170](https://www.gutenberg.org/cache/epub/1170/pg1170.txt) × 89 | 89 |
| [anna-karenina](../../research/expansion-v4/anna-karenina.md) | [1399](https://www.gutenberg.org/cache/epub/1399/pg1399.txt) × 55 | 55 |
| [betrothed](../../research/expansion-v4/betrothed.md) | [35155](https://www.gutenberg.org/cache/epub/35155/pg35155.txt) × 71 | 71 |
| [burnt-njal](../../research/expansion-v4/burnt-njal.md) | [597](https://www.gutenberg.org/cache/epub/597/pg597.txt) × 61 | 61 |
| [dead-souls](../../research/expansion-v4/dead-souls.md) | [1081](https://www.gutenberg.org/cache/epub/1081/pg1081.txt) × 66 | 66 |
| [gatsby-shandy](../../research/expansion-v4/gatsby-shandy.md) | [64317](https://www.gutenberg.org/cache/epub/64317/pg64317.txt) × 102 · [1079](https://www.gutenberg.org/cache/epub/1079/pg1079.txt) × 60 | 162 |
| [germinal](../../research/expansion-v4/germinal.md) | [56528](https://www.gutenberg.org/cache/epub/56528/pg56528.txt) × 75 | 75 |
| [golden-ass](../../research/expansion-v4/golden-ass.md) | [1666](https://www.gutenberg.org/cache/epub/1666/pg1666.txt) × 104 | 104 |
| [grettir](../../research/expansion-v4/grettir.md) | [347](https://www.gutenberg.org/cache/epub/347/pg347.txt) × 95 | 95 |
| [hindoo-tales](../../research/expansion-v4/hindoo-tales.md) | [11738](https://www.gutenberg.org/cache/epub/11738/pg11738.txt) × 108 | 108 |
| [jane-eyre](../../research/expansion-v4/jane-eyre.md) | [1260](https://www.gutenberg.org/cache/epub/1260/pg1260.txt) × 82 | 82 |
| [last-man](../../research/expansion-v4/last-man.md) | [18247](https://www.gutenberg.org/cache/epub/18247/pg18247.txt) × 118 | 118 |
| [lusiads](../../research/expansion-v4/lusiads.md) | [32528](https://www.gutenberg.org/cache/epub/32528/pg32528.txt) × 76 | 76 |
| [madame-bovary](../../research/expansion-v4/madame-bovary.md) | [2413](https://www.gutenberg.org/cache/epub/2413/pg2413.txt) × 118 | 118 |
| [middlemarch](../../research/expansion-v4/middlemarch.md) | [145](https://www.gutenberg.org/cache/epub/145/pg145.txt) × 71 | 71 |
| [moll-flanders](../../research/expansion-v4/moll-flanders.md) | [370](https://www.gutenberg.org/cache/epub/370/pg370.txt) × 90 | 90 |
| [nibelungenlied](../../research/expansion-v4/nibelungenlied.md) | [1151](https://www.gutenberg.org/cache/epub/1151/pg1151.txt) × 65 | 65 |
| [red-and-black](../../research/expansion-v4/red-and-black.md) | [44747](https://www.gutenberg.org/cache/epub/44747/pg44747.txt) × 114 | 114 |
| [rizal](../../research/expansion-v4/rizal.md) | [6737](https://www.gutenberg.org/cache/epub/6737/pg6737.txt) × 33 · [10676](https://www.gutenberg.org/cache/epub/10676/pg10676.txt) × 35 | 68 |
| [robinson-crusoe](../../research/expansion-v4/robinson-crusoe.md) | [521](https://www.gutenberg.org/cache/epub/521/pg521.txt) × 68 | 68 |
| [simplicissimus](../../research/expansion-v4/simplicissimus.md) | [33858](https://www.gutenberg.org/cache/epub/33858/pg33858.txt) × 60 | 60 |
| [tain](../../research/expansion-v4/tain.md) | [14391](https://www.gutenberg.org/cache/epub/14391/pg14391.txt) × 70 | 70 |
| [theban-plays](../../research/expansion-v4/theban-plays.md) | [31](https://www.gutenberg.org/cache/epub/31/pg31.txt) × 103 | 103 |
| [woman-in-white](../../research/expansion-v4/woman-in-white.md) | [583](https://www.gutenberg.org/cache/epub/583/pg583.txt) × 104 | 104 |
| [mandeville](../../research/expansion-v5/mandeville.md) | [782](https://www.gutenberg.org/cache/epub/782/pg782.txt) × 33 | 33 |
| [chickamauga](../../research/expansion-v6/chickamauga.md) | [13334](https://www.gutenberg.org/cache/epub/13334/pg13334.txt) × 36 | 36 |
| [euripides](../../research/expansion-v6/euripides.md) | [35173](https://www.gutenberg.org/cache/epub/35173/pg35173.txt) × 37 · [35451](https://www.gutenberg.org/cache/epub/35451/pg35451.txt) × 27 | 64 |
| [laxdaela](../../research/expansion-v6/laxdaela.md) | [17803](https://www.gutenberg.org/cache/epub/17803/pg17803.txt) × 20 · [347](https://www.gutenberg.org/cache/epub/347/pg347.txt) × 2 | 22 |
| [liaisons](../../research/expansion-v6/liaisons.md) | [52006](https://www.gutenberg.org/cache/epub/52006/pg52006.txt) × 59 | 59 |
| [open-window](../../research/expansion-v6/open-window.md) | [269](https://www.gutenberg.org/cache/epub/269/pg269.txt) × 53 | 53 |
| [owl-creek](../../research/expansion-v6/owl-creek.md) | [375](https://www.gutenberg.org/cache/epub/375/pg375.txt) × 42 · [13334](https://www.gutenberg.org/cache/epub/13334/pg13334.txt) × 6 | 48 |
| [plague-census](../../research/expansion-v6/plague-census.md) | [18247](https://www.gutenberg.org/cache/epub/18247/pg18247.txt) × 19 | 19 |
| [signal-man](../../research/expansion-v6/signal-man.md) | [1289](https://www.gutenberg.org/cache/epub/1289/pg1289.txt) × 40 | 40 |
| [jataka-tales](../../research/expansion-v7/jataka-tales.md) | [51880](https://www.gutenberg.org/cache/epub/51880/pg51880.txt) × 18 | 18 |
| [kalevala](../../research/expansion-v7/kalevala.md) | [5186](https://www.gutenberg.org/cache/epub/5186/pg5186.txt) × 20 | 20 |
| [martin-fierro](../../research/expansion-v7/martin-fierro.md) | [14765](https://www.gutenberg.org/cache/epub/14765/pg14765.txt) × 8 · [15066](https://www.gutenberg.org/cache/epub/15066/pg15066.txt) × 11 | 19 |
| [pillow-book](../../research/expansion-v7/pillow-book.md) | [76016](https://www.gutenberg.org/cache/epub/76016/pg76016.txt) × 16 | 16 |
| [water-margin](../../research/expansion-v7/water-margin.md) | [23863](https://www.gutenberg.org/cache/epub/23863/pg23863.txt) × 19 | 19 |

## Replay

Run from the repository root with Python 3. The offline check re-enumerates the original ranges and verifies the change list. To compare the passages, put the linked cache files in one directory as `6737.txt`, `10676.txt` and so on, preserving the bytes. Set `MYTHOGRAPH_PG_DIR` to that directory before running the same command. The test reports a changed file separately from a failed passage match. A later Gutenberg revision may require a new collation.

```sh
python3 -c 'import json; exec(json.load(open("research/verification-v6/collation.json"))["selfCheck"])'
```

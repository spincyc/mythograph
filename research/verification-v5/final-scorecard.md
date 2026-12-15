# Mythograph · Final research scorecard

**479 paired dossiers across 40 waves and 106 batches.** The [index](../INDEX.json) accounts for 480 JSON files and 480 Markdown files including the index and [summary](../SUMMARY.md). All JSON parsed strictly. No orphan, duplicate dossier ID or missing local file target was found. 329 IDs are explicit and 150 older records use their relative path without the extension.

## What ships and what is proposed

| Area | Repository at the engineering checkpoint | Research coverage |
|---|---|---|
| Visual grammars | 14 registered, 65 diagrams | 26 total with 12 proposals and 36 example datasets |
| Comparative atlases | 25 atlases, 226 cards | 40 total with 15 proposals and 176 more cards. 12 proposed timeline scopes have custom wording |
| Visual studies | 8 built pages | 26 total with 18 additional studies |
| Guided tours | 14 data records, 132 stops | All stops resolve. A guided player is still absent |
| Bible | 35,811 Douay-Rheims lines, 173 travel tracks, 1,709 stops | [Six suites](../bible-v2/), including eight landed routes with 124 stops |
| Collections | 58 collections, 228 sheets | 209 distinct editorial groups including the live collections, plus two separate author catalogues |
| Sheet blueprints | [Ten packs](../blueprints/) compile in memory alongside the live sheets | 40 proposed sheets, 120 style renders, 94 cards, 27 unions, 189 events, 357 analytical hit regions |

The collection count starts with the [144-entry taxonomy](../unification-v3/corpus-taxonomy.md), adds 42 new expansion subjects, 14 [Kay](../kay/reading-paths.md) groups and nine series or paired journeys. *Plague Census* extends *The Last Man*. The ten blueprints reuse earlier subjects. [Tchaikovsky](../tchaikovsky/series-guide.md) has 69 title records and [Stephenson](../stephenson/reading-paths.md) has 38 plus a link to the existing *Anathem* dossier. They include mixed forms of publication. The machine ledger lists the members of each count.

## Findings to carry forward

- [Reader audit](../audit-v3/comparisons-25-audit.md) verified all 358 destinations, including 98 verse links. A same-sheet genealogy selection can lose its highlight. Seven historical offsets moved. The original *Days* and *News* programs still rely on old array positions.
- [Canon audit](../audit-v3/bible-travels-and-citations-audit.md) matched the eight routes and all five measured Melville chapters, including 96. Canon lint passes the live corpus but accepts six corrupt fixtures in that audit. Review the flagged Homer and Virgil locators, Aeneid chronology, Melville bearing and four genealogy subtitles.
- [Four projection packs](../cartography-v2/) cover 25 frames and 247 placements from 218 distinct records. Worst rounding residual is 0.00687326 units on 1400 × 960. This measures arithmetic, leaving historical site uncertainty separate. The largest coastline fixture is 6003 bytes. The largest compiled blueprint thumbnail is 9989 bytes.
- [Twelve traditions](../expansion-v7/) distinguish Ani’s gates from the twelve hours in the Amduat. The [Kojiki](../expansion-v7/kojiki.md) and [Jātaka](../expansion-v7/jataka-tales.md) guides document replacement editions for two unrelated Gutenberg IDs. [Sundiata](../expansion-v7/sundiata.md) is secondary only. A primary label applies to the cited passage, edition or statement. Modern works often have sample access only.

Further guides cover [Terra Ignota](../terra-ignota/series-guide.md), [Hierarchy](../hierarchy/series-guide.md), [The Broken Empire](../broken-empire/series-guide.md), [The Library Trilogy](../library-trilogy/series-guide.md), [Sprawl](../sprawl/series-guide.md), [Narnia](../narnia/series-guide.md), [the Space Trilogy](../space-trilogy/series-guide.md), [The Pilgrim’s Progress](../pilgrims-progress/series-guide.md) and [the Dandelion Dynasty](../dandelion-dynasty/series-guide.md).

## Replay the freeze

Start from this commit with full Git history. The replay verifies all 364 prior pairs against [44e8bd5](https://github.com/spincyc/mythograph/tree/44e8bd58c057771bb9ca1416b1f7bb99342aa932). The engineering audit covers 16 commits and 167 paths after `24e3dd9` through [ed49242](https://github.com/spincyc/mythograph/tree/ed492428a7c4a52be100d9e397063343caf0d34c). [d8124ef](https://github.com/spincyc/mythograph/tree/d8124efcf501f8d4de8a155b1f59b1ec615918e3) pins the last Wave 39 pair.

Review the [offline program and result ledger](final-scorecard.json) before executing. From the repository root with assertions enabled, Git, Python 3.14 and Node 26 were used.

```sh
python3 -B -c 'import json; exec(json.load(open("research/verification-v5/final-scorecard.json"))["selfCheck"])'
```

The replay checks all 40 waves structurally and reruns all 114 Wave 36–39 programs. Each positive fixture passed. Traced exception handlers confirmed 2,735 mutation rejections, with 28 additional scorecard checks. The link scan checks local inline file targets. It leaves external availability, fragments, full-text collation and historical test reruns outside that count.

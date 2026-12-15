# Research verification and engineering priorities

[Manifest and runner](master-runner.json) · [All dossiers](../INDEX.json) · [Catalogue](../unification-v3/corpus-taxonomy.md) · [Starting revision](https://github.com/spincyc/mythograph/tree/c4562dced876b97cfa2183e0d76da9deca4d531b) · [Wave 28 input](https://github.com/spincyc/mythograph/tree/3ae7ff0f1cd41e3d51b64a08699d0837a17f295d)

## Run the checks

Use the root of a reviewed checkout with Python 3 and Node on PATH. Leave assertions enabled. The following command runs embedded programs with the permissions of your account. Review any incoming program changes before execution. The SHA-256 values measure drift within this snapshot. They cannot authenticate a replacement manifest.

```sh
python3 -c 'import json; exec(json.load(open("research/verification-v3/master-runner.json"))["selfCheck"])'
```

A passing run reports **80 child checks** and **15 rejected runner mutations**. It includes 79 Wave 22–27 dossiers and the Wave 28 catalogue. The parent checks its own roadmap directly. Each child runs its embedded positive and negative controls. Expect a nonzero exit on failure. First inspect the path in the failure report. To reproduce a single check, substitute that path for the runner path. Digest or index mismatches stop the run before launching any children.

| Wave | Checks | Examples of errors the checks should reject |
|---|---:|---|
| 22 | 6 | A linear sum of overlapping judges, a pedigree merged across witnesses or a supplemental heading passed off as bundled text |
| 23 | 12 | An unknown sheet or an out-of-range verse in a guided tour |
| 24 | 14 | A motif at a changed text position or a Homeric fleet total assigned to the other witness |
| 25 | 25 | A changed passage anchor, altered household or a plate using an unregistered input |
| 26 | 18 | A false identity across poems or a fictional address treated as surveyed |
| 27 | 4 | An intercepted label leader, lost print state or changed colour measurement |
| 28 | 1 | A duplicate catalogue record, invented live route or variant relabeled primary |

Three workers each launch a fresh interpreter per check with a 180-second timeout. The preflight parses all 297 indexed documents and matches each brief. It compares manifest order, wave, baseline, metadata and SHA-256 of the JSON bytes, Markdown bytes and UTF-8 check source with the indexed pairs. The 15 runner controls cover duplicate fields and non-JSON numbers, a missing or repeated job, three wrong digests, wrong wave and revision, five malformed roadmap fields and an assertion failure inside a child. A deliberately failing child and a successful child must be distinguishable.

The earlier [Waves 15–21 runner](../verification-v2/runner.md) owns its 82 child checks. Waves 1–14 predate the embedded programs. They enter this runner through the index, file and roadmap checks. No passing check establishes that a reconstruction happened or that a copyrighted edition was read in full.

## Replaying the underlying evidence

The offline run uses the committed evidence and local atlas. Independent replays can also consume edition bytes or a compiled reader. Keep the exact source editions and directory layouts in the linked briefs. A refreshed Gutenberg file with the same book number may have different offsets. Reconcile the text before rebasing the citations. Preserve old and new hashes in review.

| Optional input | Coverage |
|---|---|
| `MYTHOGRAPH_PG8300` | [Supplemental Psalm headings](../bible-v2/psalms-apocalypse.md) |
| `MYTHOGRAPH_MELVILLE_DIR`, `DANTE_TEXTS`, `MYTHOGRAPH_HOMER_DIR` | [Melville text and HTML](../scenes-v2/moby-dick.md), [Dante and Longfellow](../scenes-v2/divine-comedy.md), [Greek and Butler](../scenes-v2/homer.md). Use the indicated parsers and validators with the same interpreter. |
| `LOW_TOWN_SAMPLE` | [Publisher sample](../scenes-v2/low-town.md) |
| `MYTHOGRAPH_PG_DIR` | [Wave 25 selection](../SUMMARY.md#waves-2228), all 27 PG editions across 25 pairs. The selection is stored in the last Wave 25 batch in the index. Some checks also accept gazetteer files or illustrations. |
| `MYTHOGRAPH_EPIC_DIR`, `MYTHOGRAPH_URBAN_DIR` | [Three epic texts](../companions-v3/lineages/epic-interop.md) and [urban sources](../companions-v3/urban-insets/ulysses.md), including selected directory pages and place records where available |
| `MYTHOGRAPH_ORNAMENT_BROWSER=1`, `MYTHOGRAPH_PRINT_SITE` | [Ornaments](../craft-v2/cartographic-ornament.md) and [print state](../craft-v2/print-export-spec.md) with Playwright and Chromium |

The [sea tour](../tours-v2/sea.json) and [epic concordance](../companions-v3/lineages/epic-interop.json) include separate `browserReplay` programs. Supply a compiled site directory as the first argument. Run [theme proofing](../craft-v2/theme-proofing-20.md) separately with `MYTHOGRAPH_PAINTS=1` to retain its large per-command output.

## First engineering passes

* For a reader who follows a family link, [Hector → Priam](../companions-v3/lineages/epic-interop.md) reproduces a stale selection on the same sheet. Test a new load, a sheet change, an in-place jump and Back independently. Recheck the selected person as well as the URL.
* For a print reader, [the two Ink exceptions](../craft-v2/theme-proofing-20.md) come from literal values inside builders. Inspect the 18 header paints and 213 ring strokes again after a token change. Confirm the status cue at actual output size.
* For a reader comparing editions, [the Abantes](../scenes-v2/homer.md) change the total by ten ships. Switch the fleet and the source together. Apply the same witness rule to [the two Davidic pedigrees](../bible-v2/bible-genealogies.md).
* Before exposing new catalogue results, check that **Live** returns 58 groups, **Starter** returns 81 records and their union contains 134 distinct entries. Keep a separate entry point to the Bible reader.

## Ranked engineering table

This is a review queue with one next action for every indexed dossier. When a proposal is already live, use the action to check the current build and close it if the evidence holds. The unit is the first independently testable step. For instance, the epic row scores a local selection correction, leaving the larger identity interface for a later estimate. Each linked brief gives the remaining work and its evidence limits.

Impact runs from 1 for internal work through 2 for a narrow case, 3 for one flagship, 4 for broad reach and 5 for shared correctness or access. Cost runs from 1 for a scoped data or test patch through 2 for a single-sheet validation, 3 for multi-sheet adaptation, 4 for a new interface or rendering feature and 5 for architectural work. Both are editorial estimates. Rank by descending impact divided by cost using exact fractions, then higher impact, lower cost and lexical JSON path. Preserve underlying evidence and source checks when combining related tasks.

| Rank | Wave | Impact | Cost | Brief | Next engineering action |
|---:|---:|---:|---:|---|---|
| 1 | 3 | 5 | 1 | [ui-presentation/copperplate](../ui-presentation/copperplate.md) | Recheck focus and divine edge contrast on their own papers and adjust failing tokens to at least 3 to 1 |
| 2 | 1 | 3 | 1 | [chronology/clock-dalloway](../chronology/clock-dalloway.md) | Retain the two-minute lag and leave the second clock unnamed in the afternoon window label |
| 3 | 1 | 3 | 1 | [chronology/clock-piranesi](../chronology/clock-piranesi.md) | Keep November 2012 cancelled in notebook 3 and associate the first entry with notebook 9 |
| 4 | 26 | 3 | 1 | [companions-v3/urban-insets/mrs-dalloway](../companions-v3/urban-insets/mrs-dalloway.md) | Move Lady Bruton’s lunch to the existing Brook Street area and leave the house number open |
| 5 | 26 | 3 | 1 | [companions-v3/urban-insets/zafon](../companions-v3/urban-insets/zafon.md) | Check chapter 12 and play the Joaquín Costa pickup before dinner at Can Lluís in the 1957 route |
| 6 | 24 | 3 | 1 | [scenes-v2/elderlings](../scenes-v2/elderlings.md) | Check chapter 43 of Assassin’s Fate before rerouting Vivacia between Divvytown and Bingtown |
| 7 | 26 | 5 | 2 | [companions-v3/lineages/epic-interop](../companions-v3/lineages/epic-interop.md) | Dispatch node changes on the same sheet and test that jumping to Priam then pressing Back restores Hector |
| 8 | 22 | 4 | 2 | [bible-v2/bible-new-travels](../bible-v2/bible-new-travels.md) | Compile eight new routes with all 165 existing tracks and break Philip’s line at the separation |
| 9 | 22 | 4 | 2 | [bible-v2/psalms-apocalypse](../bible-v2/psalms-apocalypse.md) | Label 43 supplements from PG 8300 separately and verify they never enter bundled verse search |
| 10 | 24 | 4 | 2 | [scenes-v2/homer](../scenes-v2/homer.md) | Toggle Elephenor’s count and assert fleet totals of 1,186 in Greek and 1,196 in Butler |
| 11 | 24 | 4 | 2 | [scenes-v2/middle-earth](../scenes-v2/middle-earth.md) | Flip the Mirror between 14 and 15 February and test that departure remains on the 16th |
| 12 | 28 | 2 | 1 | [verification-v3/master-runner](../verification-v3/master-runner.md) | Run the manifest from a reviewed checkout and require an explained digest change for every altered witness |
| 13 | 15 | 5 | 3 | [audit-v2/diagrams-65-audit](../audit-v2/diagrams-65-audit.md) | Test the six newer live grammars for false precision and distinguish missing token spans from zero |
| 14 | 27 | 5 | 3 | [craft-v2/theme-proofing-20](../craft-v2/theme-proofing-20.md) | Replace literal Ink colours in hierarchy headers and implied rings and retest all 231 occurrences |
| 15 | 12 | 5 | 3 | [craft/accessible-palettes](../craft/accessible-palettes.md) | Recheck swatches on installed papers under five vision models and add shape cues for near matches |
| 16 | 7 | 5 | 3 | [improvements/companions](../improvements/companions.md) | Replay the Josue journey filter and reject out-of-range verses under both Kings naming systems |
| 17 | 7 | 5 | 3 | [improvements/selection](../improvements/selection.md) | Probe marker and label centres at three zoom levels and confirm each resolves to the intended event |
| 18 | 3 | 5 | 3 | [ui-presentation/labels-and-export](../ui-presentation/labels-and-export.md) | Compare event hit areas, visible labels and exported positions after each timeline projection change |
| 19 | 22 | 3 | 2 | [bible-v2/conquest-judges](../bible-v2/conquest-judges.md) | Model Samson’s term inside the Philistine interval and reject a fixed 410-year span |
| 20 | 1 | 3 | 2 | [chronology/clock-dante](../chronology/clock-dante.md) | Test Jerusalem dusk at mountain dawn and the reversed hours at the wall of fire under both start dates |
| 21 | 1 | 3 | 2 | [chronology/clock-ulysses](../chronology/clock-ulysses.md) | Check all 35 Dublin joins against local paragraphs and keep M’Coy’s time as a lower bound |
| 22 | 1 | 3 | 2 | [chronology/dual-galaxy](../chronology/dual-galaxy.md) | Distinguish Halo’s 52-hour crossing and eight-day approach from the sixteen-day shuttle interval |
| 23 | 1 | 3 | 2 | [chronology/order-odyssey](../chronology/order-odyssey.md) | Index Ogygia passages in Books VII and XII and link the retelling to Penelope without duplicating travel |
| 24 | 1 | 3 | 2 | [chronology/projections](../chronology/projections.md) | Assert be-harbor precedes be-hoa-tonkee in reading order while their story positions stay 248 and 358 |
| 25 | 18 | 3 | 2 | [companions-v2/dracula-cutaway](../companions-v2/dracula-cutaway.md) | Test all 13 access probes and prevent a search of the hold from certifying its contents |
| 26 | 18 | 3 | 2 | [companions-v2/dracula-genealogy](../companions-v2/dracula-genealogy.md) | Add the Harker household and exclude transfusions and compact membership from ancestry |
| 27 | 18 | 3 | 2 | [companions-v2/expanse-genealogy](../companions-v2/expanse-genealogy.md) | Trace five Transport Union presidents and exclude the declined nomination from succession |
| 28 | 18 | 3 | 2 | [companions-v2/green-bone-genealogy](../companions-v2/green-bone-genealogy.md) | Check the 21 office observations against volume gates without duplicating the live family cards |
| 29 | 18 | 3 | 2 | [companions-v2/moby-dick-genealogy](../companions-v2/moby-dick-genealogy.md) | Link nine encounters to shipboard offices and keep shareholding distinct from command |
| 30 | 18 | 3 | 2 | [companions-v2/name-of-the-rose-genealogy](../companions-v2/name-of-the-rose-genealogy.md) | Show Nicholas’s testimony beside William’s succession hypothesis and flag the Paul–Robert gap |
| 31 | 18 | 3 | 2 | [companions-v2/pequod-cutaway](../companions-v2/pequod-cutaway.md) | Replay all 14 chapter views and distinguish a sightline from permission to board |
| 32 | 18 | 3 | 2 | [companions-v2/three-body-genealogy](../companions-v2/three-body-genealogy.md) | Model the Wallfacer recall and keep the crews’ vote outside Swordholder succession |
| 33 | 26 | 3 | 2 | [companions-v3/lineages/broken-earth-genealogy](../companions-v3/lineages/broken-earth-genealogy.md) | Trace Schaffa’s instruction through Essun to Nassun and exclude imposed training from parent links |
| 34 | 26 | 3 | 2 | [companions-v3/lineages/first-law-genealogy](../companions-v3/lineages/first-law-genealogy.md) | Add the 38 cards and separate Scale’s named heir from the disputed protectorate at Uffrith |
| 35 | 26 | 3 | 2 | [companions-v3/lineages/red-rising-genealogy](../companions-v3/lineages/red-rising-genealogy.md) | Expand all seven children of Romulus and Dido and separate the two holders of the Storm Knight title |
| 36 | 26 | 3 | 2 | [companions-v3/urban-insets/dracula](../companions-v3/urban-insets/dracula.md) | Split Mile End from Bermondsey and check that choosing Walworth keeps the original total of 50 boxes |
| 37 | 26 | 3 | 2 | [companions-v3/urban-insets/ulysses](../companions-v3/urban-insets/ulysses.md) | Toggle Davy Byrne’s between 14 and 21 Duke Street and restrict letter pickup to the postal counter |
| 38 | 25 | 3 | 2 | [expansion-v4/anabasis](../expansion-v4/anabasis.md) | Render 25 Minard series with gaps and show 8,600 under arms at Cerasus without inferring a death toll |
| 39 | 25 | 3 | 2 | [expansion-v4/germinal](../expansion-v4/germinal.md) | Render three shaft scales and verify Voreux’s 374 m lining stays separate from its 554 m stop |
| 40 | 25 | 3 | 2 | [expansion-v4/madame-bovary](../expansion-v4/madame-bovary.md) | Stage Berthe’s fall and show Charles arriving in time to see the aftermath |
| 41 | 25 | 3 | 2 | [expansion-v4/robinson-crusoe](../expansion-v4/robinson-crusoe.md) | Compare the post and journal with the ship’s date and leave island longitude unset |
| 42 | 25 | 3 | 2 | [expansion-v4/theban-plays](../expansion-v4/theban-plays.md) | Select Antigone and trace both kinship paths back to a single Oedipus card |
| 43 | 24 | 3 | 2 | [scenes-v2/broken-earth](../scenes-v2/broken-earth.md) | Keep Tirimo selected when switching to life order and defer the first identity merge to chapter 17 |
| 44 | 24 | 3 | 2 | [scenes-v2/first-law](../scenes-v2/first-law.md) | Open Savine’s financing detail in Adua from the Valbeck period and distinguish notes from cash |
| 45 | 10 | 3 | 2 | [scenes/malazan](../scenes/malazan.md) | Test all six Malazan conflicts against 49 anchors and distinguish Rake’s death from its eastern report |
| 46 | 16 | 4 | 3 | [architecture/render-performance](../architecture/render-performance.md) | Reuse repeated SVG shapes and verify that reducing ornament never removes a route or label |
| 47 | 15 | 4 | 3 | [audit-v2/epics-audit](../audit-v2/epics-audit.md) | Replay the wall’s erasure and Rome’s vision on separate reading and story axes |
| 48 | 15 | 4 | 3 | [audit-v2/new-collections-audit](../audit-v2/new-collections-audit.md) | Recheck scale bars against city pairs and mark the Iliad schematic where distance claims fail |
| 49 | 15 | 4 | 3 | [audit-v2/novels-audit](../audit-v2/novels-audit.md) | Verify the 28 October Galatz wire and replay the Spada disclosure against Dumas chapter order |
| 50 | 22 | 4 | 3 | [bible-v2/bible-genealogies](../bible-v2/bible-genealogies.md) | Show Jacob and Heli as rival links for Joseph and test Matthew’s 41 positions against Luke’s 77 |
| 51 | 22 | 4 | 3 | [bible-v2/pentateuch-exodus](../bible-v2/pentateuch-exodus.md) | Switch at Ijeabarim between all 42 camps and the live route, retaining the passage when stops diverge |
| 52 | 9 | 4 | 3 | [cartography/fictional-constraints](../cartography/fictional-constraints.md) | Recompute the Wall length bound and test whether Earthsea routes confuse report origins with destinations |
| 53 | 9 | 4 | 3 | [cartography/map-audit](../cartography/map-audit.md) | Rerun adjacent-stop checks on current maps and review every panel crossing before measuring land distances |
| 54 | 9 | 4 | 3 | [cartography/real-world-gazetteers](../cartography/real-world-gazetteers.md) | Recheck 64 baselines by feature type and flag the two eastward reversals in the West Line inventory |
| 55 | 1 | 4 | 3 | [chronology/returns](../chronology/returns.md) | Replay cycle and warp filters and verify Tar Valon and Hawkwing stay reachable without a book selection |
| 56 | 1 | 4 | 3 | [chronology/sequences](../chronology/sequences.md) | Map book filters to stable IDs and verify the Doom remains visible in the ASOIAF overview |
| 57 | 12 | 4 | 3 | [craft/engraving-and-relief](../craft/engraving-and-relief.md) | Compare SVG and canvas blocks with hatching disabled and reject any fallback survey pattern |
| 58 | 11 | 4 | 3 | [diagrams-v2/consequence-ledger](../diagrams-v2/consequence-ledger.md) | Run the ledger fixtures and reject adding Benjamin’s robes to pieces or posting an unfulfilled order |
| 59 | 11 | 4 | 3 | [diagrams-v2/fork-tree](../diagrams-v2/fork-tree.md) | Run the three fork fixtures and retain the warning to Ninive when the threatened outcome is averted |
| 60 | 11 | 4 | 3 | [diagrams-v2/itinerary-marey](../diagrams-v2/itinerary-marey.md) | Exercise the itinerary renderer with Acts and verify Chios is a sighting and Samos a stop |
| 61 | 11 | 4 | 3 | [diagrams-v2/motif-concordance](../diagrams-v2/motif-concordance.md) | Verify chapter hashes and retain measured zeroes in Jonas when filtering the concordance |
| 62 | 11 | 4 | 3 | [diagrams-v2/performance-score](../diagrams-v2/performance-score.md) | Probe score selection with Macbeth’s four knock directions and separate reported shouts in Julius Caesar |
| 63 | 11 | 4 | 3 | [diagrams-v2/testimony-graph](../diagrams-v2/testimony-graph.md) | Check that Jacob can hear Joseph’s news without believing it and a reply poem creates a new message |
| 64 | 4 | 4 | 3 | [diagrams/grammar-itinerary-ledger](../diagrams/grammar-itinerary-ledger.md) | Validate itinerary units and ledger transaction kinds before calculating travel speed or balances |
| 65 | 4 | 4 | 3 | [diagrams/grammar-score-concordance](../diagrams/grammar-score-concordance.md) | Test cue provenance in scores and expose the token rule behind each concordance count |
| 66 | 4 | 4 | 3 | [diagrams/grammar-testimony-forks](../diagrams/grammar-testimony-forks.md) | Check copy, access and delivery links separately and allow only enacted outcomes to advance the fork |
| 67 | 1 | 4 | 3 | [genealogy/form-windows](../genealogy/form-windows.md) | Bind alias visibility to book and local citation, starting with the 74 proposed form windows |
| 68 | 1 | 4 | 3 | [genealogy/ranks](../genealogy/ranks.md) | Recompute generation rows on current pedigrees and flag missing era values and cyclic ranks |
| 69 | 7 | 4 | 3 | [improvements/citations](../improvements/citations.md) | Audit timeline locators against source content and distinguish primary text from edition catalogues |
| 70 | 7 | 4 | 3 | [improvements/geographic-audit](../improvements/geographic-audit.md) | Retest twelve route claims and distinguish St Helena as a reference from an actual Pequod call |
| 71 | 24 | 4 | 3 | [scenes-v2/divine-comedy](../scenes-v2/divine-comedy.md) | Pair Italian and English verse positions and switch hemisphere clocks at Inferno XXXIV without losing focus |
| 72 | 10 | 4 | 3 | [scenes/gospel-harmony](../scenes/gospel-harmony.md) | Bind 238 harmony units to Douay verses and preserve each Gospel’s first-mention order in parallel views |
| 73 | 10 | 4 | 3 | [scenes/kings-chronicles-prophets](../scenes/kings-chronicles-prophets.md) | Link the 44 rulers and claimants to parallel Douay passages and disambiguate the two Jorams by realm |
| 74 | 10 | 4 | 3 | [scenes/paul-acts](../scenes/paul-acts.md) | Link 35 Acts comparisons to the letters and check the Miletus chronology against Trophimus in Jerusalem |
| 75 | 20 | 4 | 3 | [studies-v2/catalogues](../studies-v2/catalogues.md) | Recompute the Iliad fleet per witness and expose the ten-ship discrepancy beside both totals |
| 76 | 20 | 4 | 3 | [studies-v2/scripture](../studies-v2/scripture.md) | Validate all 60 verse targets and preserve each Gospel’s order when aligning basket counts |
| 77 | 23 | 4 | 3 | [tours-v2/sea](../tours-v2/sea.md) | Replay all 118 stop links in Chromium and check that the two Tyre visits select different verses |
| 78 | 28 | 4 | 3 | [unification-v3/corpus-taxonomy](../unification-v3/corpus-taxonomy.md) | Add form and time filters to the reader, show both roles on five overlaps and keep proposed plates off live routes |
| 79 | 6 | 4 | 3 | [unification/comparisons](../unification/comparisons.md) | Replay the five comparisons and verify each return restores its local calendar, speaker and verse |
| 80 | 21 | 4 | 3 | [verification-v2/live-comparisons](../verification-v2/live-comparisons.md) | Reject valid but wrong neighbour targets and verify the return card across all 144 entries |
| 81 | 21 | 4 | 3 | [verification-v2/live-sheets](../verification-v2/live-sheets.md) | Recheck all 314 preset projections and require each deliberate sheet mutation to fail |
| 82 | 14 | 4 | 3 | [verification/citation-oracles](../verification/citation-oracles.md) | Rescan live citation labels and Gutenberg fragments and flag secondary-only event chains for review |
| 83 | 27 | 5 | 4 | [craft-v2/typography-and-labels](../craft-v2/typography-and-labels.md) | Share label bounds across SVG and Canvas and route the National Library leader around all 14 obstacles |
| 84 | 2 | 5 | 4 | [methodology/scale-breaks](../methodology/scale-breaks.md) | Suppress dates inside blank axis gaps and preserve the selected segment when rescaling timelines |
| 85 | 3 | 5 | 4 | [ui-presentation/controls](../ui-presentation/controls.md) | Verify keyboard steps and direct selection share one cursor and defer expensive work until drag ends |
| 86 | 3 | 5 | 4 | [ui-presentation/linked-navigation](../ui-presentation/linked-navigation.md) | Restore source focus on return and disambiguate repeated verses on Paul’s route by visit |
| 87 | 21 | 5 | 4 | [ux-v2/a11y-spatial](../ux-v2/a11y-spatial.md) | Replay twenty keyboard journeys with spoken edge direction, evidence and focus restoration |
| 88 | 15 | 4 | 4 | [audit-v2/comparisons-audit](../audit-v2/comparisons-audit.md) | Test direct loading of all 29 Bible hashes and restore the original comparison card on return |
| 89 | 12 | 4 | 4 | [craft/print-editions](../craft/print-editions.md) | Freeze the selected scene for all print layouts and verify A2 type size and seams on all six tile plans |
| 90 | 17 | 4 | 4 | [diagrams-v3/isochrone](../diagrams-v3/isochrone.md) | Compute directed travel rings by departure time and keep Fogg’s calendar correction separate |
| 91 | 17 | 4 | 4 | [diagrams-v3/minard](../diagrams-v3/minard.md) | Balance stocks, transfers and losses at each split and test both accounts of Coltaine’s march |
| 92 | 17 | 4 | 4 | [diagrams-v3/plan-section](../diagrams-v3/plan-section.md) | Link rooms across plan and section while testing separate sight, flood and walking paths |
| 93 | 2 | 4 | 4 | [methodology/cyclic-genealogies](../methodology/cyclic-genealogies.md) | Detect descent cycles through unions and keep Charlotte and Elisabeth selectable without false ranks |
| 94 | 2 | 4 | 4 | [methodology/interpretive-evidence](../methodology/interpretive-evidence.md) | Let readers switch disputed claims and inspect the affected dates, people and source passages |
| 95 | 21 | 4 | 4 | [ux-v2/tours-and-bookmarks](../ux-v2/tours-and-bookmarks.md) | Restore both pilot tours across viewport changes and verify progress stays out of shared citations |
| 96 | 15 | 3 | 3 | [audit-v2/abbey-audit](../audit-v2/abbey-audit.md) | Keep Matins as the chapter address, test discovery at Lauds and include Benno in the handoff |
| 97 | 22 | 3 | 3 | [bible-v2/exile-maccabees](../bible-v2/exile-maccabees.md) | Link the two dedication choirs to the wall repairs and keep the repair order independent of procession order |
| 98 | 1 | 3 | 3 | [chronology/clock-america](../chronology/clock-america.md) | Test six American timelines and ensure the body’s recovery in Suttree supplies no date of death |
| 99 | 1 | 3 | 3 | [chronology/clock-dark](../chronology/clock-dark.md) | Separate the 1953 and 1954 book visits and check Tannhaus’s identity against the selected world |
| 100 | 1 | 3 | 3 | [chronology/clock-pynchon](../chronology/clock-pynchon.md) | Verify the 1786 frame, September 2 to 14 step and street locator for Slothrop’s newspaper |
| 101 | 1 | 3 | 3 | [chronology/dual-delay](../chronology/dual-delay.md) | Test one-way and return delays in Blindsight separately from Rachel’s decreasing age in Hyperion |
| 102 | 1 | 3 | 3 | [chronology/dual-eras](../chronology/dual-eras.md) | Test alternate opening orders for Julie and Darrow and reject one fixed offset for Seldon dates |
| 103 | 1 | 3 | 3 | [chronology/dual-realms](../chronology/dual-realms.md) | Verify 13 days in Heaven map to 13 years below and keep Linden’s backward journey out of rate estimates |
| 104 | 1 | 3 | 3 | [chronology/order-annalists](../chronology/order-annalists.md) | Keep Malazan year headings and the annalist’s death report at Dejagore attached to their narrators |
| 105 | 1 | 3 | 3 | [chronology/order-other-fantasy](../chronology/order-other-fantasy.md) | Verify Evnis’s Wolf Moon oath as a milestone and test the change of Horn within Jade City |
| 106 | 1 | 3 | 3 | [chronology/order-parallel-books](../chronology/order-parallel-books.md) | Keep both March 25 tracks selectable and share one Castle Black event ID across Feast 5 and Dance 7 |
| 107 | 1 | 3 | 3 | [chronology/scene-anchors](../chronology/scene-anchors.md) | Check nine opening scenes and retain the Andorans’ three millennia as a lower bound |
| 108 | 18 | 3 | 3 | [companions-v2/castle-cutaways](../companions-v2/castle-cutaways.md) | Recheck Gormenghast paths after flooding and give the seven circles of Minas Tirith their own view |
| 109 | 18 | 3 | 3 | [companions-v2/desert-and-cosmos](../companions-v2/desert-and-cosmos.md) | Route water and sound independently at Sietch Tabr and map Dante’s 100 cantos to 33 display bands |
| 110 | 18 | 3 | 3 | [companions-v2/orbital-systems](../companions-v2/orbital-systems.md) | Separate planned and observed Bunker cities and retest WorldWeb access after the Fall |
| 111 | 18 | 3 | 3 | [companions-v2/outer-worlds](../companions-v2/outer-worlds.md) | Split Severian’s sea and sky travel and distinguish Rim flybys from stops in the route ledger |
| 112 | 18 | 3 | 3 | [companions-v2/zafon-genealogy](../companions-v2/zafon-genealogy.md) | Preserve both Penélope birth years and suppress exact ages in linked family and timeline views |
| 113 | 26 | 3 | 3 | [companions-v3/lineages/mccarthy-genealogies](../companions-v3/lineages/mccarthy-genealogies.md) | Separate care from descent at the Cross Fours and enforce reveal limits on both sheets’ tooltips |
| 114 | 26 | 3 | 3 | [companions-v3/urban-insets/monte-cristo](../companions-v3/urban-insets/monte-cristo.md) | Reproject Paris and Marseille controls on zoom and stack island and fortress labels when they collide |
| 115 | 11 | 3 | 3 | [diagrams-v2/plates-correspondence](../diagrams-v2/plates-correspondence.md) | Test all five correspondence plates and verify the battlefield memory never confirms delivery to Ben |
| 116 | 11 | 3 | 3 | [diagrams-v2/plates-office](../diagrams-v2/plates-office.md) | Compare the four office plates and verify No Peak’s Horn changes between Jade War and Jade Legacy |
| 117 | 11 | 3 | 3 | [diagrams-v2/plates-public-records](../diagrams-v2/plates-public-records.md) | Test all five public record views and verify both Vineland venues remain searchable after filtering |
| 118 | 11 | 3 | 3 | [diagrams-v2/plates-realms](../diagrams-v2/plates-realms.md) | Test Elric’s tutor overlay and ensure both forest calendars retain their own durations |
| 119 | 11 | 3 | 3 | [diagrams-v2/plates-traces](../diagrams-v2/plates-traces.md) | Preserve Bellis’s earlier false claim when showing her later self-assessment on the Bas-Lag route |
| 120 | 4 | 3 | 3 | [diagrams/plates-authority](../diagrams/plates-authority.md) | Test the four authority plates and confirm the census overlay grants neither house command of the Fremen |
| 121 | 4 | 3 | 3 | [diagrams/plates-conflicts](../diagrams/plates-conflicts.md) | Check the Hand’s delegation and Earthsea naming against the speaker attached to each contested claim |
| 122 | 4 | 3 | 3 | [diagrams/plates-orders](../diagrams/plates-orders.md) | Test selection across four circular plates and label each ring by recurrence, enclosure, claim or office |
| 123 | 4 | 3 | 3 | [diagrams/plates-transitions](../diagrams/plates-transitions.md) | Verify that replaying Medina traffic adds no transit and correcting Piranesi’s forecast leaves five states |
| 124 | 4 | 3 | 3 | [diagrams/plates-witnesses](../diagrams/plates-witnesses.md) | Bind each sign to its observer and check four Odyssey recognitions against the crowd’s readings in London |
| 125 | 8 | 3 | 3 | [expansion-v2/beowulf](../expansion-v2/beowulf.md) | Disambiguate the two Beowulfs and preserve the proposed marriage and Ingeld forecast as separate events |
| 126 | 8 | 3 | 3 | [expansion-v2/brothers-karamazov](../expansion-v2/brothers-karamazov.md) | Test Perhotin’s loan under both clocks and bind the window and gate claims to separate witnesses |
| 127 | 8 | 3 | 3 | [expansion-v2/don-quixote](../expansion-v2/don-quixote.md) | Index the 126 chapters and show the abandoned Saragossa plan beside the revised Barcelona route |
| 128 | 8 | 3 | 3 | [expansion-v2/eddas](../expansion-v2/eddas.md) | Switch the nine-world view by witness and remove the destroyed bridge from routes after Ragnarök |
| 129 | 8 | 3 | 3 | [expansion-v2/genji](../expansion-v2/genji.md) | Map the New Year poems between households and record the father’s prompt apart from the reply |
| 130 | 8 | 3 | 3 | [expansion-v2/house-of-leaves](../expansion-v2/house-of-leaves.md) | Bind excess widths to their surveys and keep Johnny’s room separate from the house floor plan |
| 131 | 8 | 3 | 3 | [expansion-v2/hundred-years](../expansion-v2/hundred-years.md) | Assign distinct Buendía twin IDs and test the childhood name exchange separately from the coffin switch |
| 132 | 8 | 3 | 3 | [expansion-v2/mahabharata](../expansion-v2/mahabharata.md) | Link Parikshit’s restoration across two tellings and split legal descent from named divine origins |
| 133 | 8 | 3 | 3 | [expansion-v2/metamorphoses](../expansion-v2/metamorphoses.md) | Index all fifteen books by speaker and transformed body and test whether the poet enters the final count |
| 134 | 8 | 3 | 3 | [expansion-v2/name-of-the-rose](../expansion-v2/name-of-the-rose.md) | Check both final Nights on the live clock and distinguish inferred library rooms from tested doors |
| 135 | 8 | 3 | 3 | [expansion-v2/obra-dinn](../expansion-v2/obra-dinn.md) | Reconcile 60 manifest identities with 49 memories and open the five parcel scenes outside visit order |
| 136 | 8 | 3 | 3 | [expansion-v2/paradise-lost](../expansion-v2/paradise-lost.md) | Give the pause in Hell and Raphael’s account of the fall separate clocks and label Michael’s forecast |
| 137 | 8 | 3 | 3 | [expansion-v2/stormlight](../expansion-v2/stormlight.md) | Align the five treaty prologues and display the stated uncertainty when synchronizing Kaladin and Dalinar |
| 138 | 8 | 3 | 3 | [expansion-v2/the-wire](../expansion-v2/the-wire.md) | Index all 60 episodes by institution and retain the pilot’s cousin and nephew claims by source |
| 139 | 8 | 3 | 3 | [expansion-v2/three-kingdoms](../expansion-v2/three-kingdoms.md) | Place the chapter 38 strategy before Red Cliffs and start each succession from its own textual anchor |
| 140 | 8 | 3 | 3 | [expansion-v2/war-and-peace](../expansion-v2/war-and-peace.md) | Index 365 chapter headings and map both tellings of Pierre’s release to one change of custody |
| 141 | 19 | 3 | 3 | [expansion-v3/canterbury-tales](../expansion-v3/canterbury-tales.md) | Switch fragment order across 24 openings without turning rejected nominations into tales |
| 142 | 19 | 3 | 3 | [expansion-v3/crime-and-punishment](../expansion-v3/crime-and-punishment.md) | Separate rival confessions from the police statement and track who overheard each account |
| 143 | 19 | 3 | 3 | [expansion-v3/decameron](../expansion-v3/decameron.md) | Schedule 100 tales across ten sessions with four rest days and retain the rival final speakers |
| 144 | 19 | 3 | 3 | [expansion-v3/eighty-days](../expansion-v3/eighty-days.md) | Compare Fogg and Passepartout against eight planned legs and verify the recovered calendar day |
| 145 | 19 | 3 | 3 | [expansion-v3/gilgamesh](../expansion-v3/gilgamesh.md) | Plot the lost plant before the return to Uruk and open the dialogue with the dead separately |
| 146 | 19 | 3 | 3 | [expansion-v3/gulliver](../expansion-v3/gulliver.md) | Compare printed dates with elapsed time across four voyages and label editorial omissions |
| 147 | 19 | 3 | 3 | [expansion-v3/heart-of-darkness](../expansion-v3/heart-of-darkness.md) | Nest Marlow’s voyage within the Nellie frame and distinguish reported speech from his gloss |
| 148 | 19 | 3 | 3 | [expansion-v3/king-lear](../expansion-v3/king-lear.md) | Toggle the closing speaker by edition and show Dover’s imagined cliff as a stage effect |
| 149 | 19 | 3 | 3 | [expansion-v3/les-miserables](../expansion-v3/les-miserables.md) | Join 365 chapters to five parts and delay both Pontmercy rescuer identities until disclosed |
| 150 | 19 | 3 | 3 | [expansion-v3/macbeth](../expansion-v3/macbeth.md) | Gate Cawdor’s title by listener and keep the apparition of kings outside enacted succession |
| 151 | 19 | 3 | 3 | [expansion-v3/oresteia](../expansion-v3/oresteia.md) | Connect the beacon relay to the returns and separate Orestes’ admission from the verdict |
| 152 | 19 | 3 | 3 | [expansion-v3/popol-vuh](../expansion-v3/popol-vuh.md) | Distinguish the two crossroads and link ancestral journeys to the closing record of office |
| 153 | 19 | 3 | 3 | [expansion-v3/ramayana](../expansion-v3/ramayana.md) | Track the ring and jewel in opposite directions and flag the disputed Kiṣkindhā landing |
| 154 | 19 | 3 | 3 | [expansion-v3/red-chamber](../expansion-v3/red-chamber.md) | Map the seven residences and synchronize the wedding and death without merging their rooms |
| 155 | 19 | 3 | 3 | [expansion-v3/sherlock-holmes](../expansion-v3/sherlock-holmes.md) | Cross-link London addresses to cases and gate concealed kinship in the four novels |
| 156 | 19 | 3 | 3 | [expansion-v3/things-fall-apart](../expansion-v3/things-fall-apart.md) | Connect the seven-year exile to seasonal work and distinguish travel from news received |
| 157 | 19 | 3 | 3 | [expansion-v3/thousand-nights](../expansion-v3/thousand-nights.md) | Carry the storyteller stack across the volume break and test all 34 dawn interruptions |
| 158 | 19 | 3 | 3 | [expansion-v3/wuthering-heights](../expansion-v3/wuthering-heights.md) | Distinguish Lockwood’s observations from Nelly’s reports across both generations |
| 159 | 25 | 3 | 3 | [expansion-v4/anna-karenina](../expansion-v4/anna-karenina.md) | Link the two railway deaths by recollection and expose Annie’s three parental roles separately |
| 160 | 25 | 3 | 3 | [expansion-v4/gatsby-shandy](../expansion-v4/gatsby-shandy.md) | Reopen Gatsby VI from VIII and retain Toby’s pending reply across 1,050 intervening lines |
| 161 | 25 | 3 | 3 | [expansion-v4/jane-eyre](../expansion-v4/jane-eyre.md) | Follow Jane’s letter to Madeira and preserve her node through Mrs Reed’s false death report |
| 162 | 25 | 3 | 3 | [expansion-v4/middlemarch](../expansion-v4/middlemarch.md) | Track guarantees across households and retain Brooke’s estate after Casaubon’s property is forfeited |
| 163 | 25 | 3 | 3 | [expansion-v4/rizal](../expansion-v4/rizal.md) | Synchronize the two Christmas scenes across thirteen years and reopen Tano’s card as Carolino |
| 164 | 25 | 3 | 3 | [expansion-v4/woman-in-white](../expansion-v4/woman-in-white.md) | Pair the parish register with its copy and test that the 1850 substitution leaves both pedigrees intact |
| 165 | 5 | 3 | 3 | [expansion/aeneid](../expansion/aeneid.md) | Match the African landing in Books I and III to one voyage event and retain the second Sicilian visit |
| 166 | 5 | 3 | 3 | [expansion/dracula](../expansion/dracula.md) | Trace the Whitby cargo and telegram in arrival and disclosure order across the chase and testimony views |
| 167 | 5 | 3 | 3 | [expansion/frankenstein](../expansion/frankenstein.md) | Switch both of Elizabeth’s parents together across editions and retain the frame of Walton’s letters |
| 168 | 5 | 3 | 3 | [expansion/hamlet](../expansion/hamlet.md) | Build the orchard testimony graph and restrict Claudius’s confession to observers with access in Act III |
| 169 | 5 | 3 | 3 | [expansion/iliad](../expansion/iliad.md) | Compare Chryses’s and Priam’s ransom requests and keep the wall breach separate from its future erasure |
| 170 | 5 | 3 | 3 | [expansion/monte-cristo](../expansion/monte-cristo.md) | Test Dantès’s aliases across households and retain the selected event when a retrospective moves |
| 171 | 5 | 3 | 3 | [expansion/pride-prejudice](../expansion/pride-prejudice.md) | Trace the Ramsgate retrospect to Darcy’s letter and separate property claims from completed journeys |
| 172 | 1 | 3 | 3 | [genealogy/new-company](../genealogy/new-company.md) | Validate Pa’s seven spouses against crew membership and review five suspect travel joins |
| 173 | 1 | 3 | 3 | [genealogy/odyssey-appearances](../genealogy/odyssey-appearances.md) | Link 24 Odyssey appearances by scene and verify Athena takes Telemachus’s form between two Mentor appearances |
| 174 | 24 | 3 | 3 | [scenes-v2/dune](../scenes-v2/dune.md) | Connect all 52 events to the six books and exclude transferred memories from ancestry queries |
| 175 | 24 | 3 | 3 | [scenes-v2/expanse](../scenes-v2/expanse.md) | Route gate passages through the hub and suppress solar intersections in the 36 local transit cases |
| 176 | 24 | 3 | 3 | [scenes-v2/lost](../scenes-v2/lost.md) | Map split and combined episodes to shared scenes and show both Locke figures at the statue |
| 177 | 24 | 3 | 3 | [scenes-v2/moby-dick](../scenes-v2/moby-dick.md) | Import 3,087 motif hits and verify that coin finds chapter 36 while singular doubloon misses it |
| 178 | 24 | 3 | 3 | [scenes-v2/twin-peaks](../scenes-v2/twin-peaks.md) | Pair the pilot shoreline with Part 17 and ensure the prequel film consumes no television slot |
| 179 | 24 | 3 | 3 | [scenes-v2/wheel-of-time](../scenes-v2/wheel-of-time.md) | Link ten scenes to the Cleansing and delay the Hall’s report until Crossroads of Twilight chapter 19 |
| 180 | 10 | 3 | 3 | [scenes/asoiaf](../scenes/asoiaf.md) | Rebuild Feast and Dance reading orders and verify eleven reversed chapter pairs and one shared slot |
| 181 | 10 | 3 | 3 | [scenes/dark](../scenes/dark.md) | Replay all 26 episodes against guide visibility and verify object custody across world switches |
| 182 | 10 | 3 | 3 | [scenes/solar-cycle](../scenes/solar-cycle.md) | Keep both Roche and Drotte as reported identifiers of the same load and review all five apparent conflicts |
| 183 | 10 | 3 | 3 | [scenes/ulysses](../scenes/ulysses.md) | Check the 335 paragraph ranges and preserve three reading positions for the possible tram boarding |
| 184 | 20 | 3 | 3 | [studies-v2/clocks](../studies-v2/clocks.md) | Show the measured two-minute lag independently of the estimated bell hour |
| 185 | 20 | 3 | 3 | [studies-v2/deceptive-maps](../studies-v2/deceptive-maps.md) | Bind chart claims to their owners and let observed travel contradict the printed road |
| 186 | 20 | 3 | 3 | [studies-v2/doubles](../studies-v2/doubles.md) | Group testimony by underlying witness so a disguise cannot generate independent corroboration |
| 187 | 20 | 3 | 3 | [studies-v2/frames](../studies-v2/frames.md) | Restore the interrupted speaker at dawn and mark revisions made by a story’s subject |
| 188 | 20 | 3 | 3 | [studies-v2/impossible](../studies-v2/impossible.md) | Test each threshold against sight, permission and physical access before exposing a route |
| 189 | 20 | 3 | 3 | [studies-v2/winds](../studies-v2/winds.md) | Compare six journeys by separating message receipt from the first opportunity to change course |
| 190 | 23 | 3 | 3 | [tours-v2/archives](../tours-v2/archives.md) | Link the postdated letters to shorthand provenance and check the paternity reveal before the assizes |
| 191 | 23 | 3 | 3 | [tours-v2/campaigns](../tours-v2/campaigns.md) | Change units from people to ships to days and verify the two Jerusalem verses open in order |
| 192 | 23 | 3 | 3 | [tours-v2/days](../tours-v2/days.md) | Link Wandering Rocks to the London noon preset and test the separate jump from the psalm to Matins |
| 193 | 23 | 3 | 3 | [tours-v2/deep-time](../tours-v2/deep-time.md) | Link the two Death’s End views and verify that the final stop opens Apocalypse 21 verse 1 |
| 194 | 23 | 3 | 3 | [tours-v2/enclosure](../tours-v2/enclosure.md) | Wire the ark and New Jerusalem stops and restore keyboard focus after each return from the Bible |
| 195 | 23 | 3 | 3 | [tours-v2/futures](../tours-v2/futures.md) | Hold the outcome at Ninive until the return from Winden and test the two distinct Jonas 3 selections |
| 196 | 23 | 3 | 3 | [tours-v2/honour](../tours-v2/honour.md) | Connect the refused offers preset to reconciliation and verify Ahab’s claim opens its own ledger view |
| 197 | 23 | 3 | 3 | [tours-v2/loops](../tours-v2/loops.md) | Test progress limits on the Winden mother loop and restore the Auteuil preset on Back |
| 198 | 23 | 3 | 3 | [tours-v2/news](../tours-v2/news.md) | Step through three reports in 2 Kings 18 and confirm the redirected ship opens at Galatz |
| 199 | 23 | 3 | 3 | [tours-v2/shadow](../tours-v2/shadow.md) | Frame New Bedford apart from the voyage and test the return from Vineland to the Rachel preset |
| 200 | 23 | 3 | 3 | [tours-v2/vertical](../tours-v2/vertical.md) | Link Dante’s fraud circles to the antipodal turn and frame both time labels at the reversal |
| 201 | 13 | 3 | 3 | [unification-deep/atlases-power](../unification-deep/atlases-power.md) | Link five authority comparisons and verify Samaria’s prices cannot generate an estimated siege duration |
| 202 | 13 | 3 | 3 | [unification-deep/atlases-reading](../unification-deep/atlases-reading.md) | Bind each reading walk to local evidence and distinguish Severian’s reconstruction from Hamlet’s substitution |
| 203 | 13 | 3 | 3 | [unification-deep/atlases-time](../unification-deep/atlases-time.md) | Run the five time comparisons and keep Tannhaus’s book and Michael’s letter on independent custody paths |
| 204 | 20 | 3 | 3 | [unification-v2/chroniclers](../unification-v2/chroniclers.md) | Count independent sources before copies and preserve corrections beside the printed record |
| 205 | 20 | 3 | 3 | [unification-v2/homecomings](../unification-v2/homecomings.md) | Separate physical arrival from recognition and permission to remain at each homecoming |
| 206 | 20 | 3 | 3 | [unification-v2/late-letters](../unification-v2/late-letters.md) | Compare delivery times with the last actionable moment for each of the twelve messages |
| 207 | 20 | 3 | 3 | [unification-v2/law](../unification-v2/law.md) | Distinguish a promise or file inspection from authority to advance a case |
| 208 | 20 | 3 | 3 | [unification-v2/objects](../unification-v2/objects.md) | Track custody and obligation separately and leave the unobserved diamond route unresolved |
| 209 | 20 | 3 | 3 | [unification-v2/omens](../unification-v2/omens.md) | Link each sky observation to its interpreter and keep rival readings selectable |
| 210 | 20 | 3 | 3 | [unification-v2/shipwrecks](../unification-v2/shipwrecks.md) | Filter by passenger fate independently of whether the vessel survives or reaches port |
| 211 | 20 | 3 | 3 | [unification-v2/trials](../unification-v2/trials.md) | Place Justine’s confession after condemnation and keep each tribunal’s verdict distinct |
| 212 | 20 | 3 | 3 | [unification-v2/underworlds](../unification-v2/underworlds.md) | Record the direction of contact and require physical passage before drawing a bodily return |
| 213 | 1 | 2 | 2 | [chronology/dual-hadrian](../chronology/dual-hadrian.md) | Verify the Pharaoh awakening in November 16219 and keep the Jadd age reports free of inferred dates |
| 214 | 18 | 2 | 2 | [companions-v2/bas-lag-genealogy](../companions-v2/bas-lag-genealogy.md) | Track the mayoral handoff and separate Armada’s eight ridings from Cutter’s rendezvous |
| 215 | 18 | 2 | 2 | [companions-v2/dying-earth-genealogy](../companions-v2/dying-earth-genealogy.md) | Compare the makers of T’sain and her double and keep creation links outside biological descent |
| 216 | 18 | 2 | 2 | [companions-v2/elric-genealogy](../companions-v2/elric-genealogy.md) | Reuse Yyrkoon’s person ID through appointment and usurpation and verify all ten states |
| 217 | 18 | 2 | 2 | [companions-v2/gravitys-rainbow-genealogy](../companions-v2/gravitys-rainbow-genealogy.md) | Attach corporate claims to their witnesses and verify the Pökler visits without inferring kinship |
| 218 | 18 | 2 | 2 | [companions-v2/mason-dixon-genealogy](../companions-v2/mason-dixon-genealogy.md) | Keep the LeSpark frame and Durham stepfamily linked to a separately selectable historical graph |
| 219 | 26 | 2 | 2 | [companions-v3/lineages/aegypt-genealogy](../companions-v3/lineages/aegypt-genealogy.md) | Scope the two Sams and three Roses by identity and test source transmission across the fork presets |
| 220 | 26 | 2 | 2 | [companions-v3/lineages/banished-genealogy](../companions-v3/lineages/banished-genealogy.md) | On rewind from Courage to Blood restore Aphra as sister and clear parent links from accessible names |
| 221 | 26 | 2 | 2 | [companions-v3/lineages/covenant-genealogy](../companions-v3/lineages/covenant-genealogy.md) | Reveal Roger behind the older rider’s guise after Earthblood and restore Thomas’s appearance on rewind |
| 222 | 26 | 2 | 2 | [companions-v3/lineages/pirate-freedom-genealogy](../companions-v3/lineages/pirate-freedom-genealogy.md) | Toggle Chris’s proposed time loop and verify that the generation count stays fixed |
| 223 | 26 | 2 | 2 | [companions-v3/lineages/wizard-knight-genealogy](../companions-v3/lineages/wizard-knight-genealogy.md) | Separate the two Tougs and keep claimed sisterhood out of the descent preset |
| 224 | 26 | 2 | 2 | [companions-v3/urban-insets/inherent-vice](../companions-v3/urban-insets/inherent-vice.md) | Give Gordita an unscaled strip and stop the final route before the uncertain freeway turn |
| 225 | 26 | 2 | 2 | [companions-v3/urban-insets/suttree](../companions-v3/urban-insets/suttree.md) | Overlay McAnally clearance with street labels retained and show the 38 m gap between Citico readings |
| 226 | 8 | 2 | 2 | [expansion-v2/invisible-cities](../expansion-v2/invisible-cities.md) | Validate the 55-city rotation by mapping each rank to 56 minus rank and fixing only Baucis |
| 227 | 25 | 2 | 2 | [expansion-v4/betrothed](../expansion-v4/betrothed.md) | Trace Renzo’s actual Adda crossing and draw suggested crossings as alternatives |
| 228 | 25 | 2 | 2 | [expansion-v4/burnt-njal](../expansion-v4/burnt-njal.md) | Replay the omitted second removal of six jurors and flag 42 remaining against 36 expected |
| 229 | 25 | 2 | 2 | [expansion-v4/dead-souls](../expansion-v4/dead-souls.md) | Put named people beside estate totals and end Part II at the unfinished speech |
| 230 | 25 | 2 | 2 | [expansion-v4/golden-ass](../expansion-v4/golden-ass.md) | Preserve Lucius’s identity across sales and compare the two Proserpina journeys as separate accounts |
| 231 | 25 | 2 | 2 | [expansion-v4/hindoo-tales](../expansion-v4/hindoo-tales.md) | Nest the nine narratives by speaker and leave the final tale unfinished |
| 232 | 25 | 2 | 2 | [expansion-v4/last-man](../expansion-v4/last-man.md) | Assign separate keys to both chapter IV headings and verify the Versailles survivor count |
| 233 | 25 | 2 | 2 | [expansion-v4/moll-flanders](../expansion-v4/moll-flanders.md) | Replay Brickhill by sight and sound and leave mutual recognition between the husbands open |
| 234 | 25 | 2 | 2 | [expansion-v4/red-and-black](../expansion-v4/red-and-black.md) | Reveal the confessor’s direction after the church scene and test the distinct 36 and 12 juror counts |
| 235 | 25 | 2 | 2 | [expansion-v4/simplicissimus](../expansion-v4/simplicissimus.md) | Split the two younger namesakes by household and keep the title claimant on an independent card |
| 236 | 25 | 2 | 2 | [expansion-v4/tain](../expansion-v4/tain.md) | Index all 67 place occurrences and let readers swap the two raid accounts without duplicating events |
| 237 | 24 | 2 | 2 | [scenes-v2/empty-throne](../scenes-v2/empty-throne.md) | Switch between Seed and Calla at the Fifth Rung and test that the chamber adds no sixth rung |
| 238 | 8 | 1 | 1 | [expansion-v2/ranking-broad](../expansion-v2/ranking-broad.md) | Rerun weighting sensitivity by tradition and keep the commissioned 25 distinct from the score order |
| 239 | 19 | 1 | 1 | [expansion-v3/ranking](../expansion-v3/ranking.md) | Reconcile the 48 ranked candidates with later starter IDs before scheduling another import |
| 240 | 5 | 1 | 1 | [expansion/ranking](../expansion/ranking.md) | Recalculate the 36 candidate scores and flag already published collections before selecting new builds |
| 241 | 16 | 4 | 5 | [architecture/canvas-layers](../architecture/canvas-layers.md) | Isolate cursor redraws and invalidate projection and hit geometry together on preset changes |
| 242 | 16 | 4 | 5 | [architecture/manifest-scaling](../architecture/manifest-scaling.md) | Defer notes and region names, then measure cold catalogue loads at 228 and 500 sheets |
| 243 | 16 | 4 | 5 | [architecture/search-scaling](../architecture/search-scaling.md) | Compare packed index rankings with the v3 reader and benchmark cold and warm query latency |
| 244 | 27 | 4 | 5 | [craft-v2/print-export-spec](../craft-v2/print-export-spec.md) | Freeze export state for all four formats and proof tile joins, bleed and reopened links on paper |
| 245 | 2 | 4 | 5 | [methodology/narrative-projections](../methodology/narrative-projections.md) | Separate event, passage and clock indices and test five Odyssey reports against one murder |
| 246 | 13 | 4 | 5 | [unification-deep/cross-sheet-graph](../unification-deep/cross-sheet-graph.md) | Rebuild cross-sheet joins and round-trip the six links from Odysseus’s disguise to Butler’s washing scene |
| 247 | 6 | 4 | 5 | [unification/assertions](../unification/assertions.md) | Key each assertion to a witness and appearance and retain disputed identities as reversible claims |
| 248 | 6 | 4 | 5 | [unification/registry](../unification/registry.md) | Regenerate scoped links from current sheets and retain visit indices through repeated route names |
| 249 | 17 | 3 | 4 | [diagrams-v3/blocking](../diagrams-v3/blocking.md) | Replay all 27 snapshots with separate controls for visibility, sound and recognition |
| 250 | 17 | 3 | 4 | [diagrams-v3/ephemeris](../diagrams-v3/ephemeris.md) | Render opposite horizons with measured and projected angles keyed separately on the dial |
| 251 | 17 | 3 | 4 | [diagrams-v3/stemma](../diagrams-v3/stemma.md) | Switch the copy text and verify that relative additions reverse without changing witness order |
| 252 | 1 | 2 | 3 | [chronology/dual-histories](../chronology/dual-histories.md) | Suppress Skai rates with missing endpoints and keep conflicting Ægypt histories selectable |
| 253 | 1 | 2 | 3 | [chronology/order-frames](../chronology/order-frames.md) | Test late identity reveals, Lilac’s card handoff and the 1992 Paris imprint against their framing scenes |
| 254 | 1 | 2 | 3 | [chronology/order-late-reports](../chronology/order-late-reports.md) | Check late reports across all three timelines and keep letter 44 signed George under the Bax hypothesis |
| 255 | 26 | 2 | 3 | [companions-v3/urban-insets/gravitys-rainbow](../companions-v3/urban-insets/gravitys-rainbow.md) | Keep Slothrop’s paper grid unregistered and link the Dora reading stop to survivor testimony |
| 256 | 8 | 2 | 3 | [expansion-v2/anathem](../expansion-v2/anathem.md) | Trace the walk through both libraries and let readers compare the three versions of the final voyage |
| 257 | 8 | 2 | 3 | [expansion-v2/borges](../expansion-v2/borges.md) | Index the thirteen shared stories by edition and test Quain’s nine paths through thirteen nodes |
| 258 | 8 | 2 | 3 | [expansion-v2/culture](../expansion-v2/culture.md) | Trace nested relays by sender and address and assign the copied drone its own identity |
| 259 | 8 | 2 | 3 | [expansion-v2/locked-tomb](../expansion-v2/locked-tomb.md) | Render the Third House’s two heirs and one cavalier and test crossed-out names against later care roles |
| 260 | 8 | 2 | 3 | [expansion-v2/master-and-margarita](../expansion-v2/master-and-margarita.md) | Index the Moscow and Yershalaim strands separately and test the paired awakenings in chapter 8 |
| 261 | 8 | 2 | 3 | [expansion-v2/outer-wilds](../expansion-v2/outer-wilds.md) | Separate the 22-minute information loop from measured orbits and test reversible discovery links |
| 262 | 8 | 2 | 3 | [expansion-v2/pedro-paramo](../expansion-v2/pedro-paramo.md) | Attach the guide’s kinship claim and Eduviges’s objection to separate speakers before the grave disclosure |
| 263 | 8 | 2 | 3 | [expansion-v2/rashomon](../expansion-v2/rashomon.md) | Label the four forest accounts by speaker and audience and place the last telling at the gate |
| 264 | 19 | 2 | 3 | [expansion-v3/argonautica](../expansion-v3/argonautica.md) | Preserve both visits to Cyzicus and check pilot changes against the outward and return legs |
| 265 | 19 | 2 | 3 | [expansion-v3/heike](../expansion-v3/heike.md) | Index the twelve books and Kanjō separately and track court objects through displaced households |
| 266 | 19 | 2 | 3 | [expansion-v3/kafka](../expansion-v3/kafka.md) | Keep separate person IDs for the two K.s when comparing letters and institutional intermediaries |
| 267 | 19 | 2 | 3 | [expansion-v3/moonstone](../expansion-v3/moonstone.md) | Compare the two cabinet nights and leave the unobserved final transfer out of the route |
| 268 | 19 | 2 | 3 | [expansion-v3/orlando-furioso](../expansion-v3/orlando-furioso.md) | Index 46 cantos and separate changes of narrator focus from actual journeys |
| 269 | 19 | 2 | 3 | [expansion-v3/shahnameh](../expansion-v3/shahnameh.md) | Preserve rival reign lengths for both queens and test when the father becomes recognizable |
| 270 | 25 | 2 | 3 | [expansion-v4/grettir](../expansion-v4/grettir.md) | Separate the head and body routes and let readers switch the disputed term of outlawry |
| 271 | 25 | 2 | 3 | [expansion-v4/lusiads](../expansion-v4/lusiads.md) | Synchronize voyage and reading order while excluding the globe’s unvisited places from the fleet route |
| 272 | 25 | 2 | 3 | [expansion-v4/nibelungenlied](../expansion-v4/nibelungenlied.md) | Align both Passau welcomes and disambiguate the royal children named for adults |
| 273 | 25 | 2 | 3 | [expansion-v4/tom-jones](../expansion-v4/tom-jones.md) | Replay the Upton pursuit with separate pocket-books and retain Allworthy as guardian after the reveal |
| 274 | 5 | 2 | 3 | [expansion/great-expectations](../expansion/great-expectations.md) | Link Pip’s mistaken patron attribution to the concealed financing of Herbert with separate gift records |
| 275 | 5 | 2 | 3 | [expansion/tale-two-cities](../expansion/tale-two-cities.md) | Link Darnay’s return to the letter and open the buried accusation as a second document |
| 276 | 5 | 2 | 3 | [expansion/tempest](../expansion/tempest.md) | Map the three castaway groups and show Ariel’s placement beside each group’s beliefs |
| 277 | 5 | 2 | 3 | [expansion/treasure-island](../expansion/treasure-island.md) | Overlay the two chart copies and preserve Flint’s bearings after the reported hoard transfer |
| 278 | 5 | 2 | 3 | [expansion/war-worlds](../expansion/war-worlds.md) | Align the Halliford and Westminster Bridge scenes before rewinding the narrator to Sunday night |
| 279 | 1 | 2 | 3 | [genealogy/new-borderlands](../genealogy/new-borderlands.md) | Preserve the missing Grady generation and keep both government contracts outside Glanton’s family graph |
| 280 | 1 | 2 | 3 | [genealogy/new-empire](../genealogy/new-empire.md) | Group Selene and Helios by gestation and keep Alexander’s shared cohort separate from imperial ordinals |
| 281 | 1 | 2 | 3 | [genealogy/new-households](../genealogy/new-households.md) | Render Groan office succession beside descent and distinguish Earthsea naming from household entry |
| 282 | 1 | 2 | 3 | [genealogy/new-succession](../genealogy/new-succession.md) | Keep both Torans selectable and test Seldon adoption separately from the Stettin to Preem descent |
| 283 | 24 | 2 | 3 | [scenes-v2/low-town](../scenes-v2/low-town.md) | Link the breakfast scene to the pension dispute and keep the three Wren household accounts selectable |
| 284 | 10 | 2 | 3 | [scenes/sun-eater](../scenes/sun-eater.md) | Link Gibson’s reported death across novels and retain Corvo and Varro as possible listeners at Jadd |
| 285 | 20 | 2 | 3 | [unification-v2/feasts](../unification-v2/feasts.md) | Compare the steward’s knowledge with the servants’ and distinguish reserved from occupied seats |
| 286 | 27 | 2 | 4 | [craft-v2/cartographic-ornament](../craft-v2/cartographic-ornament.md) | Reserve one ornament slot per plate and repeat the 72 raster comparisons in crowded map layouts |
| 287 | 7 | 1 | 3 | [improvements/backlog](../improvements/backlog.md) | Retest the 41 historical findings and close an item only when current evidence supports the repair |
| 288 | 6 | 1 | 3 | [unification/import](../unification/import.md) | Dry-run starter imports against current collection IDs and keep association edges outside kinship tables |
| 289 | 21 | 1 | 3 | [verification-v2/reference-oracles](../verification-v2/reference-oracles.md) | Run the 36 schema-valid mutations and check that each breaks only its named projection |
| 290 | 21 | 1 | 3 | [verification-v2/runner](../verification-v2/runner.md) | Run the 82 checks in isolated processes and report schema and browser replays separately |
| 291 | 14 | 1 | 3 | [verification/broad-expansion-oracles](../verification/broad-expansion-oracles.md) | Run the 25 starter suites and preserve both public and private father claims for Reizei |
| 292 | 14 | 1 | 3 | [verification/futures-oracles](../verification/futures-oracles.md) | Run the 96 futures checks and preserve Rachel’s directed cycle when grouping incarnations |
| 293 | 14 | 1 | 3 | [verification/journeys-oracles](../verification/journeys-oracles.md) | Run the 79 journey checks against current stops and Douay verses and keep the two Antiochs distinct |
| 294 | 14 | 1 | 3 | [verification/kingdoms-oracles](../verification/kingdoms-oracles.md) | Run 96 dynastic checks and apply the Milkwater pace limit only to the reported main body |
| 295 | 14 | 1 | 3 | [verification/legacy-expansion-oracles](../verification/legacy-expansion-oracles.md) | Replay controls for twelve starters and reject merging the Fortinbrases or reassigning Ariel’s twelve years |
| 296 | 14 | 1 | 3 | [verification/pace-oracles](../verification/pace-oracles.md) | Scope the 27-mile daily limit to the exhausted column and reject multiplying litter speed by four bearers |
| 297 | 14 | 1 | 3 | [verification/thresholds-oracles](../verification/thresholds-oracles.md) | Run the 46 threshold checks and reject substituting Bax’s promise for evidence of fulfilment |

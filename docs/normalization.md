# What should stay the same when the view changes?

[Integration plan](integration-plan.md) · [Source by source](readings/by-source.md) · [Visual audit](visual-review.md) · [Reader checks](reader-review.md)

> The [selection inventory](inventory.md) now counts the three abbey intervals and preserves both local captions. See the [evidence checks](evidence.md) for the source-table rehearsal.

A reader opens *The Name of the Rose*. The [map](../data/name-of-the-rose/rose-02.json#L2) calls the middle part “Severinus, the Disputation & Bernard Gui”. The [timeline](../data/name-of-the-rose-timeline/vol-02-days-4-5-cipher-disputation-and-inquisition.json#L2) calls it “Cipher, Disputation & Inquisition”. Both cover days 4–5. The earlier shelf offered four parts for three intervals. The current shelf counts the shared interval once and keeps each sheet’s caption.

The [works directory](works.md) now gives all 694 reviewed entries an address in the complete reader. The [work records](../data/works/index.json) connect each entry to its guide and research group. A work can open an atlas selection, a Bible book or a figure of its own. Forty-three entries without close reading open as reading-list notes. The broader migration below concerns individual claims, witnesses and identities across sheets. Some mappings still need editorial review.

## What the expanded corpus requires

The unit of review differs from the unit of publication. Of the 176 additional groups, 124 have one treatment each. The other 52 account for 236 treatments. A research file can describe a series, a competing edition, a chapter-sized scene or the career of a writer. Normalizing one file into one book would lose all four distinctions.

| Reader destination | Groups | Entries | [Wave 41](../research/verification-v6/register.md) checks | Comparisons of readings | [Wave 42](../research/verification-v7/register.md) decisions |
|---|---:|---:|---:|---:|---:|
| Atlas sheets | 58 | 261 | 430 | 101 | 341 |
| Douay-Rheims Bible books | 1 | 73 | 73 | 11 | 1 |
| Interactive work figures and reading list | 176 | 360 | 880 | 211 | 223 |
| **Total** | **235** | **694** | **1,383** | **323** | **565** |

The join uses group ID and check number. Selection paths, catalogue titles and Bible book names supply entry points within a group. Some checks cover several books and count once in the table. The [inventory](inventory.md) retains the scope key `proposed` for the 176 groups that now supply work figures. Their 223 later decisions include 37 corrections, 101 qualifications, 78 retentions and seven disputes. Only 73 decisions have passage evidence. Another 32 have documentary evidence, 91 partial evidence and 27 indirect evidence. A primary document can settle a credit without establishing a scene.

### Design cases that change the model

| Work | Distinction to preserve | What would lose information |
|---|---|---|
| [Genji](readings/asia.md#reading-335) and [the Pillow Book](readings/sacred.md#reading-480) | A prompt, poem, answer and refusal are different acts. Preserve a printed 998 alongside a supported 999 reconstruction. | One letter per exchange or a compulsory exact date |
| [Noli Me Tángere](readings/asia.md#reading-342) and [El Filibusterismo](readings/asia.md#reading-343) | Separate Elías’s jump, the officer’s identification and the captain’s repetition. Preserve the passage when a file gains two lines. | A single swimmer field or an unversioned line number |
| [Frankenstein](readings/britain.md#reading-362) and [Hamlet](readings/stage.md#reading-559) | Bind kinship, cues and absences to the edition. Who hears the admission differs from who sees the dumb show. | A single global family or a Boolean for presence |
| [The Nights](readings/asia.md#reading-340) and [the Decameron](readings/poetry.md#reading-472) | An enclosing telling has an audience and a return point. A translator can disagree with a heading about attribution. | Flattening the stack into a timeline |
| [Pip](readings/britain.md#reading-345) and [the Sea Watch](readings/tchaikovsky.md#reading-608) | Distinguish a promise from a payment, a disappearance from a sinking and an unknown quantity from zero. | A universal transfer arrow or a numeric default |
| [Portia](readings/tchaikovsky.md#reading-620) and [Pryderi](readings/stories.md#reading-592) | Several individuals can bear one name. One person can have two names. | Joining by spelling, even within one work |
| [Outer Wilds](readings/media.md#reading-425) and [Lost](readings/media.md#reading-418) | Store version, discovery or episode order and the subject’s own sequence. A first encounter can happen at several points in play. | Treating an editor’s walkthrough as the only chronology |
| [Missing Pages](readings/series.md#reading-688) and [the Kay register](readings/kayextras.md#reading-405) | A story can circulate independently and in a collection. A recollection, a reading list and a journal are distinct witnesses. | Duplicating a work at each appearance or reading influence as composition order |
| [Morality Tale](readings/series.md#reading-690), [We Could Be Heroes](readings/series.md#reading-693) and [Kay’s television credits](readings/kayextras.md#reading-406) | Edition-specific title, credited role, planned contents and conflicting assignments must remain inspectable. | Assigning a protagonist or a byline by series membership |
| [Reynard Triumphant](readings/worldbooks.md#reading-667) and [Home and Away](readings/kayextras.md#reading-694) | A listing can support a provisional title, date, ISBN and premise. Require separate support for an actual publication, contents or action. | A plotted scene inferred from advertising |

<a id="inventory-of-the-live-model"></a>
## Atlas inventory at the original review

Measured at [ba46f3b](https://github.com/spincyc/mythograph/tree/ba46f3bd21b881d0ea34af033b80aba3d6713a91) using [the compiler](../tools/data.js), the raw sheet files and the generated site manifest. Use these measurements to check for lost or duplicated records during migration.

| Observed | Consequence for the migration |
|---|---|
| 228 sheets contain 691 local selections. There are 365 on 79 spatial sheets, 300 on 58 timelines and 26 genealogy guides. Nine taxonomy IDs differ from the lead world ID. | Anchor collections to [the catalogue IDs](../data/taxonomy.json). Count distinct logical selections, then report parts, overviews, seasons and guides separately. |
| The [shelf](../tools/build.js#L1589) sums to 301 while the manifest’s book statistic says 300. Sixty tuples of collection, title, series and unit recur across spatial sheets. [Return to the Whorl](../data/solar-whorl/books/short-03.json#L3) also has a local series label. | Declare which selection appears on each sheet. Report potential matches for review. No text tuple is a durable key. |
| 9,747 routes visit 40,232 stops. In 1,977 routes a stop name recurs, giving 2,959 later occurrences. Of the 8,422 spatial routes, 1,863 have only one stop. | Keep an ordered visit record for every occurrence. Draw a locator for one stop. Handle missing, hypothetical and interrupted legs explicitly. |
| Of 2,987 distinct timeline selection and routed event pairs, 260 extend beyond the event’s own book list. See [Galadriel’s route](../data/middle-earth-timeline/vol-01-the-silmarillion-quenta-silmarillion.json#L76). | Keep “appears in this selection” separate from “included as route context”. Review the exceptions individually. Suppress later context if a reading boundary applies. |
| 2,524 timeline events, 641 timeline links and 957 kin cards carry locators and references. The 641 kin edges and 172 unions lack their own such fields. The [compiler](../engine/geography.js#L429) defaults 44 missing card statuses, 24 union certainties and 62 edge certainties to canonical. | Preserve legacy display while flagging inherited certainty. Make a relationship individually citable. A reference to two people alone cannot settle the relationship. |
| 10,668 local source slots resolve to 4,070 distinct URL strings. The separate [citation table](../data/citations.json) has 325 typed entries. | A missing type is a metadata gap. Do not mark the witness absent. Identify repeated editions, excerpts and derived summaries before counting independent support. |

## Smallest useful contract

Extend the existing [registry](../research/unification/registry.md), [assertion model](../research/unification/assertions.md), [import rehearsal](../research/unification/import.md) and [round trip](../research/unification-deep/cross-sheet-graph.md). Their counts belong to earlier checkpoints. Preserve the distinctions they tested. Start with a generated local index and a short editorial mapping for exceptions. Keep the current source files authoritative while both readers are compared.

| Record | Keep stable | Keep local or versioned |
|---|---|---|
| Work and selection | A work ID, membership in zero or more collections, an ID per selectable unit and an explicit list of units covered by an overview | Edition, language, medium, part order, series caption, publication state, alternate reading orders and aliases |
| Witness and passage | A witness ID for an edition, recording, listing or account. A passage ID within that witness | URL, file digest, selector, locator as printed, translation, source role, date consulted and derivation from another witness |
| Entity and appearance | A scoped entity ID and an ID for each appearance | Name as written, form, host, observer, role, world, interval and evidence for linking the appearance to an entity |
| Event and telling | The event under discussion, each telling, any containing frame and the point of return | Reading order, observer, clock, interval or partial order, uncertainty and the date of disclosure |
| Route and occurrence | A route ID, an ID per visit and two endpoints for each supported leg | Sequence, place or event, transport if stated, membership, visit status and a reason for each break |
| Claim and evidence | Subject, relation, object or value with units, supporting or challenging passage, and the scope where the claim applies | Speaker, modality, edition, interpretation, confidence, competing claim, editorial decision, replacement or withdrawal |
| Presentation | A reference from the mark to its subject and the relevant claim | Sheet, panel, cut, projection, display label, coordinates, focus, colours and layout |

Use typed namespaces. [Ahab the matrix row](../data/moby-dick-matrix/geography.json#L217) and [Ahab the track](../data/moby-dick-matrix/geography.json#L303) use the same token on one sheet. [Nettle in the Elderlings](../data/elderlings-genealogy/geography.json#L776) and [Nettle in the Solar Cycle](../data/solar-cycle-genealogy/geography.json#L1066) share a local ID across works. Source spelling and search folding remain available for discovery. Neither establishes identity. Alias old IDs explicitly. Retire one with a redirect or a visible explanation if a split is ambiguous.

**An example of the join.** The [torn pages](../data/piranesi/piranesi.json#L330) now use these three visit IDs. An insertion must never renumber an already cited visit.

| Visit ID | Place identity | Editorial reason to return here |
|---|---|---|
| `pages/departure` | Second Northern Hall | Start of this reconstructed path |
| `pages/nest` | Eighty-Eighth Western Hall | Evidence of nesting and recovery |
| `pages/return` | Second Northern Hall | Reconstruction and access to an earlier account |

The original search selected the first match. [Search now offers both visits](../atlas/reader/search.js#L446) when a reader chooses the hall on this route. The [return link](../README.md#finding-your-way) uses `pages/return`. Check search, playback, Back and a printed route prefix ending at the second visit. In the opposite direction, [Agamemnon’s death](../data/odyssey-timeline/geography.json#L342) needs several tellings of one event. Counting one death per telling fails.

## Rebind evidence before drawing anything

1. Read the declaring file, kind and schema version. Resolve each local reference against its own table. The [geography reader](../engine/geography.js#L33) uses zero-based indices. The [Wave 41 evidence](../research/verification-v6/epic.json) numbers its citations from one. Other dossiers use named keys. Reject missing, ambiguous or out-of-range targets. Never concatenate arrays and reuse the old integers.
2. Map each resolved entry to a witness and selector. Preserve the original URL, fragment and local spelling. Treat a shared URL as a lookup aid. A PDF page, episode timestamp, range of verses, translator and line range can change the claim that URL supports. Re-emit each sheet’s local indices from its resolved references and prove equality of destinations before and after a source-table shuffle.
3. Join the [later decisions](../research/verification-v7/register.json) by group and original check. Apply a correction only where it still differs. Preserve a qualification on every affected mark, keep retained records intact and expose the 12 disputes as alternatives. Record which earlier reading was superseded. Of 302 decisions linked to atlas edits, 189 have partial evidence and 29 indirect evidence. Carry those limits into the view.
4. Use the [collation report](../research/verification-v6/collation.md) for the 2,595 matched digests and 33 relocated Rizal references. Keep old and new selectors with the edition and digest. A digest can relocate the passage. It cannot resolve a disputed interpretation. A mismatch should disable the excerpt and leave the locator available.
5. Track the distinction between what a source says, what a character believes, what an editor infers and what a layout requires. For example, preserve the [Woolf correction](../research/verification-v7/novels.md#mrs-dalloway-4) across the [timeline test](../tests/classics-chronology.test.js#L69), [mandala](../data/mrs-dalloway-mandala/geography.json#L74) and [score](../data/mrs-dalloway-score/geography.json#L245). The fall precedes six. The bell does not identify its passenger. A score coordinate in pages is independent of either clock claim.

**A small test with real consequences.** The [bundled Osee 2:22](../data/bible/dra.txt#L22469) has “core” where [Douay-Rheims Online](https://www.drbo.org/chapter/33002.htm) has “corn”. Treat this as a difference between the two witnesses. Keep the bundled transcription unchanged, including in search and quotation. Show the other reading on request. Determine whether either reflects a transcription error by comparing the corresponding printed page before proposing a correction. A search for grain alone cannot decide the text.

### Natural history as optional evidence

Attach an observation to its witness, observer, location or environmental band, time if given, subject as named, and whether it was seen, heard, reported, imagined or inferred from traces. Add units and sampling scope only when supplied. Keep artwork, prophecy, metaphor and advertising identifiable. A single field note is already a useful result.

| Proposed view | Minimum defensible relation | When the relation is missing |
|---|---|---|
| Species or kinds | An attested grouping or a difference the work actually describes, with its classifier | Show the local term and diagnostic feature. Leave rank unset. In *Moby-Dick* the book sizes belong to Ishmael’s scheme. |
| Development | Stages of one individual or a reported recurring cycle | Keep uncertain links open. Show [Mandeville’s phoenix](readings/history.md#reading-382) as a reported renewal without descendants. |
| Evolution | A supported relation among populations or evidence of change across generations | Show generations with gaps, cultural transmission or a reported hypothesis separately. A reused name or a changed body cannot supply a parent. |
| Habitat or biome | A described environmental contrast, its extent and associated observations | Draw a transect or an encounter at a site. Use separate layers for observed ground and remembered conditions in [Malacandra](readings/pilgrims.md#reading-454). |
| Interaction | A sourced observation linking participants with a named action and direction | Mark attempted predation, a track or an expectation as such. A missing observation is neither absence nor a measured zero. |

## Migrate in reversible steps

1. **Report.** Generate a side-by-side inventory in an isolated build. Validate 58 collection roots and 73 Bible identities, 300 timeline selections and all 176 groups with work figures. Record unmapped, multiple and inherited assignments. Preserve the [Douay canon](../data/bible/canon.json) and verse keys. Match Tobias by book code and label, since the [research order](../research/verification-v6/scripture.md) differs. Reading numbers link entries to [guide anchors](readings/by-source.md). Reader links use the work ID.
2. **Prove identity.** Check the [explicit mappings](../data/selection-identity.json) for the abbey and Whorl selections. Preserve both local captions and show three abbey parts. Compare the old and new member lists, including group joins, singletons and every repeated visit. Any unreviewed change in inclusion, order or disclosure stops that import. Compare public links, search ranking, selection, exports and custom-engine fixtures under both adapters.
3. **Prove claims.** Repeat the [evidence checks](evidence.md) for Woolf, the *Odyssey*, [the two Rizal works](readings/asia.md#rizal), [Frankenstein](readings/britain.md#reading-362), [Osee 2:22](readings/scripture.md#reading-294) and [the Kay listing](readings/kayextras.md#reading-694). Give each one a deliberately wrong fixture. Swap two valid source indices, flatten a telling, leak a later identity, infer a passenger, assert a contested site or turn an announced date into publication. Require a named failure.
4. **Extend by source family.** When adding detail to an existing figure, consult the starter records, series guides, catalogues and four scene dossiers. Reuse the ten blueprints as possible presentations of existing subjects. Compare each extension against its own **Try it** check. If a proposed claim lacks support, preserve the current reading at the level the evidence allows. Review any new atlas sheets separately.
5. **Adopt.** Switch one reader path at a time after the same logical selection survives a round trip through both builds. Report changed outputs by claim and reason. Keep old parsers, aliases and the prior generated package until every old link either resolves or yields an approved explanation. Roll back by selecting that package and reverting the related registration and mapping together. Preserve user bookmarks.

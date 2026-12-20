# Mythograph · A reading plan for the expanded atlas

> [!NOTE]
> **Historical baseline audit (`ba46f3b`).** This document is a point-in-time snapshot from an earlier corpus baseline and is **not** a live count or current authoring specification. For current sheet counts, see [README.md](../README.md#collection); for current authoring and schema rules, start with [AGENTS.md](../AGENTS.md), [docs/briefs/README.md](briefs/README.md), and [docs/maps.md](maps.md).

[Find any source](readings/by-source.md) · [Review checklist](readings/README.md#checks) · [Visual decisions](visual-review.md) · [Natural history studies](natural-histories.html) · [Normalization](normalization.md) · [Reader and build](reader-review.md)

**Start with the torn pages in *Piranesi*.** A reader follows them from a hall to a nest and back. At the return, the atlas opens the older interview the pages make legible. The floor stays in place. The date changes. The reader can see why. This small sequence tests the map, repeated visits, two kinds of time, the evidentiary value of a gull’s nest and the reader’s ability to return to a precise scene.

Make that level of attention the standard for each work. Give it one strong opening, a way to inspect what supports it and a reason to change the view. A short story may be complete on a single page. A century-spanning cycle may need several linked scales. A catalogue entry can be complete without a map.

## Implementation status

The library shows a work when an atlas sheet, a figure, a study or a Bible book was made for it. The [research index](works.md) covers all **694 entries** in the 32 subjects, including those that are research notes alone, and links each one to its evidence.

Try [the torn pages](../README.md#finding-your-way) in a full build from this checkout. Open the return to the Second Northern Hall, then follow the links to the reconstructed interview and the damaged journal. The [visit keys](maps.md) distinguish departure from return. The scene strip follows the seven parts of the novel. Journal 2 has its own inset and keeps its original bookmark.

| Area | In this checkout | Still to review |
|---|---|---|
| Published sheets | Revised clocks, flow labels, transmission cards, scene indexes, the Veracruz alternative and the theatre interruption. The [guide](representations.md) links to each plate. | Check possible source errors such as Tilly’s fate against the relevant editions. |
| Reader | The [return tests](../tests/returns_browser.py) follow people, events, items, visits, studies and duplicate comparison destinations. The [offline tests](../tests/offline_browser.py) disconnect the server and reopen both installations. | Proof on physical devices, with assistive technology and in print. |
| Identity and evidence | The [inventory](inventory.md) reconciles the two registers across 235 groups and exposes all twelve disputes. Nine local captions have explicit identities. The [evidence checks](evidence.md) rebind local source tables and exercise eight cases. | Review the 360 candidate matches and 260 context exceptions. Each decision still needs a check against the individual marks it affects. |
| Further studies | [Mandeville](mandeville.html), [Hamlet](hamlet.html), [The Story of an Hour](the-door.html) and [Natural histories](natural-histories.html) open from the library. These links also work from a local checkout. | Mandeville’s geographic fit missed its tolerance. The study uses a schematic. Any additional atlas sheets need separate review. Test the stage controls with *Othello* before sharing them. |
| Connections | All [guided tours](tours.md) and seven paired readings are available on the site and in the complete single file. | Nineteen directions on maps remain manual. Reading limits cover prompts only. Bookmarks omit camera positions. Further gallery proposals need individual review. |

The [collection guide](../README.md#collection) counts 62 atlas collections and 232 sheets. Four of these are companion maps, of [Narnia](../data/narnia/map.json), [the Táin](../data/tain/map.json), [Treasure Island](../data/treasure-island/map.json) and [Sherlock Holmes’s London](../data/sherlock-holmes/map.json). They serve 18 works and stay out of the 58 reviewed collections. Figures and studies have their own entries in the library and leave those atlas counts unchanged. Run the [editorial checks](../README.md#editorial-checks-and-guides) and [browser checks](../README.md#browser-checks) before release.

## Original review

The original review used [ba46f3b](https://github.com/spincyc/mythograph/tree/ba46f3bd21b881d0ea34af033b80aba3d6713a91). The [reviewed range](https://github.com/spincyc/mythograph/compare/6a8c5d4...ba46f3b) includes 151 commits and 2,382 changed paths. Its counts and failure descriptions refer to that revision. The delivery sequence below preserves the original tests. “Proposal” and “Companion” in the guides refer to the review stage. A fuller atlas or a shared control can still be a proposal for a work already in the reader.

## Start with a work

| Need | Open |
|---|---|
| A title, edition, season or short work | [Open the work](works.md) or inspect its [review, design, acceptance check and field evidence](readings/by-source.md) |
| A collection or research subject | [32 subject guides](readings/README.md), covering the 58 live collections, the Bible and 176 additional research groups |
| A visual form that feels forced | [Every live family and the twelve proposed forms](visual-review.md), including what to keep, replace and test |
| A species, evolution or biome chart | [Natural histories](natural-histories.html) includes three diagrams and a fourth section of field notes. [Compare other cases](readings/README.md#field-directions). |
| A single-scene reading | [The closed door](the-door.html) follows all 23 paragraphs of Kate Chopin’s story and compares three readings of a sentence |
| A decision about identity, sources or chronology | [Normalization sequence](normalization.md), based on the expanded corpus |
| A reader, export or offline failure | [Reproductions and acceptance checks](reader-review.md) |

## The experience to build

**At the shelf.** Introduce each work with a question and one characteristic detail. For *Hamlet*, show a curtain and the listeners on either side. For *Moby-Dick*, put one whale on Ishmael’s bookshelf. For *Piranesi*, show the section with a single returning path. Keep author, title and edition readable. Offer filters for the questions a reader can pursue, such as journeys, inheritance, testimony and changing habitats. Derive these from reviewed content. A proposed or unavailable reading should never appear as a working destination.

**On the page.** Let the main composition use the space it needs. Retain the atlas’s typography, restrained colour, fine rules, scale conventions and source margin. A chapter strip should fit a line. A tall building needs height. A multi-column comparison can collapse to a single selected claim with its alternative directly below. Keep the same heading, passage, legend and return action in both layouts.

**At a mark.** Show the local name and what was observed, reported or inferred. Offer the exact passage and a competing reading where one exists. Use a distinct symbol as well as colour for uncertainty. Separate the reader’s place in the text from the date of the action. A change of observer can alter what is knowable while leaving the scene still.

**In motion.** Move only the thing that has changed. A tide can change access. A different edition can replace parents. A disclosure can add a label to a figure already present. Preserve the reader’s selected object and surroundings. If an object disappears, explain why and offer a way back. Support direct steps, keyboard access, reduced motion and a static printable reading. Remove unsupported modes, blank scales and controls that do nothing useful.

## What survives the earlier plan

Keep the [earlier ranks](../research/verification-v3/master-runner.md) and the [five-stage matrix](../research/verification-v4/master-integration-index.md) as a dependency map. Use this sequence for the next decisions. The matrix accounts for all 362 paths in the [current index](../research/INDEX.json) through Wave 34. Another 167 pairs bring the index to 529. Historical replays belong with their historical trees. Keep the Wave 35 and Wave 40 counts intact in those fixtures.

| Research set | Pairs | Disposition |
|---|---:|---|
| Waves 1–34 | 362 | Preserve the ordered tests, scene controls and source distinctions. Check the live implementation before opening a task. The Iliad, Aeneid, Dracula, Monte Cristo and *The Name of the Rose* already have collections. |
| [35 · Integrity and assignments](../research/verification-v4/) | 2 | Retain the separate compiler, navigation, display, build and editorial responsibilities. Reuse the Mandeville rehearsal. Retire the old import and payload totals as release targets. |
| [36 · Corrections](../research/audit-v3/) | 2 | Keep the amended passage references and route checks. Bring the six surviving negative fixtures into shared validation. They are deliberately damaged test inputs. |
| [37 · Projections](../research/cartography-v2/) | 4 | Review 25 frames and 247 placements as drawing controls. Compare the historical identification separately. A small rounding residual cannot settle a location. |
| [38 · Additional traditions](readings/sacred.md) | 12 | Preserve edition, translation and performance. Keep Ani’s gates separate from the Amduat hours. Check the replacement editions for [Kojiki](../research/expansion-v7/kojiki.md) and [Jātaka](../research/expansion-v7/jataka-tales.md). |
| 39 · Extended research and [blueprints](../research/blueprints/) | 96 | Route 21 Kay, 13 Tchaikovsky, 12 Stephenson and 40 series files to their own subjects. Keep the ten blueprint packs as private comparisons with those subjects. |
| [40 · Scorecard](../research/verification-v5/final-scorecard.md) | 1 | Preserve the 479-pair checkpoint. Extend its 209 groups with 12 Tchaikovsky groups, 11 Stephenson groups and three Kay registers. *Anathem* already has its own dossier. |
| [41 · Evidence](../research/verification-v6/register.md) | 34 | Keep all 1,383 checks, 323 comparisons of interpretations and the text collation. Use individual check links in the source guides. |
| [42 · Decisions](../research/verification-v7/register.md) | 16 | Apply the 565 decisions across 141 groups. Reconcile the 365 already edited files before importing any earlier proposal. Keep all 12 disputes visible. |

Several items in the original queue have shipped. All **40 comparative atlases and 402 cards** are present, including the later 15. [Inferred evidence has a label](../atlas/reader/compare.js#L16). Keep the paired Mason & Dixon readings and the earlier regression sets. At that revision the **14 tours** had data and tests. The [player](tours.md) now connects them to the reader. The [gallery](visual-studies.md) has **eight studies**, with 18 further gallery proposals in the original review. The four studies linked from work pages are counted separately. The taxonomy, print calculations, projection fitter, citation formatter, draft scaffold and progress validation each address one part of a reader or author workflow. The [reader review](reader-review.md) lists the missing connections.

## Delivery order

### 1. Repair claims readers can already see

Open small, independently reversible changes. First capture the bad output, then add the corrected version and a deliberate counterexample. Give each change a source editor and a rendering reviewer.

| First patch | Where to start | Done when |
|---|---|---|
| Clock and disclosure | [Mrs Dalloway](readings/modern.md#mrs-dalloway) and [Ulysses](readings/modern.md#ulysses) | The mandala, score and timeline agree on the limits of the ambulance evidence. The nineteen Wandering Rocks sections keep their shared window. Page proximity never certifies simultaneous sound. |
| False quantities and borrowed labels | [Flow, phase space, hierarchy and concordance](visual-review.md#fourteen-analytical-forms) | *Babel* loses the fictitious attrition percentage. Pynchon loses the borrowed threshold. The Pequod’s boat pairs get their own vocabulary. An unavailable count offers a scene index. A measured zero still reads zero. |
| Crowded evidence | [Transmission layout](visual-review.md#a-reproducible-layout-check) | All five sheets retain their carriers with zero adjacent card overlaps. Adso’s card clears the right column. A keyboard and a pointer reach the same witness. |
| Interrupted travel and alternatives | [The cut to the theatre](../data/gravitys-rainbow/passages.json#L51) and [the fork builder](../atlas/render/diagram-12-forks.js) | The cut stops the path. Selecting Veracruz changes only its own branch. The underlying evidence stays readable in print. |
| Trust in returns | [Four local reproductions](reader-review.md#four-failures-to-reproduce-before-changing-the-reader) | The URL, selection and focus agree after Back. Search opens the intended essay. A partial save is labelled partial. The example reader preserves the main library offline. |

Keep **possible source errors** in a separate queue. For example, both [Sol](../data/expanse/exp-03.json#L259) and [Ring](../data/expanse-rings/rings-03.json#L270) records say Tilly dies. A [secondary account](readings/worlds.md#reading-215) places her with Clarissa later. Check the novel and its adaptation separately before accepting a correction. Two maps repeating one claim supply no independent corroboration.

Repeat the *Piranesi* reading from the map to the seven-part scene strip and the damaged journal inset that replaced the empty density grid. The [book review](readings/memory.md#reading-152) and [visit example](normalization.md#smallest-useful-contract) show how to link the story to the data. Keep existing deep links usable.

### 2. Establish identity and evidence across the enlarged library

Use the [migration steps](normalization.md#migrate-in-reversible-steps) for further changes to source records. The [inventory](inventory.md) lists explicit mappings and unresolved matches. Test the two abbey captions, repeated visits, delayed accounts, a disputed year, variant parentage and an announced book. Then extend the checks to every group. Deliver a report of unresolved joins and a reviewed list of intentional changes. Never merge a low-confidence candidate silently.

The [work validator](../engine/works.js) checks entries and destinations. The [packer](../tools/works.js) binds each work to its numbered review and evidence. Keep [sheet validation](../engine/geography.js), [data compilation](../tools/data.js) and [reader navigation](../atlas/reader/main.js) aligned with these records. Derive counts, facets and search records from the same reviewed units.

<a id="3-rehearse-three-very-different-accessions"></a>
### 3. Three studies and possible extensions

| Work | In the reader | What to check |
|---|---|---|
| [Mandeville](readings/history.md#reading-382) | [Jerusalem in sight](mandeville.html) opens on a schematic route with the first sight at Mount Joy, alternative passages and Jaffa’s two mileages. Other views cover stated dates, Rachel’s family and testimony. | Switching from chapter X to XIV shows 16 or 36 miles with its own passage. The stated 1322 and 1356 dates belong to the narrator. Paradise gets no invented pin. Five missing companions remain unaccounted for. |
| [Hamlet](readings/stage.md#reading-559) | [The second poisoning](hamlet.html) turns the [blueprint](../research/blueprints/hamlet.md) into a stage with cues and witnesses. It separates the mime, the naming of Lucianus and the interruption. | A report can enter the scene without establishing a landing in England. Hearing, sight and identification differ. The [Othello comparison](hamlet.html#othello) asks whether he heard Bianca’s name. |
| [The Story of an Hour](readings/stories.md#reading-602) | [The closed door](the-door.html) follows 23 paragraphs, compares two printings and includes the reply at paragraph 18. A matching local copy opens the other passages. | The door admits a reply without exposing private thoughts. A changed source must leave the original locators available. |

The [scaffold](../tools/scaffold.js) can make a spatial draft with optional timeline and genealogy. It uses estimated placement and cannot supply the fourth testimony sheet. Bind its draft to the actual witness and author that view separately. Compare the [current fitter](../tools/fit-projection.js) with the rehearsal using the same controls. The local affine example had maximum residual 5.655. A separate equal-weight equirectangular trial gave about 10.77 drawing units, above the fitter’s default tolerance of four. They answer different geometric questions. Use a labelled schematic if the geographic fit fails. Neither fit settles the mileage.

The original [four-sheet rehearsal](../research/ux-v3/authoring-workbench.md) remains an option for a separate Mandeville atlas. Adding all four sheets would add one collection and four sheets. Review the evidence and usefulness of each sheet independently. The work entry and its study are already available regardless of that decision.

### 4. Grow by questions, with a second example for each shared control

| Question | Lead works | What to carry forward |
|---|---|---|
| What lives here? | [Ishmael’s kinds](readings/classics.md#moby-dick), [Portia’s generations](readings/tchaikovsky.md#reading-620), [Ransom’s high road](readings/pilgrims.md#reading-454) | Compare the [field notes](natural-histories.html#evidence) on a reported life cycle, a solitary sighting and a changed environment. Keep disputed rank, elapsed generations and uncertain range explicit. |
| Who can know? | [Genji](readings/asia.md#reading-335), [Holmes](readings/britain.md#sherlock-holmes), [the Truscott credits](readings/kayextras.md#reading-406) | Separate author, speaker, copyist, observer and later attribution. Keep the letter, clue or credit in place when changing observers. |
| Who was counted? | [Anabasis](readings/history.md#reading-375), [The Last Man](readings/britain.md#reading-363), [War and Peace](readings/europe.md#reading-369) | Require a defined cohort and unit. Keep both chapter IV keys in the survivor census. A name count can be zero with the person still present. |
| Which route is possible? | [Around the World in Eighty Days](readings/travel.md#reading-643), [Paradise Lost](readings/poetry.md#reading-468), [Outer Wilds](readings/media.md#reading-425) | Separate budget, forecast and current access. Keep London’s two visits, a bridge before construction and game-version evidence distinct. |
| What survives a retelling? | [Laxdæla](readings/stories.md#reading-593), [Grettir](readings/legends.md#reading-411), [Bunyan’s two journeys](readings/pilgrims.md#pilgrims-progress), [Sundiata](readings/sacred.md#reading-485) | Connect the shelter accounts without duplicating a saga. Keep parallel journeys, performances and secondary conclusions in their named witnesses. |

Prioritize further views of existing works by their strongest reader question. Prioritize a directly supported scene, a material difference the reader can discover and a check that would catch a plausible misreading. Next come studies that need a new interaction. Where evidence ends at a listing, credit or fragment, maintain the bibliographic reading until an edition, recording or passage supports more. Keep the five [short stories](readings/stories.md#reading-598) independent. Never turn a group of sources into a single continuous journey by default.

### 5. Connect the collection

Use [Recognising a shore](tours.md#recognising-a-shore) to check the original [walk through the Bible and the maritime comparison](reader-review.md#the-first-complete-walk). The player now supports all 14 tours. Verify returns to a specific occurrence, manual directions and the optional reading limit for prompts. Check each of the seven [heritage links](../data/taxonomy.json) with both passages visible.

Admit the strongest of the 18 study proposals individually. Keep the existing letters essay alongside any intercepted-mail study. Register the [gallery](../studies/index.html), [packer](../tools/studies.js), [builder](../tools/build.js) and reader tests together. Use [The closed door](the-door.html) as a reference for the [passage reader](../research/ux-v3/text-reader-protocol.md). Keep locators available where distribution is restricted.

## Acceptance and release

- **Editorial.** An editor can move from each material mark to its witness and back. The book’s own **Try it** example passes. For a disputed claim, switching readings preserves the alternative. A catalogue record cannot be opened as an attested scene.
- **Reading.** Ask a reader to answer the opening question, explain one uncertain mark and get back to the same passage without instruction. Record the mistaken inference if they cannot. Repeat at phone and desktop widths, with the keyboard, with assistive technology and without motion.
- **Rendering.** Apply the [reading-size checks](visual-review.md#proof-at-reading-size). Extend the permanent browser suite to analytical plates, selected states and changing labels. Compare the actual words, hit targets, accessible equivalent and saved output alongside visual similarity. Proof a real printed page.
- **Engineering.** Run the [Pages workflow checks](../.github/workflows/pages.yml#L39), [Bible](../tests/bible_browser.py) and [study](../tests/studies_browser.py) browser suites, then the [offline and return tests](reader-review.md). Exercise the six [canon lint counterexamples](../research/audit-v3/bible-travels-and-citations-audit.md#what-canon-lint-misses) independently. Keep current regression cohorts alongside new coverage. Adjust payload limits when a measured addition earns its cost.
- **Release.** Give one integrator the shared changes to the catalogue, citations, engine admission, build, reader and tests. Generate the public counts and guide tables from the same build. Update the [collection overview](../README.md#collection), timeline and representation guides, tour totals and Bible track count together. Preserve the previous offline package. Revert the candidate registration and associated counts as a unit if evidence, access or navigation fails.

For each release, check that a reader can follow the torn pages home, tell which passages disagree about a journey and return to the exact mark they left. Each later accession should add another question the atlas can answer well.

# Improvement registry for the atlas

41 prioritized issues across six categories. Start with the destination and record corrections. Each collection has an evidence lead and a reproducible timeline selection failure.

## Engineering order

1. Run the [selection probes](selection.md) and [Bible handler fixtures](companions.md). Fix the wrong destinations, rerun all cases, then test interactions in the browser. The trial code operates in memory.
2. Correct the named passages and class errors. Preserve IDs, compare the evidence at each locator and check any shared source before changing an index. Withhold a contested itinerary until a scene establishes it.
3. Work through [citation coverage](citations.md) and [geographic uncertainty](geographic-audit.md) together. An unclassified reference can point to an excellent source. A tagged primary can be a contents listing with no authority over the proposed interpretation.
4. Recheck focus, generation labels and cross-sheet returns before adding new displays. The [registry](../unification/registry.md) can expose a broken endpoint but cannot establish a literary identity.

P1 marks wrong destinations, factual conflicts, misleading precision and access barriers. P2 identifies bounded repairs and targeted collation. P3 covers improvements with an existing fallback. Global rank breaks ties by category and editorial sequence. The [JSON](backlog.json) includes every target path, array pointer where useful, evidence role, reference, proposed change and acceptance check. Compare against [the audited revision](https://github.com/spincyc/mythograph/tree/a27137ebc4820d3baa693905627d3e682ca89366) before applying. The tests below distinguish repository observations from interpretations.

## factual-error

### P1 · 4 · Restore chapter 12 before 13

[`data/broken-earth-timeline/geography.json`](../../data/broken-earth-timeline/geography.json) · `be-harbor` · [inferred evidence](../chronology/projections.md) · `harbor`

The chapter 13 introduction currently sorts before the chapter 12 discovery. Set harbor order to 46.5 and Tonkee to 50 under the supplied preconditions. Use the two chapter anchors and retain both story coordinates.

**Check** — Read node station, harbor, Tonkee, garnet. Story values remain 248 and 358 for the middle pair.

### P1 · 5 · Correct the stated bus destination

[`data/aegypt-timeline/geography.json`](../../data/aegypt-timeline/geography.json) · `ae-bus-ny` · [primary evidence](../chronology/dual-histories.md) · `bus`

Pierce is bound for Conurbana. An evening arrival is still imagined at the watch check. The card currently names New York. Keep the ID. Use A bus to Conurbana and geography source 8. Preserve the ninety-minute interval on board.

**Check** — New York cannot appear as the witnessed terminus of this ride. The event still opens from earlier links.

### P1 · 6 · Classify the oath as a pact

[`data/banished-timeline/geography.json`](../../data/banished-timeline/geography.json) · `bn-evnis-oath` · [primary evidence](../chronology/order-other-fantasy.md) · `evnis`

The opening agreement is typed birth. The prologue gives Wolf Moon of 1122. Set kind to milestone. Retain the named moon and original year together.

**Check** — The birth filter excludes the oath. Its location and chronology stay intact.

### P1 · 7 · Locate the newspaper in the street

[`data/gravitys-rainbow-timeline/geography.json`](../../data/gravitys-rainbow-timeline/geography.json) · `gr-hiroshima` · [primary evidence](../chronology/clock-pynchon.md) · `cobbles`

The locator places the paper in a bar. The cited passage puts it on the cobbles. Use IV · Streets · newspaper on the cobbles. Keep the existing lower-bound date separate from discovery.

**Check** — A finder query for the street reaches the record. No exact discovery day is assigned.

### P1 · 8 · Check Arkana and Shukrat in Water Sleeps

[`data/black-company/bc-09.json`](../../data/black-company/bc-09.json) · `Arkana` · [primary evidence](../genealogy/new-company.md) · `voroshk`

The later annalists recall meeting the company in their world. The earlier route already carries both from Taglios into Hsien. Quarantine both Water Sleeps itineraries. The later witness places their first encounter on the Voroshk expedition.

**Check** — The named routes have scene-level references or are withheld. A missing visit breaks the line.

### P1 · 9 · Reconstruct the two Soldiers Live starts

[`data/black-company/bc-10.json`](../../data/black-company/bc-10.json) · `Arkana` · [primary evidence](../genealogy/new-company.md) · `hsien`

Both begin in Hsien. The annalists know it by report before joining on the other leg. Reconstruct both from encounter and capture. Drop the unsupported initial departure from Hsien and distinguish capture order.

**Check** — The named routes have scene-level references or are withheld. A missing visit breaks the line.

### P1 · 10 · Move the Earling onto the lake

[`data/gormenghast/gh-01.json`](../../data/gormenghast/gh-01.json) · `Titus Groan` · [primary evidence](../improvements/geographic-audit.md) · `geo-earling`

The men take Titus out on a raft. The proclamation and the dropped emblems belong to the lake scene. Remove the Great Hall attribution to the investiture. Add a schematically placed lake stop to the outer itinerary or leave the scene unplaced until mapped. Link the cutaway to gormenghast-timeline event gh-earling. Recheck any independent Great Hall scene before deleting that anchor.

**Check** — Both Titus cards describe the lake. A linked Earling selection never asserts an indoor investiture.

### P1 · 11 · Separate the nurse’s origin from Eumaeus’s departure

[`data/odyssey/odyssey-00.json`](../../data/odyssey/odyssey-00.json) · `Eumaeus` · [primary evidence](../improvements/geographic-audit.md) · `geo-eumaeus`

The storyteller places his childhood in his father’s island kingdom. The servant identifies Sidon as her own home. The child is carried away and eventually sold in Ithaca. Start his plotted path at Ithaca if the island remains unplaced. Preserve Syra or Syrie as the narrated origin in the note. Keep the nurse’s earlier movement separate and remove the two unsupported personal stops.

**Check** — Eumaeus has no Sidon or Delos visit inherited from the nurse or a comparison island. The Ithacan part stays intact.

### P1 · 12 · Separate the carvers’ privilege from the movement of the carvings

[`data/gormenghast/gh-01.json`](../../data/gormenghast/gh-01.json) · `The Bright Carvers` · [primary evidence](../improvements/geographic-audit.md) · `geo-carvers`

The Earl chooses at most three works. The display describes three survivors. Vellum grants the makers access to battlements on specified full moons. Correct the one-winner note. End the people’s display route at the wall. Give the works their own journey into the Hall if needed, with a separate note on the makers’ recurring privilege.

**Check** — The people’s and objects’ endpoints differ and the maximum selection is three.

### P2 · 17 · Match the named Earthsea edition

[`data/earthsea-timeline/geography.json`](../../data/earthsea-timeline/geography.json) · `es-fog` · [primary evidence](../diagrams/plates-conflicts.md) · `mist`

The scene label describes fog. The Penguin chapter heading uses Mist. Change the locator to A Wizard of Earthsea, chapter 1, Warriors in the Mist. Retain the scene name.

**Check** — The search result matches the heading in ISBN 9780241618042.

### P2 · 18 · Aim the diary citation at the printed page

[`data/aegypt-timeline/geography.json`](../../data/aegypt-timeline/geography.json) · `ae-continental-flight` · [primary evidence](../chronology/dual-histories.md) · `diary`

Printed page 21 corresponds to PDF page 27. The current fragment points six pages early. Rebase the two refs to the correct PDF fragment. Check any other consumers before replacing the source in place.

**Check** — The two links open the 1583 departure and 1586 arrival on the same printed leaf.

### P2 · 19 · Untangle the duration assigned to Nestor

[`data/odyssey/odyssey-00.json`](../../data/odyssey/odyssey-00.json) · `Nestor` · [primary evidence](../improvements/geographic-audit.md) · `geo-nestor`

The crossing to Geraestus takes place overnight. The four-day marker attaches to Diomedes’ subsequent arrival at Argos in Butler. Nestor presses on to Pylos. Correct the overview duration. Treat Malea as reconstructed passage geometry or identify the added itinerary inference in both selections. Avoid turning the Diomedes marker into an elapsed-time filter for Nestor.

**Check** — Both Nestor cards preserve an overnight crossing and label the reconstruction consistently.

### P2 · 20 · Keep Hugh’s farewell before Richard’s purchase

[`data/mrs-dalloway/dalloway-00.json`](../../data/mrs-dalloway/dalloway-00.json) · `Richard Dalloway` · [primary evidence](../improvements/geographic-audit.md) · `geo-roses`

Richard says farewell to Hugh and then thinks of taking flowers home. The passage moves to Richard holding the roses. Remove the joint purchase claim from both notes. Omit the named florist from Richard’s stops or explicitly label the proposed match on that visit only. Keep Clarissa’s visit.

**Check** — The overview and afternoon route agree. The presentation never infers a meeting with Clarissa from the shared label.

### P2 · 21 · Restore the distinct approaches of the three tides

[`data/piranesi/piranesi.json`](../../data/piranesi/piranesi.json) · `The Three Tides (Opening Convergence)` · [primary evidence](../improvements/geographic-audit.md) · `geo-piranesi`

The narrator gives an eight-year interval and a perch fifteen metres above the floor. Water reaches him after he miscalculates volumes. His safety is not assured. Correct the safety note. Attach three labelled incoming branches to the Ninth Vestibule or describe each approach in prose. Preserve the estimated status of the chamber. Retain the height as a local observation.

**Check** — No route describes the observer as safely above the water. The three ordered approaches remain distinguishable.

## missing-primary-source

### P1 · 13 · Remove unsupported precision from the seven worlds

[`data/wizard-knight-worlds/places.json`](../../data/wizard-knight-worlds/places.json) · `titles/∞ Fast` · [secondary evidence](../chronology/dual-histories.md) · `wizard-labels`

The guide gives days below. The cutaway names a week, an infinity and a stopped clock. The timeline explicitly limits the rate. Use qualitative labels pending two local measurements per crossing. Source the Skai and ship gaps separately.

**Check** — No inverse conversion is offered for the unsupported endpoints.

### P1 · 14 · Resolve Mei’s mother before assigning the journey

[`data/expanse/exp-02.json`](../../data/expanse/exp-02.json) · `Doris Meng` · [disputed evidence](../genealogy/new-company.md) · `mei`

The prologue places Mei’s mother on Ceres already. The current Doris Meng route has her fleeing Ganymede for Luna. A secondary guide instead names Nicola. Quarantine the name and route. At preschool Mei remembers her mother already on Ceres. Check Nicola in chapter 24 before linking.

**Check** — The named routes have scene-level references or are withheld. A missing visit breaks the line.

### P2 · 22 · Separate instruction, activation and effect

[`data/dark-timeline/geography.json`](../../data/dark-timeline/geography.json) · `dk-a2019-close` · [disputed evidence](../chronology/clock-dark.md) · `dark-years`

Netflix guide entries O06E3 and O25E4 give 1986 for the operation while C28E17 refers to 2019. The current scene aggregates passage and bunker. Distinguish speaker, action and observer. Verify S1E10 shot order before moving the active event. Show competing years meanwhile.

**Check** — Both guide dates and the unresolved scope of each survive a projection change.

### P2 · 23 · Recheck the page attribution for the twin

[`data/suttree-timeline/geography.json`](../../data/suttree-timeline/geography.json) · `sut-stillborn` · [inferred evidence](../chronology/clock-america.md) · `twin`

The first division in the cited index spans pp. 7–29. That range alone cannot support pp. 13–14 attributed to it. Cite the river opening and evening family conversation directly. Restore narrower pages only with a named printing.

**Check** — The earlier birth and later recollection remain different anchors.

### P2 · 24 · Review registered evidence by exact passage

[`data/citations.json`](../../data/citations.json) · `type` · [inferred evidence](../improvements/citations.md) · `registry`

191 events match a URL typed primary. A contents list supports a letter heading without settling authorship. Many real passages have no shared annotation. Process the 53 leads in the companion audit. Annotate direct passages and separate guides, publisher copy and interviews. Preserve local refs and compare before and after.

**Check** — Every recovered label names its edition and scope. A contents entry never certifies the proposed author.

### P2 · 25 · Stop turning a bearing into a visit

[`data/moby-dick/md-02.json`](../../data/moby-dick/md-02.json) · `Ishmael` · [primary evidence](../improvements/geographic-audit.md) · `geo-st-helena`

St Helena locates the Carrol Ground by relative position. The ground is one of four cruising areas. Retain St Helena as a reference label and remove the visit unless separately sourced. Review the shared trunk once, then apply to the ten individual routes and crew. Check the different ship on route 11 independently.

**Check** — Within md-02 routes 0–10, the label alone cannot generate a numbered stop. The Albatross is outside this batch.

### P2 · 26 · Treat the homeward path as a gap with a textual variant

[`data/moby-dick/md-01.json`](../../data/moby-dick/md-01.json) · `Queequeg` · [primary evidence](../improvements/geographic-audit.md) · `geo-queequeg`

The account covers the home island, boarding, arrival at Sag Harbor and a subsequent visit to Nantucket. It supplies no sequence of calls at Samoa, Java, the Cape or St Helena. Record the American spelling as a search variant. Retain the unplaced origin qualification. Avoid presenting plausible connecting seas as known shore visits. Add the earlier Nantucket visit without collapsing the later return.

**Check** — Both spellings retrieve the same island. No unsupported transit stop is solid by default.

### P2 · 27 · Distinguish Ogion’s home from the direction of arrival

[`data/earthsea/earthsea-01.json`](../../data/earthsea/earthsea-01.json) · `Ogion` · [primary evidence](../improvements/geographic-audit.md) · `geo-ogion`

The stranger descends from higher forest. Ogion leaves and later returns for the Passage. Repair the climbing description. Mention the descent and the separate return. Avoid a second fabricated round trip to Re Albi. Confirm the chapter heading against the chosen edition.

**Check** — The note preserves two arrivals without claiming an intervening destination.

### P3 · 37 · Verify whether a recorded event became a physical departure

[`data/expanse/exp-07.json`](../../data/expanse/exp-07.json) · `Camina Drummer` · [primary evidence](../improvements/geographic-audit.md) · `geo-drummer`

Drummer is on the Lagrange-5 transfer station. She receives and replays earlier Medina traffic remotely. Add the witnessed initial setting in Sol at system resolution. Request a later chapter locator for the evacuation claim before promoting a physical Medina departure on both maps. Keep the log’s sender and receiver separate.

**Check** — The opening scene cannot establish a gate crossing. Mark the later assertion unresolved pending collation.

## structural-gap

### P2 · 29 · Preserve the two Seldon calendar equations

[`data/foundation-timeline/geography.json`](../../data/foundation-timeline/geography.json) · `seldon-death` · [primary evidence](../chronology/dual-eras.md) · `era-offset`

Foundation is repeated in the death selection. The birth and death pairs in the encyclopedia give distinct integer offsets across the epoch. Deduplicate books preserving order. Store both quoted year pairs, retaining a distinction between missing zero and the trial-year convention.

**Check** — Death selects two distinct titles. Subtracting one fixed offset never manufactures a birth date.

### P2 · 30 · Retain the second clock’s two-minute lag

[`data/mrs-dalloway-timeline/geography.json`](../../data/mrs-dalloway-timeline/geography.json) · `mdal-1530-window` · [primary evidence](../chronology/clock-dalloway.md) · `woolf`

The present selection ends its support before the second clock. The lag is explicit. The projected hour is inferred. Join pp. 192–194 and provide two linked observations. Do not label the second bell St Margaret’s without evidence.

**Check** — Hiding inferred times removes 15:32 but preserves the two minutes.

### P2 · 31 · Attach the reported gap to the departure

[`data/sun-eater-timeline/geography.json`](../../data/sun-eater-timeline/geography.json) · `emesh-cielcin-departure` · [disputed evidence](../chronology/dual-hadrian.md) · `port`

The current correspondence starts at a parley. The remembered period is measured from leaving Emesh. The official year labels and the stated interval differ. Inspect warp.correspondences port-1. Retain both endpoints as hypotheses until the departure date is known. Keep 12 remembered years within the reported 48.

**Check** — A six-year final freeze is never expanded to account for all the difference.

### P2 · 32 · Review five identity edges without explicit certainty

[`atlas/reader/journeys-ui.js`](../../atlas/reader/journeys-ui.js) · `indexPeople` · [inferred evidence](../genealogy/ranks.md) · `accounts`

These five edges cannot connect accounts under the explicit canonical test. Accepting the unmarked Winden identities also changes descent cycles. Review each pair and world scope individually. Label accepted identities explicitly or retain a qualified nonjoining edge.

**Check** — The Mikkel and Michael sensitivity test adds the Jonas component. Origin Charlotte remains separate. No inferred edge silently merges.

### P2 · 33 · Break apart the fleet before continuing to Egypt

[`data/odyssey/odyssey-00.json`](../../data/odyssey/odyssey-00.json) · `Menelaus` · [primary evidence](../improvements/geographic-audit.md) · `geo-menelaus`

Nestor describes a divided fleet, wreckage on Crete and five other ships carried to Egypt. Split the Cretan ships from Menelaus’s route. Preserve the initial Egyptian destination as a region and reserve Pharos for the identified episode. Mark any ordering of the catalogue of travels as editorial.

**Check** — The five ships and the Cretan wrecks are alternatives downstream of the same split. The traveller has no automatic second Pharos visit.

### P2 · 34 · Index the eight studies in full builds

[`tools/data.js`](../../tools/data.js) · `30–33` · [primary evidence](../improvements/companions.md) · `companion-study-search`

The atlas ships only a studies flag in the companion index. No study result was generated for any of the eight titles or Visual studies. The packaged top-level gallery supports study hashes. Embedded mode dispatches tile clicks but does not consume an initial study ID. Provide a small catalog with id, title, work and question. Dispatch a Study hit via an allowlisted ID to the existing site hash or an embedded data-start. Use the same catalog for gallery entries.

**Check** — Run every studies.title query in both full builds and open the matching study. Verify Back restores query and focus. Keep filtered builds without studies free of dead links. Keep the unbundled gallery’s relative links.

### P3 · 39 · Expose unassigned background events deliberately

[`data/wheel-of-time-timeline/geography.json`](../../data/wheel-of-time-timeline/geography.json) · `wot-tar-valon` · [inferred evidence](../chronology/sequences.md) · `scope`

Five events have no books array. Their intended behavior under volume filtering is unspecified. Decide individually whether the event is always visible or tied to a passage. Label always-visible historical context explicitly.

**Check** — Selection changes never silently promote a background event into an occurrence in the selected volume.

## visual-clarity

### P1 · 15 · Make keyboard focus visible on reader paper

[`atlas/reader.css`](../../atlas/reader.css) · `:focus-visible` · [inferred evidence](../ui-presentation/copperplate.md) · `contrast`

Against solid paper the reader outline is 2.37 to 1 and the divine mark 2.98 to 1. Grain, opacity and adjacent colors may change results. Choose a darker focus token on light paper and test the rendered outline. Add non-color differentiation for divine edges.

**Check** — Check the applicable 3 to 1 threshold on actual adjacent colors without rounding up. Retest all three styles and keyboard-only focus.

### P2 · 28 · Reflow entire families with the ruler

[`atlas/render/genealogy.js`](../../atlas/render/genealogy.js) · `prepare` · [inferred evidence](../improvements/selection.md) · `ruler`

The closest tested card pair is 2.8 world units apart. Repositioning a node alone leaves its union buses and capsule behind. Use the entire visible graph for constraint solving and keep the SCC label separate from numeric generation. Recompute buses, captions and focus outlines in one layout pass.

**Check** — Resting rectangles stay disjoint. Both Doppler cards remain selectable with overlay arrows hidden. Do a phone and print check.

### P3 · 38 · Keep the ship’s inferred path visible as an inference

[`data/moby-dick/md-02.json`](../../data/moby-dick/md-02.json) · `The Albatross` · [primary evidence](../improvements/geographic-audit.md) · `geo-albatross`

The encounter occurs off the Crozetts. Separate geographic confidence from certainty of visitation. Until per-stop certainty is supported, use one encounter stop and keep the hypothesised homeward path in the note.

**Check** — A solid label can remain on the map without implying that this ship visited it.

## ux-friction

### P1 · 1 · Return the intended event at its centre

[`atlas/canvas/hit.js`](../../atlas/canvas/hit.js) · `hitTest, lines 367–380` · [primary evidence](../improvements/selection.md) · `picker`

At scale 1 all 53 timelines have at least one mismatch. 781 marker centres and 264 label centres fail. The loop can return the rectangle of a different event. Check eligible markers by nearest distance first. Test actual label rectangles next. Handle ties explicitly. Preserve earlier journey priorities.

**Check** — Replay both sets of 2,338 centres at three scales. Require zero wrong IDs. Add edge, keyboard, route, hidden-mark and touch tests before release.

### P1 · 2 · Keep the selected book on a route jump

[`atlas/bible/reader.js`](../../atlas/bible/reader.js) · `180–207,236–237` · [primary evidence](../improvements/companions.md) · `companion-local-route`

Only Josue with Israel finds exodus but the chip opens EXO 12:37. The book restricts route membership. forSearch supplies no reference to chips, so pickTime falls back to index zero. Across all 219 distinct route and book pairs, 54 scoped clicks opened a different book. Resolve a separate stop per chip within the selected book. Carry the compiled verse index in data-ref and retain the exact step for repeated visits. Preserve the ordinary global start.

**Check** — Only Josue with Israel opens JOS 3:1 on exodus, step 51. Stage 52 in the source is one-based. Unscoped Israel keeps exodus at EXO 12:37. Replay every scopedRoutes case. Verify a direct reload of bible.html#JOS/3:1/Map/exodus/51/stage restores the same visit with stage view selected.

### P1 · 3 · Reject nonexistent verse destinations

[`tools/build.js`](../../tools/build.js) · `11–14` · [primary evidence](../improvements/companions.md) · `companion-verse-range`

Atlas search accepts syntactic chapter and verse pairs without edition bounds. The Bible reader checks loc, opens the book start and warns on a nonexistent address. Its own search checks loc before offering the hit. Compile chapter lengths alongside the canon. Normalize positive decimal fields and check every candidate before emitting a hit. Apply the same normalization in Bible search. Retain the alert for invalid incoming URLs.

**Check** — Replay verseQueries and check both names on the valid ambiguous case. Keep tests/bible_browser.py:389–398 passing for the Tobit alias.

### P2 · 16 · Disambiguate Saul and Paul

[`data/bible/travels/acts.json`](../../data/bible/travels/acts.json) · `2–6` · [primary evidence](../improvements/companions.md) · `companion-route-alias`

Saul returns the Paul journey before the exact Saul journey. Journey hits retain source order and omit the matched alias. This is a ranking problem. The two records are distinct. Within journey results rank exact display name, exact alias, then prefixes. Use matchedName to explain aliases and include the first reference. Keep all alternatives.

**Check** — Saul first shows saul at 1SA 9:3 and still shows paul at ACT 22:3 with alias Saul. Abram still offers abraham at GEN 11:31. Israel still offers exodus and jacob.

## unification-opportunity

### P2 · 35 · Index appearances independently of card references

[`data/odyssey-genealogy/geography.json`](../../data/odyssey-genealogy/geography.json) · `athena` · [primary evidence](../genealogy/odyssey-appearances.md) · `forms`

536 forms inherit their references. Repeated disguises in a single book require several mentions. Use scoped appearance indices and review the local source of each book window. Start with Mentor in II.

**Check** — A filter can find both Mentor appearances around the Telemachus disguise without adding a journey to the human Mentor.

### P2 · 36 · Link back to the local Psalm

[`studies/psalms/index.html`](../../studies/psalms/index.html) · `151–183,218–246` · [primary evidence](../improvements/companions.md) · `companion-psalm-return`

The study updates its passage anchor to BibleGateway on selection. The bundled text already contains all 176 matching excerpts. Offer a local Read command in full builds. On the site open bible.html#PSA/118:43/Text for pane 43. For the single file relay the typed address through both iframe boundaries. Validate the sender against the active child and the verse against this edition at each hop. Preserve the original external source.

**Check** — With network disabled in the standalone atlas, open pane 43, read the selected verse, return to the same pane, filter and focus. For reverse navigation test verses 1, 43, 176 and a filter excluding the requested pane. Show the requested verse even when the previous filter excluded it.

### P3 · 40 · Offer cross-work comparisons as returnable links

[`data/bible/canon.json`](../../data/bible/canon.json) · `1KI` · [inferred evidence](../unification/comparisons.md) · `crosswalk`

The two Bible accounts use different language for anointing. Thematic comparisons need a stable edition and an ordinal local to each account. Retain the Douay name alongside the code. Open a comparison with both source keys and a saved origin. Never close equivalence over motif links.

**Check** — Return to the original verse and restore the selected comparison. The 21 comparison links survive a title localization.

### P3 · 41 · Preserve study context on return

[`studies/index.html`](../../studies/index.html) · `359–407` · [primary evidence](../improvements/companions.md) · `companion-study-context`

The seven literary studies have locally selectable evidence and no shared destination handler. Existing atlas targets offer different levels of precision. 27 dated events cover 24 of 44 letters. Use the studies crosswalk to offer selection-specific targets. Label context-only links, store return state and preserve competing readings.

**Check** — Letter 41 offers three events, letter 3 offers no exact event. The water study labels the duel as earlier. The whale study opens an era. The two Felisins remain separately addressable.

## Coverage by collection

The first pair is the requested event and the event returned at its centre. These are regression targets at scale 1. The final column points to a scene to review, independent of the marker diagnosis. The JSON also maps companion sheets to the geographic inventory. Unlisted defects may remain.

| Collection | Wrong centres | First pair | Passage check |
|---|---:|---|---|
| [The Lord of the Rings](../../data/middle-earth-timeline/geography.json) | 20 | me-awakening → me-alqualonde | [me-mirror](../chronology/order-parallel-books.md) |
| [The Wheel of Time](../../data/wheel-of-time-timeline/geography.json) | 15 | wot-manetheren → wot-hawkwing | [wot-strike](../chronology/scene-anchors.md) |
| [A Song of Ice and Fire](../../data/asoiaf-timeline/geography.json) | 13 | asoiaf-dunk-meets-egg → asoiaf-dam | [asoiaf-kingsmoot](../chronology/order-parallel-books.md) |
| [The First Law](../../data/first-law-timeline/geography.json) | 13 | fl-high-places → fl-black-dow | [fl-river](../chronology/order-other-fantasy.md) |
| [The Realm of the Elderlings](../../data/elderlings-timeline/geography.json) | 19 | re-chade → re-nighteyes-bond | [re-buckkeep-arrival](../chronology/order-other-fantasy.md) |
| [Earthsea](../../data/earthsea-timeline/geography.json) | 16 | es-segoy → es-vedurnan | [es-irian](../chronology/scene-anchors.md) |
| [The Faithful and the Fallen](../../data/banished-timeline/geography.json) | 13 | bn-evnis-oath → bn-fair | [bn-evnis-oath](../chronology/order-other-fantasy.md) |
| [Malazan](../../data/malazan-timeline/geography.json) | 43 | mal-arathan → mal-forge-darkness | [mal-sword](../chronology/order-annalists.md) |
| [The Black Company](../../data/black-company-timeline/geography.json) | 7 | bc-bomanz-wakes → bc-beryl-contract | [bc-dejagore-trap](../chronology/order-annalists.md) |
| [The Second Apocalypse](../../data/second-apocalypse-timeline/geography.json) | 36 | sa-arkfall → sa-womb-plague | [sa-sauglish-fall](../chronology/order-other-fantasy.md) |
| [The Chronicles of Thomas Covenant](../../data/covenant-timeline/geography.json) | 39 | tc-berek-staff → tc-earthblood | [tc-earth-call](../chronology/dual-realms.md) |
| [The Elric Saga](../../data/elric-timeline/geography.json) | 21 | el-ship → el-four-who-are-one | [el-yyrkoon-coup](../chronology/scene-anchors.md) |
| [Empire of Salt](../../data/empire-of-salt-timeline/geography.json) | 2 | es-legion → es-daughters | [es-elias](../chronology/order-other-fantasy.md) |
| [The Green Bone Saga](../../data/green-bone-timeline/geography.json) | 5 | gb-jade → gb-hilo-pillar | [gb-lan-ambushed](../chronology/order-other-fantasy.md) |
| [The Wizard Knight](../../data/wizard-knight-timeline/geography.json) | 11 | wk-eterne-pledge → wk-sir-ravd | [wk-minnesota](../chronology/dual-histories.md) |
| [The Sorcerer's House](../../data/sorcerers-house-timeline/geography.json) | 7 | sh-ieuan → sh-triannulus | [sh-arrival](../chronology/order-late-reports.md) |
| [Gormenghast](../../data/gormenghast-timeline/geography.json) | 16 | gh-kitchens → gh-attic | [gh-birth](../chronology/scene-anchors.md) |
| [The Books of Babel](../../data/babel-timeline/geography.json) | 2 | bab-pelphia-secret → bab-pell | [bab-market](../chronology/scene-anchors.md) |
| [Piranesi](../../data/piranesi-timeline/geography.json) | 9 | pir-perugia → pir-ritter | [pir-ancient](../chronology/clock-piranesi.md) |
| [The Bas-Lag Trilogy](../../data/bas-lag-timeline/geography.json) | 19 | bl-suroch → bl-report | [bl-terpsichoria](../chronology/scene-anchors.md) |
| [Little, Big](../../data/little-big-timeline/geography.json) | 10 | lb-first-sight → lb-smoky-walk | [lb-lilac-stolen](../chronology/order-frames.md) |
| [The Ægypt Cycle](../../data/aegypt-timeline/geography.json) | 12 | ae-trebon → ae-gold | [ae-continental-flight](../chronology/dual-histories.md) |
| [Between Two Fires](../../data/between-two-fires-timeline/geography.json) | 11 | btf-normandy-rescue → btf-grave | [btf-normandy-rescue](../chronology/scene-anchors.md) |
| [The Coldfire Trilogy](../../data/coldfire-timeline/geography.json) | 19 | cf-seedship-awake → cf-halos | [cf-seedship-awake](../chronology/scene-anchors.md) |
| [The Dying Earth](../../data/dying-earth-timeline/geography.json) | 18 | de-witch-war → de-old-romarth-trip | [de-botched-spell](../chronology/scene-anchors.md) |
| [The Solar Cycle](../../data/solar-cycle-timeline/geography.json) | 33 | sc-conciliator → sc-prison | [sc-necropolis](../chronology/dual-eras.md) |
| [The Sun Eater](../../data/sun-eater-timeline/geography.json) | 13 | hadrian-born-delos → escape-delos-fugue | [hadrian-born-delos](../chronology/dual-hadrian.md) |
| [The Broken Earth](../../data/broken-earth-timeline/geography.json) | 10 | be-rifting-day → be-tirimo-tragedy | [be-palela-taken](../chronology/order-frames.md) |
| [Dune](../../data/dune-timeline/geography.json) | 20 | bg-program-begins → gom-jabbar | [paul-born](../chronology/dual-eras.md) |
| [Foundation](../../data/foundation-timeline/geography.json) | 19 | dahl-wye-breakthrough → joranum-conspiracy | [seldon-trial](../chronology/dual-eras.md) |
| [Hyperion Cantos](../../data/hyperion-timeline/geography.json) | 8 | consul-confession → consul-warns-gladstone | [rachel-merlin-sickness](../chronology/dual-delay.md) |
| [Remembrance of Earth's Past](../../data/three-body-timeline/geography.json) | 16 | ye-zhetai-murder → red-coast-transmission | [4d-ring-gravity-broadcast](../chronology/dual-galaxy.md) |
| [The Expanse](../../data/expanse-timeline/geography.json) | 10 | eros-hotel → eros-incident-venus | [julie-scorpuli](../chronology/dual-eras.md) |
| [Firefall](../../data/firefall-timeline/geography.json) | 3 | vampire-extinction-pleistocene → vampires-resurrected | [jim-call](../chronology/dual-delay.md) |
| [The Rifters Trilogy](../../data/rifters-timeline/geography.json) | 6 | scanlon → quarantine | [beebe-nuclear-strike](../chronology/dual-eras.md) |
| [Red Rising](../../data/red-rising-timeline/geography.json) | 5 | eo-hanged-carving → academy | [laurel](../chronology/dual-eras.md) |
| [Dark](../../data/dark-timeline/geography.json) | 37 | dk-a1888-arrive → dk-a1888-orb | [dk-a1888-arrive](../chronology/clock-dark.md) |
| [The Odyssey](../../data/odyssey-timeline/geography.json) | 19 | od-cicones-lotus → od-polyphemus | [od-arete](../chronology/order-odyssey.md) |
| [The Divine Comedy](../../data/divine-comedy-timeline/geography.json) | 19 | dc-lucifer-fall → dc-crucifixion | [dc-purg-dawn](../chronology/clock-dante.md) |
| [Journey to the West](../../data/journey-to-the-west-timeline/geography.json) | 27 | jttw-stone-birth → jttw-staff-hell | [stables](../chronology/dual-realms.md) |
| [Moby-Dick](../../data/moby-dick-timeline/geography.json) | 16 | md-spouter-inn → packet | [radney](../chronology/clock-america.md) |
| [Ulysses](../../data/ulysses-timeline/geography.json) | 22 | ul-rudolph → ul-rudy | [ul-ep1](../chronology/clock-ulysses.md) |
| [Mrs Dalloway](../../data/mrs-dalloway-timeline/geography.json) | 10 | mdal-bourton-kiss → mdal-influenza | [mdal-fountain](../chronology/clock-dalloway.md) |
| [The Cemetery of Forgotten Books](../../data/zafon-timeline/geography.json) | 10 | zf-corelli-pact → zf-assistant | [zf-martin-voz](../chronology/order-frames.md) |
| [Pirate Freedom](../../data/pirate-freedom-timeline/geography.json) | 9 | pf-gate-slip → pf-santa-charita | [pf-nj-cuba](../chronology/clock-america.md) |
| [Blood Meridian](../../data/blood-meridian-timeline/geography.json) | 11 | bm-malpais → bm-revival | [bm-leonids](../chronology/clock-america.md) |
| [The Border Trilogy](../../data/border-trilogy-timeline/geography.json) | 18 | bt-storm → bt-split | [bt-grandfather-dies](../chronology/order-late-reports.md) |
| [Suttree](../../data/suttree-timeline/geography.json) | 7 | sut-bridge-suicide → sut-drinking | [sut-stillborn](../chronology/clock-america.md) |
| [Outer Dark](../../data/outer-dark-timeline/geography.json) | 1 | od-blind-man → od-dead-swamp | [od-eclipse](../chronology/clock-america.md) |
| [Gravity's Rainbow](../../data/gravitys-rainbow-timeline/geography.json) | 14 | gr-alpdrucken → gr-leni | [gr-banana-breakfast](../chronology/clock-pynchon.md) |
| [Mason & Dixon](../../data/mason-dixon-timeline/geography.json) | 6 | md-eleven-days → md-lost-eleven-detour | [md-eleven-days](../chronology/clock-pynchon.md) |
| [Vineland](../../data/vineland-timeline/geography.json) | 7 | vl-24fps-founded → vl-vond-seduction | [vl-cucumber-jump](../chronology/clock-america.md) |
| [Inherent Vice](../../data/inherent-vice-timeline/geography.json) | 9 | iv-shasta-visits → iv-chick-planet | [iv-indelicato-1969](../chronology/order-late-reports.md) |

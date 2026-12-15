# Geographic audit of the 74 literary and screen maps

Of 3,659 place keys, 2,233 carry an estimated position when the whole-sheet flag is included. Twelve passage checks identify cases where the map needs a distinction between location, reported visit and narrative viewpoint.

The most consequential errors concern **who went where**. A claim can be false even on a wholly schematic map. Conversely a precisely located island can appear only as a reference point in a sailor’s account. Keep the status of a visit separate from confidence in a position.

## Coverage at a27137e

| Measure | Result |
| --- | ---: |
| Literary and screen collections | 53 |
| Maps by type | 56 land, 10 stars, 8 elevation |
| Book, season, part and overview selections | 349 |
| Raw route records | 8,318 |
| Raw stop occurrences | 32,455 |
| Stop occurrences in explicit estimates | 9,901 |
| Stop occurrences estimated after whole-sheet flags | 18,462 |
| Routes with one or more estimated stops | 5,985 |
| Mixed routes | 2,426 |
| Entirely estimated routes | 3,559 |
| Unknown stop names or routes without referenced URLs | 0 |

The [reader predicate](../../atlas/journeys.js#L29-L30) extends the 1,171 explicit estimates to include 1,062 additional settlement keys across 36 wholly estimated maps. Those maps account for 2,729 wholly estimated routes. On the remaining sheets, 830 additional routes still have only estimated stops. A map with no explicit estimate keys may therefore display only estimated journeys.

The [collection](../../data/collection.json) supplies the manifest order. Counts include group routes, return visits and overviews as authored. A name used only as an area or reference point counts among 592 anchors absent from raw stops. Preserve it until those other uses have been checked.

Route references resolve to 1,709 distinct URL strings. Only 215 routes in 37 selections have at least one exact match to an entry marked primary in the [citation registry](../../data/citations.json). A valid unregistered edition or different chapter fragment misses this join. The result measures registry coverage alone.

Start regression tests with [Malazan](../../data/malazan/map.json), which has 559 mixed routes, and [The Sun Eater](../../data/sun-eater/map.json), with 233 wholly estimated routes on the galaxy sheet. The [paired inventory](geographic-audit.json) gives every sheet an exact review candidate and stop indices. Selection favours many estimated visits, then longer routes, then manifest order.

## Twelve passage checks

Each heading gives the priority and an issue ID. The JSON records all 27 affected route pointers. These checks are selective and do not estimate an error rate across the collection.

### 1. Move the Earling onto the lake · `geo-earling`

[Titus Groan](../../data/gormenghast/gh-01.json) `/routes/0` and 1 related route record · `factual-error`

**Primary** — The men take Titus out on a raft. The proclamation and the dropped emblems belong to the lake scene. [The Earling, transfer from Nannie to the two raftmen, proclamation by Barquentine](https://www.fadedpage.com/books/20240108/html.php).

**Inferred** — The indoor gathering and outdoor investiture require distinct scene anchors. The two map notes conflict with the lake setting also indexed by gh-earling. [The Earling, rafts and proclamation compared with The Burning, library meeting](https://www.fadedpage.com/books/20240108/html.php).

Remove the Great Hall attribution to the investiture. Add a schematically placed lake stop to the outer itinerary or leave the scene unplaced until mapped. Link the cutaway to gormenghast-timeline event gh-earling. Recheck any independent Great Hall scene before deleting that anchor.

### 2. Separate the nurse’s origin from Eumaeus’s departure · `geo-eumaeus`

[Eumaeus](../../data/odyssey/odyssey-00.json) `/routes/10` · `factual-error`

**Primary** — The storyteller places his childhood in his father’s island kingdom. The servant identifies Sidon as her own home. The child is carried away and eventually sold in Ithaca. [Book XV, Eumaeus names Syra, his father Ctesius and the servant’s conversation with the trader](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap15).

**Disputed** — The atlas associates Ortygia with Delos. Butler instead proposes a Sicilian geography. Neither proposal establishes a Delos landing by Eumaeus. [Book XV, Syra relative to Ortygia and Butler notes 134–135](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap15).

Start his plotted path at Ithaca if the island remains unplaced. Preserve Syra or Syrie as the narrated origin in the note. Keep the nurse’s earlier movement separate and remove the two unsupported personal stops.

### 3. Separate the carvers’ privilege from the movement of the carvings · `geo-carvers`

[The Bright Carvers](../../data/gormenghast/gh-01.json) `/routes/18` · `factual-error`

**Primary** — The Earl chooses at most three works. The display describes three survivors. Vellum grants the makers access to battlements on specified full moons. [The Hall of the Bright Carvings, annual judging, balcony and scrolls](https://www.fadedpage.com/books/20240108/html.php).

**Inferred** — The Hall is the destination of objects. The awards do not show that the artists escort the works inside. [The Hall of the Bright Carvings, the shelf at the Outer Wall and Rottcodd’s loft](https://www.fadedpage.com/books/20240108/html.php).

Correct the one-winner note. End the people’s display route at the wall. Give the works their own journey into the Hall if needed, with a separate note on the makers’ recurring privilege.

### 4. Untangle the duration assigned to Nestor · `geo-nestor`

[Nestor](../../data/odyssey/odyssey-00.json) `/routes/6` and 1 related route record · `factual-error`

**Primary** — The crossing to Geraestus takes place overnight. The four-day marker attaches to Diomedes’ subsequent arrival at Argos in Butler. Nestor presses on to Pylos. [Book III, Lesbos deliberation, sacrifices at Geraestus and Diomedes at Argos](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap03).

**Inferred** — Rounding Malea may be a route reconstruction. The explicit storm at that headland belongs to the other account. [Book III, Nestor’s return compared with the later account of Menelaus at Malea](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap03).

Correct the overview duration. Treat Malea as reconstructed passage geometry or identify the added itinerary inference in both selections. Avoid turning the Diomedes marker into an elapsed-time filter for Nestor.

### 5. Keep Hugh’s farewell before Richard’s purchase · `geo-roses`

[Richard Dalloway](../../data/mrs-dalloway/dalloway-00.json) `/routes/4` and 1 related route record · `factual-error`

**Primary** — Richard says farewell to Hugh and then thinks of taking flowers home. The passage moves to Richard holding the roses. [pp. 173–174, Conduit Street corner and the roses](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_174).

**Inferred** — A shop is named for the earlier buyer. The later transition does not identify Richard’s seller. Sharing a mapped shop would be a conjecture. [pp. 17–18, Clarissa visits Miss Pym, and pp. 173–174, Richard’s purchase](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_17) · [parallel witness](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_174).

Remove the joint purchase claim from both notes. Omit the named florist from Richard’s stops or explicitly label the proposed match on that visit only. Keep Clarissa’s visit.

### 6. Restore the distinct approaches of the three tides · `geo-piranesi`

[The Three Tides (Opening Convergence)](../../data/piranesi/piranesi.json) `/routes/11` · `factual-error`

**Primary** — The narrator gives an eight-year interval and a perch fifteen metres above the floor. Water reaches him after he miscalculates volumes. His safety is not assured. [Part One, opening lunar observation and sudden immersion](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/) · [parallel witness](https://www.shelf-awareness.com/readers/2020-09-15/the_joining_of_three_tides.html).

**Primary** — Far Eastern, Western and Northern waves arrive via the easternmost, westernmost and middle stairs respectively. [Part One, staircase sequence](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/) · [parallel witness](https://www.shelf-awareness.com/readers/2020-09-15/the_joining_of_three_tides.html).

**Inferred** — A common upstream chamber is an editorial device. A single line hides both arrival order and the distinct paths. [Part One, three arrivals and subsequent recession](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/) · [parallel witness](https://www.shelf-awareness.com/readers/2020-09-15/the_joining_of_three_tides.html).

Correct the safety note. Attach three labelled incoming branches to the Ninth Vestibule or describe each approach in prose. Preserve the estimated status of the chamber. Retain the height as a local observation.

### 7. Break apart the fleet before continuing to Egypt · `geo-menelaus`

[Menelaus](../../data/odyssey/odyssey-00.json) `/routes/4` and 1 related route record · `structural-gap`

**Primary** — Nestor describes a divided fleet, wreckage on Crete and five other ships carried to Egypt. [Book III, storm at Malea and the ships off Crete](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap03).

**Primary** — The Pharos account belongs to the delayed return from Egypt. [Book IV, Menelaus tells Telemachus of Pharos and Proteus](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap04).

**Inferred** — A single person passing through Crete and twice through an Egypt/Pharos pin gives two different kinds of information the appearance of sequential visits. [Books III–IV, compare fleet destinations with the return narrative](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap03) · [parallel witness](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap04).

Split the Cretan ships from Menelaus’s route. Preserve the initial Egyptian destination as a region and reserve Pharos for the identified episode. Mark any ordering of the catalogue of travels as editorial.

### 8. Stop turning a bearing into a visit · `geo-st-helena`

[Ishmael](../../data/moby-dick/md-02.json) `/routes/0` and 10 related route records · `missing-primary-source`

**Primary** — St Helena locates the Carrol Ground by relative position. The ground is one of four cruising areas. [Ch. 51, first paragraph](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0051).

**Inferred** — The sequence does not establish an intervening St Helena call. Eleven Pequod records repeat that solid stop. [Ch. 51, the grounds, and ch. 52, off the Crozetts](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0051) · [parallel witness](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0052).

Retain St Helena as a reference label and remove the visit unless separately sourced. Review the shared trunk once, then apply to the ten individual routes and crew. Check the different ship on route 11 independently.

### 9. Treat the homeward path as a gap with a textual variant · `geo-queequeg`

[Queequeg](../../data/moby-dick/md-01.json) `/routes/1` · `missing-primary-source`

**Primary** — The account covers the home island, boarding, arrival at Sag Harbor and a subsequent visit to Nantucket. It supplies no sequence of calls at Samoa, Java, the Cape or St Helena. [Ch. 12, boarding and arrival at Sag Harbor](https://melville.electroniclibrary.org/editions/versions-of-moby-dick/12-biographical) · [parallel witness](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0012).

**Secondary** — The Melville Electronic Library documents Rokovoko in the American text and Kokovoko in the British text. This is an edition difference. [Change list, explanatory example for chapter 12](https://melville.electroniclibrary.org/editions/versions-of-moby-dick/changes).

**Inferred** — The route would be more faithful with an explicit gap before Sag Harbor and a distinct early Nantucket visit before the later voyage. [Ch. 12, the boarding narrative and first port sequence](https://melville.electroniclibrary.org/editions/versions-of-moby-dick/12-biographical) · [parallel witness](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0012).

Record the American spelling as a search variant. Retain the unplaced origin qualification. Avoid presenting plausible connecting seas as known shore visits. Add the earlier Nantucket visit without collapsing the later return.

### 10. Distinguish Ogion’s home from the direction of arrival · `geo-ogion`

[Ogion](../../data/earthsea/earthsea-01.json) `/routes/1` · `missing-primary-source`

**Primary** — The stranger descends from higher forest. Ogion leaves and later returns for the Passage. [Warriors in the Mist, printed pp. 20–22](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf).

**Inferred** — Re Albi is a designation and home connection. Treating both arrivals as a single ascent erases the stated approach and the gap. [pp. 20–21, first arrival, and pp. 22–23, return and departure with Ged](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf).

Repair the climbing description. Mention the descent and the separate return. Avoid a second fabricated round trip to Re Albi. Confirm the chapter heading against the chosen edition.

### 11. Verify whether a recorded event became a physical departure · `geo-drummer`

[Camina Drummer](../../data/expanse/exp-07.json) `/routes/3` and 1 related route record · `missing-primary-source`

**Primary** — Drummer is on the Lagrange-5 transfer station. She receives and replays earlier Medina traffic remotely. [Persepolis Rising, ch. 1, German edition pp. 20–25](https://content.penguinrandomhouse.de/content/edition/excerpts_extended/Leseprobe_978-3-453-31942-4.pdf).

**Inferred** — Medina is described as home and as the origin of information. Neither is evidence she was physically there during the replay. A later return before the conquest remains an open check. [Ch. 1, Drummer’s quarters and later replay in the same chapter](https://content.penguinrandomhouse.de/content/edition/excerpts_extended/Leseprobe_978-3-453-31942-4.pdf).

Add the witnessed initial setting in Sol at system resolution. Request a later chapter locator for the evacuation claim before promoting a physical Medina departure on both maps. Keep the log’s sender and receiver separate.

### 12. Keep the ship’s inferred path visible as an inference · `geo-albatross`

[The Albatross](../../data/moby-dick/md-02.json) `/routes/11` · `visual-clarity`

**Primary** — The encounter occurs off the Crozetts. [Ch. 52, opening sighting and failed hail](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0052).

**Inferred** — The route note labels its continuation an inference, yet the named geographic anchors are solid. A reader stepping through without the note loses the distinction. [Ch. 51, location relative to St Helena, and ch. 52, vessel encounter](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0051) · [parallel witness](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0052).

Separate geographic confidence from certainty of visitation. Until per-stop certainty is supported, use one encounter stop and keep the hypothesised homeward path in the note.

## Recheck after a repair

Resolve record pointers and compare names before editing. Indices can change when a route is inserted. Re-run the per-sheet counts after a proposed fix, account for any changes to overview and part selections, and check that a newly dashed marker still represents a visit supported by the cited passage. The acceptance field in the JSON states a separate test for each issue.

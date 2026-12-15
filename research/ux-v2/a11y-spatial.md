# An accessible spatial index for the atlas

A keyboard reader can follow an edge, hear its direction and evidence, and return to the same place in the index. Twenty live examples give the content a reader needs to hear at each stop.

[Data and checks](a11y-spatial.json) · [Baseline ab465250965b46bdc1dae3ad5aad43ef9369c71b](https://github.com/spincyc/mythograph/tree/ab465250965b46bdc1dae3ad5aad43ef9369c71b)

## Placement and scope

Add a visible **Explore as text** button beside the viewport controls in [the reader shell](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/index.html#L176-L223). It toggles a labelled, resizable sibling region inside main with aria-controls and aria-expanded. Keep it independent of the collapsible drawer. Put a search input #spatialFilter, concise key help, a list alternative, the treegrid, then native buttons for Locate, Previous reference, Return and Close in DOM order. On opening focus the saved cell or the filter if empty. Close returns to the toggle. Preserve the existing #viewport pan controls, #diagramIndex and touch access. Mark the redundant canvas layers aria-hidden only after equivalent names, descriptions and actions exist. Never hide the focusable viewport.

Use the reader’s committed geometry and projection, including active books, filters, era, alternate dates, level visibility and selected routes. Derive logical membership before clipping, label collision and pixel culling. Expose off-camera items with a Locate action. Apply any reading-progress redaction before labels, counts, status, history and search. Preserve all-series defaults. Never synthesize connecting edges through omitted items. Rebuild when the semantic state changes, with a monotonically increasing request token. Discard older completions including delayed focus and status callbacks.

## One hierarchy for a graph

Emit a canonical row once per semantic item. Key by sheet, type and durable source ID, falling back to the unfiltered file pointer plus edition. Repeated visits have distinct route and ordinal keys. Each cross-link is a leaf reference keyed by origin and original edge ID or pointer with direction, kind, certainty and target name. Never recursively inline its destination. Cycles, partners and parallel edges are safe. A visible endpoint can be followed by expanding its ancestors and pushing the previous key, column and scroll offset. Use an explicit Return button. Suppress hidden endpoints and dangling descriptions.

Follow the [APG treegrid keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/) in cell-only mode. Use role treegrid, aria-readonly true, aria-labelledby pointing to the visible index heading and aria-describedby referencing short help. The header row contains three static columnheaders. Data rows have role row, one-based aria-level, aria-posinset and aria-setsize among filtered siblings. Use rowheader then two gridcells. Put aria-expanded only on a parent’s first cell. Use a flat depth-first DOM sequence. Remove collapsed descendants. No selectable rows, aria-selected or application role. Focus is independent of any active map selection.

Render the entire expanded sequence initially. If windowed, aria-rowcount includes the header and all expanded filtered rows. Header index is 1 and the first data row has aria-rowindex 2. Mount the destination before focus and retain the old focused row until focus moves. Preserve DOM order. Set aria-busy during a batch and clear in finally. For an empty result hide the grid and provide a visible reset. Keep the filter and status outside the busy subtree.

## Keyboard contract

- **Tab / Shift+Tab** — Enter at the saved cell. Leave in either direction on the next Tab. No inner controls.
- **ArrowUp / ArrowDown** — Move one visible row in the same column. Clamp at ends.
- **ArrowLeft / ArrowRight** — Move one column. Clamp without wrapping. Use Enter on the first cell for disclosure.
- **Home / End** — First or last cell in this row.
- **Control+Home / Control+End** — First or last data row, same column.
- **PageUp / PageDown** — Move one viewport minus one fully visible row, minimum one row. Preserve column.
- **Enter** — Toggle a parent in column one. Else inspect the item, follow a relation in column two or open provenance in column three. Empty cells explain missing data.
- **Escape** — Return from detail to the invoking cell. In the grid itself preserve filters and leave Tab available.
- **Space** — No grid binding. Never start playback here.

Use exactly one tabindex 0 among visible data cells and minus one on every other cell. No positive indexes or aria-activedescendant. On key or pointer movement update both indices, focus the new cell, scroll it fully into view and highlight the matching drawing without refitting. Cancel default behavior only for handled gestures. Ignore composition and unassigned modifier combinations. In atlas/reader/main.js bindGlobalShortcuts guard defaultPrevented and the index subtree **before** the global handlers. Move the open-dialog guard before Ctrl+K. Limit single-character shortcuts to the relevant focused control or provide an off switch. Neither brackets, Space nor Escape may change playback or filters from the index.

When projection changes retain key and column, then closest surviving ancestor, then next surviving row in old order, then previous, then first, then filter. If typing in a filter keep focus there and update the saved cell only. Before collapse move descendant focus to the parent. On sheet disposal focus the new heading with tabindex minus one. Never focus hidden, inert or detached elements. Pause automatic advancement while inspecting and require explicit resume.

[focusDiagramEntry](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/reader/journeys-ui.js#L931-L983) can broaden filters and collapse the drawer. Use a new strict path that validates nodeById, eventById, hitById or original link index in current geometry. Never invoke widening on a missing key. Only explicit Locate moves the camera. Save the caller before opening #callout, focus the close control and restore the caller on dismissal. Provide equivalent text details for records without a drawable hit.

## Twenty speech fixtures

Each linked file and the sidecar pointers bind a specific example. Use the first phrase for a short row name and allocate relationship and provenance to the other cells. Offer the complete sentence in a details region on activation. Variable names resolve through local ID maps. Replace example-specific landmarks using same-panel comparisons of drawing coordinates with positive y downward. State uncertainty where present. Never reuse an example’s fixed language for a different datum. Use “unavailable” for missing values and retain numeric zero. Preserve names and original calendar labels. Additional context belongs in visible text. Use textContent, language tags for known language changes and expanded units. Screen readers may add roles, positions and punctuation.

**[land](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/aegypt/places.json)** · Panel → place kind → name. Add active journeys in selection order with every visit ordinal. Locate place or follow chosen visit. Never merge repeat stops or convert drawing units to miles.

> St. Paul, Minnesota, city. On the map, left of Albany. No real distance implied.

**[stars](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/dune-imperium/places.json)** · System group → named site → explicit links. Order lanes by source. Locate site or inspect lane endpoints. Proximity alone establishes no route or travel time.

> Arrakis (Rakis). Estimated chart position. Drawn below Kaitain.

**[elevation](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/babel/ringdoms-64.json)** · Named section → level in source order → objects. Show level and description. Do not derive height from y or invent access between adjacent levels.

> The Basement. Level 1, listed. Freight lifts, labyrinthine luggage bazaars, and the revolving Beer-Me-Go-Round.

**[timeline](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/aegypt-timeline/geography.json)** · Current track → projected sequence → links. Resolve ties by reading order and ID. Focus event or inspect span without starting playback. Keep local clock and position in reading order separate.

> Bruno born in Nola. Local date 1548. Reading position 7. The Solitudes (Ægypt) · Historical context · Bruno’s early life.

**[genealogy](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/aeneid-genealogy/geography.json)** · House or band → node → incoming, outgoing and union references. Follow endpoint or inspect union partners. Never infer parentage from a union or a routing bend.

> divine relation. Jupiter to Venus. Divine father. canonical.

**[matrix](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/gormenghast-matrix/geography.json)** · Group → row → cells by source column. Inspect intersection and aligned motifs. A blank cell differs from an asserted absence.

> TIME & CUE. Column First June Morning. June 1 AM.

**[flow](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/babel-flow/geography.json)** · Phase → stage → active strands, breaks and secondary measures. Follow declared continuation or read break. Ribbon width inherits the local measure. Never generalize to headcount.

> Train Halt, Day 1 · 0h. Orientation & crew agency (0-100), 100. tier 0.

**[cosmology](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/divine-comedy-cosmology/geography.json)** · Region → ordered spine or ring → correspondences. Inspect conceptual step or connected tier. Taxonomic depth supplies no physical altitude.

> Qualitative descent. Step I. Malizia. End Is Injury. XI.22–24: Every malice hated in Heaven aims at injury (ingiuria).

**[epistemic](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/earthsea-epistemic/geography.json)** · Container or tier → entity → typed transfer. Inspect transmission and related claims. Transfer of a name does not assert shared knowledge.

> Mother. Gives, “Duny”. transfer. Gives child-name · pp. 7–8.

**[faction-board](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/asoiaf-board/geography.json)** · Zone → office → typed edges and ledger references. Inspect assignment or opposite endpoint. Keep a reported appointment distinct from confirmed authority.

> King Joffrey to Lord Tywin Lannister. reported. Appointment invoked by Cersei.

**[phase-space](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/coldfire-phase/geography.json)** · X band → Y band → entity and vectors. Use declared domain bounds. Read both axes, follow named related entity. Normalized coordinates are editorial. Leave boundary ambiguity explicit.

> Seedship Overrun (90 vs. 5 Yrs). Horizontal band Orbit & Immunity. Vertical band Unpaid / Masked. +85 YR GAP.

**[mandala](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/dark-mandala/geography.json)** · Track → source sequence → bridges and chords. Follow explicit bridge direction. Circular position cannot imply a return edge.

> Quantum Entanglement Loophole. Adam's World (Sic Mundus) to Eva's World (Erit Lux), both directions. Jun 27, 2020.

**[cast-hierarchy](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/banished-hierarchy/geography.json)** · Group → rank → cells and cross-tier vectors. Inspect role and named exemplars. Do not convert office rank into biological descent.

> Rank 1. KING BRENIN †. Murdered King of Ardan (Dun Carreg). p. ix.

**[itinerary](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/aeneid-itinerary/geography.json)** · Panel → traveler → ordered samples. Inspect station or move to next observation in panel. Sightings are distinct from dwells. Intervening movement remains unknown.

> Aeneas (Bks II–III Tale). Troy & Antandros. departure. Aeneas’s Tale (Bks II–III), year 0. Books II–III.

**[ledger](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/dying-earth-ledger/geography.json)** · Account → entry order → conditions. Read transaction status and counterparty. Exclude offers from settled transfers and never add incompatible units.

> Manse Burglary Commission. offer. Fianosther and Cugel the Clever. Unpaid instigation. Eyes of the Overworld · Ch. 1 (de-azenomei-trap).

**[testimony](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/dracula-testimony/geography.json)** · Carrier → ordered actions → separate attributions. Inspect claim and its provenance. Composition, receipt and attribution are distinct acts.

> Jonathan Harker. compose. Jonathan's Shorthand Journal. Records Castle Dracula captivity and fifty earth-boxes in Pitman shorthand. Ch. 1–4 · 3 May – 30 June. primary.

**[forks](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/aegypt-forks/geography.json)** · Stage → state → guarded transitions. Inspect guard, then follow explicitly chosen branch. Never auto-resolve rival states.

> The Turn of the Age to Bruno Tried in Rome (1600). reported by Fellowes Kraft MS. Condition, Unfinished Renaissance novel enters Pierce's modern world.

**[score](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/mrs-dalloway-score/geography.json)** · Section → staff → line and cue in source order. Inspect agent or coincident cues. A printed line or dynamic marking establishes no audio duration.

> Big Ben & Street Cues. Line 4, Big Ben. Leaden circles (~10:00). Marking f. Harcourt · pp. 4–5.

**[concordance](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/moby-dick-concordance/geography.json)** · Text unit → motif → offsets. Inspect scope and matching offsets. Empty measured offsets mean zero. Missing offsets remain unavailable.

> Ch. 36 · Quarter-Deck. doubloon. Matches, 0. Tokens, 2846. Chapter 36 · body paragraphs only.

**[#compareDialog](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/comparisons.json)** · Domain → lens → visible witnesses by original index. Open available witness or explain unavailable destination. Preserve the absolute entry index when filtering. Scope includes evidence.

> Sieges and attrition. Douay-Rheims Bible. 4 Kings 6:24. enclosure. Douay-Rheims 1899 · Primary witness. Benadad besieges Samaria. Follow the place from enclosure into its market.


## Modal handoff

Retain the [native comparison dialog](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/index.html#L404-L414) and its labelled heading. Save the opener before showModal, set aria-modal true and focus #compareTitle with tabindex minus one on first entry. Leave the close button visible. Tab and Shift+Tab cycle inside the modal. Escape closes only the top dialog. Keep #compareQuery and ordinary domain, lens and primary buttons with their native keyboard behavior. Cards remain articles with labelled headings. Match each button’s visible and accessible name, for example “Open verse” plus locator or “Open live sheet” plus work and target. When disabled show the reason in the article. Never rely on title alone.

[Compare rendering](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/reader/compare.js#L179-L310) replaces DOM and can focus a highlighted card. Preserve caret in search. Restore rebuilt buttons by semantic key and clear the one-shot highlight after first use. Announce counts once. Preserve raw indexes through Primary only and disclose omitted witnesses without joining them. Label missing evidence as unclassified and exclude it from primary mode. With no matches keep search and Reset available. Scope loading to #compareBody with aria-busy and expose Retry and a polite error inside the dialog.

Extend [the existing return snapshot](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/reader/compare.js#L350-L578) with opener, scroll, focus kind and target hash plus locator. Preserve atlasId, original entryIdx, domain, query and primaryOnly. Save **before** closing or awaiting the target. For sheet success expose the target heading or callout and #navBackPill. Roll back a failed load to the same witness. Ignore stale tokens. Bible currently branches before sheet snapshot creation. For inline #bibleDialog restore Compare on iframe close. For bible.html persist a one-use history entry and restore on pageshow after Back. Revalidate the original identity and visibility before focusing data-cmp-open. Fall back to #compareQuery. Ordinary close restores a connected visible opener, otherwise #openCompare when available or the current visible view heading. Avoid background focus between handoffs.

## Acceptance

Keep #spatialStatus mounted with role status and aria-atomic true. Coalesce changes after 250 ms idle. Say “12 places visible. Two links unavailable.” only when those counts are exposed. No duplicate live narration on arrows, hover or animation. Provide equivalent persistent text and native buttons for touch navigation, full detail and list reading. Allow reduced motion and forced colors. Avoid color-only encodings. At 320 CSS pixels wrap cells and reflow the list. Keep focus unobscured by fixed controls. Target 44 CSS pixels square, minimum 24 by policy, 4.5 to 1 text contrast and 3 to 1 for meaningful graphical boundaries and focus. Test [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 1.1.1, 1.3.1–2, 1.4.3, 1.4.10–11, 2.1.1–2, 2.1.4, 2.4.3, 2.4.7, 2.4.11, 2.5.3, 2.5.7–8 and 4.1.2–3.

The offline check enumerates 228 sheets, resolves twenty sample strings and rejects eight mutations covering hidden focus, duplicate tab stops, disclosure on a leaf, two incorrect returns, reversed identity, lost zero and a missing semantic warning. Run the following separately in NVDA with Firefox, JAWS with Chrome, VoiceOver with Safari on macOS and iOS, and TalkBack with Android Chrome. Record versions, verbosity, input mode, utterance and focus trace. Compare meaning and order.

1. Tab in and back out with drawer collapsed. Arrow through a branch and assert the camera and playhead remain fixed.
2. Collapse with a descendant active via pointer. Focus must land on the surviving parent. Filter from the input to zero rows and keep focus there.
3. Follow a cyclic link twice. Count canonical rows before and after. Back restores the saved column.
4. Change book range during a pending render. Resolve the old promise last and confirm no stale row or announcement.
5. Search Compare, toggle Primary only and activate a later card. Back must restore the original raw index. Repeat with an unavailable sheet and a failing fetch.
6. Open a Bible witness in each build and return. Close via Escape and verify the opener. No stranded background focus.
7. Inspect all twenty sample strings against accessible names and descriptions. Check navigation separately with hardware keyboard and touch exploration.

## Evidence limits

Primary checks cover the pinned reader source, data fields and W3C recommendations. APG supplies informative guidance. Interaction choices and wording are inferred engineering proposals. Source checks do not certify literary claims, WCAG conformance or actual assistive technology output. Browser and device trials remain pending.

# Atlas Tours and optional reading progress

Two guided voyages connect eight live sheets and four Douay-Rheims verses. The same bookmark can remember a view, preserve a local reading boundary and export a citation without sending reading history to another reader.

[Data and checks](tours-and-bookmarks.json) · [Baseline ab465250965b46bdc1dae3ad5aad43ef9369c71b](https://github.com/spincyc/mythograph/tree/ab465250965b46bdc1dae3ad5aad43ef9369c71b)

## Two scripts for the tour drawer

Offer Start, Resume and a stop list. Next advances one editorial step. Previous returns to the prior visited step. Finish offers a return to the starting view. Keep every stop individually selectable in the full-series default. The questions below are authored prompts. Line numbers count plain-text lines from one including the Gutenberg header. The live [Odyssey](https://www.gutenberg.org/cache/epub/1727/pg1727.txt) and [Aeneid](https://www.gutenberg.org/cache/epub/228/pg228.txt) witnesses supply the episode judgements. Compare [Acts 27](https://ebible.org/engDRA/ACT27.htm) and [Acts 28](https://ebible.org/engDRA/ACT28.htm) as independent accounts.

### Recognising a shore

Follow a sighting through a welcome and a sleeping landing. Compare a crew that learns its island’s name after reaching safety.

| Stop | Atlas route | Prompt | Source |
|---|---|---|---|
| r01 | [`#odyssey-itinerary?preset=scheria-day18-sighting&lens=sea-clock`](https://spincyc.github.io/mythograph/#odyssey-itinerary?preset=scheria-day18-sighting&lens=sea-clock) | Look for the mountains. The first mark shows what can be seen offshore. | Butler V L2495–2501 |
| r02 | [`#odyssey`](https://spincyc.github.io/mythograph/#odyssey) | Find Scheria at the end of the selected route. The atlas position represents a literary localization. | Butler VI L2690–2702, 2830–2836 |
| r03 | [`#odyssey-timeline?event=od-day32-nausicaa`](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-day32-nausicaa) | Listen for the request for help. Keep the atlas day number in the reconstruction layer. | Butler VI L2830–2872 |
| r04 | [`#odyssey-genealogy?mode=cone&focus=nausicaa&depth=1&node=nausicaa`](https://spincyc.github.io/mythograph/#odyssey-genealogy?mode=cone&focus=nausicaa&depth=1&node=nausicaa) | Follow Nausicaa’s instructions to her mother. Why is the household part of the route? | Butler VI L2699–2703, 2940–2959 |
| r05 | [`#odyssey`](https://spincyc.github.io/mythograph/#odyssey) | Odysseus reaches Ithaca asleep. Ask who knows the harbour. | Butler XIII L5805–5828 |
| r06 | [`bible.html#ACT/27:39`](https://spincyc.github.io/mythograph/bible.html#ACT/27:39) | Change witnesses. In daylight the crew sees a creek before it knows the land. | Douay-Rheims 1899, Acts 27:39 |
| r07 | [`bible.html#ACT/27:44`](https://spincyc.github.io/mythograph/bible.html#ACT/27:44) | Everyone reaches land. Has the narrative supplied a name yet? | Douay-Rheims 1899, Acts 27:44 |
| r08 | [`bible.html#ACT/28:1`](https://spincyc.github.io/mythograph/bible.html#ACT/28:1) | The name Melita follows escape. Compare the order of safety and recognition. | Douay-Rheims 1899, Acts 28:1 |

### A voyage told twice

Track a lost bearing, a bereavement and the change of voice that returns the story to Carthage. Revisit the father through prophecy.

| Stop | Atlas route | Prompt | Source |
|---|---|---|---|
| r09 | [`#aeneid`](https://spincyc.github.io/mythograph/#aeneid) | The stars vanish from the pilot’s view. Locate the shore reached after the storm. | Dryden III L2629–2643 |
| r10 | [`bible.html#ACT/27:20`](https://spincyc.github.io/mythograph/bible.html#ACT/27:20) | Compare the loss of sun and stars in Acts. The two voyages keep independent calendars. | Douay-Rheims 1899, Acts 27:20 |
| r11 | [`#aeneid-timeline?event=aen-anchises-dies`](https://spincyc.github.io/mythograph/#aeneid-timeline?event=aen-anchises-dies) | Resume Aeneas’s account at Drepanum, where his father dies. | Dryden III L3319–3329 |
| r12 | [`#aeneid-itinerary?preset=carthage-twin-join&lens=carthage`](https://spincyc.github.io/mythograph/#aeneid-itinerary?preset=carthage-twin-join&lens=carthage) | Notice the return to Dido’s audience. The two accounts share an arrival. | Dryden III L3330–3335, returning to Book I |
| r13 | [`#aeneid-genealogy?mode=cone&focus=anchises&depth=1&node=anchises`](https://spincyc.github.io/mythograph/#aeneid-genealogy?mode=cone&focus=anchises&depth=1&node=anchises) | Select the father who receives his son in the underworld. | Dryden VI L6568–6579 |
| r14 | [`#aeneid-timeline?event=aen-parade-heroes`](https://spincyc.github.io/mythograph/#aeneid-timeline?event=aen-parade-heroes) | Read the descendants as a future shown to Aeneas. Which generation occupies the scene? | Dryden VI L6568–6579, 6683–6735 |

## Route resolution

The paired fixtures distinguish a working public address from added state. A land hash opens a sheet. The tour adapter must select the volume filename, check the source route index and name, then locate the matching stop by ordinal and place key. Map a local occurrence through the merged catalogue before calling showStop. Never choose a repeated place by first name match. The visit r05 uses the second stop of odyssey-03.json. Keep each shipping route independent of the next witness.

The router at [main.js L307–375](../../atlas/reader/main.js) handles event focus on both paths. Its already-open branch lacks the node and item focus calls in the new-sheet branch. Dispatch both via one post-layout function and use a cone focus alongside the node. A preset applies before explicit fields in [dynamic-ui.js](../../atlas/reader/dynamic-ui.js). Keep r12 attached to its preset even when no authored scrubber exists. Resolve r01 through both preset and lens.

For a web Bible hop first store an opaque pending token in session storage. Follow the actual bible.html fragment. Add a small tour rail in that document to acknowledge successful verse selection, enable Next and return to the reader through a validated same-origin pending token. Session storage failure leaves ordinary navigation and an explicit return link. In the single file call MR.openBible(code,cv,track), await a proposed message carrying the token and code plus verse from the current dialog iframe, then commit. Validate sending window and origin where available. On close restore focus. For adjacent verses update the active reader through a typed select message. Calling showModal twice is unnecessary. The comparison key #bible/ACT/27:39 is metadata consumed by the comparison adapter. Feeding it to the root hash router loses the verse. Validate against the bundled canon and exact verse list before the Bible’s fallback can shift an invalid citation to the book opening.

## Restore the same view on a different screen

Keep one versioned record under `mythograph.tours.1`, separate from the Bible’s existing path. The example contains five view types. Its camera values are synthetic normalized view settings. Use stable book filenames, source IDs and a content revision. Keep private edits per tour and step, since several steps may visit the same sheet. Save after 250 ms of quiet during pan or scrub, immediately on successful steps and at pagehide. Revalidate every field on load, reject unknown versions and malformed values, and never render stored HTML. Preserve the last valid record if a write fails. At 64 KiB prune inactive view snapshots first. Never prune progress automatically. On a competing tab revision offer Reload or keep the current draft in memory. Local JSON import previews removed references before accepting changes. Provide Reset this tour and Erase reading data as separate actions. A file opened directly may lack reliable [origin storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

1. Freeze both playback mechanisms. Restore dynamic fields from the validated preset plus explicit overrides. Preserve diagram step zero, distinguish a cleared step from zero, retain the genealogy era index, cone depth and lens. The hash serializer omits playhead and camera. A timeline playhead stores event ID and projection plus an optional normalized fallback bound to the same geometry revision. Resolve a fresh event stop to obtain its current time and norm. An absent event is unavailable. Never silently snap to the closest event. Store journey active route and current occurrence separately, including whole-route sentinel −1.
2. Use the unobscured CSS-pixel viewport centre C and current frame origin F and dimensions D. With display translation P and scale s, store componentwise u = ((C − P)/s − F)/D and zoom z = s/fitted. Require finite values, positive D and 0.6 ≤ z ≤ 44. On resize recompute fitted as in [compositor.js L926–967](../../atlas/reader/compositor.js), then s′ = fitted′ × z and P′ = C′ − s′ × (F′ + D′ × u). Refit on changed frame identity. Follow mode tracks the visit instead. Never replay pixel coordinates from the previous device.
3. Resolve before mutating shared view state. Only a successful explicit transition pushes history. Replace transient camera or lens changes. A second click or changed reading boundary invalidates any outstanding completion through navToken and a policy counter. Pause on restore. Never resume audio or playback without an action.

## Reading progress stays optional

Start with the switch off and every work visible. A bookmark records the last completed reading division, inclusive, on each independent edition axis. The examples use the 24 and 12 epic books and the 28 chapters of Acts. For a series use manifest volume identities and within-volume divisions. Later noncontiguous entries do not mark gaps complete. Automatic navigation, autoplay and citation opens never advance progress. A reader may lower a boundary or turn the filter off at any time.

When enabled, require all declared thresholds for a fact. Treat a missing boundary as zero and an unreviewed fact as unavailable. For example, Odyssey VI permits r01 through r04. The later map volume includes more than the selected visit. Render a constrained card with only the reviewed prompt and citation until the remaining map and every visible dependency is approved. The r04 node note reaches Book VII. At Book VI show only the reviewed instructions to approach the mother. A visible prompt alone never authorizes an entire source payload.

Create a build-time dependency table keyed by sheet, object, field and locale. Filter labels, aliases, nodes, edges, future paths, callouts, counts, search snippets, thumbnail labels, comparison quotes, citations, ARIA descriptions and export layers before layout. Invalidate cached images, keyboard results and selected items on policy change. A filtered gap breaks a route. Only restore a camera associated with surviving geometry. A missing policy file in an opted-in session blocks the unsafe view. This feature limits accidental disclosure. A downloaded corpus remains readable outside the interface.

Run that guard before initial hash boot, same-sheet changes, restored snapshots, search, comparisons, tour hops, direct Bible start and Back. Do not read policy flags from a URL. Replace a blocked title with “Beyond your reading progress”. Offer Back, Update progress or Reveal this stop once. Reveal only the reviewed card, expire the grant on exit and do not persist or export it. Never serialize progress in a share link. For a proposed tour permalink reserve `#tour/t01/r03` behind a new dispatcher preceding world lookup. Current public sheet links remain the fallback. Without a resolvable destination retain the previous safe view.

## Touch and keyboard

Use a bottom action rail below 600 CSS px with safe-area padding, a collapsible stop list and 48 × 48 px controls separated by 8 px. At 600–1023 px dock a 300 px list only when at least 420 px remains for the map. Otherwise use the bottom layout. Recompute on rotation and keyboard appearance. Keep controls out of the outer 20 px of gesture edges. Scroll the document normally outside the map. Within it cancel a tap after 8 px movement or a second pointer. Release capture on cancel. Never reinterpret a pan as Next. Provide directional pan buttons, one-tap 1.25× zoom and Fit alongside pinch. Text and controls reflow at 320 CSS px. These dimensions are design choices informed by [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

Tab reaches Previous, Next, stop chooser, progress and Cite. Enter or Space activates controls. Suppress atlas shortcuts while the chooser has focus. Escape closes a child overlay and returns focus to its invoker. Announce the permitted heading and current step through one polite region after commit. Reduced motion restores without a tween. Test at 320, 390, 768 and 1024 CSS px in both orientations with an obstructed bottom edge.

## Citation exports

Cite the atlas view with its passage locator. The two examples include a [CSL input array](https://raw.githubusercontent.com/citation-style-language/schema/master/schemas/input/csl-data.json) and [classic BibTeX](https://www.bibtex.org/EntryTypes/Misc/). Use a curated HTTPS deployment base even offline, read only allowlisted route fields and encode once. Offer Copy, plain selectable text and local download. Generate stable ASCII keys from fixture ID and data revision. Keep the revision in the note because hosted content can change. Omit unknown publication dates. Preserve Douay-Rheims numbering. For the examples load the TeX url package, brace literal authors and protected titles, and escape TeX metacharacters in data fields separately from URL handling. Reject control characters and unsupported URL schemes. Never include local file paths, private notes, reading status or camera coordinates.

[mythograph-r01-ab46525](https://spincyc.github.io/mythograph/#odyssey-itinerary?preset=scheria-day18-sighting&lens=sea-clock)

```bibtex
@misc{mythograph-r01-ab46525,
  author = {{Mythograph}},
  title = {{Odyssey itinerary. Scheria in sight}},
  howpublished = {\url{https://spincyc.github.io/mythograph/#odyssey-itinerary?preset=scheria-day18-sighting&lens=sea-clock}},
  note = {Witness Butler V L2495–2501. Atlas revision ab465250965b46bdc1dae3ad5aad43ef9369c71b.}
}
```

```json
[
  {
    "type": "webpage",
    "id": "mythograph-r01-ab46525",
    "title": "Odyssey itinerary. Scheria in sight",
    "author": [
      {
        "literal": "Mythograph"
      }
    ],
    "URL": "https://spincyc.github.io/mythograph/#odyssey-itinerary?preset=scheria-day18-sighting&lens=sea-clock",
    "note": "Witness Butler V L2495\u20132501. Atlas revision ab465250965b46bdc1dae3ad5aad43ef9369c71b."
  }
]
```

[mythograph-r08-ab46525](https://spincyc.github.io/mythograph/bible.html#ACT/28:1)

```bibtex
@misc{mythograph-r08-ab46525,
  author = {{Mythograph}},
  title = {{Douay-Rheims 1899. Acts 28:1}},
  howpublished = {\url{https://spincyc.github.io/mythograph/bible.html#ACT/28:1}},
  note = {Witness Douay-Rheims 1899, Acts 28:1. Atlas revision ab465250965b46bdc1dae3ad5aad43ef9369c71b.}
}
```

```json
[
  {
    "type": "webpage",
    "id": "mythograph-r08-ab46525",
    "title": "Douay-Rheims 1899. Acts 28:1",
    "author": [
      {
        "literal": "Mythograph"
      }
    ],
    "URL": "https://spincyc.github.io/mythograph/bible.html#ACT/28:1",
    "note": "Witness Douay-Rheims 1899, Acts 28:1. Atlas revision ab465250965b46bdc1dae3ad5aad43ef9369c71b."
  }
]
```

## Verification

The offline check resolves all 14 fixtures against their source files, exercises seven boundary profiles and rejects twelve mutations by specific invariant. The ten atlas hashes round-tripped through the pinned state codec. The remaining four use the Bible route. Both CSL arrays passed the linked Draft 7 schema. Browser tests should additionally race two loads, return from the companion, lower a boundary while a popover is open and repeat after offline storage denial.

## Evidence limits

Source checks cover the pinned repository, selected Butler and Dryden passages and local Douay-Rheims text. The route codec and CSL examples were tested locally. Tours, progress guards and resume adapters are inferred specifications. No production deployment, browser interaction, screen reader, device testing or BibTeX compilation is asserted. Map place keys represent atlas conventions.

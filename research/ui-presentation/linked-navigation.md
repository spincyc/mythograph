# Follow a person, a passage or a hypothesis across sheets

A transition needs a typed destination and a way back. Give the reader separate actions to follow a person, inspect a scene or compare a claim. Preserve the source view until the destination is loaded and unambiguous. A repeated verse on Paul’s route shows why a passage alone can be an incomplete address.

## What the atlas already records

* [bindCompanions](../../atlas/reader/main.js) · The site opens a companion URL. The single-file edition creates a dialog with an embedded document. MR.openBible accepts code, chapter and verse, and an optional route.
* [resumeLocation](../../atlas/bible/reader.js) · A longer fragment can restore a specific visit and stage or gospel comparison. The embedded Bible can consume data-start.
* [display and embedded branch](../../studies/index.html) · The hosted gallery resolves study hashes. Its embedded branch opens on grid selection and does not consume a starting hash there.
* [paul, stop indices 17 through 19](../../data/bible/travels/acts.json) · Three successive visits share ACT 14:20. A verse lookup cannot choose the intended row alone.
* [dancer and apsalar](../../data/malazan-genealogy/geography.json) · Explicit routeNames on dancer include Dancer and Cotillion. The possession edge ends at a different node.
* [Dancer’s Lament, routes[0]](../../data/malazan/path-01.json) · Dancer goes from Seti Plains to Li Heng. The other local spelling Cotillion appears in fallen-10.json at routes[71].
* [Paul Atreides route](../../data/dune-arrakis/books/dune-01.json) · Arrakeen recurs at the first and tenth visits. The two stops share a map anchor.
* [rings and tears controls](../../studies/water/index.html) · The study addresses the aftermath of the duel. The timeline record jamis indexes the duel itself.

## Proposed behavior

**Name the destination**

Place “Follow Dancer on the map”, “Dorin meets Wu on the timeline” and “Compare the names” under the selected card. At 1440 px offer a pinned companion alongside it. At 820 px keep a compact return trail above the target. At 390 px replace the sheet with a single destination and an always reachable Back action. Hover may highlight a reference but activating a labelled control opens it. [Esslemont](https://reactormag.com/excerpts-malazan-ian-cameron-esslemont-dancers-lament-chapter-1/) · [W3C](https://www.w3.org/TR/WCAG22/)

**Distinguish exact and contextual links**

Prefer an explicit, edition-scoped mapping. Retain the source form, world and locator. Offer a labelled choice whenever several visits or hypotheses survive. Opening a place highlights all its visits until a stop is chosen. A contextual link may illuminate a nearby study or a proposed faction board. It never adds an exact event or descent claim to the source. [Esslemont](https://reactormag.com/excerpts-malazan-ian-cameron-esslemont-dancers-lament-chapter-1/) · [Douay-Rheims](https://ebible.org/engDRA/ACT14.htm#V20) · [W3C](https://www.w3.org/TR/WCAG22/)

**Commit navigation once**

On the site save the current context before an explicit hop. For same-document hops update the current entry, push a destination after successful resolution, and restore it on popstate without another push. For cross-document hops use the hosted link and native history. In an embedded reader use a local return stack keyed by sheet, focus and panel. Preview and scrub updates replace transient state. Suppress re-emission of the initiating transition when a linked panel acknowledges it. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

**Resolve companion capabilities**

Check the build manifest before offering a link. Retain exact site fragments. Extend the embedded gallery to accept a known study ID on entry and the embedded Bible launcher to pass validated visit, scope and mode. Limit messages to the active companion frame and a finite action vocabulary. Validate all IDs against the current revision. Until adapters exist, open the gallery or verse with the intended destination explained in text. [Douay-Rheims](https://ebible.org/engDRA/ACT14.htm#V20) · [Douay-Rheims](https://ebible.org/engDRA/PSA118.htm#V1) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

**Protect state across failures**

Assign a monotonic navigation token. A completion may populate cache, but only the newest token may switch the sheet. On an unavailable offline target, retain the current sheet and announce the absent resource and source locator. Support retry or cancellation. When Back restores an item no longer visible, put focus on its containing list heading and explain the filter. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [W3C](https://www.w3.org/TR/WCAG22/)

**Link studies to their evidence**

Carry the verse key from the Psalms study to the Bible. On return preserve the filtered term, selected verse and scroll position. Keep conventional psalm numbers edition-scoped. For a proposed analytical diagram expose both the relationship and the chronology anchor, with distinct labels for title, assignment and physical arrival. [Douay-Rheims](https://ebible.org/engDRA/ACT14.htm#V20) · [Douay-Rheims](https://ebible.org/engDRA/PSA118.htm#V1) · [W3C](https://www.w3.org/TR/WCAG22/)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Open Dancer and follow the possession edge. | Apsalar’s own card opens. Back restores the original form and viewport. Identity-following never adds her stops to Dancer’s. |
| Open ACT 14:20 on Paul’s route and select Iconium. | The chooser has three visits. The active absolute index is 18 even if stage filtering changes visible numbering. |
| Jump from the arrival on Arrakis to its proposed analytical board. | Until the board exists the interface explains the unavailable destination. When available it distinguishes legal context from arrival and the first visit from the tenth. |
| Open Psalm 118 verse 1 from the filtered study and return. Repeat in a single-file build. | Keep law selected and the verse in focus. A missing adapter has an explicit fallback. A filtered build with no Bible offers no broken link. |
| Throttle the map load then choose the timeline. Complete the first load last. | Only the timeline receives focus. One Back action restores the source and no unsolicited switch occurs. |

## Evidence and scope

* [Esslemont · Dancer’s Lament](https://reactormag.com/excerpts-malazan-ian-cameron-esslemont-dancers-lament-chapter-1/) · primary · ch. 1, Dorin’s journey. The excerpt supplies Dorin’s name and the Li Heng destination. The atlas resolves later identities separately.
* [Douay-Rheims · Acts 14](https://ebible.org/engDRA/ACT14.htm#V20) · primary · 1899 American Edition, 14:20. The verse names a return to Lystra, Iconium and Antioch.
* [Douay-Rheims · Psalm 118](https://ebible.org/engDRA/PSA118.htm#V1) · primary · 1899 American Edition, 118:1. The opening verse, headed ALEPH, uses the term law.
* [MDN · Working with the History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) · secondary · initial state, pushState, replaceState and popstate. A content transition can be added to session history, and changes to the current entry can be distinguished from a new destination.
* [WAI-ARIA APG · Modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · secondary · keyboard behavior and focus return. Focus moves inside an open modal and normally returns to the invoking control when it closes.
* [W3C · WCAG 2.2](https://www.w3.org/TR/WCAG22/) · primary · SC 2.4.3, 2.4.4, 3.2.1 and 4.1.3. Focus order, understandable link purpose, predictable changes of context and programmatic status messages are separate concerns.

Sheet and route keys are anchored to a27137e. The proposed diagram slug names a research candidate. Embedded companion extensions and coordinated history are proposals. No browser round-trip is claimed. See the [structured companion](linked-navigation.json) for test inputs and field definitions.

# 15 · Plan and section

Wave 17 · baseline [be134d7c224d6ffb264c7a81d632bf03e9d35725](https://github.com/spincyc/mythograph/tree/be134d7c224d6ffb264c7a81d632bf03e9d35725)

A room may be visible, flooded, remembered or accessible on foot. Select one doorway in plan, move the section line through it and inspect the routes available to a particular observer. The three views share a selection and a scene. An elevation alone cannot answer which of two stairs at the same height is blocked. A graph alone loses which rooms a section cuts.

## Three reading tests

* **The Name of the Rose** · Set `abbey-threshold` to `mapped`. Follow the detour to the reflection. The [interrupted route through ACAIA](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=168) rules out an east-to-north shortcut. In `opened`, q and r allow passage to the south center. Select `sealed` to inspect [Jorge’s account of the other stair](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=240). Its closure cannot date the abbot’s death. The south center is one of four in the 56-room reconstruction. No attempt is made to deduce 56 doorways. The [audit](../audit-v2/abbey-audit.md) records the conflicting time claims.
* **Piranesi** · At `three-tides`, step through `first`, `second` and `third`. Flash the easternmost, westernmost and middle stair in that order using persistent numbered badges. The [opening preview](https://bingebooks.com/book/piranesi) places the niche fifteen metres above the pavement. That figure measures a climb. It supplies neither a constant flood depth nor a safe boundary. In `across`, a directed sight edge records the narrator noticing the Other. The reverse failed observation leaves the window physically unobstructed and supplies no crossing. The preview has a broken line in the hall name. Keep this SE window separate from the live NE hall pending edition review.
* **Return of the Obra Dinn** · At `deck-access`, compare `window-stage` with `hold-stage`. The [four plan bands](https://gametoolforge.com/obra-dinn/folio/deck.png) determine deck membership. The [developer’s arrow key](https://obradinn.com/img/shots/Book-03.png) concerns time. Test the [reported descent order and parcel access](https://gemelog.jp/en/games/return-of-the-obra-dinn/walkthrough/) independently. A watch target at the window is reachable by recall while the hold is unavailable for walking. In `parcel-stage`, traverse two recall arcs to [VIII.1](https://gametoolforge.com/obra-dinn/walkthrough). The second compresses the intervening scenes. Keep the investigator off the ship. No action opens the lazarette in the present.

## Contract

[Companion JSON](plan-section.json) contains a closed [Draft 2020-12 schema](https://json-schema.org/draft/2020-12/schema) for **one** dataset. Resolve each claim’s zero-based source list against the dossier citations. IDs are unique within their table and dataset. Use the tuple of dataset, table and ID for cross-view joins. Site rectangles are editorial marks in abstract grid units. Their evidence supports membership or an observed action. Neither pixel geometry nor an exact walking time is primary. A disputed claim retains both accounts.

1. Resolve all references and reject missing levels, duplicate ranks, self loops, overlapping same-level boxes and out-of-domain cuts. A margin site has a null level. Rectangles are half-open. For large inputs sweep x endpoints per level, closing before opening at a tie, querying active y intervals for overlap.
2. A scene is a complete observation snapshot. Set each edge to usable, explicitly blocked or unknown by omission. Reject conflicting states. A blocked sight edge means failure to notice. Hazard is an independent overlay. A temporary hazard cannot permanently delete a route. In a tidal snapshot the travel recommendation is withheld unless separately supported.
3. Starting at the origin, enqueue only usable pass, stairs, climb, door and secret edges, adding the opposite arc only for `reverse`. Process IDs in lexical order. Breadth-first search gives the fewest represented legs. Each search is linear after sorting. Report unavailable as “no supported route in this scene.” A missing route is compatible with missing observations. An explicit bar must have a witness. Sight is a single directed hop from the chosen observer. For water and recall run separate directed searches from their own selected sources. Neither traversal supplies movement edges. Never ray-cast through inferred rectangles to create an observation.
4. Test each scene’s probe against walking reachability. If a reader changes the origin, label the result hypothetical and keep the source probe unchanged. Highlight the first blocked frontier and list unknown exits separately.

## Layout and rendering

Compute all level bounds once across scenes. Let W and H be the largest right and bottom coordinates of site boxes. Inside a plan panel of size A by B, reserve 24 px each side, then apply scale min((A−48)/W, (B−48)/H). Center the transformed extents. Use the dataset axis legend, increasing y downward. Pin this transform when the viewer changes floors. Put margin records in an independent rail sorted by box y, x and ID.

For cut x=c, take each site whose left ≤ c < right. Its section interval runs from y to y+h on a common horizontal 0…H scale. Sort levels by descending rank into equal bands. Leave empty bands visible. Two boxes intersecting the same cut on one level must have disjoint intervals. Retain a keyed edge stub to any off-cut endpoint, with an action to move the cut there. Use a separate bracket for the annotated climb. Omit a vertical ruler. In the graph, order rows by deck rank and nodes by plan x, y and ID. Greedily reserve the first free track for each arc’s horizontal interval, in left-end order. Route vertical stubs to those tracks, with jumps at unrelated crossings. Keep unreachable sites in place. Allocate extra row height or scroll before reducing type.

Build one display list keyed by site or arc ID. Draw paper, boxes, clipped hazard hatching at 45° with 6 px pitch, links, arrowheads, names, then focus. SVG uses grouped rect, path, text and title elements with unique view prefixes. Canvas2D replays the same list at DPR-scaled backing size with CSS-pixel coordinates. Use a spatial index of padded boxes for picking and a parallel HTML list for keyboard and spoken output. Show open routes as 2 px solid strokes, blocked routes with two transverse bars, secret routes as 6/3 dashes plus S, sight as a dotted ray with eye label, water as a double wave and recall as a hooked arrow with part number. Use ? for unknown. Clip route ends at box boundaries. Never place arrows for walkability on purely illustrative outlines.

## Navigation, access and print

Persist dataset, scene, focus, level, cut, mode and per-panel camera. Open on default scene and cut, origin level or highest level when origin is in the margin. Switching between coupled, plan, section and reach keeps IDs and camera. Clicking a room centers the cut on its x midpoint. Dragging the cut keeps the selected room even if off-cut. Offer one-unit step buttons and a room selector as drag alternatives. Page Up and Page Down change level. Left and right choose the next labeled scene with no interpolation. Tab enters one roving list per view, arrows move in display order, Enter selects, Escape restores the prior state. Mirror focus across panels. At narrow widths use three tabs and a persistent status line. Announce viewer, scene, level, site, observed barrier, route and source on selection. Do not announce every drag frame. Remove animated movement under reduced motion.

Computed [WCAG 2.2](https://www.w3.org/TR/WCAG22/) contrast against #fffdf7 is 14.49 for ink, 7.92 for open, 8.61 for blocked and 9.05 for focus. Use opaque paper backings behind labels and 3 px focus outlines with a 2 px paper separator. Target at least 44 CSS px per action. Offer separated list buttons where targets overlap. Color never carries state alone. Browser and assistive technology trials remain outstanding.

Print landscape A3 or two landscape A4 pages with repeated site keys. First sheet shows the floor and cut, second the graph, off-cut register and sources. Use 10 pt minimum labels, 0.4 mm rules and distinct monochrome symbols. Print the current observer, snapshot, uncertainty key, axes and schematic warning on each page. Repeat the selected route and blocked frontier in text. Never silently merge snapshots to save paper.

## Reproduce

Run from the repository root. The first check uses the standard library. The second needs Python jsonschema with Draft 2020-12 support.

```sh
python3 -c 'import json; exec(json.load(open("research/diagrams-v3/plan-section.json"))["selfCheck"])'
python3 - <<'PY'
import json
from jsonschema import Draft202012Validator
with open("research/diagrams-v3/plan-section.json") as stream:
    data = json.load(stream)
Draft202012Validator.check_schema(data["schema"])
validator = Draft202012Validator(data["schema"])
for example in data["datasets"]:
    validator.validate(example)
PY
```

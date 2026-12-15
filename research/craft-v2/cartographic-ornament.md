# A wind rose is a claim

The [Mediterranean chart catalogued as circa 1550](https://www.loc.gov/item/2010588182/) puts north on the right. A familiar upward arrow would change the reading. Its eleven roses around Sicily and two in Iberia suggest a way to evoke a chart without silently imposing its bearings. Draw a web in the margin. Leave orientation to the active projection.

The [six executable designs](cartographic-ornament.json) each occupy a 112 × 112 slot. Choose one per plate. Supply a date and tradition for the **depicted document**. A Homeric voyage can appear in a modern edition with an explicitly identified Renaissance comparison. Its ancient setting alone never selects that treatment. The eligibility windows below are editorial choices. They do not establish the first or last date of a technique.

| Profile | Eligible model | What appears in the margin | SVG bytes | Canvas bytes |
|---|---|---|---:|---:|
| web | Mediterranean portolan, 1500–1599 | Eight hubs, 28 chords and a center ring | 1006 | 910 |
| survey | British one-inch, 1837–1900 | Hachure specimen, three stations with ticks | 912 | 824 |
| rubric | English manuscript, 1275–1299 | Red and blue half-border with opposing leaves | 1041 | 961 |
| dial | Catalan nautical atlas, 1375–1499 | Sixteen equal-sector wind points, alternating lengths | 1154 | 1058 |
| rete | Sicilian instrument, 1300–1399 | Offset zodiac band, pivot, four flame shapes | 876 | 788 |
| datum | Contemporary analytical section, 2014–2099 | Level indicator, cut strokes, alignment ticks | 511 | 423 |

## What each mark can mean

* **Web and dial.** The [BnF description of Espagnol 30](https://fantasy.bnf.fr/en/grand/fan_303.php) places a rose and rhumb lines together in 1375. Here the two designs are alternatives. The web joins every pair of eight evenly spaced nodes. The dial fills one side of each point. Neither contains a preferred north or an executable course. Suppress both on polar and mixed-projection sheets.
* **Survey.** The [OS account of James and the One-inch, p. 60](https://www.ordnancesurvey.co.uk/documents/resources/map-makers-britain-history.pdf#page=69) describes worn hill hachures in the 1860s. Its [history of triangulation](https://www.ordnancesurvey.co.uk/about/history) explains the triangle network. The three ticked stations are an original reduction. Confine the invented ridge to the margin so it cannot be read as surveyed relief.
* **Rubric.** The [British Library catalogue, Cotton MS Vespasian B XIV, f. 33r](https://searcharchives.bl.uk/catalog/040-001103253) describes a foliate half-border in two colours. Two close rules face a single return. Offset stems retain the alternating rhythm in Ink. Anchor this specimen at a text corner, once.
* **Rete.** [Epact 61781](https://www.mhs.ox.ac.uk/epact/catalogue.php?ENumber=61781&Level=Detail) describes a Sicilian instrument with 21 unnamed pointers. Our four curling shapes and equally divided eccentric ring are decorative. They cannot locate stars or measure time. Exclude them from astronomical searches.
* **Datum.** The [San Francisco drawing legend A0.0, PDF p. 4](https://default.sfplanning.org/meetingarchive/planning_dept/sf-planning.org/ftp/files/notice/2013.0791V.pdf#page=4) distinguishes section references from level marks. In the [abbey cutaway](../../data/name-of-the-rose/geography.json#L18-L44), tick 3 places the scriptorium at y=398. Translate the specimen to y=342 so the tip lands exactly on the tier. Keep the text label accessible on the data layer. Omit measurements. This contemporary annotation belongs to the analyst’s drawing.

## Renderer handoff

1. Extract `generator` as a function at build time. Pass a registered profile, a resolved palette with its Ink flag, and the options illustrated by `nodeProbe`. The probe uses synthetic empty space. Production must first reserve a margin rectangle in the master frame. Include labels, live ornaments, panel rules and interactive marks in the exclusion list. A five-unit clearance surrounds the slot. Mark the slot occupied after one success. Omit the addition if space runs out.
2. In the [SVG dispatcher](../../atlas/cartography.js#L382-L394), keep the existing [cartouche, scale and polar checks](../../atlas/render/ornament.js#L144-L215). Insert the returned nested SVG once when composing the page. Land, elevation and sky use different entry points. Sky already draws its frame [inside the sky pass](../../atlas/render/sky.js#L498-L510). Avoid a second copy in extras.
3. On Canvas use `canvasAdapter` with the existing [command executor](../../atlas/canvas/core.js#L231-L264) and the same placement. The [land pass](../../atlas/canvas/land.js#L1090-L1101) checks the display toggle before painting. Carry that gate into the other chart passes. Keep the master translation across tiles. Exclude decorations from the hit canvas.
4. Charge the complete new instance as UTF-8, before compression. Both the self-contained SVG and the alternative compact Canvas object must independently fit **1,999 bytes**. Measure again after placement or colour substitution. The shared generator and pre-existing atlas art lie outside this incremental budget. Reject an overrun intact.

## Reproduce

From the repository root with Node on PATH, run the embedded Python check. Set `MYTHOGRAPH_ORNAMENT_BROWSER=1` under a Python interpreter with Playwright and set `CHROMIUM` if the executable differs from `/usr/bin/chromium`.

```sh
python3 -c 'import json;exec(json.load(open("research/craft-v2/cartographic-ornament.json"))["selfCheck"])'
```

The three installed style families yield 18 instances. The isolated Chromium run compared premultiplied pixels at 1×, 2×, 3× and 6×. All 72 pairs matched with no edge clipping. The optional replay permits 2% relative error for rasterizer variation. This test exercises real Canvas path execution in a blank tile. Full-map crowding and printed ink spread remain integration checks.

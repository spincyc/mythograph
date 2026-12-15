# Marey · Comparing stops without inventing speeds

A ship passes opposite Chios but reaches Samos. A seven-day stay in Tyre and a single day in Ptolemais have separate origins. Draw each claim on its own terms.

Zero is a local display origin. The three successive days after Mitylene count from arrival and measure no fractions of a day. A reported breadth in journey days can be shown beside an actual day of progress without subtracting them. The core profile accepts ordered stops. Reject distance input without a separate measured distance scale.

## Coordinate and collision contract

Order panels by first occurrence of the clock and unit pair. Panel j starts at x = 100 + 300j. Normalize within its domain, including zero and all endpoints, to 240 px. Row r uses y = 48 + 60r. Horizontal spans mark stays. A sighting sits 12 px above its lane.

All coordinates are CSS pixels from the upper left. Scroll below the scene size. Keep the key in a separate pane with 32 px rows and width equal to maximum text advance plus 48 px. Draw only markers on the plot. The focused row owns the full label and locator. Each hit target is a 24 px square centred on its mark. Group intersecting squares into connected components. A hit on a member opens a chooser for that group in original key order. Tab follows key order. Keep x and y fixed during focus or filtering.

SVG circle or Canvas arc of radius 5. Fill with paper for report, sighting, predicted, open, requested-dwell, offer and claim. Otherwise use current ink. Always print the semantic shape token in the key.

Polyline or moveTo and lineTo for each vertex. Stroke 1.5 px. Dash [5,3] on broken, predicted, open, reported and averted paths. Add an open chevron at directed endpoints. Draw paths first.

Use rect or strokeRect of size 18 centred on the anchor with a 2 px stroke and 2 px paper halo.

SVG text or Canvas fillText at 14 px. Output the same ordered labels and locators as HTML buttons. Scale the backing store by devicePixelRatio and invert the viewport transform before hit testing.

## Interaction

Step one key row with no wrap. Stop on manual focus, at end or on reduced motion. A nominal 750 ms per step is interface pacing only.

Solo one clock and dim other panels. A departure adjacent to a stay retains its own key.

When a user treats a report as a possible visit, add only a hollow preview on the row. The elapsed series stays unchanged.

Recompute derived styles from immutable rows. Keep a hidden selection as a labelled outline. Reset clears lens and assumptions and restores focus by ID. Export the settled scene with key and active assumptions.

## Reference compiler

The [sidecar](itinerary-marey.json) embeds the [Wave 4 schema](../diagrams/grammar-itinerary-ledger.json) under the original input discriminator marey-itinerary. Apply it to each example separately. Resolve refs against the new local citations. Validate every joint ID before calling this function. Compare its result with the same index in expectedScenes. The reference emits geometry and semantic styles. Rendering and lens changes follow the contracts above.

~~~js
function compile(d) {
  const marks = [], paths = [], labels = []
  const mark = (id, x, y, shape, text) => {
    const row = labels.length
    marks.push({id, x, y, shape, key: row + 1})
    labels.push({id, x: 20, y: 36 + row * 32, text})
  }
  const path = (id, points, style) => paths.push({id, points, style})
  const unique = a => [...new Set(a)]
  if (d.ordinate !== "stop-sequence") throw Error("requires calibrated distance profile")
  const key = r => JSON.stringify([r.clock,r.unit])
  const axes = unique(d.samples.map(key))
  let prev
  for (const r of d.samples) {
    const group = d.samples.filter(a => key(a) === key(r))
    const bounds = group.flatMap(a => [a.position,a.end ?? a.position])
    const lo = Math.min(0,...bounds), hi = Math.max(0,...bounds)
    const x = v => 100 + 300 * axes.indexOf(key(r)) + 240*(v-lo)/(hi-lo || 1)
    const y = 48 + r.row*60 - (r.kind === "sighting" ? 12 : 0)
    const a = [x(r.position),y]
    mark(r.id,...a,r.kind,r.place + " / " + r.clock)
    if (r.end !== undefined) path(r.id,[a,[x(r.end),y]],"stay")
    if (prev && prev.key === key(r) && ![prev.kind,r.kind].includes("report") && (prev.pt[0]!==a[0] || prev.pt[1]!==a[1]))
      path(r.id,[prev.pt,a],[prev.kind,r.kind].includes("sighting") ? "broken" : "route")
    prev = {pt:[x(r.end ?? r.position),y],key:key(r),kind:r.kind}
  }
  const clusters = []
  for (const m of marks) {
    const overlaps = clusters.filter(c => c.some(n =>
      Math.abs(n.x - m.x) < 24 && Math.abs(n.y - m.y) < 24))
    for (const c of overlaps) clusters.splice(clusters.indexOf(c), 1)
    clusters.push([...overlaps.flat(), m])
  }
  const hits = clusters.map(c => c.sort((a,b)=>a.key-b.key).map(m => m.id))
  const xy = [...marks, ...paths.flatMap(p => p.points.map(([x,y]) => ({x,y})))]
  const width = Math.max(960, ...xy.map(p => p.x + 64))
  const height = Math.max(240, ...xy.map(p => p.y + 64))
  return {width,height,marks,paths,hits,labels}
}
~~~

## Reproduction cases

* **Acts · Aegean** · 4 marks. Three day steps do not produce a Chios landing.
* **Acts · coastal stays** · 4 marks. No diagonal may connect the Tyre departure to a Ptolemais arrival.
* **Jonas · durations** · 4 marks. The last two reports cannot extend the stay in the fish.

## Primary witnesses

* [Douay-Rheims, ACT20](https://ebible.org/engDRA/ACT20.htm)
* [Douay-Rheims, ACT21](https://ebible.org/engDRA/ACT21.htm)
* [Douay-Rheims, JON02](https://ebible.org/engDRA/JON02.htm)
* [Douay-Rheims, JON03](https://ebible.org/engDRA/JON03.htm)

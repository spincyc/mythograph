# Ledger · What can be posted?

A promise, a sighting and a command have different consequences from a completed transfer. Keep verbal claims beside their own witness even when no opening balance survives.

A transfer with an amount contributes a negative movement to the named source and a positive one to the recipient, grouped by asset and unit. With no opening balance display movement only. A known transfer without a quantity creates a custody edge with no numeric effect. A command can have a number without attesting execution.

## Coordinate and collision contract

On row i from zero set y = 72 + 56i. Use x = 120 for agent, 480 for asset and 840 for counterpart. Pair only completed transfers. The middle mark connects to the side key for the amount and locator.

All coordinates are CSS pixels from the upper left. Scroll below the scene size. Keep the key in a separate pane with 32 px rows and width equal to maximum text advance plus 48 px. Draw only markers on the plot. The focused row owns the full label and locator. Each hit target is a 24 px square centred on its mark. Group intersecting squares into connected components. A hit on a member opens a chooser for that group in original key order. Tab follows key order. Keep x and y fixed during focus or filtering.

SVG circle or Canvas arc of radius 5. Fill with paper for report, sighting, predicted, open, requested-dwell, offer and claim. Otherwise use current ink. Always print the semantic shape token in the key.

Polyline or moveTo and lineTo for each vertex. Stroke 1.5 px. Dash [5,3] on broken, predicted, open, reported and averted paths. Add an open chevron at directed endpoints. Draw paths first.

Use rect or strokeRect of size 18 centred on the anchor with a 2 px stroke and 2 px paper halo.

SVG text or Canvas fillText at 14 px. Output the same ordered labels and locators as HTML buttons. Scale the backing store by devicePixelRatio and invert the viewport transform before hit testing.

## Interaction

Step one key row with no wrap. Stop on manual focus, at end or on reduced motion. A nominal 750 ms per step is interface pacing only.

Filter one asset and compute deltas from preceding accepted transfers through the cursor. Preserve other rows as pale slots.

Preview numeric claims in a separate subtotal. Switching back clears that subtotal without reversing any entry.

Recompute derived styles from immutable rows. Keep a hidden selection as a labelled outline. Reset clears lens and assumptions and restores focus by ID. Export the settled scene with key and active assumptions.

## Reference compiler

The [sidecar](consequence-ledger.json) embeds the [Wave 4 schema](../diagrams/grammar-itinerary-ledger.json) under the original input discriminator resource-ledger. Apply it to each example separately. Resolve refs against the new local citations. Validate every joint ID before calling this function. Compare its result with the same index in expectedScenes. The reference emits geometry and semantic styles. Rendering and lens changes follow the contracts above.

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
  d.entries.forEach((r,i) => {
    const y = 72 + 56*i
    mark(r.id,480,y,r.kind,[r.actor,r.asset,r.amount ?? "uncounted",r.unit ?? "",r.object].join(" / "))
    if (r.kind === "transfer") {
      mark(r.id+"-out",120,y,"out",r.actor)
      mark(r.id+"-in",840,y,"in",r.object)
      path(r.id,[[120,y],[480,y],[840,y]],"transfer")
    } else path(r.id,[[456,y-12],[444,y-12],[444,y+12],[456,y+12]],"open")
  })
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

* **Genesis · money returned** · 6 marks. Four mentions yield one quantity-free custody edge.
* **Genesis · provisions** · 10 marks. Benjamin receives two different counted units. Never add pieces and robes.
* **Matthew · entrusted property** · 11 marks. Eight talents leave the master at the opening. Do not post the later instruction as a settled transfer.

## Primary witnesses

* [Douay-Rheims, GEN42](https://ebible.org/engDRA/GEN42.htm)
* [Douay-Rheims, GEN45](https://ebible.org/engDRA/GEN45.htm)
* [Douay-Rheims, MAT25](https://ebible.org/engDRA/MAT25.htm)

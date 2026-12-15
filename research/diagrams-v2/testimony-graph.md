# Testimony · An encounter is not assent

Trace what crosses a boundary, who receives it and what the next witness does. An answer, a repetition and a refusal each require their own observation.

An action concerns a carrier. Responding need not duplicate it. In the first test Jacob’s change of mind has an intervening visual stimulus in verse 27. Suppress any causal shortcut from hearing straight to assent. Layout order is local to a transmission chain.

## Coordinate and collision contract

The nth action occupies x = 120 + 136(n−1). Each carrier owns a row at y = 72 + 132j. A terminal 54 px lower names the actor. Route output to its own row through a right elbow. Input rows sort by order and use unique positive integers.

All coordinates are CSS pixels from the upper left. Scroll below the scene size. Keep the key in a separate pane with 32 px rows and width equal to maximum text advance plus 48 px. Draw only markers on the plot. The focused row owns the full label and locator. Each hit target is a 24 px square centred on its mark. Group intersecting squares into connected components. A hit on a member opens a chooser for that group in original key order. Tab follows key order. Keep x and y fixed during focus or filtering.

SVG circle or Canvas arc of radius 5. Fill with paper for report, sighting, predicted, open, requested-dwell, offer and claim. Otherwise use current ink. Always print the semantic shape token in the key.

Polyline or moveTo and lineTo for each vertex. Stroke 1.5 px. Dash [5,3] on broken, predicted, open, reported and averted paths. Add an open chevron at directed endpoints. Draw paths first.

Use rect or strokeRect of size 18 centred on the anchor with a 2 px stroke and 2 px paper halo.

SVG text or Canvas fillText at 14 px. Output the same ordered labels and locators as HTML buttons. Scale the backing store by devicePixelRatio and invert the viewport transform before hit testing.

## Interaction

Step one key row with no wrap. Stop on manual focus, at end or on reduced motion. A nominal 750 ms per step is interface pacing only.

Filter access to receive, hear and read. Leave reports in the source strip.

Toggle a possible recipient as a dashed preview. No action or receipt count changes.

Recompute derived styles from immutable rows. Keep a hidden selection as a labelled outline. Reset clears lens and assumptions and restores focus by ID. Export the settled scene with key and active assumptions.

## Reference compiler

The [sidecar](testimony-graph.json) embeds the [Wave 4 schema](../diagrams/grammar-testimony-forks.json) under the original input discriminator transmission. Apply it to each example separately. Resolve refs against the new local citations. Validate every joint ID before calling this function. Compare its result with the same index in expectedScenes. The reference emits geometry and semantic styles. Rendering and lens changes follow the contracts above.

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
  const row = id => 72 + 132*d.carriers.findIndex(c=>c.id===id)
  for (const a of [...d.actions].sort((a,b)=>a.order-b.order)) {
    const x=120+136*(a.order-1), y=row(a.carrier)
    mark(a.id,x,y,a.kind,a.claim)
    mark(a.id+"-who",x,y+54,"actor",a.actor)
    const pts=[[x,y],[x,y+54]]
    path(a.id,["hear","read","receive"].includes(a.kind)?pts:pts.reverse(),a.kind)
    if (a.output) path(a.id+"-copy",[[x,y],[x+42,y],[x+42,row(a.output)]],"copy")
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

* **Joseph lives** · 8 marks. One explicit hearing coexists with disbelief.
* **First warbler** · 6 marks. The response changes the speaker without creating a copy of the incoming poem.
* **At the sacrifice** · 6 marks. The later speaker was the earlier listener.

## Primary witnesses

* [Douay-Rheims, GEN45](https://ebible.org/engDRA/GEN45.htm)
* [The Tale of Genji, chapter 23](https://www.genji-monogatari.com/en/volumes/volume_23/)
* [Ganguli, Mahabharata I](https://www.gutenberg.org/cache/epub/15474/pg15474.txt)

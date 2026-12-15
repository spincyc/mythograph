# Concordance · What survives a change of denominator?

Three small chapter corpora preserve the exact tokens behind the count. Inspect every hit and separate a measured zero from a missing row.

One token rule makes the examples comparable inside this transcription. It does not measure lexical equivalence across languages. An exact hash mismatch disables offset playback until the row is regenerated. Keep the denominator on screen after filtering.

## Coordinate and collision contract

Each column is 220 px. A 172 px strip starts at x = 80 + 220j and maps token k to the centre of bin k of N. Use y = 68 + 72i. The count mark sits at the left margin of each cell. Missing input has no row or denominator.

All coordinates are CSS pixels from the upper left. Scroll below the scene size. Keep the key in a separate pane with 32 px rows and width equal to maximum text advance plus 48 px. Draw only markers on the plot. The focused row owns the full label and locator. Each hit target is a 24 px square centred on its mark. Group intersecting squares into connected components. A hit on a member opens a chooser for that group in original key order. Tab follows key order. Keep x and y fixed during focus or filtering.

SVG circle or Canvas arc of radius 5. Fill with paper for report, sighting, predicted, open, requested-dwell, offer and claim. Otherwise use current ink. Always print the semantic shape token in the key.

Polyline or moveTo and lineTo for each vertex. Stroke 1.5 px. Dash [5,3] on broken, predicted, open, reported and averted paths. Add an open chevron at directed endpoints. Draw paths first.

Use rect or strokeRect of size 18 centred on the anchor with a 2 px stroke and 2 px paper halo.

SVG text or Canvas fillText at 14 px. Output the same ordered labels and locators as HTML buttons. Scale the backing store by devicePixelRatio and invert the viewport transform before hit testing.

## Interaction

Step one key row with no wrap. Stop on manual focus, at end or on reduced motion. A nominal 750 ms per step is interface pacing only.

Switch raw count to 1000 × count / N without moving ticks. Follow each token offset back into the row.

Merge day and days by set union of offsets within each row. Reuse original denominators and keep the two spelling keys in the inspector.

Recompute derived styles from immutable rows. Keep a hidden selection as a labelled outline. Reset clears lens and assumptions and restores focus by ID. Export the settled scene with key and active assumptions.

## Reference compiler

The [sidecar](motif-concordance.json) embeds the [Wave 4 schema](../diagrams/grammar-score-concordance.json) under the original input discriminator motif-concordance. Apply it to each example separately. Resolve refs against the new local citations. Validate every joint ID before calling this function. Compare its result with the same index in expectedScenes. The reference emits geometry and semantic styles. Rendering and lens changes follow the contracts above.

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
  const terms=unique(d.rows.flatMap(r=>r.positions.map(a=>a.term)))
  d.rows.forEach((r,i)=>{
    if (!(r.tokens>0)) throw Error("unavailable row")
    for (const a of r.positions) {
      const x=80+220*terms.indexOf(a.term), y=68+72*i, id=r.id+"-"+a.term
      mark(id,x-26,y,"count",a.term+" "+a.offsets.length+"/"+r.tokens)
      path(id,[[x,y],[x+172,y]],"strip")
      for (const k of a.offsets) {
        if(k<0 || k>=r.tokens) throw Error("offset")
        const pos=x+172*(k+0.5)/r.tokens
        mark(id+"-"+k,pos,y,"tick",r.locator+" / "+a.term+" / "+k)
        path(id+"-"+k,[[pos,y-9],[pos,y+9]],"tick")
      }
    }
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

* **Creation** · 43 marks. Check separate denominators for the two creation chapters.
* **Deluge** · 58 marks. A merge changes counts without moving the ark column.
* **Jonas** · 42 marks. A verified zero receives its own mark while the four text hashes remain distinct.

## Primary witnesses

* [Douay-Rheims, GEN01](https://ebible.org/engDRA/GEN01.htm)
* [Douay-Rheims, GEN02](https://ebible.org/engDRA/GEN02.htm)
* [Douay-Rheims, GEN07](https://ebible.org/engDRA/GEN07.htm)
* [Douay-Rheims, GEN08](https://ebible.org/engDRA/GEN08.htm)
* [Douay-Rheims, JON01](https://ebible.org/engDRA/JON01.htm)
* [Douay-Rheims, JON02](https://ebible.org/engDRA/JON02.htm)
* [Douay-Rheims, JON03](https://ebible.org/engDRA/JON03.htm)
* [Douay-Rheims, JON04](https://ebible.org/engDRA/JON04.htm)

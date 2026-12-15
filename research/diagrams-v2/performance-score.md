# Score · How many knocks, songs and shouts?

The printed direction and the reply can occur one line apart. A count made by a character may exceed the number of printed cues.

Attach unnumbered directions to the line immediately before them. At a printed song entry use the first sung line. A tie is a proposed relation to an earlier cue. Cassius’s tally has no unique third printed antecedent in this selection. Keep the number in his report.

## Coordinate and collision contract

Normalize line numbers to x = 80 through 880. The four staves have y = 76, 148, 220 and 292. A tie goes from the reporting cue to the source via a gutter at 340 + 16i. Preserve equal x for coincident cues.

All coordinates are CSS pixels from the upper left. Scroll below the scene size. Keep the key in a separate pane with 32 px rows and width equal to maximum text advance plus 48 px. Draw only markers on the plot. The focused row owns the full label and locator. Each hit target is a 24 px square centred on its mark. Group intersecting squares into connected components. A hit on a member opens a chooser for that group in original key order. Tab follows key order. Keep x and y fixed during focus or filtering.

SVG circle or Canvas arc of radius 5. Fill with paper for report, sighting, predicted, open, requested-dwell, offer and claim. Otherwise use current ink. Always print the semantic shape token in the key.

Polyline or moveTo and lineTo for each vertex. Stroke 1.5 px. Dash [5,3] on broken, predicted, open, reported and averted paths. Add an open chevron at directed endpoints. Draw paths first.

Use rect or strokeRect of size 18 centred on the anchor with a 2 px stroke and 2 px paper halo.

SVG text or Canvas fillText at 14 px. Output the same ordered labels and locators as HTML buttons. Scale the backing store by devicePixelRatio and invert the viewport transform before hit testing.

## Interaction

Step one key row with no wrap. Stop on manual focus, at end or on reduced motion. A nominal 750 ms per step is interface pacing only.

Solo directions, sung lines or reports. Across staves advancing a line must expose all ties.

Show unassigned reports as hypothetical sounds using hollow marks at their own line. Never synthesize tempo from line numbers.

Recompute derived styles from immutable rows. Keep a hidden selection as a labelled outline. Reset clears lens and assumptions and restores focus by ID. Export the settled scene with key and active assumptions.

## Reference compiler

The [sidecar](performance-score.json) embeds the [Wave 4 schema](../diagrams/grammar-score-concordance.json) under the original input discriminator acoustic-score. Apply it to each example separately. Resolve refs against the new local citations. Validate every joint ID before calling this function. Compare its result with the same index in expectedScenes. The reference emits geometry and semantic styles. Rendering and lens changes follow the contracts above.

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
  const lines=d.cues.map(c=>c.line), lo=Math.min(...lines)
  const scale=800/(Math.max(...lines)-lo || 1), p=new Map()
  d.cues.forEach((c,i)=>{
    const x=80+(c.line-lo)*scale
    const y=76+72*["music","ambient","imitation","report"].indexOf(c.lane)
    mark(c.id,x,y,c.kind,c.agent+" / "+c.sound)
    if (c.echoOf) {
      const [u,v]=p.get(c.echoOf), bend=340+i*16
      path(c.id,[[x,y],[x,bend],[u,bend],[u,v]],"echo")
    }
    p.set(c.id,[x,y])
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

* **Macbeth** · 10 marks. There are four knock directions despite verbal echoes.
* **Twelfth Night** · 4 marks. Two stanzas precede a catch. Maria’s response does not trigger another catch.
* **Julius Caesar** · 5 marks. Two cued clusters coexist with a report of three shouts.

## Primary witnesses

* [Macbeth · Folger](https://www.folger.edu/explore/shakespeares-works/macbeth/read/2/2/)
* [Twelfth Night · Folger](https://www.folger.edu/explore/shakespeares-works/twelfth-night/read/2/3/)
* [Julius Caesar · Folger](https://www.folger.edu/explore/shakespeares-works/julius-caesar/read/1/2/)

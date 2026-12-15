# Forks · Prediction, request and diverted plan

A city is warned, a family asks for time and a traveller changes course. Only one outcome in each example has an enacted edge.

Treat a prediction as the historical fact of an utterance, then type the occurrence it projects separately. At Ninive the narrated resolution answers the prediction. The rejected route from Greece differs again. What is enacted at this locator is the decision.

## Coordinate and collision contract

Breadth-first search assigns minimum edge distance j. Set x = 96 + 230j and y = 80 + 128k for within-column discovery rank k. Number transitions by source order. Route through a distinct gutter for each edge, with returns below the entire tree.

All coordinates are CSS pixels from the upper left. Scroll below the scene size. Keep the key in a separate pane with 32 px rows and width equal to maximum text advance plus 48 px. Draw only markers on the plot. The focused row owns the full label and locator. Each hit target is a 24 px square centred on its mark. Group intersecting squares into connected components. A hit on a member opens a chooser for that group in original key order. Tab follows key order. Keep x and y fixed during focus or filtering.

SVG circle or Canvas arc of radius 5. Fill with paper for report, sighting, predicted, open, requested-dwell, offer and claim. Otherwise use current ink. Always print the semantic shape token in the key.

Polyline or moveTo and lineTo for each vertex. Stroke 1.5 px. Dash [5,3] on broken, predicted, open, reported and averted paths. Add an open chevron at directed endpoints. Draw paths first.

Use rect or strokeRect of size 18 centred on the anchor with a 2 px stroke and 2 px paper halo.

SVG text or Canvas fillText at 14 px. Output the same ordered labels and locators as HTML buttons. Scale the backing store by devicePixelRatio and invert the viewport transform before hit testing.

## Interaction

Step one key row with no wrap. Stop on manual focus, at end or on reduced motion. A nominal 750 ms per step is interface pacing only.

Choose enacted only to mute predictions. Preserve the source utterance in the key.

Toggle the named guard to highlight the projected endpoint. Its original mode remains visible and no forecast joins the enacted path.

Recompute derived styles from immutable rows. Keep a hidden selection as a labelled outline. Reset clears lens and assumptions and restores focus by ID. Export the settled scene with key and active assumptions.

## Reference compiler

The [sidecar](fork-tree.json) embeds the [Wave 4 schema](../diagrams/grammar-testimony-forks.json) under the original input discriminator guarded-fork. Apply it to each example separately. Resolve refs against the new local citations. Validate every joint ID before calling this function. Compare its result with the same index in expectedScenes. The reference emits geometry and semantic styles. Rendering and lens changes follow the contracts above.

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
  const q=[d.start], depth=new Map([[d.start,0]])
  for (const id of q) for (const e of d.transitions)
    if(e.from===id && !depth.has(e.to)){depth.set(e.to,depth.get(id)+1); q.push(e.to)}
  if(q.length!==d.states.length) throw Error("unreachable state")
  const pts=new Map(), slots=[]
  for (const id of q) {
    const j=depth.get(id), k=slots[j] || 0
    slots[j]=k+1
    const p=[96+230*j,80+128*k]
    pts.set(id,p)
    mark(id,...p,"state",d.states.find(s=>s.id===id).label)
  }
  d.transitions.forEach((e,i)=>{
    const [x,y]=pts.get(e.from),[u,v]=pts.get(e.to)
    const mid=x+50+130*(i+1)/(d.transitions.length+1)
    const floor=80+128*Math.max(...slots)+i*40
    const line=u>x ? [[x,y],[mid,y],[mid,v],[u,v]]
       : [[x,y],[mid,y],[mid,floor],[u-36,floor],[u-36,v],[u,v]]
    path(e.id,line,e.mode)
    mark(e.id,mid,u>x ? (v+y)/2 : floor,e.mode,e.guard)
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

* **Jonas** · 5 marks. The warning survives the reprieve.
* **Rebecca** · 5 marks. No ten-day elapsed duration is generated.
* **Paul in Greece** · 5 marks. The proposed sea departure cannot appear as a completed voyage.

## Primary witnesses

* [Douay-Rheims, JON03](https://ebible.org/engDRA/JON03.htm)
* [Douay-Rheims, GEN24](https://ebible.org/engDRA/GEN24.htm)
* [Douay-Rheims, ACT20](https://ebible.org/engDRA/ACT20.htm)

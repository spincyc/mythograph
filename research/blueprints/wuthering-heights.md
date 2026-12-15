# Wuthering Heights · Reading the ledge

Compare Lockwood’s mistaken match with four marriages. Switch from his discovery of the ledge to the childhood it records and follow two conflicting accounts of the moor.

[Four inline sheets](wuthering-heights.json) · [Starter and locator conventions](../expansion-v3/wuthering-heights.md) · PG 768 · [G](https://www.gutenberg.org/files/768/768-h/768-h.htm)

## Reading the sheets

**Whose name is on the ledge?** In [III ¶4–10](https://www.gutenberg.org/files/768/768-h/768-h.htm), Lockwood sees three forms of Catherine’s name. His dream introduces a child at the window. The scene establishes what he reads and dreams. It leaves the child’s identity open.

**The two houses.** The Grange route shows successive appointments. The changed meeting place lies near the Heights in XXVI ¶1–4. The guide-stone marks the earlier plan. The tracks, grounds and room inset are inferred positions with no assigned mileage. Leave both fictional properties off a calibrated Yorkshire survey.

**Four marriages.** Compare the elder Catherine’s wedding at IX ¶125–126 with the younger Catherine’s changed style at XXVIII ¶11,36. The final plan for Hareton and the younger Catherine is prospective. Mr Earnshaw’s care of Heathcliff in IV ¶34–39 licenses a foster link. No biological parents are supplied for that child.

**The witness chain.** Select the two actions attached to Zillah’s account. Ellen relays the death of Linton to Lockwood. The boy’s account at XXXIV ¶69–71 and Ellen’s response at ¶72 stay disputed. The three headstones can be visited without resolving the sighting. Paragraphs follow the starter’s HTML counting convention.

## Two orders for one record

An inferred sequence of underlying episodes. The key belongs before Edgar’s death. Ellen’s later announcement of Heathcliff’s death is a separate speech act. The dream supplies no identity.

Switch from `sequence` to `pages`. **Escape** moves behind **Edgar dies**. The third preset, `thread`, isolates next generation.

| Passage rank | Story rank | Event | Witness |
|---:|---:|---|---|
| 1 | 11 | The inscription | I ¶1–11 |
| 2 | 12 | A mistaken match | II ¶44–52 |
| 3 | 13 | Three names | III ¶4–6 |
| 4 | 14 | A dream | III ¶26–33 |
| 5 | 15 | Nelly explains | IV ¶10–23 |
| 6 | 1 | The foundling | IV ¶35–39 |
| 7 | 2 | An incomplete hearing | IX ¶83–91 |
| 8 | 3 | Chapel wedding | IX ¶125–126 |
| 9 | 4 | Catherine born | XVI ¶1 |
| 10 | 5 | Her mother dies | XVI ¶1 |
| 11 | 6 | Sixteenth birthday | XXI ¶5–6 |
| 12 | 7 | Confinement | XXVII ¶1,39,51,67,81 |
| 13 | 9 | Edgar dies | XXVIII ¶30–36 |
| 14 | 8 | Escape | XXVIII ¶37 |
| 15 | 10 | Linton dies | XXX ¶1–16 |
| 16 | 16 | The quarrel | XXXI ¶12–18 |
| 17 | 19 | September return | XXXII ¶1–6 |
| 18 | 20 | Lockwood observes | XXXII ¶18–22 |
| 19 | 21 | Ellen reports | XXXII ¶33–35 |
| 20 | 17 | Learning to read | XXXII ¶76–86 |
| 21 | 18 | Heathcliff dies | XXXIV ¶63–68 |
| 22 | 22 | Three stones | XXXIV ¶83–84 |

## Compilation and checks

Each element in `sheets` is a complete v1 map. Preserve its local source indices. The map, genealogy, timeline and testimony thumbnails measure 2500, 3223, 1640, 2402 UTF-8 bytes respectively. Run from the repository root with Node.js and Python 3 on Linux.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/wuthering-heights.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/wuthering-heights.json'))['selfCheck'])"
```

The check reproduces 10 card rectangles from the renderer, reserves 28-unit squares for 4 union marks and requires eight units of clearance. The three presets verify label separation and event filters. The 7 analytical stops use centers of default scene hit regions. Fourteen mutations exercise layout, content, provenance and compiler failures. The coordinates describe the resting views. Inspect interactive reflow and alternate styles during integration.

# The Decameron · Who gets the last word?

Compare all ten rulers with the opening and closing tellers. Recover two pairs of rest days, separate the retreat from the tale worlds and reunite Griselda’s children.

[Four inline sheets](decameron.json) · [Starter and locator conventions](../expansion-v3/decameron.md) · Payne · PG 23700 and Rigg · PG 13102 · [payne](https://www.gutenberg.org/files/23700/23700-h/23700-h.htm) · [rigg](https://www.gutenberg.org/cache/epub/13102/pg13102-images.html#id00671)

## Reading the sheets

**When does the ruler also close the session?** Twice. Pampinea presides and speaks last on Day I. Dioneo does both on VII. His first-day tale occupies fourth place, before [the grant of his privilege](https://www.gutenberg.org/files/23700/23700-h/23700-h.htm#THE_TENTH_STORY). From II to X he closes nine times. The three staves sample the presiding ruler and two speakers per session. Their measure tracks cues, with no musical duration implied.

**The contested voice.** The [X.8 appointment](https://www.gutenberg.org/files/23700/23700-h/23700-h.htm#THE_EIGHTH_STORY10) names Fiammetta. The [X.9 retrospective](https://www.gutenberg.org/files/23700/23700-h/23700-h.htm#THE_NINTH_STORY10) and [Rigg](https://www.gutenberg.org/cache/epub/13102/pg13102-images.html#id00671) support Filomena. The score avoids settling this disputed eighth slot because it samples only the first and tenth.

**Two stages.** Keep the first palace apart from its Sunday successor. The upper map follows the company and compresses the later sessions. Below, separate tales inhabit adjacent cells for comparison. Only Torello’s extraordinary return joins Alexandria to Pavia.

**A single tale’s genealogy.** In [X.10](https://www.gutenberg.org/files/23700/23700-h/23700-h.htm#THE_TENTH_STORY10) Giannucolo keeps Griselda’s clothes. The children grow up with a kinswoman in Bologna. On pp. 521–523 Gualtieri’s pretended bride is revealed as his daughter. A second marital union would repeat the deception as fact.

## Two orders for one record

Tuesday assembly is slot zero. Two Friday and Saturday pairs intervene. Day VII and its closing return share slot nine. The text announces a pause before describing the evening return. No month or hour inferred.

Switch from `sequence` to `pages`. **Palace return** moves behind **Friday pause II**. The third preset, `thread`, isolates ten sessions.

| Passage rank | Day slot | Event | Witness |
|---:|---:|---|---|
| 1 | 0 | Assembly | I introduction, plague year and Tuesday |
| 2 | 1 | Pampinea | Day 1 opening assembly through tenth tale |
| 3 | 2 | Filomena | Day 2 opening assembly through tenth tale |
| 4 | 3 | Friday pause I | II close, Neifile’s Friday and Saturday arrangements. VII close confirms and repeats. |
| 5 | 4 | Saturday pause I | II close, Neifile’s Friday and Saturday arrangements. VII close confirms and repeats. |
| 6 | 5 | Neifile | Day 3 opening assembly through tenth tale |
| 7 | 6 | Filostrato | Day 4 opening assembly through tenth tale |
| 8 | 7 | Fiammetta | Day 5 opening assembly through tenth tale |
| 9 | 8 | Elisa | Day 6 opening assembly through tenth tale |
| 10 | 9 | Dioneo | Day 7 opening assembly through tenth tale |
| 11 | 10 | Friday pause II | II close, Neifile’s Friday and Saturday arrangements. VII close confirms and repeats. |
| 12 | 11 | Saturday pause II | II close, Neifile’s Friday and Saturday arrangements. VII close confirms and repeats. |
| 13 | 9 | Palace return | VII conclusion, before dancing |
| 14 | 12 | Lauretta | Day 8 opening assembly through tenth tale |
| 15 | 13 | Emilia | Day 9 opening assembly through tenth tale |
| 16 | 14 | Pamfilo | Day 10 opening assembly through tenth tale |
| 17 | 15 | Florence | X conclusion, departure proposal and final paragraph |

## Compilation and checks

Each element in `sheets` is a complete v1 map. Preserve its local source indices. The map, genealogy, timeline and score thumbnails measure 2809, 2567, 1453, 1704 UTF-8 bytes respectively. Run from the repository root with Node.js and Python 3 on Linux.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/decameron.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/decameron.json'))['selfCheck'])"
```

The check reproduces 7 card rectangles from the renderer, reserves 28-unit squares for 2 union marks and requires eight units of clearance. The three presets verify label separation and event filters. The 30 analytical stops use centers of default scene hit regions. Fourteen mutations exercise layout, content, provenance and compiler failures. The coordinates describe the resting views. Inspect interactive reflow and alternate styles during integration.

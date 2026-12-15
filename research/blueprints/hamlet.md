# Hamlet · A murder in three accounts

Place the stage, reported actions and inset drama in separate bays. A six-cue witness matrix tests how much of the orchard story the audience can corroborate.

Read the [edition](https://www.folger.edu/explore/shakespeares-works/hamlet/read/) alongside the [starter](../expansion/hamlet.md) and [four inline sheets](hamlet.json). The edition here is Shakespeare, Folger online edition. Spoilers follow.

## How to read the sheets

**Elsinore and its reports** · The left bay joins staged locations in scene order. The ship and orchard belong to reports. The rightmost bay isolates the players’ garden. A transit into the sea bay marks an omitted voyage and the return attaches to no known landing. England remains a destination in the commission.

**Royal households** · The two earlier rivals, Fortinbras and Hamlet, have sons bearing their names. Keep Gertrude’s marriages distinct. The Ghost’s asserted identity stays outside the descent graph.

**Five acts without a civil year** · The murder and commission substitution are plotted as reported past actions. The king’s fratricide admission in 3.3 belongs to the audience lane. Gertrude’s report and the gravediggers’ debate leave the circumstances of drowning open.

**Who knows what?** · Cells model access at each cue. A blank in the record cannot establish ignorance. The staged incident reproduces a device. The admission supports fratricide alone.

## A claim to test

Does the confession verify the Ghost’s identity and every detail of the death? Compare Folger 1.5.42, 3.2.287–296 and 3.3.42. The report, performance, reaction and speech have distinct witnesses. The Ghost’s identification remains disputed. The [editorial introduction](https://www.folger.edu/explore/shakespeares-works/hamlet/an-introduction-to-this-text/) describes how this edition combines textual witnesses.

| Reading order | Story band | Scene | Witness |
|---:|---:|---|---|
| 1 | 4 | On the platform | [Scene 1.1 · line 56](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-1.1.56) |
| 2 | 1 | Earlier compact | [Scene 1.1 · line 98](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-1.1.98) |
| 3 | 3 | Remarriage | [Scene 1.2 · line 12](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-1.2.12) |
| 4 | 5 | Summons | [Scene 1.4 · line 62](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-1.4.62) |
| 5 | 2 | Orchard murder | [Scene 1.5 · line 42](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-1.5.42) |
| 6 | 6 | Proposed test | [Scene 2.2 · line 634](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-2.2.634) |
| 7 | 7 | Staged poison | [Scene 3.2 · line 287](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-3.2.287) |
| 8 | 7 | Interruption | [Scene 3.2 · line 296](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-3.2.296) |
| 9 | 8 | Fratricide admitted | [Scene 3.3 · line 42](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-3.3.42) |
| 10 | 9 | Behind the arras | [Scene 3.4 · line 30](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-3.4.30) |
| 11 | 10 | Commission | [Scene 4.3 · line 74](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-4.3.74) |
| 12 | 11 | March | [Scene 4.4 · line 13](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-4.4.13) |
| 13 | 13 | Sea encounter | [Scene 4.6 · line 16](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-4.6.16) |
| 14 | 14 | Drowning reported | [Scene 4.7 · line 190](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-4.7.190) |
| 15 | 15 | Burial debate | [Scene 5.1 · line 1](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-5.1.1) |
| 16 | 12 | Orders replaced | [Scene 5.2 · line 53](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-5.2.53) |
| 17 | 16 | Queen’s warning | [Scene 5.2 · line 341](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-5.2.341) |
| 18 | 17 | Fortinbras claims | [Scene 5.2 · line 432](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-5.2.432) |

## Compilation and checks

The `sheets` array holds four complete version 1 map objects. Extract the maps without changing the zero-based source indices. On Linux with Node.js, run from the repository root.

```sh
node -e "const {sheets:maps}=require('./research/blueprints/hamlet.json'); console.log(JSON.stringify({version:1,maps}))" | node -e "console.log(require('./engine/spec').compile({spec:'/dev/stdin'}).worlds.map(w=>w.id))"
python3 -c "import json; exec(json.load(open('research/blueprints/hamlet.json'))['selfCheck'])"
```

The proof records 10 rendered card rectangles as ID, left, top, width and height. It checks separation between bands and between cards and union marks, reserving a 28-unit square at each union and eight units of clearance. Both timeline presets resolve all 18 events with disjoint label boxes. The 6 analytical stops use centers from the default `matrix` scene. These checks cover the resting layout, leaving responsive label placement and alternate reader views for visual review. The self-check also rejects 14 mutations and pins the full sheet content to catch editorial drift.

The four SVG thumbnails occupy 1573, 3359, 1770, 9989 bytes respectively. The matrix catalogue preview uses the top-left 720 × 490 window so the generated icon stays under 10,000 bytes. The plate itself retains the full 1400 × 960 grid.

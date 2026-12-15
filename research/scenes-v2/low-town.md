# Low Town | Warden’s district, his household and the years withheld

[Data and checks](low-town.json) · [Starting revision](https://github.com/spincyc/mythograph/tree/67f58d6ee95ba08b1ce0e0495e54bd465a8e7a0b) · [Daniel Polansky’s catalogue](https://www.danielpolansky.com/books)

**Begin at the Staggering Earl.** Adolphus talks about his pension while Adeline brings breakfast. In the next novel, a dispute over veterans’ benefits reaches their household. Keep the two moments linked. The opening scene gives the public dispute a face years before the reader encounters the protest.

## Three novels and a later return

| Order | Edition | What the reader can verify |
|---|---|---|
| 1 | [Low Town](https://www.penguinrandomhouse.com/books/209621/low-town-by-daniel-polansky/9780307743343/) / [The Straight Razor Cure](https://www.hachette.co.uk/titles/daniel-polansky/low-town-the-straight-razor-cure/9781444721331/) | The US publisher’s chapter-one excerpt supplies nine scene anchors. The [author explains the title change](https://houseofcrimeandmystery.blogspot.com/2011/09/review-of-low-town-interview-w-daniel.html?m=1). Search either name to open the same work. |
| 2 | [Tomorrow, the Killing](https://www.hachette.co.uk/titles/daniel-polansky/tomorrow-the-killing/9781444721386/) | The [signing synopsis](https://forbiddenplanet.com/events/2012/10/16/daniel-polansky-signing-tomorrow-killing/) identifies Rhaine and Roland. The [review](https://farbeyondreality.com/2012/10/19/tomorrow-the-killing-by-daniel-polansky/) supplies the father’s given name, the protest and the shifts into wartime and Black House service. |
| 3 | [She Who Waits](https://www.hachette.co.uk/titles/daniel-polansky/she-who-waits/9781444721430/) | Polansky [describes holding back Warden’s reason for leaving](https://fantasy-faction.com/2014/daniel-polansky-interview). A [review of the title](https://fantasy-hive.co.uk/2017/10/waits-daniel-polansky/) links it to Albertine and the death goddess. Give them distinct nodes. |
| Later novella | [The Soft Touch](https://www.grimdarkmagazine.com/exclusive-excerpt-the-soft-touch-low-town-3-5-by-daniel-polansky/) | Chapter one follows Geraldine and Wren through Low Town. The introduction places the story fifteen years later. Keep it out of the three-volume progress counter. |

No complete copyrighted novel was available for inspection. For novels two and three the 13 records locate plot claims in named sources. They carry no asserted chapter numbers, sequence within a chapter or token offsets. All relative years rely on secondary accounts. In particular, [Munro’s review](https://tomunro.blogspot.com/2014/12/the-low-town-series-dark-masterpiece.html) places three years between each pair of novels. If a reader chooses that projection, show years **0, 3, 6**, followed by **21** on the optional novella track. Publication dates remain on the edition cards.

## Three plates to build

1. **Walk the district.** In the US excerpt, block 3 describes traffic moving north and a market to the east. Blocks 17–20 put Mac one block beyond the Earl on an eastbound walk. The docks supply a direction. Block 28 reports activity across the canal through Mac, who stays at the wall. In blocks 32–35 the planned visit to Yancey breaks off in a shortcut. Preserve the three-day gap between the reported disappearance and discovery without merging the two alleys. The 100-unit board uses inferred positions. Null locations open margin cards. No bearing, travel time or street length should be calculated from the drawing.
2. **Move the disclosure, keep the event.** Put the breakfast scene and protest on the reading axis. Follow Adolphus and Warden back into the war, then follow Warden into service. The third novel revisits his exit and rise in the district. Keep both earlier than the first case. Leave Albertine’s precise position in that history open. The numbered anchor list organizes evidence, while the graph supplies the actual ordering constraints.
3. **Ask who raised Wren.** The second-volume review assigns adoption to the publican and his wife. [Grimdark Magazine](https://www.grimdarkmagazine.com/review-she-who-waits-by-daniel-polansky/) describes Warden as the father. Munro treats care as shared. Select each witness independently. The descriptions can reflect overlapping family roles. No legal parentage has been established. Contrast that uncertainty with the Montgomery father and siblings, whose relationships drive the second case.

## Replay

Run from the repository root. The offline pass checks structure, provenance boundaries and 13 targeted counterexamples. An optional pass verifies the normalized publisher excerpt and nine cues. A changed product page or excerpt needs review before renumbering blocks. The novella and secondary article citations were checked manually.

```sh
python3 -c 'import json;exec(json.load(open("research/scenes-v2/low-town.json"))["selfCheck"])'

mkdir -p .scratch/low-town
curl -fsSL 'https://www.penguinrandomhouse.com/books/209621/low-town-by-daniel-polansky/9780307743343/' -o .scratch/low-town/prh.html
LOW_TOWN_SAMPLE=.scratch/low-town/prh.html python3 -c 'import json;exec(json.load(open("research/scenes-v2/low-town.json"))["selfCheck"])'
```

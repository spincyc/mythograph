# Eight journeys inside the existing Bible tracks

Audit 165 live tracks and 1,585 stops. Eight episode routes add 124 stops keyed to 113 route verses. The reader can follow a household, a mantle or a choir through changes of company.

[Route data and executable check](bible-new-travels.json) · [Travel compiler](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/tools/bible.js#L194-L243) · [1899 text](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt)

## Start with the existing material

Every requested traveler already appears in the [seven travel files](https://github.com/spincyc/mythograph/tree/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/travels). Keep the long tracks intact. Offer the following as episode choices. A reader following a single character misses the division of a household on the road, the handover of a mantle, or the difference between an inspection and a procession.

| Episode | Existing IDs | Stops | Additional verse keys | Read for |
|---|---|---:|---:|---|
| Between the window and the end of pursuit | david | 23 | 7 | Follow changes of refuge. Regional pins identify a vicinity, never the precise cave or hilltop. End when Saul stops searching. |
| Two cross and one returns | elias, eliseus | 15 | 5 | Track the mantle from the field to the spring and beyond. The Jordan has no named ford. The outward and return crossings have different participants. |
| Down into the ship and out of the city | jonas | 9 | 4 | Tharsis is the intended destination. Keep it off the track. The three days in the fish and the three-day size of the city measure different things. |
| A night inspection and a public circuit | nehemias | 20 | 6 | The first loop returns by the valley gate. Later Nehemias follows the second choir. Keep micro-sites as ordered labels without invented street coordinates. |
| From the Jordan to the return of the families | judas-machabeus-first, judas-machabeus-second | 19 | 4 | Stay within 1 Machabees 5. The two mentions of Bosor remain separate occurrences. The ford and the plain opposite Bethsan have no precise pin. |
| Who travels on each leg? | ruth, noemi | 13 | 3 | Begin with Noemi’s household. Ruth joins the story in Moab. The road divides the party before the harvest reunites it with Bethlehem. |
| The chariot and the house | philip-evangelist | 11 | 4 | Acts calls the later host the evangelist and one of the seven. Deacon is an editorial label. Do not infer that Philip reached Gaza or travelled with the eunuch to Ethiopia. |
| From the upper room to the prison gate | peter, cornelius-messengers | 14 | 8 | The vision and the report in Acts 11 recall events. Do not replay them as a second coastal trip. The last destination in Acts 12 stays open. |

Additional keys are counted against the listed tracks, once per verse, irrespective of how many movements it contains. The audit checks every existing stop for a valid verse and a resolvable place or an explicit blank, plus stage boundaries and route IDs. It does not certify the historical accuracy of every pin.

## Reading the evidence

- Follow the two changes of direction at [4 Kings 2](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L9562). The searchers return to Eliseus at Jericho. Their three-day search adds no leg to his journey.
- Zoom out after the [torrent crossing](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L26674). In verse 45 whole families enter the account. Preserve the two occurrences of Bosor and the two passages over the Jordan. Leave the plain opposite Bethsan blank.
- The two appearances of Caesarea in Philip’s closing scenes represent an arrival and later hospitality. In [Acts 11](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L32026) Peter is relating his earlier vision. Sending him back to Joppe would add a spurious journey.
- Keep the barley harvest at the same place as the women’s arrival. The six measures returning from the barnfloor belong to a different trip.

## Integration and replay

Append only `routes` to the compiler input. Stages are one-based. Join `comparison` by route ID and its ordered `stopEvidence` by ordinal. Stable stop IDs disambiguate same-verse movements. Resolve every entry in `refs` through `verses` for the pinned line and full text. Coordinates are inherited longitude and latitude. The mapping of the narrative to those coordinates is editorial. For unplaced rows show the caption and interrupt the line. Never interpolate across a gap.

Run from the clone root with Node on PATH.

```sh
python3 -c 'import json; exec(json.load(open("research/bible-v2/bible-new-travels.json"))["selfCheck"])'
```

The check compiles all 173 tracks together and requires six corruptions to fail for their intended reasons, including closing the wrong gate and connecting Philip across the separation.

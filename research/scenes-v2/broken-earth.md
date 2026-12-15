# The Broken Earth | One life in three readings

[Chapter, Season and route data](broken-earth.json) · [Author’s framing](https://nkjemisin.com/writing/the-fifth-season/) · [Katz, illustration 5](https://etheses.bham.ac.uk/id/eprint/13395/12/Katz2023PhD.pdf#page=115)

**Start at the gate of Tirimo.** Essun has to decide who to become. In reading order we have just met a child being taken away. In life order the adult leaving town carries both the child’s training and a mother’s previous loss. Put a switch above the timeline to move between the two orders while keeping the selected scene fixed.

## Three lives on the page

| Live node | Chapters of The Fifth Season in life order | Reveal |
|---|---|---|
| damaya | 2, 6, 11, 17 | Schaffa, the broken hand, institutional discipline, the shaft and the new name |
| syenite | 4, 8, 9, 12, 14, 16, 19, 20, 22 | From the imposed pairing to a chosen household, then Corundum’s death |
| essun | 1, 3, 5, 7, 10, 13, 15, 18, 21, 23 | The search for Nassun brings the earlier lives back into the room |

Keep a separate margin for the prologue and interludes after 8 and 19. At [17](https://www.litcharts.com/lit/the-fifth-season/chapter-17-damaya-in-finality), join the first two tracks. [Interlude 2](https://www.litcharts.com/lit/the-fifth-season/interlude-2) changes the force of the second person. Let the reader suspect the third link. At [21](https://www.litcharts.com/lit/the-fifth-season/chapter-21-you-re-getting-the-band-back-together), Essun’s recognition of Binof in Tonkee supplies a test across the gap. Leave Tonkee outside the protagonist’s identity group. Reopen the prologue after 23 to identify Alabaster.

## Two journeys to one destination

Read the [second volume](https://miscellanyoffiction.com/summaries/the-obelisk-gate/) from Uche’s death again through Nassun. Mother and daughter synchronize remotely at the Gate. In [volume three](https://miscellanyoffiction.com/summaries/the-stone-sky/), place the vehimal journey beside the caravan’s desert crossing. At Corepoint, Nassun reads the record of Alabaster’s earlier stay. Hoa brings Essun’s party later. Stop Lerna’s marker in transit even though the live map includes the destination in his route.

The 25 legs select existing route stops in display order. Look up each stop by exact name in `data/broken-earth/places.json`. The shaft, waystation and road marks are schematic. Suppress the line from Meov to Tirimo across the missing years. The volume-two stairs route supplies geometry for the descent in chapter 18 of volume one. Keep the ancient Shattering, the present Rift and the final restoration distinct.

## Why the Seasons resist a regular scale

The [appendix guide](https://www.litcharts.com/lit/the-fifth-season/appendix-1-a-catalog-of-fifth-seasons-that-have-been-recorded) and [indexed catalogue](https://broken-earth.fandom.com/wiki/Fifth_Season) preserve twelve records. Plot approximate dates as open marks. Gaps between listed Imperial starts run **951, 136, 153, 480 and 392 years**. The guide’s rounded nine centuries before Teeth measures the danger of forgetting. The arithmetic measures spacing between entries in an incomplete record. For Fungus, show a six-month dimming beside a four-year food crisis. Keep the single dated entry at 602. Give Boiling a disputed classification badge because the north was spared.

## Verification boundary

No full novels or primary passages were available for this check. Jemisin’s synopsis provides the same-day premise. The 26 reading positions follow Katz, with secondary scene cues keyed to LitCharts chapter pages, indexed descriptions and the plot overview. Later chapters use recap sections. [Katz’s trilogy chart](https://etheses.bham.ac.uk/id/eprint/13395/12/Katz2023PhD.pdf#page=154) places Jija’s death in the third column, while the two recap boundaries favor the close of the second volume. The data retain both accounts and a separate discrepancy over Alabaster. No exact date of climatic recovery follows from the ending.

Run from the repository root to test the partition, chronology, visibility, source labels and local joins.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/scenes-v2/broken-earth.json"))["selfCheck"])'
```

# Twin Peaks | The house at the end of the road

[Viewing index, graph and checks](twin-peaks.json) · [Research baseline](https://github.com/spincyc/mythograph/tree/67f58d6ee95ba08b1ce0e0495e54bd465a8e7a0b) · Spoilers through Part 18

Pin the shoreline in the pilot. In Part 17, revisit the same patch of ground and let the body disappear from the second image. Keep the pilot visible. What happened to the investigation, to the people it brought together, and to the past that Laura herself experienced? The reader should be able to ask all three questions before opening the last door.

## Which episode is this?

Start with the US pilot. Follow the broadcast sequence, insert the 1992 film after the original finale and then watch *The Return*. This lets the film reopen a case the viewer has already seen from outside. The release index has 49 stops. Its 96 scene cues each identify a unit, setting, time lane and source. Within an episode, search by the action in the cue.

| Viewing rank | Screen work | Lookup rule |
|---|---|---|
| 1–8 | [Paramount+ season 1](https://www.paramountplus.com/shows/twin_peaks/episodes/1/) | The pilot occupies slot 1. The next seven installments also circulate as Episodes 1–7. |
| 9–30 | [Paramount+ season 2](https://www.paramountplus.com/shows/twin_peaks/episodes/2/) | The finale is S2 E22, overall TV slot 30, often called Episode 29. |
| 31 | [Criterion film edition](https://www.criterion.com/films/29237-twin-peaks-fire-walk-with-me) | *Fire Walk with Me*, 135 minutes. Keep the separately listed *Missing Pieces* out of the sequence. |
| 32–49 | [Paramount+ standalone revival](https://www.paramountplus.com/shows/twin-peaks-the-return/episodes/) | Select season 1 of the standalone listing. Part 18 is also series-wide S3 E18 and TV slot 48. |

Store the season and slot before searching titles. The [episode guide’s penultimate arc](https://en.wikipedia.org/wiki/List_of_Twin_Peaks_episodes#ep27) calls two installments *Variations on Relations* and *The Path to the Black Lodge*. Paramount+ currently displays *Variations and Revelations* and *The Path To The Black House*. Keep both labels at S2 E19–20. An alphabetical join loses the connection. Double bills also make broadcast dates unsafe as unique IDs.

**Evidence boundary.** The episode headings, platform numbering and Criterion edition details were checked directly. The dates and scenes use the secondary guides linked in the structured file. Each TV row supplies a fragment to append to the guide URL. The film scenes resolve to the [Deer Meadow prologue](https://en.wikipedia.org/wiki/Twin_Peaks:_Fire_Walk_with_Me#Deer_Meadow_Prologue) or [Laura’s final week](https://en.wikipedia.org/wiki/Twin_Peaks:_Fire_Walk_with_Me#The_Last_Seven_Days_of_Laura_Palmer). No licensed video, screenplay, subtitles, frame counts or playback times were inspected. These are scene leads for editorial review. The international pilot ending, books and supplemental footage remain outside this edition.

## Four ways to move through time

* **Viewing order** follows what the audience learns. Pair the whisper in S1 E3 with the recovered words in S2 E9 and the echo at the close of Part 18.
* **Case order** follows only supported sequences. The [Part 8 account](https://en.wikipedia.org/wiki/Twin_Peaks_season_3#ep38) reaches New Mexico in 1945 and 1956. Neither year dates the entire episode. The [contemporary review](https://www.theguardian.com/tv-and-radio/2017/jun/26/twin-peaks-recap-episode-eight-the-most-mind-melting-majestic-outing-yet) treats the girl’s identity as an open question. Leave her unnamed here.
* **Shoreline comparison** keeps the original discovery, the revised image and the later loss of contact on separate strands. The [two-part finale](https://www.theguardian.com/tv-and-radio/2017/sep/04/twin-peaks-finale-recap-something-very-special-happened-here) leaves Sarah’s attack on the photograph difficult to place. Keep that image available in an undated lane.
* **Calendar hypotheses** expose two incompatible readings. Counting the promised 25 years from the fictional 1989 points to [2014](https://bluerosearchive.com/series/return/part-01-my-log-has-a-message-for-you/). A [fall 2016 reconstruction](https://25yearslatersite.com/tv/features/ten-days-in-the-fall-dale-coopers-season-three-timeline/) uses a different starting assumption and a reading of calendar clues. Neither is selected initially. The house at the end of the trip stays undated under either setting.

## Build three plates

| Plate | Start with | What to test |
|---|---|---|
| Forks | Freeze the pilot’s shoreline beside the [Part 17 replay](https://en.wikipedia.org/wiki/Twin_Peaks_season_3#ep47). | A change to one image must preserve the other. Keep the final house in its own spatial record. |
| Testimony | Follow Annie’s message in Laura’s dream to [the recovered pages](https://en.wikipedia.org/wiki/Twin_Peaks_season_3#ep37). | A matching message connects two scenes. The physical path of every missing leaf remains unknown. Keep the earlier page from the Tremond address separate. |
| Ledger | Track the Vegas household, the hotel key and the wedding band. | The first Dougie dissolves. Dale occupies a role. Another Dougie goes home. A property transfer cannot merge their identities. |

The 39 schematic locations use a 1200 × 800 canvas. The 20 links include cuts, comparisons and inferred passages. Draw ordinary travel as a line, replay as paired outlines and broken continuity as a gap. Keep distance calculations disabled. The 430 miles belong to the crossing scene alone.

The relationship graph contains 44 nodes and 47 typed edges. Try navigating from Maddy to Laura by cousinhood and again by impersonation. Then compare Carrie in Odessa. Her resemblance gives a weaker connection. Likewise the names on the motel note do not establish that Richard is Richard Horne. Keep all six identity groups expandable and retain the human roles in Laura’s story when highlighting BOB.

## Replay

Run from the repository root with Python assertions enabled.

```sh
python3 -c 'import json;exec(json.load(open("research/scenes-v2/twin-peaks.json"))["selfCheck"])'
```

The offline test checks the reviewed index and payload, then requires 13 mutations to fail for their expected reasons. Examples include consuming a TV slot for the film, silently selecting a year, granting a guide primary status and identifying the second Dougie with the first. Changing an online listing requires a fresh source review.

# Two orders, five plots and a chapter inversion

The 222 events on the five narrative warps have explicit reading positions. Chapter 13 of The Fifth Season precedes chapter 12 on one of those axes. Swap the two order values and retain both story positions.

| Sheet | Events | Adjacent reversals | Inverted pairs | Coordinate ties |
|---|---:|---:|---:|---:|
| [little-big-timeline](../../data/little-big-timeline/geography.json) | 41 | 8 | 79 | 0 |
| [broken-earth-timeline](../../data/broken-earth-timeline/geography.json) | 40 | 11 | 194 | 1 |
| [odyssey-timeline](../../data/odyssey-timeline/geography.json) | 46 | 7 | 238 | 0 |
| [zafon-timeline](../../data/zafon-timeline/geography.json) | 47 | 10 | 273 | 1 |
| [border-trilogy-timeline](../../data/border-trilogy-timeline/geography.json) | 48 | 3 | 279 | 0 |

## A reproducible correction

In the Orbit edition the Syenite chapter at the harbor comes before the travelers chapter. The [contents](https://openlibrary.org/books/OL25941433M/The_Fifth_Season), [Katz’s structural reading](https://etheses.bham.ac.uk/id/eprint/13395/12/Katz2023PhD.pdf#page=115) and guides to [12](https://www.supersummary.com/the-fifth-season/chapters-9-13/) and [13](https://www.litcharts.com/lit/the-fifth-season/chapter-13-you-re-on-the-trail) independently constrain the display. Set `be-harbor.order` to 46.5 and `be-hoa-tonkee.order` to 50 if their old values still match. Their story positions stay at 248 and 358. The chapter assignment is corroborated through the contents and secondary accounts. The [author interview](https://writingexcuses.com/19-46-an-interview-on-structure-with-n-k-jemisin/) explains why those changes of viewpoint can rhyme without implying simultaneity.

## Reading tests

* [Little, Big I.1](https://littlebig25.com/LB25bk1ch1.pdf) opens on a walk before returning to the meeting. Preserve the absent map label for Edgewood as a clue about the map Smoky holds.
* In [Odyssey XI](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap11) the listeners interrupt a retrospective. Keep that interruption selectable when hiding frame events.
* Daniel’s [inspection of the imprint](https://www.penguinrandomhouse.com/articles/the-shadow-of-the-wind-excerpt/) yields June 1936. The memory of his parents meeting in 1932 follows it in print. Store one date on an edition and the other on an encounter.
* Use [collected volume order](https://www.penguinrandomhouse.com/books/110486/the-border-trilogy-by-cormac-mccarthy/9780375407932/) for the Border Trilogy. The existing placement of Billy’s wolf before the funeral is a separate story-axis decision.

The JSON reproduces the baseline before the correction. An inverted pair measures displacement within this selection. It cannot count distinct flashbacks, elapsed years or separate witnesses. Equal story values stay grouped until evidence resolves them.

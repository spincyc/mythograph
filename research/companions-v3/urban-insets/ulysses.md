# Ulysses | Two numbers for Davy Byrne’s

Bloom backs out of the Burton, turns toward Grafton Street and enters Davy Byrne’s. His direction matters. On the Duke Street page of the 1904 directory the Burton occupies 18 and David Byrne trades at 21, past Upper Duke Lane. The retrospective account in *Ithaca* instead gives 14. At the inset scale, choosing which number to draw changes the walk.

[Inset controls and executable checks](ulysses.json) · 25 controls · 22 direct directory checks · 18 live crosswalks · 12 route legs

## Read the two witnesses together

Line numbers count every line of the [Gutenberg text](https://www.gutenberg.org/cache/epub/4300/pg4300.txt). The directory references below give printed page, PDF page and column, counted from the left in [Thom’s 1904, part 3](https://riverrun.org.uk/tools/1904_Thoms_Part_3_1399-2259.pdf.zip). I checked the page images after searching the OCR. The [scan catalogue](https://riverrun.org.uk/joycetools.html) describes the copy and the limits of OCR.

| Place | Joyce, PG lines | Thom’s, print / PDF / column | Reader-facing decision |
|---|---|---|---|
| 7 Eccles Street | 28120–23 | 1482 / 84 / 1 | Vacant between Rose Smith at 6 and R. Woods at 8. Mark the fictional home on the historical site. A separate [Joyce Project note](https://www.joyceproject.com/notes/1U-bJZUBeQi-aLQfd6-b) reports the vacancy. |
| Westland Row | 3274–76, 3309–31 | 1618 / 220 / 1 and 1619 / 221 / 1 | Cross from the tea shop at 6 to the postal counter at 49–50. Clicking the railway station must not collect the letter. |
| Duke Street | 8026, 8098, 8135, 28460–62 | 1480 / 82 / 2 | Keep the directory location at 21. Show 14 in the *Ithaca* reading with Ellen Temple’s directory entry beside it. [Gunn and Hart, PDF 121](https://riverrun.org.uk/JJD2.pdf#page=121) suggest a possible transcription slip. The cause is uncertain. |
| Kildare Street | 8744–55, 29338–41 | 1524 / 126 / 1 | The library falls under Leinster House. The scan places the training college at 10–11. Retain Joyce’s 10 and attribute 9 specifically to [Gunn and Hart, PDF 141](https://riverrun.org.uk/JJD2.pdf#page=141). |
| Holles Street | 19876–79, 29340 | 1519 / 121 / 2 | The maternity hospital at 29–31 agrees in both sources. Keep it as a positive control next to the library discrepancy. |

The year on the cover is important. The nominal address cutoff was 25 October 1903, with omissions and stale entries possible, as discussed in [Applied Thomism, PDF 17](https://riverrun.org.uk/JJD2.pdf#page=17). The live sheet’s June 1904 date sets the story. It cannot date each business listing. No 1905 collation is claimed here.

## Build the inset

Use the supplied local projection for the central panel. Its origin is 53.348° N, 6.257° W, at (1300, 1400). One panel unit represents roughly one metre. The live coordinates in each crosswalk transfer selections only. Expand the shared GPO and Pillar anchor into two distinct marks. Preserve the [GeoNames Ireland](https://download.geonames.org/export/dump/IE.zip) attribution for nine modern reference points. The six other published coordinates and ten scaled estimates carry their own URLs.

Two close views use the marker positions and scale bars in Gunn and Hart’s [Westland Row map](https://riverrun.org.uk/JJD2.pdf#page=39) and [lunchtime map](https://riverrun.org.uk/JJD2.pdf#page=48). The JSON retains the pixel readings, anchor choices and scale estimates. Treat the radii as editorial allowances for map reading, frontage and changed footprints. They are not surveyed confidence intervals. The short tea-shop crossing and lunch reversal are supported by narrative order and the street lists even where circles overlap. Draw the walk to the church as a gap between selected stops. The intervening detour makes a straight path misleading. In episode 16, keep the approach to the station distinct from boarding a train.

## Replay

Run from the repository root. Set `MYTHOGRAPH_URBAN_DIR` to a directory containing the raw `4300.txt` and extracted `IE.txt` for byte, passage and coordinate checks. The directory and guide PDF digests identify the inspected witnesses. Page interpretation remains a manual check.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/companions-v3/urban-insets/ulysses.json"))["selfCheck"])'
```

# Dante’s moving sky and the voices of the Comedy

[Concordance and checks](divine-comedy.json) · [Atlas baseline](https://github.com/spincyc/mythograph/tree/8e5e1ccf4c69729922f7f3328c3ff97ae81150cf) · [Italian, PG 1000](https://www.gutenberg.org/cache/epub/1000/pg1000.txt) · [Longfellow, PG 1004](https://www.gutenberg.org/cache/epub/1004/pg1004.txt)

Begin at **Inferno XXXIV.94–118**. Dante asks how the sun got from evening to morning in so little time. Virgil answers with a change of hemisphere. Keep the selection on the same instant and rotate the highlighted dial from Jerusalem to the mountain. A travel counter that adds twelve hours here would count the change of viewpoint as walking time.

## Read two texts together

The 29 October 2024 plain-text files include tables of contents and different end matter. The concordance numbers physical lines from one, including blanks. It counts poetic lines from one again in every canto. The 100 rows cover the poem from the wood to the last stars.

| Canticle | Cantos | Verse positions | Italian file lines | English file lines | Encounters | Speech cues | Time cues |
|---|---:|---:|---:|---:|---:|---:|---:|
| Inferno | 34 | 4,720 | 152–6,697 | 254–6,766 | 260 | 427 | 37 |
| Purgatorio | 33 | 4,755 | 6,711–13,295 | 6,779–13,340 | 159 | 368 | 84 |
| Paradiso | 33 | 4,758 | 13,309–19,897 | 13,353–19,909 | 180 | 195 | 78 |

Each `cantos` row has inclusive `en` and `it` endpoints. From either first verse line, advance by `v − 1 + floor((v − 1) / 3)` physical lines for local verse `v`. The blank after each tercet makes the two grids reversible. Use these positions to open the corresponding tercets. A translator can move a word or a name across the line break.

**Watch Arnaut.** In Purgatorio XXVI.140–147 the speaker switches to Occitan. The two editions have different spellings. Longfellow prints the passage beginning at line 11888 and the last verse of the canto at 11899, then gives an English gloss at 11901–11908. Link that note to `pur-26-s11`. Counting it twice creates eight spurious verses.

## Step through the voices

Select `inf-07-s04` and advance once. The speaker changes from a prodigal to a hoarder while the line stays at 1428. Keep both occurrence IDs and preserve array order when sorting by verse. At Purgatorio XXX, listen for Beatrice addressing Dante after Virgil’s departure. The absent guide’s name inside the address gives him no new turn. In Paradiso XXXIII Bernard’s prayer opens the canto and Dante narrates the final vision.

* The **599 encounter records** include recurring guides, anonymous groups, monsters, dreams and appearances reported through others. A collective receives a label when the poem supplies no individual inventory. Returning figures also appear through their speeches. The count cannot serve as a population of distinct souls.
* **990 voice cues** index direct speech, singing, inscriptions, resumptions and selected marked reports or inner voices. Intervening narration has no inherited speaker. The register follows the scene’s voices. It does not separately catalogue every quotation embedded in a story or every voice imagined in a simile.
* `quoteAudit` exposes all 1,050 English verse lines containing an opening double quotation mark. Of these, 891 carry a cue on the same line. The other 159 are listed for inspection, including continuations across reporting clauses, comparisons and imagined replies. For example, line 340 continues the address begun on 339. Conversely Arnaut’s speech uses a different mark. Punctuation alone cannot determine who speaks.
* The exact line is primary evidence. Attribution can depend on an editorial heading, a later self-identification or an inferred identity. Preserve the unnamed advocate in Paradiso X.119 and display [Orosius as a disputed proposal](https://resources.warburg.sas.ac.uk/pdf/enb1600b2447548.pdf#page=133). The occurrence IDs leave room for other readings.

## Reconstruct the clocks

Join each row’s `window` to one of 28 scene intervals. Endpoints are `[model day, local minutes since midnight]`. Adjacent intervals can overlap when a transition is uncertain. The 199 time cues include recollections, similes, prophecies and passages about the heavens. Only 39 have separate calibration records and 15 of these offer a numerical model. Missing hours stay null. A day count, a planet’s name or a canto number alone cannot supply one.

Use the [Princeton commentary on Inferno XXI.112–114](https://dante.princeton.edu/cgi-bin/dante/DispCommentByTitOrId.pl?EDIT=1&INP_ID=241964) to switch between **8 April** and **25 March 1300** as day zero. The first matches the [live timeline](../../data/divine-comedy-timeline/geography.json). Malacoda gives a five-hour difference and 1,266 years. With noon as the anniversary hour, the next morning’s reading is 07:00. The 40 linked live events use editorial layout coordinates. A jump of 100 layout units across the hemisphere band carries no fixed duration.

The four horizon model uses ideal quarter-turns east from Jerusalem. Add four minutes per degree and wrap at 1,440 minutes. These are poetic coordinates. A modern longitude lookup would change the model.

| Calibration | Jerusalem | Ganges | Mountain | Cádiz |
|---|---:|---:|---:|---:|
| Inferno XXXIV, middle tierce after crossing | 19:30 | 01:30 | 07:30 | 13:30 |
| Purgatorio II.1–9, dawn | 18:00 | 00:00 | 06:00 | 12:00 |
| Purgatorio IV.136–139, meridian | 00:00 | 06:00 | 12:00 | 18:00 |
| Purgatorio XXVII.1–6, sunset | 06:00 | 12:00 | 18:00 | 00:00 |

The [second canto commentary](https://dantelab.dartmouth.edu/reader?reader%5Bcantica%5D=2&reader%5Bcanto%5D=2) supplies the otherwise unspoken western noon. Keep the Ebro in XXVII and Morocco in IV where they occur. The [western dial also appears as Gibraltar](https://danteworlds.laits.utexas.edu/purgatory/01antepurgatory.html). In XXVII.4, Italian line 11869 uses *nona* where English line 11920 gives noon. Keep both readings available beside the [four-position calculation](https://dantelab.dartmouth.edu/reader?reader%5Bcantica%5D=2&reader%5Bcanto%5D=27).

For the Moon, follow Inferno XX.124–129 and XXIX.10–12, then Purgatorio X.13–16 and XVIII.76–81. Roundness recalled, the position underfoot, the waning disk setting and a late moon near midnight are distinct observations. Avoid forcing [the disputed dawn in Purgatorio IX](https://www.academia.edu/179855420/The_Divinatory_Comedy_Geomancy_in_Dantes_Purgatorio) into an exact lunar phase. For the zodiac, compare the apparent motion from Pisces to the Taurus and Scorpio meridians with the **conditional** Gemini in Purgatorio IV. The traveller enters Gemini in Paradiso XXII. The second look back in XXVII closes a [relative arc of roughly six hours](https://dante.princeton.edu/cgi-bin/dante/DispCommentByTitOrId.pl?INP_ID=254557&SMALL=0). Keep its absolute start open. Leave the Empyrean undated.

## Replay from the repository root

The offline check validates the ranges, paired locators, atlas links, clocks, occurrence order and revision digest. Twelve targeted mutations must fail. The second pass checks both full-file hashes, every nonblank verse slot and the English quotation register. Supply unmodified cache downloads, preserving line endings. If a hash changes, review the edition before remapping.

```sh
python3 -c 'import json; exec(json.load(open("research/scenes-v2/divine-comedy.json"))["selfCheck"])'

mkdir -p .scratch/dante
for id in 1000 1004
do
  curl -fsSL "https://www.gutenberg.org/cache/epub/$id/pg$id.txt" -o ".scratch/dante/$id.txt"
done
DANTE_TEXTS=.scratch/dante python3 -c 'import json; exec(json.load(open("research/scenes-v2/divine-comedy.json"))["selfCheck"])'
```

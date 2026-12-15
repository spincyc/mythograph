# The Pillow Book | A calendar of gates and visits

[Evidence and Python replay](pillow-book.json)

A comb can fall inside the carriage at the Middle Gate. At Narimasa’s house the carriage itself stays outside. The inconvenience gives the reader a way into the court calendar. Who travels when, who arrives under cover, and who is made visible?

## Reading limits

Sei Shōnagon in Arthur Waley’s 1928 selection, including his framing and endnotes. Direct evidence covers the English extracts. Calendar attributions by the translator remain secondary. No Japanese manuscript sequence or complete numbered text is implied.

* [**P**](https://www.gutenberg.org/cache/epub/76016/pg76016.txt) · The Pillow-Book of Sei Shōnagon · London, George Allen & Unwin, 1928. Waley discusses his extracts at L2744–49. [Catalogue](https://www.gutenberg.org/ebooks/76016) · Public domain in the US per Gutenberg.

Preserve the month numbers in the translation. A fifth month must never be exported as May. Year, month and day have separate authorities. The route from the Palace to the sound of the cuckoos occurs in a reminiscence. The editor’s 995 comes from note 18. His 998 for the visit to Narimasa sits alongside potentially conflicting details in his later account of the birth. Neither has been independently dated.

## The bird and the bridge

On the fifth day someone suggests a bridge behind Kamo Shrine. Even the sound is in dispute. Another voice says it belongs to a cricket. The scene in which hearing becomes unmistakable is the stop at Akinobu’s house. Preserve the bridge as a suggestion. Nothing in the selected passage requires a completed visit to it.

The road reminds the party of the Kamo festival, which Waley places in month four. Keep that association as a link between months. On the return the women are embarrassed again, this time about their lack of a poem. The Captain’s note arrives while they struggle to write. A link from flowers on a carriage to flowers on a sheet of paper shows how a journey becomes a subject for court exchange.

### Anchor list

Key | Source and location | Evidence | Reading
---|---|---|---
about | P · editor · L594–594 | secondary | Waley tentatively places the next recollection around 986.
horses | P · White Horses · L597–609 | primary | Girls ride to see the White Horses on day seven of month one. The gate jolts the coach.
bridge | P · excursion · L665–673 | primary | The group considers a bridge behind the shrine. The bird identification is questioned.
outing | P · excursion · L672–688 | primary | The party sets out on day five. A Northern Gate pickup is suggested. The party stops by competitions.
house | P · excursion · L688–696 | primary | The road recalls the festival. The women stop and hear cuckoos.
branch | P · excursion · L717–737 | primary | Flowers decorate the carriage. The Captain runs after the departing party.
report | P · excursion · L761–780 | primary | Back at court the Empress asks for poems. A note arrives with a flowering spray.
address | P · editor · L1200–1200 | secondary | The next section is assigned to month two of 999.
absence | P · leave · L1203–1225 | primary | Norimitsu reports Tadanobu’s attempts to learn the writer’s address.
pools | P · preferences · L2282–2294 | primary | Month five also calls up the scent of a plant on a turning wheel.
tests | P · observances · L2299–2304 | primary | The narrator admits uncertainty about the Tests of month two.
arrival | P · editor · L2495–2497 | secondary | Waley sets a visit for the second confinement in month eight of 998.
gates | P · arrival · L2498–2509 | primary | The litter enters by the east gate. The ladies walk from the smaller north gate.
birth | P · editor · L2611–2616 | secondary | The birth is followed by a reference to the next year as 1000.
year | P · note 18 · L3104–3104 | secondary | The year attached to the start of the fifth month is 995.
festival | P · note 20 · L3109–3109 | secondary | The festival belongs to month four.

**Disputed reading.** Does the editor’s chronology give an exact Western date for the visit to Narimasa’s? Show Waley’s 998 with a warning. The later wording suggests 999 for the birth. Keep the latter as an inference and avoid repairing either date.

## Three proposed plates

1. **Two calendars** (timeline). Sort by the months of the court year or by printed line. Leave undated observations in their own lane.
2. **Hearing the bird** (itinerary). Show proposed and actual stops separately, attaching the festival comparison as a marginal note.
3. **Which gate?** (matrix). Cross riders and conveyances with the gates. Label the north gate at Narimasa’s separately from the Palace gate.

## Replay

From the repository root, run the embedded Python in a trusted checkout.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v7/pillow-book.json"))["selfCheck"])'
```

The offline control checks the recorded evidence, joins and narrative constraints, then rejects 12 altered inputs. The digest checks for drift after the content tests. A digest failure alone cannot count as a rejected mutation. Gutenberg line ranges count from one including the header and blanks. To check the source bytes and each passage, set MYTHOGRAPH_TEXTS to a directory containing pg76016.txt. The file digest uses the original bytes. Passage digests use UTF-8 lines joined by LF with no final separator.

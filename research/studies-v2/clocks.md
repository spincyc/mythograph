# Clocks That Disagree

A reader can know exactly how late a bell is while remaining unsure of the hour. Five works ask what a clock reading leaves out, from a Dublin appointment to the last seconds of a London wager.

[Data and checks](clocks.json) · [Baseline 231b1efc6df4ba946885b3853372a84315ce9015](https://github.com/spincyc/mythograph/tree/231b1efc6df4ba946885b3853372a84315ce9015)

## The answer that refuses a minute

A man asks the time in Dublin. The reply gets him past three o’clock and leaves him there. Conmee’s watch, earlier in the episode, had supplied the missing precision. A reader might fill the space between them by pacing out the intervening pages. Yet the same mechanical display seems to intrude into two sections. Turn from the first six to the second. If this is a replay, the page has advanced while the action has gone back. Dunne’s telephone conversation gives a sharp four o’clock, but the person expected at the Ormond has yet to keep that appointment.

Use `clocks-threshold` with `u-watch`, `u-bound`, `u-date`, `u-plan`, `u-repeat`.

## Two minutes without an hour

A second clock in Westminster comes in late. Those two minutes give Clarissa time to imagine a life across the street. When another clock interrupts her meditation, the day’s practical demands return. Keep the interval and hide the numbers on both faces. Then bring back the prior scene of Richard entering with flowers. It becomes easy to place the half hour after three. This is a plausible reading with an extra premise. That evening the neighbour appears again. Three counted beats lead into continued striking. Completing the count would silence the very interruption that brought Clarissa back to the party.

Use `clocks-threshold` with `w-three`, `w-half`, `w-lag`, `w-model`, `w-open`, `w-label`.

## The hours on the page

A later editorial voice offers a timetable for Adso’s abbey. Readers can consult its estimates in advance, an advantage that becomes doubtful on the sixth day when Adso cannot tell if the prescribed hour has arrived. Try reading the headings as a table of appointments. Day III stretches a single heading across two offices. On Day VII one word serves twice, first for the encounter with Jorge and then for the fire. Its repetition measures a change of scene. The length of that change remains unavailable.

Use `clocks-hours` with `e-hours`, `e-span`, `e-doubt`, `e-first`, `e-second`.

## The watch as a passenger

In Winden the pocket watch travels with an infant. Sorting the two sightings by year puts the handover before the removal. Keep the arrow visible as the cards exchange places. The years on the cards tell us where custody changed. The face of the watch supplies no duration for the journey. A different separation matters in the cave. A year in an instruction, a year assigned to its execution and a year chosen by the atlas have different speakers. Let the disagreement stand where the evidence stops.

Use `clocks-watch` with `d-take`, `d-give`, `d-delta`, `d-order`, `d-act`, `d-dispute`, `v-watch`, `v-gain`.

## A door in the last minute

Passepartout’s watch offers a neat demonstration of what the dial leaves out. Half a turn around the globe already lets the hands agree across a twelve-hour difference. Complete the circuit and the missing information becomes a whole day. In London the station clocks have told Fogg enough to make him miserable. At 20:50, with the wrong date, he thinks himself five minutes late. Correcting the date leaves almost a day. Aouda’s proposal sends Passepartout to the minister and exposes the mistake. The reader still needs the club door. Its opening sets the earliest visible boundary for Fogg’s appearance, and the narrator gives us just enough to see him inside before the minute ends.

Use `clocks-deadline` with `v-entry`, `v-station`, `v-stake`, `v-door`, `v-gain`, `v-margin`.

## Passage exhibits

Count Joyce’s HTML paragraphs from one after each asterism, including verse and excluding separators. Count Towle’s raw lines from one with the file header. Earlier passage indexes and live targets are linked by JSON Pointer in the paired data. Minute numbers run from local midnight.

| Key | Evidence | Locator | Exhibit |
|---|---|---|---|
| u-watch | primary | [10 §1 ¶1](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap10) | Conmee checks his watch. |
| u-date | primary | [10 §7 ¶5](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap10) | Dunne types a calendar date. |
| u-plan | primary | [10 §7 ¶11](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap10) | Dunne relays Lenehan’s plan for the Ormond. |
| u-bound | primary | [10 §9 ¶¶24–26](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap10) | M’Coy consults O’Neill’s clock and gives a strict lower bound. |
| u-repeat | inferred | [10 §7 ¶3 and §9 ¶¶3, 9](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap10) | The two sixes may repeat one trial of a device. Four belongs to another trial. |
| w-three | primary | [Harcourt p. 178](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_192) | Richard enters as the clock strikes three. |
| w-half | primary | [Harcourt pp. 191–192](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_192) | Clarissa watches the neighbour as Big Ben marks a half hour. |
| w-lag | primary | [Harcourt pp. 193–194](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_192) | Another clock interrupts two minutes later. |
| w-model | inferred | [Harcourt pp. 178, 192–194](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_192) | Assume the next half hour after Richard’s arrival. Then the two signals can be placed at 15:30 and 15:32. |
| w-open | primary | [Harcourt pp. 283–284](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_192) | Clarissa counts three strokes. The striking continues as the neighbour goes to bed. |
| w-label | inferred | [Harcourt pp. 283–284 compared to cue clarissa-midnight](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_192) | The live score names midnight. Keep that reading in an interpretation layer. |
| e-hours | primary | [Note, PDF p. 5, Lauds and Prime](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf) | The editorial Note estimates Lauds between five and six and Prime around seven thirty. |
| e-span | primary | [Day III, From Lauds to Prime, PDF pp. 93–94](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf) | One section crosses two named offices. |
| e-doubt | primary | [Day VI, Lauds, opening questions, PDF p. 216](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf) | Adso questions whether the rubric matches the moment. |
| e-first | primary | [Contents, PDF p. 1 and Day VII, first Night](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf) | The first Night opens the confrontation with Jorge. |
| e-second | primary | [Contents, PDF p. 1 and Day VII, second Night](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf) | The second Night carries the fire. |
| d-take | secondary | [S3E7, guide O05E5, infant and pocket watch](https://dark.netflix.io/version/1653376168543/js/2.js) | The infant and watch leave Elisabeth together. |
| d-give | secondary | [S3E7 retrospective, guide O05E5, clock shop](https://dark.netflix.io/version/1653376168543/js/2.js) | The women entrust both to Tannhaus. |
| d-delta | inferred | [Derived from O05E5 endpoints](https://dark.netflix.io/version/1653376168543/js/2.js) | The destination year minus the departure year is −70. The watch gives no reading for elapsed transit. |
| d-order | secondary | [S3E7 guide C28E17, instruction](https://dark.netflix.io/version/1653376168543/js/2.js) | Claudia gives Jonas a mission involving 2019. |
| d-act | secondary | [S1E10 guide O06E3, also O25E4](https://dark.netflix.io/version/1653376168543/js/2.js) | The guide locates the act of closing the passage in 1986. |
| d-dispute | disputed | [S1E10 guide O06E3 versus dk-a2019-close](https://dark.netflix.io/version/1653376168543/js/2.js) | The live sheet leads with 2019 and carries an alternative. Preserve both candidates for the operation pending episode review. |
| v-stake | primary | [Towle III L615–621](https://www.gutenberg.org/cache/epub/103/pg103.txt) | The wager requires return to the club by the specified Saturday evening. |
| v-watch | primary | [Towle XXIV L4979–5018](https://www.gutenberg.org/cache/epub/103/pg103.txt) | On 23 November the ship and London hands agree on a twelve-hour face. |
| v-entry | primary | [Towle XXXIV L7397–7400](https://www.gutenberg.org/cache/epub/103/pg103.txt) | Fogg records Saturday at Liverpool. |
| v-station | primary | [Towle XXXIV L7445–7456 with XXXVII L7874–7901](https://www.gutenberg.org/cache/epub/103/pg103.txt) | London station clocks read 20:50. Fogg attaches Saturday to Friday’s arrival. |
| v-door | primary | [Towle XXXVI L7790–7807](https://www.gutenberg.org/cache/epub/103/pg103.txt) | The door opens at second 57. Fogg appears before the minute turns. |
| v-gain | primary | [Towle XXXVII L7868–7901](https://www.gutenberg.org/cache/epub/103/pg103.txt) | The narrator gives the finish to the minute and explains the accumulated day. |
| v-margin | inferred | [Calculation from III, XXXIV and XXXVII](https://www.gutenberg.org/cache/epub/103/pg103.txt) | The corrected station arrival leaves 23 hours 55 minutes before the club deadline. |

## Plates

### How late is after three?

Two separate city strips. Use x = 96 + (width − 144) × (minute − 890)/70. Plot a filled disk for an observation and a flag for a plan. A hollow circle at 900 opens into a ray cut at the viewport with a continuation arrow. Place the undated half-hour pair in a local inset using 36 px per minute. The date has a header chip. Echo mode uses equal ordinal spacing. Toggle the next-half-hour assumption. Move both London marks onto the axis as hatched projections, keeping the two-minute brace. In Echo select either six to show both passages.

States include `sound`, `assume`, `echo`. The bound stays open past 16:00. An offset can be shown without either absolute time. Disk indications and incomplete counts never enter the hour axis.

### How many Nights?

Show excerpted rows III, VI and VII. Put Lauds, Prime and Night in equal-width categorical columns. Bracket the first pair for day III, add a question mark on VI, split VII’s Night cell into two numbered buttons. The comparison view places London’s two-minute brace under the Night pair on a separate scale. Select either Night to reveal its individual synopsis. Toggle the Note to add estimated hours as headers. Preserve focus by row ID through subdivision.

States include `rubric`, `note`, `compare`. No overnight minute axis. The two section IDs remain reachable. VI Lauds remains uncertain with the Note visible.

### What does a watch carry?

On one strip place the two watch endpoints at x = 90 and width − 90 in the selected order. Always point from take to give. On a separate strip draw Verne’s idealized eastward offset as a dial rotation 360 × ((4 × degrees) mod 720)/720 and a signed full offset in minutes. Distinguish the two textual endpoints from the interpolated values. Sort by year or custody. Snap the independent angle control to 180° and 360°. Dispute view replaces both scales with mission, guide operation and atlas attribution columns.

States include `custody`, `calendar`, `dispute`. Year labels in Dark are independent of travel duration. The dial can coincide twice with different offsets. Guide evidence retains its source class.

### Where was the wager won?

Use a signed minute axis relative to the deadline. Map [−1440,+10] to the available width and add a magnified interval [−10,+10] for the apparent failure. Keep the Liverpool entry in a document margin. Seconds view spans the final minute, using a closed door-opening marker and an open upper boundary. Toggle the date assigned to the station clock. Zoom the club interval separately. The rounded report remains a caption.

States include `believed`, `corrected`, `seconds`. The station mark changes day while its hands remain at 20:50. Only club appearance settles the wager.

## Offline delivery

Propose studies/clocks/index.html with inline semantic HTML, SVG, controls and embedded rows. Register clocks in tools/studies.js renderStudies, tools/build.js STUDY_CATALOG and studies/index.html entries plus motif. Use a double dial divided by a two-minute bracket as the cover. In the gallery ordinal use String(i+1).padStart(2,'0') to accommodate two digits. The proposed standalone route is studies.html#clocks. Preserve the gallery back link ../index.html. The Verne starter has no live sheet. Never fetch research files at runtime.

Use ordinary buttons for each named state with aria-pressed. Tab follows the essay, indicators and source table in order. Enter or Space selects a state, retains focus and announces the resulting labels through one polite status region. An adjacent native table with a caption and row headers supplies every datum. Activating a row highlights its figure and opens the citation in place. Narrow screens stack each strip over its table. Reordering is instantaneous. Avoid sound cues and autoplay. Navy #132531 on white supplies labels and outlines. Solid marks, hollow marks, hatching and written evidence classes survive monochrome printing. Print every state as a labelled small multiple with all rows, source titles and passage locators. Render the prose and exhibits in static HTML so they survive script failure.

## Evidence limits

Checked selected passages in the full Gutenberg texts and the available English Eco PDF, including its contents, Note and Lauds passage. No Italian collation. Dark uses official guide summaries checked in the English guide bundle. Episodes were unavailable for direct review. The attribution of the cave operation remains disputed. No unverified shot timings are supplied.

## Offline gallery handoff · 10

The proposed page is `studies/clocks/index.html`. The JSON gallery object supplies its four-field search row for [STUDY_CATALOG](../../tools/build.js), five-field entry and decorative SVG fragment for [the gallery](../../studies/index.html), and page ID for [the packer](../../tools/studies.js). Keep all lists in the same order. Wrap the fragment in a motif function with the existing 320 × 160 viewBox. Use two-digit padding on the decimal ordinal and derive the range from the entry count. The current literal leading zero would turn ten into 010.

In the packed standalone reader propose `studies.html#clocks`. In the embedded gallery select the matching data-id. Keep local exhibit IDs inside the page because the outer hash is matched in full. Provide a visible back link to `../index.html`. Embed row data locally and escape less-than characters in JSON before HTML insertion. Load no remote assets. An explicit citation click may open the original source.

Add `[data-exhibit="clocks-threshold"]` to the first exhibit’s action. In the [browser matrix](../../tests/studies_browser.py) check that using it changes both the graphic and a textual explanation. Test at 360 and 1280 CSS pixels with networking off. Escape should close an open inner dialog first, then the study, restoring focus to the same gallery card. Extend the [search expectations](../../tests/bible-travels.test.js) for the full sixteen and retain all eight previous routes. This is an integration specification. The gallery has yet to ship this page.

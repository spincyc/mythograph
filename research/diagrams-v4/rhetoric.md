# 26 · Rhetoric | Which audience decided?

[Draft 2020-12 schema, three datasets and tests](rhetoric.json)

A court can applaud a speech and convict the defendant. The most interesting mark on this plate may be the one that stays empty. Follow the applause at lines 35648–35655 of [Garnett’s Karamazov](https://www.gutenberg.org/cache/epub/28054/pg28054.txt) across to the jury column. No one has yet told us how the jurors will vote.

## Read the three fixtures

| Selection | Control | Counterexample |
|---|---|---|
| [Morshead, The Furies](https://www.gutenberg.org/cache/epub/8604/pg8604.txt), 5201–5245 and 5427–5517 | Apollo claims the positions of witness and interested party. Athena assigns the floor. Expand the paired questions about act and agency. The admission stands when equal votes free Orestes. | Making admission the parent of the verdict erases the rule governing equality. The translation supplies no individual tally. |
| Karamazov XII, 33276–33294, 34386–34391, 35324–35336 | Follow one exhibit from Katerina through two contrary readings. Compare counsel’s reported confidence and the narrator’s account of the audience at 36102–36116 with the foreman’s finding and the divided response at 36217–36233. | Cloning the letter for each advocate turns a difference of interpretation into two documents. |
| [Butler, Iliad IX](https://www.gutenberg.org/cache/epub/2199/pg2199.txt), 4788–5179 | Toggle the envoys’ silence at 4958–4960 and the receiving council’s at 5177–5179. Ajax addresses Ulysses. Achilles answers Ajax. Compare his condition at 5135–5143 with what Ulysses reports at 5162–5175. | A reply need not come from the named addressee. Equating the two silences also erases a change of audience. |

The 35 selected turns index an English reading, including the narrator’s reports of speech. The graph compresses arguments and omits intervening text. Its links are editorial. A stance describes a proposition at a particular moment, without an inferred probability. A first-person report of another speaker’s assurance remains a report. No independent collation with Greek or Russian was performed.

## Layout and projection

Allocate permanent actor columns in declared order, 164 CSS pixels apart with 24 pixels of padding. An actor can hold several functions. Measure wrapped labels in the final face before positioning rows. Set row height to the larger of 48 pixels and the label block plus 16. Prefix sums give the y coordinates. Preserve array order even where a shared source line contains two moves. Label every gap between excerpts with its omitted line count. Draw replies up the nearer margin, allocating the first free rail by earliest closing interval and then turn ID. Add a rail for coincident endpoints. Reserve a right gutter for audience states.

Track dataset, turn, lens, selected object, audience and reading prefix in history. Stepping forward reduces observations by the pair of group and proposition, retaining the last supplied stance and its basis. An absent observation is unknown. Stepping back recomputes the prefix. A filter changes emphasis without reassigning speakers or advancing the prefix. Selecting an exhibit restores its introduction and all subsequent citations. Selecting a reply follows earlier parents to the root. An interruption targets an earlier speech and keeps its own row. A silence belongs to the quiet group. Give it no duration unless measured elsewhere.

## Draw and operate

Render one SVG group per turn with a title naming actor, move, addressee and source. Draw left-to-right or right-to-left arrows between the assigned columns. Draw a loop inside the column for self-address. Place the reply rail below the marks in paint order. Use a square for an exhibit, a transverse bar for an interruption, an open ring for quiet and a double rule for a verdict. Print full labels and numbered cross-references for off-page rails.

Canvas2D replays the same measured paths at device scale. Keep CSS coordinates for inverse hit testing. Paint rails, shafts, glyphs, labels and focus outline in that order. Use the ordered HTML transcript as keyboard and screen-reader control for either renderer. Each button has a 44 pixel target. Up and Down step, Enter opens evidence, Escape restores focus. Announce only changed audience entries. At narrow widths show the transcript first and scroll the focused column into view. Honour reduced motion and forced colours. Ink uses black on white, solid speech, dashed reply and explicit stance text. Require WCAG AA contrast of 4.5 to 1 for ordinary text and 3 to 1 for essential graphics and focus. Check 200% zoom and grayscale print separately.

Run the Python check with `jsonschema` 4 and assertions enabled. The schema governs each dataset separately. The second pass enforces ID scope, backward dependencies, unique exhibit introduction and the three witness-specific controls. Set `RHETORIC_TEXTS` to a directory holding the raw downloads as `8604`, `28054` and `2199` to verify both file and span hashes. Line numbers count the header from one.

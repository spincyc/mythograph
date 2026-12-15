# Lexicon | How much of a mountain is translation?

Grammar 24 · [Draft 2020-12 schema, fixtures and executable controls](lexicon.json)

A hill at the beginning of the *Inferno* becomes a mountain in two English poems. Plotting their readings as equal elevations would conceal a shared interpretive choice. Put each form on its own line and make the reason for aligning them available at the point of comparison.

## Three trials

| Read in parallel | Passage and file lines | What to inspect |
|---|---|---|
| [Monro and Allen, Perseus](https://github.com/PerseusDL/canonical-greekLit/blob/master/data/tlg0012/tlg001/tlg0012.tlg001.perseus-grc2.xml) and [Butler](https://www.gutenberg.org/cache/epub/2199/pg2199.txt) | Iliad I.1–5, 123–127 and 84–87. II.509–510, 1449–1450 and 1090–1091. II.545, 1490 and 1124. | The Boeotian count agrees. The Abantes have forty ships in Greek and fifty in Butler. Select the same line again to see that the colour term fails to travel with the number. Four variants in six comparisons. |
| [Dante](https://www.gutenberg.org/cache/epub/1012/pg1012.txt), [Longfellow](https://www.gutenberg.org/cache/epub/1001/pg1001.txt) and [Cary](https://www.gutenberg.org/cache/epub/8800/pg8800.txt) | Inferno I.1–2, 13, 20. File windows 45–70, 83–108, 173–192. | Both choose mountain. At the heart, one retains the lake and one changes the image. Five variants in eight comparisons. |
| [Virgil](https://www.gutenberg.org/cache/epub/227/pg227.txt) and [Dryden](https://www.gutenberg.org/cache/epub/228/pg228.txt) | Aeneid I.1–10, 47–57 and 92–105. | The Lavinian name has no independent equivalent in the selected opening. A Latian destination remains. Compare Rome’s walls with its glories. Three variants in four comparisons. |

All coordinates count raw file lines from one including headers. The Greek TEI also carries numbered verses. Retain [Perseus Digital Library](https://www.perseus.tufts.edu/) credit and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) for the Greek extracts. The Gutenberg files are public domain in the US. No direct dependence of a translation on the chosen source edition is assumed. The samples establish local readings only. A conflict between witnesses cannot identify its origin.

## Compile the apparatus

Validate each dataset against the closed schema. Reject repeated row or witness IDs, reversed or out-of-file ranges and missing or reordered cells. Key the alignment by dataset, row and witness. Keep original Unicode and punctuation for display. NFC and case folding may support search. Preserve accent distinctions and discard search indices when the file digest changes. No inferred token boundaries.

A row compares a feature in a bounded passage. Allow the same window to support several features and one feature to span several lines. The first column supplies the editorial base. A direct reading can support an inferred comparison. Mark the row disputed when any counter-reading conflicts, including unequal quantities for one unit. Keep incompatible quantities side by side. Omission requires a checked local window and a null form. Unavailable also has a null form but makes no negative claim. Exclude unavailable cells from denominators. Count one variant per non-base cell classified as addition, omission, shift or conflict. Never combine overlapping features into a count of altered verses.

## Layout and drawing

Use a 1440-unit field with 24-unit outside margins and a 200-unit feature gutter. For N witnesses use column width max(264, 1192/N). Overflow scrolls with sticky feature names. In reading order, wrap the form, locator and relation at word boundaries using the loaded text face at 18 units. Permit grapheme breaks only for an overlong word. For each row reserve max(64, 24 + 26 times the largest line count) units. Row tops are prefix sums. Remeasure after font loading, zoom or a width change, anchoring the focused row.

Render SVG groups with title and description, one rectangle, baseline-aligned text runs and a relation glyph per cell. Canvas2D uses the same measured boxes, clip paths and baselines with device pixel scaling. Draw a thin line for parallel, triangle for shift, plus for addition, empty bracket for omission and double rule for conflict. A grey cross with the label unavailable denotes missing access. Never connect blank cells. In apparatus mode stack witnesses vertically under each feature and print the interpretation once. Retain a semantic HTML table in both renderers.

## Reader operations and Ink

Start in parallel. Arrow keys move by witness and row. Enter opens the exact locator and source information. Escape restores the originating cell. Pin a translation beside the base without changing the comparison direction. A variants filter keeps the base visible, hides unchanged rows and reports visible and total counts separately. If focus would disappear, select the next visible row or return to the filter. At narrow widths switch to the stacked view. Persist row, witness and projection IDs in the reader state.

On white use charcoal `#222222` for text, navy `#193451` for base and brown `#874115` for changes. Require WCAG AA contrast of at least 4.5 to 1 for ordinary text and 3 to 1 for boundaries. Pair every sign with a visible label. Provide 24 CSS pixel minimum targets, a two-pixel navy focus outline with white separation, correct language attributes, reduced-motion paging and a polite announcement of the new totals. In monochrome retain glyphs and repeat column headers without dividing a comparison between pages.

Run with Python and jsonschema supporting Draft 2020-12. Optionally set `LEXICON_SOURCES` to a directory of raw files named after the witness IDs to verify hashes and positive forms.

```sh
python3 -c 'import json; exec(json.load(open("research/diagrams-v4/lexicon.json"))["selfCheck"])'
```

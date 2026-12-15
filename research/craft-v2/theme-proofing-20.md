# Which marks survive the paper?

Start with the dark titles on the cast hierarchy sheet. In Ink mode, a dark header can still request cream letters. A second exception occurs inside an implied-knowledge ring. Both survive conversion because the builders select literal colours. In the [proof matrix](theme-proofing-20.json), `inkFixes` gives the first command and occurrence count for each distinct exception. Eighteen title or subtitle paints and 213 ring strokes retain colour across the tested views.

## What to change first

1. In the [hierarchy header](../../atlas/render/diagram-08-hierarchy.js#L1623-L1636) put the Ink branch first. Over `#1f1f1f`, use `#ffffff` for the title and `#dedede` for the secondary label. At full opacity those pairs give 16.48 and 12.25. For faded but still meaningful content keep a separate opaque label layer. Use weight and a printed status badge to signal de-emphasis.
2. In the [epistemic builder](../../atlas/render/diagram-04-epistemic.js#L194-L204) set the inner ring in Ink to `#ffffff` on `#464646`, opacity 1. Preserve the outline and print the implied-state key. A hairline may disappear even where colour contrast passes. Require a visible inner ring at final export scale.
3. For **essential** marks adopt the following [diagram tokens](../../atlas/render/diagram-00-scene.js#L138-L165). Thin ornamental grids can keep their existing colour when removal would preserve meaning. Keep accents off small type. The labels use pen, trim or muted on an opaque surface.

| Style | Token overrides | Minimum small type | Essential graphics before → after |
|---|---|---:|---:|
| Folio | accent2 `#154c68`, accent3 `#387755`, accent4 `#51275c`, highlight `#a97521`, border `#928065`, grid `#908168` | 6.36 | 1.53480 → 3.03643 |
| Obsidian | accent2 `#46abc1`, border `#627480`, grid `#64737c` | 6.62 | 1.46537 → 3.02158 |
| Ink | highlight `#7a7a7a` with double ring and stroke | 7.62 | 3.19468 → 3.19468 |

Ink originally assigns both accent and highlight to `#121212`. Treat the new highlight as a printed secondary boundary. Add the body pen and the double ring for focus. Keep an exposed paper gap where two strokes touch. Preserve width as data in a flow or Minard ribbon by placing that gap outside the encoded width.

## Two readings of each cell

**Token proof.** Each of 20 rows binds five ordered roles to the four accents and highlight. The grammar determines the label and independent cue in `designs`. Map the slots to a circle, square, diamond, triangle and double ring. Use the recorded dash alternatives on open paths. Across the three native grounds (paper, panel and panelAlt), test small labels at 4.5 and essential strokes at 3 before rounding. The same colour contract is reused across grammars. The last six rows have no live renderer. Their 18 cells are fixtures for implementation. The contract assumes opaque components and explicit separation.

**Live stress test.** The other 42 cells also contain measured counts by grammar and style. The extractor compiles all 65 diagrams and calls [buildScene](../../atlas/render/diagram.js#L1161-L1218) on each default and all 326 named presets. Across 1,173 scenes there were 708,142 commands. Ignore background and ornament layers. Expand visible positive-alpha fill and stroke channels, including hatch colours and individual gradient stops. Record the actual channel even when the same token appears more than once. Use the two-decimal component opacity convention of the [SVG writer](../../atlas/render/diagram-00-scene.js#L1072-L1203) and multiply the component, stop and command opacities. Composite in encoded sRGB on each flat ground, then linearize for contrast.

Of 258,021 text paints, 96,093 need review **if** used as ordinary labels on all three surfaces. Of 503,787 graphic paints, 341,444 would need review as essential foregrounds. These are stress counts. Pale fills, white text on dark pills, inactive states and ornamental separators can legitimately fail against paper. Before changing a mark, establish which boundary conveys information and inspect its actual neighbours. The [WAI guidance](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) explains this distinction. The procedure cannot certify anti-aliased edges, overlaps, clipped or intermediate gradient pixels, texture, keyboard focus, browser UI, arbitrary custom states or physical print.

## Colour distance and redundancy

Use the [existing model coefficients](../craft/accessible-palettes.json) at full severity from [Machado, Oliveira and Fernandes](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html). Transform linear RGB, then clip and compute Euclidean [ΔEOK](https://www.w3.org/TR/css-color-4/#color-difference-OK). The last simulation replaces all channels with relative luminance. For each style the ten accent pairs have five before and after values. The table reports the closest **after** pair under each model. A local review trigger of 0.03 prompts an extra symbol or label. WCAG does not set a ΔE threshold. Keep the independent cues even when a pair clears it.

| Theme | Original vision | Deutan | Protan | Tritan | Grayscale |
|---|---:|---:|---:|---:|---:|
| Folio | .124233 | .038806 | .076858 | .115550 | .053409 |
| Obsidian | .145268 | .091389 | .070314 | .102686 | .040315 |
| Ink | .069232 | .069232 | .069232 | .069232 | .069232 |

## Replay and locate any mark

From the repository root run the following with Python assertions enabled and Node on PATH. The default test regenerates the scene fingerprints, profiles and all 60 cells. Fourteen mutations cover threshold drift, matrix holes, missed Ink colour, changed presets, damaged metrics and a duplicate shape code.

```sh
python3 -c 'import json;exec(json.load(open("research/craft-v2/theme-proofing-20.json"))["selfCheck"])'
```

Prefix that command with `MYTHOGRAPH_PAINTS=1` to emit a large JSON Lines review stream. Each record contains the grammar, style, source locator, paint signature and suggested action. The locator includes sheet, preset, zero-based command, layer, channel and optional definition and stop index. The signature gives type, hex and opacity in millionths. For `inside` use the documented dark backing. For `isolate` first establish that the paint carries meaning. If it does, redraw the critical edge or label using the given colour and opacity on an opaque paper surround. Preserve the original fill when it encodes a value. Skip incidental decoration. Review the result with hue removed, then compare the export with the interactive view.

Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) SC 1.4.1, 1.4.3 and 1.4.11 for the final decision. The numerical oracle always treats text as small. This is conservative for large headlines.

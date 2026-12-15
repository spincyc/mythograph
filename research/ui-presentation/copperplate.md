# Proof the ink before adding colour

The dark Obsidian genealogy and the light Pedigree both have strong pen colours. A few smaller marks need closer inspection. The default focus colour against the reader’s paper gives 2.37 to 1 and the divine edge colour against Pedigree paper gives 2.98 to 1. Both fall short of 3 to 1 for an essential indicator on that background.

## What the atlas already records

* [:root and :focus-visible](../../atlas/reader.css) · The 2.5 px outline uses #d49635. Against solid #f9f6ee it yields 2.3675 to 1, against #142f30 it yields 5.5532 to 1.
* [land, elevation, genealogy and timeline palettes](../../engine/styles/10-parchment.json) · The visible names are Parchment, Folio, Pedigree and Chronicle. The latter two share #2d2014 on #f6ead0, a ratio of 13.2491 to 1. The genealogy divine token yields 2.9771 to 1 against the paper.
* [genealogy and timeline palettes](../../engine/styles/20-relief.json) · The dark genealogy is Obsidian with pen contrast 15.5766 to 1. The dark timeline is Blueprint at 15.2456 to 1.
* [timeline and genealogy palettes](../../engine/styles/30-ink.json) · Ink uses #141414 over white, 18.4225 to 1 for the pen.
* [edgeColor, grid and card settings](../../atlas/render/genealogy.js) · The divine token affects edge and card styling. The renderer can change opacity and add grain. The background grid has low opacity by design.
* [LINK_META](../../atlas/render/timeline.js) · The existing time-loop and bootstrap share an infinity glyph while dash patterns distinguish them.

## Proposed behavior

**Assign hierarchy by job**

Use the display serif for collection, person and place names. Use the existing sans for controls and long commentary. Start at 24 px for the sheet heading, 18 px for the selection, 16 px for body text and 14 px for short annotations. Use tabular digits for paired readings. Reserve italics for a short gloss. Preserve names, diacritics and complete labels in the index when a tiny mark can carry only a number. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) · [Library of Congress](https://blogs.loc.gov/maps/2025/01/adding-color-to-the-world-how-maps-got-toned/)

**Avoid accidental double coding**

Give each relation a distinct stroke pattern and an explicit name on focus, in the legend and in print. Match line samples to actual values. Keep the infinity mark paired with the named kind. Use decorative corners only outside the plot and keep texture away from annotation backplates. A fine grid can remain quiet when a labelled axis carries its full meaning independently. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) · [Library of Congress](https://blogs.loc.gov/maps/2025/01/adding-color-to-the-world-how-maps-got-toned/)

**Proof focal marks in context**

Test a dark green #174942 focus ring against solid reader paper and a gold #e4bf74 ring against pine. Add a contrasting keyline at mixed edges and use system focus styling in forced colours. Consider #81530b for essential divine strokes on Pedigree paper. These candidate colours clear 3 to 1 on the stated samples. Recheck cards, unions, selected and disabled states separately. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) · [WAI](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)

**Audit the actual surface**

Evaluate the final composited foreground and its adjacent background at the weakest point along the mark. Inspect the effects of competing lines, grain, halo, book dimming and terrain. For a local failure add a solid backplate or alter the token. Inspect the unaliased nominal colours as well as fine-line visibility at output size. Preserve a text and list alternative for essential diagram content. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

**Proof enlarged and printed editions**

At 200% text resize and at 320 CSS pixels for surrounding controls, allow long labels and sources to wrap. Apply the four spacing overrides together. Inspect monochrome proofs at intended scale with an explicit physical page size. Require all critical distinctions to survive a greyscale conversion and a no-ornament export. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) · [Library of Congress](https://blogs.loc.gov/maps/2025/01/adding-color-to-the-world-how-maps-got-toned/)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Compare the two reader backgrounds with keyboard focus. | The current gold ring fails the 3 to 1 colour-pair test on paper. Proposed dark focus on paper gives 9.4022 to 1. Proposed gold on pine gives 8.1157 to 1. Test the actual adjacent area afterward. |
| Check divine lines on bare Pedigree paper. | The stock pair fails 3 to 1 before rounding. Candidate #81530b reaches 5.5419 to 1. A decorative grid alone cannot establish or disprove conformance. |
| Cover all hues and compare a time-loop with a bootstrap. | The printed key names both. The stroke sample and accessible description distinguish them. |
| Apply all spacing overrides to a long locator and a name with diacritics, then enlarge text. | No truncation conceals evidence or prevents navigation. Every control keeps a readable label. |

## Evidence and scope

* [W3C · WCAG 2.2](https://www.w3.org/TR/WCAG22/) · primary · SC 1.4.1, 1.4.3, 1.4.6, 1.4.11 and relative luminance definition. AA minimum contrast for ordinary text is 4.5 to 1 and for large text 3 to 1. Enhanced ordinary text contrast is 7 to 1. The sRGB definition uses a 0.04045 threshold.
* [WAI · Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) · secondary · adjacent colours and graphical objects. Check the portions required to understand controls and graphical information against adjacent colours. Do not round a failing value up to the threshold.
* [WAI · Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) · secondary · requirements and intent. The reader must tolerate user overrides of specified text spacing in applicable markup without losing function or content.
* [WAI · Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) · secondary · AAA criterion, area and contrast change. The enhanced criterion considers the area and contrast change of the focus indicator.
* [Library of Congress · Adding Color to the World](https://blogs.loc.gov/maps/2025/01/adding-color-to-the-world-how-maps-got-toned/) · secondary · copperplate printing and hand colouring. Linework was printable in monochrome before tint was added.

This is a colour-pair audit. Screen contrast depends on rendering, context and purpose. It does not certify WCAG compliance or provide an accessibility evaluation of the installed reader. See the [structured companion](copperplate.json) for test inputs and field definitions.

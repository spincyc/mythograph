# Can the reader follow ten tracks with the colour removed?

The proposed rails, edges and plate keys clear the nominal contrast tests on all four requested papers. The hardest case is a crowded pedigree. Under simulated protanopia, the Parchment pair for **world split** and **identity** has ΔEOK 0.0191. Give world split a diamond and the badge WS. Give identity a square and the badge ID. A monochrome reader should be able to trace each connection without guessing at its hue.

[Structured tables](accessible-palettes.json) include 21 colours for each of three palettes. Obsidian and Blueprint share the night foregrounds. Look up a category’s one-based slot in the assignment table, read its colour from that palette, then select the actual paper for contrast. The groupings keep the [21 edge identifiers](../../engine/geography.js#L302-L324) and [eight diagram identifiers](../../engine/geography.js#L1731-L1740) used by the validator. The ten track slots are a design capacity.

## Solid backgrounds

| Requested surface | Paper | Weakest mark | Marks reaching ordinary AAA | Body pen | Body contrast | Lowest simulated mark contrast |
|---|---|---:|---:|---|---:|---:|
| Parchment | `#f6ead0` | 5.0049 | 16/21 | `#2d2014` | 13.2491 | 4.5682 |
| Obsidian | `#0c1821` | 5.1356 | 16/21 | `#f1ece0` | 15.2491 | 5.0080 |
| Blueprint | `#10151c` | 5.2350 | 16/21 | `#eef6fc` | 16.7734 | 5.1366 |
| Ink | `#ffffff` | 5.4088 | 19/21 | `#141414` | 18.4225 | 5.4088 |

Use the body pen for every small label and direct code. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) requires 4.5 to 1 for ordinary AA text and 7 to 1 at AAA. Large text has thresholds of 3 and 4.5 respectively. Essential graphics and control information under SC 1.4.11 have a 3 to 1 threshold against relevant adjacent colours. Colour alone cannot carry a distinction under SC 1.4.1. Evaluate before rounding.

The stock [Pedigree and Chronicle papers](../../engine/styles/10-parchment.json) coincide with the requested light surface. The [dark charts](../../engine/styles/20-relief.json) use several other backgrounds. Across 39 installed surface roles, seven have an ordinary AA failure if a proposed mark doubles as small type. The weakest original mark ratio is 3.4108 over the Blueprint scene pill `#18385c`. This leaves little tolerance for transparency. At full opacity all checked marks clear the essential-graphic threshold against those flat surfaces. Where edges touch each other, introduce a solid paper casing with at least 2 CSS px of exposed paper per side. [WAI’s adjacent-colour guidance](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) applies to the boundary needed for recognition.

## What survives simulation

The table gives the smallest distance within a family. The final column counts edge pairs below a **local review trigger** of 0.03, chosen to surface near-neighbours in narrow strokes. No track or diagram pair falls below it. The trigger has no normative force. It makes no prediction about the performance of an individual reader.

| Palette | Model | 10 tracks | 21 edges | 8 plate keys | Edge pairs flagged of 210 |
|---|---|---:|---:|---:|---:|
| parchment | original | 0.0797 | 0.0341 | 0.0797 | 0 |
| parchment | deuteranopia | 0.0560 | 0.0337 | 0.0560 | 0 |
| parchment | protanopia | 0.0619 | 0.0191 | 0.0619 | 3 |
| parchment | tritanopia | 0.0545 | 0.0276 | 0.0545 | 1 |
| parchment | grayscale | 0.0338 | 0.0159 | 0.0338 | 20 |
| night | original | 0.0958 | 0.0468 | 0.1344 | 0 |
| night | deuteranopia | 0.0736 | 0.0212 | 0.0736 | 1 |
| night | protanopia | 0.0592 | 0.0348 | 0.0749 | 0 |
| night | tritanopia | 0.0643 | 0.0294 | 0.0707 | 1 |
| night | grayscale | 0.0337 | 0.0157 | 0.0343 | 20 |
| ink | original | 0.0322 | 0.0145 | 0.0322 | 15 |
| ink | deuteranopia | 0.0322 | 0.0145 | 0.0322 | 15 |
| ink | protanopia | 0.0322 | 0.0145 | 0.0322 | 15 |
| ink | tritanopia | 0.0322 | 0.0145 | 0.0322 | 15 |
| ink | grayscale | 0.0322 | 0.0145 | 0.0322 | 15 |

The three families require 45, 210 and 28 comparisons respectively. Each of the 630 stored palette pairs gives five distances. Filtering both endpoints to a family reconstructs its complete matrix. In Ink, assume even a pair above the trigger can merge in print.

## Mark key

Read dashes as alternating painted and empty lengths in CSS pixels after scaling. A badge always travels with the shape. Combining shape and dash distinguishes every pair within each family even when rendered as black on white.

| Family | Identifier | Badge | Shape | Stroke | Parchment | Night | Ink |
|---|---|---|---|---|---|---|---|
| track | T01 | T01 | disc | solid | `#690f06` | `#57ccf9` | `#1d1d1d` |
| track | T02 | T02 | square | 10 4 | `#060c93` | `#ccb42d` | `#141414` |
| track | T03 | T03 | diamond | 3 4 | `#124530` | `#fcbd99` | `#282828` |
| track | T04 | T04 | up triangle | 9 3 2 3 | `#6c398d` | `#81f6d2` | `#444444` |
| track | T05 | T05 | down triangle | 11 3 3 3 3 3 | `#3f0348` | `#ed8aba` | `#0c0c0c` |
| track | T06 | T06 | plus | 3 3 3 7 | `#5d45ba` | `#fef06f` | `#555555` |
| track | T07 | T07 | cross | 14 5 | `#270609` | `#848dde` | `#020202` |
| track | T08 | T08 | hexagon | solid | `#000069` | `#2ab193` | `#060606` |
| track | T09 | T09 | ring with dot | 10 4 | `#752a5a` | `#aedbff` | `#353535` |
| track | T10 | T10 | double bar | 3 4 | `#060036` | `#849027` | `#000000` |
| edge | parent | PA | disc | solid | `#690f06` | `#57ccf9` | `#1d1d1d` |
| edge | adoptive | AD | disc | 10 4 | `#060c93` | `#ccb42d` | `#141414` |
| edge | foster | FO | disc | 3 4 | `#124530` | `#fcbd99` | `#282828` |
| edge | marriage | MA | disc | 9 3 2 3 | `#6c398d` | `#81f6d2` | `#444444` |
| edge | liaison | LI | disc | 11 3 3 3 3 3 | `#3f0348` | `#ed8aba` | `#0c0c0c` |
| edge | secret-parent | SP | disc | 3 3 3 7 | `#5d45ba` | `#fef06f` | `#555555` |
| edge | eugenics | EU | disc | 14 5 | `#270609` | `#848dde` | `#020202` |
| edge | clone | CL | square | solid | `#000069` | `#2ab193` | `#060606` |
| edge | composite | CO | square | 10 4 | `#752a5a` | `#aedbff` | `#353535` |
| edge | possession | PO | square | 3 4 | `#060036` | `#849027` | `#000000` |
| edge | reincarnation | RE | square | 9 3 2 3 | `#06724b` | `#fefe9c` | `#6a6a6a` |
| edge | identity | ID | square | 11 3 3 3 3 3 | `#5d121b` | `#e7a2e7` | `#181818` |
| edge | substitution | SU | square | 3 3 3 7 | `#420600` | `#d2993f` | `#090909` |
| edge | ancestor | AN | square | 14 5 | `#154275` | `#57e4de` | `#2e2e2e` |
| edge | kin | KI | diamond | solid | `#210021` | `#bd75b7` | `#010101` |
| edge | time-loop | TL | diamond | 10 4 | `#843006` | `#f9d881` | `#3c3c3c` |
| edge | bootstrap | BS | diamond | 3 4 | `#601b57` | `#ccc963` | `#222222` |
| edge | world-split | WS | diamond | 9 3 2 3 | `#032d18` | `#1ec0cc` | `#101010` |
| edge | divine | DI | diamond | 11 3 3 3 3 3 | `#27003f` | `#f0726c` | `#040404` |
| edge | creation | CR | diamond | 3 3 3 7 | `#1b603f` | `#f9deff` | `#4c4c4c` |
| edge | recursive-liaison | RL | diamond | 14 5 | `#994803` | `#baffff` | `#5f5f5f` |
| diagram | matrix | MX | disc | solid | `#690f06` | `#57ccf9` | `#1d1d1d` |
| diagram | flow | FL | square | 10 4 | `#060c93` | `#ccb42d` | `#141414` |
| diagram | cosmology | CS | diamond | 3 4 | `#124530` | `#fcbd99` | `#282828` |
| diagram | epistemic | EP | up triangle | 9 3 2 3 | `#6c398d` | `#81f6d2` | `#444444` |
| diagram | faction-board | FB | down triangle | 11 3 3 3 3 3 | `#3f0348` | `#ed8aba` | `#0c0c0c` |
| diagram | phase-space | PS | plus | 3 3 3 7 | `#5d45ba` | `#fef06f` | `#555555` |
| diagram | mandala | MN | cross | 14 5 | `#270609` | `#848dde` | `#020202` |
| diagram | cast-hierarchy | CH | hexagon | solid | `#000069` | `#2ab193` | `#060606` |

Place shapes at the rail start and repeat the badge at clip boundaries and every 160 CSS px on long paths. Use a 12 px mark, a 2.25 px stroke with butt caps and a 14 px badge on solid paper. A short visible segment unable to hold two pattern cycles gets an external leader and badge. Reserve a 60 px sample for the key. Preserve [genealogy arrow direction](../../atlas/render/genealogy.js#L4-L28), [timeline link semantics](../../atlas/render/timeline.js#L4-L15) and the source’s own event shapes. Keep certainty in a named field. Show full relation and endpoint names on focus and in the text alternative.

## Reproduce the numbers

Decode both endpoints as sRGB, apply the [Machado, Oliveira and Fernandes model](https://doi.org/10.1109/TVCG.2009.113) at severity 1 using the [transcribed matrices](https://www.pythoncharts.com/python/colorblind-friendly-palettes/), and clip in linear RGB. The gray transform sets every channel to relative luminance. For the distances use [Ottosson’s forward conversion](https://bottosson.github.io/posts/oklab/) and [Euclidean ΔEOK](https://www.w3.org/TR/css-color-4/#color-difference-OK). The transformed contrast ratios are stress tests. Only untransformed ratios determine the WCAG columns.

Run this independent check from the repository root using Python 3 and its standard library.

```python
import itertools, json, math
from pathlib import Path

d = json.loads(Path("research/craft/accessible-palettes.json").read_text())
m = d["math"]

def dot(row, x):
    return sum(a*b for a, b in zip(row, x))

def mul(M, x):
    return [dot(row, x) for row in M]

def decode(c):
    return c/12.92 if c <= 0.04045 else ((c+0.055)/1.055)**2.4

def views(h):
    x = [decode(b/255) for b in bytes.fromhex(h[1:])]
    return [[min(1, max(0, y)) for y in mul(M, x)] for M in m["matrices"]]

def lab(x):
    return mul(m["cubeRootLMSToOklab"], [a**(1/3) for a in mul(m["linearToLMS"], x)])

def cr(a, b):
    lo, hi = sorted([dot(m["Y"], x) for x in (a, b)])
    return (hi+0.05)/(lo+0.05)

for p in d["palettes"]:
    pairs = {(a,b) for a,b,*_ in p["distances"]}
    assert len(p["distances"]) == 210
    assert pairs == set(itertools.combinations(range(1,22), 2))
    for a, b, *distances in p["distances"]:
        x, y = [views(p["swatches"][i-1]) for i in (a,b)]
        assert len(distances) == 5
        for left, right, reported in zip(x, y, distances):
            assert abs(math.dist(lab(left), lab(right))-reported) < 0.000000051

for paper in d["requestedSurfaces"]:
    for mark in paper["marks"]+[paper["body"]]:
        values = [cr(a,b) for a,b in zip(views(paper["background"]), views(mark["hex"]))]
        for v,r in zip(values, [mark["ratio"]]+mark["diagnosticRatios"]):
            assert abs(v-r) < 0.000000051
        for key,cutoff in m["thresholds"].items():
            assert mark[key] == (values[0] >= cutoff)
```

## Proof before deployment

Hide every hue and disable texture. Ask a reader to follow bootstrap and time-loop, then to find world-split and identity at an intersection. Repeat with the legend hidden using the direct names. Magnify to 200%, change filters, force system colours and move to a printed tile. Each visible segment must retain an independent identifying cue. If a code cannot fit, move it onto a numbered leader and retain the complete accessible name. No simulation here evaluates visual acuity, printed dot gain, overlapping strokes, actual hit areas or reader comprehension.

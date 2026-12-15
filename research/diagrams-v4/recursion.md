# Recursion | Where does the listener return?

Grammar 21 · [Schema, three datasets and checks](recursion.json) · [Baseline 53a10de](https://github.com/spincyc/mythograph/tree/53a10de042876893150921b32f1e91ccaf1586dd)

At [dawn in Burton I, page 337](https://www.gutenberg.org/cache/epub/51252/pg51252-images.html#Page_337), save the entire chain. The audience hears Shahrazad tell of a tailor who tells of a barber who tells a caliph about his brother. The brother is busy imagining a wedding. Night 33 returns to the wedding. If resumption opens a fresh story, the brother suddenly has the king for an audience.

## Count acts of telling

Use [Narrative Levels](https://www-archiv.fdm.uni-hamburg.de/lhn/node/32.html) for Genette’s distinction between the position of a narrating act and the world it presents. Our zero marks the first account, told from an extradiegetic position. A character inside that world may narrate a second account, conventionally metadiegetic. Count one additional level per embedded telling. Ordinary replies leave depth unchanged. The same teller can open another level by addressing a different audience inside the recounted scene. A represented dream or forecast may add an optional world without a new speaker.

Keep [metalepsis](https://www-archiv.fdm.uni-hamburg.de/lhn/node/51/revisions/357/view.html) on a separate overlay. Require a reason to think the boundary between telling and told has been crossed. A character travelling from a narrated world to address its author would qualify as a synthetic positive control. No example here requires that conclusion. Show proposed crossings as dashed arcs with a question mark, asserted ones as solid hooked arrows and rejected ones only in the evidence table. Rival readings get separate entries. Toggling them must leave the stack trace byte-identical.

## Compile one event stream

Validate each dataset independently against the closed Draft 2020-12 schema. Resolve identifiers within the dataset and retain array order for ties. A frame identifies one continuous account including interruptions. An event points to a directly checked passage. The choice of operation is editorial. Selected passages omit intervening material.

1. Open a unique root with null parent. Every subsequent open pushes a fresh ID whose parent is the current top. Close pops the named top only. Keep the root active through the sample boundary.
2. Suspend at a strict ancestor. Save the suffix above it in order. Permit observations only at the exposed top until resume restores the complete suffix and verifies its final ID. This version supports one pending suspension. A second pending interruption is invalid.
3. Save before and after paths for each event. Require source starts in nondecreasing order, all frames visited, no pending suffix and exact agreement with the declared cut. Reject crossings between siblings or self and require a referenced endpoint active immediately before or after the cited event.
4. In narration-only mode omit projection and dream frames from measured depth. Keep their source cells visible with a hollow outline. In teller mode align equal speakers on the same rail but preserve the frame ID, recipient and original stack in the inspector. A depth cap folds deeper levels into a count. Selecting a folded cell opens its full path.

## Three rehearsals

| Text | Test | Failure to catch |
|---|---|---|
| [Burton, pp. 335–338](https://www.gutenberg.org/cache/epub/51252/pg51252-images.html#Page_335) | Count five levels below court with the fantasy and four without it. At the next dawn only the Hunchback account remains above court. | Treating the broken glass as proof that an imagined bride entered the selling scene. |
| [Shelley, XIV](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap14) and [XXIV](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap24) | In the hut Victor hears the creature summarize Safie. In the cabin Walton hears the creature directly. Victor’s corrections to Walton’s notes stay on the outer record. | Rendering a summary as a transcription, or restoring the dead listener. This witness uses the revised text only. |
| [Brontë, III, XIII–XV](https://www.gutenberg.org/files/768/768-h/768-h.htm) | At source lines 1055–1067 interrupt the childhood writing and return. At 6425–6445 Ellen receives a long letter. At 7300–7315 Lockwood admits condensation. | Treating Edgar’s earlier note as Ellen’s letter or treating a cry audible on waking as proof of a ghost. |

## Draw and navigate

Use a 1400 × 960 viewBox. Page the stream into windows of fifteen columns and eight depth rows. Draw each event at x = 100 + 80i and y = 190 + 82d for local indices. Repeat ancestor labels and continuation ticks at cuts. Light rails with a dark outline carry ancestors. Use a six-unit navy stroke for the active account, two-unit elbows for handoffs and a brown dotted bracket for the suspended interval. Mark voice with a disc, manuscripts with a folded rectangle, imagined scenes with a diamond. Label the medium and delivery explicitly below the cursor. Route crossing arcs through the right gutter in event order, paging overflow into numbered table references.

Share the same unrounded paths between SVG and Canvas2D. Use path commands for rails and quadratic curves for arcs. Scale the canvas backing store by device pixel ratio. Cache static layers by dataset digest, window and projection. Composite the cursor independently. Every mark has a synchronized HTML row and a button keyed by dataset and event. Left and right step events, up follows the parent, down restores the prior child, Enter opens the source and Escape returns focus. Announce narrator, audience, depth, pause state and locator. Restore selection by ID after reprojection.

On white, charcoal text, navy and brown exceed 4.5 to one using the JSON palette. Keep white separators between adjacent inks, a double focus ring and 24 CSS pixel minimum targets. Support reduced motion, keyboard-only use and reflow to the ordered table. In Ink export retain dashes, symbols, page keys and full witness notes. Move labels below 9 pt to the facing table.

Run from the repository root using Python with assertions enabled and the jsonschema package installed.

```sh
python3 -c 'import json; exec(json.load(open("research/diagrams-v4/recursion.json"))["selfCheck"])'
```

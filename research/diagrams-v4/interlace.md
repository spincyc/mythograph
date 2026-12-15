# Interlace | How long did we leave a thread?

Grammar 22 · [Draft 2020-12 schema, three datasets and tests](interlace.json) · [baseline 53a10de](https://github.com/spincyc/mythograph/tree/53a10de042876893150921b32f1e91ccaf1586dd)

Levin proposes in Part I, chapter 13. When he walks away in chapter 24 we have passed through ten intervening chapters. A reader who filters down to Levin sees the two marks side by side. Keep the number ten between them. It measures how long the reader waited for that plot to resume. No ten-chapter interval has elapsed for Levin.

## Five windows on three works

| Witness and range | Units | Changes | Test |
|---|---:|---:|---|
| [Rose, Orlando Furioso](https://www.gutenberg.org/cache/epub/615/pg615.txt) VIII.XXIII–XXX | 8 | 2 | The royal reply occupies two stanzas. The turn inside XXV gives four to Rinaldo, then the musician analogy in XXIX gives the last two to Angelica. |
| Rose XII.XV–XXIII | 9 | 3 | Keep the shared illusion in XX on Rogero’s row. Tie Roland to it by comparison. Their identifications differ. |
| [Chapter guide](https://awoiaf.westeros.org/index.php/Chapters), Feast 3–10 | 8 | 7 | Cersei takes two eighths. Her reappearance in chapter 7 has three intervening units. |
| Same guide, Dance 1–11 | 11 | 10 | Daenerys owns two elevenths. Eight other headings intervene between hers. |
| [Garnett, Anna Karenina](https://www.gutenberg.org/cache/epub/1399/pg1399.txt) I.13–24 | 12 | 5 | Kitty owns four twelfths. Her presence in the proposal does not add a fifth unit. |

The Rose and Garnett locators identify directly checked passages in the named translations. Chapter assignments select one line of action in a chapter that can contain several. The Martin fixture uses a secondary list of headings. It has no prose verification. Keep the two volume windows separate even when displaying them side by side. A column alignment would suggest synchronization without evidence.

## Compile the braid

Validate each instance with the [Draft 2020-12](https://json-schema.org/draft/2020-12) schema. Resolve IDs locally and enforce unique beat IDs across windows. Split omitted material into separate windows. Every ordinal within a window must be present exactly once. Assign a hinge to its incoming subject. Carry forward the prior owner through a retrospective comparison unless attention shifts. Record the additional participants in a knot. A physical encounter gets a different mark from a comparison.

Walk the window once, retaining each thread’s last position. Increment one counter per unit. Record a switch whenever that owner changes. For an incoming owner last encountered at index j, its pause at i is i − j − 1. Leave the value null when no earlier occurrence survives in the window. In VIII.XXIX the narrator explicitly resumes Angelica, yet the earlier scene lies outside the sample. The rhetorical cue survives and the numeric pause stays blank. A “meanwhile” cue likewise records diction alone. Normalize counts by the original window length. Transpose the switches into a directed table of outgoing and incoming threads. Each cell opens its source beats in reading order and the sum equals the changes column above.

## Draw and navigate

Reserve a 176 px gutter. Start at (200, 32) with 48 px columns and 40 px rows. Use one row per declared thread and fixed widths independent of share. Draw the focus path with cubic controls at the midpoint x and each endpoint y. Keep resting rows dotted. At a knot draw one vertical stem to each secondary row. Mark an encounter with a diamond and comparison with two open rings. Crossings alone carry no meaning. Draw measured pauses above the row with their count. Show the fraction in the row header.

Emit SVG groups with stable IDs or replay identical paths in Canvas2D at device scale. Clip to the window with one extra neighbour per side, then hit-test in CSS pixels. Attach an accessible HTML table and 32 px controls in both modes. Left and right step through the window. Up and down visit the selected thread’s occurrences. Enter opens its citation. Escape restores the previous selection. Preserve original positions in the filtered table. Announce the thread, source unit, cue, pause and fraction. Use instant transitions under reduced motion.

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). On white, the three specified inks pass 4.5 to 1 for text. Use a three-pixel focus ring with a paper halo. Retain labels, dash patterns and distinct knot symbols in one-colour printing. Check reflow, focus visibility and spoken output on the eventual renderer. The embedded check exercises the data and palette only.

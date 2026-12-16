# Selection inventory

Run `node tools/inventory.js` for counts or `node tools/inventory.js --json`
for the local editorial report. Both commands read the checkout without
building a site. Run `node --test tests/inventory.test.js` before accepting a
mapping. The [migration plan](normalization.md#migrate-in-reversible-steps)
describes the review sequence.

## Read the evidence locally

From the repository root, generate a standalone HTML report and open it
in a browser.

```sh
mkdir -p .scratch/identity
node tools/inventory.js --html > .scratch/identity/review.html
```

Start with any of the 12 disputes. Compare the Wave 41 finding with the
Wave 42 decision and its sources. **All checks and readings** opens the
full group, including comparisons that address other questions. The
**Selection identities** section links each reviewed group of captions
to its timeline checks. The separate candidate list exposes the same
checks for possible matches awaiting review.

Use the browser’s Find command to reach any of the 235 groups. The report
works offline. Following a citation opens the external source. Regenerate
the file after changing the input data. Keep it out of the public build.

## What changes on the shelf

The [reviewed mappings](../data/selection-identity.json) cover nine local
selections. They preserve every file, series label and caption. Each member
names its sheet and zero-based book position. The inventory guards that
position with the source file, title, series, unit and catalogue ID.

| Collection | Previous shelf | Reviewed shelf | Reason |
|---|---:|---:|---|
| The Name of the Rose | 4 parts | 3 parts | The map and clock name days 4–5 differently. Each describes the same interval. Days 1–3 and 6–7 retain their existing pairings. |
| The Solar Cycle | 12 books | 12 books | The Whorl, Blue and Green, and timeline views share *Return to the Whorl*. The Whorl map keeps its local arc label. |

The old manifest counted 300 spatial titles and the shelf counted 301
titles across maps and timelines. The new shelf counts 300 selections.
In `shelves`, compare `before` and `after` member lists using
`world/index` pointers into `rows`. Only reviewed groups have an `id:`
key. The `title:` groups preserve the previous display convention.
`shelfCounts(worlds, false)` restores that convention for the entire
shelf, including custom specs. Neither adapter changes route order,
selection URLs or source data.

## What still needs review

- **Cross-sheet candidates.** 360 spatial records have one timeline candidate
  apiece using collection, title, series and unit. 60 timeline records attract
  multiple spatial candidates. Use `candidates` and `multiple` to review
  them. This report grants none of these matches a new identity.
- **Visits and context.** `rows` retain all 40,269 stops in order. Each
  route lists zero-based `returns` for later occurrences of a stop and
  keeps explicit visit IDs where available. The 260 pairs in `context`
  flag routed timeline events outside the selection's stated membership.
  `inherited` lists 44 cards, 24 unions and 62 edges whose canonical status
  comes from a compiler default.
- **Evidence.** `works` joins the 235 groups in the
  [earlier register](../research/verification-v6/register.md) to the
  [565 decisions](../research/verification-v7/register.md) by group and
  one-based check number. Each decision retains its evidence class,
  resolution and referenced files beside the original finding. The report
  checks the locators and the 365 file references. It does not certify that
  every visual mark implements each decision. Nine of the 694 guide entries
  have only group-level coverage. All 176 proposed groups remain private.
- **Bible.** `bible` uses canon order and checks verse keys against the
  bundled text. Tobias is book 17, code `TOB`, and check 40. The reading
  numbers in the guides serve only as document anchors.

# Selection inventory

The [works directory](works.md) lists 694 entries in the complete reader, 43 of
them on a reading list.
The catalogue gives each entry its own address. The inventory keeps the
original scope names so an editor can trace a reading to its research group.

| JSON scope | Groups | Entries | What opens from All works |
|---|---:|---:|---|
| `live` | 58 | 261 | The linked atlas sheet and its selection |
| `bible` | 1 | 73 | The corresponding book in the Douay-Rheims Bible reader |
| `proposed` | 176 | 360 | A work figure with selectable marks, source evidence and limits, or a reading-list note for 43 works |

The `proposed` label records the original design phase. All 176 groups
now have entries in the catalogue. The [reading guides](readings/README.md)
preserve the fuller plans and checks alongside the research history.
Where only a listing or credit survives, the figure stays with that evidence.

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
this local editorial report after changing the input data. The reader
includes the checks and decisions with their works and offers
[four further studies](readings/README.md#four-studies-to-explore)
from the relevant entries.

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
titles across maps and timelines. The revised atlas shelf counts 300
selections. Several parts can belong to one of the 261 atlas entries in
**All works**.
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
- **Visits and context.** `rows` retain all 40,232 stops in order. Each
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
  have only group-level coverage in Wave 41.
- **Bible.** `bible` uses canon order and checks verse keys against the
  bundled text. Tobias is book 17, code `TOB`, and check 40. The reading
  numbers in the guides link catalogue records to the corresponding
  reviews. Canonical book codes identify the books in the Bible reader.

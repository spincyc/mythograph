# 23 · Census | Who still holds the office?

[Schema, three instances and executable controls](census.json)

Philoctetes is missing from the line. Protesilaus has died. In both cases someone else commands the ships. A column showing two vacant posts would miss both appointments. A column showing two deaths would make the wounded man disappear from the story.

Use this grammar for a closed set of people whose rank, assignment or documented outcome changes over a sequence of observations. It answers two separate questions. Who remains in the group at a given cut? Who now carries each responsibility?

## Contract and replay

The proposed schema URI identifies this design. Validate each direct member of `datasets` against the embedded Draft 2020-12 schema. Resolve citation IDs within that instance. Person identity is the pair of dataset and person IDs. Display names can repeat. Step IDs are opaque and their array order is authoritative. The unit is people. Ship counts and memory counts stay in the evidence drawer.

1. Initialize one row per roster entry in the first column. Active means included with an assigned role. A declared pool is an editorial comparison group and conveys no office. Rank labels live in the role field. A change from one active role to another replaces the old label without adding a person.
2. Reject unknown IDs, duplicate person and step pairs, edits to the first step and changes following death or confirmed survival through the endpoint. Retain the last documented state until another observation. Each change cites its evidence. A later confirmation belongs at the confirmation cut when the death date is uncertain.
3. Apply a column atomically, then require at most one active holder per exclusive role. Shared roles may repeat. An empty role slot means no holder in this sample. A handoff is the difference between two adjacent occupant IDs. Record both outgoing and incoming IDs, including an empty side. Vacancy duration is a count of observed steps.
4. Count every person exactly once per column. Active, absent, lost, dead and survived sum to the initial sample size. Absent indicates known unavailability. Lost indicates unresolved whereabouts or a documented disappearance under that dataset’s scope. Neither implies death. Only active people occupy posts. Count a death once on entering that state. Compare final totals component by component, including zeros.

Keep investigation order, story order and reading order distinct. To show a different order, rebuild a complete sequence of observations and replay it. Moving rendered columns can make a vacancy follow its replacement. A witness with different evidence gets a separately validated instance. Pin the existing dataset until its replacement passes.

## Three tests of the denominator

| Instance | Initial sample | Last cut | Failure exposed |
|---|---:|---|---|
| Obra Dinn | 60 | 47 memory deaths, 9 other losses, 4 survivors | Counting memories as people |
| Pequod | 6 | 5 dead, 1 rescued | A promotion inferred from a conflicting label |
| Catalogue | 5 | 3 active, 1 absent, 1 dead | Substitution counted as mortality |

### A book with more entries than death scenes

Retain the [earlier manifest IDs](../expansion-v2/obra-dinn.json). The [manifest guide](https://gametoolforge.com/obra-dinn/crew-manifest) includes 52 crew and eight passengers. In the earlier transcription of the [memory list](https://gametoolforge.com/obra-dinn/memories), 44 scenes containing manifest deaths include three double entries. Five other scenes do not add a person to the roster. Select the IX disappearance group and follow 08, 21, 22 and 32 to the [fate guide](https://gametoolforge.com/obra-dinn/all-fates). A disappearance can record survival.

The matrix measures the evidence class at the chapter of the entry. The nine other disappearances remain classified by how they are documented even when a guide supplies an answer. The guide and earlier transcription are secondary. No game session or independent assessment was available.

### A vacancy reconstructed after the wreck

Use [Melville, Gutenberg 2701](https://www.gutenberg.org/cache/epub/2701/pg2701.txt). Raw lines start with the file header. Chapter 27 at 5099 and 5144 assigns Stubb and Flask to second and third place respectively. Chapter 48 at 8983 calls Stubb third. Keep the conflicting label as a disputed reading. No appointment event follows from the discrepancy.

At 21413–21428 the Parsee is missing. At 21713–21720 his body is seen. Open the Epilogue at 21954–21961 to recover the intervening exchange. The earlier bowsman moves into the empty position and the narrator takes the bow. Keep the earlier bowsman anonymous. Tashtego’s end appears at 21927–21943. The other three deaths in this six-person sample are inferred by exclusion when the Epilogue identifies one survivor. Rescue occurs at 21969–21976. The six rows are an analytical sample of the crew.

### Three commands at the muster

In [Butler, Gutenberg 2199](https://www.gutenberg.org/cache/epub/2199/pg2199.txt), Book II, 1262–1291, compare the earlier command with the muster separately for each contingent. Podarces replaces his dead brother. Medon marshals the men whose former leader lies ill on Lemnos. Eumelus leads a third contingent with no prior officer supplied here. The 40, 11 and 7 ships belong to those groups. Their sum of 58 must fail as a people total. This fixture makes no Greek collation or claim to cover every contingent.

## Drawing and interaction

Lay out a 240 CSS pixel label gutter and 96 pixel header. For zero-based row *r* and step *s*, center each mark at (268 + 56*s*, 112 + 32*r*). Width grows by 56 per step and height by 32 per row. Sort stably by group, initial role and ID. Keep names pinned during horizontal scrolling. Wrap long names by expanding the gutter and shifting all centers equally. Place column totals above a common baseline. Never shrink cells to fit a narrow screen.

In SVG use one translated group per row with an uninterrupted thin baseline until the first terminal mark. Use a solid disc for active, ring for absent, question mark for lost, cross for dead and check for survived. Add a labelled chevron on reassignment. Give the first terminal mark its full symbol and subsequent cells a light rule with accessible state text. Above 2,000 cells paint visible rows with two extra rows on either side in Canvas2D. Scale the backing store by device pixel ratio, clip to the viewport and keep the focus overlay in SVG. Derive hit coordinates by inverting the same gutter, scroll and step transform. Keep a synchronized HTML table in either mode.

Toggle between roster, offices and stacked absolute counts. Compute full occupancy before filters so a hidden person cannot create an apparent opening. Show filtered and original denominators together. In the office view, keep the selected holder and jump to their post at the current step. For an unassigned selection retain the person in a pinned detail row. Encode the selection as `#census/<dataset>/<step>/<person>/<projection>`. Invalid fragments reopen the first valid cell and announce the reset.

Use arrow keys within the grid, Home and End for the first and last step, Enter for evidence and Escape to restore the invoking cell. Announce person, step, previous and current role, state, group and evidence type. Ensure 24 by 24 CSS pixel targets, visible focus and a text alternative for every mark. Use navy #193451 and brown #874115 against white. Ink uses #222222 on white with intact shape distinctions. Require WCAG AA contrast of 4.5 to 1 for normal text and 3 to 1 for graphics and focus. Disable animated transitions under reduced motion. Repeat headers on printed pages and split only between complete rows.

Run the Python selfCheck with assertions enabled and the jsonschema package installed. It checks the schema, validates and replays three positive controls, then rejects three structural and eight semantic mutations.

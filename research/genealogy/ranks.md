# Generation rulers for eighteen pedigrees

Every one of 708 cards has a computed row. 72 omit era, including all 55 Dark cards with dates. Three omit house. Preserve explanations for those gaps and expose cycles before drawing descent.

### Run the solver twice

The [field definitions](../../docs/maps.md) distinguish descent, substitution and identity. The [reader](../../atlas/reader/journeys-ui.js) tests for explicit canonical identity. The payload contracts only those equivalences, expands unions with children, omits speculative lines and condenses mutual descent before taking the longest parent path. The first array is rank zero. A row measures the known subgraph. A disconnected person can land in row zero at any date.

In [Odyssey VII](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap07) the girl explains how Arete marries her father’s brother. Hard-aligning spouses erases a generation. In [Dark](../../data/dark-genealogy/geography.json) the two Doppler unions already make a cycle without using bootstrap overlays. Accepting the unmarked Mikkel–Michael identity as a counterfactual adds a second knot. Check the letter in S1E5 and the anniversary in S2E6 before promotion. Retain the cards and expose both paths. Dates on a traveler never imply a unique world.

In [ASOIAF](../../data/asoiaf-genealogy/geography.json) retain acknowledged descent in its own register. Compare Eddard’s conversation with Cersei in *A Game of Thrones*, Eddard XII. The Jon edges are separate inferences. The payload enumerates secret, disputed, inferred and false-belief exceptions, including unions by array index. The audit describes existing encodings. It supplies no new parentage verdict.

| Sheet | Cards | Rows | Missing era | Missing house | Edges to inspect |
|---|---:|---:|---:|---:|---:|
| [middle-earth-genealogy](../../data/middle-earth-genealogy/geography.json) | 48 | 8 | 0 | 0 | 3 |
| [wheel-of-time-genealogy](../../data/wheel-of-time-genealogy/geography.json) | 34 | 4 | 0 | 1 | 0 |
| [asoiaf-genealogy](../../data/asoiaf-genealogy/geography.json) | 46 | 8 | 0 | 0 | 7 |
| [first-law-genealogy](../../data/first-law-genealogy/geography.json) | 36 | 4 | 0 | 0 | 3 |
| [elderlings-genealogy](../../data/elderlings-genealogy/geography.json) | 43 | 5 | 0 | 0 | 5 |
| [malazan-genealogy](../../data/malazan-genealogy/geography.json) | 60 | 4 | 6 | 0 | 4 |
| [second-apocalypse-genealogy](../../data/second-apocalypse-genealogy/geography.json) | 35 | 4 | 0 | 0 | 7 |
| [green-bone-genealogy](../../data/green-bone-genealogy/geography.json) | 24 | 4 | 1 | 0 | 0 |
| [little-big-genealogy](../../data/little-big-genealogy/geography.json) | 32 | 6 | 0 | 0 | 5 |
| [solar-cycle-genealogy](../../data/solar-cycle-genealogy/geography.json) | 41 | 2 | 6 | 0 | 5 |
| [broken-earth-genealogy](../../data/broken-earth-genealogy/geography.json) | 21 | 2 | 2 | 0 | 5 |
| [dune-genealogy](../../data/dune-genealogy/geography.json) | 42 | 5 | 0 | 0 | 3 |
| [hyperion-genealogy](../../data/hyperion-genealogy/geography.json) | 24 | 4 | 2 | 0 | 4 |
| [red-rising-genealogy](../../data/red-rising-genealogy/geography.json) | 59 | 4 | 0 | 2 | 1 |
| [dark-genealogy](../../data/dark-genealogy/geography.json) | 55 | 8 | 55 | 0 | 5 |
| [odyssey-genealogy](../../data/odyssey-genealogy/geography.json) | 59 | 6 | 0 | 0 | 5 |
| [zafon-genealogy](../../data/zafon-genealogy/geography.json) | 23 | 4 | 0 | 0 | 0 |
| [vineland-genealogy](../../data/vineland-genealogy/geography.json) | 26 | 5 | 0 | 0 | 2 |

Leave Min, Lilath and Ephraim unassigned until the grouping rule is chosen. A House, political employer and personal allegiance can give different answers. The [form windows](form-windows.md) use books to scope appearances when an era label is too broad.

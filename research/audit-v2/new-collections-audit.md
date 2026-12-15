# Five collections at map scale

The 18 sheets resolve their stop names. City pairs expose material scale errors in both continental novels. The Iliad needs a schematic warning.

[Data and checks](new-collections-audit.json) · [Baseline 24e3dd9c56429f42f675ae4d0523153d3b307c4e](https://github.com/spincyc/mythograph/tree/24e3dd9c56429f42f675ae4d0523153d3b307c4e)

## What resolves

Every book stop resolves against a named point, event or node on its own sheet. Across the 18 sheets the scan checks 176 positions, 191 routes, 1079 adjacent legs, 1664 file-local reference indexes, 181 event memberships and 119 genealogy nodes. The 176 geographic legs without a matching explicit passage in either direction are listed by book, zero-based route, leg, start and end. They are candidates for visual review. A direct segment can be legitimate.

Read the [epic](epics-audit.md), [Dumas and Stoker](novels-audit.md) and [abbey](abbey-audit.md) reports for passage-level checks. The [plate audit](diagrams-65-audit.md) includes the five analytical companions. A resolved reference index alone establishes no historical or literary fact.

## What the bars would tell a reader

Use [Natural Earth 5.1.2](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/) city points and the four Pleiades representative points in the JSON. Keep longitude first. For every within-sheet pair, multiply Euclidean drawing length by label kilometres divided by bar width. Compare with spherical great-circle distance at radius 6,371.0088 km. Each pair stores the two keys, reference km, drawn km and signed percentage error. The suggested width multiplies the current width by one plus the median fractional error. Review it as a regional approximation only.

| Sheet | Pairs | Median error | Proposed treatment |
|---|---:|---:|---|
| Iliad | 1 | +179.36% | Drop width and units. The ornament renderer will print a schematic note. |
| Aeneid | 6 | +3.93% | Use 154.4 at 38.2° N from the 17-marker fit in ep-15. The six chords imply 158 regionally. Keep Rome as a geographic proxy only. |
| Monte Cristo | 78 | −19.21% | Test 97.1 units for 200 km. The stated 54 units per degree latitude independently predicts this width. |
| Dracula | 66 | +35.42% | Use NV-34’s 156.5 at 46° N. The intercity median implies 164 regionally. Never use the London offsets as street distances. |

Tenedos to Troy illustrates the problem. The same two names span approximately 64 km under the Iliad bar, against 23 km between [island](https://pleiades.stoa.org/places/550912) and [city](https://pleiades.stoa.org/places/550595) representative points. Rescaling the full battlefield from that single chord would introduce false precision. No coordinate in this check identifies a fictional doorway. A reversed Troy–Tenedos bearing on the Iliad sheet deserves review too. Tenedos lies south of Troy in the gazetteer, yet its drawing y is 488 against Troy’s 538. If preserving the schematic orientation, flag the displacement in the geography note.

## Evidence limits

Direct file and numeric checks. Modern city centres, island centroids and ancient site representatives are secondary controls. Widths are inferred and exclude route length, coastlines and fictional interiors.

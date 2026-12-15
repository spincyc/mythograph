# Which map distances survive a change of frame?

Test 24,199 adjacent stop pairs on 74 maps. 318 cross declared panels. 18 of 960 land comparisons warrant review. The Wall fails a conditional length bound. 1,269 expansion entries have separate local keys. [Structured evidence](map-audit.json) · [atlas revision](https://github.com/spincyc/mythograph/tree/2b37264714503e9594810ba2f6384fc356373f25).

## What was tested

Use [sheet coordinates](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json) in their [declared frames](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/docs/maps.md). Each pair connects adjacent stop names in the authored array. Bends, scale changes, waiting, flashback and repetition can all intervene. A chord can disprove an upper bound only after both endpoints, projection and unit have been justified. Use the raw counts to size the review.

| Measure | Count |
| --- | ---: |
| Maps | 74 |
| Place keys | 3,669 |
| Estimated, including whole sheets | 2,264 |
| Book and overview selections | 349 |
| Route records | 8,321 |
| Stop appearances | 32,520 |
| Directed pairs, distinct within each sheet | 7,567 |
| Adjacent pairs involving an estimate | 16,915 |
| Separator crossings | 318 |

For every sheet, the sidecar returns its widest chord with file and stop index for replay. The panel register gives **every** adjacent pair crossing a declared x or y separator. Render a panel transfer before offering any measurement. Inspect implicit boundaries separately, such as the enlarged Pacific habitat and Atlantic inset on the [Rifters section](../../data/rifters-abyss/geography.json).

Two [Malazan keys](../../data/malazan/places.json), Kolanse City and Kolanse, share (461.9, 714.5). Keep both selectable and preserve the scope. No adjacent route pair consists of two different places with the same coordinates.

## Diagnostic measurements

The [geodetic register](real-world-gazetteers.md) supplies source IDs, positions and the ellipsoid. Apply the local engraved scale to the grid chord. Screen absolute residuals above 15 percent or 15 degrees. Keep distances below 300 metres in the three urban frames and below five kilometres elsewhere outside that test. This is a review budget, with no statistical significance or survey accuracy implied. The long pairs are correlated through shared controls.

| Sheet | Tested pairs including local | Local | Review |
| --- | ---: | ---: | ---: |
| [ulysses](../../data/ulysses/places.json) | 10 | 0 | 1 |
| [mrs-dalloway](../../data/mrs-dalloway/places.json) | 6 | 1 | 1 |
| [zafon](../../data/zafon/places.json) | 6 | 1 | 0 |
| [between-two-fires](../../data/between-two-fires/places.json) | 190 | 3 | 2 |
| [journey-to-the-west](../../data/journey-to-the-west/places.json) | 36 | 0 | 0 |
| [gravitys-rainbow](../../data/gravitys-rainbow/places.json) | 190 | 0 | 4 |
| [mason-dixon](../../data/mason-dixon/places.json) | 66 | 0 | 10 |
| [blood-meridian](../../data/blood-meridian/places.json) | 105 | 0 | 0 |
| [border-trilogy](../../data/border-trilogy/places.json) | 351 | 1 | 0 |

**First repair candidate** · The [Tangent Point](../../data/mason-dixon/places.json) to Post Mark’d West runs 90° on the sheet, against 30.662° between the [inventory references](https://mdlpp.org/data/stones.json). The current drawing makes the two points level and gives 5.03 km instead of 9.45 km. Compare the inventory’s separate Milestone 0 before touching either mark. Six of the Mid-Atlantic review pairs involve New York. A shared origin can multiply one displacement into several alerts.

**Check the feature type first** · The London parliamentary complex to Cenotaph comparison yields 229 m on the map against 370 m between register points. A bell, tower and parliamentary footprint need separate identifiers. Dublin’s Amiens Street Station to Custom House similarly tests two buildings, with 510 m on the map against 386 m between catalogue points. For Villeneuve-lès-Avignon to Orange the bearing residual exceeds 45°. Inspect the enlarged papal detail before adjusting the region.

**Marine exception** · Test [Moby-Dick](../../data/moby-dick/geography.json) by longitude. A Mercator equatorial scale is inapplicable to arbitrary grid chords. Ten of fifteen pairs exceed four grid units of longitude residual. Callao to the St Helena proxy spans 315.10 units, against 364.88 expected. A discrepancy that large outside New England merits a separate check of the equatorial bar before relocating any ports.

## Literary checks

The [constraint ledger](fictional-constraints.md) distinguishes observations from directional proxies. Read the result in its own units. In particular, the three Middle-earth rows test chronological progression along one axis. Their calendar gaps alone cannot determine a walking speed.

| Edge | Start → end | Grid length | Check | Result |
| --- | --- | ---: | --- | --- |
| road0 | Bree → Weathertop | 64.338 | east | compatible-sign |
| road1 | Weathertop → Last Bridge | 74.113 | east | compatible-sign |
| road2 | Last Bridge → Ford of Bruinen | 66.108 | east | compatible-sign |
| wilderland | Lake-town → Erebor | 25.993 | north | compatible-sign |
| wall | Shadow Tower → Eastwatch-by-the-Sea | 162.003 | wall | scale-conflict |
| castles | Castle Black → Eastwatch-by-the-Sea | 76.0 | east | compatible-sign |
| up | Emond's Field → Watch Hill | 15.232 | north | compatible-sign |
| down | Emond's Field → Deven Ride | 14.142 | south | compatible-sign |
| let | Hiroth → Letheras | 62.201 | south | compatible-sign |
| reach | Gont → Atuan | 192.271 | south | rejected-proxy |
| island | Juan de Fuca Ridge (Beebe Site) → Vancouver Island | 214.965 | island | compatible-proxy |

* The [Wall](https://www.westeros.org/Citadel/SSM/Category/P397) fails a length bound under uniform scaling. The [Earthsea report](https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf#page=23) rejects the deliberately wrong Atuan origin. The [island test](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Starfish.pdf#page=194) uses a marker instead of the closest coast.
* The [Piranesi route](../../data/piranesi/piranesi.json) still has a single approach to the Ninth Vestibule in route 11. Keep three [stairway arrivals](https://www.cbsnews.com/amp/news/book-excerpt-piranesi-by-susanna-clarke/) even when there is no separate coordinate for a stair.
* 44 other ledger rows lack a grid predicate here. A local shaft, dream, delayed message or comparison of clocks can be preserved without inventing speed or a coordinate.

## Expansion handoff

The 37 starter gazetteers in [Wave 5](../expansion/ranking.md) and [Wave 8](../expansion-v2/ranking-broad.md) have 1,269 local rows. All have IDs unique within their own file, evidence labels, locators and reference lists. A case-sensitive pass finds 20 candidate rows matching an atlas control or a modern label. These include Luoyang, Baltimore, London and Falmouth. Compare the civil period, feature extent and actual presence before connecting anything. A city named in a departure notice need not be a witnessed visit. The remaining records have no exact join in this small control vocabulary.

Full route adjacency, declared-panel and collision checks. Sampled evidence constraints. No personal speed ceiling imposed. Neither a short chord nor an unchanged sign proves a journey feasible. No diagnosis of every literary placement from geometry alone.

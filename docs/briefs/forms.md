# The Four-Tier Canonical Form Guide

Read [the Unified Museum-Print Visual Standard](README.md) first. This guide defines Mythograph’s **four-tier canonical artifact hierarchy** (strict production order), explains which chart form belongs to each tier, specifies museum-print layout rules on the shared **1400 × 960** grid (keeping ≥14–16 units clear inside the border rule, resting type ≥11 and primary labels ≥15), and documents how each form avoids common failure modes.

For procedural helpers see [the drawing kit](../kit.md); for exact JSON fields see [map specifications](../maps.md); for the shared stock palettes see [docs/styles.md](../styles.md).

## Four-tier canonical hierarchy (strict production order)

For repairs to a published set follow [step 5](../algorithm.md#5--draw).

Every book produces strictly non-speculative canonical sheets in Tier 1 → Tier 4 order. **`"speculative"` visuals are disallowed**; textual doubts, riddles, `epistemic_threads`, and `hypotheses` remain strictly archival inside `sources/<group>/structures.json`.

| Tier | `tier` value | Artifact class | Chart forms | Styles | Production order |
| --- | --- | --- | --- | --- | --- |
| **Tier 1** | `"timeline"` | **2D Multi-Axis Zoom-Resolution Timelines** | [Timeline](#timeline) (`timeline`) | Chronicle · Blueprint · Ink | **Always first** (required lead sheet for works with ≥4 chronology events) |
| **Tier 2** | `"atlas"` | **Maps, City Plans, Cutaways & Spatial Diagrams** | [Map](#map) (`land`), [City map](#city-map) (`land` + `survey: true`), [Star chart](#star-chart) (`stars`), [Cutaway](#cutaway) (`elevation`), [Phases](#phases) (`land` + `phases`) | Parchment / Folio · Relief / Blueprint / Survey · Ink | **Second** (paired side-by-side with Tier 1 timelines) |
| **Tier 3** | `"relations"` | **Genealogies, Character Relations & Progressions** | [Family tree & Relations](#family-tree) (`genealogy`, `relations`, `genealogy:relations`, `diagram:board`) | Pedigree / Folio · Obsidian · Ink | **Third** |
| **Tier 4** | `"structure"` | **Canonical Structural Systems of Works** | [Structural board](#board) (`diagram:board` or structured archetypes) | Folio · Obsidian · Ink | **Fourth** |

---

## Tier 1 — Timeline

<a id="timeline"></a>

**First in a new set** for any work with chronology (`≥4` events). A Tier 1 timeline is an analytical, print-grade 2D coordinate chart in the shared **Chronicle**, **Blueprint**, and **Ink** styles — **never** an axis-less painted scene (`picture` mode is retired).

### Multi-axis 2D projections

Expose as many meaningful 2D axes as fit the work via `geography.dynamic.projections`, `projectionLabels`, `tracks`, and `theaters`:

| Projection ID | Axes | Best for |
| --- | --- | --- |
| `story` | Story Time × Worlds / Realms / Tracks | Multi-realm epics, deep-time histories, parallel subplots |
| `reading-2d` / `reading` | Story Time × Reading Order | Flashbacks, frame narratives, nested accounts, nonlinear books |
| `theaters` | Story Time × Geographic Theaters | Multi-continent or multi-planet campaigns |
| `volumes` | Story Time × Volumes / Books | Multi-volume series and prequels/sequels |
| `characters` | Story Time × Characters / Parties | Ensemble narratives and converging lifelines |
| `dual` / `curve-2d` | Coupled dual clocks or dilation curves | Time dilation, parallel worlds running at different rates |

Choose the base `archetype` (`chronicle`, `braid`, `clock`, `warp`, or `cycle`) to match the primary temporal geometry of the text.

### Progressive 3-tier semantic zoom resolution

Design every Tier 1 timeline so it reads cleanly both as a framed print and under deep interactive zoom using `lod` (`0..4`) and `minZoom`:

| Zoom tier | Magnification | What renders |
| --- | --- | --- |
| **Print overview** | `1×` | Major structural milestones (`major: true`, `minZoom: 1`), era/track bands, axis ticks, major causal/temporal links, and a subtle **density rug** showing full event cadence without text clutter |
| **Chapter / arc resolution** | `1.6×` | Chapter and arc turning points (`minZoom: 1.5–1.8`), secondary spans, and mid-tier causal links |
| **Full scene resolution** | `2.8×+` | Complete scene-level chronology (`minZoom: 2.6–3.0`), fine beat labels, and full cross-links |

### Linkage for every located event (`place_ids[]`) & side-by-side map sync

Account for every event. When the book places a scene, carry every canonical `place_ids[]` entry from its `scene_id` in `sources/<group>/scenes.json` via `tools/kit/source.js`. If the scene is unlocated, explain why in `no_place`. A location named only in the text can be recorded under `other_places`. Check these exceptions against the book and report them separately. Never assign an invented map pin to a reflection or an editorial appendix. In Mythograph’s side-by-side reader view, hovering or selecting a linked timeline event highlights its location(s) on the paired Tier 2 map(s) while keeping pan and zoom completely independent on both panes.

### One clock

<a id="one-clock"></a>

A ruler is a promise that equal lengths are equal times. Few books keep it: most have a stretch with dates, a stretch told in days, and a stretch where only the order is known.

- **Say what is measured.** Each era in `chronology.json` has a `clock`: `years`, `days`, `hours`, or `order`. The view gives `axis_title`, the same in plain words, and the generator passes it on as `geography.axis.measures`, which prints it in the key at rest: “Days of the journey”, or “In order, not to scale”.
- **No length without a measure.** Where the clock is `order`, no gap and no bar says how long anything took. Give the span its `duration` in words, and call the bars in the key what they are, with `key_labels.span`.
- **A tick is a fact.** Every mark on the ruler stands in `axis_marks` of the view with `refs`. A year typed into a generator is a year nobody checked. Do not turn a chapter number or the order of volumes into years.
- **One happening, one time.** A milestone at rest stands among the scenes it `covers`.

`node tools/check-clock.js --sheet <sheet>` holds the plate to this.

**Build with:** [`timelineSheet`](../kit.md#sheetstimelinejs) (`standard: 3`, `tier: "timeline"`).

**Goes wrong as:** axis-less painted timelines (`picture` mode); resting `1×` label pile-ups instead of 3-tier semantic zoom; events missing `place_ids[]`; dates running against axis order; a ruler that looks like years and counts chapters; a bar for ten years shorter than a bar for one summer; links slicing across event labels; speculative alternate-theory timelines.

---

## Tier 2 — Atlas (Maps, City Plans, Cutaways & Spatial Diagrams)

Every Tier 2 plate uses Mythograph’s shared archival museum-print styles (**Parchment / Relief / Survey / Folio / Blueprint / Ink**) and follows one strict architectural rule:

> **Strictly reference-only base plates + dynamic `geography.overlays[]` + dynamic solo character routes & `character_groups`.**

At rest, a Tier 2 plate renders **only the reference geography or architecture**. Never bake character paths, custody tracks, story-moment vignettes/cartoon figures, `warning`/event callouts, or route `owners` (`K.belongs`) onto a base map.

### One ground

<a id="one-ground"></a>

All the maps, plans and cutaways of a book are pictures of one ground. A reader opens them side by side, so a town that lies north on one and beside the lake on the other makes both worthless.

**Every view says what its plate means,** in `axes`:

| Plate | `across` (left to right) | `down` |
| --- | --- | --- |
| Map or plan, north at the top | `E` | `S` |
| Section from west to east, seen from the south | `E` | `depth` |
| The same section seen from the north | `W` | `depth` |
| Decks on a moving ship, with no fixed heading | `none`, with `why` | `depth` |
| No direction at all, as on a chart of the stars | `none`, with `why` | `none` |

`none` is for plates that have no direction, not for those that got it wrong: it is refused when more than a third of the places also stand on a plan. A section also names in `says` the caption that tells the reader at rest which way it is cut and which way one looks. Places in a frame of their own go into `insets` with their own `across` and `down`.

**The ground is laid once,** in `tools/generators/<group>/ground.json`: for each world, `at` gives every shared place its `[east, north]`, and `basis` says what the book fixes and what is estimated. Start it from a plan that stands (`check-ground.js --group G --draft PLAN`), hold it against the book (`--ground`), and draw from it: `onPlan` and `onSection` in [`tools/kit/ground.js`](../kit.md#groundjs) turn it into points of the plate. A generator that types its own places will drift.

**The plan leads.** On a plan both directions can be checked, on a section only one. Where they disagree, the section is drawn again. If the plan is wrong, the ground is mended and both are.

**Lengths too.** The one scale bar is `geography.scale`, never two strokes and a number, because then `check-ground.js` can hold it against the distances in `bearings`. If the book’s distances fit no single scale, draw no bar and say so on the plate.

**A guess looks like one.** A place that no record places stands under `estimates`. The note names what is a guess: “unnamed lanes are estimated” is false when most of the named places are.

### Toggleable world overlays (`geography.overlays[]`)

Layer canonical world phenomena — such as Earth-Fae currents, the Forest Canopy, storm fronts, political borders, magical barriers, or seismic fault zones — as toggleable overlays in `geography.overlays[]` (`kind`: `current`, `barrier`, `fault`, `front`, `zone`, `route`, `annotation`; each with `id`, `label`, `note`, `defaultOn`, optional `lines`, `polygons`, `markers`). Readers can toggle each phenomenon cleanly on or off over the reference plate without polluting the base map.

### Unbroken solo character paths & `character_groups`

Lead every volume in `books[].routes` with **one unbroken protagonist route** (`routes[0]`) tracing their full arc across the sheet, followed by individual solo routes for each major companion or antagonist, plus `members`-backed `character_groups` for traveling companies or factions. Never split one protagonist into partial chapter-chunk sub-routes (“Part I”, “Act II”), and never bundle separate travellers into grab-bag routes. Use `passages.json` to follow drawn roads/rivers/coasts and record narrative cuts cleanly with `break`.

### Map

<a id="map"></a>

**Use it** when geography, terrain, seas, roads, and distances shape the work (`chart: "land"`, `tier: "atlas"`).

- **Compose:** Fit the primary geography cleanly across the 1400 × 960 frame. Keep `flat` and `conic` projections north-up when using `geography.compass`; use `polar: true` for polar projections. For invented lands without compass orientation in the text, omit the compass and scale bar and explain why in `note`. Use `panels` for multi-scale insets; give another world or off-map realm a framed inset rather than standing it in open sea.
- **Real ground:** Project public-domain Natural Earth vectors via `tools/kit/map.js` (`flat`, `conic`, `polar`, `globe`) and place towns from cited gazetteer `real_geo` coordinates in the sources, never from numbers in the generator.
- **Invented ground:** Take every position from the [one ground](#one-ground), which holds the bearings and distances of the book. Turn travel times into distances with one stated pace, and compare them. Sculpt plausible coasts, deltas, ranges, and rivers with `tools/kit/terrain.js`; mark conjectured positions as `estimates`.
- **Zoom first, split last:** Do not split a world map into regional `land` maps when camera zoom (`<= 4×`, backed by `5600 × 3840` HD relief and 3-tier vector LOD) already shows the theater cleanly. Add a second spatial sheet only for: (1) an urban street plan (`survey: true`, ≥4× scale), (2) an architectural `elevation` cutaway, (3) a distinct geological epoch or sunken landmass, (4) a single settlement holding >40% of a volume’s protagonist stops across ≥12 places, or (5) a tiny precinct exceeding `>6×` parent polygon resolution.
- **Coastline inheritance:** Any justified sub-regional map must crop and affine-project verified polygons from its parent `land.json` — never smooth a sparse oval into a floating blob coast or draw 4-corner rectangular forest/desert patches.

**Sizes:** Country/sea titles 18–30; ranges/rivers/regions 12–18 (`along` curve when helpful); 3–8 `major` settlements; 12–40 standard settlements; zoom-gated landmarks in `places.details` (`minZoom: 1.5–2.5`); 4–8 `places.regions`; resting type ≥11 (≥15 for primary labels).

**Goes wrong as:** baked character routes or event captions on the resting plate; oval floating coastlines or 4-corner rectangular biomes; duplicate regional sheets for zoomable theaters; fractured protagonist sub-routes; straight-line journeys crossing open sea; unlabelled estimates.

### City map

<a id="city-map"></a>

**Use it** when streets, gates, bridges, quarters, and walking distances govern the story (`chart: "land"`, `survey: true`, `layout: "urban"`, `tier: "atlas"`).

- Draw the river, walls, gates, and primary arterial streets first; grow invented city blocks cleanly with [`citySheet`](../kit.md#sheetscityjs) and state which elements are text-fixed vs. reconstructed in `note`.
- Follow the exact same reference-only base plate + dynamic `geography.overlays[]` + solo route / `character_groups` rules as continental maps. Route every journey through gates and across bridges, never through masonry walls. No tool sees this yet on a plan without a coast: follow each journey by eye.
- Keep `night: true` only when a city’s lighting is explicitly part of its architectural survey; stay within the shared stock styles.

**Goes wrong as:** identical bent grids; streets ending at rivers without bridges; walls with no gate where a road enters; baked character trails or story captions on the base plan.

### Star chart

<a id="star-chart"></a>

**Use it** for travel between worlds, orbital systems, or stellar sectors (`chart: "stars"`, `tier: "atlas"`).

- Arrange systems so spatial hierarchy (core, rim, jump corridors, orbital zones) reads immediately. Use `bodies`, `orbits`, `belts`, `lanes`, and optional `geography.overlays[]` (e.g. jump-gate networks, imperial borders) cleanly within the shared stock styles.
- Keep resting star plates strictly reference-only and layer vessel/character voyages dynamically through `books[].routes`.

### Cutaway

<a id="cutaway"></a>

**Use it** for architectural buildings, castles, ships, stations, towers, mines, caverns, or vertically layered structural spaces (`chart: "elevation"`, `tier: "atlas"`).

- **Choose the line first.** A section can show only what lies along one line. Lay a ruler on the plan of the same places and choose the line that passes through the most of what matters, such as from the hills through the town to the harbor. Then `across` is that way, and the places stand on the plate in the order in which the line meets them.
- **What lies off the line** has three honest places: behind the cut, smaller and higher; in an inset; or not on this plate. It never moves along the line to fill a gap. Two places at right angles to the line stand close together on it, however far apart they are.
- **When no line will do,** because the places lie all around, a cutaway is the wrong form. Draw the plan, or cut one building.
- **Spread, never swap.** Give a crowded stretch more room with `even` in `onSection`. It changes distances, which a section need not keep, and never the order.
- **Unified museum-print cutaway craft:** Render clean, legible architectural cross-sections in Mythograph’s shared **Folio**, **Blueprint**, and **Ink** styles — measured walls, decks, shafts, chambers, foundations, architectural hatches (`brick`, `diagonal`, `cross`, `horizontal`, `wave`), altitude axes or scale rules where the text fixes heights, and optional toggleable `geography.overlays[]` (e.g. airflow, light shafts, magical currents, siege breaches).
- **Zero resting story captions is valid and preferred:** Like base maps, a clean Tier 2 architectural cutaway does not require baked story captions at rest; dynamic character routes (`books[].routes` routed through doorways and stairs via `passages.json`) and `overlays` carry the narrative movement cleanly.
- **Retired approaches:** Do **not** build dark-ground chiaroscuro storybook paintings (`horizon: 958` painted landscapes), cartoon `cast.js`/`folk.js` character dioramas, copy-pasted stick creatures, lollipop trees, or sawtooth zigzags.

**Build with:** [`cutawaySheet`](../kit.md#sheetscutawayjs), `tools/kit/ground.js`, `tools/kit/shapes.js`, and `tools/kit/buildings.js` (keep plate under 320 KiB).

**Goes wrong as:** places strung out by story or by looks, so that the section puts the lake on the side where the plan has the town; no word of which way it is cut; a drawn compass on a plate whose places keep no direction.

### Phases

<a id="phases"></a>

**Use it** when one fixed architectural or geographic plan changes across 3–6 dated stages — a siege, battle, fire, or flood (`chart: "land"`, `phases`, `tier: "atlas"`).

- Repeat one identical base plan across 3–6 windows via [`phasesSheet`](../kit.md#sheetsphasesjs). Give each stage a date/locator and draw only what changes; keep losses permanent in subsequent frames; distinguish sides by both colour and line treatment so monochrome Ink stays crystal clear.

---

## Tier 3 — Relations (Genealogies, Character Relations & Progressions)

<a id="family-tree"></a>

**Third in production order** (`tier: "relations"`). Covers both canonical bloodline pedigrees and non-blood character networks, faction allegiances, oaths, offices, and character/group progressions across volumes — all rendered in Mythograph’s shared **Pedigree / Folio**, **Obsidian**, and **Ink** styles.

### Two Tier 3 forms

| Form | `form` value | When to use | Lineage check |
| --- | --- | --- | --- |
| **Bloodline pedigree** | `"genealogy"` (or `"genealogy:bands"`, `"genealogy:facing"`, `"genealogy:fan"`) | Descent, marriage, adoption, succession, cloning, or canonical identity transfer drives the work | Enforces the **≥60% lineage floor** (`tools/review/lineage.js` — descent, marriage, adoption, succession, copying, canonical identity transfer) |
| **Character relations & progressions** | `"relations"`, `"genealogy:relations"`, or `"diagram:board"` | Oaths, patronage, faction membership, institutional offices, rivalries, alliances, or character/group role shifts across volumes | **Not restricted to the blood-only 60% floor** — tracks canonical social, political, and progression ties cleanly |

### Composition and legibility rules

- **Clear archival hierarchy:** Order generations top-to-bottom on pedigrees (`bands`, `facing`, or `fan` compositions in [`genealogySheet`](../kit.md#sheetsgenealogyjs)), or group by faction/era/progression stage on relation plates. Place linked individuals adjacent to minimize crossings (aim `<1` crossing per 10 people).
- **Zoom-1 connectivity:** Keep primary cross-band ties visible at `1×` zoom so bands never look visually severed; reserve minor secondary ties for selection focus or closer zoom.
- **Consistent museum typography:** Keep cards legible (resting type ≥11, anchor figures highlighted with `solid: true` and `size: 13–16`), unify couples with `unions`, track aliases/titles/masks on one card via `forms` (or co-hosted pairs via `capsule`), and use `certainty` (`canonical`, `inferred`, `disputed`, `false-belief`) faithfully — never speculative hypothesis branches.
- **Tours:** Auto-registered node stops let `books[].routes` trace a lineage, succession, or character progression through the sheet.

**Goes wrong as:** severed lower bands with >50% of ties hidden behind `minZoom > 1`; lines running through cards or words; a non-blood cast mislabelled as bare `form: "genealogy"` instead of `relations`; one person duplicated across two cards instead of `forms`; ungrounded speculation.

---

## Tier 4 — Structure (Canonical Structural Systems)

<a id="board"></a>

**Fourth in production order** (`tier: "structure"`). Strictly non-speculative structural systems explicitly grounded in the primary text, rendered in Mythograph’s shared **Folio**, **Obsidian**, and **Ink** styles.

### What belongs in Tier 4

- **Magic & world systems:** Documented rules, schools, currents, elemental laws, costs, and interactions explicitly described in the text.
- **Class, rank & institutional hierarchies:** Guilds, priesthoods, military commands, noble orders, courts, and offices with cited holders.
- **Institutional rosters:** Crews, companies, councils, or garrisons (≥8 named members with ≥3 dated changes: joined, promoted, departed, killed) laid out across volumes.
- **Calendars & almanacs:** Canonical months, seasons, liturgical or astronomical cycles, and dating systems used by the book.
- **Cosmologies:** Documented orders of realms, spheres, or worlds (≥5 text-fixed realms with stated relations; use a Tier 2 cutaway when vertically cross-sectioned).
- **Object custody chains:** Canonical chains of ownership for pivotal artifacts, letters, blades, or relics where every transfer cites its chapter.

### Strictly disallowed in Tier 4

- Unreliable-narrator riddle boards, competing identity hypothesis boards, `geography.hypotheses` toggles, or any sheet scoping `epistemic_thread_ids` or `hypothesis_ids`. All textual riddles and doubts stay strictly archival in `sources/<group>/structures.json`.

### Composition and craft (`diagram:board`)

- Build deterministically with [`boardSheet`](../kit.md#sheetsboardjs) and declarative helpers in [`tools/kit/board.js`](../kit.md#boardjs) (`grid`, `correspondenceComb`, `nestedFrames`, `custodyRibbon`, `roster`, `gateRing`, `tornTrunk`, `meaning`).
- **Clean uniform museum cards are welcomed:** Do not distort card sizes artificially to avoid uniformity — use a crisp `grid` where items are peers, and reserve stepped sizes for genuine structural hierarchy.
- **Meaningful axes & restraint:** Assign every mark to a meaningful coordinate, keep card text concise (≤12 words on a card; details live in `note`), use palette colour names (`red`, `orange`, `gold`, `green`, `teal`, `blue`, `violet`, `rose`, `ink`) strictly with `means` keys, and verify every mark reads clearly in monochrome Ink.
- **Curated tours:** Attach `books[].routes` step-through tours whenever a structural board follows an order (e.g. a custody chain, institutional succession, or letter sequence).

**Goes wrong as:** speculative riddle/hypothesis boards; walls of prose stuffed into cards; decorative wheels where the book has no cycle; unkeyed colours; text under 11 units; empty `routes: []` on sequential structures.

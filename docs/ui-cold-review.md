# Reader UI Cold Review & Architecture Rewrite

A candid audit of the Mythograph interactive reader workspace (maps, cutaways, star charts, genealogies, timelines, and analytical diagrams) before and after consolidating artifact navigation and sheet configuration.

## 1. Cold Audit of the Previous UI

Evaluated live in headless Chromium at desktop (`1360×900`) and phone (`390×844`) across multi-sheet collections (*Pirate Freedom* — 3 sheets across map, genealogy, timeline; *The Solar Cycle* — 6 sheets across 2 land maps, 1 elevation cutaway, 1 epistemic diagram, 1 genealogy, 1 timeline).

### Quantified Fragmentation (Before)

| Dimension | Before | Concrete locations |
|---|---|---|
| **Artifact / sheet switching** | **2 redundant, conflicting locations** (plus return pill) | 1. Header center `#companions` (`Map 1`, `Map 2`, `2`, `Diagram`, `Genealogy`, `Timeline`, `Map 3`)<br>2. Left drawer top `#mapSwitch` / `#mapTabs` (`Urth`, `Blue & Green`, `Epistemic & Consciousness Map`, `Genealogy`, `Timeline`, `The Whorl`)<br>3. Floating `#navBackPill` |
| **Sheet configuration & selection surfaces** | **4 disconnected viewport corners** | 1. **Header center (`#styles`)**: Plate palette (`Parchment / Relief / Ink`, `Pedigree / Obsidian / Ink`, etc.)<br>2. **Header right (3 popovers hidden among 7 unlabeled icons at 1360 px)**: `#regionsBtn`, `#layersBtn`, `#keyToggle`<br>3. **Left drawer (`#drawer`)**: Unpartitioned vertical dump of `#mapSwitch`, `#seriesSwitch`, `#levelsQuick` (duplicating `#layersMenu`), `#dynamicPanel` (Curated Views, Panels, Cone, Lenses, Actors, Loops, Arcs, Realms), buried `#diagramIndex`, unstyled `#visitOpening`, `#travel`, `#follow`, `#record`<br>4. **Bottom floating bar (`#dynamicBar` / `#dock`)**: View Mode / Projection tabs (`#dynModes`), Scope (`Fit \| Full`), duplicated Lens cycler (`#dynScope`), duplicated Share button (`#dynLink`), Reset, and always-on scrubber |

### Specific UX & Visual Failures Observed

1. **Duplicate, contradictory sheet switchers:** On *The Solar Cycle*, the header bar labeled sheets `Map 1`, `Map 2` (collapsing to a bare `2` on phone!), `Diagram`, `Genealogy`, `Timeline`, `Map 3` — hiding that `Map 1` is *Urth*, `Map 2` is *Blue & Green*, and `Map 3` is actually *The Whorl* (an elevation cutaway). Immediately beneath it, `#drawer` repeated all six sheets with their real names (`SHEETS 6`), consuming ~100 px of vertical drawer space on every sheet.
2. **Mystery-icon header overload at desktop width (`1360×900`):** Packing `#companions`, `#styles`, three config popovers (`Regions`, `Display`, `Key`), and four page utilities (`Search`, `Share`, `Notes`, `Export`) into one 54 px bar triggered `@media (max-width: 1510px)`, stripping text labels from all seven right-hand buttons. At standard laptop width (`1360 px`), readers faced seven unlabeled icon buttons alongside truncated sheet titles (`The Solar Cycle · Epistemic & ...`).
3. **Config split between left drawer and bottom bar:** On dynamic sheets, choosing a **View Mode / Projection** (`Full Plate / Panel / Lineage Cone / Era Scrubber`, `Calendar / Worlds / Causal Loop / Reading Order`, `All Layers / Narrator Mask / Stated (I) / Gaps (II-III)`) lived at the bottom of the canvas (`#dynamicBar`), while choosing the **Panel / Cone depth / Curated View / Actor / Loop / Lens** for that exact same view lived in the left drawer (`#dynamicPanel`), changing the **Plate Style** lived in the top center (`#styles`), and toggling **Display Layers** or **Key** lived in top-right popovers (`#layersMenu`, `#key`).
4. **Duplicated controls across corners:**
   - Relationship / Diagram Lenses appeared in both `#dynamicPanel` and `#dynamicBar` (`Lens: All ties` / `All Lenses`).
   - Deep-link sharing appeared in both header `#shareLink` and bottom bar `#dynLink`.
   - Elevation "All levels" (e.g., *All 64 Ringdoms*) appeared in both `#levelsQuick` in the drawer and inside `#layersMenu` in the header.
5. **Buried content index & unstyled guided reading link:** On *Pirate Freedom · Genealogy*, eight tall Curated View cards (~530 px stacked) pushed `Houses & Panels`, `Lineage Cone`, `Relationship Lens`, and `People & entities · 31` completely below the fold. On map sheets (*Urth*, *Pirate Freedom*), `#visitOpening` rendered as a raw bold underlined 6-line prose link jammed between Sheets and Volumes.
6. **Severe mobile chrome crowding (`390×844`):** Stacking a 3-row wrapped `<header>` (~120 px) + top-right zoom pill (~46 px) + always-visible 3-row `#dynamicBar` (~114 px) + open bottom `#drawer` (~363 px) left only ~188 px (~22% of the viewport height) for the actual genealogy or diagram plate.

---

## 2. Target Information Architecture (After)

The rewritten reader workspace separates concerns cleanly into **two primary chrome surfaces** plus a **contextual bottom scrubber that appears only when active**:

| Dimension | After | Exact structure |
|---|---|---|
| **Artifact / sheet switching** | **1 primary workspace bar** | Integrated second tier of `<header>` (`#mapSwitch` / `#mapTabs`), visible only on collections with ≥ 2 sheets. Shows real human-readable sheet names, color-coded visual-form dot (`.chart-dot`), and concise form badge (`Map`, `Cutaway`, `Tree`, `Timeline`, `Diagram`) only when distinct from the sheet name. Full `role="tablist"` keyboard navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`), smooth horizontal overflow for 6+ sheets. Eliminates duplicate `#companions` in header Row 1 and duplicate `#mapSwitch` inside `#drawer`. |
| **Sheet configuration & content selection** | **1 unified collapsible Inspector (`#drawer`)** with 2 explicit tabs | **Explore** (`#paneExplore`): Guided Reading card (`#visitOpening`), Regions/Eras/Zones jump (`#regions`), Series (`#seriesSwitch`), Plate/Event/Figure Index (`#diagramIndex` — prominent near top, never buried), Volumes/Parts (`#travel`), Active Routes & Travelers (`#picker`), Follow & Stop Record (`#follow`, `#record`).<br>**View** (`#paneView`): Unified Reset bar (`#dynReset`), Plate Style (`#styles`), View Mode / Projection & Scope (`#dynModes`, `#dynScope`) + Scrubber toggle (`#dynScrubToggle`), Curated Views (compact collapsible accordion) & chart-native filters (`#dynamicPanel`), Elevation Levels (`#levelsQuick`), Display Layers & Presets (`#layersBtn`/`#layersMenu` inline), and Plate Key (`#keyToggle`/`#key` inline). |
| **Global page utilities** | **Top header Row 1 right (4 labeled actions)** | `Search`, `Share`, `Notes`, `Export` — readable labels at `1360 px` and a compact single 44 px row on `390 px` mobile. Zero config popovers or style switches in Row 1. |
| **Playback / Timeline / Stage scrubber** | **Contextual bottom bar — ONLY when active** | `#dock` appears only when a geographic/cutaway route is active. `#dynamicBar` appears only when a timeline playhead, genealogy era scrubber, or diagram stage step is active (triggered from `View`, `Space`/`[`/`]`, event callout, or `?event=`/`?step=` deep links) and contains only `[▶] [‹] [slider] [›] [Readout] [×]` (~42 px single row on desktop and mobile). |

### Quantified Reduction (Before → After)

- **Artifact switcher locations:** `2` conflicting switchers → **`1`** canonical readable Artifact Strip.
- **Configuration & selection locations:** `4` disconnected corners (header center, header right popovers, left drawer, bottom bar) → **`1`** unified 2-tab Workspace Inspector (`Explore` | `View`).
- **Top header right buttons:** `7` unlabeled icons at 1360 px → **`4`** clearly labeled utilities (`Search`, `Share`, `Notes`, `Export`).
- **Mobile top chrome height (`390×844`):** `120 px` (3 rows) → **`80 px`** (2 rows on multi-sheet collections; `44 px` on single-sheet works).
- **Mobile resting bottom bar height (`390×844`):** `114 px` (3 rows always blocking plate) → **`0 px`** at rest (`44 px` single-row pill only while actively scrubbing).

### Preserved Contracts & Compatibility

- **Semantic IDs preserved & cleanly re-homed:** `#mapSwitch`, `#mapTabs`, `#styles`, `#dynModes`, `#dynScope`, `#dynamicPanel`, `#dynamicBar`, `#dynScrubWrap`, `#dynReset`, `#dock`, `#regions`, `#regionsBtn`, `#regionsMenu`, `#regionFilter`, `#regionsList`, `#layersBtn`, `#layersMenu`, `#displayPresets`, `#displayGroups`, `#displayReset`, `#keyToggle`, `#key`, `#levelsQuick`, `#allLevelsBtn`, `#diagramIndex`, `#visitOpening`, `#travel`, `#callout`, `#navBackPill`, `#drawer`, `#drawerToggle`, `#drawerClose`, `#atlasLiveRegion`.
- **Bible reader compatibility:** `atlas/header.css` preserves shared styles consumed by `tools/bible.js` (`#home`, `.hdr-left`, `.hdr-center`, `.hdr-right`, `#styles`, `.icon-btn`, `.accent-btn`); all reader-specific layout rules live in `atlas/reader/chrome.css`, `atlas/reader/drawer.css`, and `atlas/reader/dock.css`.
- **Deep links, keyboard shortcuts, and A11y:** All URL routes (`#sheet`, `#sheet/b0/s:relief/r:Region@x,y,z`, `?preset=`, `?node=`, `?event=`, `?item=`, `?visit=`), browser Back/Forward, `Alt+Left` return pill, `B`, `/`, `Ctrl+K`, `Space`, `[`, `]`, `Home`, `+`/`-`, arrow keys, `Esc`, polite `#atlasLiveRegion`, Search, Export, Citations, Tours, Taxonomy, and Offline PWA remain intact.
- **UI-contract test updates:** Updated `tests/platform.test.js` structural placement assertions (which previously pinned `#regionsBtn`, `#layersBtn`, `#keyToggle` inside `<header>`) to verify they now live inside the unified Inspector (`<main>` / `#drawer`), while keeping all behavioral and zero-`<select>` assertions intact.

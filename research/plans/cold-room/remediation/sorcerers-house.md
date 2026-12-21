# P1 Cold-Room Remediation Plan — *The Sorcerer’s House*

- **Group:** `sorcerers-house` (`5` live sheets) · **Priority:** **P1 (Second)** · **Status:** **COMPLETE (2026-12-21)**
- **Master Plan:** [`README.md`](README.md) · **Baseline Commit:** `f58e7670` · **Evaluation:** [`../evaluations/sorcerers-house.md`](../evaluations/sorcerers-house.md)
- **Primary Corpus Proof:** All `46` units (`Letters 1–44`, `Compiler’s Note`, `Significant Names`) remain verified in `$CORPUS_DIR/extractions/sorcerers-house/cold-room/`; no re-extraction is required.

---

## 1. Diagnosed Defects (Direct Pixel & Route Audit)

1. **`sorcerers-house` (Elevation cutaway) — Stiff portal vignettes, mechanical mid-canvas horizon, and grab-bag routes:**
   - **Visual craft (`horizon: 640`):** The main 2-storey clapboard Black House cutaway, helical pantry stair, and garage antique limousine `AQ1313` read well structurally, **but** the three right-hand portal vignettes read like flat vector clip-art compared to `beowulf`, `yggdrasil`, and `xibalba`:
     - *Endless Treetops & Goldwurm’s Spire*: 4 identical lollipop trees on two flat green humps beside a flat rectangular block tower.
     - *Primeval Faerie Forest*: 4 identical lollipop/cone trees around a flat blue oval puddle, a paper-cutout deer, and a flat brown blob bear.
     - *Moonless Japan & Crimson Sea*: flat orange semicircle sun on a flat purple/maroon split with a bare square torii and box shack.
   - Mid-canvas `horizon: 640` cuts rigidly across the exterior yard and subterranean rim rather than using `horizon: 958` with organic hillside contours and deep shadowed soil framing glowing warm cellar/cavern chambers.
   - **Route UX:** While `Baxter Dunn` (`25 stops`), `Winkle / Winker Inari`, `Old Nick (Zwart Black)`, and `George J. Dunn` are clean single-character routes, two routes still bundle unrelated people (`Quorn & Nicholas the Butler`, `Doris, Cathy, Orizia & Kate`), and `Emlyn & Ieuan Black` merges two brothers with separate room scenes.
2. **`sorcerers-house-letters` (Board) — Box-slide grid & `0` tour routes:**
   - Lays out all `44` letters as identical rectangular tiles above three more rectangular box bands (`6` provenance boxes, `5` split-testimony boxes, `6` twin-swap boxes) without using `tools/kit/board.js` `correspondenceComb` or drawing letter pages, missing-donor cord notches, or a physical wax-seal/signature motif for contested Letter 44.
   - Ships `routes: []` in `book-01.json`, giving the reader’s Journey / Tour tab nothing to step through on the board.
3. **`sorcerers-house-genealogy` (Tree) — Cookie-cutter `2×2` quadrant box grid & `9` hidden zoom-1 edges:**
   - Uses a rigid `2×2` four-box layout identical to `pirate-freedom-genealogy`, defers `9` of `46` cross-band edges behind `minZoom >= 1.5`, and gathers `8` dashed lines into a dense fan directly under `Baxter Dunn`.
4. **`sorcerers-house-medicine-man` (`land`) & `sorcerers-house-timeline` (`chronicle`) — Targeted polish:**
   - On `medicine-man`, the `MEDICINE MAN` town heading grazes the dashed northern railway line, the 13 tiny rectangular town blocks look slightly mechanical, and valley hills/escarpments could carry stronger river-valley relief (its `9` single-character routes are ALREADY the model standard — preserve them!).
   - On `timeline`, add a `routes[0]` complete chronology tour and unbundle composite lifelines (`George J. Dunn & Millie`, `Winkle / Winker & Lupine`, `Doris, Ted & Orizia`) into clean individual character threads.

---

## 2. Concrete Sheet-by-Sheet Remediation Design

### 2.1 `sorcerers-house` (`tools/generators/sorcerers-house/house.js`) — Folio-Grade Elevation & Single-Character Routes
- **Benchmark Targets:** Match `beowulf` / `yggdrasil` / `xibalba` chiaroscuro and foliage/masonry craft (keep under `300 KiB / 320 KiB`).
- **Full-Bleed Painted Ground (`horizon: 958`):**
  - Replace mechanical `horizon: 640` with continuous painted twilight Midwestern sky grading into soft mist over the Riverman Inn ridge, organic sloped lawn running down to the river, and deep shadowed subterranean earth (`#342a24` / `#261f1b` with diagonal fracture hatching) so the warm candlelit cellar vaults (`Laundry Room`, `Locked Candlelit Room`, `Vast Subterranean Cavern`) glow dramatically from within.
  - Deepen interior room shading (warm hearth glow in Living Room, subtle shadow corners, architectural window mullions, and distinct room tints from a cohesive 5-family muted palette rather than uniform pale fills).
- **Redraw All Three Eastern Portal Vignettes at Folio Craft Level:**
  - *Endless Treetops & Goldwurm’s Spire*: layered misty forest ridges (no lollipop trees!) receding into atmospheric haze, framing a stone-faceted spire with shadowed buttresses and lit high windows.
  - *Primeval Faerie Forest*: twilight emerald canopy with overlapping curved boughs (`smooth()`), dappled glade light around a reflective forest pool, and a sculpted sinuous white stag (modeled with curved neck/antlers like `yggdrasil`’s harts, never a flat stencil).
  - *Moonless Japan & Crimson Sea*: deep indigo moonless sky over dark volcanic headlands, curved-eave Japanese torii and timber shrine with warm interior lantern glow, and layered wave-hatched crimson water (removing the flat orange semicircle sun).
- **Single-Character Routes (`book-01.json`):**
  - Keep `[MAJOR] Baxter Dunn` (`25 stops`), `[MAJOR] Winkle / Winker Inari`, `[MAJOR] Old Nick (Zwart Black)`, and `George J. Dunn`.
  - Split composite bundles into clean solo routes: `Emlyn Black`, `Ieuan Black`, `Quorn`, `Nicholas the Butler`, `Doris Rose Griffin`, `Madame Orizia Pogach`, `Cathy Ruth`, and `Officer Kate Finn` (preserving `Living Room` co-location for `canon-oracles.test.js`).

### 2.2 `sorcerers-house-letters` (`tools/generators/sorcerers-house/letters.js`) — Correspondence Comb + Board Tours
- **World-Native Board Redesign:**
  - Rebuild Band I using `tools/kit/board.js` `correspondenceComb` so the `44` letters read visually as an archival spine of outgoing vs. incoming letter pages with **visible dashed missing-donor notches** for the `14` uncredited incoming dispatches (instantly visible in 5 seconds before reading a single word!).
  - Anchor contested **Letter 44 (“Home!”)** inside a dedicated wax-seal / split-envelope emblem at the focal terminus where the `6` converging twin-swap clues feed directly into it as directional evidence threads (not 6 identical rectangles in a box).
  - Preserve **every** canonical `IDS.letterItems` (`61` clickable IDs), Wave 21 presets (`all-letters`, `trace-letter-44`), and all `3` interactive hypotheses (`surface-george`, `bax-as-george`, `compiler-blindspots`).
- **Add Curated Board Routes (`book-01.json`):**
  - Replace `routes: []` with `4` curated step-through tours (`Bax to George: Fourteen Unanswered Letters`, `The GEAS Deed & Motherhood Trail`, `The Four-Way Lakeshore Split`, `The Letter 44 Twin-Swap Case`), every visit uniquely authored and Track B cited.

### 2.3 `sorcerers-house-genealogy` (`tools/generators/sorcerers-house/genealogy.js`) — Generational Flow & Zoom-1 Unity
- Replace the rigid `2×2` four-box layout with vertical generational/realm flow (`Murray & Sorcerer Elders` -> `Black & Dunn Twins` -> `Faerie Familiars & Homunculus` -> `Medicine Man & Archive`) so the tree reads as a true family-and-disguise pedigree rather than four boxed quadrants.
- Bring all `9` previously hidden cross-band edges onto zoom 1 with clean orthogonal bus routing (`0` crossings, `0` card piercings, `0` zoom-1 orphans), spreading Baxter Dunn’s outgoing edges cleanly across left/right/bottom ports to eliminate the bunched fan.
- Apply `solid`/`size` hierarchy to primary anchors (`Zwart Black`, `Martha Murrey`, `Baxter Dunn`, `George J. Dunn`, `Winkle / Winker Inari`) and add `2` concise margin `vignettes`.

### 2.4 `sorcerers-house-medicine-man` & `sorcerers-house-timeline` — Targeted Polish
- **Medicine Man (`valley.js`):** Nudge `MEDICINE MAN` clear of the northern railway track, refine the downtown block cluster with cleaner street-grid spacing and bridge detail, and enrich river-valley bluff contours; preserve all `9` single-character routes unchanged.
- **Timeline (`timeline.js`):** Add `routes[0]` (`The Sorcerer’s House — Complete Chronology`) covering all `40` events in reading order with unique prose (`0%` duplicate notes), and unbundle composite companion lifelines (`George J. Dunn`, `Millicent Dunn`, `Winkle / Winker Inari`, `Doris Rose Griffin`, `Madame Orizia Pogach`, `Martha Murrey`).

---

## 3. Verification & Visual Sign-Off Checklist

- [x] Side-by-side Chromium PNG sign-off of `sorcerers-house` (`horizon: 958`, `1,195` structs, `229.1 / 320 KiB` SVG, all 3 portal vignettes, glowing cellar vaults, twilight sky, and 12 unbundled solo routes across 3 redraw rounds) against `beowulf`/`yggdrasil`/`xibalba`, `sorcerers-house-letters` (`61.5 / 224 KiB` SVG, `correspondenceComb`, Orizia’s refracting prism, focal `L44` wax-seal & Fox Sword *ken*, 4 curated tours across 3 rounds) against `wizard-knight-oaths`, `sorcerers-house-genealogy` (`44.9 / 96 KiB` SVG, 5 horizontal generational bands, `46/46` zoom-1 edges, `0` hidden, `1` orthogonal crossover, 5 solid anchors, 2 engraved masthead vignettes across 3 rounds) against `wizard-knight-genealogy`, plus 2-round visual QA on `medicine-man` and `timeline` (full plate + 4 quadrants + Ink style + desktop/phone reader).
- [x] Preserved all Wave 21 `frames/3` (`all-letters`) & `frames/4` (`trace-letter-44`) witnesses, `Living Room` co-location oracle (`routes[0]` Baxter Dunn & `routes[1]` Winkle / Winker Inari), `61` canonical board IDs, `42` named cast, `40` timeline events, and `46/46` primary unit coverage.
- [x] Passed `check.js`, `review.js --all` (`0/0` on all 5 sheets), `depth.js` (`1.000`, `0` weak on all 5), `cite-check.js --group sorcerers-house` (`0/0`), `lint-canon.js` (`771 sheets, 0 errors`), `guide.js --check`, full-corpus `check_leakage.py` (`0` spans `>= 12` words across `6,161,046` n-grams), byte-idempotence, and full `node --test tests/*.test.js`.
- [x] Updated `evaluations/sorcerers-house.md` (and private corpus mirror) with post-remediation metrics and honest re-scored rubric (`39 / 40 = 4.88 / 5`, `GO`).

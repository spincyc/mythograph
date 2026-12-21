# P0 Cold-Room Remediation Plan — *The Wizard Knight*

- **Group:** `wizard-knight` (`5` live sheets) · **Priority:** **P0 (First)** · **Status:** **COMPLETE (2026-12-21)**
- **Master Plan:** [`README.md`](README.md) · **Baseline Commit:** `104cf143` · **Evaluation:** [`../evaluations/wizard-knight.md`](../evaluations/wizard-knight.md)
- **Primary Corpus Proof:** All `113` units remain verified in `$CORPUS_DIR/extractions/wizard-knight/cold-room/`; no re-extraction is required. This remediation rebuilds presentation craft, elevation illustration quality, and reader route UX while preserving `100%` unit coverage and all canon locks.

---

## 1. Diagnosed Defects (Direct Pixel & Route Audit)

1. **`wizard-knight-worlds` — Clipart ("MS Paint") elevation artwork (`horizon: 448`, `7` flat `strata` bars):**
   - Mid-canvas `horizon: 448` slashes a rigid double mechanical line across the sheet; `7` flat pastel dashed `strata` rectangles turn the seven mythic worlds into stacked beige/grey boxes.
   - Copy-pasted identical jagged brown stick-dragons spitting yellow triangles in Muspel (`4` clones); cartoon triangular-bottom toy castle for Valfather’s Castle; boxy green rectangle with pointy hats for Folkvangr; paper-cutout clip-art birds for Griffin vs. Grengarm; sawtooth zigzag triangles pasted across a flat grey bar for Niflheim icicles; flat orange stripe down a brown trapezoid for Mountain of Fire; `272` uncoordinated ad-hoc tints with zero light-dark chiaroscuro or faceted stone/earth shading.
   - Currently uses only `156 KiB` of the `320 KiB` elevation SVG budget (`~164 KiB` unused headroom).
2. **`wizard-knight-worlds` — Shattered protagonist routes (`8` fragments, `0` continuous Able path, `0` solo companion routes):**
   - *The Knight* splits Able into 4 partial routes (`Able — Cabin to Aelfrice & Bluestone`, `Able — Sea Leap, Tower of Glas & Kulili`, `Able & Thunrolf — Crater into Muspel`, `Able — Grotto Well, Grengarm & Skai Ascent`); *The Wizard* splits him into 4 more (`Twenty Years in Skai`, `Room of Lost Love`, `Down to Niflheim`, `River Battle into Aelfrice`). Readers cannot follow Able continuously across either volume, and companions (`Disiri`, `Toug`, `Pouk`, `Gylf`, `Setr`, `Escan`, `Arnthor`, `Baki & Uri`, `Parka`, `Michael`) have no standalone vertical journeys.
3. **`wizard-knight-mythgarthr` — Shattered protagonist routes & composite companion bundles:**
   - Splits Able into `3` fragments in *The Knight* and `2` in *The Wizard*, and bundles companions who diverge (`Lord Beel & Idnn`, `Gylf & Pouk`, `Toug & Sir Svon`, `Queen Idnn & Duke Marder`).
4. **`wizard-knight-oaths` — Rectangular box-slide layout:**
   - Repeats the same multi-band stacked-rectangles spreadsheet geometry across Bands I–IV instead of drawing iconic silhouettes for **Eterne**, **Setr’s Old Helm**, and the four-stage blood covenant circuit.
5. **`wizard-knight-genealogy` & `wizard-knight-timeline` — Secondary visual & lifeline polish:**
   - Genealogy is structurally clean (`0` crossings, `0` orphans, `0` hidden edges) but lacks top-margin illustrated `vignettes` and broader `solid`/`size` visual hierarchy on anchor figures beyond `Sir Able`.
   - Timeline bundles companions (`Gylf & companions`, `Toug & Svon`) where individual lifelines read cleaner alongside the full-volume `routes[0]` chronologies.

---

## 2. Concrete Sheet-by-Sheet Remediation Design

### 2.1 `wizard-knight-worlds` (`tools/generators/wizard-knight/worlds.js`) — Full Illuminated-Folio Redraw + Route Rebuild
- **Benchmark Targets:** Match the atmospheric chiaroscuro, sculpted organic forms, and woodblock architectural craft of `beowulf`, `yggdrasil`, and `xibalba` (same `atlas/render/elevation.js` engine; target `220–295 KiB / 320 KiB`).
- **Canvas & Atmosphere (`horizon: 958`, zero flat `strata` bars):**
  - Remove `strata` array and set `horizon: 958` so full-bleed layered polygons carry the entire vertical transition across `0..1400 × 0..960`:
    1. **World 1 · Elysion (`y = 0..108`):** Luminous warm ivory-to-pale-gold celestial dome with delicate radial engraved light rays (no flat beige cloud pill).
    2. **World 2 · Kleos (`y = 108..196`):** Soft dawn-rose and warm ochre atmospheric bands framing a sculpted classical colonnaded threshold and Parka’s quiet radiant sanctuary.
    3. **World 3 · Skai (`y = 196..340`):** Deep twilight slate-indigo sky (`#2f3e54` -> `#4a5d73`) with floating shadowed crag silhouettes, Norse-timber **Folkvangr** (timber frieze, shielded eaves, warm lit interior), faceted true-hexagonal **Valfather’s Castle** with light/shadow masonry planes, arched steel **Bridge of Swords**, and dark misty **Spring Mimir** pool.
    4. **World 4 · Mythgarthr (`y = 340..495`):** Warm sunlit coastal headland & wooded Celidon hills rising from deep slate-teal Western Sea, with **Parka’s Cave** cut cleanly into Bluestone’s sea cliff, vaulted **Grotto of the Griffin** opening into its vertical well shaft, stone-faceted **Thortower** with subterranean stairwell descending 12 levels, and sculpted volcanic **Mountain of Fire** cone (crater vent glowing faintly from within, never a flat orange stripe).
    5. **World 5 · Aelfrice (`y = 495..665`):** Deep dark-earth cutaway (`#3a2e27` / `#2b231e` with diagonal rock-fracture lines and `hatch`) framing **glowing illuminated caverns**: lush layered emerald-and-moss **Aelfrice Forest** glade, tall faceted opal-tinted spiral **Tower of Glas** rising out of a dark wave-hatched sapphire sea, and glowing white-lamp-lit **Kulili’s Abyss** containing a single sinuous coiled serpent (`smooth()` + `ribbon()`).
    6. **World 6 · Muspel (`y = 665..805`):** Deep basalt/obsidian subterranean crust (`#2a1c19`) split by subtle glowing lava fissures and a vaulted volcanic chamber holding **one sculpted coiled fire-dragon** (modeled like `beowulf`’s dragon with curved spine, dorsal plates, shaded belly, and glowing eye — **zero** copy-pasted triangular stick-dragons!).
    7. **World 7 · Niflheim (`y = 805..954`):** Deep glacial indigo-slate cavern (`#243242` -> `#384c60`) with faceted translucent ice curtains (curved/beveled crystalline drapery, **never** flat sawtooth triangles), pale frost floor, and shadowed dais for the **Most Low God**.
  - **Palette & Axis Discipline:** Restrict to `6` coordinated folio pigment families (celestial gold, twilight indigo, warm stone/timber, deep umber earth, emerald/sapphire Aelfrice, volcanic ember/glacial blue) using `shade()` for consistent left-to-right light/shadow facets. Keep the `7` vertical `axis.ticks` (`1 · ELYSION` .. `7 · NIFLHEIM`, zero numeric conversion multipliers) cleanly legible along the left edge with crisp `paper` halo, and preserve `kind: "thread"` (Parka’s loom cord) and `kind: "stair"` (Thortower deep stairs).
- **Single-Character Continuous Routes (`books/wk-01.json` & `books/wk-02.json`):**
  - ***The Knight* (`books/wk-01.json`):**
    1. `[MAJOR] Sir Able of the High Heart` — **ONE continuous unbroken route** (~16–18 stops: Cabin/America threshold -> Parka’s Cave -> Bluestone Ruin -> Aelfrice Forest -> Tower of Glas -> Kulili’s Abyss -> Mountain of Fire Rim -> Muspel Fire Floor -> Michael’s Pool -> Grotto of the Griffin -> Aelfrice Forest [unaged Toug] -> Grotto Well -> Sky over Western Sea -> Valfather’s Castle).
    2. `Queen Disiri` (Aelfrice Forest -> Bluestone/Celidon threshold -> Aelfrice Forest).
    3. `Sir Toug` (Celidon threshold -> Aelfrice Forest -> Grotto of the Griffin).
    4. `Pouk Badeye` (Western Sea -> Mountain of Fire Rim -> Muspel Fire Floor -> Mountain of Fire Rim).
    5. `Setr / Garsecg` (Aelfrice Sea -> Tower of Glas -> Muspel Fire Floor).
    6. `Gylf` (Skai -> Mythgarthr threshold -> Michael’s Pool).
    7. `Parka of Kleos` (Kleos Threshold -> Parka’s Cave).
    8. `Baki & Uri` (Tower of Glas -> Mythgarthr threshold).
  - ***The Wizard* (`books/wk-02.json`):**
    1. `[MAJOR] Sir Able of the High Heart` — **ONE continuous unbroken route** (~16–18 stops: Valfather’s Castle -> Folkvangr -> Bridge of Swords -> Spring Mimir -> Mythgarthr [Bymir/Dream] -> Isle of Glas Roof -> Aelfrice Shore -> Thortower Upper Hall -> Thortower Level 12 -> Aelfrice Shore -> Sulfurous Crevice -> Niflheim Ice Throne -> Muspel Fire Floor -> Aelfrice Shore -> Thortower Level 12 -> Thortower Upper Hall -> Round Tower -> Greenflood Fords -> Aelfrice Forest -> Aelfrice Shore -> Michael’s Pool -> Kleos Threshold).
    2. `Lord Escan` (Thortower Upper Hall -> Thortower Level 12 -> Aelfrice Shore -> Sulfurous Crevice -> Niflheim Ice Throne -> Muspel Fire Floor -> Aelfrice Shore [seated double!] -> Thortower Level 12 -> Thortower Upper Hall).
    3. `Queen Disiri` (Aelfrice Forest -> Mythgarthr threshold -> Greenflood Fords -> Aelfrice Forest -> Aelfrice Shore).
    4. `Sir Toug` (Grotto of the Griffin -> Aelfrice Shore -> Tower of Glas -> Mythgarthr -> Greenflood Fords).
    5. `Baki & Uri` (Mythgarthr -> Aelfrice Forest [Ice-Aelf chest] -> Thortower Level 12).
    6. `King Arnthor` (Thortower Upper Hall -> Thortower Level 12 -> Round Tower -> Greenflood Fords).
    7. `Sir Michael` (Kleos Threshold -> Michael’s Pool -> Aelfrice Forest).
    8. `Setr / Garsecg` (Tower of Glas -> Aelfrice Shore).
  - Ensure every leg has an explicit curved passage (or directed `break` where canon omits travel) and `tests/memory-review.test.js` + `tests/canon-oracles.test.js` pass cleanly.

### 2.2 `wizard-knight-mythgarthr` (`tools/generators/wizard-knight/land.js`) — Single-Character Route Rebuild
- Preserve the verified land plate geometry, all 4 geographic bearings, collocated `Kingsdoom`/`Thortower` (`within`), and `Thortower -> Kingsdoom` Niflheim lower-worlds break.
- Replace the `5` fragmented Able sub-routes and composite pairs with clean per-character journeys:
  - ***The Knight* (`books/wk-01.json`):** `[MAJOR] Sir Able of the High Heart` (ONE continuous ~20-stop journey across all of *The Knight* with explicit breaks for Glas, Muspel, Aelfrice, and Skai), plus solo routes for `Gylf`, `Pouk Badeye`, `Lord Beel`, `Lady Idnn`, `Sir Garvaon`, `Sir Ravd`, `Old Man Toug`, `Sir Toug`, `Squire Svon`, and `Bold Berthold`.
  - ***The Wizard* (`books/wk-02.json`):** `[MAJOR] Sir Able of the High Heart` (ONE continuous ~22-stop journey across all of *The Wizard*, including `Thortower -> [Niflheim break] -> Kingsdoom -> Redhall -> Irringsmouth -> Forcetti -> Thortower -> Mountain of Fire -> Burning Mountain Camp -> Coastal Cliff Road -> Greenflood`), plus solo routes for `Sir Toug`, `Prince Svon`, `Queen Idnn`, `Duke Marder`, `King Arnthor`, `Lord Escan`, and `Princess Morcaine`.

### 2.3 `wizard-knight-oaths` (`tools/generators/wizard-knight/oaths.js`) — Iconic Visual Redesign
- Replace the 4-band rectangular spreadsheet grid with a distinctive Wolfean heraldic/artifact composition using `shape` marks alongside clean minimal cards:
  - Top centerpiece: drawn stylized silhouettes of **Eterne** and **Sixth Fate Blade** flanking the central swap pivot, with smaller relic emblem chains radiating cleanly (not 8 identical boxes in a row).
  - Center-right: a circular **Four-Stage Blood Covenant Loop** (`Baki -> Able -> Toug -> Baki -> Svon -> Art -> Disiri`) drawn as an actual closed/inverted ring rather than 4 stacked boxes.
  - Lower-center: a stylized **Setr’s Old Helm** visor emblem splitting `Surface Glamour` (left) from `True-Sight` (right) across 6 concise paired strips.
  - Keep all `34` canonical `IDS.oathItems`, `3` interactive hypotheses (`surface-knight`, `dead-drakoritter`, `changeling-ben`), `4` lenses, `4` presets, and `4` curated book routes.

### 2.4 `wizard-knight-genealogy` & `wizard-knight-timeline` — Targeted Polish
- **Genealogy:** Add `2` concise top-margin `vignettes` (e.g., *The Seven-World Ladder*, *The Changeling Knot*), promote key multi-world anchors (`valfather`, `arnthor`, `disiri`, `setr_garsecg`, `kulili`) with `solid`/`size` hierarchy, keep `0` crossings, `0` orphans, `0` hidden edges.
- **Timeline:** Keep `routes[0]` complete volume chronologies, `wk-letter` (`frames/2`), `old-toug`/`toug` split, and `113/113` sources; unbundle composite companion lifelines (`Gylf`, `Pouk Badeye`, `Sir Toug`, `Prince Svon`, `Queen Disiri`, `King Arnthor`) so every reader lifeline follows one clear thread.

---

## 3. Verification & Visual Sign-Off Checklist

- [x] Render `wizard-knight-worlds` full plate + 4 quadrant crops + Ink style + desktop/phone interactive reader via Chromium CDP and compare **directly side-by-side** against `beowulf`, `yggdrasil`, and `xibalba` across at least 3 redraw rounds (`801` structs, `229.3 / 320 KiB` SVG, `horizon: 958`, `0` flat strata bars).
- [x] Verify single-click continuity: selecting `Sir Able of the High Heart` in either volume traces his complete journey end-to-end on both `wizard-knight-worlds` (`24`/`32` stops + 7 solo cast routes/vol) and `wizard-knight-mythgarthr` (`24`/`24` stops + solo cast routes + automatic cross-book linking).
- [x] Pass `review.js` (`[]`), `depth.js` (`1.000`, `0` weak), `cite-check.js --group wizard-knight` (`0/0`), `lint-canon.js` (`0` errors), `guide.js --check`, byte-idempotence, full-corpus `check_leakage.py` (`0` spans `>= 12` words across `6,161,046` n-grams), and full `node --test tests/*.test.js` (`2,319 pass, 0 fail, 5 Playwright-gated skips`).
- [x] Update `evaluations/wizard-knight.md` with post-remediation metrics and honest re-scored rubric (`39 / 40 = 4.88 / 5`, `GO`).

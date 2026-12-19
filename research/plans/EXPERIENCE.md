# Mythograph Source-by-Source Experience Ledger

Living institutional memory accumulated across sequential source executions from [`ORDER.md`](ORDER.md). Consult this file at the start of every run (per [`BOOTSTRAP.md`](BOOTSTRAP.md)), and refine it at the end of every run.

## How to Maintain This File (Curation Contract)

Keep this file **evergreen and concise** (target `<= 260` lines; hard cap `300` lines) so a cold agent can read all of it without context bloat:

1. **Organize by topic, not by diary entry.** Never append a chronological narrative or paste raw command logs.
2. **Add only genuinely reusable lessons** — traps, hidden test contracts, tooling quirks, research tactics, or visual-layout fixes that will save time or prevent regressions on *future* sources.
3. **Merge and tighten.** When a second source confirms an existing rule, sharpen the rule and note the broader scope instead of adding a duplicate bullet.
4. **Correct or prune stale facts.** If a repo script, test, or workflow changes so a bullet no longer holds, update or delete it immediately.
5. **Log every run in one compact line** in the [Source Run Ledger](#source-run-ledger) at the bottom (`<= 1` row per item; once > 25 rows, fold completed waves into wave-summary rows while keeping the latest 15 items individual).

---

## 1. Environment, Paths & Git Hygiene

- **Workspace vs. repository root:** The `wt` workspace sits one directory above the clone (`<workspace>/spincyc/mythograph`). Always target the repo explicitly (`cd "$REPO"` / `git -C "$REPO"`).
- **Playwright, Pillow & NumPy live in `.scratch/depth/python`:** System `/usr/bin/python3` does **not** have Playwright installed. Export these before running `tools/preview.py`, `make site`, `tests/browser_parity.py`, or `tests/works_browser.py`:
  ```sh
  export PYTHONPATH="$REPO/.scratch/depth/python"
  export PYTHON=/usr/bin/python3
  export PYTHONDONTWRITEBYTECODE=1
  ```
  If `.scratch/depth/python` is missing (for example after `wt tidy` or on a fresh clone), stop and restore/locate Playwright before claiming visual QA.
- **Google Books snippet tool:** `.scratch/depth/indexed.py` automates ISBN / Google Books ID table-of-contents and phrase-snippet checks when present; if absent, fall back to `WebSearch` / `FetchUrl` on `books.google.com`, `openlibrary.org`, and publisher sample pages.
- **Pre-existing untracked user files:** Never stage, edit, clean, or delete any untracked paths already present before your run. Record `git status --short` at Phase 0 and stage **explicitly by file path** — never `git add -A` or `git add .`.
- **Branch & push boundaries:** Check `git rev-parse --abbrev-ref HEAD` and `origin/HEAD` at Phase 0. The live branch is `main` (`origin/feature/mythograph` is stale by 400+ commits); stay on the live branch (`main`), never switch branches, and never run `git push` automatically.

---

## 2. Hidden Test Contracts & Pinned Oracles

**Always `rg` `tests/` for every sheet ID, work ID, and group ID before editing labels, stops, states, or presets.** Several tests pin exact projections, array indices, or corpus totals:

- **`tests/canon-oracles.test.js`:**
  - Pins exact interactive hotspot counts per diagram preset in `expectedProjection()` (for example, adding states/transitions to `pirate-freedom-forks` raised its hotspot counts from `36` to `40` and `38` on `flip-veracruz-departure`). Update `expectedProjection()` with a short factual comment when legitimately adding targets; never delete or rename existing preset IDs.
  - Pins specific route/stop array indices (e.g., Wave 14 `must_be_co_located` resolves `books/wk-01.json#/routes/1/stops/0`), exact `event.locator` strings (e.g., Wave 21 `frames/2` expects `"The Wizard · Final address to Ben"`), `axisLabel` values, and `research/verification-v2/live-sheets.json` expectations. Preserve those indices and locators directly in sheet builders rather than editing oracles.
  - Citation-role checks skip retired blocked-domain URLs via `weakLinks(url).length`, so pruning newly orphaned blocked URLs from `data/citations.json` is safe.
- **`tests/plate-language.test.js` & `tests/browser_parity.py`:**
  - Assert exact rendered readout strings on curated presets (for example, `"HYPOTHETICAL BRANCH"`, `"Remains in 17th-c. Veracruz"`, `"Father Collects Chris"`) and indexed transition IDs (such as `tr-loopback-ignacio`). **Append** new states/transitions at the end of arrays rather than shifting indices, and preserve tested strings verbatim.
  - `tests/browser_parity.py` runs Canvas2D-vs-SVG parity on a fixed sheet list including `solar-cycle-genealogy`, `dark-*`, `ulysses-*`, `mrs-dalloway-*`, `babel-*`, `moby-dick-*`, `piranesi-concordance`, `suttree-concordance`, `name-of-the-rose-testimony`, `gravitys-rainbow-phase`, `three-body-timeline`, `broken-earth-timeline`, `middle-earth-*`, `malazan-timeline`, `rifters-abyss`, `bas-lag-new-crobuzon`, `divine-comedy`, `expanse`, and `sun-eater`.
- **`tests/guide.test.js` & `tests/inventory.test.js`:** Route/visit/singleton/return/inherited/sheet totals are derived dynamically from the compiled data so routine remediations do not cause stale magic-number churn, while `README.md` freshness (`node tools/guide.js`), route-by-route fidelity, and selection/shelf membership remain strictly checked. Re-run `node tools/guide.js` after any edit that changes route or single-stop counts, and run both suites locally before committing.
- **Exact-spelling pins in review/series tests (`tests/memory-review.test.js`, `tests/<series>.test.js`):** Some tests pin exact place names including ASCII apostrophes (for example, `"Mucor's Rock"` on `solar-blue-green`). Always grep `tests/` before normalizing punctuation or casing to clear `review.js` `look` notes.
- **`route.visits` contract (`engine/spec.js` & reader UI):** Every structured visit entry must match a stop in `route.stops`, carry a non-empty sentence-cased `label` and concrete `locator`, and use a unique `id` addressed as `<route-id>/<visit-id>` by `preview.py --select visit=...`. Because the live reader displays `visit.label + " · " + visit.locator` together, never repeat the chapter/letter prefix inside `visit.label`.
- **Group-wide regex pins (`tests/fantasy-fidelity.test.js`, series tests):** Some tests scan serialized JSON across all sheets in a group (for example, `sorcerers-house*` forbids Roman-numeral letter headings and `"65"`/`"sixty-five"`). Always grep `tests/` for group regex invariants before authoring prose or locators.
- **`tests/unlinked-sources.test.js`:** Scans the whole corpus for unlicensed whole-text copy hosts and unlinked-source formatting rules; run it on every source.
- **Python browser pins sit outside the `node --test` suite:** `tests/works_browser.py` pins the library nav-count triple (Tours, Themes = `taxonomy.json` `collections.length`, Bible), shelf/entry counts, and pagination; `tests/browser_parity.py` pins curated readout strings. After any taxonomy/companions regen or sheet retirement, `grep tests/*.py` for moved counts and run `make browser-checks PYTHON=/usr/bin/python3` (with `PYTHONPATH`) before committing.
- **`tools/depth.js` sheet-specific & reading-access hooks:**
  - Hard-codes custom coverage checks for `war-and-peace-roads` (all 15 Books located) and the `sorcerers-house` correspondence board (all 44 Letters + Compiler's Note located across `spec` marks — previously the retired `sorcerers-house-timeline`).
  - Reads `research/volume-review/reading-access.md` (`## Open narrative coverage`). When a Wave-6 reading-access gap is resolved with primary text, remove the cleared sheet ID from that table or `depth.js` will keep failing it.
  - Plain `node tools/depth.js` exits `1` whenever *any* sheet in the corpus still fails; use `node tools/depth.js --write research/depth-audit.json` to update and `node tools/depth.js --check` to verify consistency.

---

## 3. Primary Research & Citation Replacement Tactics

- **Google Books primary locators for in-copyright novels (Track B):** Once you verify the exact first/canonical edition ID (for example, Tor 2007 *Pirate Freedom* `H9XILwIl01EC`), indexed links `https://books.google.com/books?id=<ID>&pg=PA<N>&vq=<TERM>` give durable, verifiable chapter/page citations without relying on blocked summaries. Cross-check opening chapters against publisher excerpts (Macmillan/Tor, OverDrive, Open Library) and edition metadata.
- **No blind domain swaps:** Never replace a blocked URL (`en.wikipedia.org`, `goodreads.com/book/show/`, `supersummary`, `litcharts`, `reddit`, etc.) with a bare publisher blurb that does not prove the specific claim. Plain printed citations (`Author, Title (Publisher, Year), ch. X`) are explicitly valid under Track B when backed by verified reading evidence.
- **Gene Wolfe four-tier discipline:** Keep `canonical`, `inferred` (requires `>= 2` textual locators), `disputed` (present both sides plainly in `< 45` words), and `false-belief` strictly separated; publisher blurbs routinely misstate Wolfe character names and late turns.

---

## 4. Shared Registers, `merge-patches.js` & New-Novel Commissioning

- **Existing group remediation (`patches/<group>.json` -> `node tools/merge-patches.js`):**
  - `plates[workId]` is a **full object replacement** (`table[id] = plates[id]`): always start from the complete existing plate in `data/plates/<subject>.json` so no events or fields are dropped.
  - **Check `data/citations.json` before adding URLs** to `patches/<group>.json`: re-submitting an existing URL with a different `label` or `type` throws `Conflicting citation`.
  - `merge-patches.js` runs `node tools/guide.js` automatically (rolling back register writes on error) and **deletes** `patches/<group>.json` upon success.
  - **Prune orphaned retired URLs & update editorial docs:** `merge-patches.js` only adds citations; it does **not** remove retired blocked URLs from `data/citations.json`, and `tools/guide.js` preserves hand-written editorial paragraphs in `docs/chronology.md`. After merging, check whether each retired URL still appears in `data/` (delete orphaned entries from `data/citations.json`) or `docs/` (refresh the editorial chronology citations too).
- **New-novel commissioning (`ORDER.md` items `5–20`):**
  - `tools/merge-patches.js` throws `Unknown group` for brand-new groups, AND `tools/works.js` / `tools/inventory.js` / `tests/taxonomy.test.js` currently require every registered work/collection to match the frozen Wave 41/42 (`research/verification-v6/`, `verification-v7/`) and `research/unification-v3/corpus-taxonomy.json` registers. Commit each new novel as clean **Layer A** deliverables (`research/gene-wolfe/<slug>.md`, `tools/generators/<group>.js`, `data/<sheet>/`, standalone `tests/<group>.test.js`, `patches/<group>-commissioning.json`) until a dedicated Layer B schema-extension & wave-registration pass extends those loaders.
  - **Timeline sheet ID trap (`tools/guide.js:222 & 253`):** `tools/guide.js` requires registered timeline sheet IDs to end in `-timeline`. For new commissioning plans with custom timeline IDs (e.g., `peace-chronology`), either use `<slug>-timeline` or explicitly document the `tools/guide.js` update needed during Layer B.
- **Companion-taxonomy moves drop the auto-derived `collections` entry:** when a `patches/<group>.json` gives a group a `sheets` companion entry in `data/taxonomy.json`, the regen removes its old derived `collections` row (library "Themes" nav count drops by one; `tests/works_browser.py` pin must follow). The regen also emits a new group brief `docs/briefs/<subject>.md` — commit it with the data changes.
  - For shared-shelf series (`latro`, `borrowed-man`), preserve uniform styling/toponym rules across volumes while keeping sheet IDs book-scoped.

---

## 5. Cartography, Diagrams, Timelines & `review.js` Craft

- **Coastal polygons (`coastVertices >= 5`):** Never leave 4-vertex diamond/rectangular islands in `land.json`. Refining 4-point islands into organic 8-vertex silhouettes satisfies `depth.js` and eliminates boxy machine-made shapes.
- **Unvisited reference ports (`review.js` "Place no journey visits"):** Keep `places.json` `settlements` strictly for places visited by at least one journey; demote regional reference ports to `details` with appropriate `kind` and `minZoom` (`1.35`–`1.55`), and connect genuinely visited ports via curved sea-lane `passages`.
- **Single-stop routes (`review.js` "Journey with one stop"):** Resolve every 1-stop route by either tracing the traveler's verified multi-stop arc or folding isolated one-scene cameos into the grounded group/crew journey they act within. Never pad with dummy stops.
- **Sentence-case headings (`review.js` "Capitals in a heading"):** `review.js` flags Title Case words that appear lowercase in prose. Using clean sentence case on titles, subtitles, headings, and event names (while keeping test-pinned strings untouched) reliably clears `review.js` to `0 must / 0 look`. When renaming timeline event names, keep `events[].name`, `vol-*.json` `stops` / `visits[].place`, and cross-sheet `visit.links[].label` synchronized.
- **Timeline crowding & loopback collisions (`timeline:cycle` / `timeline:*`):** Cramming many events into one narrow `scale.segments` bucket forces `timeline-layout.js` to generate long crossing leader elbows, spill labels across `//` scale breaks, or let vertical `time-loop` lines slice through text. Fix crowding structurally by rebalancing `scale.segments[].weight` proportional to event density, shortening overly wide neighboring event titles when a single label brushes a `//` break (so adjacent dense segments do not shrink below fit), and leaving `~10` `t`-units of clearance beside vertical loopback lines; always re-check both halves after any weight adjustment.
- **Architectural cutaways (`elevation`):** Generate from a committed deterministic generator (`tools/generators/<group>.js` emitting all sheet dirs via `tools/kit/write.js`; strictly no `git show HEAD:` reads — verify byte-idempotence by hashing across two runs), replace repetitive floating arches or uniform anchor stamps with continuous layered sub-surface structure tucked inside hillside slopes, keep room settlement labels inside partition walls (checking both `strata[].label` sentence case and collider flips near neighboring rooms), and verify both `dirBytes >= p25` and `thumbBytes <= 327,680` in `tools/depth.js`.
- **Elevation depth gate passes via kit composition, not micro minimization:** figure-dense cutaways legitimately hold ~50% small marks (kit furniture, mullions, shingles). The operative pass signals are `hasKitComposition` (curved share >= 25% via honest diegetic curved structures — smoke, birds, trees) plus `microRect4 <= 30%`; chasing micro < 15% is unattainable. When a legitimate build fails the micro check, add diegetic curved structures rather than deleting micro detail.

---

## 6. Visual QA, Site Builds & Audit Regeneration

- **Visual PNG inspection catches real bugs that every automated check misses:** A sheet can pass `depth.js`, `check.js`, `review.js`, and `tests/platform.test.js` (`Genealogy and timeline geometry`) while still having crowded leader elbows or a vertical loopback line bisecting a label. Always render and **inspect** full sheets + all 4 quadrant crops (`nw`, `ne`, `sw`, `se`) + interactive `--reader --select ... --check-back` screenshots (desktop `1360×900` & phone `390×844`) across `>= 4` rounds.
- **Rebuild built artifacts & check budgets before browser tests:** `tests/browser_parity.py --site _site` and `tests/works_browser.py --site _site --standalone dist/mythograph-vector.html` test built outputs, not raw `data/`. Run incremental `make -j4 PYTHON=/usr/bin/python3 site budgets dist/mythograph-vector.html` first. Always pass **both** `PYTHONPATH="$REPO/.scratch/depth/python"` and `PYTHON=/usr/bin/python3` when running `tests/review.test.js` so its live `preview.py` Playwright checks succeed. Note that pure `research/plans/**` commits do not trigger a `main` Pages redeploy (`paths-ignore` under `push:`).
- **Regenerate both audit files together:** Run `node tools/depth.js --write research/depth-audit.json`, then regenerate `research/depth-report.md` against cached `e7d32d1c` (cold audit) and `f94fd117` (starting inventory) snapshots in `.scratch/depth-main/`, and finish with `node tools/depth.js --check`.
- **Agent sessions without image input still owe the full render set:** run `preview.py` for full sheets + 4 quadrant crops + `--all-styles` + `--reader --select ...` at desktop/phone (it crashes on reader JS errors and pixel-checks nothing visual by itself), record every PNG path for human inspection, and state the no-image limitation explicitly instead of fabricating Cold-Critique visual scores.
- **`preview.py --check-back` console-errors on `?preset=` Back-restore are platform-wide** (pre-existing: any board, e.g. `elderlings-board`, fails to restore the preset after browser Back). Do not chase it as a per-sheet data bug; it is a reader history-handling patch decision.

---

## Source Run Ledger

| Order | Group / Novel | Type | Date / Commit | Key Lesson Contributed |
| ---: | --- | --- | --- | --- |
| 1 | `solar-cycle` | Remediation | `2026-12-18` | Confirmed live `main` branch vs. stale `origin/feature/mythograph`; added `elevation` sub-surface cutaway & `thumbBytes` craft, `route.visits` `locator`/`id` contract, `tests/memory-review.test.js` ASCII-apostrophe pins, `node tools/guide.js` after single-stop edits, and `PYTHONPATH` requirement for `tests/review.test.js`. |
| 2 | `wizard-knight` | Remediation | `2026-12-18` | Rebuilt all 4 sheets from scratch (`depth=1.000`, `review=0/0`, 0 blocked URLs, 4-round visual + desktop/phone reader QA); documented Wave 14 route-index & Wave 21 `event.locator` oracle pins, editorial `docs/chronology.md` URL cleanup, and title-width vs. segment-weight balancing across timeline `//` scale breaks. |
| 3 | `pirate-freedom` | Remediation | `10c36073` | Seeded baseline ledger: `PYTHONPATH` for Playwright, `canon-oracles` `expectedProjection`, orphaned citation pruning, 8-vertex islands, sentence-case `review.js` cleanup, timeline segment weight balancing & loopback clearance, mobile landing touch-target fix, and dynamic count invariants in `inventory.test.js` / `guide.test.js`. |
| 4 | `sorcerers-house` | Remediation | `2026-12-18` | Remediated all 3 sheets (`depth=1.000`, `review=0/0`, 0 blocked URLs, 968 cutaway structures at 52.8% plate cap, 47-event 44-letter timeline, 14-step testimony graph); added `visit.label` reader-duplication rule, `git show HEAD:` idempotent cutaway pattern + `writeJSON` compaction, and group-wide regex pin check (`fantasy-fidelity.test.js`). |
| 5 | `sorcerers-house` | Re-peaking Pass 1 | `2026-12-19` | Replaced clock+testimony with letters board v2 + genealogy via committed generator (byte-idempotent; `dirBytes` −72%, `cite-check` 0, kit-composition elevation pass, works_browser Python pin lesson, companion-taxonomy move lesson, no-image-session render-set protocol, `?preset=` Back-restore platform finding). |

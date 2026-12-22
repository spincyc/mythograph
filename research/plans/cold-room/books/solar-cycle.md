# Cold-Room Multi-Book Execution Plan — *The Solar Cycle*

- **Group:** `solar-cycle` · **Subject:** `memory` · **Author:** Gene Wolfe
- **Scaling Tier:** **Tier 2 Multi-Arc Cycle (3-Tier Hierarchical Cross-Reference + Typed Consciousness/Identity Registry)** — spans **12 complete novels across 3 nested sub-series**, `327` non-empty structural units, `39,834` paragraphs, and **`1,380,230` words** (`100%` primary text coverage in `$CORPUS_DIR/books/solar-cycle/`, `0` missing works).
- **Editions in `$CORPUS_DIR/books/solar-cycle/`:** Tom Doherty Associates / Tor Books EPUB editions (New Sun tetralogy volumes carry print page numbers; *Urth*, *Long Sun*, and *Short Sun* are unpaginated EPUBs indexed strictly by `(unit, p)` — never fabricate print page numbers!).
- **Governing Protocol:** [`../PROTOCOL.md`](../PROTOCOL.md) and [`../templates/01..04`](../templates/) (incorporating all P0–P2 craft and multi-book scaling lessons).

---

## 1. Stage 0 — Three-Arc Architecture & Wolfean Epistemic Guardrails

*The Solar Cycle* is the supreme stress-test of unreliable narration, nested frame scribes, physical time travel, shared memory, divine possession, and cross-planet migration in modern literature:
- **Arc I — *The Book of the New Sun* + Coda (`5` books, `200` units, `11,085` ¶, `509,671` words):** Severian’s retrospective Autarch memoir (claiming perfect memory while contradicting himself, edited/translated by “G.W.” in Appendices) from Nessus across the Commonwealth, House Absolute, Saltus, Thrax, the Ascian war, and aboard *Tzadkiel*’s ship to Ushas, including Severian’s own time-traveling roles as the Conciliator and Apu-Punchau.
- **Arc II — *The Book of the Long Sun* (`4` books, `58` units, `15,246` ¶, `465,125` words):** Patera Silk’s awakening inside the generational starship *Whorl* (Viron, Trivigaunte, Limna, Sun Street, Mainframe tunnels, airships, landers), framed retrospectively as a gospel written by **Horn** (with *My Defense* and *Afterward* in *Exodus*). Chapters run **10,000–18,000 words each**, demanding word-budgeted 1–2 unit lanes.
- **Arc III — *The Book of the Short Sun* (`3` books, `69` units, `13,503` ¶, `405,434` words):** Interleaved past-and-present manuscript written across twin planets **Blue** and **Green** plus a return voyage to the **Whorl** (SS-1 *On Blue’s Waters*, SS-2 *In Green’s Jungles*, and SS-3 *Return to the Whorl*), narrated by **Horn / SilkHorn** (with Hoof, Hide, and Nettle framing sections) where physical death, inhumi blood-drinking, astral projection (“dream-travel”), and identity convergence blur who is speaking in every chapter.

**Authorial Apparatus Rule:** Six volumes include authorial *Dramatis Personae* / *Proper Names* lists (`gods-persons-and-animals-mentioned-in-the-text` in *Lake*, *Caldé*, *Exodus*; `proper-names-in-the-text` in all three Short Sun novels SS-1–SS-3), and four include *Appendices* / *Afterwords* (*Sword*, *Citadel*, *Exodus*, *Return*). Every Stage 1 evaluator MUST tag these as `"unit_source": "dp_glossary"` so Stage 2 audits their omissions, editorial framing, and retrospective spoilers against the narrative chapters.

**Hard Stage 0–4 Isolation Law:** Stage 0–4 agents MUST NOT read existing `data/{urth,solar-*}/*.json`, legacy generators, `docs/briefs/memory.md`, or `docs/readings/memory.md`.

---

## 2. Stage 1 — Book-by-Book Word-Budgeted Atomic Extraction (`87` Lanes Across `3` Arcs)

Every Stage 1 lane stays strictly `<= 22,000` words AND `<= 6` units, executed **book by book** in rolling waves of `<= 8` concurrent sub-agents (`$WT_MAX_SUBAGENTS`), with `validate_cold_room.py --strict-enums` + a **per-book cross-index checkpoint** after every single volume!

### Arc I — *The Book of the New Sun* & *The Urth of the New Sun* (`5` books · `200` units · `509,671` words · `35` lanes)
Output: `$CORPUS_DIR/extractions/solar-cycle/cold-room/<work_id>/chapters/`

| Book | Work ID | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes (`<=22k w, <=6 u`) | Exact Lane Partition (`unit..unit`) |
| --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **NS-1** | `shadow-of-the-torturer` | `36` (`the-shadow-of-the-torturer`..`ch35`) | 2,211 | 98,802 | `pp. 3–260` + `p` | `6` | `L01` title–ch05 (`15k`); `L02` ch06–11 (`18k`); `L03` ch12–17 (`16k`); `L04` ch18–23 (`16k`); `L05` ch24–29 (`15k`); `L06` ch30–35 (`16k`) |
| **NS-2** | `claw-of-the-conciliator` | `32` (`the-claw-of-the-conciliator`..`ch31`) | 2,153 | 95,104 | `pp. 263–510` + `p` | `6` | `L01` title–ch05 (`13k`); `L02` ch06–11 (`17k`); `L03` ch12–17 (`19k`); `L04` ch18–23 (`16k`); `L05` ch24–29 (`20k`); `L06` ch30–31 (`7k`) |
| **NS-3** | `sword-of-the-lictor` | `40` (`the-sword-of-the-lictor`..`appendix`) | 1,676 | 95,492 | `pp. 3–243` + `p` | `7` | `L01` title–ch05 (`13k`); `L02` ch06–11 (`13k`); `L03` ch12–17 (`16k`); `L04` ch18–23 (`17k`); `L05` ch24–29 (`15k`); `L06` ch30–35 (`13k`); `L07` ch36–appendix (`6k`) |
| **NS-4** | `citadel-of-the-autarch` | `39` (`ch01`..`appendix`) | 1,996 | 99,051 | `pp. 247–497` + `p` | `7` | `L01` ch01–06 (`14k`); `L02` ch07–12 (`14k`); `L03` ch13–18 (`15k`); `L04` ch19–24 (`17k`); `L05` ch25–30 (`13k`); `L06` ch31–36 (`17k`); `L07` ch37–appendix (`6k`) |
| **NS-5** | `urth-of-the-new-sun` | `53` (`unit01`..`unit53`) | 3,049 | 121,222 | EPUB `(unit, p)` | `9` | `L01` unit01–ch05 (`12k`); `L02` ch06–11 (`14k`); `L03` ch12–17 (`14k`); `L04` ch18–23 (`14k`); `L05` ch24–29 (`12k`); `L06` ch30–35 (`14k`); `L07` ch36–41 (`13k`); `L08` ch42–47 (`13k`); `L09` ch48–unit53 (`12k`) |

*Arc I Gate:* After each book clears `validate_cold_room.py --strict-enums` and per-book `book-cross-index.json`, synthesize **Arc I Rollup** (`arcs/new-sun-cross-index.{json,md}`) locking Severian’s exact itinerary, Stone Town paradox, memory-absorption chain, and *Tzadkiel* time-jumps before starting Arc II.

### Arc II — *The Book of the Long Sun* (`4` books · `58` units · `465,125` words · `28` lanes)

| Book | Work ID | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes (`<=22k w, <=6 u`) | Exact Lane Partition (`unit..unit`) |
| --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **LS-1** | `nightside-the-long-sun` | `13` (`ch01`..`ch13`) | 2,859 | 97,989 | EPUB `(unit, p)` | `6` | `L01` ch01–02 (`14k`); `L02` ch03–04 (`18k`); `L03` ch05–06 (`14k`); `L04` ch07–08 (`15k`); `L05` ch09–10 (`16k`); `L06` ch11–13 (`18k`) |
| **LS-2** | `lake-of-the-long-sun` | `14` (`gods-persons-...`..`ch13`) | 3,259 | 104,656 | EPUB `(unit, p)` | `6` | `L01` DP–ch03 (`21k`); `L02` ch04–05 (`17k`); `L03` ch06–07 (`18k`); `L04` ch08–10 (`21k`); `L05` ch11–12 (`16k`); `L06` ch13 (`9k`) |
| **LS-3** | `calde-of-the-long-sun` | `12` (`ch01`..`gods-persons-...`) | 3,773 | 115,955 | EPUB `(unit, p)` | `7` | `L01` ch01–02 (`18k`); `L02` ch03 *(15k standalone)*; `L03` ch04 *(11k)*; `L04` ch05 *(18k standalone)*; `L05` ch06–07 (`20k`); `L06` ch08–09 (`16k`); `L07` ch10–DP (`15k`) |
| **LS-4** | `exodus-from-the-long-sun` | `19` (`gods-persons-...`..`afterward`) | 5,355 | 146,525 | EPUB `(unit, p)` | `9` | `L01` DP–ch02 (`18k`); `L02` ch03–05 (`11k`); `L03` ch06–07 (`19k`); `L04` ch08–09 (`17k`); `L05` ch10–11 (`19k`); `L06` ch12–13 (`19k`); `L07` ch14 *(15.6k standalone)*; `L08` ch15–16 (`20k`); `L09` `my-defense`–`afterward` (`5k`) |

*Arc II Gate:* Per-book validation (`58/58` units) -> **Arc II Rollup** (`arcs/long-sun-cross-index.{json,md}`) locking Viron/Whorl geometry, Mainframe gods (Pas/Typhon, Echidna, Scylla, Kypris, Tartaros, Sphinx, Hierax, Thelxiepeia), Caldé Tussah’s lineage, Horn’s scribe voice, and the Exodus landers.

### Arc III — *The Book of the Short Sun* (`3` books · `69` units · `405,434` words · `24` lanes)

| Book | Work ID | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes (`<=22k w, <=6 u`) | Exact Lane Partition (`unit..unit`) |
| --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **SS-1** | `on-blues-waters` | `18` (`proper-names-...`..`ch16`) | 3,468 | 130,291 | EPUB `(unit, p)` | `7` | `L01` DP–ch02 (`19k`); `L02` ch03–04 (`19k`); `L03` ch05–06 (`17k`); `L04` ch07–09 (`19k`); `L05` ch10–11 (`20k`); `L06` ch12–13 (`20k`); `L07` ch14–16 (`13k`) |
| **SS-2** | `in-greens-jungles` | `26` (`proper-names-...`..`ch25`) | 4,539 | 125,131 | EPUB `(unit, p)` | `7` | `L01` DP–ch03 (`17k`); `L02` ch04–07 (`20k`); `L03` ch08–11 (`21k`); `L04` ch12–16 (`20k`); `L05` ch17–20 (`21k`); `L06` ch21–24 (`20k`); `L07` ch25 (`2k`) |
| **SS-3** | `return-to-the-whorl` | `25` (`ch01`..`afterword`) | 5,496 | 150,012 | EPUB `(unit, p)` | `10` | `L01` ch01–03 (`20k`); `L02` ch04–05 (`14k`); `L03` ch06–07 (`17k`); `L04` ch08–09 (`13k`); `L05` ch10–11 (`15k`); `L06` ch12–13 (`14k`); `L07` ch14–16 (`21k`); `L08` ch17–18 (`18k`); `L09` ch19–unit24 (`11k`); `L10` `afterword` (`1k`) |

*Arc III Gate:* Per-book validation (`69/69` units) -> **Arc III Rollup** (`arcs/short-sun-cross-index.{json,md}`) locking the interleaved New Viron / voyage / Whorl-return timeline, SilkHorn voice markers, Neighbor/Inhumi blood-memory mechanics, and dream-travel cross-links into Arc I (`Urth` / `Ushas`).

---

## 3. Stage 1.5 & Stage 2 — 3-Tier Cross-Reference & Wolfean Entity Registry (`entities.json`)

Because *The Solar Cycle* links 12 volumes across millennia via reincarnation, memory absorption, digital god-scans, inhumi feeding, and dream-travel, Stage 2 builds a **3-Tier Rollup** (`12 Book Indexes -> 3 Sub-Series Arc Indexes -> 12-Book Master Index`) backed by a strict typed **`entities.json` Canonical Entity Registry**:

### Mandatory Separation Rules in `entities.json` (Hard Epistemic Laws)
1. **Surface Alias vs. Sequential Form vs. Distinct Transmission Edge:**
   - `surface_aliases`: spelling/honorific variants only (e.g., `Patera Silk` / `Caldé Silk`).
   - `sequential_forms`: verified offices/masks of one person (`Severian`: Journeyman Torturer -> Lictor of Thrax -> Autarch -> New Sun; `Apu-Punchau` / `Conciliator` modeled via explicit `time-loop` / `forms` boundary).
   - `memory-transfer` / `composite`: **Severian + Thecla + previous Autarchs** via alzabo/fluid (NEVER flatten Thecla or the old Autarch into Severian aliases!).
   - `possession` / `doppelganger` / `reclone` / `blood-imprint`: **Typhon <-> Pas** (digital scan in Mainframe vs. biological monarch on Urth), **Echidna / Scylla / Kypris / Tartaros / Sphinx** (god scans vs. mortal hosts: Chenille, Hyacinth, Oreb, Mucor, Cilinia), **Horn <-> Silk <-> SilkHorn <-> Babbie <-> Oreb** (explicitly keeping Horn, Silk, and contested SilkHorn convergence separated by epistemic tier!), **Jolenta / Dorcas / Katherine / Valeria / Baldanders / Dr. Talos / Jonas / Hethor / Master Malrubius aquastor / Quetzal / Sinew / Krait / Jahlee / Seawrack / Pig**.
2. **Scribe & Manuscript Transmission Matrix:** Track every nested authorial layer (*Severian’s Autarch manuscript -> G.W. translator*; *Horn’s Long Sun gospel -> Nettle*; *SilkHorn’s interleaved Short Sun notebooks -> Hoof & Hide*).
3. **Triple Sequence & Cross-World Epoch Order:** Explicitly verify **Whorl departure (Typhon’s reign on Urth) -> Severian’s New Sun & Ushas Flood -> Long Sun Exodus -> Blue & Green settlement**, keeping the **Stone Town paradox** (Severian visits ruined Stone Town before living there earlier in time as Apu-Punchau) and *Tzadkiel* ship relativistic/retrograde leaps cleanly indexed without fabricated year multipliers.
4. **Three-Theater Spatial Matrix:** Maintain separate canonical place & movement sub-tables for (a) **Urth / Commonwealth & Ushas** (Nessus Citadel -> Saltus -> House Absolute -> Thrax -> Mountains -> Ascian North -> Stone Town -> *Tzadkiel*), (b) **The Whorl** (cylinder geometry, Sun Street, Viron, Trivigaunte, Limna, Lake Limna, Mainframe tunnels, Airships & Landers), and (c) **Blue & Green** (New Viron, Gaon, Blanko, Dorp, Pajarocu, Soldo, Red River, Green’s cities & Inhumi flights).

### Stage 2.5 — Canonical Non-Visual Source Emission (`sources/solar-cycle/`)
Before authoring any Stage 4 renderer, emit the leakage-free, completely non-visual public source layer under `sources/solar-cycle/` (`manifest.json`, `citations.json`, `entities.json`, `geography.json`, `itineraries.json`, `chronology.json`, `structures.json`, plus `sheets/{urth,solar-whorl,solar-blue-green,solar-cycle-genealogy,solar-cycle-timeline,solar-cycle-epistemic}.json`) conforming strictly to [`docs/sources.md`](../../../../docs/sources.md) — carrying zero pixel coordinates, SVG paths, colors, or styling, and including rich architectural/lighting/cylinder/flora/fauna motif prose from Stage 1 over-extraction (`spatial_topology`, `material_culture_and_motifs`, `world_systems_and_rules`).

---

## 4. Stage 3 & Stage 4 — Clean-Slate Blueprint, Pure Visual Renderers & Benchmark Craft Execution

Author `$CORPUS_DIR/extractions/solar-cycle/cold-room/blueprint.md` and emit `sources/solar-cycle/sheets/<sheet-id>.json` guaranteeing **`>= 98%` (target `100%`, `327/327` units)** coverage across a modular pure-renderer suite (`tools/generators/solar-cycle.js` + `tools/generators/solar-cycle/{common,urth,whorl,blue-green,genealogy,timeline,epistemic}.js`) loading 100% of literary facts strictly from `sources/solar-cycle/` via `tools/kit/source.js` (zero legacy reads, zero hardcoded literary facts). Any missing literary detail found during visual craft QA MUST enrich `sources/solar-cycle/` and be logged in [`../EXTRACTION-GAPS.md`](../EXTRACTION-GAPS.md).

### Staged Stage 4 Craft Contract (Strictly 1 Spatial Map per Dedicated Worker!)
- **Spatial Map 1 — `urth` (`land`, 5 books — dedicated worker):** Continuous unbroken `Severian` route per volume (`routes[0]`, `major: true`) + solo companion routes (`Dorcas`, `Agia`, `Dr. Talos`, `Baldanders`, `Jolenta`, `Jonas`, `Master Palaemon`, `Thecla`, `Hethor`, `Valeria`, `Tzadkiel`), progressive `minZoom` tiers for Nessus & the Citadel, preserving the Stone Town chronological order.
- **Spatial Cutaway 2 — `solar-whorl` (`elevation`, 5 books — dedicated worker):** Illuminated-folio O’Neill cylinder cross-section matching `beowulf` / `yggdrasil` / `xibalba` chiaroscuro (`horizon: 958`, `0` flat `strata` bars, glowing Long Sun central plasma axis, curved habitable interior, Viron/Lake Limna/Trivigaunte/Mainframe tunnels, sculpted airships & landers) with continuous unbroken `Patera Silk` route per volume + solo companion routes (`Oreb`, `Horn`, `Chenille`, `Hyacinth`, `Auk`, `Mint`, `Maytera Marble`, `Quetzal`, `Mucor`, `Echidna`/`Pas` sightings).
- **Spatial Map 3 — `solar-blue-green` (`land`, 3 books — dedicated worker):** Twin-world oceanic/archipelago map upholding benchmark cartographic craft with unbroken `Horn / SilkHorn` route per volume + solo routes (`Sinew`, `Nettle`, `Seawrack`, `Krait`, `Jahlee`, `Babbie`, `Oreb`, `Pig`, `Hide`, `Hoof`, `Incanto`).
- **Transmission Genealogy — `solar-cycle-genealogy` (`genealogy` — dedicated worker):** Full-width horizontal epoch/world bands (`Urth & Typhon`, `Severian & Commonwealth`, `The Whorl & Mainframe Gods`, `Blue, Green & SilkHorn`), **`0` hidden primary edges at zoom 1**, `0` crossings, `0` piercings, `0` orphans, distinct Wolfean edge kinds (`biological`, `memory-transfer`, `possession`, `reclone`, `blood-imprint`, `time-loop`, `creation`), male Caldé Tussah verified, `6` stepped `solid` anchors, `2` engraved masthead `vignettes`, `2` open-pocket `annotations`.
- **Cycle Chronology — `solar-cycle-timeline` (`timeline:cycle` — dedicated worker):** All `12` volumes sequenced across Urth/Whorl/Blue-Green tracks with balanced piecewise segments, `0` link-through-label hits, Whorl departure prior to Ushas, open/paradox loops clearly labeled, `routes[0]` complete reading tour + solo lifelines (`0%` duplicate notes).
- **Epistemic & Consciousness Board — `solar-cycle-epistemic` (`diagram:board` or `diagram:epistemic` — dedicated worker):** World-native scribe-chain, consciousness-transfer, and narrator-mask visual plate (zero box-slide rows; curated step-through tours in `book-01.json` if `diagram:board`, preserving `narrator-mask-veil` preset!).
- **Stage 4 Visual Sign-Off:** 3-style (Parchment, Obsidian `relief`, Ink) + 4× quadrant crops + desktop/phone interactive reader Chromium CDP inspection on all 6 sheets, clearing **`0 must` AND `0 look`** in `review.js --all` and `depthScore: 1` in `depth.js` before Stage 5.

---

## 5. Stage 5 — Reconciliation Inventory, Anti-Leakage & Scorecard

ONLY after Stage 4 passes visual QA, reconcile against `HEAD`:
1. **Immutable Wave 21 Witnesses & Contracts:**
   - `bootstrap`: `#solar-cycle-timeline?event=sc-tzadkiel-ship`
   - `archive`: `#solar-cycle-timeline?event=sc-necropolis`, `#solar-cycle-timeline?event=sc-autarch-memoir`, `#solar-cycle-epistemic?preset=narrator-mask-veil`
   - `selves`: `#solar-cycle-genealogy?preset=blue-green-silkhorn-panel`
   - All `6` live sheet IDs (`urth`, `solar-whorl`, `solar-blue-green`, `solar-cycle-genealogy`, `solar-cycle-timeline`, `solar-cycle-epistemic`), all `12` work entries in `data/works/memory.json`, and canon checks in `tests/solar-cycle.test.js` (Stone Town ruin before Apu-Punchau, Citadel zoom persistence, male Caldé Tussah, Whorl prior to Ushas, reading contracts `#171–#182`).
2. **Corpus, Source-Separation & Anti-Leakage Gates:**
   - Register `solar-cycle` with `"status": "separated"` in `sources/registry.json` and pass `node tools/check-sources.js --group solar-cycle` (`0` visual leaks, `100%` rendered traceability, pure-renderer `kit/source` check).
   - Track B Tor Books citations (`(unit, p)` + print pages where present in source EPUB); `node tools/cite-check.js --group solar-cycle` (`0/0`).
   - Full-corpus `check_leakage.py` (`0` verbatim `>= 12`-word spans, `0` forbidden paths).
   - `node tools/guide.js --check`, `node tools/depth.js --write research/depth-audit.json && node tools/depth.js --check`, `node tools/lint-canon.js`, byte-idempotence, and full `node --test tests/*.test.js` (reconciling local-book counters in `tests/{evidence,guide,inventory}.test.js` if `solar-cycle-epistemic` adds a brand-new `book-01.json`).
3. **Scorecard:** Publish candid evaluation in `$CORPUS_DIR/extractions/solar-cycle/cold-room/evaluation.md` and `research/plans/cold-room/evaluations/solar-cycle.md`.

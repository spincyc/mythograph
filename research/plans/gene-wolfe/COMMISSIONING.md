# Gene Wolfe Expansion — New-Work Commissioning & Execution Supplement

> **MANDATORY COMPANION TO [`../PROTOCOL.md`](../PROTOCOL.md).**
> Every agent executing a plan in `research/plans/gene-wolfe/` MUST read **both** `research/plans/PROTOCOL.md` and this file from top to bottom before running any tool or writing any file. Where `PROTOCOL.md` governs *existing* corpus groups, this supplement adds the **new-work commissioning contract** and the **Gene Wolfe epistemic/literary rigor protocol** required to add brand-new Gene Wolfe novels to Mythograph at full project quality.

---

## 1. Why Adding a New Novel Differs from Remediating an Existing Group

Existing Mythograph groups already have records in `data/works/*.json`, `data/plates/*.json`, `data/questions.json`, `data/taxonomy.json`, `docs/readings/*.md`, and baseline tests. **None of the 16 Gene Wolfe novels planned in this folder exist in the corpus yet.**

Because several corpus-wide tests assert pinned baseline counts for the existing 694 works / 235 groups / 32 subjects / 58 live collections (`tests/works.test.js`, `tests/volume-plates.test.js`, `tests/taxonomy.test.js`, `tests/inventory.test.js`, `tests/guide.test.js`), every novel execution is strictly split into **two clean layers**:

### Layer A — Isolated Worktree Deliverables (What the Executing Agent Builds & Verifies)

Inside a dedicated detached worktree branched from `feature/mythograph`, the executing agent creates and verifies **only** novel-owned files (never editing shared corpus registers directly in parallel worktrees):

1. **Pre-Edit Evidence Ledger (Transient, Verified Before Coding):** `.scratch/<group>/evidence.md` — full primary-source ledger tracing every single place, room, person, event, stop, route, edge, diagram layer entry, and plate row to a verified primary-edition locator.
2. **Research Dossier (Committed):** `research/gene-wolfe/<novel-slug>.md` — permanent scholarly dossier documenting the chosen edition, full-arc chapter/section map (Opening, Midpoint, Climax, Ending), narrator unreliability analysis, Wolfean ambiguity ledger (`canonical` vs. `inferred` vs. `disputed` vs. `false-belief`), verified bibliography, and any honest reading-access ceilings.
3. **Atlas Sheet Directories (Committed):** `data/<sheet-id>/` for every planned sheet in the novel's plan (`map.json`, `geography.json`, `<vol>.json`, and optional `land.json`/`places.json`/`passages.json` when split). Every sheet MUST pass `checkNewMap()` (`tools/depth.js`) on its own **before** registration.
4. **Deterministic Generator Script (Committed, Mandatory for All `elevation`, `land` with Natural Earth/`kit/map.js`, `genealogy` with `kit/tree.js`, and Complex `diagram:board` Sheets):** `tools/generators/<group>.js` — running `node tools/generators/<group>.js` twice MUST produce byte-identical JSON (`git diff` empty on second run).
5. **Focused Book-Fact & Geometry Test Suite (Committed):** `tests/<group>.test.js` — standalone `node:test` file loading each new sheet via `compile({ spec: "data/<sheet-id>/map.json", reliefTier: "none" })` (so it passes BOTH pre-registration in the worktree AND post-registration in the full corpus!), asserting:
   - `checkNewMap("data/<sheet-id>/map.json")` passes with 0 deficits (meets `p25` bytes, structural floors, all required analytical layers, zero blocked citations, anti-gaming `integrity()`).
   - `tools/review.js` reports `0` `must` findings and `0` severe `look` / collision / card-crossing defects.
   - All key book facts, narrator/epistemic boundaries (`inferred`/`disputed` flags preserved), full-arc coverage (Opening, Midpoint, Climax, Ending), and `route.visits` locators hold.
   - All new volume plate entries validate cleanly against `engine/plates.js` (`validatePlate()`).
6. **Structured Registration Payload (Committed):** `patches/<group>-commissioning.json` — self-contained machine-readable registration bundle ready for the coordinator's corpus integration step, containing:
   - `work`: exact new record for `data/works/memory.json` (or new `data/works/wolfe.json` subject if commissioning a dedicated Gene Wolfe subject shelf), using placeholder `"guide": null` to be assigned sequentially by the coordinator.
   - `question`: exact group prompt for `data/questions.json` (must end with `?` and reflect the novel's central visual/literary puzzle).
   - `plate`: complete validated volume plate payload for `data/plates/<subject>.json` (strictly conforming to `engine/plates.js` and `tests/volume-plates.test.js`).
   - `maps`: ordered array of `<sheet-id>/map.json` paths to append to `data/collection.json`.
   - `taxonomy`: exact entry for `data/taxonomy.json` (`companions` or `collections` with `spatialScale`, `temporalGeometry`, `visualForms`, `era`, `tradition`).
   - `citations`: new `{ url, type, label }` entries not already present in `data/citations.json`.
   - `readingNote`: Markdown reading-note block ready for `docs/readings/<subject>.md` (with `<a id="reading-NNN"></a>` placeholder, exact title, field citation, opening, design note, and try-it prompt).
   - `chronologyNote`: if the novel includes any `timeline:*` sheet, the exact `geography.chronology` object (`basis`, `uncertainty`, `refs`) needed by `tools/guide.js` `companionNotes()` and `docs/chronology.md`.
7. **Visual QA Proof & Handoff Report (Transient):** `.scratch/<group>/report.md` plus final rendered PNGs (`.scratch/<sheet-id>/full.png`, `nw.png`, `ne.png`, `sw.png`, `se.png`, and standalone reader screenshots desktop + phone) across **>= 4 visual inspection rounds**.

### Layer B — Coordinator Corpus Integration (Executed Once Per Wave When Merging Approved Worktrees)

Never perform Layer B inside a single-novel parallel worktree (it will cause merge conflicts across shared registers). During wave integration, the coordinator:
1. Merges approved novel worktrees (`research/gene-wolfe/`, `data/<sheet>/`, `tools/generators/`, `tests/<group>.test.js`).
2. Registers each `patches/<group>-commissioning.json` into:
   - `data/works/memory.json` (or a newly declared `wolfe` subject in `data/works/index.json` + `data/works/wolfe.json`, matching existing author subjects like `kay.json`, `pynchon.json`, `stephenson.json`, `tchaikovsky.json`) with sequential `guide` numbers starting at `695`.
   - `data/plates/<subject>.json` (preserving one-physical-line-per-row compact formatting as in `tools/merge-patches.js` `plateText()`).
   - `data/questions.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`.
   - `docs/readings/<subject>.md` (appending `<a id="reading-NNN"></a>` entries matching `data/works/`).
   - `research/verification-v6/` or expansion register entry as required by `tools/inventory.js` / `tests/works.test.js`.
3. Runs `node tools/guide.js` to regenerate `README.md`, `docs/works.md`, `docs/representations.md`, and `docs/chronology.md`.
4. Updates the pinned corpus-count snapshot assertions in `tests/works.test.js`, `tests/volume-plates.test.js`, `tests/taxonomy.test.js`, `tests/inventory.test.js`, and `tests/guide.test.js` to reflect the newly commissioned works/groups/sheets, then runs full validation (`node tools/check.js`, `node tools/lint-canon.js`, `node tools/depth-report.js`, `node --test tests/*.test.js`, and `node tools/build.js`).

> **Series Coupling Rule (`latro` & `borrowed-man`):**
> - *Soldier of the Mist* (Plan 06), *Soldier of Arete* (Plan 08), and *Soldier of Sidon* (Plan 11) each have their **own individual novel plan**, work ID, volume plate, and book-specific sheets, while sharing the group/shelf identity `latro` (title: `"Latro"`). Each plan can be executed independently in its own worktree without file collisions because every sheet ID is book-scoped (`latro-mist-*`, `latro-arete-*`, `latro-sidon-*`), and every plan specifies the exact shared toponym/styling conventions so all three combine seamlessly onto one unified `"Latro"` shelf!
> - *A Borrowed Man* (Plan 15) and *Interlibrary Loan* (Plan 16) similarly have separate individual plans, work IDs, volume plates, and non-overlapping sheet IDs (`borrowed-man-*` vs. `interlibrary-loan-*`), combining cleanly onto one unified `"Borrowed Man"` shelf (`group: "borrowed-man"`).

---

## 2. Gene Wolfe Research Rigor & Anti-Hallucination Law

Gene Wolfe is uniquely dangerous for weaker AI agents because **his novels are built on unreliable narrators, omitted crimes, dual identities, time gaps, frame narratives, and publisher blurbs that routinely get character names or plot mechanics wrong.** An agent that skims plot summaries or guesses chapter numbers will produce visibly broken, embarrassing work.

### 2.1 Mandatory Primary-Source Research Ladder (All 16 Novels Are In-Copyright Modern Editions)

Every one of these 16 Gene Wolfe novels was published between **1970 and 2020** (all in copyright). Therefore, **Track B (In-Copyright Modern Works)** from `PROTOCOL.md` §2.1 applies strictly, using this ordered source hierarchy:

| Priority | Source Class | How to Access & Cite | Allowed Role |
| :---: | --- | --- | --- |
| **1 (Gold)** | **Verified print edition with exact locator** (checked via physical copy, library loan, Open Library borrow, or verifiable excerpt) | Plain printed citation: `Gene Wolfe, Peace (Harper & Row, 1975), Ch. 3` or Tor/Orb reprint edition with page/chapter | Primary textual witness for every event, stop, room, quote, and edge |
| **2 (Gold)** | **Google Books preview / indexed snippet search** via `.scratch/depth/indexed.py` | Run targeted phrase searches to verify exact chapter titles, page numbers, character spellings, place names, and endings. Cite exact `https://books.google.com/books?id=...&pg=PA...&vq=...` URL + printed book/chapter/page label | Primary verification of spelling, sequence, chapter locators, and mid/late-book turns |
| **3 (Gold)** | **Publisher excerpts & OverDrive / library catalog samples** (Macmillan / Tor `us.macmillan.com`, OverDrive LAPL sample API, Open Library `openlibrary.org`, WorldCat) | Direct `https://us.macmillan.com/books/...` or verified catalog/sample URL | Opening chapters, authoritative bibliographic metadata, ISBN/edition confirmation |
| **4 (Silver)** | **Authoritative Gene Wolfe scholarship & archival interviews** | *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`), *Ultan's Library* (`ultan.org.uk`), *Reactor / Tor.com* (`reactormag.com`), *Los Angeles Review of Books* (`lareviewofbooks.org`), Peter Wright (*Attending Daedalus*; *Shadows of the New Sun*), Michael Andre-Driussi (*Gene Wolfe's First Four Novels: Chapter Guide*; *Lexicon Urthus*), Marc Aramini (*Between Light and Shadow*), Robert Borski (*Solar Labyrinth*; *The Long and the Short of It*), Joan Gordon (*Gene Wolfe*), *Alzabo Soup*, *ReReading Wolfe*, *The Gene Wolfe Literary Podcast* | Cross-checking structural puzzles, corroborating mid/late-book sequences, documenting **disputed/inferred** interpretations (ALWAYS labeled as secondary/critical commentary, NEVER disguised as primary narrative fact!) |
| **5 (HARD BAN)** | **Blocked domains & unlicensed whole-text copies** | **NEVER cite or store:** `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, `goodreads.com/book/show/`, `bookey.app`, `studocu.com`, `coursehero.com`, OR any unlicensed whole-text scrape host banned by `tests/unlinked-sources.test.js` (`oceanofpdf`, `archive.org` pirated scans, `epub.pub`, `readanybook`, `novelfull`, etc.) | **FORBIDDEN — automatic build & test failure** |

### 2.2 The Four-Tier Wolfe Epistemic Discipline (Non-Negotiable)

Never collapse a Gene Wolfe mystery into a flat Wikipedia-style "revealed twist." Every claim, edge, attribution, or note in every sheet and plate MUST respect this four-tier boundary:

1. **`canonical`** — Directly stated on the page by a witness with direct observation AND uncontradicted by the text (e.g., Alden Dennis Weer begins his memoir with the falling of Eleanor Bold's elm; Latro wakes after Plataea unable to remember yesterday; Colette Coldbrook checks out E. A. Smithe from the public library).
2. **`inferred`** — Strongly supported by converging textual clues across chapters, though never stated explicitly by the narrator (e.g., Alden Dennis Weer is dead / a ghost haunting his memory-house; the narrator of *The Devil in a Forest* is looking back across thirty years; the "gizmo" in *Free Live Free* is a time machine enabling second chances). **MUST be tagged `status: "inferred"` or `certainty: "inferred"` and cite at least TWO textual locators.**
3. **`disputed`** — Genuinely contested in the text or among serious Wolfe readers with evidence on both sides (e.g., whether Gideon Chase and Bill Reis are literally the same shapeshifting entity in *An Evil Guest*; who exactly committed or covered up each crime in *Pandora, by Holly Hollander*; how Veil's Hypothesis operates across every character in *The Fifth Head of Cerberus*; the unresolved draft threads in posthumous *Interlibrary Loan*). **MUST be tagged `status: "disputed"` or `certainty: "disputed"` and explain both sides plainly in `<45` words.**
4. **`false-belief`** — Something the narrator or a character asserts that the novel itself demonstrably disproves (e.g., a self-serving cover story by Alden Weer, a misidentification by amnesiac Latro, a cover legend fed to Grafton by JAKA). **MUST be tagged `certainty: "false-belief"` or separated into its own witness/attribution layer in `diagram:testimony` / `diagram:epistemic`.**

### 2.3 The Blurb-Verification & Full-Arc Rule

- **Never trust publisher blurbs on names or endings:** For example, different cover blurbs and reviews of *Free Live Free* call the detective both "Jim Stubb" and "Cliff Stubb", and blurbs of *A Borrowed Man* misstate the library name or conceal late-novel betrayals. Verify EVERY proper name against the primary text / Google Books snippet before placing a single label!
- **Full-Arc Mandate:** Every novel's sheets and volume plate MUST cover all four narrative phases — **Phase 1 (Opening & Frame)**, **Phase 2 (Midpoint Escalation)**, **Phase 3 (Climax)**, and **Phase 4 (Final Chapters, Ending & Coda/Frame Return)**. If reading access genuinely blocks verification of specific late chapters, follow **Track C (Honest Reading-Access Ceiling)** from `PROTOCOL.md` §2.1: state the exact verified ceiling in the dossier, plate `limit`, and `.scratch/<group>/report.md` — **NEVER guess or fabricate late-book events!**

---

## 3. Hard `tools/depth.js` Registration Floors (`checkNewMap()`)

Every single new sheet MUST pass `node -e 'require("./tools/depth").checkNewMap("data/<sheet>/map.json")'` with ZERO errors. These are the exact immutable floors computed from `research/depth-reference.json` and `tools/depth.js`:

| Chart / Archetype | Hard `p25` Byte Floor | Comfortable `p50` Quality Target | Hard Structural Floors (`tools/depth.js`) | Anti-Gaming `integrity()` Rules |
| --- | ---: | ---: | --- | --- |
| **`land`** (non-survey) | **`>= 74,602 B`** | `~135,825 B` | `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6`, `coastVertices >= 5` (if coast present) | Distinct normalized `sources`, distinct non-trivial journeys (`>2` stops or `2` stops with distinct `visits[].locator`), distinct `passages`, distinct `relief` polylines |
| **`land`** (`survey: true`, urban/real survey) | **`>= 74,602 B`** | `~135,825 B` | `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5` | Same distinct-journey, distinct-passage, distinct-source integrity rules |
| **`elevation`** (architectural cutaway) | **`>= 203,295 B`** | `~292,050 B` | `structures >= 350`, `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5` | MUST be generated via `tools/kit/` (`shapes.js`, `figures.js`, `buildings.js`, `write.js`); distinct `structures`, distinct journeys, keep rendered SVG `< 300 KB` |
| **`genealogy`** | **`>= 40,861 B`** | `~55,608 B` | `routes >= 4`, `stops >= 20`, `sources >= 6` (plus `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11` for healthy density) | Every node has `locator` + `refs`; `platforms.test.js` geometry checks (0 card overlaps, minimal crossings, < 1 crossing per 10 nodes); separate cards for distinct hosts/clones |
| **`timeline:*`** (`chronicle`, `braid`, `clock`, `warp`, `cycle`) | **`>= 53,907 B`** | `~68,539 B` | `events >= 28`, `tracks >= 3` (`strands >= 3` for `braid`), `links >= 4`, (`routes >= 5` OR `stops >= 40`), `sources >= 6` | Distinct `[name, locator, track]` events; every event & link has `locator` + `refs`; valid `geography.chronology` object (`basis`, `uncertainty`, `refs`); passes `Genealogy and timeline geometry` |
| **`diagram:board`** | **`>= 23,148 B`** | `~29,005 B` | `spec >= 50` marks, `sources >= 4`, `>= 2` distinct mark kinds, sourced claims (`id` + `note` + `locator`) | Distinct marks; `board` validator enforces 0 overflowing text, 0 label collisions, 0 card overlaps, 0 links piercing cards, clear title box |
| **`diagram:*`** (all named analytical archetypes) | **`>= 23,148 B`** | `~29,005 B` | `sources >= 4` + **ALL required `geography.spec` layers populated** (core layers `>= 4`, support layers `>= 1`, zero empty arrays!) | Substantive, non-repetitive primary-text entries across every required layer — NEVER whitespace/filler padding |

### Exact Required `geography.spec` Layers for Analytical Diagrams Used in This Expansion

| Archetype | Core Layers (`>= 4` items each) | Support Layers (`>= 1` item each) |
| --- | --- | --- |
| `diagram:faction-board` | `edges` | `edgeTypes`, `hub.facets`, `zones`, `ledgers` |
| `diagram:testimony` | `actions` | `propositions`, `carriers`, `witnesses`, `attributions` |
| `diagram:epistemic` | `entities` | `containers`, `transfers`, `tiers`, `key.boundaries` |
| `diagram:forks` | `stages`, `states` | `gates`, `transitions`, `anchors` |
| `diagram:concordance` | `motifs`, `rows` *(or `units` + `cells`)* | `excerpts`, `anchors` |
| `diagram:cosmology` | `astrolabe.nodes` | `astrolabe.rings`, `spine.steps`, `matrix.rows`, `matrix.columns`, `legend` |
| `diagram:ledger` | `entries` | `accounts`, `anchors`, `notes` |
| `diagram:itinerary` | `stations` | `travelers`, `panels`, `samples` |

---

## 4. Universal Visual Quality & Standalone Render QA Protocol

Every sheet must pass ALL EIGHT criteria from `docs/briefs/README.md`:
1. **Unmistakably this novel** ("Cover the title" test — if the picture could fit another novel, redesign from scratch).
2. **One dominant visual idea in five seconds** (the largest visual structure is what the book turns on).
3. **100% grounded in verified primary text** (zero invented place names, zero unverified dates, guesses marked as guesses).
4. **Everything a reader of the book expects is present** under the exact names the book uses.
5. **Effortless legibility on `1400×960`** (minimum target type `>= 11`, never shrinking below readable legibility to cram prose; zero overlapping labels; zero lines piercing unrelated cards; 14-unit edge margin).
6. **Balanced composition & color discipline** (4–5 quiet tints + **one strong colour** reserved strictly for the book's central dramatic/thematic hinge; no large empty quarter; clear visual reading path).
7. **Plain, concrete English prose** (`< 45` words per note, present tense, curly apostrophes/quotes `’` `“` `”`, zero meta-jargon like "liminal nexus", "canonical sequence", "witnesses attest", "diegetic frame").
8. **Interactive reader excellence** (works cleanly across Parchment/Folio, Ink, and Obsidian themes, on desktop AND phone, with `?item=<id>` selection, volume/route filters, and clean popups).

### Mandatory 4-Round Visual Inspection Loop (Pre-Registration Standalone Commands)

Because new sheets are not yet in `data/collection.json` while inside the worktree, run **both** direct `--spec` PNG renders AND a standalone HTML reader build for **EVERY** new sheet across **at least 4 iteration rounds**, visually opening and critiquing EVERY generated PNG:

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1

# 1. Full sheet + 4 quadrant crops (700x480 each)
/usr/bin/python3 tools/preview.py --spec data/<sheet-id>/map.json --out .scratch/<sheet-id>/full
/usr/bin/python3 tools/preview.py --spec data/<sheet-id>/map.json --crop 0,0,700,480 --out .scratch/<sheet-id>/nw
/usr/bin/python3 tools/preview.py --spec data/<sheet-id>/map.json --crop 700,0,700,480 --out .scratch/<sheet-id>/ne
/usr/bin/python3 tools/preview.py --spec data/<sheet-id>/map.json --crop 0,480,700,480 --out .scratch/<sheet-id>/sw
/usr/bin/python3 tools/preview.py --spec data/<sheet-id>/map.json --crop 700,480,700,480 --out .scratch/<sheet-id>/se

# 2. Standalone interactive reader HTML build + visual inspection
node tools/build.js --spec data/<sheet-id>/map.json --out .scratch/<sheet-id>/reader.html
```

In each round, explicitly answer all **7 critique questions** from `PROTOCOL.md` §4.4 (cover-the-title uniqueness, 5-second focal hierarchy, label collisions/truncation `…`, line crossings/card piercings, quadrant balance, color restraint, and reader interactivity), fixing layout/composition defects in Rounds 1–2 and typographic/prose/detail polish in Rounds 3–4!

---

## 5. Mandatory Standalone Verification Gate (Before Handoff)

Run every command below inside the worktree and paste exact output into `.scratch/<group>/report.md`:

```sh
# 1. Generator byte-for-byte reproducibility (for every generator you created)
node tools/generators/<group>.js && git status --short && node tools/generators/<group>.js && git diff --stat

# 2. Hard checkNewMap() depth + integrity + blocked-citation gate for EVERY new sheet
node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["<sheet-1>", "<sheet-2>"]) { checkNewMap("data/" + s + "/map.json"); console.log("PASS checkNewMap:", s); }'

# 3. Visual geometry & layout review gate for EVERY new sheet
node tools/review.js --spec data/<sheet-1>/map.json

# 4. Standalone plate validation gate
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/<group>-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'

# 5. Focused novel test suite + blocked-citation/unlinked-source rules
node --test tests/<group>.test.js tests/unlinked-sources.test.js

# 6. Whitespace & cleanliness check
git diff --check
```

### Disqualifying Failure Modes (Automatic Rejection)
- Any blocked domain (`wikipedia`, `goodreads.com/book/show/`, `reddit`, `supersummary`, `litcharts`, `sparknotes`, `shmoop`, `gradesaver`, `bookey`) or unlicensed whole-text scrape host in ANY sheet, plate, dossier, or patch.
- Fabricated chapter numbers, page numbers, character spellings, or guessed endings not grounded in `.scratch/<group>/evidence.md`.
- Flattening a Wolfean ambiguity or unreliable-narrator deception into an unqualified `canonical` fact.
- Skipping `tools/kit/` on an `elevation` cutaway or faking byte floors via whitespace, duplicate structures, or verbose prose padding.
- Touching shared corpus registers (`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `tools/kit/*`) inside a single-novel worktree instead of placing registration data cleanly into `patches/<group>-commissioning.json`.
- Claiming visual QA passed without actually rendering and inspecting all 4 rounds of full + 4-quadrant PNGs!

# Gene Wolfe Plan 01 — *Operation Ares* (1970)

> **MANDATORY PREREQUISITES:** Before reading a single file or issuing any web query, read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full. Every rule in both documents is binding.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Operation Ares* (also styled *Operation ARES*; 1970) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone SF novel (Wolfe’s first published novel) |
| **Proposed Group ID / Work ID** | `operation-ares` / `operation-ares` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`land` + `diagram:faction-board`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 55` verified rows in `.scratch/operation-ares/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (out-of-print US Berkley 1970 paperback; UK Dobson 1977 / Fontana 1978 reprints; Google Books snippets + Open Library / library loan + chapter-guide cross-check) |
| **Hard Stop-Gate** | Every sheet MUST pass `checkNewMap()`, `tools/review.js --spec`, 4 visual inspection rounds (`preview.py --spec`), and `tests/operation-ares.test.js` with **0 blocked citations** and **0 fabricated chapter numbers**. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/operation-ares/evidence.md` — mandatory pre-edit primary evidence ledger (transient)
- `.scratch/operation-ares/report.md` — handoff report with 4-round visual QA evidence (transient)
- `research/gene-wolfe/operation-ares.md` — permanent scholarly research dossier
- `data/operation-ares-insurgency/` — Sheet 1 (`map.json`, `geography.json`, `oa-01.json`)
- `data/operation-ares-factions/` — Sheet 2 (`map.json`, `geography.json`, `oa-01.json`)
- `tools/generators/operation-ares.js` — deterministic generator for both sheets (byte-identical on repeat runs)
- `tests/operation-ares.test.js` — standalone `node:test` verification suite
- `patches/operation-ares-commissioning.json` — structured coordinator registration payload (`work`, `question`, `plate`, `maps`, `taxonomy`, `citations`, `readingNote`)

### Strictly Forbidden Paths (NEVER Edit Directly in a Single-Novel Worktree)
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`.

---

## 2. Bibliographic Authority, Textual Variants & Full-Arc Narrative Map

### 2.1 Authoritative Editions & Textual Notes
- **First edition:** *Operation Ares*, New York: Berkley Books (Berkley Medallion Paperback Original), 1970. Edited by Donald R. Bensen, who cut roughly 20% of Wolfe’s original ~100,000-word manuscript before publication.
- **UK reprints:** London: Dobson Books, 1977 (hardcover); London: Fontana Books, 1978 (paperback).
- **Important bibliographic caveat:** Wolfe later disowned *Operation Ares* as apprentice work and never authorized a modern US trade reprint (Tor/Orb). Because physical copies are scarcer than his Tor titles, **honest reading-access verification is mandatory**: verify every chapter locator against an actual scanned/borrowed library copy, Open Library loan, or verified Google Books snippet — NEVER guess chapter divisions from a three-paragraph online review!

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Half a century into a dystopian future, the United States has suspended its Constitution, dismantled traditional military and police forces in name while expanding a stifling anti-technological welfare bureaucracy, and severed ties with its technologically superior **Martian colony**. Protagonist **John Castle** (a sharp, tactically observant 22-year-old teacher already leaning toward rebellion) becomes entangled in the struggle between the regime’s relentless security officer (known only by rank: **the Captain**, later **the General**) and **ARES** (the American Reunification Enactment Society — doubling overtly as the Greek god of war and the planet Mars).
- **Wolfean Traps That Break Weaker Agents:**
  1. *Don’t invent later-Wolfe mysticism where none exists:* Unlike *Peace* or *Solar Cycle*, *Operation Ares* is told largely in straightforward third-person genre SF prose. Its early Wolfean signature is **John Castle’s cool tactical intelligence** and **layered organizational double-naming** (`ARES` = political society / god of war / Mars), NOT hidden ghosts or surreal time loops.
  2. *Don’t confuse the Captain/General into two separate people:* The Captain is promoted to General as the insurgency escalates — treat him as ONE continuous adversary identity (`forms` / chronological progression), never two unrelated villains!
  3. *Verify every US place name and Martian landing site directly:* Never drop generic real-world US cities onto the map unless the novel’s text explicitly names them on John Castle’s itinerary.

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
Before authoring a single JSON file, your `.scratch/operation-ares/evidence.md` MUST verify concrete chapter locators across all four phases:

| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Regime baseline & John Castle’s inciting arrest/interrogation | Exact opening town/region, Castle’s teaching role, first clash with the Captain, exact state of suspended Constitution and Earth–Mars rupture |
| **2. Midpoint** | Underground ARES recruitment & insurgency escalation | Exact movement between safe houses / resistance cells, Castle’s tactical rise within the resistance, how Martian supplies/agents reach Earth |
| **3. Climax** | Martian expeditionary intervention & confrontation with the General | Exact geographic sites of the military/insurgent clashes, the General’s counter-offensive, Castle’s decisive tactical turn |
| **4. Ending** | Regime collapse / aftermath & Castle’s final standing | Exact closing scenes, fate of the Captain/General, fate of Castle’s love interest and resistance allies, final Earth–Mars settlement |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary text & library access:**
   - Search Open Library (`openlibrary.org`) and WorldCat for *Operation Ares* (Berkley 1970 / Dobson 1977 / Fontana 1978) to confirm exact chapter count, chapter titles/numbers, and pagination.
   - Run `.scratch/depth/indexed.py` against Google Books for `"Operation Ares" "Gene Wolfe"` with targeted term probes: `"John Castle"`, `"American Reunification Enactment Society"`, `"the Captain"`, `"the General"`, `"Mars"`, `"Constitution"`, plus place-name probes discovered from snippets.
2. **Authoritative secondary cross-checks (for orientation & chapter-map cross-checking ONLY — never disguise commentary as primary witness):**
   - **Michael Andre-Driussi**, *Gene Wolfe’s First Four Novels: Chapter Guide* (Sirius Fiction — covers *Operation ARES* chapter by chapter!).
   - **Martin Crookall**, *"Review: Gene Wolfe’s ‘Operation ARES’"* on *Ultan’s Library* (`https://ultan.org.uk/review-gene-wolfes-operation-ares/`).
   - **Marc Aramini**, *Between Light and Shadow: An Exploration of the Fiction of Gene Wolfe, 1951 to 1986* (Castalia House — detailed analysis of *Operation Ares*).
   - **Peter Wright** (ed.), *Shadows of the New Sun: Wolfe on Writing / Writers on Wolfe* (Liverpool University Press, 2007 — James B. Jordan & Melissa Mia Hall interviews quoting Wolfe on the Berkley 20% cut).
   - *Science Fiction Encyclopedia* (`https://sf-encyclopedia.com/entry/wolfe_gene`).
3. **Honest reading-access ceiling (Track C safeguard):** If Open Library / Google Books snippets / Andre-Driussi’s chapter guide cannot confirm exact coordinates or late-chapter scene locators for every stop, mark unverified geographic positions as `places.estimates` (dashed badges), document the exact verification ceiling in `research/gene-wolfe/operation-ares.md` and the volume plate `limit`, and NEVER fabricate chapter numbers.
4. **Zero Blocked Citations:** Strictly forbid `en.wikipedia.org`, `goodreads.com/book/show/`, `reddit.com`, `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `bookey.app`, and every unlicensed whole-text host in `tests/unlinked-sources.test.js`.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`operation-ares-insurgency`):** `>= 30` verified evidence rows (settlements, safe houses, campaign corridors, Martian contact points, 8+ routes across 40+ stops).
- **Sheet 2 (`operation-ares-factions`):** `>= 18` verified evidence rows (factions, intelligence edges, Castle’s double-moves, regime vs. ARES vs. Mars ledger entries).
- **Volume Plate (`operation-ares`):** `>= 12` verified full-arc events spanning Opening, Midpoint, Climax, and Ending.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `operation-ares-insurgency` | `land` (2-panel campaign map) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | Where the Earth-side insurgency moves vs. the severed Martian expeditionary command |
| **Sheet 2** | `operation-ares-factions` | `diagram:faction-board` | **`>= 23,148 B`** | `edges>=4` + all 5 required layers, `sources>=4` | Asymmetric intelligence & power web between Regime, ARES cells, Mars, and John Castle |
| **Volume Plate** | `operation-ares` | Plate (`data/plates/`) | N/A | `>= 10` events, full-arc places/routes/links | Compact per-book evidence ledger |

---

### Sheet 1: `operation-ares-insurgency` — *Operation Ares · The Earth Insurgency & Martian Intervention*

- **Visual Form:** `land` (`chart: "land"`, two-panel composition via `"panels": { "x": [1040] }`)
- **Benchmark Model Sheets (preview FIRST via `tools/preview.py`):** `red-rising-mercury`, `solar-blue-green`, `treasure-island`
- **Proposed Subtitle:** *Where an anti-technological regime hunts an insurgency supplied from Mars*
- **Proposed Reader Question (`data/questions.json`):** *How does a twenty-two-year-old schoolteacher outmaneuver both the regime’s security apparatus and the Martian intervention?*

#### The Picture & Why This Form
Cover the title: a muted, austerity-drained continental theater of future North America occupies the main left three-quarters of the sheet, threaded with clandestine ARES movement lines and the Captain/General’s patrol cordons, while a stark, narrow right-hand vertical panel (`x = 1040..1386`) rises above the horizon to show **Mars / orbital supply command** feeding red-iron intervention arrows down toward Earth’s drop zones. No other Wolfe novel pits a de-industrialized American welfare dictatorship against an estranged Martian colony.

#### Exact `1400×960` Composition Blueprint
| Zone | Box `(x, y, w, h)` | Contents & Visual Hierarchy |
| --- | --- | --- |
| **Main Panel — Occupied / Fragmented U.S. Theatre** | `14, 14, 1026, 932` | Natural Earth simplified North America / regional coastline projected via `tools/kit/map.js` (`conic`), fading out at edges where the text stops naming territory. Show rivers, Appalachian/regional relief (`relief >= 6`), regime control zones, and clandestine ARES corridors. |
| **Title Cartouche** | `36, 36, 320, 145` | Placed in open Atlantic/Gulf water or quiet corner, never covering an insurgent stop. Subtitle explicitly notes `"Scales differ — Martian command inset at right"`. |
| **Right Inset Panel — Martian Colony & Drop-Corridor Diagram** | `1040, 14, 346, 932` | Separated by crisp panel rule (`panels: { x: [1040] }`). Top half: stylized ochre-rust Martian colony settlements/orbital launch point (`geography.structures` illustration). Bottom half: orbital insertion trajectory lines linking via `break` passages to verified Earth landing/supply sites. |

- **Color Discipline:** Four quiet archival tints (weathered slate-grey regime territory, muted buff parchment land, pale sea blue-grey, charcoal-ink roads) + **ONE strong accent colour: Martian iron-rust red (`#A93824`)** reserved exclusively for Martian intervention vectors, ARES command cells, and flashpoint battles.
- **Visual Reading Path:** Eye enters at John Castle’s quiet opening town -> follows his arrest/escape into the clandestine ARES network -> widens across the General’s tightening regime cordons -> leaps across the panel divider to the Martian red-iron drop vectors descending on the climactic battlegrounds.

#### What Must Be On It (`*check*` = Verify Exact Textual Spelling & Locator Before Drawing)
| Element | Type / Role | Required Drawing & Verification Rule |
| --- | --- | --- |
| Castle’s opening school / town | `settlement` (`major: true`) | Exact name & state `*check*` in Ch. 1–2; starting origin of Route 1 |
| Regime security / detention facility | `settlement` (`kind: "fortress"`) | Where the Captain interrogates / pursues Castle (`*check*` exact name & chapter) |
| ARES underground cells / safe houses (4–8 sites) | `settlement` / `estimate` | Distinct verified stops along Castle’s underground transit (`*check*` exact names; mark unlocated rural safehouses in `places.estimates`) |
| Regime administrative capital / command HQ | `settlement` (`kind: "capital"`, `major: true`) | Seat of the suspended-Constitution regime & the General’s later command (`*check*`) |
| Martian colony base & Earth landing/drop zone(s) | Inset `settlement` + Earth `battlefield` | Linked via `passage` with `break: true` across `x = 1040` panel seam (`*check*` exact landing geography & chapter) |
| Climax battle & surrender/resolution site | `settlement` (`kind: "battlefield"`, `major: true`) | Closing phase stops proving full-arc coverage through final chapter |
| Minimum 8 distinct journeys (`>= 40` stops) | `books[0].routes` | Separate verified routes for: (1) John Castle — Opening Flight, (2) Castle — Underground Recruitment, (3) Castle — Climax Campaign, (4) The Captain -> General’s Pursuit, (5) ARES Courier / Cell Network, (6) Martian Advance Recon/Supply, (7) Castle’s Love Interest / Ally Arc (`*check*` exact name), (8) Regime Collapse / Ending Aftermath |

#### Hard `checkNewMap()` Floors for Sheet 1
| Metric | Hard Floor (`p25` / Structural) | Comfortable Quality Target | Anti-Gaming Law |
| --- | ---: | ---: | --- |
| `dirBytes` | **`>= 74,602 B`** | `~105,000 B` | Grow exclusively via real Natural Earth coastlines, detailed `relief`, rich `route.visits` with exact locators & `<45`-word plain notes |
| `routes` / `stops` | `>= 8` / `>= 40` | `10` / `55+` | Every route distinct (`>2` stops or `2` stops with distinct `visits[].locator`) |
| `passages` / `relief` | `>= 18` / `>= 6` | `25+` / `14+` | Zero duplicate segments; `coastVertices >= 5` on every coast polygon |
| `sources` / `weak` | `>= 5` / `0` | `7+` / `0` | Zero blocked domains |

#### Interactive Reader Behavior & Anti-Patterns
- **Interactive behavior:** Selecting any route highlights Castle’s progression from schoolteacher to strategist; stepping through `visits` moves smoothly from Opening arrest to Climax intervention; zooming in (`minZoom: 1.8`) reveals secondary safe houses and patrol checkpoints.
- **Reject:** Empty North American outline with 4 scattered dots; invented futuristic mega-cities not in Wolfe’s text; treating Earth and Mars on the same false spatial scale without a panel break.

---

### Sheet 2: `operation-ares-factions` — *Operation Ares · The Regime, ARES & Mars Power Web*

- **Visual Form:** `diagram:faction-board` (`chart: "diagram"`, `archetype: "faction-board"`)
- **Benchmark Model Sheets (preview FIRST):** `dune-factions`, `monte-cristo-board`
- **Proposed Subtitle:** *Three-way struggle among the anti-tech state, underground cells and Martian sponsors*

#### The Picture & Why This Form
Cover the title: three sharply differentiated strategic zones encircle a central tactical hub (**John Castle**): the sprawling, brittle **Welfare-Security Regime** (anchored by the Captain-turned-General), the fractured domestic **ARES Underground**, and the remote, technologically asymmetric **Martian Expeditionary Command**. Typed directional edges distinguish *surveillance/hunt*, *covert supply*, *tactical manipulation*, and *open defection*.

#### Exact `1400×960` Composition & Required `geography.spec` Layers
| Required Layer | Role | Hard Floor | Target Content for *Operation Ares* |
| --- | --- | ---: | --- |
| `edgeTypes` | Support | `>= 1` | 5 semantic edge types (`surveillance`, `command`, `covert-supply`, `tactical-leverage`, `defection`) — using Martian iron-rust red ONLY for covert Martian intervention & direct conflict |
| `hub.facets` | Support | `>= 1` | 4–5 facets inside the central John Castle hub charting his transformation: *22-Year-Old Teacher* -> *Suspect* -> *ARES Tactician* -> *Broker Between Earth & Mars* |
| `zones` | Support | `>= 1` | 4 clean zones: *Suspended-Constitution Regime*, *The Captain / General’s Security Apparatus*, *ARES Underground Cells*, *Martian Colony & Intervention Force* |
| `edges` | **Core** | **`>= 4`** | **14–20** verified directed faction/character ties with exact chapter locators & `<45`-word plain notes |
| `ledgers` | Support | `>= 1` | 3–4 phase ledgers tracking how institutional control shifts across Opening -> Midpoint -> Climax -> Ending |

- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~29,000 B`), `sources >= 4`, `weak = 0`, ALL 5 required layers populated (`edges >= 4`, others `>= 1`).
- **Reject:** Generic org-chart boxes with no primary-text locators; collapsing the Captain and the General into separate faction nodes instead of documenting his promotion arc.

---

### Volume Plate Specification (`operation-ares` inside `patches/operation-ares-commissioning.json`)
- **`focus`:** One crisp 2-sentence editorial thesis (<35 words) framing John Castle’s tactical rise between a de-industrialized regime and Martian intervention.
- **`limit`:** Explicitly disclose the 1970 Berkley 20% editorial cut and any reading-access boundary encountered during verification.
- **Contents:** `>= 12` chronological `events` spanning Opening -> Midpoint -> Climax -> Ending, `>= 8` `places`, `>= 6` directed `routes`, `>= 6` typed `links`, and `>= 4` clean primary/scholarship `sources` (0 blocked domains).

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
# Phase 0 — Environment & Benchmark Preview
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/operation-ares .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py red-rising-mercury --out .scratch/benchmarks/red-rising-mercury
/usr/bin/python3 tools/preview.py dune-factions --out .scratch/benchmarks/dune-factions

# Phase 1 — Research & Evidence Ledger
# Run .scratch/depth/indexed.py searches, verify editions/chapters, write .scratch/operation-ares/evidence.md
# and research/gene-wolfe/operation-ares.md BEFORE writing any generator or JSON.

# Phase 2 — Author Generator, Sheets, Commissioning Payload & Focused Tests
node tools/generators/operation-ares.js
node tools/generators/operation-ares.js && git diff --stat  # MUST show 0 changes on 2nd run

# Phase 3 — Mandatory 4-Round Render & Visual Inspection (VIEW EVERY PNG!)
for s in operation-ares-insurgency operation-ares-factions; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

# Phase 4 — Automated Depth, Geometry, Plate & Citation Gates
node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["operation-ares-insurgency","operation-ares-factions"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/operation-ares-insurgency/map.json
node tools/review.js --spec data/operation-ares-factions/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/operation-ares-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/operation-ares.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/operation-ares/evidence.md` completed BEFORE editing JSON/code, with `>= 55` verified primary rows covering Opening, Midpoint, Climax, and Ending.
- [ ] `research/gene-wolfe/operation-ares.md` written with verified edition metadata, full-arc chapter map, and honest reading-access disclosure.
- [ ] `operation-ares-insurgency` passes `checkNewMap()` (`dirBytes >= 74,602 B`, `routes >= 8`, `stops >= 40`, `passages >= 18`, `relief >= 6`, `sources >= 5`, `0` weak citations).
- [ ] `operation-ares-factions` passes `checkNewMap()` (`dirBytes >= 23,148 B`, all 5 layers populated with `edges >= 4`, `sources >= 4`, `0` weak citations).
- [ ] `tools/review.js --spec` reports `0` `must` findings and `0` severe `look` / overlap / crossing defects on both sheets.
- [ ] `node tools/generators/operation-ares.js` is 100% deterministic (byte-identical on second run).
- [ ] Both sheets visually inspected across `>= 4` render rounds (full + 4 quadrant crops + standalone reader HTML) and logged in `.scratch/operation-ares/report.md`.
- [ ] `patches/operation-ares-commissioning.json` validates via `validatePlate()` and contains zero edits to shared corpus files.

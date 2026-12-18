# Gene Wolfe Plan 11 — *Soldier of Sidon* (2006) [*Latro* #3]

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Soldier of Sidon* is the third volume of the *Latro* trilogy (paired with [Plan 06 — *Soldier of the Mist*](06-soldier-of-the-mist.md) and [Plan 08 — *Soldier of Arete*](08-soldier-of-arete.md)). It shares the group/shelf identity `latro` (title `"Latro"`), while every sheet ID and file path here is **100% isolated** (`latro-sidon-*`) for conflict-free parallel execution!

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Soldier of Sidon* (2006) — *Latro* Book 3 |
| **Author** | Gene Wolfe |
| **Series Status** | Third and final published volume of the *Latro* trilogy (World Fantasy Award winner, 2007!) |
| **Proposed Group ID / Work ID** | `latro` *(shared trilogy shelf)* / `soldier-of-sidon` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`land` + `diagram:cosmology`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 90` verified rows in `.scratch/soldier-of-sidon/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books 2006 hardcover / 2007 paperback — widely indexed on Google Books & Macmillan/OverDrive) |
| **Hard Stop-Gate** | Real Natural Earth Nile corridor map (Mediterranean Delta -> Upper Egypt -> Nubia / Meroe) matching Plans 06 & 08’s dual-toponym convention (`Scroll Name (Classical/Egyptian Name)`); `diagram:cosmology` maps Egyptian/Nubian divine powers, underworld judgment & syncretic echoes of Greek gods; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/soldier-of-sidon/evidence.md` & `.scratch/soldier-of-sidon/report.md`
- `research/gene-wolfe/soldier-of-sidon.md` — permanent scholarly dossier
- `data/latro-sidon-nile/` — Sheet 1 (`land`: `map.json`, `geography.json`, `latro-03.json`)
- `data/latro-sidon-gods/` — Sheet 2 (`diagram:cosmology`: `map.json`, `geography.json`, `latro-03.json`)
- `tools/generators/soldier-of-sidon.js` — deterministic generator for both sheets
- `tests/soldier-of-sidon.test.js` — standalone `node:test` verification suite
- `patches/soldier-of-sidon-commissioning.json` — structured coordinator registration payload (`group: "latro"`, non-overlapping sheet IDs `latro-sidon-*`)

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any `latro-mist-*` / `latro-arete-*` directories.

---

## 2. Bibliographic Authority, Dual Toponymy & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *Soldier of Sidon*, New York: Tor Books, 2006 (ISBN `0-765-31664-1`; winner of the 2007 World Fantasy Award for Best Novel).
- **Paperback / ebook reprints:** Tor Books 2007 trade paperback / ebook. Verify exact scroll chapter/entry numbers and Egyptian/Nubian spellings against one edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Published seventeen years after *Soldier of Arete*, *Soldier of Sidon* opens with Latro — now commonly called **Lewqys** (or *Lucius* / *Latro*, `*check*` exact forms used on the scroll!) — waking aboard a vessel on the **Nile** in Persian-ruled Egypt (**Kemet**, *Black Land*) with no memory of how he left Greece or of his companions from the first two books. Ordered to write down each day’s events and read his scroll every morning under the watch of the Persian captain **Muslak**, Latro is swept into a Persian/Egyptian expedition sailing southward up the Nile past Egyptian temples and cataracts deep into **Nubia / Kush (Meroe)** — confronting hostile river beasts, rival political plots, conniving Egyptian deities, supernatural trials of the dead, and an astonishing confrontation that gestures back toward his forgotten past and the title’s enigmatic reference to **Sidon**!
- **Shared Series Styling Rule (MUST Match Plans 06 & 08):** Preserve the exact dual-toponym convention (`Black Land (Kemet / Egypt)`, plus every literal scroll name for Memphis, Thebes, Sais, Elephantine, Nubia, Meroe, and Sidon paired cleanly with its historical name in parentheses!).
- **Wolfean Traps That Break Weaker Agents:**
  1. **Verify why the book is titled *Soldier of Sidon*!** Never guess or assume the book takes place primarily in Phoenician Sidon — most of the action unfolds along the **Nile from Egypt southward into Nubia**; verify in the primary text how Sidon / Phoenician crews / Latro’s service connect to the title and closing chapters!
  2. **Do NOT confuse Egyptian vs. Greek divine names:** Latro perceives Egyptian gods in concrete physical disguises and sometimes conflates or compares them to the Greek/Roman gods he half-recalls from his forgotten past (`*check*` every deity who appears directly — e.g., Set, Isis, Osiris, Anubis, Horus, Amun, Sobek, Thoth — strictly against primary text!).
  3. **Respect the Egyptian south-up / river-axis intuition:** On the Nile, sailing *upstream* means moving **south** toward Upper Egypt and Nubia, while sailing *downstream* means moving **north** toward the Delta. Label upstream/downstream direction arrows unmistakably on `latro-sidon-nile`!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Awakening on the Nile as Lewqys & Captain Muslak’s mission | Latro waking aboard ship with forgotten Greek past; **Muslak** instructing him to keep and read his scroll daily; entry into **Kemet** (Egypt) and initial Persian expedition orders (`*check*` exact opening chapters & starting town!) |
| **2. Midpoint** | Voyage upstream through Egypt, temples & river perils | Major Egyptian stops (Delta / Memphis / Thebes / cataracts `*check*` exact stops in primary text!), companion cast (singing girls, priests, Nubian/Egyptian guides, Persian soldiers), divine interventions and river hazards |
| **3. Climax** | Deep Nubia / Meroe, political treachery & underworld trial | Arrival in **Nubia / Kush**, military/magical crisis, confrontation with hostile god/sorcerer/beast (`*check*` exact climax entity & setting!), and Egyptian underworld/afterlife crossing |
| **4. Ending** | Return downriver, Sidon thread & unresolved scroll close | Resolution of Muslak’s expedition, fate of Latro’s companions, what changes (or does not change) in Latro’s curse, and exact closing scroll entry |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Google Books (*Soldier of Sidon*, Tor 2006) probing: `"Lewqys"`, `"Muslak"`, `"Kemet"`, `"Nile"`, `"Sidon"`, `"Nubia"`, `"Meroe"`, `"Set"`, `"Isis"`, `"Osiris"`, `"Anubis"`, `"scroll"`, `"crocodile"`, `"cataract"`, `"Memphis"`, `"Thebes"`.
   - Also check Macmillan / Tor official excerpt (`us.macmillan.com`) for exact opening chapter text and scroll formatting.
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - **Tony Keen**, *Strange Horizons* review of *Soldier of Sidon* (`strangehorizons.com`); *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`); **Martin Crookall**, *Ultan’s Library* (`ultan.org.uk`); **Marc Aramini**, *Between Light and Shadow* (*Latro* trilogy essays); *Alzabo Soup* & *The Gene Wolfe Literary Podcast*.
   - **Herodotus** (*Histories* Book II — Egypt & Book III — Cambyses/Ethiopia) strictly as historical context, NEVER substituting for Wolfe’s plot!
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, Bookey, SuperSummary, LitCharts, SparkNotes, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`latro-sidon-nile` land):** `>= 44` verified Nile Delta, Upper Egypt, cataract, temple, Nubian/Kushite, and Levantine/Sidon reference locations plus 8–10 routes (`>= 44` stops).
- **Sheet 2 (`latro-sidon-gods` diagram:cosmology):** Full astrolabe rings/nodes (`>= 10` deities/realms), spine steps (`>= 5` stages of Latro’s Nile/underworld descent), and syncretic correspondence matrix (`>= 6` gods x `>= 4` columns: Egyptian Identity, On-Page Manifestation, Greek/Roman Parallel, Epistemic Status).
- **Volume Plate (`soldier-of-sidon`):** `>= 16` verified events spanning the Nile awakening through Nubia and the closing scroll entry.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `latro-sidon-nile` | `land` (Natural Earth Nile corridor + Levantine inset) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | The long vertical artery of the Nile from the Mediterranean & Sidon’s maritime fringe south into Upper Egypt and Nubia |
| **Sheet 2** | `latro-sidon-gods` | `diagram:cosmology` | **`>= 23,148 B`** | `sources>=4` + ALL required cosmology layers populated | The crowded Egyptian/Nubian pantheon, underworld crossing, and syncretic echoes of Latro’s forgotten Mediterranean gods |
| **Volume Plate** | `soldier-of-sidon` | Plate (`data/plates/`) | N/A | `>= 16` events Nile Awakening -> Scroll Close | Compact verified evidence ledger |

---

### Sheet 1: `latro-sidon-nile` — *Latro · Kemet, the Nile & Nubia (Soldier of Sidon)*

- **Visual Form:** `land` (`chart: "land"`, Natural Earth conic/cylindrical projection via `tools/kit/map.js` covering `lon 28.0..37.5°E, lat 16.0..34.5°N`, framing the **Nile River** cleanly from the Mediterranean & **Sidon** at the northeast corner down through the **Delta**, **Lower & Upper Kemet**, the **Nile Cataracts**, and **Nubia / Meroe** at the south!)
- **Benchmark Model Sheets (preview FIRST):** `herodotus`, `anabasis`, `ibn-battuta`
- **Dominant 5-Second Visual Idea:** One unmistakable ribbon of green fertile river valley cutting through desert ochre from the Levantine sea to Nubia, carrying Latro’s upstream voyage south and his return — visually unified with Plans 06 & 08 via the shared *Latro* parchment-and-scroll aesthetic!
- **Color Discipline:** Warm Egyptian papyrus & desert sandstone + **ONE strong accent colour: Nile lapis-and-terracotta vermilion (`#B03A24`)** strictly for divine confrontations, cataract crossings, and Nubian climax points!
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~132,000 B`), `routes >= 8`, `stops >= 40`, `passages >= 18`, `relief >= 6` (Eastern/Western Deserts, Red Sea hills, Nile Cataracts), `coastVertices >= 5`, `sources >= 5`, `weak = 0`.

---

### Sheet 2: `latro-sidon-gods` — *Soldier of Sidon · Gods of Kemet & the Underworld*

- **Visual Form:** `diagram:cosmology` (`chart: "diagram"`, `archetype: "cosmology"`)
- **Benchmark Model Sheets (preview FIRST):** `divine-comedy-cosmology`, `wizard-knight-cosmology`, `elric-cosmology`
- **Required `geography.spec` Layers (ALL populated, zero empty arrays!):**
  - `astrolabe.rings` (3 concentric rings): *Mortal Nile & Persian Empire* (outer), *Temples, Magic & Shifting Disguises* (middle), *Deities of Kemet, Nubia & Duat (Underworld)* (inner)
  - `astrolabe.nodes` (`>= 10` verified nodes from the novel’s actual divine/supernatural cast, plus **Latro / Lewqys** and **The Daily Scroll**)
  - `spine.steps` (`>= 5` steps): Amnesiac Awakening -> Persian Commission -> River & Temple Encounters -> Underworld / Nubian Trial -> Return & Unbroken/Altered Curse
  - `matrix.rows` (`>= 6` gods/powers) x `matrix.columns` (`Scroll Name`, `Classical / Egyptian Name`, `Role in Latro’s Voyage`, `Epistemic Status`)
  - `legend`: Explicit epistemic key (`canonical` vs. `inferred` syncretism vs. `disputed` identity)
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, all cosmology layers populated cleanly.

---

### Volume Plate Specification (`soldier-of-sidon`)
- **`focus`:** Waking amnesiac on the Nile as Lewqys, Latro sails upstream with Persian captain Muslak from Kemet into Nubia among scheming Egyptian gods.
- **`limit`:** Preserves Latro’s daily scroll breaks and separates explicit Egyptian divine encounters from inferred syncretic links to his forgotten Greek past.
- **Contents:** `>= 16` events, `>= 12` dual-named Nile/Nubian places, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/soldier-of-sidon .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py herodotus --out .scratch/benchmarks/herodotus
/usr/bin/python3 tools/preview.py divine-comedy-cosmology --out .scratch/benchmarks/divine-comedy-cosmology

node tools/generators/soldier-of-sidon.js
node tools/generators/soldier-of-sidon.js && git diff --stat

for s in latro-sidon-nile latro-sidon-gods; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["latro-sidon-nile","latro-sidon-gods"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/latro-sidon-nile/map.json
node tools/review.js --spec data/latro-sidon-gods/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/soldier-of-sidon-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/soldier-of-sidon.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/soldier-of-sidon/evidence.md` completed pre-edit (`>= 90` verified rows spanning Nile awakening, Muslak, Upper Kemet, Nubia/Meroe, underworld trial, and Sidon thread).
- [ ] Dual scroll/historical place naming and parchment styling match Plans 06 & 08 seamlessly; upstream (south) vs. downstream (north) arrows unmistakably clear.
- [ ] `latro-sidon-nile` and `latro-sidon-gods` pass `checkNewMap()`, `review.js --spec`, and `tests/soldier-of-sidon.test.js` with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/soldier-of-sidon/report.md`.

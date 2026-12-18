# Gene Wolfe Plan 14 — *The Land Across* (2013)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *The Land Across* does not yet exist in Mythograph; build **Layer A** deliverables only inside your isolated worktree.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *The Land Across* (2013) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone Eastern European / Balkan political-occult travelogue novel |
| **Proposed Group ID / Work ID** | `the-land-across` / `the-land-across` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`land` + `diagram:faction-board`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 85` verified rows in `.scratch/the-land-across/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books, November 2013 hardcover / 2014 paperback — indexed on Google Books & Macmillan/OverDrive) |
| **Hard Stop-Gate** | `land` cartography vividly renders the unnamed Balkan borderland’s uncanny geography (mountain roads turning back on themselves, sole border train entry, Kleon’s compulsory lodging, JAKA precincts, and occult sites); `diagram:faction-board` maps Grafton caught among JAKA, the Unholy Way, the Legion of Light, Russ Rathaus & the Leader; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/the-land-across/evidence.md` & `.scratch/the-land-across/report.md`
- `research/gene-wolfe/the-land-across.md` — permanent scholarly dossier
- `data/land-across-borderland/` — Sheet 1 (`land`: `map.json`, `geography.json`, `land-across.json`)
- `data/land-across-factions/` — Sheet 2 (`diagram:faction-board`: `map.json`, `geography.json`, `land-across.json`)
- `tools/generators/the-land-across.js` — deterministic generator for both sheets
- `tests/the-land-across.test.js` — standalone `node:test` verification suite
- `patches/the-land-across-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any existing corpus group directory.

---

## 2. Bibliographic Authority, Bureaucratic Occultism & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *The Land Across*, New York: Tor Books, November 2013 (ISBN `978-0-7653-3581-4`).
- **Paperback / ebook reprints:** Tor Books 2014 trade paperback / ebook. Verify exact chapter numbers/titles, faction names, and place names against one edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** American travel writer **Grafton** becomes fascinated by a secretive, unnamed Eastern European / Balkan country (**the Land Across**) that deliberately keeps outsiders out: no commercial flights land there, mountain roads twist back on themselves, and the only reliable entry is by train. At the border, guards pull Grafton off the train and confiscate his passport and luggage — yet instead of locking him in prison, they house him with the surly local enforcer **Kleon** and Kleon’s unhappy wife **Martya**, under an iron bureaucratic rule that **Grafton must sleep under Kleon’s roof every night or Kleon will be shot!** As Grafton investigates the country’s opaque laws and falls into an affair with Martya, he uncovers a terrifying shadow war waged simultaneously by secret-police operators (**Naala** and her partner **Aliz** of **JAKA**), the rival occult/political factions (**the Unholy Way**, **the Legion of Light**, **Russ Rathaus**, and **the Leader**), witches’ hands, ghosts, and vampires — where state surveillance and dark folklore are two faces of the same regime!
- **Wolfean Traps That Break Weaker Agents:**
  1. **NEVER invent a real-world country name!** Wolfe pointedly keeps the country unnamed (*the Land Across*), evocative of Carpathian / Balkan borderlands. Use ONLY exact place names from the novel (plus verified regional descriptors labeled clearly as `inferred`).
  2. **Preserve the Kafkaesque legal/occult logic:** Do not flatten the book into a generic vampire thriller or generic spy novel. The unforgettable hook is the collision between **petty totalitarian rules** (confiscated passport, compulsory nightly curfew under Kleon’s roof, secret-police pairings) and **literal folkloric horror** (witches’ hands, undead, ghosts, ritual assassinations).
  3. **Verify Grafton’s own agency & closing reversal directly in primary text:** Grafton writes as a chatty, seemingly naive American travel writer — verify what he actually conceals, how he survives abduction, what happens between Martya, Kleon, Naala, Russ Rathaus, and the Leader, and what the divisive ending actually shows!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | The border train, passport confiscation & Kleon’s house | **Grafton**’s entry by train (no flights, looping mountain roads); border guards taking his passport/luggage; forced billeting with **Kleon** and **Martya** under the nightly curfew rule |
| **2. Midpoint** | Secret police (JAKA), occult clues & Grafton’s abduction | **Naala** and **Aliz** (paired JAKA operators), Grafton’s affair with **Martya**, encounters with ghosts/vampires/occult police bureaucracy, and Grafton’s abduction |
| **3. Climax** | Martya’s quest, the witches’ hand & internecine war | **Martya** searching for Grafton; **the Unholy Way** sending her with the witches’ hand toward **Russ Rathaus** (`*check*` exact roles of Rathaus, **the Legion of Light**, and **the Leader** in primary text!) |
| **4. Ending** | Regime struggle, escape/outcome & Grafton’s closing account | Exact resolution of the internecine struggle, fates of Grafton, Martya, Kleon, Naala, and Rathaus, and whether/how Grafton leaves or remains tied to the Land Across |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Google Books (*The Land Across*, Tor 2013) searching: `"Grafton"`, `"Kleon"`, `"Martya"`, `"Naala"`, `"Aliz"`, `"JAKA"`, `"Rathaus"`, `"Unholy Way"`, `"Legion of Light"`, `"passport"`, `"train"`, `"Leader"`, `"vampire"`, `"hand"`.
   - Check Macmillan/Tor official book page (`us.macmillan.com`) for verified excerpt and edition metadata.
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - *Kirkus Reviews* (2013 review of *The Land Across*), *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`), *Publishers Weekly* / *Locus* reviews, *Alzabo Soup* & *The Gene Wolfe Literary Podcast*.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, personal blogs (never cite blogspot in sheets/plates!), SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`land-across-borderland` land):** `>= 42` verified borderland locations (rail crossing, looping mountain passes, border guardhouse, Kleon’s house, town square, police/JAKA offices, cemeteries/shrines, Rathaus’s domain, palace/capital) + 8–10 routes (`>= 42` stops).
- **Sheet 2 (`land-across-factions` diagram:faction-board):** Central hub (**Grafton / The Passport & Curfew Trap** with `>= 4` facets), `>= 4` zones (*Border & Domestic Captivity — Kleon & Martya*, *State Security — JAKA: Naala & Aliz*, *Occult Cults — The Unholy Way & Witches*, *Rival Power Centers — Russ Rathaus, Legion of Light & The Leader*), `>= 14` directed edges across `>= 4` edge types, and `>= 4` ledgers.
- **Volume Plate (`the-land-across`):** `>= 16` verified events spanning the border train arrest through the occult coup and closing reckoning.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `land-across-borderland` | `land` (fictional Carpathian/Balkan borderland map) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | The claustrophobic mountain-ringed state where highways loop back on themselves and one rail line feeds visitors into state/occult custody |
| **Sheet 2** | `land-across-factions` | `diagram:faction-board` | **`>= 23,148 B`** | `sources>=4` + `edges`, `edgeTypes`, `hub.facets`, `zones`, `ledgers` | Unravels the interlocking totalitarian police apparatus and occult societies fighting over Grafton |
| **Volume Plate** | `the-land-across` | Plate (`data/plates/`) | N/A | `>= 16` events Border Train -> Finale | Compact verified evidence ledger |

---

### Sheet 1: `land-across-borderland` — *The Land Across · Closed Borders & Looping Roads*

- **Visual Form:** `land` (`chart: "land"`, vintage Eastern European topographic/railway-atlas aesthetic generated via `tools/generators/the-land-across.js`, visually highlighting the **ring of impassable mountain passes with curling dead-end/looping highways**, the **single pierced border rail line**, **Kleon’s house** ringed by its nightly curfew tether, and the dark occult enclaves!)
- **Benchmark Model Sheets (preview FIRST):** `kafka`, `between-two-fires`, `carmilla-screw`
- **Dominant 5-Second Visual Idea:** A sealed mountain bowl whose roads literally twist back onto themselves — punctured by a single iron railway track terminating at a border checkpoint where an outsider’s freedom ends!
- **Color Discipline:** Weathered Austro-Hungarian/Balkan survey buff, pine-slate mountains, and iron-ink rail lines + **ONE strong accent colour: passport-stamp crimson (`#9E2822`)** reserved strictly for border checkpoints, JAKA custody sites, and occult ritual/vampire ambushes!
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~128,000 B`), `routes >= 8`, `stops >= 40`, `passages >= 18`, `relief >= 6` (mountain ring, passes, river gorges), `sources >= 5`, `weak = 0`.

---

### Sheet 2: `land-across-factions` — *The Land Across · Police, Cults & the Shadow War*

- **Visual Form:** `diagram:faction-board` (`chart: "diagram"`, `archetype: "faction-board"`)
- **Benchmark Model Sheets (preview FIRST):** `dune-factions`, `first-law-factions`, `asoiaf-factions`
- **Dominant 5-Second Visual Idea:** Four stark institutional/occult zones — **Kleon’s House**, **JAKA Secret Police**, **The Unholy Way**, and **Rathaus / Legion of Light / The Leader** — pulling taut strings across **Grafton**, showing how state bureaucracy and supernatural warfare intersect!
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, `edges >= 12`, `edgeTypes >= 4`, `hub.facets >= 4`, `zones >= 4`, `ledgers >= 3`, `0` blocked citations.

---

### Volume Plate Specification (`the-land-across`)
- **`focus`:** Stripped of his passport at the rail border of an unnamed Balkan state, travel writer Grafton is forced to lodge with Kleon and Martya amid warring secret police and occult factions.
- **`limit`:** Preserves the unnamed borderland’s deliberate geographic opacity and separates Grafton’s surface travelogue claims from covert JAKA and occult motives.
- **Contents:** `>= 16` events, `>= 12` places, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/the-land-across .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py between-two-fires --out .scratch/benchmarks/between-two-fires
/usr/bin/python3 tools/preview.py dune-factions --out .scratch/benchmarks/dune-factions

node tools/generators/the-land-across.js
node tools/generators/the-land-across.js && git diff --stat

for s in land-across-borderland land-across-factions; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["land-across-borderland","land-across-factions"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/land-across-borderland/map.json
node tools/review.js --spec data/land-across-factions/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/the-land-across-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/the-land-across.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/the-land-across/evidence.md` completed pre-edit (`>= 85` verified rows spanning border train, Kleon/Martya, JAKA/Naala/Aliz, Rathaus, Unholy Way, Legion of Light, and finale).
- [ ] Country kept faithfully unnamed (`the Land Across`); zero invented real-world nation names.
- [ ] `land-across-borderland` (`land`) and `land-across-factions` (`diagram:faction-board`) pass `checkNewMap()`, `review.js --spec`, and `tests/the-land-across.test.js` with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/the-land-across/report.md`.

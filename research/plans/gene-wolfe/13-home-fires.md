# Gene Wolfe Plan 13 — *Home Fires* (2011)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Home Fires* does not yet exist in Mythograph; build **Layer A** deliverables only inside your isolated worktree.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Home Fires* (2011) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone near-future science-fiction / espionage & maritime-thriller novel |
| **Proposed Group ID / Work ID** | `home-fires` / `home-fires` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`timeline:warp` + `elevation`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 85` verified rows in `.scratch/home-fires/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books, January 2011 hardcover / 2012 paperback — indexed on Google Books & Macmillan/OverDrive) |
| **Hard Stop-Gate** | `timeline:warp` (`dilation`) cleanly contrasts **Chelle Blue**’s relativistic interstellar combat years against **Skip Grison**’s twenty-plus Earth years; `elevation` cutaway of the luxury cruise liner ***Grand Climacteric*** is built via `tools/kit/` (`>= 350` structures, `>= 203,295 B`, SVG `< 300 KB`); `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/home-fires/evidence.md` & `.scratch/home-fires/report.md`
- `research/gene-wolfe/home-fires.md` — permanent scholarly dossier
- `data/home-fires-dilation/` — Sheet 1 (`timeline:warp`: `map.json`, `geography.json`, `home-fires.json`)
- `data/home-fires-liner/` — Sheet 2 (`elevation`: `map.json`, `geography.json`, `home-fires.json`)
- `tools/generators/home-fires.js` — deterministic generator for both sheets (MUST use `tools/kit/` for `home-fires-liner`)
- `tests/home-fires.test.js` — standalone `node:test` verification suite
- `patches/home-fires-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any existing corpus group directory.

---

## 2. Bibliographic Authority, Relativistic Architecture & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *Home Fires*, New York: Tor Books, January 2011 (ISBN `978-0-7653-2735-2`).
- **Paperback / ebook reprints:** Tor Books 2012 trade paperback / ebook. Verify exact chapter numbers/titles, ages, and names against one edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** In a subtly estranged near-future North America at war with the alien **Os**, **Skip Grison** and **Chelle Sea Blue** “contracted” (married) in their twenties in college before Chelle enlisted as a master-gunner in the interstellar military. Because of **relativistic time dilation**, Chelle returns from the war still in her twenties while Skip is now a prosperous 47-year-old criminal defense attorney — who has also secretly funded the expensive resurrection/restoration of Chelle’s long-dead mother **Vanessa** (raising haunting Wolfean questions of identity, memory, and what actually lives inside a restored body!). To reunite, Skip and Chelle book passage aboard the grand luxury cruise liner ***Grand Climacteric***, bringing along or crossing paths with **Achille** (the handless refugee beggar who attaches himself to Skip), Skip’s junior partner **Mick Tooley**, **Susan**, **Captain Kain**, returning veterans, and ruthless hijackers/saboteurs whose assault turns the liner into a deadly closed-room battlefield!
- **Wolfean Traps That Break Weaker Agents:**
  1. **Verify Vanessa’s resurrection/memory status directly in the primary text!** Wolfe deliberately unsettles whether the resurrected **Vanessa** is genuinely Chelle’s mother, an altered reconstruction, or haunted by strange identity gaps (`*check*` exact technology, legal rules, and her behavior aboard ship!).
  2. **Do NOT fabricate exact deck layouts of the *Grand Climacteric* without primary anchors:** Anchor every cabin, dining saloon, tourist-class bar, bridge, promenade, lifeboat station, and engine/lower-deck confrontation in `home-fires-liner` directly to verified chapters, marking inferred vertical stacking clearly (`status: "inferred"`).
  3. **Track the hijacking, legal trials & Skip’s defense-lawyer angle faithfully:** Skip’s courtroom world (and his partner **Mick Tooley**, witnesses, and jurors) ties directly into the surveillance/espionage and post-hijacking fallout — verify the exact climax aboard the *Grand Climacteric* and closing resolution in the primary text!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Contract marriage, relativistic return & Vanessa’s resurrection | **Skip Grison** (47, defense attorney) awaiting **Chelle Sea Blue**’s return from the **Os** war; twenty-year age gap from relativistic travel; Chelle’s resurrected mother **Vanessa**; **Achille** attaching himself to Skip |
| **2. Midpoint** | Boarding the *Grand Climacteric* & shipboard intrigue | Boarding the cruise liner ***Grand Climacteric***; shipboard cast (**Captain Kain**, **Susan**, returning veterans, tourist-class barman, suspicious passengers); shifting emotional distance between Skip, Chelle, and Vanessa |
| **3. Climax** | Hijacking, combat & shipboard crisis | The hijacking/bomb/hostage assault aboard the *Grand Climacteric*; **Chelle**’s combat instincts and **Skip** / **Achille**’s roles in the crisis (`*check*` exact hijacker motives, casualties & rescue in primary text!) |
| **4. Ending** | Aftermath, legal/espionage reckoning & homeward coda | Post-cruise survival/trial/investigation outcomes for Skip, Chelle, Vanessa, Achille, and Mick Tooley; closing state of Skip and Chelle’s marriage |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Google Books (*Home Fires*, Tor 2011) searching: `"Skip Grison"`, `"Chelle"`, `"Grand Climacteric"`, `"Vanessa"`, `"Achille"`, `"Mick Tooley"`, `"Captain Kain"`, `"contracta"`, `"hijack"`, `"Os"`, `"Susan"`, `"tourist-class"`.
   - Check Macmillan/Tor official book page (`us.macmillan.com`) for official opening excerpt and verified edition metadata.
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - *The A.V. Club* review (`avclub.com/gene-wolfe-home-fires-1798167383`), *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`), *Kirkus Reviews* (2010/2011), *Fantasy Literature* (`fantasyliterature.com`), *Alzabo Soup* & *The Gene Wolfe Literary Podcast*.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`home-fires-dilation` timeline:warp):** `>= 34` time-anchored events across Earth calendar years, Chelle’s subjective relativistic shipboard time, Vanessa’s death/resurrection span, and the compressed cruise-voyage days aboard the *Grand Climacteric*.
- **Sheet 2 (`home-fires-liner` elevation):** `>= 32` verified shipboard spaces, decks, cabins, bars, lifeboats, and boarding/escape thresholds + `>= 6` routes (`>= 32` stops) + `>= 15` passages + `>= 350` `tools/kit/` architectural/nautical structures!
- **Volume Plate (`home-fires`):** `>= 16` verified events spanning the college contract through Chelle’s return, the *Grand Climacteric* hijacking, and the closing coda.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `home-fires-dilation` | `timeline:warp` (`dilation`) | **`>= 53,907 B`** | `events>=28, tracks>=3, links>=4, routes>=5 or stops>=40, sources>=6` | Visualizes the tragic relativistic shear between Skip’s twenty Earth years, Chelle’s brief combat years, and Vanessa’s resurrection gap |
| **Sheet 2** | `home-fires-liner` | `elevation` cutaway (`tools/kit/`) | **`>= 203,295 B`** | `structures>=350, routes>=6, stops>=30, passages>=15, sources>=5` | Longitudinal naval-blueprint cross-section of the luxury liner ***Grand Climacteric*** as a floating theater of espionage and hijacking |
| **Volume Plate** | `home-fires` | Plate (`data/plates/`) | N/A | `>= 16` events Contract -> Coda | Compact verified evidence ledger |

---

### Sheet 1: `home-fires-dilation` — *Home Fires · Relativistic Separation & Return*

- **Visual Form:** `timeline:warp` (`chart: "timeline"`, `archetype: "warp"`, `warp: { kind: "dilation", ... }`)
- **Benchmark Model Sheets (preview FIRST):** `space-trilogy-timeline`, `children-of-time-timeline`, `three-body-timeline`
- **Dominant 5-Second Visual Idea:** Two diverging temporal bands — **Skip Grison’s Earth Years (Age ~25 -> 47)** marching steadily across twenty-two calendar years while **Chelle Sea Blue’s Relativistic Deployment** compresses dramatically before snapping back together at the *Grand Climacteric* voyage, shadowed by **Vanessa’s Death-to-Resurrection Band**!
- **Tracks (`>= 4` tracks):**
  1. **Skip Grison (Earth Law & Waiting Years)**
  2. **Chelle Sea Blue (Interstellar War vs. the Os — Relativistic Subjective Time)**
  3. **Vanessa (Death, Preservation & Resurrection)**
  4. **The *Grand Climacteric* Voyage & Hijacking Crisis**
- **Mandatory `geography.chronology`:** Explicitly note Skip’s age (47), the ~20+ year Earth/relativistic offset, and the compressed days of the cruise.
- **Hard Floors:** `dirBytes >= 53,907 B`, `events >= 28` (target `34–40`), `tracks >= 3` (target `4`), `links >= 4` (target `8–12`), (`routes >= 5` OR `stops >= 40`), `sources >= 6`, `weak = 0`.

---

### Sheet 2: `home-fires-liner` — *The Grand Climacteric · Longitudinal Deck Cutaway*

- **Visual Form:** `elevation` (`chart: "elevation"`, **MANDATORY `tools/kit/`** naval architectural cross-section of the ocean liner from funnel/bridge down through promenade, luxury cabins, dining hall, tourist-class bar, crew corridors, and hull/waterline!)
- **Benchmark Model Sheets (preview FIRST):** `rifters-elevation`, `moby-dick` (for nautical rigor), `great-expectations-elevation`
- **Dominant 5-Second Visual Idea:** A crisp vintage maritime cutaway of the ***Grand Climacteric*** floating over dark water — luxury upper suites vs. tourist-class bar and crew passages — with red tactical lines showing the hijackers’ takeover and Chelle’s counter-move!
- **Color Discipline:** Naval blueprint cream, deep ocean slate, and teak-brass cabin washes + **ONE strong accent colour: signal-flare vermilion (`#B53324`)** reserved strictly for hijacking breach points, explosive threats, and Chelle’s combat interventions!
- **Hard Floors:** `dirBytes >= 203,295 B` (`p50` target `~260,000 B`), `structures >= 350` (distinct `tools/kit/` hull, deck, porthole, cabin, stair, funnel, lifeboat, and human-figure silhouettes), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, compiled SVG `< 300 KB`, `weak = 0`.

---

### Volume Plate Specification (`home-fires`)
- **`focus`:** Reunited after twenty relativistic years of interstellar war, aging lawyer Skip Grison, young veteran Chelle Blue, and her resurrected mother sail into a hijacking aboard the *Grand Climacteric*.
- **`limit`:** Anchors relativistic age gaps and shipboard deck geometry strictly to verified textual cues, marking inferred cabin adjacency and Vanessa’s disputed inner continuity clearly.
- **Contents:** `>= 16` events, `>= 12` places/decks, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/home-fires .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py children-of-time-timeline --out .scratch/benchmarks/children-of-time-timeline
/usr/bin/python3 tools/preview.py rifters-elevation --out .scratch/benchmarks/rifters-elevation

node tools/generators/home-fires.js
node tools/generators/home-fires.js && git diff --stat

for s in home-fires-dilation home-fires-liner; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["home-fires-dilation","home-fires-liner"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/home-fires-dilation/map.json
node tools/review.js --spec data/home-fires-liner/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/home-fires-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/home-fires.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/home-fires/evidence.md` completed pre-edit (`>= 85` verified rows covering contract marriage, relativistic return, Vanessa’s resurrection, *Grand Climacteric* decks, hijacking, and aftermath).
- [ ] `home-fires-liner` built via `tools/kit/` (`>= 350` distinct structures, `>= 203,295 B`, rendered SVG `< 300 KB`).
- [ ] `home-fires-dilation` (`timeline:warp` with `dilation`) and `home-fires-liner` pass `checkNewMap()`, `review.js --spec`, and `tests/home-fires.test.js` with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/home-fires/report.md`.

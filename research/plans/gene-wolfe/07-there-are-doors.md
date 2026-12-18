# Gene Wolfe Plan 07 — *There Are Doors* (1988)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *There Are Doors* turns entirely on **two nearly identical Americas separated by ordinary doorways** — where time runs at two different speeds, men die after mating in the alternate world ("There"), articulate dolls replace absent roles, objects gradually drift back to their world of origin, and a mediocre department-store salesman (**Mr. Green**) chooses in the end to stay on the far side.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *There Are Doors* (1988) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone portal / parallel-world psychological fantasy novel |
| **Proposed Group ID / Work ID** | `there-are-doors` / `there-are-doors` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **3 Atlas Sheets** (`elevation` cutaway + `timeline:warp` dilation + `diagram:forks`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 95` verified rows in `.scratch/there-are-doors/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books 1988 hardcover & Orb/Tor paperback reprints; widely indexed on Google Books & OverDrive) |
| **Hard Stop-Gate** | Threshold cutaway built via `tools/kit/` (`>= 203,295 B`, `>= 350` structures, `< 300 KB` SVG); dilation timeline uses `timeline:warp` (`mode: "dilation"`) with dual `axisA`/`axisB` clocks; forks diagram populates all 5 layers; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/there-are-doors/evidence.md` & `.scratch/there-are-doors/report.md`
- `research/gene-wolfe/there-are-doors.md` — permanent scholarly dossier
- `data/there-are-doors-thresholds/` — Sheet 1 (`elevation` cutaway: `map.json`, `geography.json`, `tad-01.json`)
- `data/there-are-doors-dilation/` — Sheet 2 (`timeline:warp` dilation: `map.json`, `geography.json`, `tad-01.json`)
- `data/there-are-doors-forks/` — Sheet 3 (`diagram:forks`: `map.json`, `geography.json`, `tad-01.json`)
- `tools/generators/there-are-doors.js` — deterministic generator for all 3 sheets
- `tests/there-are-doors.test.js` — standalone `node:test` verification suite
- `patches/there-are-doors-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`.

---

## 2. Bibliographic Authority, Dual-World Physics & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *There Are Doors*, New York: Tor Books, 1988 (cover by Richard Bober).
- **Modern reprints:** Tor / Orb trade paperbacks (Locus Fantasy finalist 1989). Cite exact chapter numbers & pages from your verified edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Ordinary, mediocre department-store furniture salesman **Mr. Green** wakes to discover his brief lover **Lara Morgan** (conceived by Wolfe as *"what a pagan goddess would be if she had persisted into a Christian world"*) has vanished from their apartment. Searching for her pulls him unknowingly across ordinary doors between **Here** (our contemporary America) and **There** (a subtly altered matriarchal America where men die naturally after sex, everyday technology is slightly behind yet uncannily articulate **robotic/living dolls** exist, **time passes significantly slower than Here**, and objects brought across eventually filter back to their native world). Entangled with **North’s gang** and **Fanny**, injured and confined in a hospital where Fanny is told to watch him, Green escapes and rides away in a cab at the close — choosing to stay **There**.
- **Wolfean Traps That Break Weaker Agents:**
  1. **DO NOT draw a fantasy continent map!** Both Here and There are ordinary unnamed American cities made uncanny strictly by **interiors and doorways** (apartment, department store, hotel, restaurant door, psychiatric/medical hospital, cab). A split architectural cutaway (`elevation`) is infinitely stronger and unmistakable!
  2. **NEVER confuse the time-dilation direction:** Verify directly in primary text — **time passes MUCH MORE QUICKLY Here than There** (so Green’s brief stay There costs a longer elapsed period Here!). Getting `axisA` and `axisB` backwards ruins Sheet 2!
  3. **Preserve the psychological ambiguity:** Part of Wolfe’s design is letting a skeptical reader wonder briefly whether Green is delusional/psychiatrically hospitalized, while concrete physical anomalies (Fanny’s inadvertent stay behind at the restaurant door, drifting objects, North’s gang, Lara’s goddess nature) prove the two worlds real. Tag mythic/goddess readings of Lara (`inferred`, backed by Wolfe’s *Shadows of the New Sun* interview) separately from literal textual events!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Lara’s disappearance & first crossings | Green waking in his apartment, department-store work, clues Lara leaves behind, Green’s first disorienting crossing through an ordinary door into There (`*check*` exact chapters & first door!) |
| **2. Midpoint** | Learning the rules of There, North’s gang & Fanny | Meeting **Fanny** and **North’s gang**, learning that men There die after sex, the articulate dolls, the restaurant exit where Green crosses back Here while Fanny inadvertently follows Lara’s rule and stays There (`*check*` exact mechanics!) |
| **3. Climax** | Confrontation, injury & hospital confinement | Exact clash involving North’s gang / Lara / pursuit, Green’s injuries, hospitalization, reunion with Fanny who is instructed to guard him, Green’s escape from her watch |
| **4. Ending** | Final cab ride in There | Green’s closing departure from the city in a cab — still in There — choosing a new life free of his old burdens |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Tor/Orb Google Books previews of *There Are Doors* for: `"Lara Morgan"`, `"Mr. Green"`, `"Fanny"`, `"North"`, `"restaurant"`, `"hospital"`, `"doll"`, `"door"`, `"cab"`, `"Here"`, `"There"`, `"department store"`, `"hotel"`.
   - Verify exact chapter titles/numbers, every specific doorway Green uses, and every named character in North’s gang and the hospital!
2. **Authoritative secondary scholarship (cross-check only — never cite as primary witness):**
   - **James B. Jordan**, *"Gene Wolfe Interview"* in Peter Wright (ed.), *Shadows of the New Sun* (Liverpool University Press, 2007 — Wolfe’s explicit remarks on designing Green as a mediocre man and Lara as a pagan goddess in a Christian world).
   - **Martin Crookall**, *Ultan’s Library* (`ultan.org.uk`) review of *There Are Doors*; **Marc Aramini** / **Robert Borski** critical analyses; *Science Fiction Encyclopedia* (`https://sf-encyclopedia.com/entry/wolfe_gene`).
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, Bookey, SuperSummary, LitCharts, SparkNotes, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`there-are-doors-thresholds` cutaway):** `>= 40` verified room, doorway, doll, hospital, and world-crossing route rows.
- **Sheet 2 (`there-are-doors-dilation` timeline:warp):** `>= 34` verified Here-clock vs. There-clock events and portal-correspondence links.
- **Sheet 3 (`there-are-doors-forks` forks diagram):** `>= 24` verified crossing states, portal gates, object-drift rules, and final choice anchors.
- **Volume Plate (`there-are-doors`):** `>= 15` verified events spanning Opening through closing cab ride.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `there-are-doors-thresholds` | `elevation` cutaway (`tools/kit/`) | **`>= 203,295 B`** | `structures>=350, routes>=6, stops>=30, passages>=15, sources>=5` | Split mirror-cutaway of **Here** (left) vs. **There** (right) joined by glowing ordinary doorways |
| **Sheet 2** | `there-are-doors-dilation` | `timeline:warp` (`mode: "dilation"`) | **`>= 53,907 B`** | `events>=28, tracks>=3, links>=4, routes>=5 or stops>=40, sources>=6` | Dual-clock membrane showing fast **Here** time vs. slow **There** time across every crossing |
| **Sheet 3** | `there-are-doors-forks` | `diagram:forks` | **`>= 23,148 B`** | `stages>=4, states>=4` + all 5 layers, `sources>=4` | Crossing rules, who passes vs. stays behind, object return drift, and Green’s final exit |
| **Volume Plate** | `there-are-doors` | Plate (`data/plates/`) | N/A | `>= 15` events across full arc | Compact verified evidence ledger |

---

### Sheet 1: `there-are-doors-thresholds` — *There Are Doors · Here and There Cut Open*

- **Visual Form:** `elevation` (`chart: "elevation"`, built via `tools/kit/` `shapes.js`, `figures.js`, `buildings.js`, `write.js`)
- **Benchmark Model Sheets (preview FIRST):** `necromancers`, `sorcerers-house`, `piranesi`
- **Proposed Subtitle:** *Two almost-identical American worlds separated only by ordinary doors — step through and time slows down*
- **Proposed Reader Question (`data/questions.json`):** *Which ordinary doors open from Here into There — and why does Fanny remain behind when Green walks out of the restaurant?*

#### Exact `1400×960` Composition Blueprint
| Zone | Box `(x, y, w, h)` | Contents & Visual Hierarchy |
| --- | --- | --- |
| **Left Half — “Here” (Our Contemporary America)** | `14, 160, 650, 770` | 4 stacked/paired cutaway rooms built via `tools/kit/`: Green’s ordinary apartment (empty bed after Lara leaves), the Department Store furniture showroom, the Restaurant interior (Here-side exit), and the Clinic/Hospital ward (`*check*` exact Here interiors). Cool, fluorescent-flat monochrome grey-parchment tints. |
| **Central Membrane Spine — The Doors (`x = 664..736`)** | `664, 160, 72, 770` | Vertical architectural threshold column containing **4–5 drawn wooden/glass doorways** aligned precisely with the rooms on either side — the ONLY place on the sheet lit in the single strong accent colour! |
| **Right Half — “There” (Matriarchal Alternate America)** | `736, 160, 650, 770` | Mirrored yet subtly uncanny cutaway interiors: Lara’s luminous rooms, the grand old-fashioned Hotel, North’s gang hideout + the eerie articulate **dolls** (`figures.js` posed small figures on shelves/chairs), the Hospital ward where Fanny guards injured Green, and at bottom-right the waiting **cab** leaving the city! |
| **Top Sky & Title Cartouche** | `14, 14, 1372, 146` | Clean quiet header band; title box centered or top-left (`34, 28, 330, 120`) with subtle split label `HERE  |  THE DOORS  |  THERE`. |

- **Color Discipline:** Four cool mid-century architectural tints (Here: concrete slate & pale cream; There: slightly warmer sepia-ivory & shadow teal) + **ONE strong accent colour: portal-brass amber (`#D48B22`)** reserved strictly for the central threshold doorways, Green’s crossing passages, and the open door of the closing cab!
- **Hard Floors:** `dirBytes >= 203,295 B`, `structures >= 350`, `routes >= 6` (Green’s search for Lara, first crossing, restaurant split with Fanny, North’s gang pursuit, hospital escape, Lara’s transit routes), `stops >= 30`, `passages >= 15`, `sources >= 5`, SVG `< 300 KB`.

---

### Sheet 2: `there-are-doors-dilation` — *There Are Doors · Fast Clock (Here) vs. Slow Clock (There)*

- **Visual Form:** `timeline:warp` (`chart: "timeline"`, `archetype: "warp"`, **`warp.mode: "dilation"`** — dual `axisA` [Here fast clock] + `axisB` [There slow clock] + `correspondences` vertical/slanted portal-crossing bands!)
- **Benchmark Model Sheets (preview FIRST):** `covenant-timeline`, `aegypt-timeline`, `wizard-knight-timeline`
- **Tracks (`>= 3`):** *1. Here Timeline (Faster Elapsed Time)*, *2. Threshold Crossings & Drifting Objects*, *3. There Timeline (Slower Elapsed Time)*.
- **Hard Floors:** `dirBytes >= 53,907 B`, `events >= 28` (target `32–40`), `tracks >= 3`, `links >= 4` (target `8–12` `kind: "world-hop"` crossing links + object-drift links), (`routes >= 5` OR `stops >= 40`), `sources >= 6`, `weak = 0`, valid `geography.chronology`, passes timeline geometry checks.

---

### Sheet 3: `there-are-doors-forks` — *There Are Doors · Crossing Rules, Traps & Green’s Escape*

- **Visual Form:** `diagram:forks` (`chart: "diagram"`, `archetype: "forks"`)
- **Benchmark Model Sheets (preview FIRST):** `pirate-freedom-forks`, `aegypt-forks`
- **Required `geography.spec` Layers & Hard Floors:**
  - `stages` (**Core `>= 4`**): 5 stages (*1. Abandonment Here*, *2. First Discovery of There*, *3. The Restaurant Split*, *4. Injury & Hospital Watch*, *5. Escape & Choice to Stay*)
  - `states` (**Core `>= 4`**): 12–16 character/object states contrasting who stays Here vs. There (Green, Lara, Fanny, North’s gang, objects filtering back to origin)
  - `gates` (`>= 1`): 4 portal & rule gates (*Door Access by Acquaintance*, *Lara’s Restaurant Rule*, *Hospital Surveillance*, *Final Cab Threshold*)
  - `transitions` (`>= 1`): 12–16 verified crossing/branching transitions with exact chapter locators
  - `anchors` (`>= 1`): 5–8 primary-text anchors verifying the physical/social rules of There
- **Hard Floors:** `dirBytes >= 23,148 B`, `sources >= 4`, `weak = 0`, ALL 5 required layers populated.

---

### Volume Plate Specification (`there-are-doors`)
- **`focus`:** A department-store salesman pursues his missing lover through ordinary doors into a slower-running matriarchal America and ultimately chooses not to return.
- **`limit`:** Separates verified world-crossing events from Wolfe’s extratextual remark framing Lara as a surviving pagan goddess.
- **Contents:** `>= 15` events, `>= 10` places, `>= 6` routes, `>= 8` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/there-are-doors .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py covenant-timeline --out .scratch/benchmarks/covenant-timeline
/usr/bin/python3 tools/preview.py pirate-freedom-forks --out .scratch/benchmarks/pirate-freedom-forks

node tools/generators/there-are-doors.js
node tools/generators/there-are-doors.js && git diff --stat

for s in there-are-doors-thresholds there-are-doors-dilation there-are-doors-forks; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["there-are-doors-thresholds","there-are-doors-dilation","there-are-doors-forks"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
for s in there-are-doors-thresholds there-are-doors-dilation there-are-doors-forks; do node tools/review.js --spec data/$s/map.json; done
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/there-are-doors-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/there-are-doors.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/there-are-doors/evidence.md` completed pre-edit (`>= 95` verified primary rows covering Opening -> Hospital Escape -> Final Cab).
- [ ] `there-are-doors-thresholds` (`elevation` via `tools/kit/`, `>= 203,295 B`, `>= 350` structures, `< 300 KB` SVG), `there-are-doors-dilation` (`timeline:warp` dilation with verified fast-Here / slow-There axes), and `there-are-doors-forks` (`>= 23,148 B`, all 5 layers) ALL pass `checkNewMap()` and `review.js --spec`.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/there-are-doors/report.md`; `0` blocked citations.

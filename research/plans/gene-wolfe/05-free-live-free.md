# Gene Wolfe Plan 05 — *Free Live Free* (1984 / rev. 1985)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Free Live Free* fuses gritty winter-Chicago urban realism, Tarot symbolism, a doomed boarding house, and a hidden time-machine ("gizmo") granting second chances — AND exists in **two distinct editions** (1984 Ziesing vs. 1985 revised Tor) whose differences you MUST verify rather than ignore.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Free Live Free* (1984; revised edition 1985) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone urban fantasy / time-machine novel |
| **Proposed Group ID / Work ID** | `free-live-free` / `free-live-free` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **3 Atlas Sheets** (`elevation` cutaway + `land` urban survey + `diagram:forks`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 95` verified rows in `.scratch/free-live-free/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Mark V. Ziesing 1984 hardcover; Tor 1985 revised hardcover & Orb/Tor trade paperbacks; Google Books `id=9sBzTGFdJTsC` indexed!) |
| **Hard Stop-Gate** | Boarding-house cutaway MUST use `tools/kit/` (`>= 203,295 B`, `>= 350` structures, `< 300 KB` SVG); Chicago map uses `survey: true`; forks diagram populates all 5 required layers; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/free-live-free/evidence.md` & `.scratch/free-live-free/report.md`
- `research/gene-wolfe/free-live-free.md` — permanent scholarly dossier
- `data/free-live-free-house/` — Sheet 1 (`elevation` cutaway: `map.json`, `geography.json`, `flf-01.json`)
- `data/free-live-free-chicago/` — Sheet 2 (`land` urban `survey: true`: `map.json`, `geography.json`, `flf-01.json`)
- `data/free-live-free-forks/` — Sheet 3 (`diagram:forks`: `map.json`, `geography.json`, `flf-01.json`)
- `tools/generators/free-live-free.js` — deterministic generator for all 3 sheets
- `tests/free-live-free.test.js` — standalone `node:test` verification suite
- `patches/free-live-free-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`.

---

## 2. Bibliographic Authority, Textual Variants & Full-Arc Narrative Map

### 2.1 Authoritative Editions & Textual Variant Alert
- **First edition:** *Free Live Free*, Willimantic, CT: Mark V. Ziesing, 1984 (limited hardcover).
- **Revised trade edition (use as primary baseline and note Ziesing differences):** New York: Tor Books, 1985 (revised text; Tor/Orb paperback reprints; Google Books volume `id=9sBzTGFdJTsC`).
- **CRITICAL NAME-VERIFICATION TRAP (Why Publisher Blurbs Cannot Be Trusted):** Cover blurbs and reviews disagree on the detective’s first name (several Tor blurbs say **"Jim Stubb"**, while Kirkus Reviews says **"Cliff Stubb"** — and BOTH `"Cliff"` and `"Stubb"` appear in the Google Books index of the book!). You MUST verify via `.scratch/depth/indexed.py` against the actual text of the novel which name belongs to the detective (and who `"Cliff"` / `"Little Ozzie"` / `"Baker"` / `"Reeder"` / `"Illingworth"` / `"Majewski"` / `"Dr. Nimo"` / `"Sergeant Proudy"` are) BEFORE putting a single name on any sheet!

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** A cryptic newspaper ad — *"FREE LIVE FREE"* — brings four down-on-their-luck strangers in snowy **Chicago** into old recluse **Ben Free’s** condemned boarding house, slated for highway demolition: unlicensed private detective **Stubb** (`*check*` exact first name), struggling trinket-salesman **Ozzie Barnes** (writing letters to his estranged wife/son and lonelyhearts ads), heavy-set prostitute **Candy Garth**, and supposed Romani occultist **Madame Serpentina**. Free hints at exile from his "High Country" and a hidden **"gizmo"** conferring extraordinary power. After demolition destroys the house, the four flee through snowy Chicago pursued by police (**Sergeant Proudy**) and rival seekers (**Dr. Nimo**, **Mrs. Baker**, **Illingworth**, etc.), discovering that the gizmo is a time machine / vessel connected to Free’s past and Tarot motifs (**Page of Wands**, **Consort**, etc.), culminating in Free sending the four back in time to earn second chances.
- **Wolfean Traps That Break Weaker Agents:**
  1. **Do NOT turn the Tarot symbolism into a decorative mystical wheel!** Remember `docs/briefs/README.md`: *"What was rejected: a wheel because wheels look mystical."* Anchor every Tarot reference (e.g., *Page of Wands*, *Consort*, Madame Serpentina’s readings) strictly to exact pages where cards appear!
  2. **Do NOT treat Ben Free’s house and Chicago as one blurry sketch:** The book breaks cleanly into **two spatial regimes** — the claustrophobic, snowed-in boarding house before demolition (Sheet 1: `elevation` cutaway) and the frantic winter-city pursuit across Chicago hotels, streets, and offices after demolition (Sheet 2: `land` urban survey), capped by the temporal-reset branching climax (Sheet 3: `diagram:forks`).
  3. **Verify the ending’s exact time-travel mechanics:** Document exactly how far back each of the four tenants goes, what changes vs. stays fixed, and how young/old Ben Free’s loop resolves (`canonical` vs. `inferred`).

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | The newspaper ad & boarding house assembly | Exact wording of the `"Free Live Free"` ad, exact house layout & demolition notice, introduction of Stubb, Ozzie Barnes, Candy Garth, Madame Serpentina, and Ben Free’s rules |
| **2. Midpoint** | Demolition of Free’s house & Chicago pursuit | How the tenants try to stop demolition, the house’s destruction, discovery/loss of clues to the "gizmo", pursuit across winter Chicago involving Sergeant Proudy, Baker, Dr. Nimo, Illingworth, Majewski (`*check*` exact roles) |
| **3. Climax** | Uncovering the gizmo & the truth of Ben Free | Exact hiding place / nature of the gizmo (`*check*` exact chapter & mechanism), confrontation with rival pursuers, revelation of Free’s origin ("High Country") and identity |
| **4. Ending** | Temporal reset & second chances | Exact return-in-time outcome for Stubb, Ozzie Barnes, Candy Garth, Madame Serpentina, and Ben Free across the closing chapters |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification (Google Books `id=9sBzTGFdJTsC` + OverDrive):**
   - Run `.scratch/depth/indexed.py` against `books.google.com/books?id=9sBzTGFdJTsC` for: `"Free Live Free"`, `"Stubb"`, `"Cliff"`, `"Ozzie Barnes"`, `"Candy Garth"`, `"Madame Serpentina"`, `"High Country"`, `"gizmo"`, `"Page of Wands"`, `"Sergeant Proudy"`, `"Illingworth"`, `"Dr. Nimo"`, `"Majewski"`, `"Almond Joys"`, `"demolition"`, `"highway"`.
   - Confirm every street, hotel, diner, hospital, and Chicago landmark named in the novel before plotting Sheet 2!
2. **Authoritative secondary scholarship (cross-check only — never cite as primary witness):**
   - **Marc Aramini**, *Between Light and Shadow* (Castalia House — detailed analysis of *Free Live Free* and its Tarot/time-loop structure).
   - **Robert Borski**, critical essays on *Free Live Free*; **Martin Crookall**, *Ultan’s Library* (`ultan.org.uk`) review of *Free Live Free*; **Kirkus Reviews** archive (for edition publication context only, cross-checking name discrepancies against primary text!); *Science Fiction Encyclopedia* (`https://sf-encyclopedia.com/entry/wolfe_gene`).
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, Bookey, SuperSummary, LitCharts, SparkNotes, and unlicensed whole-text hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`free-live-free-house` cutaway):** `>= 38` verified room, object, snow/demolition, and resident-movement rows.
- **Sheet 2 (`free-live-free-chicago` urban survey):** `>= 36` verified street/hotel/station/pursuit stops across 8+ routes (`>= 60` stops for `survey: true`!).
- **Sheet 3 (`free-live-free-forks` forks diagram):** `>= 22` verified stages, character states, temporal gates, transitions, and anchors.
- **Volume Plate (`free-live-free`):** `>= 15` verified events spanning Opening ad through temporal-reset ending.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `free-live-free-house` | `elevation` cutaway (`tools/kit/`) | **`>= 203,295 B`** | `structures>=350, routes>=6, stops>=30, passages>=15, sources>=5` | Ben Free’s condemned boarding house in winter snow, sliced open floor by floor |
| **Sheet 2** | `free-live-free-chicago` | `land` (`survey: true`, urban) | **`>= 74,602 B`** | `routes>=8, stops>=60, passages>=30, sources>=5` | Post-demolition pursuit of the four tenants across winter Chicago |
| **Sheet 3** | `free-live-free-forks` | `diagram:forks` | **`>= 23,148 B`** | `stages>=4, states>=4` + all 5 layers, `sources>=4` | Pre-house dead ends, gizmo activation gate, and second-chance temporal forks |
| **Volume Plate** | `free-live-free` | Plate (`data/plates/`) | N/A | `>= 15` events across full arc | Compact verified evidence ledger |

---

### Sheet 1: `free-live-free-house` — *Free Live Free · Ben Free’s Condemned House*

- **Visual Form:** `elevation` (`chart: "elevation"`, built with `tools/kit/` `cutaway()`, `shapes.js`, `figures.js`, `write.js`)
- **Benchmark Model Sheets (preview FIRST):** `sorcerers-house`, `necromancers`, `piranesi`
- **Proposed Subtitle:** *Four strangers living rent-free inside a doomed winter house hiding a key out of time*
- **Proposed Reader Question (`data/questions.json`):** *What sits hidden inside Ben Free’s condemned house — and how does losing the house scatter its four tenants across winter Chicago?*

#### Exact `1400×960` Composition Blueprint
| Zone | Box `(x, y, w, h)` | Contents & Visual Hierarchy |
| --- | --- | --- |
| **Snowy Winter Sky & Title Cartouche** | `14, 14, 1372, 165` | Cold slate-blue Chicago winter sky with drifting snow; title box top-left (`34, 34, 315, 140`). |
| **Left Exterior — The Approaching Highway & Wrecking Threat** | `24, 340, 270, 395` | Snow-drifted curb, municipal condemnation sign, and approaching demolition crane / bulldozer silhouette (`crane` / `scaffold` structures) encroaching toward the house wall at ground line `y = 735`. |
| **Center Main Cutaway — Ben Free’s Boarding House** | `310, 165, 810, 570` | 3 stories + attic + cellar (`cutaway({ floors: 3, cellar: true, attic: true })`, snow-capped gable roof `snow: true`). Rooms: Ground parlor & entry hall (newspaper ad, front stairs); Stubb’s room (detective notebooks, duffel coat); Ozzie Barnes’s room (sales samples, letters); Candy Garth’s room; Madame Serpentina’s parlor (Tarot table, cards); Ben Free’s upper study/sanctum. People at scale `1.4`. |
| **Below Ground (`y = 735..940`) — Cellar & Concealed Gizmo Vault** | `310, 735, 810, 205` | Strong ground line `y = 735`, brick/cross-hatched foundation, furnace/storage cellar, and the hidden chamber/clue tied to the gizmo (`*check*` exact hiding spot in novel!). |
| **Right Margin — Winter Street & Escape Alley** | `1135, 380, 250, 355` | Streetlamp in snow, alley exit where the tenants flee as demolition closes in. |

- **Color Discipline:** Four wintry urban tints (snow-white roofs, cold steel-grey Chicago sky, aged wallpaper ochre, dark brick foundation) + **ONE strong accent colour: warm amber-gold (`#D18723`)** reserved strictly for interior hearth/lamp glow, the hidden gizmo, and the Tarot light contrasting against the freezing demolition exterior!
- **Hard Floors:** `dirBytes >= 203,295 B`, `structures >= 350`, `routes >= 6` (arrival of all 4 tenants, Ben Free’s house rounds, nocturnal searches for the gizmo, demolition standoff, escape), `stops >= 30`, `passages >= 15`, `sources >= 5`, SVG `< 300 KB`.

---

### Sheet 2: `free-live-free-chicago` — *Free Live Free · Winter Chicago Pursuit*

- **Visual Form:** `land` (`survey: true`, `layout: "urban"`, using real Lake Michigan shoreline & Chicago street grid via `tools/kit/map.js` + historical 1980s street plan — show blocks ONLY around streets/quarters the book actually uses and let the rest fade out per `docs/briefs/forms.md`!)
- **Benchmark Model Sheets (preview FIRST):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`
- **Hard Floors (`survey: true` is stricter on stops & passages!):** `dirBytes >= 74,602 B`, `routes >= 8` (Stubb’s investigation, Ozzie’s sales/errand loop, Candy’s hotel/street track, Madame Serpentina’s flight, Sergeant Proudy’s police net, Dr. Nimo / Baker / Illingworth pursuit, convergence at the gizmo showdown, final departure), **`stops >= 60`**, **`passages >= 30`**, `sources >= 5`, `weak = 0`.
- **Verification Law:** Every Chicago street, hotel, diner, bus/train terminal, and police precinct placed as a `settlement` MUST come from primary text (`*check*` exact names; use `places.estimates` for unnamed side-street hotels/diners).

---

### Sheet 3: `free-live-free-forks` — *Free Live Free · The Gizmo & Second Chances*

- **Visual Form:** `diagram:forks` (`chart: "diagram"`, `archetype: "forks"`)
- **Benchmark Model Sheets (preview FIRST):** `pirate-freedom-forks`, `aegypt-forks`
- **Required `geography.spec` Layers & Hard Floors:**
  - `stages` (**Core `>= 4`**): 5 stages (*1. Pre-Ad Dead Ends*, *2. Inside Ben Free’s House*, *3. Demolition & Scatter*, *4. Uncovering the Gizmo*, *5. Temporal Reset / Second Chances*)
  - `states` (**Core `>= 4`**): 12–16 verified character-state nodes tracking Stubb, Ozzie Barnes, Candy Garth, Madame Serpentina, and Ben Free across each stage
  - `gates` (`>= 1`): 3–4 decisive gates (*Answering the Ad*, *Highway Demolition*, *Activating the Gizmo*, *Accepting vs. Refusing the Second Chance*)
  - `transitions` (`>= 1`): 12–18 causal/temporal edges with exact chapter locators
  - `anchors` (`>= 1`): 5–8 primary-text quotation/scene anchors (including verified Tarot-card cues & Ziesing/Tor edition notes where relevant)
- **Hard Floors:** `dirBytes >= 23,148 B`, `sources >= 4`, `weak = 0`, ALL 5 required layers populated.

---

### Volume Plate Specification (`free-live-free`)
- **`focus`:** Four strangers answer a newspaper ad to share a condemned Chicago house and end up fighting over a time machine that offers each a second chance.
- **`limit`:** Grounded in the revised 1985 Tor edition (noting substantive differences from the 1984 Ziesing edition where verified).
- **Contents:** `>= 15` events, `>= 12` places, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/free-live-free .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py sorcerers-house --out .scratch/benchmarks/sorcerers-house
/usr/bin/python3 tools/preview.py sherlock-holmes --out .scratch/benchmarks/sherlock-holmes
/usr/bin/python3 tools/preview.py pirate-freedom-forks --out .scratch/benchmarks/pirate-freedom-forks

node tools/generators/free-live-free.js
node tools/generators/free-live-free.js && git diff --stat

for s in free-live-free-house free-live-free-chicago free-live-free-forks; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["free-live-free-house","free-live-free-chicago","free-live-free-forks"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
for s in free-live-free-house free-live-free-chicago free-live-free-forks; do node tools/review.js --spec data/$s/map.json; done
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/free-live-free-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/free-live-free.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] Detective’s exact first name (`Jim` vs. `Cliff` Stubb) verified from primary text (`id=9sBzTGFdJTsC`) — NOT copied from conflicting blurbs.
- [ ] `free-live-free-house` (`elevation` via `tools/kit/`, `>= 203,295 B`, `>= 350` structures, `< 300 KB` SVG), `free-live-free-chicago` (`survey: true`, `>= 60` stops, `>= 30` passages), and `free-live-free-forks` (`>= 23,148 B`, all 5 layers) ALL pass `checkNewMap()` and `review.js --spec`.
- [ ] `>= 4` visual inspection rounds completed and documented in `.scratch/free-live-free/report.md`; `0` blocked citations.

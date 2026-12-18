# Gene Wolfe Plan 16 — *Interlibrary Loan* (2020) [*Borrowed Man* #2]

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Interlibrary Loan* is Gene Wolfe’s **final, posthumously published novel** and the sequel to [Plan 15 — *A Borrowed Man*](15-a-borrowed-man.md). Both plans share the unified shelf identity `group: "borrowed-man"` (title `"Borrowed Man"`), while every sheet ID and file path here is **100% isolated** (`interlibrary-loan-*`) for conflict-free parallel execution!

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Interlibrary Loan* (2020) — *Borrowed Man* Book 2 (Posthumous Final Novel) |
| **Author** | Gene Wolfe |
| **Series Status** | Second and final volume of the *Borrowed Man* duology (published June 2020, fourteen months after Wolfe’s death on April 14, 2019) |
| **Proposed Group ID / Work ID** | `borrowed-man` *(shared duology shelf)* / `interlibrary-loan` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`diagram:forks` + `land`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 85` verified rows in `.scratch/interlibrary-loan/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books, June 2020 hardcover `ISBN 978-1-250-24268-6`; Google Books indexed + official Tor/Forge Blog excerpt `torforgeblog.com/2020/05/08/excerpt-interlibrary-loan-by-gene-wolfe/`) |
| **Hard Stop-Gate** | `diagram:forks` maps the reclone-copy branching (**Ern A. Smithe** vs. the dilapidated lobby-sale copy of himself), interlibrary loan transfer (**Spice Grove -> Polly’s Cove**), Dr. Fevre’s disappearance & the uncanny green-box/map vision; `land` maps coastal **Polly’s Cove**, harbor, boat, caves & Fevre estate; posthumous unresolved threads explicitly tagged `disputed` / `unresolved`; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/interlibrary-loan/evidence.md` & `.scratch/interlibrary-loan/report.md`
- `research/gene-wolfe/interlibrary-loan.md` — permanent scholarly dossier (MUST include a short editorial note acknowledging posthumous publication!)
- `data/interlibrary-loan-forks/` — Sheet 1 (`diagram:forks`: `map.json`, `geography.json`, `borrowed-02.json`)
- `data/interlibrary-loan-cove/` — Sheet 2 (`land`: `map.json`, `geography.json`, `borrowed-02.json`)
- `tools/generators/interlibrary-loan.js` — deterministic generator for both sheets
- `tests/interlibrary-loan.test.js` — standalone `node:test` verification suite
- `patches/interlibrary-loan-commissioning.json` — structured coordinator registration payload (`group: "borrowed-man"`, non-overlapping sheet IDs `interlibrary-loan-*`)

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any `borrowed-man-*` directory.

---

## 2. Bibliographic Authority, Posthumous Precision & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *Interlibrary Loan*, New York: Tor Books, June 30, 2020 (ISBN `978-1-250-24268-6`; Google Books `vid=ISBN9781250242686`; official opening excerpt on Tor/Forge Blog `https://www.torforgeblog.com/2020/05/08/excerpt-interlibrary-loan-by-gene-wolfe/`).
- **Posthumous Editorial Note:** Gene Wolfe completed the manuscript before his death in April 2019 and it was published posthumously by Tor in June 2020. Any loose threads, abrupt transitions, or surreal intrusions (such as the green rectangle / map vision and recurring echoes of *The Sorcerer’s House*) MUST be documented faithfully as textual realities — **never "smoothed over" or invented into tidy plot resolutions the text does not contain!**

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Still grieving and remembering **Colette Coldbrook**, reclone mystery writer **Ern A. Smithe** — now shelved at **Spice Grove Public Library** (which has fewer than twenty reclones and ships unwanted reclones off on **interlibrary loan** hoping to be rid of them) — is boxed and transferred alongside two fellow reclones: cookbook writer **Millie Baumgartner** and romance novelist **Rose Romain**, bound for coastal **Polly’s Cove Public Library**. There, Ern is checked out by young **Chandra Fevre** on behalf of her mother **Adah Fevre** to find Chandra’s missing (possibly dead, possibly trapped) father **Dr. Fevre**. On his very way out the library door, Ern spots a shocking double: **an older, dilapidated reclone copy of E. A. Smithe sitting for sale in the lobby!** As Ern, Millie, Rose, Chandra, **Audrey** (“the lady captain”), **Barry**, and **Baston** investigate boats, coastal caves, a mysterious **green box / map rectangle**, and strange supernatural visions, the mystery widens from a family disappearance into an uncanny meditation on duplicate selves, mortality, and being cast aside by one’s own creators.
- **Shared Series Styling Rule (MUST Match Plan 15 — *A Borrowed Man*):** Match the exact reclone-catalog visual grammar (**Library Call-Number / Spine-Tag typography**, crisp noir slate + **library check-out stamp crimson `#A82D26`**) so both volumes form one unmistakable `"Borrowed Man"` shelf!
- **Wolfean Traps That Break Weaker Agents:**
  1. **NEVER confuse the two libraries or the two Smithe reclones!** Verify exact library names (**Spice Grove Public Library** -> **Polly’s Cove Public Library**, plus **Continental** shipping) AND distinguish our narrator **Ern A. Smithe** from the **older dilapidated E. A. Smithe copy** found for sale in the Polly’s Cove lobby!
  2. **Do NOT dismiss the green box / map-rectangle vision as mere metaphor or hallucination without verifying the text:** Verify exactly what happens when Ern interacts with the green box / green rectangle on the map, what visions/figures appear (including chained/otherworldly imagery), and what **Dr. Fevre** actually built or stumbled into!
  3. **Respect late-novel openness honestly:** Because *Interlibrary Loan* is both late Wolfe and posthumously published, keep every contested or uncanny detail (`Dr. Fevre’s fate`, `green-box portal mechanics`, `echoes of earlier Wolfe novels`) explicitly tagged `inferred` or `disputed`!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Spice Grove Library & Interlibrary Loan transfer | Ern recalling **Colette Coldbrook**; **Spice Grove Public Library** shipping **Ern**, **Millie Baumgartner** (cookbook author), and **Rose Romain** (romance author) on interlibrary loan to **Polly’s Cove Public Library** |
| **2. Midpoint** | Polly’s Cove checkout, the lobby double & the Fevre house | **Chandra Fevre** checking out Ern for her mother **Adah Fevre**; spotting the **older dilapidated E. A. Smithe copy** for sale in the lobby; learning of **Dr. Fevre**’s disappearance; meeting **Audrey** (“the lady captain”), **Barry**, and **Baston** |
| **3. Climax** | Boat, coastal caves, the green box & peril to the reclones | Investigation by boat and into the coastal **caves**; the **green box / map rectangle** vision & trap; threats to Ern, Millie, Rose, Chandra, and Adah (`*check*` exact climax sequence in primary text!) |
| **4. Ending** | Resolution of Dr. Fevre’s mystery & the reclones’ future | Exact final status of **Dr. Fevre**, **Adah**, **Chandra**, **Millie**, **Rose**, the older Smithe copy, and **Ern A. Smithe**’s closing reflections |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Fetch/read the official Tor/Forge opening excerpt (`https://www.torforgeblog.com/2020/05/08/excerpt-interlibrary-loan-by-gene-wolfe/`) for exact Chapter 1 wording, names, and library details.
   - Run `.scratch/depth/indexed.py` against Google Books (`ISBN 9781250242686`, *Interlibrary Loan*, Tor 2020) probing: `"Spice Grove"`, `"Polly's Cove"`, `"Millie Baumgartner"`, `"Rose Romain"`, `"Chandra"`, `"Adah"`, `"Fevre"`, `"Audrey"`, `"Baston"`, `"Barry"`, `"caves"`, `"boat"`, `"green"`, `"copy"`, `"lobby"`.
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - *Publishers Weekly* / *Kirkus Reviews* / *Locus* (2020 reviews of *Interlibrary Loan*), *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`), *Reactor / Tor.com* (`reactormag.com`), *Alzabo Soup* & *The Gene Wolfe Literary Podcast*.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, NetGalley scrape links, SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`interlibrary-loan-forks` diagram:forks):** `>= 6` stages (Spice Grove Shelf -> Interlibrary Transfer -> Lobby Double Encounter -> Fevre Inquiry -> Boat/Cave & Green-Box Threshold -> Closing State), `>= 10` states (branching trajectories for Ern, the Older Smithe Copy, Millie, Rose, Dr. Fevre, and Chandra/Adah), `>= 5` decision/portal gates, `>= 10` transitions, and `>= 4` anchors.
- **Sheet 2 (`interlibrary-loan-cove` land):** `>= 40` verified locations spanning the Spice Grove -> Polly’s Cove interlibrary corridor (inset) and detailed coastal **Polly’s Cove** (Library & Lobby, Fevre residence, harbor/docks, Audrey’s boat routes, sea caves, town streets) + 8–10 routes (`>= 42` stops).
- **Volume Plate (`interlibrary-loan`):** `>= 16` verified events spanning the Spice Grove shipping crate through Polly’s Cove, the caves/green box, and the novel’s final pages.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `interlibrary-loan-forks` | `diagram:forks` | **`>= 23,148 B`** | `sources>=4` + `stages`, `states`, `gates`, `transitions`, `anchors` | Traces the branching fates of duplicate reclones (Ern vs. the lobby copy), shipped library companions, and Dr. Fevre’s green-box threshold |
| **Sheet 2** | `interlibrary-loan-cove` | `land` (coastal cove + transfer inset) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | Charts Polly’s Cove’s harbor, library, Fevre household, Audrey’s boat lanes, and coastal caves with a Spice Grove interlibrary transfer inset |
| **Volume Plate** | `interlibrary-loan` | Plate (`data/plates/`) | N/A | `>= 16` events Transfer -> Finale | Compact verified evidence ledger |

---

### Sheet 1: `interlibrary-loan-forks` — *Interlibrary Loan · Copies, Transfers & the Green Threshold*

- **Visual Form:** `diagram:forks` (`chart: "diagram"`, `archetype: "forks"`)
- **Benchmark Model Sheets (preview FIRST):** `pirate-freedom-forks`, `aegypt-forks`, `bas-lag-forks`
- **Dominant 5-Second Visual Idea:** A clean branching circulation-and-identity diagram where a single authorial template splits into **Ern A. Smithe** and the **dilapidated lobby copy**, travels through **Interlibrary Loan** gates alongside **Millie** and **Rose**, and forks again at **Dr. Fevre’s green-box / cave threshold**!
- **Color Discipline:** Identical library-card parchment & noir slate to Plan 15 (*A Borrowed Man*) + **ONE strong accent colour: checkout-stamp crimson (`#A82D26`)** for termination/sale danger and irreversible threshold crossings (with subtle muted moss accent only on the green-box icon marker if needed, preserving single-accent discipline)!
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, ALL five required `forks` layers richly populated (`stages >= 6`, `states >= 10`, `gates >= 5`, `transitions >= 10`, `anchors >= 4`), `0` blocked citations.

---

### Sheet 2: `interlibrary-loan-cove` — *Polly’s Cove · Library, Harbor & Coastal Caves*

- **Visual Form:** `land` (`chart: "land"`, coastal nautical-and-town survey generated via `tools/generators/interlibrary-loan.js`, featuring **Polly’s Cove**’s shoreline, harbor, **Audrey**’s boat channels, sea **caves**, **Polly’s Cove Public Library**, and **Fevre residence**, plus a crisp upper-left **Interlibrary Loan Route Inset** from **Spice Grove**!)
- **Benchmark Model Sheets (preview FIRST):** `treasure-island`, `pirate-freedom`, `twin-peaks`
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~125,000 B`), `routes >= 8`, `stops >= 40`, `passages >= 18`, `relief >= 6` (coastal cliffs, headland, sea caves, harbor soundings), `coastVertices >= 5`, `sources >= 5`, `weak = 0`.

---

### Volume Plate Specification (`interlibrary-loan`)
- **`focus`:** Shipped from Spice Grove to Polly’s Cove with fellow reclones Millie Baumgartner and Rose Romain, Ern A. Smithe encounters an older copy of himself while investigating Dr. Fevre’s disappearance.
- **`limit`:** Preserves the deliberate and posthumous openness of Wolfe’s final novel, marking green-box threshold mechanics and unresolved clues clearly as `inferred` or `disputed`.
- **Contents:** `>= 16` events, `>= 12` places, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/interlibrary-loan .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py pirate-freedom-forks --out .scratch/benchmarks/pirate-freedom-forks
/usr/bin/python3 tools/preview.py pirate-freedom --out .scratch/benchmarks/pirate-freedom

node tools/generators/interlibrary-loan.js
node tools/generators/interlibrary-loan.js && git diff --stat

for s in interlibrary-loan-forks interlibrary-loan-cove; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["interlibrary-loan-forks","interlibrary-loan-cove"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/interlibrary-loan-forks/map.json
node tools/review.js --spec data/interlibrary-loan-cove/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/interlibrary-loan-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/interlibrary-loan.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/interlibrary-loan/evidence.md` completed pre-edit (`>= 85` verified rows grounded in official Tor/Forge excerpt + Google Books `ISBN 9781250242686`).
- [ ] Spice Grove vs. Polly’s Cove and Ern A. Smithe vs. the older dilapidated lobby copy kept strictly distinct; posthumous editorial note included in dossier.
- [ ] `interlibrary-loan-forks` (`diagram:forks`) and `interlibrary-loan-cove` (`land`) pass `checkNewMap()`, `review.js --spec`, and `tests/interlibrary-loan.test.js` with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/interlibrary-loan/report.md`.

# Gene Wolfe Plan 09 — *Castleview* (1990)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Castleview* does not yet exist in Mythograph; build **Layer A** deliverables only inside your isolated worktree.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Castleview* (1990) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone contemporary Arthurian/faerie fantasy novel |
| **Proposed Group ID / Work ID** | `castleview` / `castleview` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`land` + `diagram:cosmology`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 85` verified rows in `.scratch/castleview/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books 1990 hardcover / Orb paperback — check Google Books & OverDrive sample access) |
| **Hard Stop-Gate** | `land` map cleanly layers small-town Illinois geography with the intermittent mirage castle & faerie crossings (`routes>=8, stops>=40, passages>=18`); `diagram:cosmology` maps the Arthurian/Norse/Celtic mythic counterparts to Castleview’s townspeople with strict `canonical` / `inferred` / `disputed` boundaries; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/castleview/evidence.md` & `.scratch/castleview/report.md`
- `research/gene-wolfe/castleview.md` — permanent scholarly dossier
- `data/castleview-town/` — Sheet 1 (`land`: `map.json`, `geography.json`, `castleview.json`)
- `data/castleview-myth/` — Sheet 2 (`diagram:cosmology`: `map.json`, `geography.json`, `castleview.json`)
- `tools/generators/castleview.js` — deterministic generator for both sheets
- `tests/castleview.test.js` — standalone `node:test` verification suite
- `patches/castleview-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any existing corpus group directory.

---

## 2. Bibliographic Authority, Mythic Layering & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *Castleview*, New York: Tor Books, 1990 (ISBN `0-312-93218-9`; Locus Fantasy finalist 1991).
- **Paperback / ebook reprints:** Tor / Orb paperback reprints. Verify exact chapter numbers/titles and proper-name spellings against one consistent edition and document it in `research/gene-wolfe/castleview.md`.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** **Will Shields**, his wife **Anne**, and their teenage daughter **Mercedes** arrive in **Castleview, Illinois** — a quiet Midwestern town named for a phantom mirage castle visible above the horizon in certain light. While inspecting the **Howard family** house to buy (as **Tom Howard** suffers a fatal industrial accident, leaving widow **Sally Howard** and son **Seth Howard**), the Shields family stumbles straight into an ancient supernatural succession war playing out beneath small-town normality: **Wrangler Dunstan** (whose true name is Arthur), the alluring and dangerous **Viviane Morgan** (conflating Morgan le Fay, Viviane, Lady of the Lake, and sea-faerie lore), the lupine **Rex von Madadh** (echoing Mordred and Fenris), the ghostly **Long Jim**, and **Fee**, a strange non-Christian visitor seeking land on the Howard property.
- **Wolfean Traps That Break Weaker Agents:**
  1. **Verify EVERY Shields and Howard first name in the primary text!** Foreign-language blurbs notoriously confuse **Will Shields** with **Tom Howard** (calling Will "Tom Shields"). Check **Will**, **Anne** (vs. *Ann*), **Mercedes**, **Tom**, **Sally**, and **Seth** directly via Google Books snippets!
  2. **NEVER present mythic identifications as flat explicit canon when Wolfe leaves them oblique!** On the page, Castleview’s townsfolk are ordinary Midwesterners while clues (names, Gaelic roots like *madadh* = hound/wolf, ghostly riders, Arthurian echoes) expose their legendary doubles. Separate `canonical` on-page events from `inferred` and `disputed` mythic correspondences (`Arthur`, `Morgan le Fay / Viviane`, `Mordred / Fenris`, whether Will Shields truly stands in as Arthur’s descendant/proxy in the final confrontation!).
  3. **Do NOT leave out the eerie road & ghost encounters:** Mercedes and Seth picking up the stranded couple on the highway, the apparition of the castle itself, Fee’s appearances and disappearance, and Will Shields stepping up with his rifle in Wrangler Dunstan’s place at the climax are core structural pillars.

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Arrival in Castleview & the Howard house showing | **Will**, **Anne**, and **Mercedes Shields** tour the Howard house; news of **Tom Howard**’s accident; first glimpse/lore of the **Castleview mirage castle** (`*check*` exact opening chapters) |
| **2. Midpoint** | Road hauntings, Fee’s offer & faerie intrusion | **Mercedes** and **Seth Howard**’s car ride & ghostly passengers; **Fee** seeking church land on the Howard property; **Viviane Morgan**, **Long Jim**, **Wrangler Dunstan**, and **Rex von Madadh** entering the town’s orbit |
| **3. Climax** | The castle manifests & the succession battle | How the mirage castle/Avalon crosses into Castleview; **Wrangler Dunstan**’s role vs. **Will Shields** stepping forward with his rifle (`*check*` exact battlefield, combatants & casualties in primary text!) |
| **4. Ending** | Aftermath in Castleview & unresolved faerie shadow | Exact casualty/survival outcomes for Will Shields, the Howards, Dunstan, Viviane Morgan, and von Madadh; closing image of Castleview and the castle |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` on Google Books (*Castleview*, Tor 1990) searching: `"Will Shields"`, `"Mercedes"`, `"Seth Howard"`, `"Sally Howard"`, `"Wrangler Dunstan"`, `"Viviane Morgan"`, `"von Madadh"`, `"Long Jim"`, `"Fee"`, `"castle"`, `"Arthur"`, `"rifle"`.
   - Record exact chapter numbers, page numbers, and quoted verification phrases in `.scratch/castleview/evidence.md`.
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`), *Kirkus Reviews* (1990), *Ultan’s Library* (`ultan.org.uk`), *Urth* list scholarly notes on Castleview’s Celtic/Arthurian etymology (*madadh*, *Mor*, Dunstan/Arthur), Peter Wright (*Attending Daedalus*), *Alzabo Soup* / *The Gene Wolfe Literary Podcast*.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, SuperSummary, LitCharts, SparkNotes, Shmoop, GradeSaver, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`castleview-town` land):** `>= 42` verified Castleview town sites, roads, surrounding Illinois countryside landmarks, Howard property, car-encounter highway, and mirage-castle apparition sites, plus 8–10 routes (`>= 42` stops).
- **Sheet 2 (`castleview-myth` diagram:cosmology):** Full astrolabe rings/nodes (`>= 10` nodes), spine steps (`>= 5`), and correspondence matrix (`>= 6` rows x `>= 4` columns) pairing Castleview’s mundane reality with its Arthurian/faerie/Norse mythic echoes and epistemic status (`canonical` / `inferred` / `disputed`).
- **Volume Plate (`castleview`):** `>= 16` verified events spanning arrival through the mirage-castle showdown and aftermath.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `castleview-town` | `land` (dual-plane Midwestern town + mirage horizon) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | The physical Illinois town where ordinary streets intersect faerie thresholds and the hovering mirage castle |
| **Sheet 2** | `castleview-myth` | `diagram:cosmology` (astrolabe + spine + correspondence matrix) | **`>= 23,148 B`** | `sources>=4` + ALL required cosmology layers populated | How Arthurian, Celtic sea-faerie, and Norse-wolf myths map onto Midwestern townspeople without flattening ambiguity |
| **Volume Plate** | `castleview` | Plate (`data/plates/`) | N/A | `>= 16` events Arrival -> Aftermath | Compact verified evidence ledger |

---

### Sheet 1: `castleview-town` — *Castleview · The Town Beneath the Mirage*

- **Visual Form:** `land` (`chart: "land"`, custom town-and-countryside cartography generated via `tools/generators/castleview.js` with clean Midwestern road grid, surrounding hills/river/fields, AND an upper-horizon cartographic vignette/elevation band showing the **intermittent Mirage Castle** hovering over the ridge!)
- **Benchmark Model Sheets (preview FIRST):** `twin-peaks`, `wizard-knight-world`, `pirate-freedom`
- **Dominant 5-Second Visual Idea:** At first glance, you see an ordinary grid-planned Illinois town — and floating pale and spectral right above its northern skyline, the **mirage castle** whose crossing points bleed into the Howard farm, the dark highway, and the town square!
- **Color Discipline:** Quiet Midwestern prairie sage, asphalt slate, and warm parchment + **ONE strong accent colour: spectral silver-violet / Arthurian crimson-indigo (`#5B3A8C` or `#8C2D46`)** reserved strictly for faerie-crossing sites, ghostly sightings, and the mirage castle’s incursion points!
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~125,000 B`), `routes >= 8` (1. Shields Family Arrival & House Hunt, 2. Howard Family Tragedy & Property Crisis, 3. Mercedes & Seth’s Haunted Highway Drive, 4. Fee’s Appearances & Church-Land Proposal, 5. Viviane Morgan & Long Jim’s Movements, 6. Wrangler Dunstan’s Hidden Patrol, 7. Rex von Madadh’s Stalking Path, 8. Final Confrontation Beneath the Castle), `stops >= 40`, `passages >= 18`, `relief >= 6`, `sources >= 5`, `weak = 0`.

---

### Sheet 2: `castleview-myth` — *Castleview · Mortal Town & Mythic Doubles*

- **Visual Form:** `diagram:cosmology` (`chart: "diagram"`, `archetype: "cosmology"`)
- **Benchmark Model Sheets (preview FIRST):** `wizard-knight-cosmology`, `divine-comedy-cosmology`, `wheel-of-time-cosmology`
- **Required `geography.spec` Layers (ALL populated, zero empty arrays!):**
  - `astrolabe.rings` (3 concentric rings): *Mundane Castleview, Illinois* (outer), *Threshold / Mirage & Ghosts* (middle), *Mythic Archetypes — Arthurian, Celtic Sea-Faerie & Lupine* (inner)
  - `astrolabe.nodes` (`>= 10` nodes): **Will Shields**, **Anne & Mercedes**, **Sally & Seth Howard**, **Wrangler Dunstan (Arthur)**, **Viviane Morgan (Morgan / Viviane)**, **Rex von Madadh (Mordred / Fenris)**, **Long Jim**, **Fee**, **The Mirage Castle (Avalon / Camelot)**, **The Haunted Highway**
  - `spine.steps` (`>= 5` steps): Mirage Sighting -> Death & Inheritance Opening -> Highway Apparition -> Faerie Compact Attempt -> Proxy Duel & Departure
  - `matrix.rows` (`>= 6` figures) x `matrix.columns` (`On-Page Role`, `Mythic Echo`, `Textual Clues`, `Epistemic Status` [`canonical` / `inferred` / `disputed`])
  - `legend`: Explicit key distinguishing direct text facts from mythic inference and contested readings
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, all cosmology layers populated cleanly with zero clipped labels or card overlaps.

---

### Volume Plate Specification (`castleview`)
- **`focus`:** Moving to Castleview, Illinois, the Shields family is drawn into an Arthurian and faerie succession struggle flickering behind the town’s horizon mirage.
- **`limit`:** Separates on-page Midwestern events (`canonical`) from Celtic, Arthurian, and Norse mythic identifications (`inferred` / `disputed`) that Wolfe conveys through allusion.
- **Contents:** `>= 16` events, `>= 12` places, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/castleview .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py twin-peaks --out .scratch/benchmarks/twin-peaks
/usr/bin/python3 tools/preview.py wizard-knight-cosmology --out .scratch/benchmarks/wizard-knight-cosmology

node tools/generators/castleview.js
node tools/generators/castleview.js && git diff --stat

for s in castleview-town castleview-myth; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["castleview-town","castleview-myth"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/castleview-town/map.json
node tools/review.js --spec data/castleview-myth/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/castleview-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/castleview.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/castleview/evidence.md` completed pre-edit (`>= 85` verified rows; Will/Anne/Mercedes Shields & Tom/Sally/Seth Howard spellings verified in primary text).
- [ ] `castleview-town` (`land`) and `castleview-myth` (`diagram:cosmology`) pass `checkNewMap()`, `review.js --spec`, and `tests/castleview.test.js` with `0` blocked citations.
- [ ] Every mythic identification (`Arthur`, `Morgan/Viviane`, `Mordred/Fenris`) explicitly tagged `inferred` or `disputed` rather than asserted as flat explicit canon.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/castleview/report.md`.

# Gene Wolfe Plan 02 — *The Fifth Head of Cerberus* (1972)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *The Fifth Head of Cerberus* is Wolfe’s first undisputed masterpiece of unreliable narration, colonial doubling, and ontological identity — flattening its ambiguities into flat certainties is an **automatic failure**.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *The Fifth Head of Cerberus* (1972) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone three-novella mosaic/fix-up novel (*"The Fifth Head of Cerberus"*, *"'A Story,' by John V. Marsch"*, *"V.R.T."*) |
| **Proposed Group ID / Work ID** | `fifth-head-of-cerberus` / `the-fifth-head-of-cerberus` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **3 Atlas Sheets** (`land` + `genealogy` + `diagram:testimony`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 95` verified rows in `.scratch/fifth-head-of-cerberus/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Scribner’s 1972 hardcover; Orb/Tor 1994 trade paperback widely indexed on Google Books & OverDrive) |
| **Hard Stop-Gate** | Every sheet passes `checkNewMap()`, `tools/review.js --spec`, genealogy geometry rules, 4 visual inspection rounds, and `tests/fifth-head-of-cerberus.test.js` with strict `canonical`/`inferred`/`disputed` epistemic separation. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/fifth-head-of-cerberus/evidence.md` & `.scratch/fifth-head-of-cerberus/report.md`
- `research/gene-wolfe/the-fifth-head-of-cerberus.md` — permanent scholarly dossier
- `data/fifth-head-twin-worlds/` — Sheet 1 (`map.json`, `geography.json`, `fhc-01.json`, `fhc-02.json`, `fhc-03.json` — one volume file per novella with `"unit": "part"` so readers can filter by individual novella!)
- `data/fifth-head-lineage/` — Sheet 2 (`map.json`, `geography.json`, `fhc-01.json`)
- `data/fifth-head-dossier/` — Sheet 3 (`map.json`, `geography.json`, `fhc-01.json`)
- `tools/generators/fifth-head-of-cerberus.js` — deterministic generator for all 3 sheets
- `tests/fifth-head-of-cerberus.test.js` — standalone `node:test` verification suite
- `patches/fifth-head-of-cerberus-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`.

---

## 2. Bibliographic Authority, Structure & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *The Fifth Head of Cerberus*, New York: Charles Scribner’s Sons, 1972 (the title novella first appeared in Damon Knight’s *Orbit 10*, 1972; Scribner’s editor Norbert Slepyan commissioned the two companion novellas to form the unified novel).
- **Standard modern reprint:** New York: Orb / Tor Books (1994 and later printings; widely available in Google Books previews and OverDrive/public libraries). Cite exact novella title + internal section/page locator (e.g., `Novella I (“The Fifth Head of Cerberus”), p. 42` or `Novella III (“V.R.T.”), Tape 4 / Notebook entry`).

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Twenty light-years from Earth orbit the binary colony worlds of **Sainte Croix** (urbanized, French-creole descended, decadent, slave-holding) and **Sainte Anne** (wilder, aboriginal-haunted, where anthropologist **Dr. John V. Marsch** goes seeking proof of **Veil’s Hypothesis** — the chilling theory that Sainte Anne’s shapeshifting aboriginals wiped out the original human settlers and mimicked them so completely they forgot they were not human).
- **Three Interlocking Voices:**
  1. **Novella I — *"The Fifth Head of Cerberus"*:** Memoir of **Number Five**, raised in the brothel at **666 Rue Saltimbanque** (*Maison du Chien*) in **Port-Mimizon** (Sainte Croix) alongside his brother **David**, robotic tutor **Mr. Million**, **Aunt Jeannine**, and his cold father **Maitre**, discovering he is a clone in a repeating cycle and ending in parricide, prison, and stepping into Maitre’s chair.
  2. **Novella II — *"'A Story,' by John V. Marsch"*:** Mythic pre-contact tale of **Sandwalker** and his separated twin **Eastwind** on **Sainte Anne**, Sandwalker’s alliance with the nocturnal **Shadow Children**, his imprisonment in the **Pit of the Other Eye** by the **Marshmen**, and the lifting of the veil hiding Sainte Anne from human starships.
  3. **Novella III — *"V.R.T."*:** Fragmented prison dossier reviewed by an unnamed **Sainte Croix Security Officer**, interleaving Marsch’s Sainte Anne field notebooks (his encounter with drunkard **Trenchard** and half-aboriginal youth **Victor Trenchard / V.R.T.**) with taped interrogation transcripts of the prisoner claiming to be John Marsch.
- **Wolfean Traps That Break Weaker Agents:**
  1. **NEVER merge distinct bodies/hosts into one genealogy card!** Per `docs/maps.md`, keep separate cards for **Maitre**, **Number Five**, **David**, **Dr. John V. Marsch (human anthropologist)**, and **Victor Trenchard / V.R.T. (half-aboriginal double)**, connecting them via `clone` and `substitution` / `disputed` edges!
  2. **NEVER declare Veil’s Hypothesis "100% proven fact" on every character:** Mark the Marsch -> V.R.T. replacement in the Sainte Anne hills as `inferred` (strongly converged by notebook handwriting shifts, interrogation slips, and the prisoner’s knowledge) while keeping Veil’s broader planetary claim about all of Sainte Croix / Aunt Jeannine / Maitre explicitly tagged `disputed` or `inferred`!
  3. **Do NOT forget the dream-link & structural echoes:** Both Number Five and Sandwalker experience dream-confusion across identities, and the Officer reviewing V.R.T.’s file is himself an unreliable colonial bureaucrat.

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening (Novella I)** | Childhood at Maison du Chien, Port-Mimizon | Exact street/house details (`666 Rue Saltimbanque` `*check*`), Maitre’s midnight laboratory/cloning experiments, Mr. Million, David, Phaedria’s play, Dr. Marsch’s visit to the house, Aunt Jeannine’s conversation about Veil’s Hypothesis |
| **2. Midpoint (Novella I Climax + Novella II)** | Number Five’s arrest/prison + Sandwalker’s walkabout | Exact circumstances of Maitre’s death & Number Five’s release/takeover; Sandwalker’s journey to the sacred cave, dream of Eastwind, meeting the Shadow Children, capture by the Marshmen, and imprisonment in the Pit of the Other Eye |
| **3. Climax (Novella II Ending + Novella III Field Notes)** | Lifting of the star-veil + Marsch’s Sainte Anne expedition | How the Shadow Children rescue Sandwalker and expose Sainte Anne to human ships; Marsch’s landing on Sainte Anne, meeting Trenchard and V.R.T., the cliff/wilderness incident where Marsch’s journal voice shifts |
| **4. Ending (Novella III Prison File)** | Interrogation tapes & Officer’s verdict | Exact final interrogation exchanges in the Sainte Croix prison, the Officer’s closing bureaucratic note/decision, and the unresolved mirror back to Novella I’s opening |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against the Orb/Tor paperback and Scribner’s edition of *The Fifth Head of Cerberus* on Google Books for: `"Port-Mimizon"`, `"Saltimbanque"`, `"Maison du Chien"`, `"Mr. Million"`, `"Veil's Hypothesis"`, `"Phaedria"`, `"Aunt Jeannine"`, `"Sandwalker"`, `"Eastwind"`, `"Shadow Children"`, `"Other Eye"`, `"Trenchard"`, `"V.R.T."`, `"Officer"`.
   - Check OverDrive / Macmillan (`us.macmillan.com`) / Open Library for Orb edition pagination and exact section headers inside *"V.R.T."* (Tape numbers, Notebook dates/entries, Officer memos).
2. **Authoritative secondary scholarship (for cross-checking puzzles & documenting `disputed` readings — never cite as primary narrative witness):**
   - **Michael Andre-Driussi**, *Gene Wolfe’s First Four Novels: Chapter Guide* (chapter/section breakdown of all three novellas).
   - **Peter Wright**, *Attending Daedalus: Gene Wolfe, Artifice and the Reader* (Liverpool University Press, 2003).
   - **Joan Gordon**, *Gene Wolfe* (Starmont Reader’s Guide, 1986 — classic structural analysis of *Fifth Head*).
   - **Marc Aramini**, *Between Light and Shadow* (Castalia House — extensive essay on *Fifth Head*).
   - **Robert Borski**, *The Long and the Short of It* & *Ultan’s Library* (`ultan.org.uk`) / *Alzabo Soup* episode transcripts on *Fifth Head*.
   - *Science Fiction Encyclopedia* (`https://sf-encyclopedia.com/entry/wolfe_gene`).
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, Bookey, SuperSummary, LitCharts, SparkNotes, SFFChronicles forum threads as primary evidence, and all unlicensed whole-text hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`fifth-head-twin-worlds`):** `>= 38` verified evidence rows across all 3 novellas (`fhc-01.json`, `fhc-02.json`, `fhc-03.json`).
- **Sheet 2 (`fifth-head-lineage`):** `>= 28` verified node/union/edge evidence rows separating `canonical`, `inferred`, and `disputed` identity claims.
- **Sheet 3 (`fifth-head-dossier`):** `>= 22` verified testimony propositions, carriers, witnesses, actions, and attributions.
- **Volume Plate (`the-fifth-head-of-cerberus`):** `>= 15` verified events spanning all 3 novellas.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `fifth-head-twin-worlds` | `land` (2-panel twin-world map) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | Paired geography of colonized Sainte Croix vs. wild aboriginal Sainte Anne |
| **Sheet 2** | `fifth-head-lineage` | `genealogy` (clones & doubles) | **`>= 40,861 B`** | `routes>=4, stops>=20, sources>=6` (+ `nodes>=24, houses>=4, edges>=11`) | Vertical cloning descent, twin split, and contested Marsch/V.R.T. substitution |
| **Sheet 3** | `fifth-head-dossier` | `diagram:testimony` | **`>= 23,148 B`** | `actions>=4` + all 5 layers, `sources>=4` | The Officer’s dossier: three textual carriers contesting Veil’s Hypothesis |
| **Volume Plate** | `the-fifth-head-of-cerberus` | Plate (`data/plates/`) | N/A | `>= 15` events across 3 novellas | Complete book evidence ledger |

---

### Sheet 1: `fifth-head-twin-worlds` — *The Fifth Head of Cerberus · Sainte Croix & Sainte Anne*

- **Visual Form:** `land` (`chart: "land"`, symmetrical twin-panel layout `"panels": { "x": [700] }`)
- **Benchmark Model Sheets (preview FIRST):** `solar-blue-green`, `treasure-island`, `red-rising-mercury`
- **Proposed Subtitle:** *Two sister planets across a narrow sky — one paved in brothels and prisons, the other haunted by shapeshifters*
- **Proposed Reader Question (`data/questions.json`):** *When Dr. Marsch sails back from Sainte Anne to Sainte Croix, is the man locked in the prison still John Marsch?*

#### The Picture & Why This Form
Cover the title: the sheet is split cleanly down the center (`x = 700`) into two mirrored sister landmasses — **Sainte Croix** on the left (French-colonial coastal city of **Port-Mimizon**, Saltimbanque district, Maison du Chien, the harbor, slave market, and security prison) and **Sainte Anne** on the right (wild landing shore, deep marshes, the Pit of the Other Eye, the sacred cave, Trenchard’s backcountry shack, and the Shadow Children’s nocturnal forest). Where Sainte Croix’s shores are surveyed and built-up, Sainte Anne’s shores fade into mist and unnamed wilderness (`solar-blue-green` technique!), with orbital shuttle passages (`break: true`) crossing the central seam!

#### Exact `1400×960` Composition Blueprint
| Zone | Box `(x, y, w, h)` | Contents & Visual Hierarchy |
| --- | --- | --- |
| **Left Panel — Sainte Croix (Novellas I & III)** | `14, 14, 686, 932` | Coastal bay of Port-Mimizon; inset/enlarged urban quarter along Rue Saltimbanque (`Maison du Chien`, harbor docks, slave market, Phaedria’s theatre/garden, the colonial prison/interrogation center, Maitre’s estate perimeter). |
| **Title Cartouche** | `34, 34, 300, 140` | Placed over open Sainte Croix sea. Explicit note: `"No compass or scale given in text — relative layout reconstructed from all three novellas; scales differ between panels."` |
| **Right Panel — Sainte Anne (Novellas II & III)** | `700, 14, 686, 932` | Unmapped interior fading off the eastern edge; coastal landing bay, Marshmen wetlands (`land.marshes`), **Pit of the Other Eye**, sacred hermit cave, Shadow Children nocturnal woods (`land.forests`), Trenchard’s outpost, and the wilderness cliff/trail where Marsch and V.R.T. vanish together. |

- **Color Discipline:** Four quiet colonial-archival tints (faded French-chart cream, sea-slate grey, marsh olive-sage, prison ash) + **ONE strong accent colour: cerberus-vermilion (`#B33A2B`)** reserved solely for identity-crossing sites (Maison du Chien cloning lab, Pit of the Other Eye, the Sainte Anne wilderness substitution point, and the Sainte Croix interrogation cell).
- **Multi-Part Volume Files (`"unit": "part"`):**
  - `fhc-01.json` (*Novella I: The Fifth Head of Cerberus*) — 3–4 routes (Number Five’s boyhood excursions, Dr. Marsch’s visit & aftermath, Number Five’s arrest/imprisonment/return to Maitre’s chair).
  - `fhc-02.json` (*Novella II: ‘A Story,’ by John V. Marsch*) — 3 routes (Sandwalker’s walkabout to cave & Shadow Children, Marshmen raid & Pit of the Other Eye, Eastwind’s parallel track & starship landing).
  - `fhc-03.json` (*Novella III: V.R.T.*) — 3 routes (Marsch’s Sainte Anne landing & Trenchard trek, V.R.T.’s backcountry path & boarding ship to Sainte Croix, the Officer’s prison dossier reconstruction).

#### What Must Be On It (`*check*` Before Drawing)
| Element | Panel | Verification Rule |
| --- | --- | --- |
| Port-Mimizon & Maison du Chien (`666 Rue Saltimbanque` `*check*`) | Left (Sainte Croix) | Major anchor; Number Five’s boyhood & Maitre’s laboratory |
| Port-Mimizon Slave Market & Harbor | Left | Where Number Five sees his own cloned face on sale (`*check*` locator) |
| Sainte Croix Security Prison & Interrogation Cell | Left | Holds both Number Five (Novella I) and the Marsch/V.R.T. prisoner (Novella III) |
| Phaedria’s playhouse / childhood excursion stops | Left | Verify exact stops of Number Five & David’s outings (`*check*`) |
| Sainte Anne Starport / Landing Coast | Right (Sainte Anne) | Both ancient first-landing site (Novella II) and Marsch’s arrival (Novella III) |
| Sacred Cave of the Hermit | Right | Where Sandwalker & Eastwind dream of each other (`*check*`) |
| Shadow Children Nocturnal Woods | Right | Alliance with Sandwalker; lifting of the concealing veil (`*check*`) |
| Marshmen Wetlands & Pit of the Other Eye | Right | Captivity & star-sacrifice site (`*check*`) |
| Trenchard’s Outpost & Wilderness Ridge | Right | Where Marsch meets Trenchard & V.R.T., and where Marsch’s notebook shifts (`*check*`) |

#### Hard `checkNewMap()` Floors for Sheet 1
- `dirBytes >= 74,602 B` (`p50` target `~125,000 B`), `routes >= 8` (target 9–10 across 3 novella files), `stops >= 40` (target 50+), `passages >= 18` (including `break: true` orbital links between planets), `relief >= 6`, `coastVertices >= 5`, `sources >= 5`, `weak = 0`.

---

### Sheet 2: `fifth-head-lineage` — *The Fifth Head of Cerberus · Clones, Twins & Stolen Skins*

- **Visual Form:** `genealogy` (`chart: "genealogy"`, generated via `tools/kit/tree.js`)
- **Benchmark Model Sheets (preview FIRST):** `dune-genealogy`, `solar-cycle-genealogy`, `dark-genealogy`
- **Proposed Subtitle:** *Cloned sons, separated twins and the disputed substitution behind Veil’s Hypothesis*

#### The Picture & Why This Form
Cover the title: four distinct vertical houses/bands stand side by side across generational rows (`bands`: *House of Maison du Chien [Clones]*, *Pre-Contact Sainte Anne [Twins & Shadow Children]*, *Trenchard & Aboriginal Lineage*, *Earth Anthropologists & Sainte Croix Officials*). In the left column, a stark vertical **cloning spine** (`kind: "clone"`) drops from the original Founder -> Maitre -> Number Five & David & unnamed cast-off slave clones — contrasting sharply with the right column’s dashed amber `substitution` (`certainty: "inferred"`) arc leaping from **Victor Trenchard (V.R.T.)** onto **Dr. John V. Marsch**!

#### Exact `1400×960` Composition & Key Nodes/Edges
- **Houses (`>= 4`):** `maison-du-chien` (Cloned line of Maitre), `sainte-anne-tribes` (Sandwalker / Eastwind / Marshmen / Shadow Children), `trenchard-abo` (Trenchard, aboriginal mother, V.R.T.), `earth-croix-state` (Dr. John V. Marsch, Aunt Jeannine, Phaedria, Mr. Million, Veil, the Security Officer).
- **Mandatory Epistemic Cards & Edges (target `24–32` nodes, `>= 3` unions, `>= 18` edges):**
  - Keep **Maitre**, **Number Five**, **David**, and **Clone Slaves of Port-Mimizon** as separate cards linked by `clone` edges (`certainty: "canonical"` / `"inferred"` per Novella I).
  - Keep **Dr. John V. Marsch (Earth Anthropologist)** and **Victor Trenchard / V.R.T.** as separate cards linked by a dashed `substitution` edge (`certainty: "inferred"`, citing exact notebook shift & interrogation slips).
  - Represent **Veil’s Hypothesis** (that Sainte Croix’s colonists including Aunt Jeannine / Maitre may themselves be aboriginal mimics) via an `annotation` (<40 words) + `disputed` overlay edge — NEVER as an unqualified `canonical` descent edge!
  - Include **4–6 lineage/investigation routes** (`routes >= 4`, `stops >= 20`) tracing: (1) The Cloning Cycle of Maison du Chien, (2) Sandwalker & Eastwind’s Dream-Split, (3) Marsch’s Descent into V.R.T.’s File, (4) Veil’s Hypothesis Suspects.
- **Hard Floors:** `dirBytes >= 40,861 B` (`p50` target `~55,000 B`), `routes >= 4`, `stops >= 20`, `sources >= 6`, `weak = 0`, `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`, `< 1` crossing per 10 nodes, `0` card overlaps (`platform.test.js` geometry rules).

---

### Sheet 3: `fifth-head-dossier` — *The Fifth Head of Cerberus · The Officer’s File & Veil’s Hypothesis*

- **Visual Form:** `diagram:testimony` (`chart: "diagram"`, `archetype: "testimony"`)
- **Benchmark Model Sheets (preview FIRST):** `sorcerers-house-testimony`, `name-of-the-rose-testimony`
- **Proposed Subtitle:** *Three textual carriers, five witnesses and the question nobody in Port-Mimizon will answer aloud*

#### Required `geography.spec` Layers & Floors
| Layer | Role | Hard Floor | Bespoke Content for *Fifth Head* |
| --- | --- | ---: | --- |
| `propositions` | Support | `>= 1` | 5–6 contested core claims: (1) *Sainte Anne aboriginals replaced the human colonists (Veil’s Hypothesis)*, (2) *Number Five is a genetic clone of Maitre*, (3) *The prisoner is V.R.T. impersonating Dr. Marsch*, (4) *The Shadow Children lifted the veil hiding Sainte Anne*, (5) *Aunt Jeannine knows the secret of Sainte Croix’s origin* |
| `carriers` | Support | `>= 1` | 4 physical/textual carriers: *Number Five’s Memoir*, *"'A Story,' by John V. Marsch"*, *Marsch’s Sainte Anne Field Notebooks*, *Sainte Croix Prison Interrogation Tapes & Officer’s Memos* |
| `witnesses` | Support | `>= 1` | 6–8 witnesses: Number Five, Aunt Jeannine, Maitre, Mr. Million, Sandwalker, Dr. John V. Marsch, V.R.T. (Prisoner), the Unnamed Security Officer |
| `actions` | **Core** | **`>= 4`** | **14–18** verified documentary actions (confessions, omissions, notebook handwriting breaks, tape interruptions, parricide confession, Officer redactions) with exact novella locators |
| `attributions` | Support | `>= 1` | 8–12 explicit attribution links separating *directly witnessed*, *hearsay/myth*, *deliberate impersonation*, and *bureaucratic misreading* |

- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~29,500 B`), `sources >= 4`, `weak = 0`, ALL 5 required layers populated.
- **Reject:** Treating the three novellas as unrelated short stories; collapsing Marsch’s genuine pre-substitution field notes and V.R.T.’s post-substitution prison tapes into one uniform witness voice.

---

### Volume Plate Specification (`the-fifth-head-of-cerberus`)
- **`focus`:** Three linked texts on two colony worlds examine cloning, mimicry, and whether an anthropologist in prison is still the man who sailed out.
- **`limit`:** Separates direct narrative events across all three novellas from inferred/disputed identity substitutions under Veil’s Hypothesis.
- **Contents:** `>= 15` events covering Novellas I, II, and III through the Officer’s final prison note; `>= 10` places across both planets; `>= 8` routes; `>= 10` links (`clone` / `kin` / `claim` / `bond`); `>= 5` verified primary/scholarship sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
# Phase 0 — Environment & Benchmark Preview
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/fifth-head-of-cerberus .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
/usr/bin/python3 tools/preview.py sorcerers-house-testimony --out .scratch/benchmarks/sorcerers-house-testimony

# Phase 2 — Deterministic Generation
node tools/generators/fifth-head-of-cerberus.js
node tools/generators/fifth-head-of-cerberus.js && git diff --stat

# Phase 3 — Mandatory 4-Round Render & Visual Inspection (VIEW EVERY PNG!)
for s in fifth-head-twin-worlds fifth-head-lineage fifth-head-dossier; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

# Phase 4 — Automated Depth, Geometry, Plate & Citation Gates
node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["fifth-head-twin-worlds","fifth-head-lineage","fifth-head-dossier"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
for s in fifth-head-twin-worlds fifth-head-lineage fifth-head-dossier; do node tools/review.js --spec data/$s/map.json; done
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/fifth-head-of-cerberus-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/fifth-head-of-cerberus.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/fifth-head-of-cerberus/evidence.md` completed pre-edit (`>= 95` verified primary rows covering all 3 novellas).
- [ ] `fifth-head-twin-worlds`, `fifth-head-lineage`, and `fifth-head-dossier` ALL pass `checkNewMap()` with `0` deficits and `0` blocked citations.
- [ ] Separate genealogy cards maintained for Maitre, Number Five, David, Dr. John V. Marsch, and V.R.T. — zero collapsed hosts; Veil’s Hypothesis explicitly marked `inferred`/`disputed`.
- [ ] `tools/review.js --spec` reports `0` `must` findings, `0` card overlaps, and `< 1` crossing per 10 nodes on `fifth-head-lineage`.
- [ ] `node tools/generators/fifth-head-of-cerberus.js` is byte-identical on repeat runs.
- [ ] All 3 sheets inspected across `>= 4` PNG render rounds (full + 4 quadrants + standalone reader) and documented in `.scratch/fifth-head-of-cerberus/report.md`.

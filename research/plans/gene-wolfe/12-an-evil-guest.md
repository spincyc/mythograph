# Gene Wolfe Plan 12 — *An Evil Guest* (2008)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *An Evil Guest* does not yet exist in Mythograph; build **Layer A** deliverables only inside your isolated worktree.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *An Evil Guest* (2008) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone noir / cosmic-horror / political science-fiction thriller |
| **Proposed Group ID / Work ID** | `an-evil-guest` / `an-evil-guest` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`diagram:faction-board` + `diagram:epistemic`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 85` verified rows in `.scratch/an-evil-guest/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books 2008 hardcover / 2009 paperback — indexed on Google Books & Macmillan/OverDrive) |
| **Hard Stop-Gate** | `diagram:faction-board` maps the tangled intelligence agencies, Broadway stage, Woldercan diplomacy & elder-god occult currents; `diagram:epistemic` strictly enforces `disputed` / `inferred` boundaries on the Chase/Reis identity puzzle and Margaret Briggs / Cassie Casey theories; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/an-evil-guest/evidence.md` & `.scratch/an-evil-guest/report.md`
- `research/gene-wolfe/an-evil-guest.md` — permanent scholarly dossier
- `data/evil-guest-factions/` — Sheet 1 (`diagram:faction-board`: `map.json`, `geography.json`, `evil-guest.json`)
- `data/evil-guest-identities/` — Sheet 2 (`diagram:epistemic`: `map.json`, `geography.json`, `evil-guest.json`)
- `tools/generators/an-evil-guest.js` — deterministic generator for both sheets
- `tests/an-evil-guest.test.js` — standalone `node:test` verification suite
- `patches/an-evil-guest-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any existing corpus group directory.

---

## 2. Bibliographic Authority, Genre Fusion & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *An Evil Guest*, New York: Tor Books, 2008 (ISBN `978-0-7653-2132-9`).
- **Paperback / ebook reprints:** Tor Books 2009 trade paperback / ebook. Verify exact chapter numbers/titles and every proper name against one edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Blending 1930s-flavored Broadway noir, near-future interplanetary espionage, and H. P. Lovecraft’s cosmic horror, *An Evil Guest* follows struggling stage actress **Cassie (Cassiopeia) Casey**, academic wizard/investigator **Dr. Gideon Chase** (summoned by the President of the United States to solve an intractable security crisis), and elusive billionaire **Bill Reis**, former US ambassador to the inhabited alien planet **Woldercan**. Caught among competing corrupt federal intelligence agencies, mobsters, alien emissaries, shapeshifters/werewolves, and a sunken Pacific elder entity echoing Cthulhu, Cassie finds herself drafted as bait and pawn in a conspiracy where almost nobody is who they claim to be!
- **Wolfean Traps That Break Weaker Agents:**
  1. **NEVER declare fan-favorite identity theories as flat `canonical` facts!** *An Evil Guest* is famous among Wolfe scholars (see Adam Roberts’s *Strange Horizons* review and Marc Aramini’s analyses) for genuinely contested identity puzzles — specifically: (a) the exact relationship/identity between **Gideon Chase** and **Bill Reis** (shapeshifter / duplicate / rival), (b) whether **Margaret Briggs** is a transformed/returned **Cassie Casey** from Woldercan (`inferred` / `disputed`!), and (c) who **Sharon Bench** and **Rian Reis** truly are. Your `diagram:epistemic` sheet exists precisely to map what the text states openly (`canonical`), what converging clues suggest (`inferred`), what remains genuinely unresolved (`disputed`), and what agencies feed Cassie as cover (`false-belief`)!
  2. **Do NOT drop the Woldercan / Pacific Ocean cosmic-horror axis:** The novel moves from Manhattan’s Broadway theaters and federal interrogation rooms out to oceanic/Woldercan stakes involving an ancient sleeping evil beneath the sea (`*check*` exact names of the sunken entity, agencies, and Woldercan creatures in primary text!).
  3. **Verify every agency acronym and minor character directly in primary text:** Never invent CIA/FBI labels where Wolfe uses specific future American agencies or private syndicates.

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Presidential summons, Broadway & Cassie’s recruitment | The President summoning **Gideon Chase** to locate **Bill Reis** (ex-ambassador to **Woldercan**); **Cassie Casey** on Broadway and how she is pulled into Reis’s/Chase’s orbit |
| **2. Midpoint** | Federal agencies, kidnappings, Woldercan intrigue & shapeshifters | Competing federal agents, **Rian Reis**, **Sharon Bench**, **Margaret Briggs**, magic/occult rules Gideon Chase invokes, and escalating violence around Cassie |
| **3. Climax** | The ocean / island / Woldercan convergence & the “evil guest” | Exact confrontation with the Lovecraftian sea/alien threat (`*check*` exact setting, ritual/weapon & who survives in primary text!) |
| **4. Ending** | Aftermath, switched identities & final ambiguity | Exact final fates of **Cassie Casey**, **Gideon Chase**, **Bill Reis**, and **Margaret Briggs**, preserving Wolfe’s deliberate closing ambiguity |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Google Books (*An Evil Guest*, Tor 2008) searching: `"Cassie Casey"`, `"Gideon Chase"`, `"Bill Reis"`, `"Woldercan"`, `"Rian"`, `"Sharon Bench"`, `"Margaret Briggs"`, `"President"`, `"werewolf"`, `"Broadway"`, `"Miskatonic"` / `"university"`, `"guest"`.
   - Also check Macmillan/Tor official book page (`us.macmillan.com`) for verified publisher excerpt & bibliographic details.
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - **Adam Roberts**, *Strange Horizons* review of *An Evil Guest* (`strangehorizons.com/wordpress/non-fiction/reviews/an-evil-guest-by-gene-wolfe/`); *Kirkus Reviews* (2008); *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`); **Marc Aramini**, *Between Light and Shadow*; *The Gene Wolfe Literary Podcast* / *Alzabo Soup*.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, personal blogs (never cite blogspot in sheets/plates!), SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`evil-guest-factions` diagram:faction-board):** Central hub (**Cassie Casey / The Woldercan Crisis** with `>= 4` facets), `>= 4` zones (*Washington & Federal Agencies*, *Broadway & Noir Underworld*, *Bill Reis & Woldercan Diplomacy*, *Occult / Sunken Cosmic Threat*), `>= 14` directed faction edges across `>= 4` edge types, and `>= 4` ledgers.
- **Sheet 2 (`evil-guest-identities` diagram:epistemic):** `>= 10` entities/identities, `>= 4` epistemic containers (*Open Broadway & Diplomatic Record*, *Classified Agency Files*, *Shapeshifter / Occult Reality*, *Contested Reader Theories*), `>= 8` knowledge/identity transfers, `>= 3` tiers, and `>= 3` boundary keys.
- **Volume Plate (`an-evil-guest`):** `>= 16` verified events spanning the Presidential summons through the climax and final identity coda.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `evil-guest-factions` | `diagram:faction-board` | **`>= 23,148 B`** | `sources>=4` + `edges`, `edgeTypes`, `hub.facets`, `zones`, `ledgers` | Who is manipulating Cassie Casey across Washington agencies, Broadway, Woldercan diplomacy, and cosmic-horror forces |
| **Sheet 2** | `evil-guest-identities` | `diagram:epistemic` | **`>= 23,148 B`** | `sources>=4` + `entities`, `containers`, `transfers`, `tiers`, `key.boundaries` | Separates explicit plot facts from cover stories, shapeshifter clues, and genuinely disputed identity hypotheses |
| **Volume Plate** | `an-evil-guest` | Plate (`data/plates/`) | N/A | `>= 16` events Summons -> Coda | Compact verified evidence ledger |

---

### Sheet 1: `evil-guest-factions` — *An Evil Guest · Agencies, Woldercan & the Deep*

- **Visual Form:** `diagram:faction-board` (`chart: "diagram"`, `archetype: "faction-board"`)
- **Benchmark Model Sheets (preview FIRST):** `dune-factions`, `asoiaf-factions`, `first-law-factions`
- **Dominant 5-Second Visual Idea:** Four competing power zones pulling **Cassie Casey** in opposite directions — Washington intelligence, Broadway/noir fixers, Bill Reis’s Woldercan empire, and the waking abyssal threat — with **Gideon Chase** operating across every zone boundary!
- **Color Discipline:** Noir charcoal-slate, theater-poster cream, and deep abyssal teal + **ONE strong accent colour: warning vermilion (`#B8332A`)** strictly for betrayal, covert coercion, and eldritch incursion edges!
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, `edges >= 12` (well above `>= 4` core floor), `edgeTypes >= 4`, `hub.facets >= 4`, `zones >= 4`, `ledgers >= 3`, zero edge-card piercings or clipped text.

---

### Sheet 2: `evil-guest-identities` — *An Evil Guest · Masks, Shapeshifters & Disputed Doubles*

- **Visual Form:** `diagram:epistemic` (`chart: "diagram"`, `archetype: "epistemic"`)
- **Benchmark Model Sheets (preview FIRST):** `solar-cycle-epistemic`, `piranesi-epistemic`, `hyperion-epistemic`
- **Dominant 5-Second Visual Idea:** Layered epistemic tiers showing how characters pass across four knowledge boundaries — from what Cassie believes onstage, to classified federal files, to Woldercan occult/shapeshifter clues, to contested reader identifications (Chase/Reis; Cassie/Margaret Briggs) explicitly marked `disputed`!
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, ALL five required `epistemic` layers richly populated (`entities >= 10`, `containers >= 4`, `transfers >= 8`, `tiers >= 3`, `key.boundaries >= 3`), `0` blocked citations.

---

### Volume Plate Specification (`an-evil-guest`)
- **`focus`:** Broadway actress Cassie Casey is caught between academic wizard Gideon Chase, ex-Woldercan ambassador Bill Reis, federal intelligence agencies, and an awakening cosmic threat.
- **`limit`:** Preserves Wolfe’s intentional genre-noir opacity by tagging contested character-identity theories (`Chase/Reis`, `Cassie/Margaret Briggs`) strictly as `disputed` or `inferred`.
- **Contents:** `>= 16` events, `>= 10` places, `>= 6` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/an-evil-guest .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py dune-factions --out .scratch/benchmarks/dune-factions
/usr/bin/python3 tools/preview.py solar-cycle-epistemic --out .scratch/benchmarks/solar-cycle-epistemic

node tools/generators/an-evil-guest.js
node tools/generators/an-evil-guest.js && git diff --stat

for s in evil-guest-factions evil-guest-identities; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["evil-guest-factions","evil-guest-identities"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/evil-guest-factions/map.json
node tools/review.js --spec data/evil-guest-identities/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/an-evil-guest-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/an-evil-guest.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/an-evil-guest/evidence.md` completed pre-edit (`>= 85` verified primary rows covering Broadway, Washington, Woldercan, and oceanic climax).
- [ ] Contested identity hypotheses (`Gideon Chase` / `Bill Reis`; `Cassie Casey` / `Margaret Briggs`) strictly tagged `disputed` or `inferred`, NEVER asserted as flat explicit canon.
- [ ] `evil-guest-factions` (`diagram:faction-board`) and `evil-guest-identities` (`diagram:epistemic`) pass `checkNewMap()`, `review.js --spec`, and `tests/an-evil-guest.test.js` with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/an-evil-guest/report.md`.

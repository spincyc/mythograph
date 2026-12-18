# Gene Wolfe Plan 15 — *A Borrowed Man* (2015) [*Borrowed Man* #1]

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *A Borrowed Man* is the first of Gene Wolfe’s two **Ern A. Smithe** reclone-detective novels (paired with posthumous sequel [Plan 16 — *Interlibrary Loan*](16-interlibrary-loan.md)). Both plans share the unified shelf identity `group: "borrowed-man"` (title `"Borrowed Man"`), while every sheet ID and file path here is **100% isolated** (`borrowed-man-*`) for conflict-free parallel execution!

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *A Borrowed Man* (2015) — *Borrowed Man* Book 1 |
| **Author** | Gene Wolfe |
| **Series Status** | First of two *Borrowed Man* science-fiction noir detective novels |
| **Proposed Group ID / Work ID** | `borrowed-man` *(shared duology shelf)* / `a-borrowed-man` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`diagram:epistemic` + `land`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 85` verified rows in `.scratch/a-borrowed-man/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books, October 2015 hardcover; Google Books indexed `id=Q_-5BwAAQBAJ` + Macmillan/Tor official excerpt) |
| **Hard Stop-Gate** | `diagram:epistemic` cleanly separates **E. A. Smithe**’s reclone memory, the deceased original author’s *Murder on Mars*, Coldbrook family secrets & surveillance/listening devices; `land` maps the 22nd-century regional pursuit from **Springbrook Public Library** through the Coldbrook estate, **Delphi**, hangar, and chase sites; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/a-borrowed-man/evidence.md` & `.scratch/a-borrowed-man/report.md`
- `research/gene-wolfe/a-borrowed-man.md` — permanent scholarly dossier
- `data/borrowed-man-clues/` — Sheet 1 (`diagram:epistemic`: `map.json`, `geography.json`, `borrowed-01.json`)
- `data/borrowed-man-pursuit/` — Sheet 2 (`land`: `map.json`, `geography.json`, `borrowed-01.json`)
- `tools/generators/a-borrowed-man.js` — deterministic generator for both sheets
- `tests/a-borrowed-man.test.js` — standalone `node:test` verification suite
- `patches/a-borrowed-man-commissioning.json` — structured coordinator registration payload (`group: "borrowed-man"`, non-overlapping sheet IDs `borrowed-man-*`)

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any `interlibrary-loan-*` directory.

---

## 2. Bibliographic Authority, Reclone Noir & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *A Borrowed Man*, New York: Tor Books, October 2015 (ISBN `978-0-7653-7965-8`; Google Books indexed preview `id=Q_-5BwAAQBAJ`).
- **Paperback / ebook reprints:** Tor Books 2016 trade paperback / ebook. Verify exact chapter count, library name, and spellings against one edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** In a diminished twenty-second-century America, public libraries lend not only books but **reclones** — living clones imprinted with the memories and personalities of deceased authors, legally treated as property who face termination/burning if nobody checks them out. Narrator **E. A. Smithe** (Ern A. Smithe), reclone of a minor twentieth-century mystery writer, lives on a shelf at **Springbrook Public Library** until wealthy **Colette Coldbrook** checks him out: the only item left in her missing father’s locked safe is an old copy of the original Smithe’s novel ***Murder on Mars***, and Colette believes its secret is tied to both her father’s disappearance and the recent murder of her brother **Conrad Coldbrook**. Drawing on hard-boiled instincts from a life he never personally lived, Smithe navigates hovercabs, flitters, lift tubes, listening devices, emeralds, rival family/criminal figures (**Arabella**, **Georges and Mahala**, **Fish**, **Chick**), and mortal danger — discovering not only who killed Conrad and what the safe hid, but how a “borrowed” property-man can claim authorship of his own story!
- **Shared Series Styling Rule (MUST Match Plan 16 — *Interlibrary Loan*):** Use the exact reclone-catalog visual grammar (**Library Call-Number / Spine-Tag typography**, crisp noir slate + **library check-out stamp crimson `#A82D26`**) so *A Borrowed Man* and *Interlibrary Loan* hang together seamlessly on the `"Borrowed Man"` shelf!
- **Wolfean Traps That Break Weaker Agents:**
  1. **Verify exact library name & transfer chain!** Plan 15 opens at **Springbrook Public Library** (`*check*` exact library name in Ch. 1 of *A Borrowed Man* vs. **Spice Grove** in *Interlibrary Loan*!).
  2. **Separate Reclone Smithe’s lived memory from Original Author Smithe’s imprinted memory and *Murder on Mars*’s fictional text:** That triple-layer memory problem — what the original author knew, what his novel contains, and what the reclone deduces live in the 22nd century — is the intellectual spine of `borrowed-man-clues` (`diagram:epistemic`)!
  3. **Do NOT stop before the late-book betrayals & final authorship frame:** Verify who planted the listening devices, what role the **emeralds**, **Arabella**, **Georges & Mahala**, **Fish**, and **Colette** herself play in the climax, and how Smithe ends by writing the very manuscript we are reading!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Springbrook Public Library & Colette’s checkout | Reclone rules (checkout vs. termination); **Colette Coldbrook** checking out **E. A. Smithe**; the missing father’s safe holding only ***Murder on Mars***; murder of **Conrad Coldbrook** |
| **2. Midpoint** | Coldbrook estate, surveillance, kafe & Delphi clues | Visiting Coldbrook premises; encounters with **Arabella**, **Georges and Mahala**, **Fish**, **Chick**; **listening devices**, **emeralds**, hovercab/flitter escapes, and decoding the ***Murder on Mars*** link (`*check*` exact chapters in `id=Q_-5BwAAQBAJ`!) |
| **3. Climax** | Hangar / showdown, betrayals & unmasking | Exact confrontation revealing who killed **Conrad Coldbrook**, what became of Colette’s father, and the lethal trap set for Smithe (`*check*` exact villain & resolution in primary text!) |
| **4. Ending** | Survival, legal status & writing the book | How Smithe escapes termination/destruction, rewards/fates of sidekicks & Colette, and Smithe’s final decision to write *A Borrowed Man* itself |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` directly against Google Books `id=Q_-5BwAAQBAJ` (*A Borrowed Man*, Tor 2015) probing: `"Springbrook"`, `"Colette Coldbrook"`, `"Conrad"`, `"Murder on Mars"`, `"Arabella"`, `"Georges"`, `"Mahala"`, `"Fish"`, `"Delphi"`, `"emeralds"`, `"listening devices"`, `"hangar"`, `"flitter"`, `"reclone"`.
   - Also check Macmillan/Tor official book page (`us.macmillan.com`) for official opening chapters and bibliographic details.
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - *Kirkus Reviews* (2015), *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`), *Reactor / Tor.com* reviews (`reactormag.com`), *Los Angeles Review of Books*, *Alzabo Soup* & *The Gene Wolfe Literary Podcast*.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`borrowed-man-clues` diagram:epistemic):** `>= 10` entities/clues (Reclone Smithe, Original Smithe, *Murder on Mars*, the Safe, Emeralds, Listening Devices, Colette, Conrad, Arabella, Georges & Mahala, Fish), `>= 4` epistemic containers (*Library Reclone Archive*, *Coldbrook Family Cover Stories*, *Surveillance & Criminal Conspiracy*, *Decoded Truth & Smithe’s Manuscript*), `>= 8` knowledge transfers, `>= 3` tiers, and `>= 3` boundary keys.
- **Sheet 2 (`borrowed-man-pursuit` land):** `>= 40` verified 22nd-century locations (Springbrook Public Library, Coldbrook estate, kafe, Delphi, hotel/safe houses, hangar, transit/flitter corridors) + 8–10 routes (`>= 42` stops).
- **Volume Plate (`a-borrowed-man`):** `>= 16` verified events spanning Colette’s library checkout through the climax and Smithe writing his own book.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `borrowed-man-clues` | `diagram:epistemic` | **`>= 23,148 B`** | `sources>=4` + `entities`, `containers`, `transfers`, `tiers`, `key.boundaries` | Maps the triple-layer detective puzzle: imprinted author memory, *Murder on Mars* clues, Coldbrook lies, and live surveillance |
| **Sheet 2** | `borrowed-man-pursuit` | `land` (22nd-century noir regional map) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | Tracks Smithe’s checkout journey, hovercab/flitter chases, safe houses, and hangar climax across diminished 22nd-century America |
| **Volume Plate** | `a-borrowed-man` | Plate (`data/plates/`) | N/A | `>= 16` events Checkout -> Manuscript | Compact verified evidence ledger |

---

### Sheet 1: `borrowed-man-clues` — *A Borrowed Man · Imprinted Memory, Safe & Surveillance*

- **Visual Form:** `diagram:epistemic` (`chart: "diagram"`, `archetype: "epistemic"`)
- **Benchmark Model Sheets (preview FIRST):** `solar-cycle-epistemic`, `piranesi-epistemic`, `hyperion-epistemic`
- **Dominant 5-Second Visual Idea:** A crisp library-catalog & detective evidence matrix showing how a “borrowed” mind bridges four knowledge tiers — **Original Author’s Memory** -> ***Murder on Mars* Text** -> **Coldbrook Cover Stories & Bugs** -> **Uncovered Murder Conspiracy**!
- **Color Discipline:** Library index-card cream, noir charcoal-slate, and cool archival steel + **ONE strong accent colour: library checkout-stamp crimson (`#A82D26`)** reserved strictly for termination threats, listening-device leaks, and verified murder revelations!
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, ALL five required `epistemic` layers richly populated (`entities >= 10`, `containers >= 4`, `transfers >= 8`, `tiers >= 3`, `key.boundaries >= 3`), `0` blocked citations.

---

### Sheet 2: `borrowed-man-pursuit` — *A Borrowed Man · Springbrook, Coldbrook & the Chase*

- **Visual Form:** `land` (`chart: "land"`, stylized 22nd-century noir highway/flitter-corridor map generated via `tools/generators/a-borrowed-man.js` with clean urban-to-rural spatial relief and inset callout for **Springbrook Public Library**’s reclone shelves!)
- **Benchmark Model Sheets (preview FIRST):** `vineland`, `twin-peaks`, `the-wire`
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~125,000 B`), `routes >= 8`, `stops >= 40`, `passages >= 18`, `relief >= 6`, `sources >= 5`, `weak = 0`.

---

### Volume Plate Specification (`a-borrowed-man`)
- **`focus`:** Checked out of Springbrook Public Library by Colette Coldbrook, mystery-writer reclone E. A. Smithe investigates her brother’s murder and a secret buried in his original self’s novel *Murder on Mars*.
- **`limit`:** Separates imprinted author memories and fictional clues in *Murder on Mars* from live 22nd-century witness testimony and surveillance revelations.
- **Contents:** `>= 16` events, `>= 12` places, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/a-borrowed-man .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py piranesi-epistemic --out .scratch/benchmarks/piranesi-epistemic
/usr/bin/python3 tools/preview.py twin-peaks --out .scratch/benchmarks/twin-peaks

node tools/generators/a-borrowed-man.js
node tools/generators/a-borrowed-man.js && git diff --stat

for s in borrowed-man-clues borrowed-man-pursuit; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["borrowed-man-clues","borrowed-man-pursuit"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/borrowed-man-clues/map.json
node tools/review.js --spec data/borrowed-man-pursuit/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/a-borrowed-man-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/a-borrowed-man.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/a-borrowed-man/evidence.md` completed pre-edit (`>= 85` verified rows grounded in `id=Q_-5BwAAQBAJ` / verified Tor edition).
- [ ] Reclone-catalog styling and nomenclature align seamlessly with Plan 16 (*Interlibrary Loan*) on shared shelf `group: "borrowed-man"`.
- [ ] `borrowed-man-clues` (`diagram:epistemic`) and `borrowed-man-pursuit` (`land`) pass `checkNewMap()`, `review.js --spec`, and `tests/a-borrowed-man.test.js` with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/a-borrowed-man/report.md`.

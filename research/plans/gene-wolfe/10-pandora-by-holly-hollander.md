# Gene Wolfe Plan 10 — *Pandora, by Holly Hollander* (1990)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Pandora, by Holly Hollander* does not yet exist in Mythograph; build **Layer A** deliverables only inside your isolated worktree.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Pandora, by Holly Hollander* (1990) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone mystery / domestic-suburban puzzle novel (Wolfe’s second novel of 1990) |
| **Proposed Group ID / Work ID** | `pandora-hollander` / `pandora-by-holly-hollander` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`diagram:testimony` + `timeline:clock`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 80` verified rows in `.scratch/pandora-hollander/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor Books 1990 hardcover / Orb paperback — verify via Google Books snippets & OverDrive/library catalog) |
| **Hard Stop-Gate** | `diagram:testimony` strictly separates teen narrator Holly’s biased observations, criminologist **Aladdin Blue**’s mythic/deductive readings, and disputed family motives; `timeline:clock` tracks the exact hours/days around the Barton summer fair & Pandora box murder; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/pandora-hollander/evidence.md` & `.scratch/pandora-hollander/report.md`
- `research/gene-wolfe/pandora-by-holly-hollander.md` — permanent scholarly dossier
- `data/pandora-testimony/` — Sheet 1 (`diagram:testimony`: `map.json`, `geography.json`, `pandora.json`)
- `data/pandora-clock/` — Sheet 2 (`timeline:clock`: `map.json`, `geography.json`, `pandora.json`)
- `tools/generators/pandora-hollander.js` — deterministic generator for both sheets
- `tests/pandora-hollander.test.js` — standalone `node:test` verification suite
- `patches/pandora-hollander-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any existing corpus group directory.

---

## 2. Bibliographic Authority, Mystery Mechanics & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *Pandora, by Holly Hollander*, New York: Tor Books, 1990 (ISBN `0-312-85026-3`).
- **Note on exact title punctuation:** Always preserve the comma and casing **“Pandora, by Holly Hollander”** — the title itself signals the first-person manuscript frame written by its precocious teenage narrator!

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Narrator **Holly H. Hollander** is the sharp, fiercely opinionated teenage daughter of **Harry Hollander** (manager of the family-founded **Hollander Safe & Lock Company**) and her glamorous mother **Elaine Hollander**, whom Holly resents, living in **Barton, Illinois** (a prosperous small town outside Chicago). Charged with arranging a centerpiece event for Barton’s summer fair, Elaine brings home a heavy, locked antique chest labeled **PANDORA**, planning a public lock-picking / opening spectacle. Instead, opening/tampering with the box triggers a murder that turns Barton’s polite suburban society inside out, summoning eccentric detective/criminologist **Aladdin Blue** — who insists on reading the crime through the eternal cyclical structure of the Pandora myth — alongside suspects and family figures including **Larry Lief**, **Uncle Herbert**, business rivals, and Elaine herself.
- **Wolfean Traps That Break Weaker Agents:**
  1. **NEVER guess the victim, murder method, or culprit!** Verify directly in the primary text via Google Books snippets: who exactly dies when/around the Pandora box, how the mechanism works (bomb/booby-trap/lock mechanism `*check*` exact method!), who built or planted it, and what **Aladdin Blue** concludes vs. what **Holly** actually notices or suppresses!
  2. **Holly’s teen bias IS an unreliable-narrator filter:** Holly openly dislikes Elaine and idealizes/defends certain adults while misreading adult financial, romantic, and corporate motives around **Hollander Safe & Lock Company**. That is why **`diagram:testimony`** (not a generic town map) is the primary sheet!
  3. **Respect the mythic frame without over-allegorizing:** Aladdin Blue’s explicit lectures on the myth of Pandora (*what escapes the box vs. what stays inside — Hope / Elpis*) provide an internal interpretive layer inside the novel itself; show it as Blue’s explicit interpretive claim, separate from physical forensic facts!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Barton, Illinois & the arrival of the PANDORA box | **Holly**, **Harry**, and **Elaine Hollander**; **Hollander Safe & Lock Company**; Elaine acquiring the heavy locked antique chest labeled `PANDORA` for the Barton summer fair |
| **2. Midpoint** | The summer fair, the box opened & the murder | Exact sequence of who handles the box before the fair, who dies and how (`*check*` exact victim & physical mechanism), initial police response vs. arrival of **Aladdin Blue** |
| **3. Climax** | Investigation, suspects & Aladdin Blue’s Pandora reading | Exact roles of **Larry Lief**, **Uncle Herbert**, Elaine, Harry, and town/company witnesses (`*check*` every alibi, lock clue & red herring in primary text!) |
| **4. Ending** | Unmasking, aftermath & Holly’s closing manuscript frame | Exact resolution of the murder, what remains inside the “box,” and how Holly’s final reflections alter our view of her earlier judgments |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Google Books (*Pandora, by Holly Hollander*, Tor 1990) searching: `"Holly"`, `"Hollander Safe"`, `"Barton"`, `"Elaine"`, `"Aladdin Blue"`, `"Larry Lief"`, `"Uncle Herbert"`, `"PANDORA"`, `"fair"`, `"lock"`, `"Hope"`, `"murder"`.
   - Verify exact chapter numbers/titles, all witness names, forensic lock/box clues, and exact final solution. If reading access prevents confirming the closing chapter’s unmasking verbatim, invoke **Track C** transparently rather than guessing!
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - *Kirkus Reviews* (1990 review of *Pandora, by Holly Hollander*), *Science Fiction Encyclopedia* (`sf-encyclopedia.com/entry/wolfe_gene`), *Ultan’s Library* (`ultan.org.uk`), *Alzabo Soup* / *The Gene Wolfe Literary Podcast* coverage.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`pandora-testimony` diagram:testimony):** `>= 10` propositions (alibi, box-rigging, motive, culprit, mythic meaning), `>= 6` witnesses (Holly, Harry, Elaine, Aladdin Blue, Larry Lief, Uncle Herbert / police), `>= 8` carriers (the PANDORA box, locks/keys, fair program, Holly’s manuscript, police reports), `>= 10` actions, and `>= 14` attributed testimony claims.
- **Sheet 2 (`pandora-clock` timeline:clock):** `>= 32` time-anchored events across the days and critical fair-day hours from Elaine bringing the box home through the fair opening, murder, interrogation rounds, and final unmasking.
- **Volume Plate (`pandora-by-holly-hollander`):** `>= 16` verified events spanning the box’s arrival through Holly’s closing reflection.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `pandora-testimony` | `diagram:testimony` | **`>= 23,148 B`** | `sources>=4` + `actions`, `propositions`, `carriers`, `witnesses`, `attributions` | Who saw what around the locked box — separating forensic lock clues, Holly’s teen resentment, and Aladdin Blue’s mythic deduction |
| **Sheet 2** | `pandora-clock` | `timeline:clock` | **`>= 53,907 B`** | `events>=28, tracks>=3, links>=4, routes>=5 or stops>=40, sources>=6` | Tight fair-week / murder-day alibi clock showing every suspect’s window of access to the PANDORA chest |
| **Volume Plate** | `pandora-by-holly-hollander` | Plate (`data/plates/`) | N/A | `>= 16` events Arrival -> Resolution | Compact verified evidence ledger |

---

### Sheet 1: `pandora-testimony` — *Pandora · Witnesses, Alibis & the Locked Box*

- **Visual Form:** `diagram:testimony` (`chart: "diagram"`, `archetype: "testimony"`)
- **Benchmark Model Sheets (preview FIRST):** `sorcerers-house-testimony`, `name-of-the-rose-testimony`, `udolpho-testimony`
- **Dominant 5-Second Visual Idea:** A classic fair-play mystery testimony matrix centered on the locked **PANDORA** chest — every character’s account aligned against physical lock/access evidence and **Aladdin Blue**’s mythic synthesis!
- **Color Discipline:** Crisp brass-and-ledger parchment (evoking Hollander Safe & Lock blueprints) + **ONE strong accent colour: crimson-amber (`#B53726`)** strictly marking contradicted alibis and proven tampering with the box!
- **Hard Floors:** `dirBytes >= 23,148 B` (`p50` target `~34,000 B`), `sources >= 4`, ALL five required `testimony` layers populated richly (`actions >= 8`, `propositions >= 8`, `carriers >= 5`, `witnesses >= 6`, `attributions >= 12`), `0` blocked citations.

---

### Sheet 2: `pandora-clock` — *Pandora · Fair Week & the Chain of Custody*

- **Visual Form:** `timeline:clock` (`chart: "timeline"`, `archetype: "clock"`, radial/banded alibi clock!)
- **Benchmark Model Sheets (preview FIRST):** `name-of-the-rose-clock`, `ulysses-clock`, `sorcerers-house-clock`
- **Tracks (`>= 4` tracks):**
  1. **The PANDORA Box (Chain of Custody)** — acquisition, home storage, transport to Barton fairgrounds, tampering window, fatal opening
  2. **Holly & the Hollander Household** — Holly’s movements, Harry’s company pressures, Elaine’s fair preparations
  3. **Suspects & Barton Society** — Larry Lief, Uncle Herbert, and secondary townsfolk/lock-company figures
  4. **Aladdin Blue’s Investigation** — crime-scene inspections, interviews, Pandora-myth thesis, and unmasking
- **Mandatory `geography.chronology`:** Document exact day/hour precision around the Barton summer fair and clearly distinguish verified clock times from relative chapter sequence.
- **Hard Floors:** `dirBytes >= 53,907 B`, `events >= 28` (target `32–38`), `tracks >= 3` (target `4`), `links >= 4` (target `8–12`), (`routes >= 5` OR `stops >= 40`), `sources >= 6`, `weak = 0`.

---

### Volume Plate Specification (`pandora-by-holly-hollander`)
- **`focus`:** When an antique locked chest labeled PANDORA brings murder to the Barton, Illinois summer fair, teenage narrator Holly Hollander records detective Aladdin Blue’s investigation.
- **`limit`:** Distinguishes Holly’s partisan teenage narration from physical lock-and-key custody facts and Aladdin Blue’s mythic framing of the crime.
- **Contents:** `>= 16` events, `>= 10` Barton places, `>= 6` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/pandora-hollander .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py sorcerers-house-testimony --out .scratch/benchmarks/sorcerers-house-testimony
/usr/bin/python3 tools/preview.py name-of-the-rose-clock --out .scratch/benchmarks/name-of-the-rose-clock

node tools/generators/pandora-hollander.js
node tools/generators/pandora-hollander.js && git diff --stat

for s in pandora-testimony pandora-clock; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["pandora-testimony","pandora-clock"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/pandora-testimony/map.json
node tools/review.js --spec data/pandora-clock/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/pandora-hollander-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/pandora-hollander.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/pandora-hollander/evidence.md` completed pre-edit (`>= 80` verified rows; exact victim, box mechanism, and culprit verified in primary text or honest Track C ceiling documented).
- [ ] Exact title punctuation *Pandora, by Holly Hollander* preserved everywhere.
- [ ] `pandora-testimony` (`diagram:testimony`) and `pandora-clock` (`timeline:clock`) pass `checkNewMap()`, `review.js --spec`, and `tests/pandora-hollander.test.js` with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/pandora-hollander/report.md`.

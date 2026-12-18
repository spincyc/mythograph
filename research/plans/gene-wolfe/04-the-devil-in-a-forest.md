# Gene Wolfe Plan 04 — *The Devil in a Forest* (1976)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *The Devil in a Forest* wears the disguise of a short medieval YA/historical adventure, yet hides Wolfe’s classic machinery: an unlettered narrator’s blind spots, pagan survivals beneath Christian village ritual, criminal trickery layered over genuine miracle, and a late retrospective shift thirty years after the events.

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *The Devil in a Forest* (1976) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone medieval historical / dark-fantasy novel |
| **Proposed Group ID / Work ID** | `devil-in-a-forest` / `the-devil-in-a-forest` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`land` + `diagram:testimony`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 60` verified rows in `.scratch/devil-in-a-forest/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Follett 1976 hardcover; Ace / Tor / Orb reprints; Google Books snippets + OverDrive + Andre-Driussi chapter guide) |
| **Hard Stop-Gate** | Both sheets pass `checkNewMap()`, `tools/review.js --spec`, 4 visual inspection rounds, and `tests/devil-in-a-forest.test.js` with `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/devil-in-a-forest/evidence.md` & `.scratch/devil-in-a-forest/report.md`
- `research/gene-wolfe/the-devil-in-a-forest.md` — permanent scholarly dossier
- `data/devil-in-a-forest/` — Sheet 1 (`land`: `map.json`, `geography.json`, `dif-01.json`)
- `data/devil-in-a-forest-testimony/` — Sheet 2 (`diagram:testimony`: `map.json`, `geography.json`, `dif-01.json`)
- `tools/generators/devil-in-a-forest.js` — deterministic generator for both sheets
- `tests/devil-in-a-forest.test.js` — standalone `node:test` verification suite
- `patches/devil-in-a-forest-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`.

---

## 2. Bibliographic Authority, Structure & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *The Devil in a Forest*, Chicago: Follett Publishing Company, 1976 (jacket by David Palladini).
- **Modern reprints:** Ace Books (1977), Tor/Orb Books (1990s/2000s trade paperback). Cite exact chapter numbers & pages from your verified edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Young **Mark**, an unlettered apprentice to weaver **Master Gloin** in an isolated medieval village encircled by primeval woodland, is caught between the village’s Christian elders (the **Abbé**, innkeeper’s father & daughter **Josselin**, smith **Cope**), the charismatic outlaw **Wat** (who recruits Mark and hides in the woods), and **Mother Cloot** (an eerie woman up on the mountain near **Miles Cross** stone, rumored to be a witch). Beneath the surface lurk pre-Christian survivals — the charcoal-burners’ **xoanon** idol, the ancient **Barrow** (and Mark’s nightmare of the **Barrow Man**), and the Bronze Age ruin of **Grindwalled** — culminating in a criminal conspiracy (**Ganelon** twist `*check*`), an apparent miracle healing the Abbé, and a late narrative reveal two chapters before the end that **thirty years have elapsed** since these events!
- **Wolfean Traps That Break Weaker Agents:**
  1. **Do NOT reduce the ending to pure "Scooby-Doo debunking" OR pure high fantasy:** Wolfe deliberately pairs rational criminal deception (the Ganelon trickery & Wat’s manipulations) WITH genuine unexplained residue (the Abbé’s healing, the Barrow nightmare, the shifting xoanon idol). Both layers MUST appear explicitly in `devil-in-a-forest-testimony`!
  2. **Do NOT omit the 30-year retrospective shift:** The revelation two chapters before the end reframes Mark’s reliability — every late-novel route and testimony row must account for it.
  3. **Verify exact village and landmark names:** Never import real English counties unless the novel names them; keep the map an atmospheric, compassless/relative medieval woodland clearing (`no compass` if none in text, noted cleanly!).

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Village life, Master Gloin & Miles Cross | Mark’s apprenticeship to Master Gloin, the inn (Josselin & her father), Cope the smith, the first meeting with Mother Cloot at **Miles Cross** standing stone, arrival of the Abbé (`*check*` exact chapters) |
| **2. Midpoint** | Outlaw camp, charcoal burners & the Barrow | Wat’s recruitment/manipulation of Mark, the charcoal burners’ **xoanon** idol, the ancient **Barrow** & Mark’s sleep-paralysis nightmare of the Barrow Man, the ruined Bronze Age city of **Grindwalled** (`*check*`) |
| **3. Climax** | Assault, Ganelon deception & forest showdown | Exact clash involving Wat’s band, the villagers, the King’s soldiers (or pursuing force `*check*`), the rational unmasking of the Ganelon ruse, and the apparent miraculous healing of the Abbé |
| **4. Ending** | Thirty years later — retrospective coda | The surprise temporal jump two chapters before the end (30 years elapsed), what Mark still remembers vs. omits, and the closing state of the village and forest |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Google Books editions of *The Devil in a Forest* for: `"Master Gloin"`, `"Josselin"`, `"Cope"`, `"Wat"`, `"Mother Cloot"`, `"Miles Cross"`, `"xoanon"`, `"Barrow"`, `"Grindwalled"`, `"Ganelon"`, `"Abbé"`, `"thirty years"`.
   - Verify exact chapter count, chapter titles (if any), and exact spelling of `"Josselin"` / `"Josellen"` directly in primary text!
2. **Authoritative secondary scholarship (cross-check only — never cite as primary witness):**
   - **Michael Andre-Driussi**, *Gene Wolfe’s First Four Novels: Chapter Guide* (chapter-by-chapter guide to *The Devil in a Forest*).
   - **Reactor / Tor.com**, *"The Devil in a Forest: Exploring the Evil That Lurks in the Hearts of All Men"* (`https://reactormag.com/the-devil-in-a-forest-exploring-the-evil-that-lurks-in-the-hearts-of-all-men/`).
   - **Marc Aramini**, *Between Light and Shadow*; **Joan Gordon**, *Gene Wolfe*; *Ultan’s Library* (`ultan.org.uk`).
3. **Zero Blocked Citations:** Strictly forbid Wikipedia, Goodreads, Reddit, SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`devil-in-a-forest`):** `>= 36` verified place, forest-path, shrine, ruin, and route-visit rows across 8+ routes (`>= 40` stops).
- **Sheet 2 (`devil-in-a-forest-testimony`):** `>= 20` verified propositions, witnesses, actions, and rational-vs.-miraculous attributions.
- **Volume Plate (`the-devil-in-a-forest`):** `>= 12` verified events spanning Opening through the 30-year-later coda.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `devil-in-a-forest` | `land` (woodland & village map) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | The small Christian village clearing pressed inward by dense pagan forest, Barrow, and Grindwalled |
| **Sheet 2** | `devil-in-a-forest-testimony` | `diagram:testimony` | **`>= 23,148 B`** | `actions>=4` + all 5 layers, `sources>=4` | Criminal trickery vs. pagan survival vs. Christian miracle, filtered through 30 years of memory |
| **Volume Plate** | `the-devil-in-a-forest` | Plate (`data/plates/`) | N/A | `>= 12` events across full arc | Compact verified evidence ledger |

---

### Sheet 1: `devil-in-a-forest` — *The Devil in a Forest · Village Clearing, Shrine & Barrow*

- **Visual Form:** `land` (`chart: "land"`, generated via `tools/kit/` `map.js` `wood()` + `range()` + `town()` + custom `geography.structures` vignettes for the Barrow, Miles Cross stone, and village chapel!)
- **Benchmark Model Sheets (preview FIRST):** `treasure-island`, `outer-dark`, `solar-blue-green`
- **Proposed Subtitle:** *A small cleared valley hedged by an older forest of outlaw camps, standing stones and Bronze Age ruins*
- **Proposed Reader Question (`data/questions.json`):** *When the masks come off in the woods, what remains unexplained around the Barrow and the Abbé?*

#### The Picture & Why This Form
Cover the title: **negative space does the storytelling.** Dense dark woodland (`land.forests`) wraps 75% of the sheet like a closing fist around one small, pale cleared valley in the lower-center holding the village (Gloin’s loom cottage, the inn, Cope’s smithy, the shrine/chapel). Narrow dirt tracks pierce outward into four brooding forest clearings: **Miles Cross** standing stone and **Mother Cloot’s** mountain slope to the north-west, the charcoal-burners’ **xoanon** glade to the east, **Wat’s** outlaw camp deeper in the timber, and the great ancient **Barrow** & ruined Bronze Age **Grindwalled** on the dark high ridge!

#### Exact `1400×960` Composition Blueprint
| Zone | Box `(x, y, w, h)` | Contents & Visual Hierarchy |
| --- | --- | --- |
| **Lower-Center Valley — The Village Clearing** | `460, 520, 440, 340` | Open cleared farmland & village lanes (`land.roads` kind `"track"`/`"lane"`): Master Gloin’s weaver cottage, the Inn (Josselin & her father), Cope’s smithy, the Abbé’s chapel/shrine (`major: true`). |
| **North-West Uplands — Miles Cross & Mountain** | `80, 120, 440, 380` | Rising wooded hill ridges (`land.ridges`/`hills`), **Miles Cross** standing stone (`geography.structures` monolith vignette), **Mother Cloot’s** mountain dwelling (`*check*` exact terrain). |
| **North-East Deep Timber — Barrow & Grindwalled** | `840, 90, 510, 430` | Dense old-growth canopy (`land.forests`), the monumental **Barrow** mound (`barrow` figure/structure), and the overgrown Bronze Age stones of **Grindwalled**. |
| **East / South-East Clearing — Charcoal Burners & Wat’s Camp** | `900, 540, 450, 360` | Smoke-smudged charcoal pits, the **xoanon** shrine glade, and **Wat’s** hidden outlaw camp & ambush track. |
| **Title Cartouche** | `36, 760, 330, 155` | Quiet lower-left forest margin. Explicit note if compass/scale are relative to text. |

- **Color Discipline:** Four earthy medieval woodcut tints (aged parchment clearing, deep pine-moss forest, iron-grey stone ridges, warm peat-brown tracks) + **ONE strong accent colour: ember-vermilion (`#B83B24`)** reserved strictly for fire/violence/supernatural flashpoints (the xoanon hearth, Wat’s ambush, the Barrow nightmare, and the Abbé’s climax scene).
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~115,000 B`), `routes >= 8` (Mark’s opening errand to Miles Cross, Mark’s flight to Wat’s camp, Wat’s outlaw raids, Mother Cloot’s mountain circuit, the Abbé’s mission, the Barrow/Grindwalled excursion, the climactic clash, and the 30-year-later retrospective walk), `stops >= 40`, `passages >= 18`, `relief >= 6`, `sources >= 5`, `weak = 0`.

---

### Sheet 2: `devil-in-a-forest-testimony` — *The Devil in a Forest · Trickery, Pagan Survival & Miracle*

- **Visual Form:** `diagram:testimony` (`chart: "diagram"`, `archetype: "testimony"`)
- **Benchmark Model Sheets (preview FIRST):** `sorcerers-house-testimony`, `name-of-the-rose-testimony`
- **Proposed Subtitle:** *Competing accounts of the forest’s devil — rational conspiracy, ancient ritual and the healing Mark remembers thirty years on*

#### Required `geography.spec` Layers & Floors
| Layer | Role | Hard Floor | Bespoke Content |
| --- | --- | ---: | --- |
| `propositions` | Support | `>= 1` | 5 core contested claims: (1) *Mother Cloot commands genuine witchcraft*, (2) *The xoanon & Barrow harbor a pre-Christian spirit*, (3) *The forest terror is Wat & Ganelon’s human scheme*, (4) *The Abbé’s healing is a genuine miracle*, (5) *Mark’s 30-year-old memory reshapes his youth* |
| `carriers` | Support | `>= 1` | 3–4 carriers: *Mark’s Thirty-Years-Later Narration*, *Village Ballad & Rumor*, *The Abbé’s Scholastic Reasoning*, *Outlaw & Charcoal-Burner Lore* |
| `witnesses` | Support | `>= 1` | Mark, Wat, Mother Cloot, the Abbé, Master Gloin, Josselin, Cope, Ganelon (`*check*` exact role) |
| `actions` | **Core** | **`>= 4`** | **14–16** verified testimonies, staged deceptions, theological arguments, dream-visions, and miraculous turns with exact chapter locators |
| `attributions` | Support | `>= 1` | 8–12 explicit links contrasting *fraud/theater* (`false-belief`), *ambiguous pagan/numinous awe* (`disputed`), and *witnessed healing* (`canonical`/`inferred`) |

- **Hard Floors:** `dirBytes >= 23,148 B`, `sources >= 4`, `weak = 0`, ALL 5 layers populated.

---

### Volume Plate Specification (`the-devil-in-a-forest`)
- **`focus`:** A weaver’s apprentice navigates outlaw plots, pagan survivals, and village faith in an encircled forest before revealing thirty years have passed.
- **`limit`:** Preserves the novel’s deliberate coexistence of rational criminal unmasking and unexplained spiritual/miraculous events.
- **Contents:** `>= 12` events (Opening through 30-year coda), `>= 8` places, `>= 6` routes, `>= 8` links, `>= 4` clean sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/devil-in-a-forest .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py treasure-island --out .scratch/benchmarks/treasure-island
/usr/bin/python3 tools/preview.py sorcerers-house-testimony --out .scratch/benchmarks/sorcerers-house-testimony

node tools/generators/devil-in-a-forest.js
node tools/generators/devil-in-a-forest.js && git diff --stat

for s in devil-in-a-forest devil-in-a-forest-testimony; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["devil-in-a-forest","devil-in-a-forest-testimony"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/devil-in-a-forest/map.json
node tools/review.js --spec data/devil-in-a-forest-testimony/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/devil-in-a-forest-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/devil-in-a-forest.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/devil-in-a-forest/evidence.md` completed pre-edit (`>= 60` verified primary rows covering Opening -> Climax -> 30-year coda).
- [ ] Both sheets pass `checkNewMap()`, `tools/review.js --spec`, and `tests/devil-in-a-forest.test.js` with `0` blocked citations.
- [ ] Neither rational explanation nor miraculous/pagan residue is erased in `devil-in-a-forest-testimony`.
- [ ] `node tools/generators/devil-in-a-forest.js` is deterministic; `>= 4` visual inspection rounds logged in `.scratch/devil-in-a-forest/report.md`.

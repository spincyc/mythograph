# Gene Wolfe Plan 08 — *Soldier of Arete* (1989) [*Latro* #2]

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Soldier of Arete* is the second volume of the *Latro* trilogy (paired with [Plan 06 — *Soldier of the Mist*](06-soldier-of-the-mist.md) and [Plan 11 — *Soldier of Sidon*](11-soldier-of-sidon.md)). It shares the group/shelf identity `latro` (title `"Latro"`), while every sheet ID and file path here is **100% isolated** (`latro-arete-*`) for conflict-free parallel execution!

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Soldier of Arete* (1989) — *Latro* Book 2 |
| **Author** | Gene Wolfe |
| **Series Status** | Second volume of the *Latro* trilogy (collected with *Soldier of the Mist* in Orb’s 2003 *Latro in the Mist*) |
| **Proposed Group ID / Work ID** | `latro` *(shared trilogy shelf)* / `soldier-of-arete` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **2 Atlas Sheets** (`land` + `timeline:braid`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 85` verified rows in `.scratch/soldier-of-arete/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Tor 1989 hardcover; Orb *Latro in the Mist* 2003 omnibus — widely indexed on Google Books & OverDrive) |
| **Hard Stop-Gate** | Real Natural Earth Aegean–Thrace–Peloponnese conic map matching Plan 06’s dual-toponym convention; `timeline:braid` passes braid/strand geometry (`strands >= 3`, `events >= 28`); `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/soldier-of-arete/evidence.md` & `.scratch/soldier-of-arete/report.md`
- `research/gene-wolfe/soldier-of-arete.md` — permanent scholarly dossier
- `data/latro-arete-aegean/` — Sheet 1 (`land`: `map.json`, `geography.json`, `latro-02.json`)
- `data/latro-arete-scroll/` — Sheet 2 (`timeline:braid`: `map.json`, `geography.json`, `latro-02.json`)
- `tools/generators/soldier-of-arete.js` — deterministic generator for both sheets
- `tests/soldier-of-arete.test.js` — standalone `node:test` verification suite
- `patches/soldier-of-arete-commissioning.json` — structured coordinator registration payload (`group: "latro"`, non-overlapping sheet IDs `latro-arete-*`)

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any `latro-mist-*` / `latro-sidon-*` directories.

---

## 2. Bibliographic Authority, Dual Toponymy & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *Soldier of Arete*, New York: Tor Books, 1989 (cover by Carol Russo; Locus Fantasy & World Fantasy finalist 1990).
- **Omnibus reprint:** *Latro in the Mist* (New York: Orb Books, 2003). Cite exact scroll chapter/entry locators cleanly against your verified edition.

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Picking up immediately after Latro’s escape from the **siege of Sestos** (478–477 BCE), *Soldier of Arete* widens the canvas from central Greece to the savage northern frontier of **Thrace** (attempting to rescue **Oeobazus**, bloody encounters with Thracian tribes/Amazons/wild forces, heavy casualties among companions), back across the Aegean to **Athens** (*Thought*), the sacred Panhellenic festival at **Olympia** (where Latro competes in the games under divine eyes), and **Sparta** (*Rope*), where Latro seeks formal manumission from Regent **Pausanias** amid Persian intrigue, suffers a harrowing psychological/spiritual crisis (lycanthropy / madness / divine possession `*check*` exact nature in primary text!), and sets course westward toward his hinted Italian homeland.
- **Shared Series Styling Rule (MUST Match Plans 06 & 11):** Keep the exact dual-toponym convention (`Rope (Sparta)`, `Thought (Athens)`, plus every Thracian/Olympian literal scroll name paired with its classical Greek identification in parentheses!).
- **Wolfean Traps That Break Weaker Agents:**
  1. **DO NOT recycle Plan 06’s map crop!** Volume 2’s geographic spine stretches much farther north-east into **Thrace / the Hellespont / northern Aegean** AND west across the Peloponnese to **Olympia** and **Sparta** — give Thrace and Olympia full cartographic prominence!
  2. **Track companion deaths & separations faithfully:** Several companions who survived *Soldier of the Mist* perish or part ways in *Soldier of Arete* (e.g., Thracian battle casualties, Io’s evolving role, Hypereides’ crew, Eurykles’ espionage, Pausanias’s treacherous politics). Your `timeline:braid` sheet exists specifically to show those converging and severing human strands!
  3. **Verify Latro’s Spartan crisis & closing departure directly:** Never guess the exact symptom or divine agent behind Latro’s psychological malady in Sparta or the exact closing destination hints (`Italy` / westward voyage `*check*` in final chapters!).

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Sestos aftermath & entry into Thrace | Regrouping after Sestos with **Hypereides**, **Io**, and survivors; mission into **Thrace** to rescue **Oeobazus** (`*check*` exact opening scroll chapters) |
| **2. Midpoint** | Thracian battles, casualties & escape back to Greece | Specific Thracian river/camp clashes, which companions die or separate, escape across the northern Aegean back to **Athens** (*Thought*) where Athenians tell Latro only **Pausanias** in Sparta can formally free him |
| **3. Climax** | The Games at Olympia & return to Sparta (*Rope*) | Latro’s contests and divine/political encounters at **Olympia** (`*check*` exact events & gods), arrival in **Sparta**, Pausanias’s secret dealings and Latro’s psychological crisis / madness |
| **4. Ending** | Freedom, severed ties & departure from Greece | Exact resolution of Latro’s manumission/escape from Sparta, final fates of Io / surviving companions, and closing scroll entries pointing toward his westward departure |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against Google Books (*Soldier of Arete* / *Latro in the Mist*) probing: `"Sestos"`, `"Thrace"`, `"Oeobazus"`, `"Hypereides"`, `"Io"`, `"Olympia"`, `"Pausanias"`, `"Sparta"`, `"Rope"`, `"Thought"`, `"Eurykles"`, `"Arete"`, `"wolf"`, `"free"`.
   - Verify exact chapter count, scroll breaks, and every classical/Thracian place name mentioned in Volume 2!
2. **Authoritative secondary scholarship (cross-check only — NEVER cite as primary witness):**
   - **Martin Crookall**, *Ultan’s Library* (`ultan.org.uk`) review of *Soldier of Arete*; **Marc Aramini**, *Between Light and Shadow* / critical essays on the *Latro* trilogy; **EBSCO Research Starters** / *Science Fiction Encyclopedia*; *Alzabo Soup* & *The Gene Wolfe Literary Podcast* episodes on *Soldier of Arete*.
   - **Herodotus** (*Histories* Book IX, Sestos/Oeobazus) and **Thucydides** (Book I, Pausanias of Sparta) for historical backdrop ONLY.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, Bookey, SuperSummary, LitCharts, SparkNotes, and unlicensed copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`latro-arete-aegean` land):** `>= 44` verified Thracian, Aegean, Athenian, Olympian, and Spartan places, sea lanes, and 8–10 routes (`>= 45` stops).
- **Sheet 2 (`latro-arete-scroll` timeline:braid):** `>= 36` verified scroll events, character-strand ribbons (`>= 5` strands), co-located sessions, and causal/reunion links.
- **Volume Plate (`soldier-of-arete`):** `>= 16` verified events spanning Sestos through Sparta and closing departure.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `latro-arete-aegean` | `land` (conic Northern Aegean & Peloponnese) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | The wide arc from Sestos & wild Thrace back across the Aegean to Olympia and Sparta |
| **Sheet 2** | `latro-arete-scroll` | `timeline:braid` (StoryFlow ribbons) | **`>= 53,907 B`** | `events>=28, strands>=3, links>=4, routes>=5 or stops>=40, sources>=6` | How Latro’s companions split, fall in Thrace, and cross paths with Spartan & divine factions |
| **Volume Plate** | `soldier-of-arete` | Plate (`data/plates/`) | N/A | `>= 16` events Sestos -> Departure | Compact verified evidence ledger |

---

### Sheet 1: `latro-arete-aegean` — *Latro · Thrace, Olympia & Sparta (Soldier of Arete)*

- **Visual Form:** `land` (`chart: "land"`, Natural Earth conic projection via `tools/kit/map.js` covering `lon 20.5..28.0°E, lat 36.2..42.2°N` so **Thrace & the Hellespont** crown the upper-right, the **Aegean sea-crossing** runs diagonally center, and **Athens -> Olympia -> Sparta** anchor the lower-left!)
- **Benchmark Model Sheets (preview FIRST):** `anabasis`, `herodotus`, `odyssey`
- **Proposed Subtitle:** *From the siege of Sestos into Thracian wilderness, back across the Aegean to Olympia’s games and Spartan intrigue*
- **Color Discipline:** Identical classical parchment & Aegean slate base to Plan 06 (`latro-mist-greece`) for seamless trilogy cohesion + **ONE strong accent colour: martial bronze-crimson (`#A63426`)** reserved exclusively for Thracian battlegrounds, Olympia’s sacred precinct, and Pausanias’s Spartan trap!
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~130,000 B`), `routes >= 8` (1. Sestos Escape into Thrace, 2. Thracian Campaign & Oeobazus Hunt, 3. Northern Aegean Return Voyage, 4. Athens Manumission Counsel, 5. Road to Olympia & the Games, 6. Sparta & Pausanias’s Court, 7. Io’s Devotion & Parallel Moves, 8. Final Flight / Westward Departure), `stops >= 40`, `passages >= 18`, `relief >= 6`, `coastVertices >= 5`, `sources >= 5`, `weak = 0`.

---

### Sheet 2: `latro-arete-scroll` — *Soldier of Arete · Parting Strands & Broken Memory*

- **Visual Form:** `timeline:braid` (`chart: "timeline"`, `archetype: "braid"`, with `ribbons` [`strands >= 5`!], `regions`, `sessions`, `events`, and `links`)
- **Benchmark Model Sheets (preview FIRST):** `asoiaf-timeline`, `green-bone-timeline`
- **Strands (`ribbons`, target 6 strands exceeding `strands >= 3` floor):**
  1. **Latro (Scroll Ribbon)** — continuous central thread broken by explicit memory-crisis gaps in Sparta
  2. **Io** — steadfast child/companion strand weaving into and out of Latro’s side
  3. **Hypereides & Ship’s Crew** — sea-transport & rescue strand
  4. **Thracian / Persian Exiles (Oeobazus & Eurykles)** — frontier & espionage strand
  5. **Spartan Power (Regent Pausanias & Pasicrates)** — political snare strand
  6. **Divine Interventions (Ares / Great Mother / Olympian Powers)** — upper supernatural strand descending into key sessions
- **Regions (`regions`):** *Hellespont & Thrace*, *Aegean Sea*, *Athens*, *Olympia*, *Sparta & Escape*.
- **Mandatory `geography.chronology`:** Document 478–477 BCE sequence linking Sestos’s fall, the Olympic Games (476 BCE `*check*` exact Olympiad Wolfe anchors!), and Pausanias’s recall/intrigue.
- **Hard Floors:** `dirBytes >= 53,907 B`, `events >= 28` (target `35–42`), `strands >= 3` (target `6`), `links >= 4` (target `8–12`), (`routes >= 5` OR `stops >= 40`), `sources >= 6`, `weak = 0`, passes `timeline` geometry checks (`0` overlapping labels).

---

### Volume Plate Specification (`soldier-of-arete`)
- **`focus`:** Escaping Sestos into Thrace, Latro loses companions in war before competing at Olympia and confronting Regent Pausanias in Sparta for his freedom.
- **`limit`:** Reconciles Latro’s amnesiac scroll gaps and Spartan mental crisis with 478–476 BCE historical landmarks (Sestos, Olympia, Pausanias).
- **Contents:** `>= 16` events, `>= 12` dual-named places, `>= 8` routes, `>= 10` links, `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/soldier-of-arete .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py anabasis --out .scratch/benchmarks/anabasis
/usr/bin/python3 tools/preview.py asoiaf-timeline --out .scratch/benchmarks/asoiaf-timeline

node tools/generators/soldier-of-arete.js
node tools/generators/soldier-of-arete.js && git diff --stat

for s in latro-arete-aegean latro-arete-scroll; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["latro-arete-aegean","latro-arete-scroll"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
node tools/review.js --spec data/latro-arete-aegean/map.json
node tools/review.js --spec data/latro-arete-scroll/map.json
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/soldier-of-arete-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/soldier-of-arete.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/soldier-of-arete/evidence.md` completed pre-edit (`>= 85` verified primary rows covering Sestos -> Thrace -> Olympia -> Sparta -> Departure).
- [ ] Dual scroll/classical place labels match Plans 06 & 11; Natural Earth conic coastline used via `tools/kit/map.js`.
- [ ] `latro-arete-aegean` and `latro-arete-scroll` (`strands >= 3`, `events >= 28`) pass `checkNewMap()`, `review.js --spec`, and timeline geometry checks with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/soldier-of-arete/report.md`.

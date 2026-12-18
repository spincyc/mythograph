# Gene Wolfe Plan 03 — *Peace* (1975)

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Peace* is arguably Gene Wolfe’s most subtly constructed standalone novel — a seemingly gentle Midwestern memoir that turns out, upon close inspection, to be the haunted architectural memory-palace of a dead murderer. **Every sheet must preserve the eerie tension between Alden Dennis Weer’s polite surface story and the buried evidence beneath the floorboards.**

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Peace* (1975) |
| **Author** | Gene Wolfe |
| **Series Status** | Standalone modernist / Gothic ghost-memoir novel |
| **Proposed Group ID / Work ID** | `peace` / `peace` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **3 Atlas Sheets** (`elevation` cutaway + `timeline:warp` + `diagram:board`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 105` verified rows in `.scratch/peace/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Harper & Row 1975 hardcover; Orb/Tor 1995 & later reprints with Neil Gaiman afterword — widely indexed on Google Books & OverDrive) |
| **Hard Stop-Gate** | Cutaway MUST be built via `tools/kit/` (`>= 350` structures, `>= 203,295 B`, `< 300 KB` SVG); timeline MUST pass `timeline:warp` (`mode: "narrative"`) geometry; board MUST pass `board` layout validator with `>= 50` sourced marks; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/peace/evidence.md` & `.scratch/peace/report.md`
- `research/gene-wolfe/peace.md` — permanent scholarly dossier
- `data/peace-house/` — Sheet 1 (`elevation` cutaway: `map.json`, `geography.json`, `peace-01.json`)
- `data/peace-chronology/` — Sheet 2 (`timeline:warp`: `map.json`, `geography.json`, `peace-01.json`)
- `data/peace-tales/` — Sheet 3 (`diagram:board`: `map.json`, `geography.json`, `peace-01.json`)
- `tools/generators/peace.js` — deterministic generator using `tools/kit/` (`shapes.js`, `figures.js`, `buildings.js`, `write.js`) for Sheet 1 + generators for Sheets 2 & 3
- `tests/peace.test.js` — standalone `node:test` verification suite
- `patches/peace-commissioning.json` — structured coordinator registration payload

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`.

---

## 2. Bibliographic Authority, Structure & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First edition:** *Peace*, New York: Harper & Row, 1975 (`ISBN 978-0-06-014699-3`).
- **Standard modern reprint:** New York: Orb / Tor Books (with Neil Gaiman’s essay/afterword noting *"Peace really was a gentle Midwestern memoir the first time I read it. It only became a horror novel on the second or the third reading."*). Cite exact chapter/section & page locator from your verified edition!

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** Elderly bachelor **Alden Dennis Weer** — living alone in a sprawling, idiosyncratic house he built in **Cassionsville**, Illinois (each room modeled after a room from his past) — opens his memoir with the words *"The elm tree planted by Eleanor Bold, the judge’s daughter, fell last night."* He drifts through boyhood memories with his sophisticated **Aunt Olivia Weer** and her four suitors (**Professor Peacock**, banker **Stewart Blaine**, department-store owner **James Macafee**, and pharmacist **Julius Smart**), his rise at the orange-juice / bottling company, and embedded folktales and anecdotes — while quietly circling the truth that **he is already dead (a ghost haunting the rooms of his own mind/house)** and is implicated in multiple Cassionsville deaths (**Bobby Black**, **Loony Luke**, **Sherry**, **Julius Smart**, **Dan French**, etc. `*check*` exact culpability & textual clues for each!).
- **Wolfean Traps That Break Weaker Agents:**
  1. **DO NOT draw a generic town map of Cassionsville!** Cassionsville has only a handful of named spots; the book’s unmistakable visual signature is **Weer’s impossible memory-house** (rooms joined out of different eras of his life, with the fallen elm outside and the dark earth/grave beneath the cellar!).
  2. **NEVER state unproven murders as `canonical` confession!** Weer never confesses outright — mark his ghostly posthumous narration as `inferred` (corroborated by Wolfe’s own Sandusky Register interview & converging textual evidence: the fallen elm exposing his burial, the stroke, the cold house) and carefully tag each suspected murder (`Bobby Black`, `Loony Luke`, `Julius Smart`, `Sherry`, etc.) as `inferred` or `disputed` with the exact chapters where Weer slips!
  3. **Respect the embedded tales:** Smart’s story, Peacock’s cave expedition, Macafee’s Chinese porcelain egg quest, the vampire/ogre/dog/gold-hunter tales are NOT decorative filler — they are psychological mirrors where Weer hides truths he refuses to narrate directly.

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Fallen elm of Eleanor Bold & Weer’s rooms | Exact opening line, exact rooms Weer says he built into his house (verify every single room name & its real-life prototype!), boyhood with Aunt Olivia while his parents travel Europe |
| **2. Midpoint** | Aunt Olivia’s four suitors & embedded tales | Professor Peacock’s cave trip, Stewart Blaine’s courtship, James Macafee’s pursuit of the Chinese porcelain egg, Julius Smart’s courtship/marriage to Olivia & embedded stories |
| **3. Climax** | Weer’s adulthood, factory/fortune & Cassionsville deaths | Weer’s employment/ownership of the orange-juice business, exact scenes around Bobby Black, Loony Luke, Sherry, Dan French, and Gold/graveyard episodes (`*check*` exact chapters & wording!) |
| **4. Ending** | Stroke, burial / root-cellar revelation & ghostly frame | Final chapters closing the frame around Weer’s stroke, the cellar/earth imagery, the fallen elm tree, and the haunting final paragraphs |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` against *Peace* (Orb/Tor & Harper & Row editions on Google Books) for: `"Eleanor Bold"`, `"Cassionsville"`, `"Olivia"`, `"Professor Peacock"`, `"Stewart Blaine"`, `"Macafee"`, `"Julius Smart"`, `"Bobby Black"`, `"Loony Luke"`, `"Sherry"`, `"Dan French"`, `"elm"`, `"Chinese"`, `"cellar"`, `"stroke"`, `"rooms"`, `"house"`.
   - Verify the exact inventory of rooms in Weer’s house directly from the opening/middle chapters!
2. **Authoritative secondary scholarship (cross-check interpretations, ALWAYS keep primary vs. critical separate):**
   - **Michael Andre-Driussi**, *Gene Wolfe’s First Four Novels: Chapter Guide* (chapter-by-chapter index of *Peace*).
   - **Robert Borski**, *The Long and the Short of It* & critical essays on *Peace*.
   - **Marc Aramini**, *Between Light and Shadow* (deep textual analysis of Weer’s rooms and concealed deaths).
   - **Neil Gaiman**, Afterword to the Orb/Tor edition of *Peace*; **Tom Jackson**, *Sandusky Register* interview (Jan 23, 2015) where Wolfe directly discusses *Peace* being narrated by a ghost.
   - **Joan Gordon**, *Gene Wolfe*; *Ultan’s Library* (`ultan.org.uk`); *Alzabo Soup* & *The Gene Wolfe Literary Podcast* episodes on *Peace*.
3. **Zero Blocked Citations:** Strictly ban Wikipedia, Goodreads, Reddit, SuperSummary, LitCharts, SparkNotes, Bookey, and unlicensed whole-text copy hosts.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`peace-house` cutaway):** `>= 40` verified room, object, buried-earth, and room-to-room memory-journey rows.
- **Sheet 2 (`peace-chronology` narrative warp):** `>= 35` verified reading-order vs. life-order event & flashback-link rows.
- **Sheet 3 (`peace-tales` board):** `>= 30` verified embedded-tale cards, frame links, and Cassionsville-echo claims.
- **Volume Plate (`peace`):** `>= 15` verified events spanning Weer’s childhood through his posthumous frame.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `peace-house` | `elevation` (architectural cutaway via `tools/kit/`) | **`>= 203,295 B`** | `structures>=350, routes>=6, stops>=30, passages>=15, sources>=5` | Weer’s impossible memory-house cut open, with Eleanor Bold’s fallen elm & dark earth below |
| **Sheet 2** | `peace-chronology` | `timeline:warp` (`mode: "narrative"`) | **`>= 53,907 B`** | `events>=28, tracks>=3, links>=4, routes>=5 or stops>=40, sources>=6` | Reading order (across) vs. chronological life decades (down), exposing Weer’s evasions |
| **Sheet 3** | `peace-tales` | `diagram:board` | **`>= 23,148 B`** | `spec>=50` marks (`>= 2` mark kinds, sourced claims), `sources>=4` | Nested embedded tales linked to the unspoken Cassionsville deaths they conceal |
| **Volume Plate** | `peace` | Plate (`data/plates/`) | N/A | `>= 15` events across life & frame | Compact verified evidence ledger |

---

### Sheet 1: `peace-house` — *Peace · Alden Dennis Weer’s House of Rooms*

- **Visual Form:** `elevation` (`chart: "elevation"`, **MUST** be generated via `tools/kit/` `shapes.js`, `figures.js`, `buildings.js`, `write.js`!)
- **Benchmark Model Sheets (preview FIRST):** `necromancers`, `sorcerers-house`, `piranesi`
- **Proposed Subtitle:** *A house built room by room from a life’s memories — and what lies beneath the fallen elm*
- **Proposed Reader Question (`data/questions.json`):** *Why does each room in Alden Dennis Weer’s house preserve a different piece of Cassionsville — and what does the fallen elm uncover?*

#### The Picture & Why This Form
Cover the title: one great Midwestern house stands cut open from attic roof-ridge to deep underground soil (`horizon: 735`). Outside on the left lawn lies **Eleanor Bold’s uprooted elm tree**, its torn roots exposing the dark cross-hatched ground below (`y = 735..935`) where buried memories, cellar passages, and Weer’s own unacknowledged grave/stroke sit in shadow. Inside the house, **6–8 distinct cutaway chambers** reproduce the exact rooms Weer modeled on his past (Aunt Olivia’s parlor, the Chinese-egg room / dining chamber, the library/study where old Weer sits alone, the childhood bedroom, the factory/office alcove, the porch/conservatory, and the dark cellar below — verify exact room roster in text!). People stand at scale `1.3–1.5` inside each room with the 2–3 exact identifying objects from the novel.

#### Exact `1400×960` Composition Blueprint
| Zone | Box `(x, y, w, h)` | Contents & Visual Hierarchy |
| --- | --- | --- |
| **Quiet Pale Autumn Sky & Title Cartouche** | `14, 14, 1372, 165` | Title box top-left (`34, 34, 310, 140`); quiet overcast sky above roof gables (`roof` peak `y ≈ 150`). |
| **Left Grounds — Eleanor Bold’s Fallen Elm** | `24, 360, 290, 375` | Uprooted elm trunk leaning across the yard at ground line `y = 735`, roots tearing upward out of the dark earth strata below (`foundation`/`subterranean` soil). |
| **Main Cutaway House — Upper & Ground Floors** | `320, 160, 860, 575` | Built with `tools/kit/buildings.js` `cutaway()` + custom interior `shapes.js`/`figures.js`: attic/upper chambers (`y = 195..445`) and main ground-floor rooms (`y = 445..735`), each named in 2–3 words with specific furniture, books, porcelain egg, pharmacy bottles, chairs, and lone elderly Weer. |
| **Right Margin — Cassionsville Threshold** | `1190, 360, 196, 375` | Distant tree-lined lane / porch steps suggesting the small town outside (`skyline` silhouette). |
| **Subterranean Strata — Cellar & Buried Earth** | `14, 735, 1372, 211` | Strongest horizontal ground line at `y = 735`; cross-hatched earth (`hatch: "cross"`), stone cellar foundation, Peacock’s cave-echo cutaway vignette, and the shadowed root-pocket beneath the elm! |

- **Color Discipline:** Four quiet autumnal archival tints (warm cream-plaster interiors, weathered walnut woodwork, overcast slate sky, deep umber-earth below ground) + **ONE strong accent colour: tarnished rust-crimson (`#9E2F26`)** used ONLY for the hidden violence/death markers, the root-tear beneath the fallen elm, and the cellar shadow — never for routine furniture!
- **Hard Floors:** `dirBytes >= 203,295 B` (`p50` target `~260,000 B`), `structures >= 350` (naturally achieved via `tools/kit/` furniture/people/masonry/hatching!), `routes >= 6` (target 7–8 room-to-room memory & visitor routes), `stops >= 30`, `passages >= 15`, `sources >= 5`, `weak = 0`, rendered SVG `< 300 KB` checked by `tools/review.js`.

#### What Must Be On It (`*check*` Exact Room Names & Details in Primary Text)
| Room / Element | Draw (via `tools/kit/`) | Verification Rule |
| --- | --- | --- |
| Eleanor Bold’s fallen elm | Uprooted tree + torn earth cavity at `y = 735` | Opening sentence of the novel (Ch. 1) |
| Weer’s Study / Parlor | Elderly Weer seated alone (`person` scale `1.4`), books, desk, lamp | Frame narrator’s present stillness (`*check*` exact room description) |
| Aunt Olivia’s Room / Parlor | Elegant furnishings, Olivia + glimpses of suitors’ tokens | Boyhood surrogate-mother hearth (`*check*` exact room Weer replicated) |
| Chinese Porcelain Egg / Dining Room | Table laid, porcelain egg display/cabinet | Macafee’s egg quest & Olivia’s courtship (`*check*`) |
| Pharmacy / Factory / Business Alcove | Bottles/shelves or office desk evoking Smart & orange-juice works | Weer’s adult takeover & rivalry with Julius Smart (`*check*`) |
| Boyhood / Guest Bedroom | Bed, window looking out over town | Early memories & winter/summer Cassionsville scenes (`*check*`) |
| Deep Cellar & Root-Hollow | Cross-hatched foundation, stairs descending, cold dark earth | Hidden death / ghostly burial subtext (`certainty: "inferred"`) |
| 6+ Memory Journeys (`>= 30` stops) | Room-to-room routes in `peace-01.json` | (1) Weer’s Opening Walk Through the House, (2) Aunt Olivia & Her Four Suitors, (3) The Chinese Egg Sequence, (4) The Orange-Juice Factory & Smart’s Downfall, (5) The Unspoken Cassionsville Deaths (`inferred`), (6) Final Stroke & Return to the Elm |

---

### Sheet 2: `peace-chronology` — *Peace · Reading Order vs. Life Order*

- **Visual Form:** `timeline:warp` (`chart: "timeline"`, `archetype: "warp"`, `warp.mode: "narrative"`)
- **Benchmark Model Sheets (preview FIRST):** `aeneid-timeline`, `broken-earth-timeline`
- **Proposed Subtitle:** *Page order runs across; the decades of Alden Weer’s life run down — exposing every jump away from a death*

#### Exact Design & Hard Floors
- **Axes:** Horizontal `readingScale` = Chapter/Section progression from Ch. 1 (Fallen Elm) to Final Chapter; Vertical `storyScale` = Chronological life epochs (`tracks >= 4`: *1. Boyhood & Aunt Olivia*, *2. Suitors & Youth*, *3. Business Rise & Cassionsville Deaths*, *4. Old Age, Stroke & Posthumous Frame*).
- **Events & Links:** `32–44` verified events (`events >= 28`), `8–12` `links` (`links >= 4`, `kind: "retrograde"` / `"foreshadow"` / `"causal"`) highlighting the exact moments where Weer abruptly swerves from a disturbing memory into a folksy anecdote!
- **Mandatory `geography.chronology`:** Supply `basis`, `uncertainty`, and `refs` explaining how Weer omits calendar dates and how chronological sequence is reconstructed from age/seasonal anchors.
- **Hard Floors:** `dirBytes >= 53,907 B` (`p50` target `~66,000 B`), `events >= 28`, `tracks >= 3`, `links >= 4`, (`routes >= 5` OR `stops >= 40`), `sources >= 6`, `weak = 0`, passes `timeline` geometry checks (`0` overlapping labels).

---

### Sheet 3: `peace-tales` — *Peace · Framed Stories & Buried Mirrors*

- **Visual Form:** `diagram:board` (`chart: "diagram"`, `archetype: "board"`, modeled directly on `examples/board/frankenstein.json`!)
- **Benchmark Model Sheets (preview FIRST):** `examples/board/frankenstein.json`, `examples/board/decameron.json`
- **Proposed Subtitle:** *Every digression and folktale Weer repeats hides an event in his own life he will not name*

#### Exact Design & Hard Floors
- **Two Meaningful Directions:** Left-to-right = **Order in Weer’s Memoir**; Top-to-bottom = **Narrative Depth** (Top band = *Frame Present: Old/Ghost Weer*; Middle band = *Autobiographical Cassionsville Recollections*; Bottom band = *Embedded Folktales & Other People’s Stories* — Smart’s tale, Peacock’s cave, the Chinese egg, the ogre/vampire/dog tales).
- **Marks (`spec >= 50`, target `65–85` clean marks):** Bands, structured grid (`grid`), cards (`<= 12` words each, `>= 104` wide, clear gaps), vertical mirror `link`s in tarnished crimson connecting each embedded story to the real-life Cassionsville incident it echoes (`certainty: "inferred"` / `"disputed"` stated plainly in each link’s `<45`-word `note` + exact chapter `locator` + `refs`!).
- **Hard Floors:** `dirBytes >= 23,148 B`, `spec >= 50` distinct marks, `>= 2` mark kinds, sourced claims (`id` + `note` + `locator`), `sources >= 4`, `weak = 0`, `0` board validator faults (`0` text overflow, `0` collisions, `0` links piercing cards, clear `330×160` title box).

---

### Volume Plate Specification (`peace`)
- **`focus`:** An elderly Midwesterner’s wandering house-memoir conceals both his own death and the violence behind his rise in Cassionsville.
- **`limit`:** Distinguishes Weer’s stated recollections from inferred ghostly narration and disputed culpability in individual Cassionsville deaths.
- **Contents:** `>= 15` events covering Opening elm through suitors, factory career, deaths, and closing stroke/frame; `>= 10` places; `>= 6` routes; `>= 10` links; `>= 5` verified sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/peace .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline

# Phase 2 — Deterministic Generation (tools/kit/ cutaway + warp timeline + board)
node tools/generators/peace.js
node tools/generators/peace.js && git diff --stat

# Phase 3 — Mandatory 4-Round Render & Visual Inspection (VIEW EVERY PNG!)
for s in peace-house peace-chronology peace-tales; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

# Phase 4 — Automated Gates
node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["peace-house","peace-chronology","peace-tales"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
for s in peace-house peace-chronology peace-tales; do node tools/review.js --spec data/$s/map.json; done
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/peace-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/peace.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/peace/evidence.md` completed pre-edit (`>= 105` verified primary rows covering all 4 phases + exact room roster).
- [ ] `peace-house` generated via `tools/kit/` (`>= 203,295 B`, `>= 350` structures, `< 300 KB` SVG, passes `checkNewMap()` & `review.js`).
- [ ] `peace-chronology` (`timeline:warp` narrative mode) and `peace-tales` (`diagram:board`, `>= 50` sourced marks) pass `checkNewMap()`, `review.js`, and board/timeline geometry checks with `0` collisions.
- [ ] Posthumous ghostly narration & suspected Cassionsville deaths rigorously tagged `inferred`/`disputed` — zero ungrounded confessions fabricated.
- [ ] `node tools/generators/peace.js` byte-identical on repeat runs; `>= 4` visual inspection rounds logged in `.scratch/peace/report.md`.

# Plan 145: Hierarchy (`hierarchy`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `145 / 146` |
| **Source Group** | `hierarchy` (Hierarchy) |
| **Priority Tier** | **Wave-3 Deferred Only** (lowest depthScore: `n/a`) |
| **Subject / Category** | `series` / Fantasy |
| **Open Waves** | `3` |
| **Works in Group** | **3** (1 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**0 failing** to expand/remediate; **4 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **1 Wave-3** reading-access targets (`data/plates/series.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/hierarchy.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/hierarchy.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/series.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/hierarchy.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/hierarchy/` | PASS (protect) | `book-01.json` (19.6 KiB), `book-02.json` (26.3 KiB), `geography.json` (42.1 KiB), `land.json` (8.4 KiB), `map.json` (0.9 KiB), `passages.json` (8.0 KiB), `places.json` (4.8 KiB) | `112,731 B` |
| `data/hierarchy-kin/` | PASS (protect) | `book-01.json` (8.5 KiB), `book-02.json` (17.7 KiB), `geography.json` (32.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `60,719 B` |
| `data/hierarchy-timeline/` | PASS (protect) | `book-01.json` (26.3 KiB), `book-02.json` (55.1 KiB), `geography.json` (57.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `142,697 B` |
| `data/hierarchy-witnesses/` | PASS (protect) | `book-01.json` (0.9 KiB), `book-02.json` (0.7 KiB), `geography.json` (22.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,894 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/hierarchy.js` — run `/usr/bin/node tools/generators/hierarchy.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/hierarchy.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/hierarchy.json` (write `{"group":"hierarchy"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/series.json`, `data/works/series.json`, `docs/readings/series.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/hierarchy.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`hierarchy`** (`land`): preserve sheet ID `hierarchy`, book title(s) [“The Will of the Many”, “The Strength of the Few”], and every valid existing ID (40 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hierarchy-kin`** (`genealogy`): preserve sheet ID `hierarchy-kin`, book title(s) [“The Will of the Many”, “The Strength of the Few”], and every valid existing ID (38 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hierarchy-timeline`** (`timeline:chronicle`): preserve sheet ID `hierarchy-timeline`, book title(s) [“The Will of the Many”, “The Strength of the Few”], and every valid existing ID (90 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hierarchy-witnesses`** (`diagram:board`): preserve sheet ID `hierarchy-witnesses`, book title(s) [“The Will of the Many”, “The Strength of the Few”], and every valid existing ID (22 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `series`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-will-of-the-many` | The Will of the Many | James Islington | Hierarchy · Book 1 · Chapters 59–60 | `direct` | `hierarchy` / The Will of the Many | 32 / 32 | clean |
| 2 | `the-strength-of-the-few` | The Strength of the Few | James Islington | Hierarchy · Book 2 · Saga Press · Res chapters | `direct` | `hierarchy` / The Strength of the Few | 50 / 50 | clean |
| 3 | `the-justice-of-one` | The Justice of One | James Islington | Hierarchy · Book 3 · Author’s manuscript updates, 2025–2026 | `register` | study / plate | 6 / 6 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-will-of-the-many` — *The Will of the Many*
- **Research question:** How can Vis keep faith with Callidus by breaking his word to Belli?
- **Current opening:** Two Praeceptors hear Vis stake a Governance pledge against Belli’s seat in Three. Privately, Vis tells Belli she can keep her seat if she returns the census papers.
- **Stated reading limit:** Vis concedes his game against Emissa. In the game with the public wager he offers Belli a draw. He sees Callidus’s signal at recess, but the handoff happens out of sight.
- **`work.field` (clean):** `Kinds and names` — James Islington · The Will of the Many, author glossary entries for Diago and Alupi (<https://jamesislington.com/hierarchy_world.html>)

#### `the-strength-of-the-few` — *The Strength of the Few*
- **Research question:** Why might Vis and Eidhin recognise the last voice at the Necropolis?
- **Current opening:** Vis and Eidhin stand together at Callidus’s symbolic pyre. On the last page Eidhin looks past Vis and smiles for the first time since the Iudicium. A familiar voice speaks before Vis can turn.
- **Stated reading limit:** The last line names Vis, the listener. Eidhin’s expression suggests recognition but cannot identify the speaker for the reader.
- **`work.field` (clean):** `Encounters and relationships` — Saga Press · chapter I excerpt, threshold and descent (<https://www.simonandschuster.com/books/The-Strength-of-the-Few/James-Islington/Hierarchy/9781982141233>)

#### `the-justice-of-one` — *The Justice of One*
- **Research question:** How did The Justice of One reach 150,000 words twice?
- **Current opening:** Islington announced the title in December 2025 at 150,000 words. December 2026 records the same count on draft two. His four-book plan supersedes a guide’s trilogy label.
- **Stated reading limit:** The updates reveal no scene from the cut section. Islington projects four books and aims to finish this draft in 2027, with no publication date confirmed.
- **`work.field` (clean):** `Another question` — James Islington · Hierarchy Book 3 · December 2025 through December 2026 author updates (<https://www.jamesislington.com/updates.html>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · James Islington · [Reading guide](../../docs/readings/series.md#reading-492)
    > In December 2025 and December 2026, Islington reports reaching 150,000 words on successive drafts. His second report gives the size of November’s cut but no scene from those 25,000 words. He aims to finish the manuscript in 2027. Simon & Schuster, Queens Public Library’s OverDrive catalogue and Apple Books list only the first two volumes.
    > [James Islington · Hierarchy, Book 3, December 2025 and December 2026 updates](https://www.jamesislington.com/updates.html#hierarchy3) · [Simon & Schuster · Hierarchy, Latest Book in Series and reading order](https://www.simonandschuster.com/series/Hierarchy) · [Queens Public Library · Hierarchy ebooks in reading order on OverDrive](https://queenslibrary.overdrive.com/search/seriesId?query=1486707&sortBy=readingOrder) · [Apple Books · Hierarchy, Books 1 and 2](https://books.apple.com/us/book-series/hierarchy/id1660605435)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["the-justice-of-one"]` (passing `validatePlate`) PLUS `works["the-justice-of-one"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/series.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **7 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/hierarchy/series-guide.json` | 20.1 KiB | JSON keys: id, title, summary, confidence, baseline, targets[2], sources[15], anchors[28], plate{6}, selfCheck |
| `research/hierarchy/series-guide.md` | 13.7 KiB | Hierarchy · James Islington · Publication and premise · Volume I opening · Volume I early · Volume I middle · Volume I late · Volume I end · Volume II opening |
| `research/hierarchy/the-strength-of-the-few.json` | 19.8 KiB | JSON keys: id, title, summary, confidence, baseline, targets[1], sources[6], anchors[36], plate{6}, selfCheck |
| `research/hierarchy/the-strength-of-the-few.md` | 15.1 KiB | The Strength of the Few · James Islington · Publication and premise · Volume II premise · Volume II opening · Volume II early · Volume II middle · Volume II late · Volume II end |
| `research/hierarchy/the-will-of-the-many.json` | 16.6 KiB | JSON keys: id, title, summary, confidence, baseline, targets[1], sources[5], anchors[30], plate{6}, selfCheck |
| `research/hierarchy/the-will-of-the-many.md` | 11.7 KiB | The Will of the Many · James Islington · Publication and premise · Volume I opening · Volume I early · Volume I middle · Volume I late · Volume I end · Who sets the rules? |
| `research/volume-review/reading-access.md` | 67.9 KiB | Readings awaiting primary evidence · A Taste of Lightning · Noblesse Oblige · Reynard Triumphant · The Expert System’s Fall · The Grave of Perfection · Guy Gavriel Kay’s editorial, radio and screen credits · Home and Away · Collected Writings |

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern / Mid-20th-Century Edition Research (with Open-Archive Checks Where Public Domain Applies)**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Will%20of%20the%20Many%20James%20Islington` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/hierarchy.json`, create `.scratch/hierarchy/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**0 failing**, **4 passing to protect**) + **0 flagged volume plate(s)** + **1 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `hierarchy` | `land` | `new` | PASS | `112,731 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `hierarchy-kin` | `genealogy` | `new` | PASS | `60,719 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `hierarchy-timeline` | `timeline:chronicle` | `new` | PASS | `142,697 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `hierarchy-witnesses` | `diagram:board` | `new` | PASS | `24,894 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/hierarchy.js`):

- `hierarchy` (`land`): `112,731 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `hierarchy-kin` (`genealogy`): `60,719 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `hierarchy-timeline` (`timeline:chronicle`): `142,697 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `hierarchy-witnesses` (`diagram:board`): `24,894 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/hierarchy.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/hierarchy.json` **COMPLETELY REPLACES** the work's object in `data/plates/series.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Wave-3 Deferred Work: `the-justice-of-one` — *The Justice of One* (`basis: "register"`)
- **Current plate state:** 6 events, 2 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/hierarchy.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["the-justice-of-one"]` + `works["the-justice-of-one"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/series.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/hierarchy patches
git status --short
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/series.json`, `data/plates/series.json`, `docs/readings/series.md`, and every existing file in `data/hierarchy/`, `data/hierarchy-kin/`, `data/hierarchy-timeline/`, `data/hierarchy-witnesses/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/hierarchy/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/hierarchy.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/hierarchy.js
   git diff --stat
   /usr/bin/node tools/generators/hierarchy.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/hierarchy.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/hierarchy.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 4 — Mandatory Automated Verification Suite
Run EVERY command below from your worktree root after your final edit. Every single command MUST pass cleanly:
```sh
# 1. Live depth, p25 byte floor, structural floors, integrity & blocked-URL check (ALL sheets in group)
/usr/bin/node -e '
const fs=require("fs"),path=require("path"),d=require("./tools/depth"),{compile}=require("./engine/spec");
const ref=JSON.parse(fs.readFileSync("research/depth-reference.json","utf8")),p25={};
for(const r of ref.sheets)(p25[r.chart]??=[]).push(r.metrics.dirBytes);
for(const [k,v] of Object.entries(p25)){v.sort((a,b)=>a-b);p25[k]=v[Math.floor(v.length*0.25)];}
for(const id of process.argv.slice(1)){
  const dir=path.join("data",id);
  const bytes=fs.readdirSync(dir).filter(f=>f.endsWith(".json")).reduce((n,f)=>n+fs.statSync(path.join(dir,f)).size,0);
  const w=compile({spec:path.join(dir,"map.json"),reliefTier:"none"}).worlds[0];
  const row=d.measure(w,bytes);
  console.log(id,"| bytes:",bytes,"/",p25[row.chart],"| weak:",row.weak.length,"| metrics:",JSON.stringify(row.metrics));
}' hierarchy hierarchy-kin hierarchy-timeline hierarchy-witnesses

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/hierarchy/map.json
/usr/bin/node tools/check.js --spec data/hierarchy-kin/map.json
/usr/bin/node tools/check.js --spec data/hierarchy-timeline/map.json
/usr/bin/node tools/check.js --spec data/hierarchy-witnesses/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/hierarchy/map.json --json
/usr/bin/node tools/review.js --spec data/hierarchy-kin/map.json --json
/usr/bin/node tools/review.js --spec data/hierarchy-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/hierarchy-witnesses/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/hierarchy.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/hierarchy.js && git diff --stat

# 8. Validate patches/hierarchy.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/hierarchy.json","utf8"));
if(p.group!=="hierarchy")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/hierarchy.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/series.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sibling passing sheet `hierarchy`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `hierarchy-kin`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `hierarchy-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `hierarchy-witnesses`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Wave-3 work `the-justice-of-one` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/hierarchy.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/hierarchy/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/hierarchy.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/hierarchy.json` (NEVER `tools/kit/write.js` or shared register files).

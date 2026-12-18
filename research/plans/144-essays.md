# Plan 144: Guy Gavriel Kay’s essays, afterwords and journals (`essays`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `144 / 146` |
| **Source Group** | `essays` (Guy Gavriel Kay’s essays, afterwords and journals) |
| **Priority Tier** | **Wave-3 Deferred Only** (lowest depthScore: `n/a`) |
| **Subject / Category** | `kayextras` / Fantasy |
| **Open Waves** | `3` |
| **Works in Group** | **2** (1 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**0 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **1 Wave-3** reading-access targets (`data/plates/kayextras.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/essays.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/essays.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/kayextras.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/essays.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/essays/` | PASS (protect) | `book-01.json` (0.6 KiB), `geography.json` (31.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `32,741 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/essays.js` — run `/usr/bin/node tools/generators/essays.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/essays.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/essays.json` (write `{"group":"essays"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kayextras.json`, `data/works/kayextras.json`, `docs/readings/kayextras.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/essays.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`essays`** (`diagram:board`): preserve sheet ID `essays`, book title(s) [“Guy Gavriel Kay’s essays, afterwords and journals”], and every valid existing ID (16 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `kayextras`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `kay-essays-afterwords-and-journals` | Guy Gavriel Kay’s essays, afterwords and journals | Guy Gavriel Kay | BrightWeavings · Tigana anniversary afterword (1999), Bibliography for Tigana and selected tour journal posts | `direct` | `essays` / Guy Gavriel Kay’s essays, afterwords and journals | 24 / 24 | clean |
| 2 | `home-and-away-collected-writings` | Home and Away · Collected Writings | Guy Gavriel Kay | Sutherland House paperback · Scheduled for 22 June 2027 | `register` | study / plate | 7 / 7 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `kay-essays-afterwords-and-journals` — *Guy Gavriel Kay’s essays, afterwords and journals*
- **Research question:** Where does Brian Friel’s play enter Kay’s two accounts of how Tigana began?
- **Current opening:** Kay recalls Friel’s Translations before Italy and Kundera in the afterword. In the bibliography he names the play last, crediting it above all other sources for the spell that erases Tigana’s name.
- **Stated reading limit:** Neither order dates the acts of composition. The wider archive has 213 journal listings for 132 URLs, and a posting account alone cannot identify a writer. The Tolkien lecture took place on 11 May 2021 despite the archive’s 2022 date.
- **`work.field` (clean):** `Encounters and relationships` — Guy Gavriel Kay · Tigana Afterword, ¶10 · The Palm borrows Italy’s olive groves and vineyards (<https://brightweavings.com/tiganaafterword/>)

#### `home-and-away-collected-writings` — *Home and Away · Collected Writings*
- **Research question:** Does Kay’s collection include the speech that shares its title?
- **Current opening:** The Sutherland House paperback is listed for 22 June 2027. The preorder describes several forms of writing but names no individual pieces. The Toronto and Zagreb adaptation and the recorded Winnipeg talk remain separate leads.
- **Stated reading limit:** The title matches establish no reprint. Inclusion needs the paperback’s contents and a comparison with the earlier versions.
- **`work.field` (clean):** `Another question` — Ernster · preorder description, paragraph 2 and edition details (<https://www.ernster.com/en/detail/ISBN-9781834600154/Kay-Guy-Gavriel/Home-and-Away>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Guy Gavriel Kay · [Reading guide](../../docs/readings/kayextras.md#reading-694)
    > Ernster lists the Sutherland House paperback (ISBN 9781834600154) for 22 June 2027. Its description names subjects but gives no contents or sample. Kay’s opening note traces his online essay to Toronto and Zagreb. The University of Manitoba records a separate Winnipeg talk in 2025. The shared title cannot establish a reprint.
    > [Ernster · Home and Away, paperback preorder](https://www.ernster.com/en/detail/ISBN-9781834600154/Kay-Guy-Gavriel/Home-and-Away) · [Guy Gavriel Kay · Home and Away, opening note · BrightWeavings](https://brightweavings.com/globe/) · [University of Manitoba · Home and Away, 18 November 2025](https://umanitoba.ca/arts/community-and-partners) · [Winnipeg recording · chapter list, Kay’s remarks at 11:04](https://www.youtube.com/watch?v=NrKd1jRP_X0)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["home-and-away-collected-writings"]` (passing `validatePlate`) PLUS `works["home-and-away-collected-writings"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/kayextras.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **2 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/kay/essays.json` | 84.0 KiB | JSON keys: id, title, summary, baseline, targets[4], confidence, archive{7}, sources[55], anchors[55], journalRegister[132] |
| `research/volume-review/reading-access.md` | 67.9 KiB | Readings awaiting primary evidence · A Taste of Lightning · Noblesse Oblige · Reynard Triumphant · The Expert System’s Fall · The Grave of Perfection · Guy Gavriel Kay’s editorial, radio and screen credits · Home and Away · Collected Writings |

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern Editions & Multi-Witness Corroboration**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Guy%20Gavriel%20Kay%E2%80%99s%20essays%2C%20afterwords%20and%20journals%20Guy%20Gavriel%20Kay` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/essays.json`, create `.scratch/essays/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**0 failing**, **1 passing to protect**) + **0 flagged volume plate(s)** + **1 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `essays` | `diagram:board` | `new` | PASS | `32,741 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/essays.js`):

- `essays` (`diagram:board`): `32,741 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/essays.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/essays.json` **COMPLETELY REPLACES** the work's object in `data/plates/kayextras.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Wave-3 Deferred Work: `home-and-away-collected-writings` — *Home and Away · Collected Writings* (`basis: "register"`)
- **Current plate state:** 7 events, 4 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/essays.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["home-and-away-collected-writings"]` + `works["home-and-away-collected-writings"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/kayextras.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/essays patches
git status --short
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kayextras.json`, `data/plates/kayextras.json`, `docs/readings/kayextras.md`, and every existing file in `data/essays/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/essays/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/essays.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/essays.js
   git diff --stat
   /usr/bin/node tools/generators/essays.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/essays.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/essays.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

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
}' essays

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/essays/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/essays/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/essays.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/essays.js && git diff --stat

# 8. Validate patches/essays.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/essays.json","utf8"));
if(p.group!=="essays")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/essays.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kayextras.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sibling passing sheet `essays`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Wave-3 work `home-and-away-collected-writings` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/essays.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/essays/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/essays.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/essays.json` (NEVER `tools/kit/write.js` or shared register files).

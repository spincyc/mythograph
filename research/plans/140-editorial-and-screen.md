# Plan 140: Editorial And Screen (`editorial-and-screen`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `140 / 146` |
| **Source Group** | `editorial-and-screen` (Editorial And Screen) |
| **Priority Tier** | **Plate-Only + Wave 3** (lowest depthScore: `n/a`) |
| **Subject / Category** | `kayextras` / Fantasy |
| **Open Waves** | `3`, `depth` |
| **Works in Group** | **1** (1 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **0 total** (**0 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **1 Wave-3** reading-access targets (`data/plates/kayextras.json`) |
| **Blocked Citations to Eradicate** | **1 file occurrence(s)** across 0 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None (0 atlas sheets — plate / Wave-3 scope only) |
| **Focused Test(s)** | None group-exclusive (run `tools/check.js`, `tools/lint-canon.js`, and `tests/platform.test.js` where applicable) |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/kayextras.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/editorial-and-screen.json`):

- This group has **0 atlas sheets** (plate / Wave-3 research scope only). Do NOT create a new `data/<sheet>/` directory unless explicitly commissioned by the coordinator.

- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/editorial-and-screen.json` (write `{"group":"editorial-and-screen"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kayextras.json`, `data/works/kayextras.json`, `docs/readings/kayextras.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/editorial-and-screen.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- Preserve all existing work IDs (`kay-editorial-radio-and-screen-credits`) and all verified existing plate events when patching `patches/editorial-and-screen.json`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `kayextras`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `kay-editorial-radio-and-screen-credits` | Guy Gavriel Kay’s editorial, radio and screen credits | Guy Gavriel Kay | The Scales of Justice · CBC Radio schedule, York files and television listings | `register` | study / plate | 19 / 19 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `kay-editorial-radio-and-screen-credits` — *Guy Gavriel Kay’s editorial, radio and screen credits*
- **Research question:** Which Truscott credits name Kay directly, and which depend on inference?
- **Current opening:** The March 1984 CBC schedule names Kay on part one. Attributing part two to Kay depends on a tentative match to York’s folder. Television listings pair him with George Jonas, pending screen credits. The six dramatizations proposed in 1987 supply no episode bylines.
- **Stated reading limit:** York’s uncertain date and different title leave the second script unmatched. The television pairing awaits screen credits, and the catalogue year cannot establish an earlier broadcast.
- **`work.field` (clean):** `Another question` — Guy Gavriel Kay · Ysabel journal, 7 January and 24 March 2007 · author’s account (<https://brightweavings.com/books/ysabel-journal/>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Guy Gavriel Kay · [Reading guide](../../docs/readings/kayextras.md#reading-406)
    > CBC lists Eric Peterson as Steven on both 4 and 11 March 1984. Only the first Sunday’s listing names Kay as writer. York credits Kay on folder (7), titled Truscott part II. The 1986 volume’s contents pair The Darkest Hour (p. 33) with the partial name “Guy Gavriel”. The script and recording would settle how closely the print version matches the radio play. The television byline still awaits the episode’s own credits.
    > [CBC Radio Guide · Sunday Stereo Theatre, 4 March 1984, 7.05](https://www.worldradiohistory.com/CANADA/CBC-Radio-Guide/CBC-1984-03.pdf#page=19) · [CBC Radio Guide · Sunday Stereo Theatre, 11 March 1984, 7.05](https://www.worldradiohistory.com/CANADA/CBC-Radio-Guide/CBC-1984-03.pdf#page=24) · [York University · Truscott files, 2009-030/051 (6) and (7)](https://archivesfa.library.yorku.ca/serieslist/S00444.556.htm) · [CBC Radio Guide · September 1986, advertisement for The Scales of Justice, volume II, edited by George Jonas](https://www.worldradiohistory.com/CANADA/CBC-Radio-Guide/CBC-Radio-Guide-1986-09.pdf#page=31) · [The Scales of Justice, volume II · CBC Enterprises, 1986, Google Books contents listing for p. 33](https://books.google.com/books/about/The_Scales_of_Justice.html?id=IpshAQAAMAAJ) · [IMDb · Regina vs. Truscott, television episode, writers](https://www.imdb.com/title/tt1505675/fullcredits/)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["kay-editorial-radio-and-screen-credits"]` (passing `validatePlate`) PLUS `works["kay-editorial-radio-and-screen-credits"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/kayextras.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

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
| `research/kay/editorial-and-screen.json` | 34.0 KiB | JSON keys: id, title, summary, targets[7], baseline, confidence, sources[30], anchors[39], plate{7}, selfCheck |
| `research/volume-review/reading-access.md` | 67.9 KiB | Readings awaiting primary evidence · A Taste of Lightning · Noblesse Oblige · Reynard Triumphant · The Expert System’s Fall · The Grave of Perfection · Guy Gavriel Kay’s editorial, radio and screen credits · Home and Away · Collected Writings |

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Screen / Television / Broadcast & Official Scripts/Guides**
1. **Cite broadcast episodes cleanly as unlinked primary witnesses** where no official licensed web script exists: format `Series Title, S01E01 “Episode Title” (Network, Year), as broadcast` (exact season, episode, scene/timestamp where known).
2. **Check authorized primary web sources**: official network episode guides (HBO, Netflix, BBC, Disney+/Lucasfilm), published tie-in companion books/screenplays (verify via `.scratch/depth/indexed.py <ISBN>`), creator interviews, and reputable critical episode-by-episode analyses (corroborating facts across two sources).
3. **STRICT UNLICENSED TRANSCRIPT BAN**: NEVER link to `scriptslug.com`, `springfieldspringfield.co.uk`, `thesuccessfulscreenwriter.com`, `lib.ru`, or unauthorized script/subtitle mirrors (`tests/unlinked-sources.test.js` rejects them). If an unofficial transcript was used to verify an episode detail, cite the broadcast episode unlinked and note provenance honestly in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 1 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Plate `kay-editorial-radio-and-screen-credits` | data/plates/kayextras.json -> kay-editorial-radio-and-screen-credits.sources[11] (1-based #12; cited by #13 (1991–93 · episode table: A repeated pairing)) | `en.wikipedia.org` | `https://en.wikipedia.org/w/index.php?title=Scales_of_Justice_(TV_series)&oldid=1348323955` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/editorial-and-screen.json`, create `.scratch/editorial-and-screen/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **0 atlas sheet(s)** (**0 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **1 Wave-3 volume plate candidate(s)**.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/editorial-and-screen.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/editorial-and-screen.json` **COMPLETELY REPLACES** the work's object in `data/plates/kayextras.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `kay-editorial-radio-and-screen-credits` (`data/plates/kayextras.json`)
- **Current metrics:** 19 events, 18 sources, 1 places, 0 routes, 11 links.
- **Current `focus`:** A title can recur across recordings, a script folder and a television guide. Kay’s role changes even between adjacent radio cases.
- **Current `limit`:** The printed schedules document advertised credits. The second Truscott script remains a possible match, the television pairs need screen verification, and development deals give no release dates.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/w/index.php?title=Scales_of_Justice_(TV_series)&oldid=1348323955`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Wave-3 Deferred Work: `kay-editorial-radio-and-screen-credits` — *Guy Gavriel Kay’s editorial, radio and screen credits* (`basis: "register"`)
- **Current plate state:** 19 events, 18 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/editorial-and-screen.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["kay-editorial-radio-and-screen-credits"]` + `works["kay-editorial-radio-and-screen-credits"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/kayextras.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/editorial-and-screen patches
git status --short
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kayextras.json`, `data/plates/kayextras.json`, `docs/readings/kayextras.md`, and every existing file in your group's records.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/editorial-and-screen/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. No failing atlas sheets exist in this group. Focus all edits on verified primary-source research, `patches/editorial-and-screen.json`, and `.scratch/report.md`.
2. Author `patches/editorial-and-screen.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).

### Phase 4 — Mandatory Automated Verification Suite
Run EVERY command below from your worktree root after your final edit. Every single command MUST pass cleanly:
```sh

# 8. Validate patches/editorial-and-screen.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/editorial-and-screen.json","utf8"));
if(p.group!=="editorial-and-screen")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/editorial-and-screen.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kayextras.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Plate `kay-editorial-radio-and-screen-credits`:** Complete replacement plate submitted in `patches/editorial-and-screen.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Wave-3 work `kay-editorial-radio-and-screen-credits` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Evidence & arc integrity:** `.scratch/editorial-and-screen/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/editorial-and-screen.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/editorial-and-screen.json` (NEVER `tools/kit/write.js` or shared register files).

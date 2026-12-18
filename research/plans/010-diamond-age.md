# Plan 010: The Diamond Age (`diamond-age`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `010 / 146` |
| **Source Group** | `diamond-age` (The Diamond Age) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.697`) |
| **Subject / Category** | `stephenson` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stephenson.json`) |
| **Blocked Citations to Eradicate** | **6 file occurrence(s)** across 2 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/diamond-age.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/diamond-age.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/stephenson.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/diamond-age` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/diamond-age` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/diamond-age.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/diamond-age/` | **P2 (thin)** | `book-01.json` (0.6 KiB), `geography.json` (24.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,826 B` |
| `data/diamond-age-timeline/` | **P0 (stub)** | `book-01.json` (1.2 KiB), `geography.json` (14.9 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `16,747 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/diamond-age.js` — run `/usr/bin/node tools/generators/diamond-age.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/diamond-age.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/diamond-age.json` (write `{"group":"diamond-age"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stephenson.json`, `data/works/stephenson.json`, `docs/readings/stephenson.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/diamond-age.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`diamond-age`** (`diagram:board`): preserve sheet ID `diamond-age`, book title(s) [“The Diamond Age”], and every valid existing ID (23 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`diamond-age-timeline`** (`timeline:chronicle`): preserve sheet ID `diamond-age-timeline`, book title(s) [“The Diamond Age”], and every valid existing ID (19 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `stephenson`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-diamond-age` | The Diamond Age | Neal Stephenson | 1995 · Airship passage and chapter guides | `direct` | `diamond-age` / The Diamond Age | 13 / 13 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-diamond-age` — *The Diamond Age*
- **Research question:** How does the Primer meant for Fiona bring Miranda into Nell’s life?
- **Current opening:** The airship passage identifies Elizabeth as Finkle-McGraw’s granddaughter, correcting the review. The publisher traces the illicit copy through Harv to Nell. Critics distinguish the copy Fiona receives.
- **Stated reading limit:** The last page at Madame Ping’s places Nell in the dormitory. The search for a mother in the chapter 71 heading belongs to Princess Nell.
- **`work.field` (clean):** `Encounters and relationships` — Francesca Arnavas, Little Nell in the Cyber Age · criticism, p. 149, Nell’s visit to Harv (<https://universitypress.whiterose.ac.uk/books/8/files/c422a535-2f6b-459e-97f0-eac3d978915a.pdf#page=162>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **4 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/stephenson/diamond-age.json` | 9.1 KiB | JSON keys: id, title, summary, confidence, targets[4], books[1], sources{3}, anchors[13], plates[3], selfCheck |
| `research/stephenson/diamond-age.md` | 5.1 KiB | The Diamond Age / Who is reading to Nell? · Editions and limits · Readings in sequence · Three proposed plates · A sound above the street · Three intended or actual readers · The person behind the book |
| `research/stephenson/reading-paths.json` | 8.0 KiB | JSON keys: id, title, summary, confidence, targets[11], sources[3], catalogue[11], titles, observations, existing |
| `research/stephenson/reading-paths.md` | 4.4 KiB | Neal Stephenson / What actually crossed? · A first pass through fifteen solo novels · Two detours · Register |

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Diamond%20Age%20Neal%20Stephenson` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 6 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `diamond-age` | data/diamond-age/geography.json -> sources[3] | `supersummary.com` | `https://www.supersummary.com/the-diamond-age/part-2-chapters-61-73-summary/` |
| Sheet `diamond-age` | data/diamond-age/book-01.json (“The Diamond Age”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/the-diamond-age/part-2-chapters-61-73-summary/` |
| Sheet `diamond-age-timeline` | data/diamond-age-timeline/geography.json -> sources[0] | `supersummary.com` | `https://www.supersummary.com/the-diamond-age/part-2-chapters-61-73-summary/` |
| Sheet `diamond-age-timeline` | data/diamond-age-timeline/book-01.json (“The Diamond Age”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/the-diamond-age/part-2-chapters-61-73-summary/` |
| Plate `the-diamond-age` | data/plates/stephenson.json -> the-diamond-age.sources[2] (1-based #3; cited by #6 (Illicit copy: Outside the contract)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Diamond_Age` |
| Plate `the-diamond-age` | data/plates/stephenson.json -> the-diamond-age.sources[6] (1-based #7; cited by #11 (Carl’s account: A possible search), #12 (Chapter 71: Final page), #13 (Closing chapters: Two rescues)) | `supersummary.com` | `https://www.supersummary.com/the-diamond-age/part-2-chapters-61-73-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/diamond-age.json`, create `.scratch/diamond-age/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~33 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `diamond-age` | `diagram:board` | `new` | **P2 (thin)** | `25,826 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: supersummary.com |
| `diamond-age-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `16,747 B` | `53,907 B` | `68,539 B` | `0.697` | 1 | 5 deficit(s): events: 19 < 28; routes: 1 < 5 and stops: 19 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `diamond-age-timeline` — Finding Miranda (P0, `timeline:chronicle`)

- **Directory:** `data/diamond-age-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.697` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** How does Nell recognise a person behind the stories? Follow the reader from her work for Madame Ping to the moment she closes the Primer. The princess’s quest and the reader’s search belong to different chapters.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `16,747 B` | **`53,907 B`** (p50: `68,539 B`) | **+37,160 B needed** | **FAIL** |
| `events` | `19` | `>= 28` | **+9 needed** | **FAIL** |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `11` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `19` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +21 | **FAIL** |
| `sources` | `2` | `>= 6` | **+4 needed** | **FAIL** |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `events: 19 < 28`
- `routes: 1 < 5 and stops: 19 < 40`
- `sources: 2 < 6`
- `dirBytes: 16747 < historical p25 53907`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 19, tracks: 4, links: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Diamond Age | 1 | 19 | 0 | 2 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `diamond-age-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `diamond-age-timeline`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/diamond-age.json`.
2. **Expand timeline journeys & stops** (currently `1` routes / `19` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
3. **Expand dated/located timeline events (+9 minimum, from 19 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
4. **Expand primary bibliography (+4 minimum, from 2 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
5. **Meet hard historical `p25` byte floor (+37,160 B minimum, from 16,747 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“The Diamond Age”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
7. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `diamond-age` — Three Primers (P2, `diagram:board`)

- **Directory:** `data/diamond-age/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** A commission and two copies
- **Current Sheet Note:** Read each binding from left to right. An open ring names the child in mind. The filled marks show whose hands hold the book. Focus on Harv to follow the theft and gift. Focus on Nell to see where the book and Miranda’s voice meet. The bindings and open leaves are schematic.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `25,826 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `73` | `>= 50` | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: supersummary.com`

**Current Content Inventory:** primitives: 73, mark types (6): text, key, shape, card, dot, link, sourced claims: 23.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Diamond Age | 0 | 0 | 0 | 4 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `diamond-age` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `diamond-age`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/diamond-age.json`.
2. **Protect hard `p25` byte floor**: currently `25,826 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/diamond-age.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/diamond-age.json` **COMPLETELY REPLACES** the work's object in `data/plates/stephenson.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-diamond-age` (`data/plates/stephenson.json`)
- **Current metrics:** 13 events, 8 sources, 6 places, 0 routes, 10 links.
- **Current `focus`:** One commission creates three contrasting educations. The kinship that matters most to Nell begins as a paid performance at a distance.
- **Current `limit`:** The opening and airship scenes have text witnesses. Guides distinguish the copies and the final interventions. The Mouse Army’s motives remain open.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/The_Diamond_Age`, `https://www.supersummary.com/the-diamond-age/part-2-chapters-61-73-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/diamond-age patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stephenson.json`, `data/plates/stephenson.json`, `docs/readings/stephenson.md`, and every existing file in `data/diamond-age/`, `data/diamond-age-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/diamond-age/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/diamond-age.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/diamond-age.js
   git diff --stat
   /usr/bin/node tools/generators/diamond-age.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/diamond-age.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/diamond-age.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: diamond-age-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/diamond-age-timeline/map.json --out .scratch/diamond-age-timeline/full
/usr/bin/python3 tools/preview.py --spec data/diamond-age-timeline/map.json --crop 0,0,700,480 --out .scratch/diamond-age-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/diamond-age-timeline/map.json --crop 700,0,700,480 --out .scratch/diamond-age-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/diamond-age-timeline/map.json --crop 0,480,700,480 --out .scratch/diamond-age-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/diamond-age-timeline/map.json --crop 700,480,700,480 --out .scratch/diamond-age-timeline/se
/usr/bin/python3 tools/preview.py diamond-age-timeline --reader --out .scratch/diamond-age-timeline/reader
# Sheet: diamond-age (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/diamond-age/map.json --out .scratch/diamond-age/full
/usr/bin/python3 tools/preview.py --spec data/diamond-age/map.json --crop 0,0,700,480 --out .scratch/diamond-age/nw
/usr/bin/python3 tools/preview.py --spec data/diamond-age/map.json --crop 700,0,700,480 --out .scratch/diamond-age/ne
/usr/bin/python3 tools/preview.py --spec data/diamond-age/map.json --crop 0,480,700,480 --out .scratch/diamond-age/sw
/usr/bin/python3 tools/preview.py --spec data/diamond-age/map.json --crop 700,480,700,480 --out .scratch/diamond-age/se
/usr/bin/python3 tools/preview.py diamond-age --reader --out .scratch/diamond-age/reader
# Also test --reader --select <node|event|item|visit|journey>=<ID> on desktop & phone for interactive callouts!
```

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
}' diamond-age diamond-age-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/diamond-age/map.json
/usr/bin/node tools/check.js --spec data/diamond-age-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/diamond-age/map.json --json
/usr/bin/node tools/review.js --spec data/diamond-age-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/diamond-age.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/diamond-age.js && git diff --stat

# 8. Validate patches/diamond-age.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/diamond-age.json","utf8"));
if(p.group!=="diamond-age")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/diamond-age.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stephenson.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `diamond-age-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `diamond-age` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `the-diamond-age`:** Complete replacement plate submitted in `patches/diamond-age.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Generator `tools/generators/diamond-age.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/diamond-age/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/diamond-age.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/diamond-age.json` (NEVER `tools/kit/write.js` or shared register files).

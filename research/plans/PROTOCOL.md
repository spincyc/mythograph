# Mythograph Master Execution & Quality Protocol

Read this file **in full** alongside your assigned individual plan (`research/plans/<NNN>-<group>.md`) before editing a single byte. Every rule below is mandatory. Nothing in this protocol is optional, and no rule may be relaxed to finish faster.

---

## 1. Mission, Isolation & Strict File Ownership

You are the **sole delegated editor** for the single source group assigned in your individual plan, working inside an isolated detached worktree.

### 1.1 Allowed vs. Forbidden File Paths

The coordinator enforces ownership mechanically via `.scratch/depth/group.js`:

```js
const owned = f =>
  packet.existing_sheets.some(s => f.startsWith('data/' + s + '/')) ||
  f.startsWith('tools/generators/' + id + '.') ||
  f === 'tests/' + id + '.test.js';
```

| Category | Rule |
| --- | --- |
| **Editable directly** | Only `data/<sheet>/` directories belonging to your assigned group, your group-exclusive generator (`tools/generators/<group>.js` or group-exclusive script named in your plan), and your group-exclusive focused test (`tests/<group>.test.js`) when updated to reflect verified new facts. |
| **Proposed ONLY via `patches/<group>.json`** | All shared register edits: `data/citations.json`, `data/plates/<subject>.json`, and `data/works/<subject>.json`. Create `patches/` (`mkdir -p patches`) and write `patches/<group>.json`. Even if no shared edits are needed, write `{"group":"<group>"}`. |
| **STRICTLY FORBIDDEN** | Never edit `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/*`, `data/works/*`, `docs/readings/*`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, `tools/depth.js`, `tools/review.js`, or any unassigned sheet/test. Never run `git commit`, `git push`, `git checkout`, or touch other worktrees. Never delegate to subagents. |
| **Transient scratch space** | Put ALL temporary downloads, evidence ledgers, PNG previews, and reports inside local `.scratch/`. Never leave stray untracked files outside `.scratch/` and `patches/<group>.json`. |

### 1.2 Generator Reproducibility Law

If your individual plan lists a generator script (`tools/generators/<group>.js` or group-specific script):
1. **NEVER** hand-edit generated `data/<sheet>/*.json` files out of sync with the generator.
2. Make every data and geometry change inside the generator (or its explicit data inputs), re-run the generator, and verify **byte-for-byte reproducibility** (`node <generator>` produces zero further `git diff`).
3. If your plan lists **no** generator for a sheet, edit `data/<sheet>/*.json` directly while preserving valid UTF-8 JSON with unique keys and consistent formatting.

### 1.3 `patches/<group>.json` Exact Schema (Enforced by `tools/merge-patches.js`)

Allowed top-level keys: `group` (required), `citations`, `plates`, `works`. Do **not** include `maps` or `taxonomy` during depth remediation unless explicitly instructed by the coordinator. Omit unused optional keys.

```json
{
  "group": "<group-id>",
  "citations": [
    {
      "url": "https://...",
      "type": "primary",
      "label": "Author, Title (Edition, Year), chapter/section description"
    }
  ],
  "plates": {
    "<work-id>": {
      "focus": "Plain present-tense focus summary.",
      "limit": "Plain statement of what the text leaves uncertain or off-stage.",
      "sources": [
        ["Author, Title (Publisher, Year), ch. X"],
        ["Publisher or Archive · Edition · Locator", "https://..."]
      ],
      "events": [
        ["Ch. 1", "Short event title", "Plain present-tense note under 45 words.", 1, "Optional place"]
      ]
    }
  },
  "works": {
    "<work-id>": {
      "field": ["Existing category", "Primary source label", "https://optional-url"]
    }
  }
}
```

**Four critical `merge-patches.js` footguns that break merges if violated:**
1. **`plates[workId]` is a COMPLETE replacement**: `merge-patches.js` executes `table[id] = plates[id]`. Always start from the full existing plate object in `data/plates/<subject>.json` (preserving `focus`, `limit`, `sources`, `events`, and any existing `places`, `routes`, `links`) and update it cleanly — never submit a partial plate object!
2. **`citations` deduplication**: Every URL used in a sheet's `geography.sources` or `book-*.json` `sources` that is NOT already in `data/citations.json` must be added to `citations`. **Check `data/citations.json` first**: if a URL already exists there, **omit it** from `patches/<group>.json` (re-submitting an existing URL with a different `label` or `type` throws `Conflicting citation`). Do not bulk-add unused URLs.
3. **Allowed `works[workId]` keys only**: `sheet`, `book`, `basis`, `question`, `opening`, `edition`, `field`, `marks`, `heading`, `limit`, `form`. Any other key throws `Invalid work patch`.
4. **Promoting a Wave 3 deferred work (`basis: "notice"` or `"register"` to `"direct"`)**: Requires ALL of the following together:
   - `plates[workId]` passing `validatePlate` with **>= 5 events** whose referenced `sources[e[3] - 1]` carries a valid web URL (`[label, "https://..."]`) or verified accessible excerpt evidence.
   - `works[workId]` containing `basis: "direct"`, `marks` (array of `>= 2` verified mark rows), `field`, `opening`, `question`, and `edition`.
   - Matching prose recommendation for `docs/readings/<subject>.md` written in `.scratch/report.md` (never edit `docs/readings/` directly).

---

## 2. Research Rigor, Primary Sources & Anti-Fabrication Law

Your memory tells you what to search for. **Your memory is NEVER a source.** Every single place, person, relation, event, journey stop, visit locator, architectural feature, and analytical claim you add or revise MUST be verified against primary text, local `research/` dossiers, or corroborated primary-edition witnesses.

### 2.1 Mandatory Internet Research Requirement

Primary web research is required for **EVERY** title in your group:
1. First read ALL local `research/` dossiers listed in your individual plan, plus `data/works/<subject>.json`, `data/plates/<subject>.json`, `docs/readings/<subject>.md`, and all existing `data/<sheet>/` files.
2. Then perform targeted web verification to corroborate editions, chapter/book/scene/line locators, late-book arcs, endings, and replacements for every blocked citation.
3. Document every search attempt — especially where an edition or late passage cannot be located — in `.scratch/report.md`.

### 2.2 Source Hierarchy Ladder (By Publication Status)

#### Track A — Public-Domain, Classical, Medieval & Pre-1930 Works (and Public-Domain Translations)
- **Read the primary text directly** from authoritative open repositories: Project Gutenberg, Wikisource, Perseus Digital Library, Internet Archive, Faded Page (Canada public domain, verifying edition), Sacred Texts (where reliable), Early English Books / Loeb / Folger Shakespeare Library (`⟨ ⟩` marks Quarto-only lines, `[ ]` marks Folio-only lines), or digitized scholarly editions.
- Search the actual text for every place name, personal name, distance, compass bearing, timeline date, and chapter/book/section/canto/line locator.
- Cite the exact translation, edition, and chapter/book/section/line (e.g., `Herodotus, Histories, trans. A. D. Godley (Loeb, 1920), Book 7, §§131–136` alongside its Perseus/Gutenberg URL).

#### Track B — In-Copyright Modern Works (Post-1930 Novels, Series, Short Fiction, Comics, Screen)
1. **Primary print / ebook edition (unlinked citation allowed)**: Plain printed citations with author, title, publisher/year, chapter, and episode (e.g., `Ursula K. Le Guin, A Wizard of Earthsea (Parnassus Press, 1968), ch. 7, “The Hawk’s Flight”`) are valid strings in `geography.sources`, `book-*.json` `sources`, `plate.sources` (`[label]` without URL), and `work.field` (`[category, label]`).
2. **Public Google Books snippet & TOC inspection**:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN-10-or-13>
   /usr/bin/python3 .scratch/depth/indexed.py <GOOGLE_BOOKS_ID>
   /usr/bin/python3 .scratch/depth/indexed.py <GOOGLE_BOOKS_ID> "<single search term>"
   ```
   Verify exact title and edition on every lookup. Cite only what a returned passage directly proves. **A missing snippet hit is NEVER evidence of absence.** Never copy passages verbatim into deliverables.
3. **Public OverDrive / LAPL ebook samples**:
   ```
   https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=<URL_ENCODED_TITLE_AUTHOR>
   ```
   Inspect `formats[].sample.href` for public library previews only. Respect rate limits.
4. **Author & publisher primary archives**: Author websites, author Goodreads blog posts (`goodreads.com/author_blog_posts/...` — ALLOWED), publisher PDF samples (Tor/Macmillan, Penguin, Orbit, Bloomsbury, Waterstones), maps/appendices/glossaries, interviews, and scholarly companions.
5. **Reputable critical rereads & specialized wikis** (ONLY to locate chapters/events when corroborated by two independent sources or confirmed against the primary edition): e.g., Reactor/Tor.com rereads, specialized fan encyclopedias (Tolkien Gateway, AWOIAF, Coppermind, Malazan Wiki, etc. — cross-check chapter numbers against primary edition TOC/snippets).
6. **Published copyrighted maps of invented worlds**: Use ONLY to verify relative cardinal directions ("X is north of Y"). **NEVER trace or copy their coastline or layout.**

#### Track C — Forthcoming, Anthology, Uncollected & Access-Limited Works
- Never fabricate scenes from blurbs or pre-order listings.
- If public reading access ends before the middle or ending of a volume, do **NOT** fake coverage. Complete every verified part accurately, leave genuine shortages visible, and record the **exact missing chapters/pages, URLs tried, and unresolved arcs** in `.scratch/report.md` so the coordinator can update `research/volume-review/reading-access.md`.

### 2.3 Hard Citation Bans (Mechanically Enforced)

1. **Blocked secondary/aggregator domains (`tools/citation-domains.js`)** — **ZERO** occurrences permitted anywhere in `data/<sheet>/`, `patches/<group>.json`, `plates`, `citations`, or `work.field`:
   - `supersummary.com` (and all subdomains)
   - `litcharts.com` (and all subdomains)
   - `sparknotes.com` (and all subdomains)
   - `shmoop.com` (and all subdomains)
   - `gradesaver.com` (and all subdomains)
   - `en.wikipedia.org` (and all subdomains)
   - `reddit.com` (and all subdomains)
   - `goodreads.com/book/show/` (book listing pages — note `goodreads.com/author_blog_posts/` IS allowed)
   - Machine-generated summary farms (Bookey, SoBrief, Blinkist, etc.) prove nothing — never use them.
2. **Unlicensed whole-text copy hosts (`tests/unlinked-sources.test.js`)** — **NEVER** link to:
   `scriptslug.com`, `wrouesnel.com`, `galacticjourney.org/stories`, `hushbugger.github.io`, `agnescameron.info`, `moodle2.units.it`, `readli.net`, `arena-attachments`, `tehne.com`, `thesuccessfulscreenwriter.com`, `lib.ru`, `springfieldspringfield.co.uk`, or any pirate/unauthorized whole-text mirror. If a printed edition was cross-checked against an unofficial transcription, **leave the transcription unlinked**, cite the printed edition (author, title, publisher/year, chapter/episode), and record provenance honestly in `.scratch/report.md`.
3. **No fake replacements**: When removing a blocked URL from a plate, sheet, or `work.field`, **NEVER** swap it for a bare publisher catalogue page or blurb that does not actually prove the plot/geography claim! Verify the claim in a primary witness, replace the claim with one the primary witness actually supports, or remove/mark the claim as unresolved.

### 2.4 Full-Arc & Ending Coverage Mandate

A high byte count derived solely from Chapter 1 or an opening ebook sample is a **FAILURE**:
- Give **proportional coverage to EVERY volume** in the group (do not pack Book 1 with 10 routes and leave Books 2–5 with 0–1 routes).
- Verify and represent **four phases of every volume**: Opening / Inciting departure, Midpoint / Escalation, Climax / Convergence, and **Final Chapters / Ending / Epilogue**.
- Document explicitly in `.scratch/report.md` how every volume and every ending is represented on each sheet and plate, and list any unresolved chapters.

### 2.5 Mandatory Evidence Ledger (Complete BEFORE Editing Any JSON)

Create `.scratch/<group>/evidence.md` before modifying any generator or JSON file:

```markdown
| Target Sheet / Plate | Element to Draw (Place / Person / Route / Event / Layer) | What the Source Says (Plain Prose, <45 words) | Primary Source (Edition + URL if web) | Exact Locator (Book / Ch. / Scene / Line) | Certainty (`yes` / `partly` / `guess`) |
| --- | --- | --- | --- | --- | --- |
```

- Every new place, route visit, timeline event, genealogical edge, architectural structure group, board claim, and analytical diagram entry must trace to a row in this table.
- If a fact is inferred from geography or sequence, mark `guess` (and mark it `estimate` / `inferred` / `disputed` / `false-belief` in the sheet data and note).

---

## 3. Hard Depth, Byte & Integrity Floors (`tools/depth.js`)

**BOTH** the historical `p25` byte floor **AND** every structural + integrity + citation + coverage floor are **hard release gates**. Byte size alone never excuses a missing layer; passing structural counts never excuses falling below `p25`.

### 3.1 Master Floor Reference Table (All Chart Families)

`dirBytes` = sum of exact file sizes (bytes) of all top-level `*.json` files directly inside `data/<sheet>/`. **NEVER pad whitespace, repeat entries, or bloat strings to meet `dirBytes`.** Reach `dirBytes` exclusively by adding genuinely researched scenes, stops, `route.visits`, passages, relief, architectural detail, events, links, and locators.

| Family / Archetype | Hard `dirBytes` Floor (`p25`) | Family Median (`p50`) | Required Structural Floors |
| --- | ---: | ---: | --- |
| `land` (non-survey) | **74,602 B** | 135,825 B | `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (rivers+hills+ridges), `coastVertices >= 5` per coast polygon |
| `land` (`survey: true`) | **74,602 B** | 135,825 B | `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5` |
| `genealogy` | **40,861 B** | 55,608 B | `routes >= 4`, `stops >= 20`, `sources >= 6`, `dirBytes >= 40,861` (plus `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11` for rich family topology) |
| `timeline:chronicle` / `warp` / `clock` / `cycle` | **53,907 B** | 68,539 B | `events >= 28`, `tracks >= 3`, `links >= 4`, `routes >= 5` OR `stops >= 40` (**aim for BOTH** `routes >= 5` AND `stops >= 40`), `sources >= 6` |
| `timeline:braid` | **53,907 B** | 68,539 B | `events >= 28`, `strands` (`ribbons`) `>= 3`, `links >= 4`, `routes >= 5` OR `stops >= 40` (**aim for BOTH**), `sources >= 6` |
| `elevation` | **203,295 B** | 292,050 B | `structures >= 350`, `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5` |
| `stars` | **42,365 B** | 62,881 B | `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6` |
| `diagram:board` | **23,148 B** | 29,005 B | `spec >= 50` distinct meaningful primitives, `>= 2` mark types, sourced claims (`id` + `note` + `locator`), `sources >= 4` |
| `diagram:*` (14 analytical forms) | **23,148 B** | 29,005 B | `dirBytes >= 23,148` (exceeds both 20 KiB structural & p25 byte floor), `sources >= 4`, **ALL required layers populated** (core layers `>= 4`, other layers `>= 1`) |

### 3.2 Exact Required Layers for All 14 Analytical Diagram Archetypes

Core layers (marked **bold**, minimum **4**) and supporting layers (minimum **1**):

| Archetype | Required `geography.spec` Layers | Visual & Epistemic Contract (`atlas/render/diagram-*.js`) |
| --- | --- | --- |
| `diagram:matrix` | `groups`, **`columns`**, **`rows`**, `cells.phase`, `cells.swatch`, `ribbons.tracks`, `motifs.lanes`, `substrip.items` | Structural correspondence & synchronization matrix with phase swatches, ribbon tracks, motif lanes, and episode scrubber. |
| `diagram:flow` | **`stages`**, `strands`, `counterThreads`, `artifacts`, `metricSeries.biomes`, `ledger.phases` | Minard-style campaign attrition & source-mirror flow across narrative stages, counter-threads, artifacts, and metrics. |
| `diagram:cosmology` | `astrolabe.rings`, **`astrolabe.nodes`**, `spine.steps`, **`matrix.rows`**, **`matrix.columns`**, `legend` | Concentric cosmology astrolabe paired with structural spine steps and role/system matrix. |
| `diagram:epistemic` | `containers`, **`entities`**, `transfers`, `tiers`, `key.boundaries` | Nested/overlapping Euler epistemic containment hulls, knowledge transfer vectors, and confidence tier ledger. |
| `diagram:faction-board` | `edgeTypes`, `hub.facets`, `zones`, **`edges`**, `ledgers` | Faction & polymorphic-entity evidence board with typed edges, hub facets, spatial zones, and side ledgers. |
| `diagram:phase-space` | `xAxis.bands`, `yAxis.bands`, `quadrants`, `contours`, `frontiers`, **`entities`**, **`vectors`**, `legend`, `strip.milestones` | 2D scientific phase-space plot with measurable bands/quadrants/contours/frontiers, movement vectors, and milestone strip. |
| `diagram:mandala` | `dial.phases`, `tracks`, **`nodes`**, `bridges`, `chords`, `callouts`, `panels`, `legend.encodings` | Horological/cyclical mandala wheel (open relay or closed 360° cycle) with bridges, chords, callouts, and detail panels. |
| `diagram:cast-hierarchy` | `groups`, `tiers`, **`vectors`**, `splitPanel.columns`, `matrixPanel.rows` | Stratified pyramid/realm tower with mobility/rebellion vectors, schism/patronage split panel, and correspondence matrix. |
| `diagram:itinerary` | **`stations`**, `travelers`, `panels`, `samples` | Marey space-time itinerary chart separating confirmed dwells, sightings, requested stays, scale breaks, and uncertain transit gaps. |
| `diagram:ledger` | `accounts`, **`entries`**, `anchors`, `notes` | Transfer & consequence ledger separating valuations/claims from verified custody transfers — never inventing fake numeric totals. |
| `diagram:testimony` | `propositions`, `carriers`, `witnesses`, **`actions`**, `attributions` | PROV-O testimony & transmission graph separating origin propositions, material carriers, witness disclosures, and competing attributions. |
| `diagram:forks` | **`stages`**, **`states`**, `gates`, `transitions`, `anchors` | Counterfactual & condition fork tree separating pivot gates, canonical branches, hypothetical branches, disputed paths, and outcomes. |
| `diagram:score` | `sections`, `staves`, **`cues`**, `anchors` | Multi-stave performance/acoustic score separating external cues, spoken/sung voices, and internal recollections on a measure ruler. |
| `diagram:concordance` | **`motifs`**, `excerpts`, `anchors`, PLUS (`rows` OR (`units` + `cells`)) | Calibrated textual units × motifs concordance grid with positional tick strips, marginal histograms, and passage excerpts. |

### 3.3 Integrity Rules Enforced by `tools/depth.js` (Anti-Gaming Gate)

Even if raw counts appear high, `integrity()` rejects the sheet if:
- **Duplicate sources**: Sources are whitespace-normalized (`s.trim().replace(/\s+/g, " ")`) and deduplicated.
- **Trivial or duplicate routes**: A route counts ONLY if `(stops.length > 2 && distinct(stops) > 1)` OR `(visits.length === 2 && visits[0].locator !== visits[1].locator)`. Duplicate `[stops, visitLocators]` pairs count once!
- **Duplicate passages, relief, structures, events, or board primitives**: Exact JSON duplicates are stripped (`events` deduplicated by `[name, locator, track]`).
- **Hollow boards**: A `diagram:board` must have `>= 2` distinct mark types AND sourced claims (`m.id && m.note && m.locator`).

---

## 4. Visual Quality, Composition, Typography & Reader Standards

### 4.1 Six Gold-Standard Model Sheets (Preview Before Drawing!)

Before designing or modifying any sheet, render and inspect at least two passing models — especially the model matching your sheet's form:

| Sheet ID | Form | What It Teaches |
| --- | --- | --- |
| `necromancers` | Cutaway (`elevation`) | Seven tales, seven distinct architectural scenes cut open at consistent floor scale. |
| `dune-genealogy` | Family Tree (`genealogy`) | Clear generational tiers, shared marriage bus lines, minimal crossings, zero lines piercing cards. |
| `solar-blue-green` | Map (`land`) | Organic coastlines, numbered sequence captions, detail concentrated where action occurs, fading edges where text is silent. |
| `red-rising-mercury` | Campaign + Inset (`land`) | Multi-panel composition with broad campaign arcs paired with a larger-scale city inset. |
| `outer-dark` | Itinerary / Board | Unplaceable country rendered honestly as parallel traveller strips converging at a clearing. |
| `treasure-island` | Island Map (`land`) | Exact scale and distances derived from primary text (`9 × 5 miles`), organic headlands, clear hierarchy. |

### 4.2 Eight Non-Negotiable Visual Quality Criteria

1. **Could not belong to another book**: Cover the title — the visual silhouette and structure must unmistakably belong to THIS work.
2. **One idea seen in five seconds**: The largest element on the `1400×960` canvas is what the book actually turns on.
3. **100% text-true**: Every place, person, link, and event has a primary source and chapter/scene locator; every guess is marked as an estimate/inferred/disputed claim.
4. **Satisfies an expert reader**: All major characters, locations, campaigns, subplots, and the ending are present under the names the book uses.
5. **Effortlessly legible**: `1400×960` coordinate grid, **14-unit margin** inside the frame (`x: 14..1386`, `y: 14..946`), minimum comfortable desktop type **11** (absolute mechanical floor `>= 7`), zero label overlaps, zero hidden/truncated text (`…`), zero lines cutting through unrelated cards.
6. **Balanced composition**: Related clusters stay close, one clear visual path leads the eye, breathing room exists, and NO quarter is bare or overcrowded.
7. **Plain, concrete English prose**:
   - **Titles**: Name the place or idea as the book names it (NOT `"Work · Spatial Analysis"`).
   - **Sheet note**: `<= 120` words (unless a numbered chronology), stating what is shown, what the text supplies, and what is estimated.
   - **Item / visit / event notes**: Present tense, **2–3 short sentences, `< 45` words**, saying concretely who does what.
   - **On-sheet captions**: **`<= 7` words**.
   - **Typography**: Use **curly quotes** (`‘ ’ “ ”`), **no exclamation marks**, no meta-jargon (`witness`, `canonical sequence`, `liminal nexus`, `uncertainty envelope`, `epistemic transfer`, `narrative topology`, `custodial ledger`).
8. **Works interactively in the dynamic reader**: Every book/volume filter highlights meaningful routes or elements; `route.visits` carries stable unique `id`, precise `locator`, plain narrative `note`, and valid book-local `refs` (0-based indices into `book.sources`!) so dynamic genealogy, timeline, and map callouts cite the exact chapter on click.

### 4.3 Rejected Anti-Patterns (Never Produce These)

- Tables dressed up as diagrams.
- Generic identical boxes-and-arrows slides.
- Wheels/circles used merely because wheels look mystical.
- Axes with unmeasurable made-up quantities.
- Egg-shaped islands in empty seas; straight-line scissor-cut coastlines; evenly spaced rows of copy-pasted hills.
- Straight-line journeys slicing through oceans, walls, or mountain ranges instead of routed `passages`.
- A single-chapter chart purporting to represent a multi-book series.
- Five lonely cards floating on an empty `1400×960` canvas.

### 4.4 Mandatory 4-Round Visual Inspection Loop (NEVER Work Blind!)

Set the environment variables once in every shell invocation:
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
```

For **EVERY** modified sheet `<ID>`, you MUST render AND **visually inspect the actual PNG files** (`view_image` / image reader) across **at least 4 distinct iteration rounds** (or until all 7 critique questions pass cleanly):

1. **Full-sheet render**:
   ```sh
   /usr/bin/python3 tools/preview.py --spec data/<ID>/map.json --out .scratch/<ID>/r1
   ```
2. **All 4 quadrant close-up crops** (to catch label collisions, micro-type, clipped captions, messy intersections):
   ```sh
   /usr/bin/python3 tools/preview.py --spec data/<ID>/map.json --crop 0,0,700,480 --out .scratch/<ID>/r1-nw
   /usr/bin/python3 tools/preview.py --spec data/<ID>/map.json --crop 700,0,700,480 --out .scratch/<ID>/r1-ne
   /usr/bin/python3 tools/preview.py --spec data/<ID>/map.json --crop 0,480,700,480 --out .scratch/<ID>/r1-sw
   /usr/bin/python3 tools/preview.py --spec data/<ID>/map.json --crop 700,480,700,480 --out .scratch/<ID>/r1-se
   ```
3. **Interactive reader check (desktop `1360×900` + phone `390×844` + selection callout)**:
   ```sh
   /usr/bin/python3 tools/preview.py <ID> --reader --out .scratch/<ID>/reader
   /usr/bin/python3 tools/preview.py <ID> --reader --select <node|event|item|visit|journey>=<VALUE> --out .scratch/<ID>/reader-sel
   ```
4. **Answer ALL 7 visual critique questions aloud in `.scratch/report.md` after viewing the PNGs**:
   1. What do my eyes hit in the first 3 seconds — is it what the book turns on?
   2. Cover the title: could this picture belong to a different book?
   3. Which quarter is bare? Which area is crowded?
   4. Do any labels touch, sit over a line/mark, truncate with `…`, or read ambiguously?
   5. Can I trace every route/line/edge from start to finish with a finger without losing it?
   6. What would a devoted reader of this work say is missing or wrong (especially in the later volumes and ending)?
   7. Which part looks machine-generated in a hurry (straight coasts, uniform spacing, repetitive boxes, lines piercing cards)?

**Fix the biggest structural/compositional flaw FIRST** (do not tweak 2-pixel offsets on a weak layout). Record what changed between each round in `.scratch/report.md`.

---

## 5. Mandatory Automated Verification Pipeline

Run ALL applicable checks from your worktree root after your final edit (never skip, never silence errors, never delete test assertions):

```sh
# 1. Exact depth, byte floor, integrity, and weak-citation measurement for EVERY sheet <ID>
/usr/bin/node -e '
const fs = require("fs"), path = require("path");
const d = require("./tools/depth");
const { compile } = require("./engine/spec");
const ref = JSON.parse(fs.readFileSync("research/depth-reference.json", "utf8"));
const p25 = {};
for (const r of ref.sheets) (p25[r.chart] ??= []).push(r.metrics.dirBytes);
for (const [k, v] of Object.entries(p25)) { v.sort((a,b)=>a-b); p25[k] = v[Math.floor(v.length*0.25)]; }
for (const id of process.argv.slice(1)) {
  const dir = path.join("data", id);
  const bytes = fs.readdirSync(dir).filter(f=>f.endsWith(".json")).reduce((n,f)=>n+fs.statSync(path.join(dir,f)).size, 0);
  const w = compile({ spec: path.join(dir, "map.json"), reliefTier: "none" }).worlds[0];
  const row = d.measure(w, bytes);
  console.log(id, "| bytes:", bytes, "/", p25[row.chart], "| weak:", row.weak.length, "| metrics:", JSON.stringify(row.metrics));
}
' <SHEET_ID_1> <SHEET_ID_2> ...

# 2. Spec & style validation (zero NaN/undefined/out-of-bounds crop errors)
/usr/bin/node tools/check.js --spec data/<ID>/map.json

# 3. Mechanical art director (ZERO `must`, ZERO severe `look`, ZERO `Line through a card` / `Crossing lines`, resolve prose/quote/jargon/citation `look` items)
/usr/bin/node tools/review.js --spec data/<ID>/map.json --json

# 4. Canonical link & reference integrity
/usr/bin/node tools/lint-canon.js

# 5. Genealogy and timeline geometry gate (REQUIRED whenever group has ANY genealogy or timeline sheet)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests (whenever present)
/usr/bin/node --test tests/<GROUP>.test.js

# 7. Generator byte-for-byte reproducibility (whenever generator exists)
/usr/bin/node tools/generators/<GROUP>.js && git diff --stat

# 8. Patch JSON validation (dry-run check of patches/<GROUP>.json syntax & no blocked URLs)
/usr/bin/node -e '
const fs = require("fs");
const { weakLinks } = require("./tools/citation-domains");
const p = JSON.parse(fs.readFileSync("patches/<GROUP>.json", "utf8"));
if (p.group !== "<GROUP>") throw Error("Wrong group in patch");
const s = JSON.stringify(p);
const bad = weakLinks(s);
if (bad.length) throw Error("Blocked URL in patch: " + bad.join(", "));
console.log("Patch OK:", Object.keys(p));
'

# 9. Whitespace & file-ownership audit
git diff --check
git status --short
```

---

## 6. Mandatory Handoff Artifacts

Before finishing, ensure ALL three deliverables are complete and uncommitted in your worktree:

1. **Owned repository changes**: Updated `data/<sheet>/` files (regenerated cleanly if a generator exists), updated generator (if any), and updated focused test (if any) — **ZERO** edits outside your group's ownership list.
2. **`patches/<group>.json`**: Valid JSON matching Section 1.3 (`{"group":"<group>"}` at minimum; complete replacement plates, deduplicated new web citations, and `works` patches for any `field` or Wave-3 updates).
3. **`.scratch/report.md`**: Structured handoff report containing:
   - Exact before/after `dirBytes` and metric table for EVERY sheet in the group.
   - Complete list of all new/verified primary sources (with Markdown links, editions, ISBNs/IDs, and provenance notes for any unlinked printed sources).
   - How EVERY volume and EVERY volume's **ending** is represented on each sheet and plate.
   - Per-sheet visual inspection log (what changed across Rounds 1–4+, what `review.js` and `platform.test.js` reported, desktop & phone reader observations, and any subtle flaw you like least).
   - Exact proposed `docs/readings/<subject>.md` prose updates (if any `work.field` or Wave-3 entry changed).
   - Explicit list of any remaining **reading-access limits** (exact chapters/pages missing, searches performed, URLs tried) so the coordinator can track them honestly.

---

## 7. Disqualifying Shortcuts — STOP and Redo If ANY Apply

- You stopped after fixing 1 sheet while sibling sheets in your group still fail `depth.js`.
- You padded JSON with dummy stops, 2-stop hops without distinct cited locators, duplicate entries, decorative hills/structures, or bloated prose just to cross `p25`.
- You left ANY blocked domain (`supersummary`, `litcharts`, `sparknotes`, `shmoop`, `gradesaver`, `en.wikipedia.org`, `reddit.com`, `goodreads.com/book/show/`) on a sheet, plate, or `work.field`.
- You linked to an unlicensed whole-text copy host (`lib.ru`, `scriptslug.com`, etc.).
- You swapped a blocked citation for a publisher blurb that does not support the factual claim.
- You only researched Chapter 1 / an opening sample and omitted the middle, climax, or ending of any volume.
- You submitted a partial plate object in `patches/<group>.json` that drops existing events.
- You edited `data/<sheet>/*.json` by hand without updating its generator (`tools/generators/<group>.js`).
- You did not render AND inspect PNG images (full sheet + 4 quadrant crops + interactive reader) via image viewing.
- You edited a shared file (`data/collection.json`, `data/plates/*`, `data/works/*`, `data/citations.json`, `tools/kit/write.js`, etc.) directly instead of using `patches/<group>.json`.

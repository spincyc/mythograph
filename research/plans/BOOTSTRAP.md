# Mythograph Cold-Agent Single-Source Bootstrap

This file is the **single entrypoint** for running a cold AI agent on the next open item in [`ORDER.md`](ORDER.md) from start to finish, consulting and refining [`EXPERIENCE.md`](EXPERIENCE.md) on every iteration.

## Single-Line Invocation Prompts

Copy-paste one line to launch a cold agent:

- From the workspace root (`/home/ksh/git/worktrees/codex/mythograph`):
  ```text
  Follow spincyc/mythograph/research/plans/BOOTSTRAP.md
  ```
- From inside the repository (`spincyc/mythograph`):
  ```text
  Follow research/plans/BOOTSTRAP.md
  ```
- To target a specific item instead of the next open row:
  ```text
  Follow spincyc/mythograph/research/plans/BOOTSTRAP.md for wizard-knight
  ```

---

## Scope & Mode Precedence Contract

1. **Exactly one item per run.** Complete the single selected item from `ORDER.md`, commit it cleanly on `feature/mythograph`, report the result, and **STOP**. Never chain into a second item automatically.
2. **Single-agent end-to-end mode (Worker + Integrator).** [`PROTOCOL.md`](PROTOCOL.md) and [`gene-wolfe/COMMISSIONING.md`](gene-wolfe/COMMISSIONING.md) were written for isolated parallel worker worktrees. When invoked through `BOOTSTRAP.md`:
   - **Strictly binding (zero exceptions):** Every research, primary-source, citation-domain, anti-fabrication, Gene Wolfe 4-tier epistemic, generator-reproducibility, `depth.js` / `checkNewMap()`, `review.js`, 4-round visual PNG QA, and test-verification law in `PROTOCOL.md` and `COMMISSIONING.md`.
   - **Superseded only by sequential mode:** For **Path R (existing group remediation)**, the isolated-worktree handoff prohibitions (`leave uncommitted`, `never run merge-patches.js / guide.js / depth-report.js / git commit`) are superseded — you author, merge shared registers, regenerate guides/audits, and commit directly on `feature/mythograph`. For **Path C (new Wolfe novel commissioning, items `5–20`)**, commit Layer A deliverables (`research/gene-wolfe/`, `tools/generators/`, `data/<sheet>/`, `tests/<group>.test.js`, `patches/<group>-commissioning.json`) directly on `feature/mythograph`, keeping frozen Wave-41/42 shared corpus registers untouched until a dedicated Layer B wave-registration pass.
3. **Hard safety stops:**
   - Never switch off `feature/mythograph` and never commit to `main`.
   - Never run `git push` automatically; print the push command at the end instead.
   - Never stage, edit, move, or delete pre-existing untracked files or unrelated user changes.

---

## Phase 0 — Preflight & Deterministic Next-Item Selection

Run these checks first:

```sh
REPO=$(git rev-parse --show-toplevel 2>/dev/null || echo "$PWD/spincyc/mythograph")
cd "$REPO"
git branch --show-current
git status --short
export PYTHONPATH="$REPO/.scratch/depth/python"
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
node -v
"$PYTHON" -c "import playwright, PIL, numpy; print('Python visual stack OK')"
```

1. **Verify clean tracked tree:** If `git branch --show-current` is not `feature/mythograph`, STOP. If `git status --short` shows **modified or staged tracked files** from an unfinished run, STOP and ask the user before proceeding. Record all pre-existing untracked (`??`) paths so you never stage or touch them.
2. **Verify visual stack:** If Playwright/Pillow/NumPy fails to import, STOP and fix or locate the Python environment before starting visual QA.
3. **Select the item from [`ORDER.md`](ORDER.md):**
   - If the user named a group, novel, or order number (`for <target>`), select that exact row.
   - Otherwise, select the **first row whose `Status` is `[ ]`**.
4. **Cross-check live repo truth (self-healing queue):**
   - **Existing group remediation (`research/plans/<NNN>-<group>.md`):** Check `research/depth-audit.json` (and any `work.field` / Wave-3 items listed in the plan). If every sheet in the group already has `status: "pass"`, `0` flagged plates, and no remaining `work.field` / Wave-3 work, update its `ORDER.md` row to `[x] <commit-or-date>` and advance to the true first open `[ ]` row.
   - **New Wolfe novel (`research/plans/gene-wolfe/<NN>-<novel>.md`):** Verify its planned sheet directories (`data/<sheet-id>/`) and `patches/<group>-commissioning.json` do not already exist.
   - **Worktree salvage flag (`In-flight WT` / `Staged WT`):** Run `git worktree list`. If the referenced worktree exists on disk, inspect it per the plan's diagnostic banner before editing; if absent, build cleanly on `feature/mythograph`.
5. **Mandatory reading order (read in full before editing any file):**
   1. [`research/plans/EXPERIENCE.md`](EXPERIENCE.md)
   2. [`research/plans/PROTOCOL.md`](PROTOCOL.md)
   3. [`research/plans/gene-wolfe/COMMISSIONING.md`](gene-wolfe/COMMISSIONING.md) *(required when `Category` is `New Wolfe Novel`)*
   4. The selected item's plan file
   5. All local dossiers, existing `data/<sheet>/`, `data/works/<subject>.json`, `data/plates/<subject>.json`, and `docs/readings/<subject>.md` entries for the item
   6. Run `rg` across `tests/` for every sheet ID, work ID, and group ID in the item so you know every pinned oracle, label string, array index, and browser-parity expectation up front.

---

## Phase 1 — Primary Research & Pre-Edit Evidence Ledger

1. Follow `PROTOCOL.md` §2 (Track A public-domain texts, Track B verified editions + Google Books indexed snippets + publisher excerpts + corroborated scholarship, Track C honest access ceilings). For Gene Wolfe items, enforce `COMMISSIONING.md` §2.2 four-tier epistemic tagging (`canonical`, `inferred`, `disputed`, `false-belief`).
2. When `.scratch/depth/indexed.py` is available, use it for Google Books ISBN / `BOOKID` TOC and snippet checks; otherwise use web search / URL fetch against primary sources and catalogs.
3. Write **`.scratch/<group>/evidence.md`** tracing every new or revised place, person, relation, event, stop, locator, and replacement citation **before** editing any JSON or generator.
4. **Honest blocker stop (Track C):** If legitimate primary-text access genuinely blocks completing the item without fabrication, do **not** guess or pad. Document every search attempted in `.scratch/<group>/report.md`, mark the row `[!]` in `ORDER.md` with a concise blocker note, record any reusable search finding in `EXPERIENCE.md`, commit only clean documentation/status changes (never broken or partial failing data), and STOP.

---

## Phase 2 — Authoring, Reproducibility & Register Integration

Choose the path matching the item's `Category` in `ORDER.md`:

### Path R — Existing Corpus Group Remediation (including Plate-Only & Wave-3)
1. **Generators first:** If the plan names a generator (`tools/generators/<group>.js` or group script), make all data/geometry changes inside the generator and run it **twice** to confirm byte-for-byte reproducibility (`git diff --stat` unchanged on run 2). Otherwise edit `data/<sheet>/*.json` directly.
2. **Resolve all deficits:** Meet every `depth.js` structural/byte/layer/geometry floor without padding, clear `review.js` `must` and resolvable `look` items, eradicate 100% of blocked citation domains across sheets, plates, and `work.field`, and preserve test-pinned strings/indices discovered in Phase 0.
3. **Update focused & oracle tests:** Update `tests/<group>.test.js` (if present) and any legitimately impacted oracle projection (e.g., `tests/canon-oracles.test.js` `expectedProjection()` when adding interactive diagram targets).
4. **Merge shared registers via `patches/<group>.json`:**
   - Author `patches/<group>.json` per `PROTOCOL.md` §1.3 (always using full replacement plate objects and deduplicating against `data/citations.json`).
   - Run `node tools/merge-patches.js` (which validates ownership/citations, updates `data/plates/*`, `data/works/*`, `data/citations.json`, runs `node tools/guide.js`, and removes the consumed patch file).
   - **Prune orphaned retired URLs:** For every blocked URL removed from this group, check `rg` across `data/`; if `0` references remain outside `data/citations.json`, remove the orphaned entry from `data/citations.json`.
   - If the plan includes `work.field` or Wave-3 promotions, update the matching entry in `docs/readings/<subject>.md` and re-run `node tools/guide.js`.
   - If a Wave-6 reading-access gap was fully resolved, remove the cleared sheet IDs from `research/volume-review/reading-access.md`.

### Path C — New Gene Wolfe Novel Commissioning (`ORDER.md` Items `5–20`)
**Important corpus-register constraint:** `tools/works.js` and `tools/inventory.js` bind every registered work in `data/works/*.json` to the frozen Wave 41/42 verification registers (`research/verification-v6/` and `research/verification-v7/`), and `tests/taxonomy.test.js` binds live `collections` to `research/unification-v3/corpus-taxonomy.json`. Therefore, execute each new novel cleanly as **Layer A** on `feature/mythograph` (leaving shared registers untouched until a dedicated Layer B schema-extension & wave-registration commit):
1. **Layer A deliverables (committed on `feature/mythograph`):**
   - Permanent research dossier: `research/gene-wolfe/<slug>.md`
   - Deterministic generator: `tools/generators/<group>.js` (verified byte-identical across 2 runs)
   - New sheet directories: `data/<sheet-id>/` *(note: `tools/guide.js` requires registered timeline sheet IDs to end in `-timeline`; either use `<slug>-timeline` or record the `guide.js` requirement in the commissioning patch)*
   - Standalone focused test suite: `tests/<group>.test.js` (loading sheets via `compile({ spec: "data/<sheet-id>/map.json", reliefTier: "none" })` so it passes both before and after Layer B registration)
   - Structured registration payload: `patches/<group>-commissioning.json` (matching `COMMISSIONING.md` §1 Layer A item 6 — never run `tools/merge-patches.js` on it)
2. **Standalone visual & reader build:** Build standalone reader HTML via `node tools/build.js --spec data/<sheet-id>/map.json --out .scratch/<group>/<sheet-id>-reader.html` and complete all 4 rounds of full + 4-quadrant PNG inspection.
3. **Leave shared registers untouched** (`data/works/*`, `data/plates/*`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `docs/readings/*`, `research/depth-audit.json`) so existing corpus CI stays 100% green while Layer A novels accumulate cleanly for Layer B wave integration.

---

## Phase 3 — Mandatory 4-Round Visual Inspection Loop

For **every** modified or new sheet `<ID>`, render AND **visually inspect the actual PNG files** across `>= 4` rounds (fixing structural/layout flaws in Rounds 1–2 and typographic/prose polish in Rounds 3–4):

```sh
# Full sheet + 4 quadrant crops (700x480 each)
"$PYTHON" tools/preview.py --spec "data/<ID>/map.json" --out ".scratch/<group>/<ID>-rN"
"$PYTHON" tools/preview.py --spec "data/<ID>/map.json" --crop 0,0,700,480 --out ".scratch/<group>/<ID>-rN-nw"
"$PYTHON" tools/preview.py --spec "data/<ID>/map.json" --crop 700,0,700,480 --out ".scratch/<group>/<ID>-rN-ne"
"$PYTHON" tools/preview.py --spec "data/<ID>/map.json" --crop 0,480,700,480 --out ".scratch/<group>/<ID>-rN-sw"
"$PYTHON" tools/preview.py --spec "data/<ID>/map.json" --crop 700,480,700,480 --out ".scratch/<group>/<ID>-rN-se"

# Interactive reader (desktop 1360x900 + phone 390x844 + selection & Back check)
# Path R (registered sheet):
"$PYTHON" tools/preview.py <ID> --reader --select <KEY=VALUE> --check-back --out ".scratch/<group>/<ID>-reader"
# Path C (unregistered Layer A sheet):
"$PYTHON" tools/preview.py --spec "data/<ID>/map.json" --reader --select <KEY=VALUE> --check-back --out ".scratch/<group>/<ID>-reader"
```

Log every round's changes and answers to all 7 visual critique questions (`PROTOCOL.md` §4.4) in `.scratch/<group>/report.md`.

---

## Phase 4 — Verification, Audit Regeneration & Site Parity

Run the verification block matching your path after your final edit and fix any failure before committing:

### Phase 4R — Existing Group Remediation Verification
```sh
# 1. Sheet spec, mechanical art director, and canon integrity
for id in <SHEET_IDS>; do
  node tools/check.js --spec "data/$id/map.json"
  node tools/review.js --spec "data/$id/map.json" --json
done
node tools/lint-canon.js

# 2. Regenerate depth-audit.json and 3-revision depth-report.md (cache historical baselines once)
node tools/depth.js --write research/depth-audit.json
mkdir -p .scratch/depth-main
if [ ! -f .scratch/depth-main/audit.json ]; then
  git archive e7d32d1c data | tar -x -C .scratch/depth-main
  node tools/depth.js --spec .scratch/depth-main/data/collection.json --write .scratch/depth-main/audit.json
fi
if [ ! -f .scratch/depth-main/start.json ]; then
  git show f94fd117:research/depth-audit.json > .scratch/depth-main/start.json
fi
node tools/depth-report.js .scratch/depth-main/audit.json .scratch/depth-main/start.json > research/depth-report.md
node tools/depth.js --check

# 3. Confirm every sheet in this item passes depth.js (guard against typo; plate-only groups have 0 sheets)
node -e '
const a = JSON.parse(require("fs").readFileSync("research/depth-audit.json", "utf8"));
const [g, allowZero] = process.argv.slice(1);
const rows = a.sheets.filter(s => s.group === g);
if (!rows.length && allowZero !== "--plate-only") throw Error("No sheets found for group: " + g);
const badS = rows.filter(s => s.status !== "pass");
const badP = a.plates.filter(p => p.group === g);
console.log(g, "sheets:", rows.length, "failing:", badS.length, "flagged plates:", badP.length);
if (badS.length || badP.length) { console.error(badS, badP); process.exit(1); }
' <GROUP_ID>

# 4. Unit & regression tests (plus tests/<group>.test.js and any test mentioning touched sheets)
PYTHON="$PYTHON" node --test \
  tests/inventory.test.js \
  tests/guide.test.js \
  tests/canon-oracles.test.js \
  tests/plate-language.test.js \
  tests/unlinked-sources.test.js \
  tests/library.test.js \
  tests/depth.test.js \
  tests/review.test.js
# If group has any genealogy or timeline sheet:
node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 5. Incremental site + standalone build, budgets, and live Chromium parity
make -j4 PYTHON=/usr/bin/python3 site budgets dist/mythograph-vector.html
"$PYTHON" tests/browser_parity.py --site _site
"$PYTHON" tests/works_browser.py --site _site --standalone dist/mythograph-vector.html
```

### Phase 4C — New Wolfe Novel Commissioning Verification (Layer A)
```sh
# 1. Generator byte-for-byte reproducibility
node "tools/generators/<GROUP_ID>.js" && node "tools/generators/<GROUP_ID>.js" && git diff --stat

# 2. Hard checkNewMap() depth/integrity/citation gate + check.js + review.js for EVERY new sheet
node -e '
const { checkNewMap } = require("./tools/depth");
for (const id of process.argv.slice(1)) { checkNewMap("data/" + id + "/map.json"); console.log("PASS checkNewMap:", id); }
' <SHEET_IDS>
for id in <SHEET_IDS>; do
  node tools/check.js --spec "data/$id/map.json"
  node tools/review.js --spec "data/$id/map.json" --json
done

# 3. Validate commissioning plate payload & blocked-domain scan on patches/<group>-commissioning.json
node -e '
const fs = require("fs");
const { validatePlate } = require("./engine/plates");
const { weakLinks } = require("./tools/citation-domains");
const raw = fs.readFileSync(process.argv[1], "utf8");
const bad = weakLinks(raw);
if (bad.length) throw Error("Blocked URL in commissioning patch: " + bad.join(", "));
const p = JSON.parse(raw);
validatePlate(p.plate, p.work.id);
console.log("PASS commissioning patch:", p.work.id);
' "patches/<GROUP_ID>-commissioning.json"

# 4. Focused novel suite + corpus-wide non-regression checks (confirm existing corpus stays 100% green)
PYTHON="$PYTHON" node --test \
  "tests/<GROUP_ID>.test.js" \
  tests/unlinked-sources.test.js \
  tests/inventory.test.js \
  tests/guide.test.js \
  tests/review.test.js
node tools/lint-canon.js
```

---

## Phase 5 — Curate Experience, Mark Queue, Commit & Stop

1. **Refine [`research/plans/EXPERIENCE.md`](EXPERIENCE.md)** (mandatory on every run):
   - Follow its Curation Contract: add genuinely reusable lessons discovered during this source, tighten or generalize existing bullets confirmed by this run, fix or prune any stale rule, and stay within the `<= 300`-line hard cap (`<= 260` target).
   - Add one compact row to the **Source Run Ledger** with `YYYY-MM-DD`.
2. **Update [`research/plans/ORDER.md`](ORDER.md):**
   - Flip the completed item's `Status` from `[ ]` to `[x] YYYY-MM-DD` (or `[!]` with exact blocker if access-blocked).
   - Update both the **Queue Status Summary** counts (`Completed`, `Open`, `Blocked`) AND the **Next open item** line at the top of `ORDER.md`.
3. **Audit & commit on `feature/mythograph`:**
   - Run `git diff --check` and inspect `git status --short`.
   - Stage **explicitly by path** ONLY files belonging to this item plus `research/plans/ORDER.md` and `research/plans/EXPERIENCE.md` — never pre-existing untracked files or `.scratch/`.
   - Commit using a quoted heredoc message describing the completed source and ending with:
     `Co-authored-by: factory-droid[bot] <138933559+factory-droid[bot]@users.noreply.github.com>`
4. **STOP and report:** Output a concise standalone summary covering:
   - Which item was completed (`Order #`, `Group / Novel`, before/after `depth.js` & `review.js` & visual QA rounds, tests/browser parity observed).
   - What lesson(s) were added/updated in `research/plans/EXPERIENCE.md`.
   - Which item is next (`[ ]`) in `research/plans/ORDER.md`.
   - The commit SHA and exact `git push` command (never push automatically).

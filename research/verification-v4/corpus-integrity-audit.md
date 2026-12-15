# Corpus integrity audit · Waves 1–34

[Reproducible ledger and checks](corpus-integrity-audit.json) · [Engineering assignments](master-integration-index.md) · [Audited tree](https://github.com/spincyc/mythograph/tree/ad3ad71b9a3c3805f09a7f0841687c77f789564d/research)

**362 pairs in 82 batches passed.** Every entry points to a nonempty brief and a parseable dossier. Every dossier occurs once in the batch sequence, in the same order and wave as the index. No missing files, duplicate dossier identifiers or orphan briefs or JSON files were found. The starting [Wave 28 tree](https://github.com/spincyc/mythograph/tree/dcb46f12ad942e4956854f6e875b8c890b36ed22/research) contributed 297 pairs. The 65 additions include five short stories in the final supplement to Wave 34.

## Two inventories

| Boundary | Pairs | JSON including index | Markdown including summary | Batches |
|---|---:|---:|---:|---:|
| Through Wave 34, commit `ad3ad71b9a3c3805f09a7f0841687c77f789564d` | 362 | 363 | 363 | 82 |
| With both Wave 35 handoffs | 364 | 365 | 365 | 83 |

The first inventory is frozen. The second is the envelope at publication. The replay loads the original index from Git, reconstructs its file list, checks the working tree against it and allows additional registered pairs from later waves. A changed historical file calls for a new reviewed baseline. Both inventories reserve exactly two administrative files, [INDEX.json](../INDEX.json) and [SUMMARY.md](../SUMMARY.md).

The stable join key is the repository-relative JSON path. For the identifier check, 212 earlier dossiers supply an explicit top-level `id`. The other 150 take their path relative to `research/` with the final `.json` removed. Test the union for collisions, including explicit IDs that might shadow a derived one. This fallback is an editorial convention. Local character, event and chapter IDs belong to their dataset. For example, two unrelated stories can both call a scene `return`. JSON decoding rejects duplicate object keys, malformed syntax and nonstandard numeric constants.

## Which Git object is being cited?

The checkout has full history. The audit resolves all 50 distinct full local commit strings in the frozen inventory, plus 50 abbreviated forms in baseline labels, revision fields and Git links. They identify 51 distinct local commits because [one engineering change](https://github.com/spincyc/mythograph/commit/cf9795b11cb184a3f03160051639f69094535048) is cited in short form only. The check sends the tokens to `git cat-file --batch-check` and requires a commit with the matching prefix for each. A missing or ambiguous token fails. The 50 fully specified revisions are ancestors of the audited tree. The current inventory also resolves the handoff baseline itself.

The index supplies explicit per-dossier baselines on 229 of the earlier rows and per-batch baselines on 48 of the 82 batches. The audit preserves that distinction and checks the index-level history as recorded. No dates or revisions were filled in for old records. It also checks nested baseline and snapshot fields.

The [Homer passages](../scenes-v2/homer.md) cite a [Perseus Git commit](https://github.com/PerseusDL/canonical-greekLit/commit/daa9bbe6fd77ade271b9fd90838dddd1edb6ea55). Its SHA was verified in the upstream repository at review. The offline run keeps it separate. A Wikisource revision, for example [Tacitus at oldid 16472770](https://en.wikisource.org/w/index.php?oldid=16472770), belongs to a page history. A 64-digit SHA-256 binds source bytes or a fixture. Neither supplies a local Git baseline.

## Proof that the negative cases ran

| Wave | Programs completing their positive controls | Rejected mutations |
|---|---:|---:|
| 29 · Histories and travels | 10 | 90 |
| 30 · Six grammars | 6 | 75 |
| 31 · Starter collections | 16 | 129 |
| 32 · Reader and authoring | 3 | 28 |
| 33 · Visual Studies | 10 | 77 |
| 34 · Comparisons and short stories | 20 | 186 |
| **Total** | **65** | **585** |

Each row in `runs` names the dossier and pins the SHA-256 of its Python program. The ledger is itself hashed and validated against the embedded Draft 2020-12 schema. Each program runs in a separate interpreter, with assertions enabled, from the repository root. The tracer observes the unmodified program. Success requires normal completion, a matching digest and the exact rejection counts for that file. A program that merely prints success will fail.

* The numeric keys of `hits` are one-based Python source lines at entry to the expected exception handlers. These account for 572 rejections. A handler entered 12 times contributes 12.
* The other 13 cases use direct assertions. [Recursion](../diagrams-v4/recursion.md) rejects nine structurally invalid inputs on line 67. [Interlace](../diagrams-v4/interlace.md) rejects the first three invalid variants on line 46. The line also tests a condition, so count it only for the three indices that enter the assertion. [The workbench](../ux-v3/authoring-workbench.md) confirms on line 74 that the compiler rejected a bad reference for the expected reason.
* The [reader rehearsal](../unification-v4/last-stands.md#replaying-comparisons-2640-together) adds 30 separate navigation probes. Across the 15 atlases it checks an impossible card index and an invented event that opens no playhead. These probes are excluded from the table.
* The audit itself exercises 16 further failures. They cover invalid JSON, duplicate keys, missing and orphan files of both types, repeated paths, crossed briefs, wrong tracks and waves, colliding IDs, an unavailable Git object, two broken ledgers and altered executable identity. The [matrix](master-integration-index.md) has its own controls.

## Reproduce in a trusted checkout

Review the JSON programs before executing them. Use a complete clone of the Wave 35 revision with Git, Node.js, CPython and `jsonschema` supporting Draft 2020-12. The measured run used CPython 3.14.10, jsonschema 4.26.0 and Node 26.15.0. The trace binds to Python line events and the reader test binds to the source shape at this revision. On another interpreter, inspect a count difference before accepting a new trace.

```sh
python3 - <<'PY'
import json, subprocess, sys
from pathlib import Path
for name in ('corpus-integrity-audit', 'master-integration-index'):
    doc = json.loads(Path('research/verification-v4', name + '.json').read_text())
    subprocess.run([sys.executable, '-c', doc['selfCheck']], check=True)
PY
```

Run without optional text-directory variables for the offline controls. For an edition replay, supply the exact files described by the relevant brief. The checks on the [Bierce pair](../expansion-v6/owl-creek.md#switch-editions-at-the-watch), for example, compare the raw bytes of two editions and six normalized passages. The comprehensive inventory verifies structural integrity across all waves. Executable replay covers Waves 29–34 and the two handoffs. Earlier one-off scripts, live network availability, current browser accessibility and a new primary reading of every older work are outside this result.

# Verification runner for Waves 15–21

Run all 82 companion checks in separate Python processes. Optional replays exercise 18 datasets against six schemas and all 226 reader destinations in a local web build.

[Data and checks](runner.json) · [Baseline ab465250965b46bdc1dae3ad5aad43ef9369c71b](https://github.com/spincyc/mythograph/tree/ab465250965b46bdc1dae3ad5aad43ef9369c71b)

## Start at the repository root

Use a reviewed checkout of this batch. The commands execute source stored in the JSON. Inspect the programs before running them on another branch. The recorded digests detect changes since this manifest was made. They are not signatures.

### Offline pass

The core command requires Python, Node and Git on PATH, including repository history back to 2b37264. It runs the other 82 dossiers from these seven waves in fresh Python processes and reports one JSON result with attempted, passed and failures. It includes the five new checks below and deliberately excludes the runner from its own child list. Assertions must remain enabled.

```sh
python3 -c 'import json; exec(json.load(open("research/verification-v2/runner.json"))["selfCheck"])'
```

Each path has a starting revision and a SHA-256 digest of its UTF-8 selfCheck source. Only the code is pinned by that digest. Each program must still test the actual inputs. Missing files, disabled assertions, duplicate fields, changed check programs, nonzero child exits and timeouts fail the run. The manifest and search experiments can use temporary build outputs inside the repository’s ignored scratch space. Keep the current working directory at the clone root. For an individual diagnostic, substitute the corresponding dossier path for runner.json in the first command.

| Scope | What to inspect |
|---|---|
| [Live sheets](live-sheets.md) | The 67 unique additions, with the five new-collection analytical plates counted once. |
| [Existing comparisons](live-comparisons.md) | The 15 live lenses and 144 button destinations. Known editorial defects remain tracked separately from route validity. |
| [Reference datasets](reference-oracles.md) | Six grammars with three datasets each and 24 new starters. A mutation needs to trip its own semantic condition. |
| [Tours](../ux-v2/tours-and-bookmarks.md) | State restoration, default spoiler behavior, screen sizes and citations. |
| [Spatial navigation](../ux-v2/a11y-spatial.md) | Keyboard, focus and spoken reading contracts for five charts, fourteen diagram forms and the comparison dialog. |

The architecture checks exercise recorded fixtures and compaction assumptions. Repeating a passing check does not perform a fresh performance study. The companion studies validate local graph and projection rules. Each new comparison tests the route, the selected object and a broken link. The [catalogue rehearsal](../unification-v2/chroniclers.md) returns all pending starters separately so the 25-lens projection can run against the 228-sheet build.

### Independent schema pass

Install a Python environment with jsonschema’s Draft202012Validator. The optional check verifies each schema, accepts all 18 originals and demands root-level errors for a missing ID and an additional field in each dataset. Rejecting an unrelated field cannot satisfy the missing-ID case.

```sh
python3 -c 'import json; exec(json.load(open("research/verification-v2/runner.json"))["schemaReplay"])'
```

### Browser pass

Use the existing full site output, or build one in scratch. This optional replay uses Python Playwright with a local Chromium executable. It serves the specified directory on an ephemeral loopback port and blocks other request origins. The browser checks the loaded sheet ID, timeline selection, preset values or displayed Bible reference. The 29 original and 30 new Bible references use the standalone page. A successful opening does not repair the separate internal hash limitation in the [audit](../audit-v2/comparisons-audit.md).

```sh
mkdir -p .scratch
node tools/build.js --vector-only --site .scratch/verification-site
python3 -c 'import json; exec(json.load(open("research/verification-v2/runner.json"))["browserReplay"])'
```

Replay the 144 current destinations plus 82 proposed reader links. The remaining 44 starter links are checked against files, object IDs and line ranges in the core run. The browser replay follows the destination URLs without installing the proposed lenses. Keep the [live reader](../../atlas/reader/compare.js) and the temporary comparison projection separate.

## Reading a failure

First identify the dossier path and starting revision. Check for changed data or a later engineering fix before modifying expectations. For a negative case confirm that the intact input passes, the single documented change fails and the expected reason matches. Do not overwrite the witness to make a test pass. On an intentional revision regenerate the affected oracle, check the positive and the counterexample, review the change and then refresh the program digest.

## Evidence limits

Passes establish consistency with the checked source edition. They do not certify every literary assertion, restore inaccessible texts, prove timing on other hardware or demonstrate assistive technology support.

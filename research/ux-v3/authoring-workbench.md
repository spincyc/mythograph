# Authoring workbench | Four sheets from one witness

[Executable compiler rehearsal, normalized input schema and CLI contracts](authoring-workbench.json) · [Input evidence](../expansion-v5/mandeville.json)

Give the tool a route from Hebron through Bethlehem, two stated years, a family at a tomb and two incompatible distances to Jaffa. The acceptance question is whether the build can keep the last two numbers apart. A reader should be able to return from either one to its own passage.

## What runs today

The embedded Python test requires Python 3, `jsonschema` 4 and Node. It resolves evidence in the starter, fits five Pleiades records to editorial test positions and writes a temporary version 1 [collection](../../engine/spec.js#L166). It calls the existing compiler and [thumbnail renderer](../../tools/build.js#L569), then corrupts a route’s source index and requires an actual compiler rejection. The temporary file disappears on exit. The four-sheet example is a compile test. It has no production artwork or browser approval.

| Slot | Binding | Observed thumbnail bytes |
|---|---|---:|
| Land | Chapter IX, 1848–1855 and 1924–1937, route 2 counted from zero | 1,147 |
| Timeline | Departure claimed for 1322 and completion claimed for 1356 | 435 |
| Genealogy | Rachel’s two named sons on the approach to Jerusalem | 1,081 |
| Testimony | The city list at 1965 and journey gloss at 3147, kept as separate carriers | 2,402 |

The UTF-8 fixture serializes to 4,514 bytes. Its digest covers the sorted compact snapshot and one final LF. Run it after reversing JSON property order. The two builds must agree. Eight counterexamples cover unknown input, URL replacement, a harmonised distance, a displaced control, a reversed itinerary, swapped parentage, reference index 1 into a one-item bibliography and the exact 10,000-byte boundary.

## Proposed contributor commands

Run these after the new tools land. The existing build command already accepts a standalone collection.

```sh
node tools/scaffold.js --input research/expansion-v5/mandeville.json --profile travel --out .scratch/pilot --dry-run
node tools/scaffold.js --input research/expansion-v5/mandeville.json --profile travel --out .scratch/pilot
node tools/lint-canon.js --spec .scratch/pilot/collection.json --bindings .scratch/pilot/bindings.json --format json
node tools/build.js --spec .scratch/pilot/collection.json --vector-only --site .scratch/pilot-preview
```

**Intake.** Resolve the indexed path, read its raw digest and select the adapter by track, profile and input shape. Never execute submitted checks inside the authoring command. Profiles map JSON pointers for the reading units, edition IDs, ranges, people, relationships, stops, uncertainties and plate designs into a reviewed intermediate record. Old starters may have only a source list. Require a checked-in profile override for a missing join. Emit E01 with the exact input pointer and no output files. The schema in this example describes the normalized travel selection. A new profile must provide the same four output roles and pass the same contract tests.

**Identity.** Preserve existing stable IDs, with explicit aliases for collisions. Assign absent keys once in a versioned profile by source path and local key. Keep Unicode display names intact. Require output IDs matching the engine’s letter-first lowercase pattern. Reject collisions against current library IDs and duplicate titles across categories. Sort records by authored ordinal and then stable ID in UTF-8 byte order. Preserve ordered arrays such as route stops, even on a return visit. Serialize finite numbers only, round final grid points to nearest integer with ties to even, omit volatile timestamps and terminate with LF.

**Files.** Build into a private sibling of the output directory. Reject symlink escapes and nonempty destinations. Write `collection.json`, `citations.json`, `bindings.json` and four subdirectories named for the root, timeline, genealogy and selected analysis. In each write `map.json`, `geography.json`, `places.json` and referenced book files. Emit `land.json` and `passages.json` only where applicable. Inline documents in the test are equivalent to resolved files. Use one author, title, category and preview grid. Give each sheet a distinct name. Keep the sidecar bindings outside the engine’s closed records. Re-read the staged files using [the strict JSON reader](../../engine/validation.js#L69). Rename to the destination only after all gates pass. Print canonical JSON diagnostics on stdout, logs on stderr. Exit 0 on success, 2 on intake errors, 3 on evidence errors and 4 on build or budget failures.

**Slot selection.** For a regional witness use land and declared routes. For a single room use a plan in design coordinates with no invented latitude. For a cast without family links substitute a labelled institutional relation view, recording the choice in the profile. Keep a date-free narrative on ordinal timeline tracks. For the fourth slot choose the first profile-approved proposal supported by the [live archetype list](../../engine/geography.js#L1730). Require the profile to name any fallback and its loss of meaning. A Wave 30 grammar cannot be enabled by putting its name into a live spec. E05 keeps the collection in review until a renderer or adequate existing projection is available.

## What the lint command must prove

Emit diagnostics sorted by path, pointer, code and witness. Each carries severity, message, local mark ID, source locator, expected and actual value. Require one binding per authored claim with dossier digest, source URL, edition digest, local evidence ID, locator, evidence class, output file and JSON pointer. Verify accessible line ranges against the pinned text. Distinguish inaccessible sources from contradictions. Keep the title registry separate from witness classes. [Bibliography validation](../../engine/spec.js#L153) accepts primary, research and secondary. Inference and dispute belong on bindings tied to their underlying sources. Preserve every rival in a group and leave the group unresolved unless the cited source resolves it.

Generate one zero-based lookup per local source array. Check all route and event references there. Genealogy edges accept a note and no direct refs field at [the edge parser](../../engine/geography.js#L596). Attach their evidence in bindings and cite supported nodes. Check parent cycles separately from marriage and adoption, endpoints against the local namespace, time inequalities within a declared calendar, and population balances only within a closed cohort. Validate diagram-specific fixtures before the more permissive live object sanitiser. Report E03 for lost, widened or misclassified evidence.

## Coordinate fitter

Propose `node tools/fit-controls.js --controls FILE --grid 1400x960`. Each row carries a GeoNames or Pleiades URL, dataset digest, attribution, WGS84 longitude and latitude, a target point and optional positive weight. Exclude fictional, disputed or unlocated points unless a specific witness is selected. For a regional fit unwrap longitude about the chosen centre and multiply its centred value by cosine of the mean latitude in radians. Centre latitude and both target axes. Solve weighted least squares independently for x and y over the same two columns. Recover the translation by restoring the weighted means. Use pivoted QR for production. The small fixture solves the two-column normal equations with unit weights.

Require four or more distinct controls. Return coefficients, per-control residuals, RMS, maximum, leave-one-out error where identifiable and the accepted IDs. Reject rank loss, mirrored east/north orientation on the downward y axis, nonfinite values or points outside the grid. The fixture rejects determinant at or below 10⁻⁸ times squared trace of the Gram matrix and any residual of 12 design units or more. Its observed maximum is 5.655. This measures agreement with drawn positions. It establishes no historical mileage. Reject polar or continent-scale use of this local approximation and request a declared regional projection or an ordinal layout.

## Covers and release gates

The existing [coast reduction](../../tools/build.js#L1190) budgets path characters. Counting UTF-8 bytes of complete SVG output on this baseline finds 61 covers at or above 10,000 bytes, including seven genealogies. Earthsea reaches 13,932. Use the following new gate for generated covers and track older overages individually until cleared.

1. Render from a fresh immutable model at each quality setting in the JSON. Keep the PRNG seed, grid, viewBox and clip definitions fixed. Remove unused definitions and merge identical adjacent paint runs only when opacity and order permit.
2. Drop decorative hatching before simplifying geometry. Increase existing display tolerances for coast and terrain, pin shared endpoints, keep all major markers and labelled links, and retain the first valid result. For dense diagrams reduce minor label detail while preserving the underlying branches. Never delete arbitrary bytes from XML.
3. Parse the SVG, resolve all local fragments, reject external references and missing required features, and compare the protected marker centres to the original within one CSS pixel at 360 × 200. Check grayscale and 2× raster previews. Count uncompressed bytes with `Buffer.byteLength`. Fail E06 if no candidate fits. Report bytes, selected setting and removed ornaments for review.

In CI, regenerate twice from clean directories, compare sorted path/digest manifests, compile and run `node tools/check.js --spec FILE` both normally and with `--all-levels`. Run `node --test tests/*.test.js`, then the examples check and browser parity on the staged collection. Visit all four hashes, every source drawer and the disputed-reading switch with keyboard and pointer. Measure the full integrated site after adding the four map paths to a temporary mirror of the library. Compare to [Pages budgets](../../.github/workflows/pages.yml#L52), including examples in the site total. The measured vector-only core is 25,632 / 316,958 / 943,753 bytes for HTML, manifest and search. Treat those figures as a distinct build profile. A successful rehearsal neither registers a collection nor deploys a site.

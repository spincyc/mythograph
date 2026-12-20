# Can I get back to the same reading?

> [!NOTE]
> **Historical baseline audit (`ba46f3b`).** This document is a point-in-time snapshot from an earlier corpus baseline and is **not** a live count or current authoring specification. For current sheet counts, see [README.md](../README.md#collection); for current authoring and schema rules, start with [AGENTS.md](../AGENTS.md), [docs/briefs/README.md](briefs/README.md), and [docs/maps.md](maps.md).

[Integration plan](integration-plan.md) · [Visual review](visual-review.md) · [Source readings](readings/README.md)

> See the [current implementation](integration-plan.md#implementation-status) and [browser checks](../README.md#browser-checks) for the reader changes since this baseline.

A reader can now find a comparison by its question, follow a verse to the Bible and copy a citation to a sheet. Those are substantial improvements. The next test is whether the reader can return to a particular **interpretation** of a mark, especially when another card uses the same mark.

## Four failures to reproduce before changing the reader

These observations come from local Chromium runs at [ba46f3b](https://github.com/spincyc/mythograph/tree/ba46f3bd21b881d0ea34af033b80aba3d6713a91). The site and its nested example used one loopback origin and a clean browser profile. The standalone edition used a vector-only file. No published instance was tested.

| Probe | Observed | Acceptance check |
|---|---|---|
| Open `#iliad-genealogy?node=hector`, change the hash to `#iliad-genealogy?node=priam`, explicitly select Priam, then go Back. | The URL first said Priam while Hector remained selected. After Back it said Hector while Priam remained selected. [Same-sheet navigation](../atlas/reader/main.js#L349) handles event focus separately. | At each step agree on the person in the URL, drawing, callout and accessible announcement. Repeat on a diagram item and an event, with and without a preset. |
| In the single file, search for “Who wrote the book?” and open the study. | The [reader](../atlas/reader/main.js#L26) set `data-start` to `loops`. The [embedded gallery](../studies/index.html#L391) opened with zero study frames. Opening the cover manually works. | Open the intended essay once. Escape returns to the gallery and Close to the invoking result. An unknown slug should leave the gallery usable. |
| Send the active worker a `CACHE_WORLD` request with the two relative URLs `index.html` and a missing asset. | The [worker](../tools/build.js#L1867) returned `CACHE_DONE` with one success and one failure. Its message reported the shortage. The [global button](../atlas/reader/main.js#L249) read “Saved offline”. | Report complete, partial or failed for the requested scope. Retry only missing items. A saved sheet must never certify the whole library. |
| Wait for the main worker to control the site. Confirm the main manifest is in Cache Storage. Open `examples/` in a second tab and wait for its worker. | The [activation rule](../tools/build.js#L1755) left only the example cache. The main manifest disappeared. | Give each installation its own cache namespace. Either installation must survive installing, upgrading and removing the other. Reopen both after disconnecting. |

Keep the last two cases in a real browser on a local origin. The regular [browser checks](../tests/browser_parity.py) use interception for the site. They answer a different question.

## One navigation path

1. **Resolve the request.** Parse existing hashes and older bookmarks into typed targets. Distinguish a sheet, event, node, diagram item, route visit, comparison entry, study, tour stop and verse. Keep the referring card, its claim, locator and evidence filter. The 402 comparison cards share 353 destination hashes. The two [Mercury readings](../data/comparisons.json#L81) need separate returns.
2. **Prepare the destination.** Load only what it needs. Validate its selected unit and reading limits, then apply the view and find the actual mark. Cancel late responses. A hidden figure may need a wider view, but a disclosure limit still applies. Explain a missing or blocked destination in place. [Comparison navigation](../atlas/reader/compare.js#L427) currently closes before the target finishes loading.
3. **Commit once.** Move the camera and focus, open the proper callout, announce the subject and update history together. Route both same-sheet and cross-sheet changes through this step. Avoid pushing another entry on Back or responding twice to one history change.
4. **Return precisely.** Restore the original list position, keyboard focus, filter, witness, reading order and relative camera. Reopen an inline Bible frame and a separate Bible page with the same result. Try a failed load, rapid A → B → C, a removed entry, two cards sharing a hash and an invalid verse. A stale indexed target must fail visibly.

### The first complete walk

Use [Recognising a shore](../data/tours.json#L4). From the sighting on Scheria follow the welcome, the sleeping arrival at Phorcys and the maritime comparison into Acts 27–28. Ask when the crew could name its island. Let readers return from the verse to the particular prompt and comparison. Verify both on a narrow screen and from the keyboard.

The 14 tours have 132 validated destinations. Nineteen map stops point to a sheet with instructions. For example, r02 asks the reader to choose Books V–XII and find Scheria. Keep a manual step until a specific stop can be addressed and verified. The [progress functions](../atlas/reader/progress.js) have tests but are absent from the [reader bundle](../tools/build.js#L60). Supply tour data on demand and embed it in the full single file. Use one optional local profile with an explicit save and clear action. Keep private progress, one-time reveals and precise cameras out of public links. Test a storage conflict, a changed edition and a rejected import without losing the previous position.

## Handoffs that still need proof

| Existing work | Finish it this way |
|---|---|
| [Taxonomy](../data/taxonomy.json) and [site copy](../tools/build.js#L2062) | Use the 58 stable collection IDs for browsing. Offer the seven documented comparisons between traditions as annotated links with both witnesses. Load the facets when requested. Preserve the plain catalogue for custom atlases and supply the same choices offline. |
| [Search ranking](../tests/search-ranking.test.js) | Preserve Æ folding, aliases, comparison questions and verse bounds. Open repeated visits by occurrence after loading a route. From the last visit to the Second Northern Hall in *Piranesi*, Back must restore the search result and query. |
| [Citation formatter](../atlas/reader/cite.js#L6) and [revision builder](../tools/build.js#L1573) | Label the current 40-character value as a content digest. Its inputs are sheet data without relief and comparison data. A changed bibliographic credit alone can escape that digest. Version the witness record too. Supply the project’s own base URL or omit the public link for a private draft. Test BibTeX and CSL-JSON from both readers. |
| [An announced selection](../atlas/reader/a11y.js) and the canvas | Expose every meaningful selection and alternative as a text control in reading order with the same locator. Test screen reader output, visible focus, high zoom, reduced motion, long translated labels and keyboard exit from every modal. A hidden later identity must stay out of accessible names as well. |
| [Offline worker](../tools/build.js#L1795) | Version the manifest, search dictionary, sheet payloads and comparison targets together. Otherwise independently refreshed positional indexes could point into another edition. Hold a working generation until its replacement is complete. Test an update with an older tab open, quota failure and a cold restart offline. Include new optional assets in the explicit save choices. |
| [Export](../atlas/reader/export.js#L241) and [print geometry](../engine/print-layout.js) | Snapshot the reading, labels, visibility, style and selected route prefix before waiting for relief. Some inputs are read again after that wait. Delay the image, change style, and check that SVG and PNG still describe the requested state. Prove tile continuity and type at print size. |
| [Passage protocol](../research/ux-v3/text-reader-protocol.md) | Trial one cleared text beside its marks. Give a locator and source link when text cannot be distributed. A changed digest must preserve the old reference and withhold a stale excerpt. Test the passage in both directions before adding more editions. |

## Build evidence

The full Node suite passed **360 tests**, as did the collection check, canon lint and the custom-engine example. The [Bible](../tests/bible_browser.py) and [studies](../tests/studies_browser.py) suites passed on desktop and narrow layouts in the site and standalone builds. The Bible checks fitted 598 routes at each width on the site. The site and nested example were built with terrain. The warm search fixture measured 7.96 ms p95 CPU in this run. A test of local lookup time says little about a cold phone download.

| Uncompressed output | Measured bytes | Current [Pages check](../.github/workflows/pages.yml#L65) |
|---|---:|---:|
| Index | 26,002 | 35,840 |
| Manifest | 347,314 | 358,400 |
| Search | 947,865 | 1,228,800 |
| Site with example | 123,393,780 | 167,772,160 |

Treat these figures as a baseline. Raise an allowance with a useful addition and its measured cost, including the [separate search assertion](../tests/search-ranking.test.js#L94) where applicable. Check time to first legible sheet, interaction latency and offline storage on representative devices. Keep the source’s evidence and legibility first.

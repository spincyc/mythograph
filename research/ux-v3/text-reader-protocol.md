# Read the passage beside the plate

A citation opens an edition-specific excerpt in a lazy reader. Nine verified timeline examples exercise short verse lines, printed page breaks, diary dates and chapters. Return to the selected mark without losing filters.

Research protocol with nine verified sample bindings. No production reader, full-corpus alignment, performance measurements or redistribution clearance implied. Exactness applies to each selected source slice. An event locator may cover considerably more text.

## One click, two addresses

The atlas keeps its own world hash. A same-origin frame opens the reader alongside it. The reader address can also be copied and opened independently. For example, the Dumas event spans two chapters. Its selected passage identifies the lookout and ship in the first chapter.

`reader.html#v1/monte-cristo/pg1184/monte-cristo-timeline/event%3Amc-pharaon-arrival/chapter%3A1-ship`

`reader.html#v1/{work}/{edition}/{sheet}/{kind:mark}/{passage}`

UTF-8 encodeURIComponent each of five components separately. Colons become %3A. Split before decoding once. Require canonical re-encoding, stable ASCII slug tokens and exactly one colon in typed identifiers. Reject extra segments, malformed UTF-8, unknown kinds, traversal, duplicate escapes and fragments over 512 bytes. Resolve paths only from trusted catalog entries.

index.html#{sheet}?event={mark} for the timeline examples. For other kinds dispatch via verified sheet adapters. Store a read parameter alongside existing world parameters in atlas history. Never put text, bearer tokens, source URLs or a return URL in the hash.

Set read to the canonical reader fragment without # via MR.formatHashRoute, which applies the outer query encoding. Parse the query once with MR.parseHashRoute, then use the frame decoder. Require the decoded sheet and selected mark to agree. Store unshareable camera and focus state only in history.state.

The paired JSON includes a concrete Dumas leaf row, a versioned message envelope and a closed Draft 2020-12 shard schema. On iframe load send init with a 128-bit random nonce to the exact origin. Reader replies ready echoing the nonce and declaring its directory digest. Refuse a different root during an active transaction.

## Verified controls

The rows identify selected raw lines including the Gutenberg header. The paired JSON preserves indentation, source and excerpt digests, live event IDs, source indexes and compact fixture sizes. Each small shard exercises the protocol. A production binding should select enough lines to read the claim in context.

Edition and scene | Source lines | Current atlas return hash | Fixture bytes
---|---|---|---
Butler · Book I · refusal | [PG 2199 · 110–111](https://www.gutenberg.org/cache/epub/2199/pg2199.txt) | `index.html#iliad-timeline?event=il-chryses-refused` | 415
Butler · Book I · Minerva proposes sending Mercury | [PG 1727 · 448–448](https://www.gutenberg.org/cache/epub/1727/pg1727.txt) | `index.html#odyssey-timeline?event=od-day1-council` | 345
Dryden · Book I · Boreas | [PG 228 · 245–246](https://www.gutenberg.org/cache/epub/228/pg228.txt) | `index.html#aeneid-timeline?event=aen-storm` | 375
Longfellow · Inferno I · opening | [PG 1001 · 83–85](https://www.gutenberg.org/cache/epub/1001/pg1001.txt) | `index.html#divine-comedy-timeline?event=dc-dark-wood` | 408
Melville · Chapter 3 · sharing the bed | [PG 2701 · 1763–1763](https://www.gutenberg.org/cache/epub/2701/pg2701.txt) | `index.html#moby-dick-timeline?event=md-spouter-inn` | 325
Joyce · Episode 1 · entrance | [PG 4300 · 77–78](https://www.gutenberg.org/cache/epub/4300/pg4300.txt) | `index.html#ulysses-timeline?event=ul-ep1` | 406
Woolf · Big Ben · page turn 4–5 | [PG 71865 · 134–135](https://www.gutenberg.org/cache/epub/71865/pg71865.txt) | `index.html#mrs-dalloway-timeline?event=mdal-1000-flowers` | 413
Dumas · Chapter 1 · ship sighted · English translator unassigned | [PG 1184 · 178–180](https://www.gutenberg.org/cache/epub/1184/pg1184.txt) | `index.html#monte-cristo-timeline?event=mc-pharaon-arrival` | 427
Stoker · Chapter 1 · 3 May entry | [PG 345 · 123–123](https://www.gutenberg.org/cache/epub/345/pg345.txt) | `index.html#dracula-timeline?event=dr-rail` | 350

Dante’s timeline uses Longfellow for Inferno I. The geography sheet also points to Cary, PG 8800. Keep translations independent. [Woolf’s HTML page break](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_5) falls within plain text line 134. A page label cannot serve as a line number. Harker dates the entry 3 May while recalling a 1 May departure.

Pinned UTF-8 Gutenberg plain texts at exact raw line spans. HTML references from atlas metadata are retained as provenance. Woolf page anchor checked separately. Secondary articles and source guides remain external. They cannot supply canonical lines. Pairing one excerpt to a specific mark is editorial. Numeric caps and deployment choices are proposals. Each conflicting date, translation or witness has its own binding. Permit a chooser. Never silently harmonize Dumas dates, derive an hour from Woolf’s mark ID or use Greek line numbers as Butler line indexes.

## Existing seams

- `tools/bible.js:13–32` The Bible compiler checks the DRA text digest and contiguous verses.
- `atlas/bible/reader.js:530–552,620–640,662,757` Passage rendering, navigation and hash restoration provide the behavioral precedent.
- `tools/build.js:1791–1810,1948–1979,2028–2061` Single-file builds embed scripts. Site builds reference app.js externally and emit two companion JSON indexes.
- `atlas/reader/journeys-ui.js:931–966,997–1003` The entry renderer resolves refs against geography.sources. Focus may widen a filtered view.
- `atlas/reader/main.js:335–336,365–370` Timeline deep links use event. Genealogies and diagrams also accept node and item.
- `tools/build.js:1644–1653,1685–1704` Worker activation deletes older mythograph- caches. Navigation currently falls back to index.html for unfamiliar pages.

## Implementation sequence

### Compile

New tools/passages.js reads reviewed bindings from data/text-bindings/ independently of library(). Key a citation by sheet, kind, stable mark ID, locator and exact source URL. Expand each ref against the correct source array. For a stop lacking a stable ID assign an immutable sidecar ID and check a fingerprint of book, route, ordinal and stop. Reject drift. Map passages.json holds travel geometry.

### Pack

Pin raw bytes and SHA-256 before decoding. One-based inclusive lines include headers. Split on LF, remove one trailing CR per line and retain all other characters including indentation, blank lines, Unicode and markup. Join selected lines with LF and no extra delimiter. Use edition-specific local IDs for chapters, cantos, episodes, dated entries and page breaks. Split long passages at line boundaries into adjacent ranges, or reject any single line exceeding the cap. Each shard holds one edition. Blocks are unique, strictly ordered, disjoint runs of lines. Repeated citations may share a block. A binding stores its inclusive subrange inside each block. Break blocks at citation endpoints. Resolve the ordered list in chunks, retaining blank lines between adjacent pieces.

### Publish

Emit reader.html and text/{rootHash}/ outside the normal world serializer. Put the directory digest in reader.html. Directory maps sheet to prefix trie over SHA-256 of UTF-8 kind:mark, pointing to immutable leaf hashes. Leaf rows map exact citation keys to ordered passage IDs, edition digests, ranges and shard hashes with reverse mark lists. Hash compact insertion-order UTF-8 JSON without BOM or final newline. Filenames are content hashes. Repack oversized leaves by another hex digit. Fail publication on unresolved keys, ambiguity without choices, gaps or overlaps.

### Resolve

Site-only bridge in app.js marks claimLinks and route callouts with typed keys and source indices. Keep MR.link as the visible original-source action. On activation mount reader.html in a titled inline iframe. Start from a typed key message, resolve directory and leaf, then replace the frame fragment with the canonical route. No requests on hover. No work-wide source link auto-selects an arbitrary excerpt. For unbound work-level links, request the reviewed index of candidate loci and let the reader choose. For overlapping citations show the chosen witness in the heading and offer separate alternatives.

### Verify

On each fetch enforce same origin, expected type and decoded byte cap. Verify directory, leaf, shard and selected text digests before rendering textContent with white-space pre-wrap. Abort the older selection on change. Ignore stale completions. On error retain the plate, show a retry action and preserve the source link.

### Sync

After reader ready, parent validates origin, frame window, build digest and nonce. Exchange version 1 select, reveal, ack, close with monotone sequence numbers. Only acknowledgements matching the active transaction may commit. A reader reveal lists all reverse targets. For timeline use MR.focusDiagramEntry({diagEvent:id}) after loading the sheet. For node or item use diagNode or diagItem. For route stops activate the verified book, route and ordinal. Never synthesize pointer coordinates.

### Restore

Snapshot world, book filters, dynamic view, camera, style, callout and focus before focusDiagramEntry can widen a filter. Push one parent history entry per deliberate selection. Replace on internal continuation and iframe location changes. Suppress reflected messages. Back and Escape restore snapshots and opener focus. Reload rehydrates from read plus the normal sheet hash. Direct visits use the same verified event links without an opener.

### Offline

Extend buildServiceWorker before its navigation fallback. Match reader.html exactly, return cached reader or an explicit unavailable response. Never substitute atlas HTML for passage JSON. Intercept text paths before generic stale-while-revalidate. Cache only verified objects in passages-v1-{rootHash}, outside the mythograph- purge. Evict unpinned entries least-recently-used. Save a work by staging shell, directory, leaves and shards with byte estimate and progress. Mark complete only after full verification. Keep the previous complete edition on quota failure. Purge unreferenced editions after clients release them.

### Access

Tab or Enter opens a labeled region and focuses the passage heading. Announce edition, range and loading errors politely. Provide previous, next, show on plate, copy link and close. Narrow screens use a dismissible dialog. Underline selected lines in ink and name them in the range label. Respect reduced motion. HTTP(S) static site with a worker supports offline revisits. Single-file --out and file URLs retain external citations.

## Budget and acceptance

Hold index.html, data/manifest.json and data/search.json byte-identical. Limit the app.js bridge to 4 KiB added. A 32 KiB self-contained shell, 16 KiB directory, 16 KiB leaf and 48 KiB shard permit a first selection within 112 KiB. Keep at most two concurrent shard requests, three rendered shards and 8 MiB of temporary cache. Uncompressed UTF-8 bytes. Cold budget excludes already-loaded app.js, counts shell + directory + one leaf + one shard. Each additional shard requires explicit continuation. Compare clean builds with identical input and flags.

- Compare SHA-256 of all three protected files before and after an enabled build. Check app.js delta and zero reader fetches before activation.
- Enumerate all citation surfaces in the nine collections. Require 100% of advertised passage keys to resolve in both directions. List unsupported, secondary, ambiguous and unaligned references separately. Block a claim of complete coverage until each eligible primary citation is reviewed.
- Browser tests replay all nine links, same-mark multiple sources, hidden filters, reverse selection, rapid changes, frame spoofing, reload, Back and keyboard focus. Test a missing offline leaf, corrupted bytes, quota interruption and a version rollover.

Run the JSON selfCheck from the repository root with Python 3 and jsonschema 4. For source replay set READER_SOURCES to a directory of exact raw downloads named by decimal Gutenberg number. Review changed editions before rebinding.

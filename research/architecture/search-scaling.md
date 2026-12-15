# Search across shelves, witnesses and companion readers

Baseline `86cf59de6c9df83ddc843500d7f94e1c12ecb4c2` · [Encoder, scorer, fixtures and measurements](search-scaling.json)

**Keep the v3 reader during rollout.** The [current build](../../tools/build.js#L1529-L1613) has 285,047 bytes of [CI headroom](../../.github/workflows/pages.yml#L69). First add comparison titles and bounded result ordering. If the raw budget becomes binding, switch the single search payload to binary delta rows. For an uncompressed offline bundle, test front coding too. The smallest decoded transfer and the smallest gzip transfer use different formats.

## Where the bytes go

The 228-sheet, 58-shelf vector build and a direct `buildCompactSearch(compile().worlds)` call produced identical bytes. The SHA-256 is in `observed.hash`.

|v3 field|Records|UTF-8 bytes|
|---|---:|---:|
|t strings|16,664|334,575|
|r entities|18,619|285,798|
|g grouped visits|9,749|310,079|
|p person alias sets|541|12,240|
|a route alias sets|47|1,029|
|Version and object delimiters, keys and punctuation||32|
|Total||943,753|

The grouped rows expand to 37,774 visits. Preserve the book and route columns on every stop. Two visits to Ithaca by different travelers must remain independently actionable.

|Wire experiment|Bytes|gzip -9 equivalent, Node zlib|
|---|---:|---:|
|Current JSON|943,753|268,009|
|58 independent shelf payloads, summed|853,470|272,145|
|Unsigned variable-length integers|553,903|273,352|
|Plus common-prefix strings|508,314|291,626|
|Delta integers, original strings|509,565|266,938|
|Both transforms|463,976|285,063|

The largest shelf costs 99,527 bytes raw and 25,404 compressed. Each shard interns only its own strings in first-use order and keeps the global world index. This helps a filtered query. Fetching all 58 for a global query introduces request overhead. Keep an independent single global resource or choose one layout per build. These totals exclude directory metadata, companion catalogs and transport headers. The decoder reassembles every row against the original dictionary before comparison.

The binary trial starts with three bytes for version 4, prefix flag and delta flag. Counts, lengths and indices use unsigned little-endian seven-bit groups with a continuation bit. With prefix coding, sort by JS string order and emit original index, common UTF-8 byte count, suffix byte length and suffix. Reconstruct bytes before decoding a string. Follow with r, g, p and a, each prefixed by row count, then length-prefixed rows. Difference each column from its last present value, initially zero per section. Zigzag signed differences. Reject truncated streams, stale world orders, unknown versions and out-of-range table indices before replacing the last good index. The benchmark exercises truncation and round trips. Production still needs hostile-length limits, a manifest digest and a service-worker migration.

## Ranking and dispatch

* Retain display labels. Use [canonical decomposition](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize), strip combining marks in U+0300–036F and apostrophes, lowercase and collapse periods, hyphens and whitespace. This covers the sampled accents. It supplies neither universal transliteration nor grapheme-aware editing.
* Match aliases by world and person, or by world, book and traveler. Keep the winning spelling for the UI. A folded term maps to a posting list. Score each hit by its minimum **100 × match tier + type cost + alias cost**. Exact, prefix, substring and one-edit fallback have tiers 0–3. People cost 0, visits 30 and other results 10. Alias cost is 1, canonical cost 0. Break ties by original insertion order. Preserve both Ingoldo matches. Never merge people by alias.
* In a scoped search, filter before scoring. Resolve recognized book references first outside scope. Require exact edition aliases and bounded positive chapter and verse numbers. Reject Acts 27:45 and Psalm 118:177. Keep 4 Kings 6:24 at `2KI`. Retain the existing reader’s special shortcuts, blank queries and journey dispatch. Never autocorrect numeric verse addresses.
* For a miss of 5–64 UTF-16 units, compare only lengths n−1 through n+1, allowing one insertion, deletion or substitution. No transpositions. The two-character prefix pass can provide provisional results. It misses infix and misspelled starts. Publish a complete result only after the full pass with the same search token. Count scores in fixed buckets and scatter the first 40 by insertion order. Extend the same offsets for pagination.
* In [search.js](../../atlas/reader/search.js#L460-L465), add a comparison result carrying its atlas ID and call `MR.openCompare(id)`. Index title, ID and question once for each available comparison. Reuse the lazy catalog loader or prebuild a title sidecar. Keep `study/names`, Bible and journey dispatch separate. The ten Wave 20 fixture titles have no live IDs. Suppress their links. Invalidate indices on world-order, alias-table or companion-catalog changes.

## Warm latency

Node v26.15.0 · milliseconds · 20 queries in rotated order · five warm-up rounds and 30 measured rounds per variant · nearest rank. Input includes 56,393 world results, 73 Bible books, 165 Bible travelers, eight studies, 15 live lenses and ten proposed titles.

|Algorithm|p50|p95|p99|Max|≥15 ms / 600|
|---|---:|---:|---:|---:|---:|
|Two-character prefix buckets, single-character scan|0.109|2.605|6.063|10.636|0|
|Full substring scan|1.035|4.331|7.475|28.250|2|
|Full plus typo fallback|0.919|3.055|5.416|6.005|0|
|Full with twice the terms and postings|1.720|7.968|10.506|14.073|0|

The doubled run adds one suffixed copy per term and item. It models a larger dictionary with correlated prefixes. The Bible address parser still uses one canon. Results include normalization, lookup, ranking and page selection. Cold fetch, parse, DOM, debounce and mobile CPU are unmeasured. The working target is warm p95 under 15 ms. Timing noise precludes attributing the apparent speedup to typo matching. Repeat on mobile before committing to a frame budget.

Run from the repository root. Set `SEARCH_FILE` to an existing build’s search JSON to compare exact bytes. The default uses only tracked inputs. The replay checks all book names, study and atlas titles, selected aliases, invalid references, scope leaks, binary round trips and ranking checksums. Timings print separately.

```sh
python3 -c 'import json; exec(json.load(open("research/architecture/search-scaling.json"))["selfCheck"])'
```

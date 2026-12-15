# A smaller first request for the atlas shelf

Lazy notes and region names bring the deployed 228-sheet manifest to 96,897 bytes. The same codec measures 131,867 bytes at 500 sheets and 126 shelves.

[Data and checks](manifest-scaling.json) · [Baseline 86cf59de6c9df83ddc843500d7f94e1c12ecb4c2](https://github.com/spincyc/mythograph/tree/86cf59de6c9df83ddc843500d7f94e1c12ecb4c2)

## Reconcile the baseline

The [deployed file](https://spincyc.github.io/mythograph/data/manifest.json) contains **321,593 bytes**, leaving 36,807 before the [358,400-byte gate](https://github.com/spincyc/mythograph/blob/86cf59de6c9df83ddc843500d7f94e1c12ecb4c2/.github/workflows/pages.yml#L65-L78). Stripping 55 pairs of WebP paths reproduces the 316,958-byte vector build byte for byte. That explains the 309.5 KiB starting figure. No relief pixels occur in this file.

Fields outside worlds cost 64,881 bytes. World fields consume 251,809. The remaining 4,876 array and object punctuation bytes plus 27 envelope bytes reconcile the total. The JSON separates key syntax and value bytes. Notes cost 109,747 bytes including keys, region lists 45,290. Prioritize those two fields.

## Serialized results

| Sheets | Shelves | Original | All compact in one envelope | Initial manifest | Largest shelf | Initial plus largest | Optional region search |
|---:|---:|---:|---:|---:|---:|---:|---:|
|228|58|321,593|254,263|96,897|4,344|101,241|43,239|
|350|88|456,207|348,341|112,274|4,344|116,618|66,287|
|500|126|632,461|475,422|131,867|4,362|136,229|95,532|

These are exact UTF-8 byte counts under one growth model. After row 228 cycle in source order. Suffix new IDs with -r2, then -r3, and titles with R2 and R3 separated by a space. Copy shelf counts, recompute summary counts and paths, freeze the global companion metadata. The final shelf may be partial. Re-run on real additions. Count 200,000 raw manifest bytes as a review threshold. The app script, fonts and service-worker precache lie outside that target.

## Codec and fetch sequence

1. In [buildSite](../../tools/build.js), preserve the shared header. Intern typed JSON values by first occurrence. Emit rows in the JSON slot order. The seven low bits cover survey, levels, all levels, dark, orbital and two independent relief tiers. Recreate known URLs by ID. Use −1 for missing archetype and shelf count. Zero remains a value. On unexpected fields, explicitly false optional flags, custom URLs, missing notes or a failed byte round trip, emit the old format until a matching decoder exists.
2. At [boot](../../atlas/reader/main.js), detect v2 before hydrateWorld. Reinflate rows from r and t including _regionCount, _series, _url and _thumbUrl. Group titles in source order. A cover, counts, tags and deep-linked geometry need no note request. Keep the standalone inline path.
3. On focus or pointer intent request data/shelf/{digest}.json using digests[titleSlot]. Verify SHA-256, exact ID set, local region lengths and unique membership before applying notes and regions. Share one promise per digest, clear rejected promises for retry and guard spotlight writes by current sheet ID. A slow response for Troy must never overwrite the Dracula preview. Retry on explicit demand after an offline miss. Keep navigation operable.
4. In [catalogue.js](../../atlas/reader/catalogue.js), regional names currently enter the filter at buildLibrary. On the first nonempty filter fetch data/regions/{regionDigest}.json, the ordered array of region lists. Recompute the same searchBlob, preserving series order. Indicate pending results and apply only the latest query. On failure announce limited local results. Avoid a 126-request fan-out. This optional index duplicates region labels on disk. At 500 sheets, fetching it eagerly costs 227,399 bytes with the manifest. A trial leaving regions inline crossed budget at 226,236.
5. Keep the manifest in the versioned shell. Cache shards on demand. Extend explicit offline save to pin shards with the same generation. Never key by title alone. An old tab must retain its digests or receive a version-change prompt before activation. Preserve the synchronous loaded-world path in [state.js](../../atlas/reader/state.js).

## Reproduce

The Python selfCheck builds a temporary vector site, restores the observed WebP path inventory and runs the embedded Node codec. It matches uncompressed bytes and exact JSON serialization hashes, rejects corrupted notes and rejects reserved bits. Gzip sizes are observations on Node v26.15.0. Compression library versions can vary. Reject duplicate world IDs, unexpected shape and missing indices before accepting network data. Network validation and UI races need integration tests.

## Evidence limits

Direct deployed and local vector measurements. Larger libraries are deterministic scenarios. The initial-load limit applies to metadata before optional filters, excluding other PWA resources.

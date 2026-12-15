# A round trip from an identity to a passage

Resolve 161 sheets, 37 starters and 35,811 verses. A six-edge test opens the washing scene in Butler from Odysseus’s disguise and can retrace the exact path.

## Where the join can go wrong

The [recognition in Book XIX](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap19) and the earlier injury both reach the same chapter. Keep the old wound, the washing and the act of remembering in separate records. The keyed object in this test is the cauldron used for the washing. It should take the reader to the scene on Ithaca. A search for the wound may instead lead back to Parnassus.

There is another trap in the atlas. The ID od-day39-scar carries a legacy number, while the display label says Day 38. Treat the identifier as opaque. Following the actor array alone would also miss the nurse. The curator’s association between a disguise and this event must stay inspectable, even after finding a named protagonist on both sheets.

## Request and return

Start with card/odyssey-genealogy/odysseus. Traverse formOf backwards, then presentAs, scene, hosts, attestedAt and cites forwards. The resolver returns one path with its witnesses. Select only primary edges and the result is empty. This is an important negative control. Selecting a secondary guide as a witness may support an account of a scene without identifying a unique passage.

* Forward · #odyssey-timeline?view=timeline&focus=event%2Fodyssey-timeline%2Fod-day39-scar&from=form%2Fodyssey-genealogy%2Fodysseus%2F1
* Return · #odyssey-genealogy?view=genealogy&focus=form%2Fodyssey-genealogy%2Fodysseus%2F1&from=event%2Fodyssey-timeline%2Fod-day39-scar

UTF-8 percent encode each raw segment, then each entire parameter. Preserve literal separators in the key until parameter encoding. Decode once per layer. Require canonical order. Reject malformed, surplus, empty or unknown parameters. A from key is a node address only. Never dereference it as a URL. [RFC 3986 §2.1](https://www.rfc-editor.org/rfc/rfc3986#section-2.1) governs escapes. For file-local JSON addresses apply [RFC 6901 §3](https://www.rfc-editor.org/rfc/rfc6901#section-3) before URL encoding. A slash in a place name needs different handling in a pointer and in a URL segment.

## Query and verification

* Select records by revision, file and RFC 6901 pointer. Line selectors address dra.txt. Changes of array order require re-resolving by ID or an ambiguous result.
* Keep separate local citations even for identical URLs. Do not merge identical names, theories, person forms or repeated scene references.
* A cross-sheet claim carries scope, evidence and ordered endpoints. Preserve competing claims in separate rows. Reverse traversal changes only direction.
* Return to the supplied origin key. Keep view, projection, zoom and lens per history entry. Direct entry without history resolves the origin’s owning view.
* On unsupported type or stale focus return an evidence inspector with unresolved ID. Never fall through to the first event.

Each request starts from one scoped seed. Apply at most eight exact predicate steps, prefixing reverse edges with a caret. Filter by witness and evidence at each step. A repeated node can appear along a path. A ninth step or a frontier exceeding the requested limit fails explicitly. The default limit is 500. This prevents a cycle from erasing a second visit or growing without a bound.

The [JSON](cross-sheet-graph.json) contains a read-only Python reference program. Run it from the repository root and compare the printed object to expected. It validates the forward and return routes, rejects duplicate keys, altered scopes, wrong views and malformed escaping, and builds 166023 directed links. Reverse adjacency is computed once, with the same witnesses. The program demonstrates a sparse projection over all current sheets. It does not infer complete object inventories or attach narrative equivalences to every available passage. Compare the [registry](../unification/registry.md) for historical positions. The current adapter keeps 39,477 visit IDs. Dynamic presets and lenses remain local to the diagrams.

Every comparative endpoint resolves to a scoped key, an exact path and a pointer or verse line. The adapter replays both URLs of every comparison, checking the order of the destination and origin. Keep the endpoint key in history when several readings open the same scene.

Three further regressions exercise the adapters. Follow soap from its [Dublin states](../scenes/ulysses.md) through scenes and matrix episodes to timeline events. Traverse the notebook from [Dark](../scenes/dark.md) to the episodes that unlock its guide entries, preserving the distinction between those gates and viewing order. Reverse the opening verse of Luke through includes and parallel to its unit in the [harmony](../scenes/gospel-harmony.md). The builder checks all 3,778 verse memberships for uniqueness. Keep the display protocol separate from the current engine’s accepted URL syntax.

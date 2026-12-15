# What persists when an atlas changes its mind?

Separate an entity from its appearances and every appearance from the claim that identifies it. A record can support a report even when its content remains disputed.

### The smallest useful join

The [reader](../../atlas/reader/journeys-ui.js) groups canonical identity and gives exact route spellings special treatment. Keep this behavior for navigation. Record the editorial choice separately from its source. If a name divides in two later, the earlier itinerary still has its local spelling, visit order and evidence.

* An entity has a stable scoped key. A name, title, disguise, date and coordinate are versioned assertions about it. Store the unmodified spelling alongside a search index. A named collective can have changing membership.
* An occurrence identifies a specific telling in an edition. A visit can refer to an occurrence, while the occurrence can report another event or several visits. Hold the narrative cursor on the selected mention until the user requests a projection.
* An artifact can be a particular copy. A text, a title, its bearer and its holder need distinct keys. An office may persist through its successive holders. A motif can link readings across works without implying common identity.
* Preserve the relationship between a source, its selector and the claim it supports. A secondary account of the same passage inherits a derivation link. Repetition by another index adds no independent witness.

Use [Web Annotation selectors](https://www.w3.org/TR/annotation-model/) for the target distinction and [PROV-O derivation](https://www.w3.org/TR/prov-o/) for transmission. The analogies here follow [SKOS related mappings](https://www.w3.org/TR/skos-reference/) and are deliberately non-transitive. The local JSON Schema is an editorial proposal, with no claim of RDF conformance.

### Failure tests

In [Odyssey II](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap02) a speaker and a later borrower of his appearance are separable. In [Acts 14:20](https://ebible.org/engDRA/ACT14.htm#V20) the same verse has three return stops. In [Dark](../chronology/clock-dark.md) a conflict can involve the referent of an instruction. Until that issue is resolved a numeric alternative alone is inadequate.

The [schema](assertions.json) checks the shape of one assertion. Roles and keys include proposed entities beyond the snapshot index. Load declarations and claim stubs before resolving the endpoints. Require two cited locations for a synthesis, then check independence and scope editorially. The [registry](registry.md) exercises record resolution on the current files. The live engine can keep existing references and treat these links as a separate index.

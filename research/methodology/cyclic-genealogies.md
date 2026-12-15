# A movable pedigree with a ruler that can decline to count

A direct-descent projection of all 18 charts yields 521 distinct ordered pairs across 708 cards. One nontrivial strongly connected component survives even with every bootstrap overlay turned off. Charlotte and Elisabeth are each reached through a union. Display this contradiction in rank explicitly and keep both people selectable.

## What the atlas already records

* [prepare, adjById and childDropD](../../atlas/render/genealogy.js) · Union-derived parent and child sets, partners, capsule peers and direct edges are distinct. Routing uses supplied positions, busY and card rectangles. Moving only node centres would leave stale paths.
* [charlotte, elisabeth and charlotte-o](../../data/dark-genealogy/geography.json) · Peter with Charlotte has Elisabeth and Franziska in the union record. Elisabeth with Noah has Charlotte. Both corresponding bootstrap arrows are separate. The Origin World record charlotte-o has its own parents. The loop records point to S2E8 and S3E7.
* [lilac, changeling, smoky and george-mouse](../../data/little-big-genealogy/geography.json) · The sheet distinguishes substitution, false belief and canonical secret parentage. A shared capsule alone cannot define a countable descent edge.
* [phaed, dancer and apsalar](../../data/malazan-genealogy/geography.json) · A disputed union with Phaed as child and a separate disputed father claim illustrate branch-sensitive descent. The possession edge points from Dancer to Apsalar.
* [aegon-infant and young-griff](../../data/asoiaf-genealogy/geography.json) · Their identity edge is disputed. A name search must preserve that distinction.

## Proposed behavior

**Compile one explicit relation at a time**

In the structural descent view, expand each accepted union to partner × child pairs, add accepted parent and secret-parent edges and deduplicate for traversal only. Retain each original claim, its certainty, evidence location and union key for inspection. Count an unspecified certainty as included only in the reproducible baseline filter. Review it before publication as a verified relationship. If independent sources conflict, fork the view. [GeneaQuilts](https://aviz.fr/old/geneaquilts/geneaquilt.pdf) · [Tarjan](https://www.cs.cmu.edu/~cdm/resources/Tarjan1972-sccs.pdf)

**Collapse cycles for placement**

Run strongly connected components on the full active descent graph, before visual clipping. Condense each component to one placement block. Mark non-singletons and self-loops “cyclic descent”. Route internal arcs with separate ports and list every internal relationship. Preserve node IDs, dates, distinct worlds and erased statuses. In an isolated focus view, report clipped fellow members by name. A cycle can be a data defect or a represented paradox and needs review. [Tarjan](https://www.cs.cmu.edu/~cdm/resources/Tarjan1972-sccs.pdf) · [Gansner et al.](https://graphviz.org/documentation/TSE93.pdf)

**Separate levels from generations**

Sort the condensation graph topologically. For each non-root use one plus the maximum predecessor level as a lower bound for visual placement. Numeric generation differences require a consistent solution to g(child) − g(parent) = 1 across all paths of the chosen descent component. Propagate signed offsets from the focus across direct edges in both directions. On any inconsistency display layout levels, name the conflicting paths and suppress the numeric generation ruler for that component. Disconnected components receive independent origins. [Tarjan](https://www.cs.cmu.edu/~cdm/resources/Tarjan1972-sccs.pdf) · [Gansner et al.](https://graphviz.org/documentation/TSE93.pdf)

**Define the cone**

Compute ancestor and descendant searches independently, each with its own visited set, depth and directed adjacency. This avoids silently including cousins through a parent’s other children. One explicit expansion can add partners as context, without further expansion from them. Show counted continuation stubs at the frontier. Overlay-only edges, substitute identities and ancestor links of unknown span remain inspectable outside direct-generation counts. [GeneaQuilts](https://aviz.fr/old/geneaquilts/geneaquilt.pdf) · [Tarjan](https://www.cs.cmu.edu/~cdm/resources/Tarjan1972-sccs.pdf)

**Reflow rather than translate**

Preserve relative row order from the full layout, then sweep forward and backward by median adjacent rank positions. Accept only swaps reducing the lexicographic cost of crossings, bends and displacement under hard separation of measured boxes. Rebuild union ports, busY, child drops, capsule extents, bands, labels and hit rectangles from the final coordinates. Reserve a gutter for returning links. Use a family incidence matrix with parent and child glyphs if a dense row cannot fit. Selecting a cell reveals its supporting union or edge. [GeneaQuilts](https://aviz.fr/old/geneaquilts/geneaquilt.pdf) · [Gansner et al.](https://graphviz.org/documentation/TSE93.pdf) · [Sugiyama, Tagawa and Toda](https://doi.org/10.1109/TSMC.1981.4308636)

**Keep viewpoints reversible**

Store the selected node, world, provenance lens, cone depths and origin of the ruler. Rebuild descent only when a hypothesis or world changes its included claims. Display competing or erased branches in named side views. A graphic toggle for overlays never changes the structural graph or the selected person. [GeneaQuilts](https://aviz.fr/old/geneaquilts/geneaquilt.pdf) · [Tarjan](https://www.cs.cmu.edu/~cdm/resources/Tarjan1972-sccs.pdf)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Remove the bootstrap overlays in Dark and recompute direct descent. | Fifty-five nodes yield 54 components. Charlotte and Elisabeth retain both directed relations. No integer ruler can satisfy both +1 constraints. |
| Open the ancestors of Charlotte with depth 1. | Show Elisabeth and Noah. Expanding the same direction terminates even when Charlotte is reached again. Franziska stays out of an ancestors-only query. |
| Inspect Lilac with descent enabled. | George Mouse and Sophie enter the direct parent set. Smoky’s belief and the changeling remain separately inspectable. |
| Turn on possession while Dancer is selected. | Apsalar becomes reachable by the possession relation without merging her card or adding a generation. |
| Try a synthetic graph in which A parents both B and C, and B also parents C. | All three components are singletons. The ruler still fails because the two paths from A to C demand different generation distances. |

## Evidence and scope

* [GeneaQuilts · A System for Exploring Large Genealogies](https://aviz.fr/old/geneaquilts/geneaquilt.pdf) · primary · fig. 1, genealogy of Greek gods. Rows identify individuals. Family columns mark parents and children separately. This representation supports multiple family memberships without cloning a person.
* [Tarjan · Depth-First Search and Linear Graph Algorithms](https://www.cs.cmu.edu/~cdm/resources/Tarjan1972-sccs.pdf) · primary · SIAM Journal on Computing 1(2), strong components algorithm. Mutual reachability partitions a directed graph into strongly connected components in linear time.
* [Gansner et al. · A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf) · primary · four-pass algorithm, rank assignment and vertex ordering. Separating rank, order, position and edge routing gives several points at which a drawing can be constrained.
* [Sugiyama, Tagawa and Toda · Methods for Visual Understanding of Hierarchical System Structures](https://doi.org/10.1109/TSMC.1981.4308636) · primary · IEEE Transactions on Systems, Man, and Cybernetics, 1981, ordering stage. Ordering the vertices within each layer targets edge crossings.

The census measures the supplied charts under one stated filter. It cannot establish biological parentage, exclude other loops after identity reconciliation or verify a novel’s chronology. The component test and stricter rank-consistency test answer different questions. See the [structured companion](cyclic-genealogies.json) for test inputs and field definitions.

# Showing what changes when a reading changes

A date range, a disputed author and a person erased in one world need three different encodings. Split each claim into a witness, a proposition and a scope. Show the exact consequences of changing one supposition and keep a path back to the passage.

## What the atlas already records

* [Evidence for people and events](../../docs/maps.md) · Citation types are primary, secondary and research. An event’s refs index its geography sources. Book routes use their own list.
* [Chronology and evidence](../../docs/chronology.md) · A count of the 2,338 event records named by the guide finds 919 inferred, 39 disputed, 259 explicitly canonical and 1,121 with no certainty field. Thirty-five have tRange and five have tAlt. The sets of 35 and five do not intersect in this snapshot.
* [daneel-activated](../../data/foundation-timeline/geography.json) · The inferred record supplies a tRange of [5,23] on a reconstructed scale.
* [fl-made-monster](../../data/first-law-timeline/geography.json) · The disputed record supplies a printed alternative and a reconstructed placement.
* [signed and hypothesis controls, letter 44](../../studies/letters/index.html) · The study can vary the proposed writer without changing the signature.
* [words and physical copy views](../../studies/loops/index.html) · Two questions about Tannhaus’s book have different evidence. A closed account of the words leaves breaks in the physical chain.
* [charlotte and charlotte-o](../../data/dark-genealogy/geography.json) · The first card has erased status. The second is separately addressable.

## Proposed behavior

**Attach evidence at field level**

Keep the source record, edition and exact locator with each assertion. Distinguish “the narrator says X” from “X occurred”. A primary source may support the former while the latter remains disputed. Resolve each refs index against its owning document before grouping. Preserve the catalogue type research for scholarly URLs and add the analytical role separately. Leave absent certainty unspecified. [Drucker](https://metalab.harvard.edu/p/graphesis/) · [Drucker](https://dhq-static.digitalhumanities.org/pdf/000091.pdf) · [TEI Consortium](https://tei-c.org/Vault/P5/2.6.0/doc/tei-p5-doc/en/html/CE.html)

**Assign one task per channel**

Use position for order, brackets for bounded imprecision, repeated hollow marks keyed A and B for alternative placements, a small text badge for source role and an explicit world heading for scope. Use a crossed frame and the word “erased” for a superseded branch, keeping its text legible. Colour reinforces a named track. Reserve the existing dashed line for the local meaning indicated by its map key. [Bertin](https://www.esri.com/en-us/esri-press/browse/semiology-of-graphics-diagrams-networks-maps) · [TEI Consortium](https://tei-c.org/Vault/P5/2.6.0/doc/tei-p5-doc/en/html/CE.html) · [Library of Congress](https://blogs.loc.gov/maps/2025/01/adding-color-to-the-world-how-maps-got-toned/)

**Change one assumption**

Store accepted assertion IDs with the comparison and identify mutually exclusive groups. On a toggle, recompute dependent assertions, marks, counts and routes from the same source set. Distinguish changed, shared and unsupported consequences in a short list. Preserve selection and common positions where the comparison allows it. Give unavailable claims a stated reason. Restore the exact starting assumption set on reset. [Drucker](https://dhq-static.digitalhumanities.org/pdf/000091.pdf) · [Warburg Institute](https://warburg.sas.ac.uk/library-collections/warburg-institute-archive/bilderatlas-mnemosyne)

**Make the panel reproducible**

Save edition, corpus revision, omitted record counts, inclusion rules, panel order, layout key, active world and lens. The same reduced panel should open the same passages. Treat adjacency across works as a proposed comparison until a further source supports borrowing, influence or identity. Keep separate denominators for events, reports and speakers. [Drucker](https://metalab.harvard.edu/p/graphesis/) · [Moretti](https://newleftreview.org/issues/ii26/articles/franco-moretti-graphs-maps-trees-2) · [Warburg Institute](https://warburg.sas.ac.uk/library-collections/warburg-institute-archive/bilderatlas-mnemosyne)

**Preserve disagreement in export**

Render each retained alternative with its own key and locator. When one reading is printed alone, state the assumption, identify the alternative and give its source in the margin. Repeat the key on every page with abbreviated labels. A reader should be able to reconstruct the disagreement from an uncoloured copy. [Warburg Institute](https://warburg.sas.ac.uk/library-collections/warburg-institute-archive/bilderatlas-mnemosyne) · [TEI Consortium](https://tei-c.org/Vault/P5/2.6.0/doc/tei-p5-doc/en/html/CE.html) · [Library of Congress](https://blogs.loc.gov/maps/2025/01/adding-color-to-the-world-how-maps-got-toned/)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Select daneel-activated. | Show the uncertain extent and inference separately. Never label the 18 layout units as 18 years. |
| Toggle the printed placement of fl-made-monster. | One occurrence persists. The alternate mark moves to its own segment. The chosen value retains the citation context. |
| Switch the proposed writer to Bax and back. | The study tally moves from 43 to 44 to 43. George stays in the signature field. The recipient and letter number stay fixed. |
| Hide the erased version of Charlotte. | The selector records what was suppressed. Selection never transfers silently to charlotte-o. |

## Evidence and scope

* [Drucker · Graphesis](https://metalab.harvard.edu/p/graphesis/) · secondary · Harvard metaLAB, book overview. Display conventions help produce the knowledge the reader encounters. The arrangement itself warrants criticism.
* [Drucker · Humanities Approaches to Graphical Display](https://dhq-static.digitalhumanities.org/pdf/000091.pdf) · primary · Digital Humanities Quarterly 5(1), abstract and discussion of capta. Interpretation enters at the moment an observation becomes a unit of information. Uncertainty belongs in that account.
* [Moretti · Graphs, Maps, Trees 2](https://newleftreview.org/issues/ii26/articles/franco-moretti-graphs-maps-trees-2) · primary · New Left Review 26, literary maps. Reduction of detail in a literary map can disclose relationships. The diagrammatic object is itself constructed.
* [Warburg Institute · Bilderatlas Mnemosyne](https://warburg.sas.ac.uk/library-collections/warburg-institute-archive/bilderatlas-mnemosyne) · secondary · archive description of photographed panel series. Successive arrangements of Warburg’s unfinished project survive in photographs. Comparing arrangements is a way to study editorial choices.
* [Bertin · Semiology of Graphics](https://www.esri.com/en-us/esri-press/browse/semiology-of-graphics-diagrams-networks-maps) · primary · English edition, graphic system and visual variables. Different visual dimensions carry selection, ordering and quantity with different strengths.
* [TEI Consortium · Certainty, Precision, and Responsibility](https://tei-c.org/Vault/P5/2.6.0/doc/tei-p5-doc/en/html/CE.html) · primary · P5 2.6.0, ch. 21, certainty and precision. The precision of a value and confidence in an interpretation are independently expressible. The examples include a bounded date.
* [Library of Congress · Adding Color to the World](https://blogs.loc.gov/maps/2025/01/adding-color-to-the-world-how-maps-got-toned/) · secondary · historical account of printing from engraved copper and hand coloring. A monochrome impression could precede later coloring. Begin a proof by checking the information conveyed by engraved lines alone.

The census counts fields. It supplies no calibration of a book or narrator’s reliability. Fiction cases describe the atlas and studies as evidence for design. Each claim about the underlying fiction still requires its own textual check. See the [structured companion](interpretive-evidence.json) for test inputs and field definitions.

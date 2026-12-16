# Rehearsing evidence changes

Run `node tools/evidence.js` to check source resolution and the eight cases
below. Add `--json` to inspect the private records. Run
`node --test tests/evidence.test.js` for deliberately damaged inputs.
These checks complement the [selection inventory](inventory.md). They
write no data and register no public collections.

## Follow a reference through a shuffle

A local reference belongs to its declaring file and schema. The tool reads
zero-based references from the geography and book files under each version
1 map. It reads one-based references in each Wave 41 group and named
edition keys in the Rizal dossier. Each resolved source retains its full
URL, including a fragment if present, and the available role and label.

The tool reverses each atlas and Wave 41 source table independently. It
emits fresh indices for the resolved records, reads them back and compares
the destinations in order. A missing index, a duplicate source record or a
reference to another table stops the rehearsal. The source IDs include the
owner and a digest of the source record. They identify records within this
import. They do not establish independent corroboration.

A shuffle can preserve a mistake already present in the original indices.
For that reason the Woolf test also exchanges two **valid** source indices
and requires the bell to retain the page 229 witness.

## What to inspect

| Case | Evidence boundary |
|---|---|
| [Mrs Dalloway](../research/verification-v7/novels.md#mrs-dalloway-4) | The fall precedes Rezia counting six. Peter hears the bell. The passenger stays unnamed. |
| [The Odyssey](../data/odyssey-timeline/geography.json) | Five tellings point to one death. Menelaus repeats Proteus in IV. Odysseus reports Agamemnon’s words in XI. Chapter fragments select the passages independently of reference order. |
| [Rizal](../research/verification-v7/traditions.md#rizal-2) | Elías jumps. The captain repeats an officer’s identification of Ibarra. The alias comparison waits for the confession. Unplaced localities retain no coordinates. |
| [Frankenstein](../research/expansion/frankenstein.json) | The revised and 1818 witnesses supply different pairs of parents for Elizabeth. Foster care and marriage stay separate. |
| [Osee 2:22](normalization.md#rebind-evidence-before-drawing-anything) | The bundled verse retains “core”. The recorded online reading “corn” stays separate pending comparison with printed witnesses. |
| [Aaron](../research/verification-v7/traditions.md#bible-5) | Deuteronomy names Mosera and mount Her in separate passages. The pilot leaves the site unresolved. |
| [The Pillow Book](../research/verification-v7/traditions.md#pillow-book-3) | Keep Waley’s printed 998 alongside the supported reconstruction of 999. |
| [Home and Away](readings/kayextras.md#reading-694) | The advance listing supports a scheduled date. Publication and individual contents remain unknown. |

The [archived collation](../research/verification-v6/collation.md) records
33 relocated passages in *The Social Cancer* and 35 unchanged ones in
*The Reign of Greed*. Each pointer keeps its original and checked ranges,
edition digests and passage hash. The swimmer passage moved from lines
18655–18662 to 18657–18664. The narrower range cited in the later decision
stays in that decision. When supplied with bytes, `excerpt` requires both
the checked file digest and the selected passage hash. A mismatch returns
the locator alone. Tests use a local fixture for that check. The rehearsal
uses the recorded collation and makes no network requests.

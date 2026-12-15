# A reproducible cross-sheet registry

110,244 scoped records and 159,690 directed links resolve in memory. All visits retain their own indices. 1,525 individual route names yield one exact genealogy candidate inside their collection.

### Reproduce the join

The [payload](registry.json) includes a read-only Python program and expected counts. Run from the repository root. Inspect the code before execution.

```sh
python3 -c "import json; exec(json.load(open('research/unification/registry.json'))['program'])"
```

The two dictionaries behind the printed totals are the record lookup and the relation counts. The program retains the full edge list. It verifies both endpoints of every edge and rejects duplicate keys. Percent encoding protects slashes inside titles. Array addresses use [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) escaping. Keys containing indices must be resolved against this snapshot before reuse.

| Source paths | Result |
|---|---|
| [Atlas](../../data/collection.json) and [reader joins](../../atlas/reader/journeys-ui.js) | Join a book stop to a local place or unique display label and then to its stable event or card ID. Preserve each appearance. |
| [Malazan](../../data/malazan-genealogy/geography.json) and [name study](../../studies/names/index.html) | Dancer in path-01 and Cotillion in fallen-08 are candidates for one account. Apsalar is a separate card. The study relation is for navigation. |
| [Acts](../../data/bible/travels/acts.json) and [text](../../data/bible/dra.txt) | Visits 17, 18 and 19 of Paul each point to ACT 14:20. Reopening that verse must preserve the chosen stop. |
| [Bible index](../../tools/bible-index.py) | Imported names, editor entries, kin and verse matches remain separately inspectable. Apply suppressions upstream as in the compiler. |
| [Twenty proposed plates](../diagrams/plates-authority.md) and [studies](../../studies/index.html) | Open the target without asserting identity between a study and a scene. Preserve the study’s selected action separately. |

The registry addresses records rather than declaring a global census of unique people. Artifacts and motifs are six explicit editorial examples. New ones require citations. It excludes decorative place titles, unstructured references in prose and speculative matches. If the engine cannot resolve an address, retain the source record and expose a choice instead of following a near match.

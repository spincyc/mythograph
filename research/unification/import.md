# One interface for the new research graphs

The twelve starters resolve 672 selected events, 582 place entries and 335 cards. Eight further family proposals resolve 217 cards with separate association and kin layers.

### Verify locally

Review the [program](import.json), then run from the repository root. It uses only Python’s standard library and leaves the checkout untouched. The two in-memory outputs, `models` and `proposed`, expose the original source records as well as normalized references.

```sh
python3 -c "import json; exec(json.load(open('research/unification/import.json'))['program'])"
```

| Work | Events | Places | Cards | Spatial statements | Relations | Diagram prompts |
|---|---:|---:|---:|---:|---:|---:|
| [aeneid](../expansion/aeneid.md) | 55 | 48 | 33 | 23 | 33 | 2 |
| [monte-cristo](../expansion/monte-cristo.md) | 135 | 106 | 54 | 78 | 74 | 3 |
| [dracula](../expansion/dracula.md) | 43 | 56 | 17 | 32 | 18 | 2 |
| [frankenstein](../expansion/frankenstein.md) | 45 | 59 | 23 | 27 | 29 | 2 |
| [iliad](../expansion/iliad.md) | 44 | 34 | 39 | 15 | 37 | 2 |
| [great-expectations](../expansion/great-expectations.md) | 70 | 61 | 39 | 37 | 52 | 2 |
| [tale-two-cities](../expansion/tale-two-cities.md) | 56 | 44 | 32 | 27 | 33 | 2 |
| [hamlet](../expansion/hamlet.md) | 36 | 23 | 17 | 12 | 21 | 2 |
| [treasure-island](../expansion/treasure-island.md) | 42 | 35 | 19 | 16 | 16 | 2 |
| [war-worlds](../expansion/war-worlds.md) | 41 | 53 | 12 | 13 | 14 | 2 |
| [pride-prejudice](../expansion/pride-prejudice.md) | 72 | 40 | 35 | 25 | 44 | 2 |
| [tempest](../expansion/tempest.md) | 33 | 23 | 15 | 13 | 17 | 2 |

### Preserve the difference between a reference and a route

In [Hamlet](../expansion/hamlet.md) the cliff is a feared destination in I.4. In [Monte Cristo](../expansion/monte-cristo.md) the Barcelona dispatch in chapter 61 must not move its sender. The adapter accepts a single place or a list and keeps the original classification. An event’s order, story value and place context are independent inputs.

The adapter checks event IDs referenced by diagrams, place arguments, routes, local source bounds, family and association endpoints, union participants and proposal evidence. It preserves the two original layouts so locators remain reproducible. The results are intermediate records for an editor. Layout, final certainty, source remapping, geography and review of qualified relations remain necessary before submitting a live map under the [engine specification](../../docs/maps.md).

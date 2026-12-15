# Who owns the Pequod, and who can speak for it?

Proposed `moby-dick-genealogy` · baseline `7ad61ff5997bfee467fdeedbc5b7487f6b2d0b2d` · [blueprint and controls](moby-dick-genealogy.json)

Aunt Charity owns a small interest, helps supply the ship, is Bildad’s sister and has Stubb as a brother-in-law. None of that makes her a managing agent. The named agents are Peleg and Bildad, who also pilot the ship out. Peleg’s earlier service as chief mate belongs in the history of office. Keep him out of Starbuck’s current post. These distinctions survive even if all monetary labels are hidden. See [Melville, chapters 16, 18, 20 and 22](https://www.gutenberg.org/cache/epub/2701/pg2701.txt).

## Three routes through the graph

|Preset sequence|Trace and counterexample|
|---|---|
|`outfit` → `before` → `private-boat`|Follow the articles to three parallel assignments in chapters 26–27. The figures glimpsed at the end of 47 become Fedallah at the harpooneer oar and companions in 48. Chapter 50 withholds authorization by the owners. Keep Fedallah out of the three original assignments.|
|`secret-news` → `namesake` → `nine`|Use chapter 53’s social definition as a test. The Town-Ho episode explicitly describes a gam. An unnamed informant’s private account reaches Tashtego without reaching Ahab. Mayhew stays off the Pequod and Gabriel intercepts the Macey letter. Ahab himself boards the Samuel Enderby. Its London namesake and the house of Enderby & Sons require separate IDs. A shared port or vessel name confers no ownership.|
|`homes` → `vacancy`|Gardiner’s appeal and the two households recalled in 132 give the stakes of refusing to return. Distinguish Pip’s temporary service after an injury in 93 from the final two replacements explained in the Epilogue. The incumbent bowsman takes Fedallah’s vacancy and Ishmael takes the bowsman’s place. The Rachel recovers Ishmael. Leave Gardiner’s missing son unresolved.|

All locators follow the [Gutenberg edition](https://www.gutenberg.org/cache/epub/2701/pg2701.txt). Primary denotes a recorded statement, including claims made by named speakers. The contact categories record only the form directly supported in each scene. A visit in one direction leaves the reciprocal visit unknown. No other edition was collated.

## Projection and integration

* Start at `outfit`. The slider uses chapter order, with 136 reserved for the Epilogue. Filter edges by inclusive `through` and selected layers, add eligible unions when marriage is checked, then retain their endpoints and children. Era buttons jump to inclusive range ends. A history of appointments accumulates. A current office view suppresses former roles and temporary appointments outside their episode. Earlier officers can remain in a retrospective story without still being alive.
* Place the 46 cards in three fixed bands. Positions in the JSON are design coordinates. Draw paired spouse rails and descend to their child, using the gap between rows for a bus. Use separate tracks for contracts, office and contact. Route nonlocal ties through the nearest band gutter in edge ID order. Bundle by source with an expandable count on overflow. Selecting one restores its individual path, locator and direction. Prevent all institutional paths from contributing to ancestry search.
* Import through a typed adapter. The current [validator](../../engine/geography.js) supports kin, parent, marriage and substitution. Other relationship names in this research file require an institutional overlay and a lens keyed by layer names. Keep a port and a shareholder group as collectives, outside biological generation calculations. Retain edge IDs in the adapter. Substitution arrows point from replacement to predecessor. Use the [live hierarchy](../../data/moby-dick-hierarchy/geography.json) for the boat arrangement and [ledger](../../data/moby-dick-ledger/geography.json) for payment states. The combined Peleg and Bildad route in [part one](../../data/moby-dick/md-01.json) is a joint navigation destination and must leave both person IDs intact.

```sh
python3 -c 'import json; exec(json.load(open("research/companions-v2/moby-dick-genealogy.json"))["selfCheck"])'
```

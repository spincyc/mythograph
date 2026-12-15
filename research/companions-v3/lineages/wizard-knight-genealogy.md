# Two Ables, two brothers and a letter

**Spoilers for both books of Gene Wolfe’s The Wizard Knight.** Put the letter at the top of the page. Its writer calls Ben his brother. In Mythgarthr, Bold Berthold accepts that same writer as his own brother. Yet the opening list of names also identifies a brother of Berthold who already bore the name Able. The reader can trace each claim back to its speaker.

## Follow the names

Start at `wk-minnesota` with the letter, Ben and its writer. Reveal the `names` preset at `village`. The second Able has a solid sibling line to Berthold. Give the narrator a separate line labelled “professed brother” and retain that wording in both directions. At `queen`, trace Mag’s link to the other Able. At `end`, offer the possible exchange of places as a separate interpretation. Michael’s offer to convey the letter closes the path back to Ben.

The [Paladin sample of Cavalerul](https://cdn4.libris.ro/userdocspdf/955/Cavalerul%20-%20Gene%20Wolfe.pdf#page=6), translated by Dan Doboș, gives Able’s own list on printed pages 9–15 and the address to Ben on page 17. [Yves Meynard’s introduction](https://us.macmillan.com/books/9781250237446/thewizardknight/) discusses the possibility of an exchange. The [chapter 22–23 commentary](https://duchyofcumberbatch.wordpress.com/2015/03/20/wk-commentaries-the-wizard-chapters-22-23/) distinguishes the boy Mag bore from the narrator. Its suggestion that Garsecg took Mag conflicts with the belief it attributes to Mag herself. Present the two proposed abductors as alternatives. Neither belongs in the default family tree.

## Six companion views

| Preset | What to follow |
|---|---|
| descent | Pholsung is Beel’s grandfather. Preserve a two-generation step without inventing an intermediate parent. Carry Beel’s branch through Idnn. |
| homes | Old Man Toug is Ulfa’s father. The younger Toug is her brother. Separate Disira’s motherhood of Ossar from her marriage to Seaxneat. Keep Disira distinct from Queen Disiri. |
| crown | Morcaine’s two named brothers connect the court to Setr. Garsecg is a name Setr uses. Hide the combined live route label until the alias appears. |
| embassy | Beel’s proposed match becomes a marriage near Gilling’s death. Idnn’s claim concerns the giantesses. Keep Schildstarr’s kingship separate. |
| service | Compare Svon’s service to Ravd with Wistan’s to Garvaon. Contrast their training with Able’s adoption of Ravd’s example. |
| powers | Compare the occasional sister claim of Uri and Baki with their common allegiance. Follow Weland through Eterne and the Fire Aelf. |

The [second-volume synopsis](https://en.wikipedia.org/wiki/The_Wizard_Knight) supports the marriage and final letter. The [guide to the oaths](https://www.bookey.app/book/the-wizard) identifies Pouk as Ulfa’s husband. Its outer heading says chapter 5 and its own paragraph says chapter 10. Keep this as lower-confidence secondary evidence and treat the atlas event `wk-ulfa` as navigation only.

## Build and verify

The JSON supplies 102 cards, 147 typed links, six household junctions, seven presets and nine reading gates. Use fixed centres and a one-hop focus list. Label every stroke and distinguish claims with broken lines. Draw names as tags. Keep numbered connectors to distant bands accessible by keyboard. Only collect endpoints after filtering for reading progress and evidence. This prevents future cards from leaking through search, tooltips and route previews. The safest checkpoints are the end of each volume. Intermediate gates are editorial.

Of the links, 90 report the translated primary witness, 52 are secondary, two inferred and three disputed. Neither complete copyrighted volume was available for collation. The sample’s contents table alone cannot establish the action within a chapter. English labels follow atlas conventions. The 81 matching route pointers for 23 cards and nine timeline jumps carry no independent evidentiary weight.

Run from the repository root.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/companions-v3/lineages/wizard-knight-genealogy.json"))["selfCheck"])'
```

The check resolves live names and IDs, verifies gate transitions and card clearance, and rejects seven mutations covering Mag’s late disclosure, the disputed abductor, Garsecg’s identity, the proposed marriage, Ossar’s father, the two Tougs and a claimed sisterhood promoted into the descent view.

# Wuthering Heights · The two Catherines

Lockwood learns the names before he learns the family. Follow two generations through the Heights and the Grange, separating what the visitor sees from Nelly’s recollections and the accounts she passes on.

[Data and checks](wuthering-heights.json) · [Baseline fa368466f5161039c6f36e1a4d91e61c720c3c8f](https://github.com/spincyc/mythograph/tree/fa368466f5161039c6f36e1a4d91e61c720c3c8f)

## Reading the house

Start with [Emily Brontë’s novel, Project Gutenberg 768](https://www.gutenberg.org/files/768/768-h/768-h.htm). The companion indexes all 34 chapters. Each ¶ counts HTML paragraphs from one after the chapter heading, including stars and verse. The data includes the exact HTML digest for detecting changes to this numbering.

In I ¶11 Lockwood sees an old date and the name Hareton Earnshaw above the door. In II ¶44–52 he guesses the relationship between two young people and is corrected. In III ¶4–8 he finds three surnames on the ledge, a signed book and childhood writing. Opening the genealogy at that point should let the reader keep all three sources apart. The child at the window in III ¶26–33 belongs to a nightmare. Leave its identity unresolved.

| Person | Name before marriage | Observed change | Boundary |
| --- | --- | --- | --- |
| `elder` | Catherine Earnshaw | Marriage to Edgar at Gimmerton Chapel, IX ¶125–126 | The scratched Heathcliff form provides no marriage record. |
| `younger` | Catherine Linton, IV ¶15 | Linton calls her his wife in XXVIII ¶11. Her new style appears in ¶36. | Nelly anticipates another wedding at XXXIV ¶74. The novel ends before that date. |

The younger Catherine is a cousin to Hareton on her mother’s side and to Linton Heathcliff on her father’s side (IV ¶21, ¶34). A developed kinship view should trace both paths. Use a household edge when Mr Earnshaw brings Heathcliff home. The account gives Liverpool as the place where he found the child and leaves the parents unknown (IV ¶29, ¶37–39). The name belonged to a deceased son. Keep their identities separate.

## Which event comes first?

The timeline opens in disclosure order. A second view uses selected precedence pairs and preserves gaps. Nelly recounts a partial hearing at IX ¶83–91. She sees Heathcliff leave and supplies her own judgment about how much he heard. In XV ¶1 Lockwood tells us that he condenses the housekeeper’s accounts. Keep him at the outside of every transmitted account, including Isabella’s note to her brother and letter to Ellen (XIII ¶7–12).

At XVI ¶1, put the daughter’s birth near midnight and her mother’s death two hours later on separate rows. The daughter’s sixteenth birthday supplies the joint anniversary, 20 March (XXI ¶5). Retain the opening year 1801, the second week of January in XXX ¶41 and the explicit September 1802 in XXXII ¶1. Leave the intervening January’s year unset in the primary layer.

Lockwood observes reading and affection in XXXII ¶18–22 before Nelly describes the friendship’s formation in ¶76–86. She announces Heathcliff’s death in ¶33–35 before narrating its discovery in XXXIV ¶63–68. Link announcement and discovery to one death. In XXXIV ¶69–72 the boy reports seeing two figures and Nelly sees none. Display their statements together. Lockwood’s sight of the graves at ¶83–84 provides a different ending to each witness’s account.

## Three plates and a route

* **The names on the ledge** aligns the handwritten forms with both life histories. Selecting Linton should return both women, the family name and a distinct person named Linton Heathcliff.
* **Who told Lockwood?** switches between passage order and story precedence. A useful test is the younger Catherine’s explanation of her escape at XXVIII ¶37. The release enabled the reunion with her father narrated earlier at ¶30–34. For Linton’s death, preserve Zillah between the bedside and Nelly (XXX ¶1–16).
* **Two houses and the movables** separates a mortgage and possession at the Heights (XVII ¶92), a proposed change of trust at the Grange (XXVIII ¶28–29) and the reported bequest of personal property (XXX ¶19). Nelly expresses uncertainty about the title to land. A future household move cannot settle that uncertainty.

On the map, connect the guide-stone appointment to the altered meeting near the Heights. At XXVI ¶1–4 the messenger changes their destination. The meeting is described as scarcely a quarter mile from Linton’s door. Preserve the approximation in the caption. The schematic has no calibrated distance scale. Keep external destinations in an inset and the cliff excursion distinct from the visit to the house.

The JSON includes source-bearing rows and a Python self-check. Run it at repository root to check paragraph ranges, graph references, chronology, plate inputs and seven deliberately corrupted records.

## Evidence limits

Directly checked the complete public-domain Project Gutenberg HTML text, ebook 768. Paragraph numbers are local to this transcription. No collation of nineteenth-century printings. Spatial coordinates and ordering of nested recollections are editorial. Ownership claims remain statements by characters, with no external legal conclusions.

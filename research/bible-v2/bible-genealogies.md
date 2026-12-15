# From Noe to David and two lineages of Jesus

[Graph, witness columns and tests](bible-genealogies.json) · [Bundled Douay-Rheims 1899](../../data/bible/dra.txt) · [Baseline c4562dc](https://github.com/spincyc/mythograph/tree/c4562dced876b97cfa2183e0d76da9deca4d531b)

Start at Joseph. In Matthew, Jacob begets him. In Luke he is **of Heli**. Following these paths back to David brings the reader through Solomon in one column and Nathan in the other. The names Salathiel and Zorobabel match along the way, yet the next step in each direction differs. A single merged tree would make it possible to follow a line that neither author wrote.

## Count what each passage counts

| Selection | [Matthew 1](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L27861-L27877) | [Luke 3](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L29762-L29777) |
|---|---|---|
| Reading order | Abraham → Jesus, 41 positions | Jesus → Adam, 76 positions, then God at 77 |
| Abraham through David | 1–14 | 56 back to 43, all 14 labels agree in reverse |
| At David | Solomon follows David in 1:6 | Nathan precedes David in 3:31 |
| Around the shared pair, ancestor first | Jechonias → Salathiel → Zorobabel → Abiud in 1:11–13 | Neri → Salathiel → Zorobabel → Reza in 3:27 |
| Joseph and Jesus | Jacob → Joseph, husband of Mary, who bears Jesus in 1:16 | Jesus is Joseph’s son by supposition in 3:23. Heli follows Joseph. |
| Earlier than Abraham | Outside this list | 21 positions including God. Two Cainans occupy 64 and 73. |

Matthew 1:17 explicitly announces three fourteens. Count Abraham, then the first name after each of the 39 occurrences of *begot* in verses 2–16, then Jesus. This yields 41 positions and leaves room for the collateral Zara and five maternal references as side cards. The calculation treats Manasses and Manesses within verse 10 as a spelling transition. Preserve both forms. An **illustrative** arrangement of 1–14, 15–28 and 28–41 counts Jechonias on each side of the displacement. The verse supplies the framing. The choice of a repeated boundary belongs to the display.

Luke supplies no numerical heading here. Count the opening Jesus and Joseph and then every *was of* complement. Keep the Jesus at 3:29 separate from the opening Jesus. Keep Adam’s relation to God distinct from an ordinary family edge. The Cainan in 3:36 falls between Arphaxad and Sale, where [Genesis 11:12](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L279) and Genesis 10:24 put those two names together directly.

## Open the earlier witnesses

1. **[Genesis 10](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L236-L267)** starts with three sons of Noe. Expand Japheth, Cham and Sem independently. Saba appears under Chus, Regma and Jectan. Moving to the next match must change the selected occurrence. The table mixes individuals, peoples and geographic notices. Leave cities outside the descent graph. Show Mesram in verse 6 and Mesraim in verse 13 with a suggested link. Bracket the origin clause of verse 14 so the reader can inspect the antecedent. These choices make any total of nations dependent on an explicit counting policy.
2. **[Jacob’s household](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L1034-L1038)** groups the twelve sons by Lia, Rachel, Bala and Zelpha. Dina has a separate card from Genesis 46:15. Switch to the blessing order in chapter 49 and notice Simeon and Levi share a passage. For the [territorial view](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L6188-L6189), remove Levi and Joseph from that selection and include Manasses and Ephraim. Retain Joseph and Aseneth as parents and Jacob’s reckoning in Genesis 48:5 as a separate relation. Levi’s cities remain available.
3. **[Ruth’s closing list](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L7204-L7208)** connects Phares to David. Place it beside 1 Paralipomenon 2:4–15. Selecting Booz suggests Boot in the other column. Search across the two spellings without rewriting either witness. Ruth 4:13–17 also distinguishes a birth from the neighbours’ description of a son born to Noemi.
4. **[David’s house](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L10360-L10383)** lists six sons in Hebron and thirteen in Jerusalem. [2 Kings 3:2–5](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L8080-L8083) and 5:13–16 give six and eleven. Abigail’s second-place son appears as Daniel and Cheleab. Keep both occurrences of Elisama in the longer Jerusalem list. Follow the royal line through the sons of Elioenai. At 1 Paralipomenon 3:22, show five names beneath Semeia alongside the text’s count of six. The list supplies no sixth name to insert.

The royal list adds another comparison at Zorobabel. In 1 Paralipomenon 3:17–19, Jechonias has sons including Salathiel and Phadaia, and Phadaia has Zorobabel. Both Gospel chains instead put Salathiel next to Zorobabel. Keep all three local assertions even when their labels coincide. The evidence here establishes textual relationships only. It cannot assign a missing generation, establish biological identity across witnesses or turn Luke into a pedigree explicitly through Mary.

## Rendering and replay

Use the first component of each node ID to select one of seven views. Multiply grid coordinates by a label cell width and row height measured for the active font. Route a spouse or sibling beside the selected row. Treat the cross-view bridges as optional highlights. They never enter descent traversal. For the Gospel comparison, use the two-column rows instead of the individual grids. Highlight only the 18 explicit anchor pairs. Blank cells absorb unequal lengths. To restore original reading direction, traverse each witness’s reading array.

The 399 nodes and 418 typed edges address 199 verse lines. Primary edges encode local wording. Inferences and disputed comparisons sit in separate records. The ID and line dictionary resolve each selection against the pinned file. The direct text and local SHA-256 are the verification boundary. No secondary harmonization was imported.

Run from the repository root with assertions enabled.

```sh
python3 -c 'import json; exec(json.load(open("research/bible-v2/bible-genealogies.json"))["selfCheck"])'
```

The test reconstructs both Gospel lists from the bundled text and rejects twelve one-change fixtures, including a biological substitution at Joseph, a jump to the wrong Jesus, a misplaced Levite, a shifted source line and a change of father at Zorobabel.

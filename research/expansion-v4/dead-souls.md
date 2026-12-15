# Dead Souls | The people behind the entries

[Data and checks](dead-souls.json) · [Hogarth translation, PG 1081](https://www.gutenberg.org/cache/epub/1081/pg1081.txt) · [Wave 19 ranking](../expansion-v3/ranking.md)

**Open the list at lines 5747–5764.** One landowner gives nicknames, another reduces entries to dots, a third records family particulars. Pin Thedotov. His entry names his mother Kapitolina and explicitly leaves his father unknown. Follow the list to the President’s office at 6268–6275 to see three skilled men identified by trade. A sale total alone would lose all four entries.

The index includes every printed chapter in this witness, eleven in Part I and four in Part II. The 66 anchors use raw file line numbers including the Gutenberg header. A primary observation can be that somebody made a claim. Keep the speaker attached when the claim proves false.

## Three plates

**The estate circuit.** Draw town N. twice, at departure and return, with a shared place ID. Order the visits by narrative sequence. The promised fifteen versts to Manilovka (848–855) already fail at the sixteenth marker (1038–1045). Chichikov’s rule of thumb at 1067–1074 gives the joke its force. Never use it as a measured distance. After the storm, Korobotchka’s sixty versts are an estimate back to town. Keep the two five-verst claims separate at 3235–3237 and 4671–4675.

The ten [GeoNames](https://download.geonames.org/export/dump/) controls, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), belong on a reference inset. Moscow and Kazan enter as guesses about a carriage (459–461). [Kherson](https://www.geonames.org/706448/) supplies a modern city reference for a provincial claim. The projected village changes name in mid-thought (8996–9004). [Ryazan](https://www.geonames.org/500096/) belongs to an interrupted story, and London and Paris appear on a misleading sign. Leave N., the estates and the town in the last fragment unlocated.

**The blocked door.** Use the [blocking dataset](../diagrams-v3/blocking.md) to compare three moments in Part I, chapter IV. Chichikov sees the waiting driver while the doorway remains occupied. The company then sees an arriving stranger. Inside, the stranger still has to ask which man is Nozdrev. Keep identification open at his question. The escape at 4213–4216 undermines Nozdrev’s later claim at 7808–7812 to have sold names himself. Let the reader inspect both.

**The transaction ledger.** Keep free transfer, proposed price, accepted price, earnest money, continuing tax and projected borrowing in separate fields. Sobakevitch’s deposit of 25 roubles (5029–5032) and unit rate of 2½ (5062–5064) do not establish a count. For Plushkin retain separate rows for the dead and the runaways. Only the latter figure in the calculation below.

| Witness | Kopecks | Reading |
|---|---:|---|
| Chichikov, 5602–5619 | 2,496 | His stated total for 78 at 30 each |
| Footnote 28, 14588–14591 | 2,340 | The product of the stated factors |
| Editorial check | 156 | Overstatement, exactly 78 times the two-kopeck increase he refused |

Keep the discrepancy visible. It does not prove intent. The nearly four hundred recalled at waking (5719–5725), the nominal deeds (6215–6223) and the projected capital in the earlier scheme (8976–8983) belong to three distinct views.

## The surviving fragments

The preparer identifies the source loss at 49–55. Break the reading strip at 10719, 11977, 12630, 13056, 13146, 14240 and 14512. The second break has a stated extent of two pages. Footnote 50 at 14643 identifies one missing word within the third. Leave the balance term blank, even though a separate promise for the next day survives at 12647–12652. End the last speech mid-sentence. Do not supply an outcome for Chichikov’s promised reform or a further chapter.

Run offline or set the replay directory containing the original `1081.txt` and optional decompressed `cities1000.txt`.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/expansion-v4/dead-souls.json"))["selfCheck"])'
MYTHOGRAPH_PG_DIR=.scratch/w25 /usr/bin/python3 -c 'import json;exec(json.load(open("research/expansion-v4/dead-souls.json"))["selfCheck"])'
```

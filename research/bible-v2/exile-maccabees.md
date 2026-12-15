# Who passes the gate? Exile, return and the two books of Machabees

[Structured evidence and tests](exile-maccabees.json) · [Bundled Douay-Rheims 1899](../../data/bible/dra.txt) · Spoilers throughout

Start with two travellers leaving home. In Tobias the reader must decide whose journey the map is following. In Judith the same gate matters twice because the women who pass through it return with the head of Holofernes. Three later views ask what an audience, a procession or a change of government allows the reader to connect.

## Two journeys with different parties

**Ninive and Rages.** Select the loan in TOB 1:16–17. The elder makes it, the younger travels to recover it and Raphael actually collects it with four servants in 9:6. Follow the note as an object between the three actors. [TOB 5:8](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L23591) locates Rages in the mount of Ecbatana. Keep Ecbatana as a qualifier here. Sara is placed in Rages in 3:7 and the fish passage already names Rages in 6:6, yet Raphael has a separate errand there from the wedding household. Leave the position of that house open. At Charan, split the return into the advance party and the household arriving seven days later. Reopen a separate track for the younger Tobias’s move after his mother dies.

**Bethulia.** On a city inset, mark the southern aqueduct and the springs near the walls as distinct sources. Set the twenty days of watch in JDT 7:11 beside the five days proposed by Ozias in 7:23–25. Only the former is elapsed time at that point. Trace the gate, hillside, tent and valley. The three days of permission in 12:6 explain why the departure in [13:12–16](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L24047-L24051) first resembles an ordinary trip to prayer. Trace the final pilgrimage to Jerusalem separately from Joachim’s visit in the other direction.

## Susan and Jerusalem

The **Susa palace** plan uses Esther’s spelling *Susan*. The inset is an access diagram. Equal start and end keys are annotations. The two lines through the door are sight lines, while the exit from the banquet and reentry are movements. Keep the women’s quarters, public garden feast and later banquet in separate groups. No corridor lengths, compass bearings or excavated foundations are assumed.

Switch between EST 5:1–2 and [15:4–11](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L12932-L12939), 15:14–15. The king extends the sceptre and the queen kisses its tip in the first scene. In the second the king leaves his throne to support her and places the sceptre on her neck. EST 8:4 supplies another audience. The nine reading blocks from 10:4 through 16:24 include the dream, its explanation, the transmission notice, the conspiracy, both letters, the prayers and the expanded petition. Read in print order first, then use the suggested comparison links. The death order in 3:13 specifies Adar 13, the letter in 13:6 Adar 14. Preserve both day labels.

For **Jerusalem**, animate the inspection of NEH 2 before drawing the repairs of 2 Esdras 3. Each of the 26 ordered records identifies a group or landmark. Some name residents or a keeper. The thousand cubits apply to the stretch from valley to dunghill gate. Give the last record its own endpoint because [NEH 3:31](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L12354) reads *dock gate* in this transcription. Connecting it to the opening *flock gate* closes the circuit by conjecture. Offer that join as a dotted overlay.

| Dedication lane | Sequence before meeting at the house of God |
|---|---|
| Right, NEH 12:31–36 | Dunghill → fountain → stairs of the city of David → water |
| Opposite, NEH 12:37–38 | Furnaces → broad wall → Ephraim → old → fish → Hananeel → Emath → flock → watch |

The opposite sequence reverses the relative order of fish and old in the work list. Never concatenate the two choirs into one walk. Both reach the house in 12:39.

## Campaign geography and competing offices

Use the 43 campaign cards as passages grouped by book. Within 1MA 5, align Simon in Galilee, Judas and Jonathan in Galaad and the reverse near Jamnia using 5:55–60. A continuous march through those three scenes would move one party into another’s territory. Compare the convoy through Ephron and across the Jordan opposite Bethsan in 1MA 5:45–54 with the Ephron, Scythopolis and Jerusalem sequence in 2MA 12:27–31. Keep the books’ place names and distance claims on separate layers.

The temple letter in [2MA 1:13–16](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L27315-L27318) reports a leader killed in the sanctuary of Nanea. In 2MA 9:1–3, 28 the king escapes from Persepolis and later dies in the mountains. In 1MA 6:1–5, 16 the unsuccessful attempt is at Elymais. The death notices also occupy different positions relative to cleansing the altar in 1MA 4 and 2MA 10. Offer three witnesses without imposing one royal identity or a continuous route.

Filter the 40 directed edges by office. Command goes from Mathathias to Judas to Jonathan to Simon to his son John. The priesthood edges start with Jonathan. Alexander confers that office and rival rulers confirm it. Keep the Seleucid crown, competing claims and kinship distinct, especially the two Demetrii and the several Antiochi. Use [1MA 13:41–42](https://github.com/spincyc/mythograph/blob/c4562dced876b97cfa2183e0d76da9deca4d531b/data/bible/dra.txt#L27175-L27176) to pair year 170 with year one under Simon, then test year 172 against year three in 14:27. The text supplies no need to convert these markers to a modern calendar. End the view at John’s accession, where 16:23–24 sends readers to another record.

## Integration and replay

Namespace IDs by dossier and array, using the node keys for succession. Each reference resolves to an inclusive one-based line span in the pinned transcription. Narrated events, including words attributed to characters, are primary evidence for that account. The layouts and joins are inferred. No external itinerary, excavation or chronology has been substituted. The seven comparison sets retain each reading under its own references.

Run from the repository root with assertions enabled.

```sh
python3 -c 'import json; exec(json.load(open("research/bible-v2/exile-maccabees.json"))["selfCheck"])'
```

The control checks the edition digest, 256 distinct spans, coverage of the additions and repairs, plan endpoints, offices and other invariants. Eleven single mutations must each fail for their own reason, including a false Ecbatana join, an extra priesthood transfer and the loss of a death account. These checks validate the encoded model. They cannot settle the disputed identifications.

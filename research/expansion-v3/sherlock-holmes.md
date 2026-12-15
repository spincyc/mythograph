# Sherlock Holmes · Four novels and fifty-six tales

Trace cases through London addresses, witness claims and concealed kinship. The complete reading index opens onto a closer inspection of the four novels, with cross-checks from the stories.

[Data and checks](sherlock-holmes.json) · [Baseline 845e0c2250b3dc1181ff37943705db8fc5fad8f4](https://github.com/spincyc/mythograph/tree/845e0c2250b3dc1181ff37943705db8fc5fad8f4)

## Canon and passage keys

Open one shelf for each volume. Use the title heading and the inclusive one-based plain-text lines in the JSON. Count from the Gutenberg header. Hash UTF-8 lines joined by one LF with no final LF. The reading order starts with the four novels and then follows each collection’s own contents. Short codes identify works independently of where an edition binds them.

| Shelf | Witness | Entries |
| --- | --- | ---: |
| Novels | [STUD](https://www.gutenberg.org/cache/epub/244/pg244.txt), [SIGN](https://www.gutenberg.org/cache/epub/2097/pg2097.txt), [HOUN](https://www.gutenberg.org/cache/epub/2852/pg2852.txt), [VALL](https://www.gutenberg.org/cache/epub/3289/pg3289.txt) | 4 |
| [Adventures](https://www.gutenberg.org/cache/epub/1661/pg1661.txt) | SCAN through COPP | 12 |
| [Memoirs](https://www.gutenberg.org/cache/epub/834/pg834.txt) | SILV through FINA, including CARD at L1227 | 12 |
| [Return](https://www.gutenberg.org/cache/epub/108/pg108.txt) | EMPT through SECO | 13 |
| [His Last Bow](https://www.gutenberg.org/cache/epub/2350/pg2350.txt) | WIST through LAST | 7 |
| [Case-Book](https://www.gutenberg.org/cache/epub/69700/pg69700.txt) | ILLU through RETI | 12 |

## Build the London plate

Start with the Criterion encounter, lunch, hospital introduction and inspection of 221B (STUD I.1–2). Distinguish the rooms from the American Exchange collection address in the dead man’s papers (I.3 L1084–1095). Anchor the outer cases through a shared Baker Street card. Keep each case’s route independent. The position grid uses display units. A letter, a reported address or a postmark alone creates no visit.

Follow the Lyceum rendezvous, interview with Thaddeus, and arrival at Pondicherry Lodge (SIGN III–V). For finer detail use the cabman’s passenger Holmes as the source for a street sequence at L741–757. He names Rochester Row, Vincent Square and Vauxhall Bridge Road before the river. Watson has lost his bearings. Separate the two attempts to follow Toby’s trail. End the failed attempt at the barrel and resume from the fork for the wharf. Map the return of the chest and the account of its contents separately (XI–XII). The four names on the plan describe an association. The six pearls Mary shows in II L465–479 do not establish a complete annual series through an inferred present year.

## Compare claims and relationships

* **STUD.** Preserve Lestrade’s proposed name, Holmes’s translation and Hope’s explanation of misdirection (I.3 and II.6). Adoption is explicit at L2998–3005. Distinguish courtship from forced marriage and keep the American retrospective out of the London travel route.
* **HOUN.** The telegram cannot prove direct receipt. Read chapters 5 and 8 together. The portrait’s resemblance to Stapleton in chapter 13 motivates a family search. Chapter 15 supplies the missing son. Separate both Rodgers, retain both versions of the father’s destination, and represent the apparent brother and sister as a reported cover. A search without footprints in chapter 14 gives an inferred fate.
* **VALL.** On 7 January the old almanac makes the warning readable. The novel discloses the survival at Birlstone before restarting on 4 February 1875. Use a single card for McMurdo, Edwards and Douglas. Ettie and Ivy occupy successive marriage slots. In the epilogue Ivy reports a loss at sea. Holmes names Moriarty on his own authority.
* **FINA and EMPT.** Align FINA L10696–10704 with VALL L109–127. Any proposed placement of the novel before the falls must account for Watson’s incompatible answers. Keep the reports side by side. EMPT L330–342 supplies a survival account unavailable to Watson when he drew his conclusion at FINA L11388–11396.

Use the source list beside every plate as a keyboard-readable alternative. Selecting a claim should expose its speaker, passage, event mode and any later qualification without moving the current case to a different year.

## Evidence limits

All nine English texts were accessible. The index checks the boundaries of all sixty works. Narrative verification samples passages with emphasis on the novels. No exhaustive story-by-story case chronology or comparison with manuscript and magazine variants was attempted. All site positions are schematic.

## London in the twelve Adventures

The supplementary adventuresLondon grid records 36 selected references to 27 sites across [Gutenberg 1661](https://www.gutenberg.org/cache/epub/1661/pg1661.txt). Select a story row and step through its columns in textual order. Site keys apply only inside this grid. Link to the main gazetteer by confirmed identity, never a street substring. The inferred positions are for a reading display. On narrow screens keep one line per reference and group by story.

At Waterloo, compare the intended journey in FIVE (line 4446) with the newspaper’s conjecture (4681). The constable is near the bridge. The rail station has a separate key. SPEC records an arrival and a departure there for different people (6879 and 7345). In BLUE, draw a line from the Alpha Inn to the market. Leave the Brixton supplier on a ledger card even after the address is known. The suggestion at 6523 makes the physical trip doubtful. In REDH, allow two spellings of the square but only one walk from Aldersgate.

Run the dossier check then call londonCheck(book, Path(filename)) with the parsed JSON and a saved text to verify all 36 passage digests. The line count starts at the Gutenberg title and includes blank lines. Each digest uses the inclusive line range joined with one ASCII space, encoded as UTF-8 without trimming. A changed download calls for a fresh comparison.

The mapLinks decisions distinguish a building, a street and a transport stop. In HOUN chapter 4, the Charing Cross evidence at lines 1310–1316 is a postmark. SCAN records a reported train departure there. Reject a shared station pin based on that postmark. BERY’s Underground arrival likewise cannot stand for entering the rooms at 221B. A Brixton Road link locates a street, leaving the supplier’s address distinct from the STUD case.

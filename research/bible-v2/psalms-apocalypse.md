# The Psalter’s missing titles and the measured city

At Psalm 126 the [bundled text](../../data/bible/dra.txt) begins with the house under construction. [Gutenberg 8300](https://www.gutenberg.org/cache/epub/8300/pg8300.txt) supplies a Gradual heading naming Solomon on line 65095. In the Apocalypse, a city receives precise measurements but leaves the arrangement of names on its gates open. Both plates need a way to show readers what the edition gives them and where a second witness or a drawing supplies detail.

[Structured evidence and tests](psalms-apocalypse.json) · [Baseline c4562dc](https://github.com/spincyc/mythograph/tree/c4562dced876b97cfa2183e0d76da9deca4d531b)

## Read the titles across two editions

Use a 15-column grid with ten rows, ordered by Douay number. Select a cell to open its first cited verse. Keep the passage visible while toggling the other edition. The complete local census has 103 headings, two simple Alleluia openings (104 and 105) and 45 cells without a separable title. Of those 45, Gutenberg supplies 43 titles or acclamations. Psalms 1 and 2 stay empty. Count an opening once even when the title spans two verses (50, 51, 53 and 59). A stanza marker such as ALEPH at 118:1 belongs to the poem’s structure.

The source for every cell is the [1899 American Edition transcription](https://ebible.org/engDRA/) pinned by byte digest. The role, prefix boundary and selected search terms are editorial. Preserve capitalization, punctuation and even the unexpected “It title” at 58:1. When a title shares a verse with the prayer, highlight the prefix and keep the rest readable. The Gutenberg supplements have their own line references, including labels outside the numbered verses. Never prepend a supplement to local search results.

### Follow a word into the narrative

| Select | Open beside it | What the reader can check |
|---|---|---|
| Psalm 17:1 | 2 Kings 22:1–2 | The shared formula of deliverance precedes two different song openings. |
| Psalm 33:1 | 1 Kings 21:1, 10, 13–14 | Achimelech in the title and Achis in the Geth scene occupy different cards. |
| Psalm 53:2 | 1 Kings 23:19 and 26:1 | Two Ziph reports compete for the same link. Keep both. |
| Psalm 59:2 | 2 Kings 8:13–14 and 1 Paralipomenon 18:12 | The valley accounts differ over actor, people and number. A total across accounts has no evidentiary basis. |
| Psalms 56:1 and 141:1 | 1 Kings 24:1–4 | Two printed pointers to a cave near Engaddi. Odollam in 1 Kings 22:1 remains separate. |

The 22 occasion records use the local codes 1SA and 2SA for 1 and 2 Kings. A primary link records an explicit chapter pointer, with the verse chosen for navigation. Inferred links suggest a comparison. Disputed joins keep separate labels or quantities. Psalm 62 retains Edom without a proposed episode. A name alone gives no composition date.

### Hear and trace the patterns

- Filter the heading vocabulary for octave (6, 11), presses and winepresses (8, 80, 83), Idithun (38, 61, 76) and the distinct spellings Maeleth and Maheleth (52, 87). The [USCCB introduction](https://bible.usccb.org/bible/psalms/0?bk=Psalms&ch=) cautions against confident interpretation of technical terms. Keep the 20 verses with instrument or ensemble vocabulary on another layer. Compare the silent instruments in 136:2 with the accumulating sounds in 150:3–5.
- Render 119–133 as a reading sequence with fifteen verse targets. A prolonged sojourn gives way to a vision of ascent, then the night watch. The [note on NABRE 120:1](https://bible.usccb.org/bible/psalms/120) discusses possible liturgical settings. No reconstructed stair or literal route follows from this ordering.
- Psalm 118 displays 22 printed labels at eight-verse intervals. For 9, 24, 33, 36, 110, 111 and 144 show a secondary annotation linked to each individual commentary in the JSON. The [combined alphabet in 9–10](https://bible.usccb.org/bible/psalms/9) crosses the local boundary at 9:22. The [irregular sequence in NABRE 34](https://bible.usccb.org/bible/psalms/34) cautions against filling every alphabet slot. Do not infer Hebrew initials from the English.

## Read the Apocalypse in narration order

Use three rows of seven buttons with left-to-right reading order. Keep the six intervening spans selectable, including the long span before the vials. Columns compare positions. They imply no simultaneous events or calendar dates.

| Series | Opening references in order | Transition |
|---|---|---|
| Seals | 6:1, 3, 5, 7, 9, 12 and 8:1 | Chapter 7 interrupts the series. The seventh seal brings silence. |
| Trumpets | 8:7, 8, 10, 12 then 9:1, 13 and 11:15 | The instruments are distributed at 8:2. The first sounds at 8:7. |
| Vials | 16:2, 3, 4, 8, 10, 12, 17 | Distribution in 15:7 and command in 16:1 precede pouring. |

At 21:9 follow one vial angel to the mountain without assigning an ordinal. In plan draw three pearl gates on each side. In elevation show the equal axes and the 12,000-furlong measurement (21:16). Keep the 144 cubits in a separate wall callout since 21:17 leaves the axis unspecified. The normalized cube and quarter-point spacing are inferred. The twelve foundation materials form an ordered key (21:19–20). Tribe inscriptions belong to gates, apostolic names to foundations. Leave individual assignments blank. Show the throne as source of the river with the tree on both banks (22:1–2), without a preferred compass direction.

## Replay

From the repository root, run the embedded check with Python 3. It rereads every local opening, checks biblical locators and tests the uninterrupted coverage of Apocalypse 6–16 across actions and intervening passages. It rejects thirteen mutations including an imported Gradual title, a changed death count, a premature trumpet and a wall height asserted as fact.

```sh
python3 -c 'import json; exec(json.load(open("research/bible-v2/psalms-apocalypse.json"))["selfCheck"])'
```

For direct comparison against the downloaded Gutenberg text, set `MYTHOGRAPH_PG8300` to its path before running the same command. The optional pass checks the byte digest and all 43 line selections. The default offline pass checks the reviewed supplement digest. Neither mode re-fetches the secondary commentary.

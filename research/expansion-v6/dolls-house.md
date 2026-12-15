# A Doll’s House | The letter behind glass

[Data and executable checks](dolls-house.json) · Henrik Ibsen, [R. Farquharson Sharp’s English translation](https://www.gutenberg.org/cache/epub/2542/pg2542.txt)

Stop the action at 3296–3300. Mrs Linde can see the letter through glass. The key is elsewhere and the audience has yet to hear Helmer’s reaction. A single switch marked “known” would erase the very interval Nora spends the rest of the act trying to extend.

## Reading order

Use the unmodified Gutenberg 2542 text, counting raw lines from one including the header. Each speaker label has its own ordered list of opening lines. Merge the lists numerically within each act to recover all 1,292 printed cues. A cue locates a heading. Stage directions can occur anywhere between headings. The dossier checks the Sharp translation and its ending only. Cast and setting appear at 46–58. No separate numbering of scenes is imposed.

| Act | Lines | Cues | Clock |
|---|---:|---:|---|
| I | 68–2035 | 484 | Krogstad names Christmas Eve at 1382. |
| II | 2040–3666 | 427 | Christmas Day at 2052. Nora counts seven hours plus twenty-four at 3657–3660. |
| III | 3671–5198 | 381 | Music above and the couple’s return place this on the following evening by inference. Mrs Linde reports twenty-four hours since her earlier decision at 3950–3954. |

Nora’s 31 hours express an expectation. Leave the final sound undated by the clock. Keep Ivar, Bob and Emmy addressable separately beneath the children’s collective stage label (201–207, 1313–1327). Anne’s own daughter wrote after confirmation and marriage (2110–2136). Mrs Linde’s offer to care for Krogstad’s children (3875–3889) is prospective.

## 1 · What can the children hear?

Use the [blocking grammar](../diagrams-v3/blocking.json). Its 17 selected snapshots share the dossier’s fifteen local places. Placement is schematic. The room description (71–81) puts the piano between the back doors and the stove nearer the footlights on the right. Keep the table in hide-and-seek unassigned among the tables. The Act III table is in the centre (3674–3679).

At 1337–1344 the children hear Nora before they lift the cloth. A knock passes unnoticed. Let the reader reveal the sound track independently of sight. At 1370–1373 Nora takes the children left and shuts the door. At 2021–2035 that doorway opens again, but the children stay away.

Jump to 3486–3502. The Tarantella arrests Helmer at a threshold and draws him to the piano. The exact doorway is a staging inference. Rank takes over at 3536–3540 and Helmer coaches by the stove. Track the player separately from the dancer. The stage direction qualifies how much Nora hears.

## 2 · Who can reach the mail?

Keep the two doors and the box on separate tracks. Draw the box beside the hall as a callout. Its precise mounting is unknown. A cut to an offstage sound never supplies a local coordinate.

| Lines | State to expose |
|---|---|
| 2543–2564 | Helen leaves with the dismissal. This outgoing letter has its own track. |
| 3043–3049, 3260–3276 | Nora bolts Helmer’s door. Krogstad leaves via the hall, a letter drops and steps fade downstairs. |
| 3278–3300, 3400–3412 | The letter is visible. Helmer keeps the key according to Nora. |
| 3573–3599, 3931–3954 | Suspicion precedes reading. Krogstad proposes recall, which Mrs Linde now opposes. |
| 3960–3989 | The inner door remains open while a key is heard on the couple’s return. |
| 4390–4451 | A broken hairpin prompts an accusation without establishing who used it. Rank’s cards lie above the letters. His farewell supplies no observed time of death. |
| 4491–4504, 4544–4551 | Helmer returns holding the open letter, then locks the hall door. |
| 4610–4643 | He unlocks the door for the maid, takes the second letter addressed to Nora and reads by the lamp. Both letters and the returned bond burn. |

Replay the second delivery without moving the box indicator. At 5124–5146 Nora mentions keys without identifying the box key. At 5190 she leaves through the hall. The closing door at 5198 is heard below. Assigning the sound to the visible hall door would invent a location.

## 3 · Who signed the bond?

Give Krogstad’s exhibit and Nora’s answers separate rows. Her earlier account credits her father (578–603). At 1582–1617 Krogstad gives the amount as £250 in Sharp and distinguishes two signatures. Compare 29 September with 2 October at 1658–1688. Another hand could have supplied the date. Stop on each silence before revealing Nora’s admission at 1693. The date she actually signed remains unknown.

At 4717–4751 place the spouses opposite one another. Select Nora’s request to speak uninterrupted and compare Helmer’s earlier demand for an answer at 4544–4547. Readers should be able to switch speakers while keeping that table fixed.

The Python check uses jsonschema and the repository’s Wave 17 Draft 2020-12 schema. It runs seven rejection tests. Set IBSEN_2542 to the original text file to verify the hash and every printed speaker heading.

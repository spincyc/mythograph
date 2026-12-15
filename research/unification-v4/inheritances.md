# Inheritances, Dowries & Disputed Wills

[Comparative atlas 37 and checks](inheritances.json) · Power & Institutions

Which conditions change who can take property, and when does an apparent gift remain a proposal?

Morrel opens a purse. At one end he finds a receipted bill for 287,000 francs. At the other he finds a diamond with a slip designating it as Julie’s dowry. A reader who remembers one sum and one gift might easily put the two together. Keep both ends of the purse in sight. The amount belongs to the debt.

Open the embassy to Achilles beside it. Here the offer is lavish enough for a catalogue. Three daughters are named, seven cities enumerated and the dower described in superlatives. Achilles can choose one bride. He refuses. There is a great deal to draw on the page and nothing from this marriage to enter in a ledger of completed transfers.

## Follow the property

| Live target | Local clock and edition | What the text gives us |
|---|---|---|
| [Achilles’ tent](https://spincyc.github.io/mythograph/#iliad-timeline?event=il-embassy-fails) | [Butler IX](https://www.gutenberg.org/cache/epub/2199/pg2199.txt), 4838–4851 and 4925–4936 · night 25 on the reconstructed sheet | The offer waives gifts of wooing. A dower would accompany the chosen bride. Achilles declines the match. |
| [Ishmael’s will](https://spincyc.github.io/mythograph/#moby-dick-timeline?event=will) | [Melville 49](https://www.gutenberg.org/cache/epub/2701/pg2701.txt), 9222–9241 · voyage order | Queequeg is invited to take three roles. Ishmael counts four occasions of will-making in his maritime life. Neither number counts legacies. |
| [Morrel’s purse](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-morrel-saved) | [Dumas 30](https://www.gutenberg.org/cache/epub/1184/pg1184.txt), 14136–14148 · September 5, 1829 on the sheet | The receipt and stone are physically present together. No valuation of the stone appears here. |
| [Noirtier’s disclosure](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-saint-meran-poisons) | Dumas 75, 41129–41152 · July–August 1838 cluster | The existing composite event includes the disclosure to Franz. Read the separate testamentary scenes below on either side of it. |

Ishmael enjoys the most immediate return on any of these transactions. He has survived himself, in his own reckoning, and can regard his next few weeks as a bonus. Pin the one name Queequeg and illuminate three positions around the same sheet of paper. Keep the lawyer, executor and legatee roles independently selectable. An invitation to assist with the draft tells us little about the eventual disposition of the sailor’s property.

## Valentine loses an inheritance and smiles

In [chapter 59](https://www.gutenberg.org/cache/epub/1184/pg1184.txt), 32950–32966, Valentine and the notary work out why Noirtier wants to disinherit her. He opposes the marriage to Franz. Her evident gratitude is the first reason to doubt that losing a fortune has made her worse off in the way her father expects.

The notary raises the prospect of a challenge at 32990–33023. Villefort anticipates that the money will go to a hospital and says that his position prevents him from arguing against the poor. Give the objection and the response separate cells. A predicted lawsuit supplies no court record.

Move to the disclosure in chapter 75 and then to chapter 78, 42811–42818 and 42836–42845. The marriage arrangement has fallen through. The first will is torn up. A second gives Valentine the fortune on condition that she remain with Noirtier. The reported future income of 300,000 livres belongs to the surrounding talk about an heiress with more than one prospect. It cannot be added to Villefort’s earlier estimate of 900,000 francs as though both sums had been paid. Keep the two will scenes in the source drawer for the composite event. They have no separate live marks.

## The family’s claim

The local [Douay-Rheims witness](../../data/bible/dra.txt) supplies two sequences. In the first a later condition narrows a choice. In the second an additional duty prompts someone to surrender first choice.

| Open | File line | Decision |
|---|---:|---|
| [Numbers 27:3](https://spincyc.github.io/mythograph/bible.html#NUM/27:3) | 4553 | The daughters of Salphaad ask for a possession among their father’s relatives. |
| [Numbers 27:6](https://spincyc.github.io/mythograph/bible.html#NUM/27:6) | 4556 | The answer recognizes their claim. |
| [Numbers 36:6](https://spincyc.github.io/mythograph/bible.html#NUM/36:6) | 4881 | They choose husbands within their tribe. Preserve the earlier award. |
| [Ruth 4:4](https://spincyc.github.io/mythograph/bible.html#RUT/4:4) | 7190 | Booz puts the nearer kinsman first. The man intends to buy. |
| [Ruth 4:5](https://spincyc.github.io/mythograph/bible.html#RUT/4:5) | 7191 | Booz explains the obligation attached to the field. |
| [Ruth 4:6](https://spincyc.github.io/mythograph/bible.html#RUT/4:6) | 7192 | Concern for his own family leads the kinsman to waive his right. |

## Two further tests

[Pan Tadeusz](../expansion-v6/pan-tadeusz.json), chronology entry `dowry`, [Noyes III](https://www.gutenberg.org/cache/epub/28240/pg28240.txt), 2641–2652. The Judge distinguishes his fortune from Jacek’s cash. The young couple still have to be introduced. Display two proposed sources of wealth and leave payment open.

[Middlemarch](../expansion-v4/middlemarch.json), scene `inherit`, [chapter L and Finale](https://www.gutenberg.org/cache/epub/145/pg145.txt), 19568–19576 and 33268–33280. After Dorothea interrupts, Celia resumes her explanation and specifies Ladislaw. The identity of the second husband matters. Keep Casaubon’s property separate from Brooke’s estate, which eventually goes to Dorothea’s son.

Use one row per asset, with columns for proposed recipient, condition, objection and observed disposition. Draw a hollow mark for a proposal, a crossed mark for a withdrawal and a filled mark only for observed receipt. Retain an explicit unknown where a price is missing. A beneficiary filter must leave rejected and replaced versions accessible. Only the ten live entries belong in the comparison payload.

The paired Python check uses jsonschema. For optional source replay set INHERITANCES_DIR to a directory holding 2199.txt, 2701.txt, 1184.txt, 28240.txt and 145.txt. File hashes cover raw bytes. Passage hashes join inclusive one-based UTF-8 lines in citation order with LF and no final separator. No original-language collation or independent probate evidence was used.

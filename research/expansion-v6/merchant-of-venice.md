# The Merchant of Venice | Which debt has been paid?

[Data and controls](merchant-of-venice.json) · [Shakespeare, Gutenberg 1515](https://www.gutenberg.org/cache/epub/1515/pg1515.txt) · [Edition record](https://www.gutenberg.org/ebooks/1515)

The easiest payment to misread comes after the court has finished its business. Bassanio offers the doctor 3,000 ducats (3550–3555). That number has followed Antonio since the loan negotiations. Here it has a new recipient and a new purpose. The doctor declines the reward. A ring makes the journey instead.

Count physical lines from one, including the header, in the September 2025 file. The index covers twenty scenes and 634 explicit speech prefixes, including Launcelet’s inline cue at 3766. These count printed labels. A song, a continuation or a change of costume need not introduce a new label. The 56 anchors include the cast list and every scene. No separate quarto, folio or performance was collated. Legal claims belong to the play’s speakers.

## Plate 1 · Where the messenger changes the scene

Set a common reading axis over Venice (twelve scenes) and Belmont (eight). Resolve an inherited setting by the preceding heading. Keep III.V in the garden at Belmont. A scene change moves the cursor only. Let readers toggle the movements of people and documents independently.

* Jessica’s secret letter (1207–1215) supplies instructions to Lorenzo (1310–1319). The confrontation over the windows at 1376–1392 precedes the night exchange at 1484–1497. Her casket is separate from the gold, silver and lead choices at 1634, 1816 and 2241. Salarino distinguishes the reported gondola sighting from the ship he saw under sail (1668–1683).
* At 2391–2403 Salerio hands over Antonio’s letter. Keep him distinct from Salarino. Compare the qualified wreck report (1911–1919), Tubal’s account of conversations with survivors (2040–2053), the claim of total loss (2455–2464, 2519–2525) and the three returning vessels (4151–4157, 4178–4179). Preserve the contradiction without assigning names or destinations to the three.
* The monastery two miles away belongs to Portia’s announced plan (2633–2653). Balthazar receives instructions for Padua and an unnamed ferry (2668–2688). The twenty miles at 2723 describe a day’s proposed travel. Leave Belmont and the ferry unpinned. Use the [GeoNames town records](https://download.geonames.org/export/dump/cities1000.zip) for Venice, Padua and Genoa in a separate context inset with [attribution](https://creativecommons.org/licenses/by/4.0/).

## Plate 2 · Which debt can be posted?

Open the [ledger](../diagrams-v2/consequence-ledger.json) fixture with unknown balances. Focus a row to see its condition, actor and recipient. Keep multiples separate from amounts. A preview may show three times 3,000 as 9,000 but must leave cash movements empty.

| Lines | Entry | Accounting test |
|---|---|---|
| 540–559, 743–775 | Three months, 3,000 ducats, a conditional pound of flesh | The two-month expectation concerns Antonio’s returns. Keep the maturity a month later. |
| 2494–2516, 2519–2525 | Portia promises funds. The letter reports forfeiture. | Her escalating instructions are neither cumulative receipts nor an executed payment. |
| 2993–2999, 3195–3203, 3223–3232 | Double offered, tenfold pledge contemplated, triple reported | Distinguish the speakers and the force of each utterance. |
| 3388–3398, 3421–3429 | Acceptance attempted, then principal sought | Portia stops each transaction. |
| 3494–3526, 3637–3641, 4181–4193 | Gift ordered, signature requested, deed handed over | Only the document changes hands in Belmont. The estate depends on what Shylock possesses at death. |

Trace Portia’s ring from the pledge (2298–2319) through Gratiano (3615–3629, 3643–3655) and back to Bassanio through Antonio (4112–4127). Dotted custody steps connect instructions to later possession. Leave Nerissa’s ring on a separate track (3660–3669, 3950–3960). Antonio’s second surety concerns fidelity.

## Plate 3 · Who can still say no?

Use grammar 26 with the 133 printed prefixes of IV.I as the horizontal sequence. Portia has forty. Enter on a turn to reveal the relevant exhibit or earlier relationship. Bellario’s letter introduces a doctor named Balthazar, and the entrance identifies Portia (3105–3126). Her servant of the same name remains distinct. At 4143–4151 the audience can compare what the men now learn with the earlier disclosure.

Connect Shylock’s account of antisemitic abuse (705–714) to his refusal following the appeal to mercy (3164–3193). Set the reading of the bond at 3351–3372 beside the separate penalty introduced at 3446–3464. The Duke’s pardon (3472–3486) is later made conditional on compliance, including conversion (3494–3515). Show the threat with the response. Leave any subsequent ceremony unobserved.

Run from the repository root. Set `MERCHANT_TEXT` to the raw text file for the optional digest, scene and speaker checks.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v6/merchant-of-venice.json"))["selfCheck"])'
```

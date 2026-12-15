# King Lear · A kingdom on paper

Read the division of Britain alongside the fraud against Edgar. The same stage can hold a missing retinue, an imaginary cliff and two different speakers for the last four lines.

[Data and checks](king-lear.json) · [Baseline 6c2adfc75adfe1fae6b1180d93d19a4cbbc438b9](https://github.com/spincyc/mythograph/tree/6c2adfc75adfe1fae6b1180d93d19a4cbbc438b9)

## Three line systems

Start with the [Folger reading text](https://www.folger.edu/explore/shakespeares-works/king-lear/read/) for the 26 scene addresses in the data. R means this reading edition. QLN means the quarto line numbers in the [1608 First Quarto transcription](https://internetshakespeare.uvic.ca/doc/Lr_Q1/complete/index.html). TLN means the through line numbers in the [1623 First Folio transcription](https://internetshakespeare.uvic.ca/doc/Lr_F1/complete/index.html). Internet Shakespeare Editions displays both counters in Q. For the last speech use QLN 2983, which appears alongside TLN 3298.

### Five places to change witness

| Folger address | Q1 · QLN | F1 · TLN |
| --- | --- | --- |
| 3.2.86–103 | 1505 leads to 1506, the next entrance | 1734–1750 gives the Fool a prophecy |
| 3.6.50–59 | 1748–1756 includes a mock arraignment and a stool | 2014 leads directly to 2015 |
| 4.3.1–66 | 2095–2149 gives Kent and the gentleman a scene | 2347 leads to a new scene with Cordelia at 2349–2351 |
| 5.3.369–383 | 2969–2972 assigns the appeal after Edgar’s intervention to Lear | 3280–3287 marks Lear’s death before Kent makes the appeal |
| 5.3.392–395 | 2983–2986 assigns the final speech to the Duke | 3298–3301 gives it to Edgar |

Keep the literal Q prefix visible when suggesting Albany as the Duke. The identification is editorial. See also the [Folger apparatus](https://www.folger.edu/explore/shakespeares-works/king-lear/textual-notes/) at 5.3.374–375, 378 and 392. A reader who changes witness at 4.3 should land in a labeled gap. The next F heading calls the Cordelia scene the third scene. Its content aligns to R 4.4. The selectors cover five passages only. All other passages retain R addresses with an uncollated label.

## Build the collection

**Kingdom and households.** Open the map at the court, with three unmeasured portions in an inset. Lear calls for a map at 1.1.38. After Cordelia answers, he assigns the third share to the other dowers and gives the dukes power while keeping his title (1.1.141–155). A political change can be drawn without fabricating a border. The gazetteer separates the exposed ground, hovel and subsequent shelter. Show Dover as a destination before drawing the guide’s road (3.6.93–103, 4.1.62–90). Clicking an unlocated episode should leave the camera unchanged.

**Two fathers.** Give Lear three daughter edges and Gloucester two son edges. Filter the first house to see how Lear’s refusal changes the property arrangement while Cordelia remains his daughter. In the second house, the letter in 1.2.16–60 is evidence for Edmund’s deception. Never place a genuine pact on Edgar’s card. Keep the aliases Caius and Poor Tom searchable. Compare the performed disclosure at 5.3.199–206 with Edgar’s retrospective account of what his father learned (5.3.219–235).

**Three plates.** The witness concordance holds the five pairs above on fixed rows. The retinue ledger separates a reservation of 100, a complaint about losing 50 and Regan’s ceiling of 25 (1.1.149, 1.4.308, 2.4.284). Let the reader follow Lear’s comparison and the sisters’ questions through 2.4.304. No measured remnant is available. The cliff testimony plate holds Gloucester and Edgar on one anchor. The audience hears why Edgar invented the depth at 4.6.42–43. Compare the listener’s uncertainty about level ground at 4.6.3 with Edgar’s account after the fall at 4.6.51–73.

**The endpoint.** Display the failed recall of Edmund’s order before Lear enters carrying Cordelia (5.3.290–327). Separate Albany’s proposal and Kent’s response (5.3.386–391) from the closing speech. Neither assignment of that speech settles who actually assumes power.

Run the JSON’s Python self-check from the repository root. It validates all scene references, five witness pairs, line bounds for events, relationship endpoints and the three plate projections. Six altered records test gaps, speaker substitution, succession, invented depth, displaced ground and an invented retinue count.

## Evidence limits

All 26 scenes indexed to the Folger reading edition. Five selected cruxes checked against both Internet Shakespeare Editions transcriptions of Q1 and F1. No complete diplomatic collation or examination of individual printed copies. Scene locations and dramatic order are editorial, with no measured distances or absolute dates.

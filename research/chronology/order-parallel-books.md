# When parallel chapters share a day or a scene

Separate calendar agreement from shared action. Two Tolkien episodes can share a date while the Castle Black conversation has one action and two focalizers.

**Confidence** · High for indexed order and Martin’s publishing rationale. Verify scene boundaries and edition-specific dates against the printed volumes before replacing evidence.

[Structured crosswalk](order-parallel-books.json) · [middle-earth-timeline](../../data/middle-earth-timeline/geography.json), [asoiaf-timeline](../../data/asoiaf-timeline/geography.json)

## Reading the two sequences

The JSON has 34 chapter anchors. For Tolkien use the six internal books. For Martin use the numbered main novels, independently of the three earlier novellas in the sheet. Sort by book and chapter inside each series. Repeated event IDs yield several reading stops and a single story selection. The t values reproduce existing display positions only.

| Passage | Reader action | Story constraint |
|---|---|---|
| III.7 → III.9 → IV.1 | Move from the battle through a recollection to the eastern strand | Let the recollection reach back before the end of the battle. IV.1 returns to February. [S0](https://www.chronology.org/tolkientable/chronological-expanded.html) |
| V.10 → VI.1 → VI.3 → VI.4 | Rewind to Sam, then revisit the gate | Pin 25 March once on the ruler. Keep both tracks selectable. [S2](https://tolkiengateway.net/wiki/Downfall_of_Barad-d%C3%BBr) |
| Feast 5 → Dance 7 | Change witness inside one conversation | Navigate from one passage to the other with a retained Sam/Jon event ID. [S7](https://awoiaf.westeros.org/index.php/A_Feast_for_Crows-Chapter_5) · [S8](https://awoiaf.westeros.org/index.php/A_Dance_with_Dragons-Jon_II) |
| Dance 13 → 22, 52 → 61 | Read Bran before Tyrion, Daenerys before the landing | Both pairs reverse the current t ordering. This tests projection, without assuming a common day. [S6](https://awoiaf.westeros.org/index.php/Chapters_Table_of_contents) |

## Evidence by passage

- **disputed** · The Fellowship of the Ring II.7–8 and The Return of the King, Appendix B, February 3019 — The emended Mirror date is 15 February. Preserve 14 as a variant when an earlier printing is selected. These readings concern one scene. [S3](https://www.hammondandscull.com/addenda/readers_by_date.html) [S4](https://tolkiengateway.net/wiki/February_15)
- **secondary** · The Two Towers III.4 and IV.1, Appendix B, 29 February 3019 — The encounters in Fangorn and the Emyn Muil occupy one calendar day on different strands. A day match says nothing about the hour. [S0](https://www.chronology.org/tolkientable/chronological-expanded.html) [S1](https://tolkiengateway.net/wiki/29_February)
- **inferred** · The Return of the King V.6 and VI.1, Appendix B, 14–15 March — Reading VI.1 returns to Sam’s rescue on the 14th after the Pelennor battle on the 15th. Escape from the tower belongs on the 15th. A chapter cannot be assigned to just the day of its opening. [S0](https://www.chronology.org/tolkientable/chronological-expanded.html) [S10](https://beta.tolkiengateway.net/wiki/Frodo_Baggins/Timeline)
- **secondary** · The Return of the King V.10 and VI.3–4, Appendix B, 25 March — Preserve two events for the diversion at the gate and the destruction at the mountain. VI.4 returns the reader to the other theatre. [S0](https://www.chronology.org/tolkientable/chronological-expanded.html) [S2](https://tolkiengateway.net/wiki/Downfall_of_Barad-d%C3%BBr)
- **secondary** · A Feast for Crows, author’s afterword, and A Dance with Dragons, chronology note. Compare Martin, 19 May 2011 — Martin describes a parallel division followed by a longer span in Dance. No single chapter forms a universal join for all threads. [S5](https://georgerrmartin.com/notablog/2011/05/19/)
- **inferred** · A Feast for Crows, Samwell I (5) and A Dance with Dragons, Jon II (7) — Only the conversation about Sam’s departure is identical in story time. Jon’s private instructions to Gilly and Sam’s time in the library remain separate from the overlap. [S6](https://awoiaf.westeros.org/index.php/Chapters_Table_of_contents) [S7](https://awoiaf.westeros.org/index.php/A_Feast_for_Crows-Chapter_5) [S8](https://awoiaf.westeros.org/index.php/A_Dance_with_Dragons-Jon_II)
- **inferred** · A Feast for Crows, Cersei X (43) and A Dance with Dragons, Cersei II (65) — The walk presupposes imprisonment. Keep this directed constraint separate from the mirror at Castle Black. [S6](https://awoiaf.westeros.org/index.php/Chapters_Table_of_contents) [S9](https://awoiaf.westeros.org/index.php/Unella)

## Tests

- A selection on me-mirror survives switching printings and changes only its reported date.
- A 29 February filter returns two encounters without a meeting link between them.
- Samwell IV is context for Oldtown. Jump to arrival must select V.
- The Wall scene has two reading anchors and one story ID. No global interleaving is imposed.

## Source key

- S0 · [Larry King, Chronological Tolkien, rows SC–TG. Secondary reading table](https://www.chronology.org/tolkientable/chronological-expanded.html)
- S1 · [Index to Tolkien, The Return of the King, Appendix B, 29 February 3019](https://tolkiengateway.net/wiki/29_February)
- S2 · [Index to Tolkien, The Return of the King, VI.3–4 and Appendix B, 25 March](https://tolkiengateway.net/wiki/Downfall_of_Barad-d%C3%BBr)
- S3 · [Hammond and Scull, A Reader’s Companion addenda, discussion of the February emendation](https://www.hammondandscull.com/addenda/readers_by_date.html)
- S4 · [Edition variant for Appendix B, February 3019](https://tolkiengateway.net/wiki/February_15)
- S5 · [George R. R. Martin, completion report, 19 May 2011. Primary for the publication decision](https://georgerrmartin.com/notablog/2011/05/19/)
- S6 · [A Wiki of Ice and Fire, indices for Feast and Dance, counting prologues as 0](https://awoiaf.westeros.org/index.php/Chapters_Table_of_contents)
- S7 · [Index to A Feast for Crows, Samwell I](https://awoiaf.westeros.org/index.php/A_Feast_for_Crows-Chapter_5)
- S8 · [Index to A Dance with Dragons, Jon II](https://awoiaf.westeros.org/index.php/A_Dance_with_Dragons-Jon_II)
- S9 · [Index to Cersei’s confinement and walk](https://awoiaf.westeros.org/index.php/Unella)
- S10 · [Frodo Baggins chronology, March 3019, rescue and escape](https://beta.tolkiengateway.net/wiki/Frodo_Baggins/Timeline)
- S11 · [J. R. R. Tolkien, ed. William Cloud Hicklin, Tolkien Studies 19 supplement, manuscript time schemes. Further collation only](https://muse.jhu.edu/issue/48264)

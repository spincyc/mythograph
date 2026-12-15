# 33 · Lost, Burned & Censored Books

[Comparison, evidence register and checks](lost-books.json)

When the first volume is gone, what sort of book can take its place? Baruch writes again. Faria supplies the missing portions. The narrator who introduces Adso’s story has the notebooks in which he made his translation. Each has something to read. Only the first case explicitly promises all the earlier words and then adds more.

Give every reading three ruled lines. On the first, mark a particular copy. On the second, follow the words another person can recover or supply. On the third, record who can possess the result. Hold a finger on any line when advancing the others. A burned roll can disappear from the first line while its text grows on the second. Someone discovered with a surviving copy can still face a penalty on the third.

## Nine reader stops

The hashes address existing marks. Use the local clocks in the JSON when opening them. The comparison itself has no live address.

| Reader destination | Direct witness | What to keep separate |
|---|---|---|
| `#bible/JER/36:4` | [Jeremias 36, local line 20016](https://github.com/spincyc/mythograph/blob/7f1b0aeff3f696ead53fc133ec9f127291eb0e50/data/bible/dra.txt#L20016) | The person speaking and the person writing. |
| `#bible/JER/36:23` | [Line 20035](https://github.com/spincyc/mythograph/blob/7f1b0aeff3f696ead53fc133ec9f127291eb0e50/data/bible/dra.txt#L20035) | The few pages read before cutting begins and the eventual consumption of the volume. |
| `#bible/JER/36:32` | [Line 20044](https://github.com/spincyc/mythograph/blob/7f1b0aeff3f696ead53fc133ec9f127291eb0e50/data/bible/dra.txt#L20044) | The replacement volume and its expanded contents. |
| `#monte-cristo-timeline?event=mc-betrothal-arrest` | [Dumas 7](https://www.gutenberg.org/cache/epub/1184/pg1184.txt), 3388–3396 and 3413–3418 | Villefort first invites Dantès to witness the destruction and then asks him to deny knowledge of the letter. |
| `#monte-cristo-timeline?event=mc-spada-will` | Dumas 18, 8622–8636 and 8710–8731 | Newly visible characters and Faria’s completion of the gaps. |
| `#bible/1MA/1:59` | [1 Machabees 1, line 26432](https://github.com/spincyc/mythograph/blob/7f1b0aeff3f696ead53fc133ec9f127291eb0e50/data/bible/dra.txt#L26432) | Destruction of copies. |
| `#bible/1MA/1:60` | [Line 26433](https://github.com/spincyc/mythograph/blob/7f1b0aeff3f696ead53fc133ec9f127291eb0e50/data/bible/dra.txt#L26433) | The sanction extends to possession and observance. |
| `#name-of-the-rose-timeline?event=nr-d7-night2` | [Eco, English PDF 251](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=251), lines 18–24 and 38–50, then [252](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=252), lines 1–12 | The lamp goes flying before Jorge casts what remains of the Aristotle into the fire. |
| `#name-of-the-rose-timeline?event=nr-manuscript` | [Eco, English PDF 2](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=2), lines 7–35 | Vallet’s book travels on with the departing companion. The translation stays with the frame narrator. |

## Two different operations of fire

Step from the interrogation to the testament in **reading order**. On the sheet this moves the cursor backwards, from 28 February 1815 to 25 April 1498. That earlier date belongs to the reconstructed testament. Leave Faria’s later encounter with the paper in the margin of that mark. In one scene Dantès has seen enough to thank the person disposing of evidence against him. In the other he must learn to distinguish the writing revealed by heat from the words supplied by a reader. Turn off the completion layer and leave the gaps visible. Faria’s approximation of how much paper burned supplies no exact fraction of text lost.

At the abbey keep the second Night heading on Day VII. Pause between the lamp striking a heap and Jorge throwing the volume into the flames. By that point other books are already burning. The two acts have different objects. Then return to the editorial frame. The receipt dated 16 August 1968 precedes a later loss in transit. Draw no physical chain from the burning Aristotle to the missing Vallet. The change of work within a single novel is the point of the cut.

## Who decides what deserves to survive?

Open the [Don Quixote starter](../expansion-v2/don-quixote.json), `timeline.events` row `library`. In [Ormsby I.VI, lines 3822–3859](https://www.gutenberg.org/cache/epub/996/pg996.txt), the niece would dispose of the collection wholesale. The curate wants titles first. The barber obtains a reprieve for *Amadis*. Keep the qualification **for now** in the disposition column. A stay of judgement gives no guarantee of permanent safety. The comparison with 1 Machabees concerns how far a prohibition reaches. Keep a household decision distinct from an edict.

At [The Last Man](../expansion-v4/last-man.json), select `leaves`, then `remodel`. In [Shelley’s introduction, lines 176–197 and 215–230](https://www.gutenberg.org/cache/epub/18247/pg18247.txt), comprehension governs which leaves are taken. The later decipherer acknowledges supplying connections. Move the two rows apart. An omission at the cave and an addition during composition belong to different moments of the frame. Leave all three research cards outside the live menu.

## Rehearsal and limits

The five biblical anchors use the local Douay-Rheims register. Its unusual spelling at Jeremias 36:23 is preserved by the digest. The card paraphrases the episode without assigning an ambiguous pronoun to a named hand. The English narrative witnesses have not been collated with their originals. PDF lines count within each leaf using the extraction rule in the JSON.

Validate `atlas` against the embedded Draft 2020-12 schema. Run the Python `selfCheck` with `jsonschema` installed to resolve live marks, local verses and research rows. Eight mutations include a false claim of complete textual identity and a collapsed fire sequence. For the optional source pass, point `LOST_BOOKS_TEXTS` at the numeric Gutenberg files and `abbey.pdf` together. The checks compare raw file hashes and every cited span.

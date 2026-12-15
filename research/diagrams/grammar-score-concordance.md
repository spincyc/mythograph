# A score for cues and a concordance for recurrence

A stage direction, a character’s recollection and a word repeated on the page are different observations. The score holds performance cues apart from reports. The concordance lets a reader test how a token rule changes a motif count.

## Acoustic and structural rhythm score

**Which sound is cued, which is imitated and which is only recalled?**

A timeline aligns events in a fictional chronology. A score puts printed cues and responses on parallel staves at their source positions and preserves a reference back to the earlier sound.

Use Folger through-line number on x. Stack staves for music, environmental cues, vocal imitation and witness reports. Use a solid attack mark for a direction, an outlined note for sung imitation, an open bracket for reported interruption and a backward tie for a recollection. This preserves TEI’s distinction between stage direction and speech.

Solo a sound or a witness. Clicking a tie highlights both the cue and later report. Step by printed position with exact locator text. A synthetic rhythm preview requires a labelled rate supplied by the reader and is disabled by default.

### Reading tests

**Hamlet**  Barnardo reports midnight and remembers a previous bell. A cockcrow is explicitly cued before the later references to it. Counting all mentions as attacks would multiply that cue. [Hamlet, 1.1](https://www.folger.edu/explore/shakespeares-works/hamlet/read/1/1/) · [TEI P5, stage](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-stage.html)

**The Tempest**  Ariel enters playing and singing. The dispersed refrain imitates dogs. Ferdinand marks an interruption and a resumption. The later knell is represented within the song. [The Tempest, 1.2](https://www.folger.edu/explore/shakespeares-works/the-tempest/read/1/2/) · [TEI P5, stage](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-stage.html)

### Invariants

* Store order within coincident source positions separately from time in seconds. A source position cannot establish tempo.
* Each echo points to an earlier or same-position source cue in this edition. A report may remain untied if the sound lies outside the excerpt.
* An imitated or reported sound does not require an offstage physical source.

**Acceptance test**  Filter Hamlet to directly cued cockcrows and count one. Restoring reports adds Barnardo and Marcellus without adding another attack. The Tempest has two separate dog imitations in the first song.

## Lexical parallelism grid with reversible concordance

**Where do repeated terms occur and how much does the counting rule matter?**

A static matrix can hold totals. A concordance aligns variable-length passages, stores every matching token offset and recomputes totals when a reader combines forms. Every cell can open the exact sequence that produced it.

Rows are source units. Columns are query terms with a row-local strip of tick positions. Place each occurrence at (offset + 0.5) / tokenCount. An empty cell is a measured zero in a processed row. Give unavailable rows a hatch and exclude them from denominators. Print both the token denominator and the raw count.

Toggle raw counts or occurrences per 1,000 tokens. Select a term to reveal its offsets in document order. Normalize singular and plural only on explicit request. Revalidate the row digest before jumping into another edition. A shared term can suggest a comparison without proving a shared motif.

### Reading tests

**Moby-Dick**  Chapter 36 uses gold and coin while the sampled body contains no exact “doubloon”. Chapter 99 contains 11 singular and six plural instances. The object has an earlier narrative presence than this particular label in the sampled chapters. [Melville, ch. 36](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0036) · [Melville, ch. 99](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0099) · [Melville, ch. 133](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0133) · [Melville, ch. 135](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0135)

**Psalm 118**  In verses 1–16 the exact form “way” occurs three times. Adding “ways” raises the combined count to six. These are deliberately separate columns. Preserve the published eight-term study as its own query. [Psalm 118](https://ebible.org/engDRA/PSA118.htm#V1) · [W3C Web Annotation Data Model](https://www.w3.org/TR/annotation-model/)

### Invariants

* All rows use the same ordered terms within a fixture. Rows are addressed by passage and exact edition.
* Offsets are zero-based distinct ascending integers strictly below the row token count. A compound query returns the union of offsets.
* Hash UTF-8 tokens joined by one ASCII space without a trailing newline. A digest mismatch requires recounting that row.

**Acceptance test**  For Melville ch. 99 the merged singular and plural total is 17 in 2,526 tokens. For Psalm 118:16 the term words has a hit and way has zero. Reversing a merge restores the exact original per-term offsets.

## Encoding and scope

Folger through-line numbers identify the source positions. Cue rows sample selected entries. The concordance is exhaustive only within its named rows, edition and vocabulary. Its offsets count tokens, unlike the character offsets of the Web Annotation text position selector. The [structured companion](grammar-score-concordance.json) includes two [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/json-schema-validation) contracts, example records, locators and checks. Each references its own dossier sources by zero-based index.

* [Hamlet, 1.1](https://www.folger.edu/explore/shakespeares-works/hamlet/read/1/1/) · primary · Folger, through-line numbers 0007, 0046, 0151–0172
* [The Tempest, 1.2](https://www.folger.edu/explore/shakespeares-works/the-tempest/read/1/2/) · primary · Folger, through-line numbers 0522–0554
* [Melville, ch. 36](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0036) · primary · Moby-Dick, The Quarter-Deck
* [Melville, ch. 99](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0099) · primary · Moby-Dick, The Doubloon
* [Melville, ch. 133](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0133) · primary · Moby-Dick, first day of the chase
* [Melville, ch. 135](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0135) · primary · Moby-Dick, third day of the chase
* [Psalm 118](https://ebible.org/engDRA/PSA118.htm#V1) · primary · Douay-Rheims 1899, verses 1–16
* [TEI P5, stage](https://tei-c.org/release/doc/tei-p5-doc/en/html/ref-stage.html) · primary · stage directions in performance texts
* [W3C Web Annotation Data Model](https://www.w3.org/TR/annotation-model/) · primary · section on text position selectors

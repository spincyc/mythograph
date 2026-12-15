# Wave 5 starters · Verification oracles

Targeted regression checks for 12 expansion starters with local operand paths, edition witnesses, passing fixtures and deliberately broken inputs. Each comparison stays within one work and one relation.

## What breaks first

Print sequence can run against the action that a letter records. The reader of *Dracula* encounters the maritime record within the Whitby report. Loading still precedes shipwreck in [chapter 7](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap07). In *A Tale of Two Cities*, writing, public reading and substitution form a chain even if recollection arrives late. A regression that sorts all three by chapter should fail on the first edge.

Repeated names cause the opposite error. Distinguish the two Fortinbrases, keep court titles attached to Arthur in *Dracula*, and let Pross’s recognition connect the two forms of Barsad in *A Tale of Two Cities*. Fold an alias only after the relevant disclosure. A graph may know the identity internally while the display conceals it.

Prospero’s [account of the pine](https://www.folger.edu/explore/shakespeares-works/the-tempest/read/#line-1.2.330) supplies a duration. Twelve years refers to Ariel’s imprisonment. Carrying the same number into an unrelated interval would conflate clocks. The negative example shortens the imprisonment by one year. The two reports about the ship retain independent witness records even when the reader can reconcile them.

## Check register

| Kind | Assert | Review |
| --- | ---: | ---: |
| citation_role | 12 | 0 |
| compass_constraints | 1 | 0 |
| disputed_pair | 0 | 4 |
| distinct_entities | 4 | 0 |
| forbidden_merges | 10 | 0 |
| known_cycles | 0 | 1 |
| min_gap | 1 | 0 |
| must_be_co_located | 24 | 0 |
| must_overlap | 1 | 1 |
| must_precede | 40 | 0 |
| same_entity_forms | 13 | 0 |

## Passage index

Each work links to its starter and a pair of source anchors. The [oracle table](legacy-expansion-oracles.json) gives every additional relation, including negative examples. A chapter can appear twice for successive actions within it.

| Starter | Assert | Review | Example | Witnesses in operand order |
| --- | ---: | ---: | --- | --- |
| [The Aeneid](../expansion/aeneid.md) | 7 | 2 | The family leaves Troy before the loss of Anchises at Drepanum. | [Book 2 · block 25](https://www.gutenberg.org/cache/epub/228/pg228.txt) → [Book 3 · block 33](https://www.gutenberg.org/cache/epub/228/pg228.txt) |
| [Dracula](../expansion/dracula.md) | 10 | 0 | Loading at Varna precedes the wreck despite the later appearance of the log. | [Chapter 7](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap07) → [Chapter 7](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap07) |
| [Frankenstein](../expansion/frankenstein.md) | 8 | 0 | The animation precedes Victor’s rescue in the Arctic frame. | [Chapter 5](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap05) → [Letter 4](https://www.gutenberg.org/files/84/84-h/84-h.htm#letter4) |
| [Great Expectations](../expansion/great-expectations.md) | 10 | 0 | The demand in the churchyard precedes delivery of provisions. | [Chapter 1](https://www.gutenberg.org/files/1400/1400-h/1400-h.htm#chap01) → [Chapter 3](https://www.gutenberg.org/files/1400/1400-h/1400-h.htm#chap03) |
| [Hamlet](../expansion/hamlet.md) | 7 | 2 | Lucianus’s action precedes the interruption. | [Scene 3.2 · line 287](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-3.2.287) → [Scene 3.2 · line 296](https://www.folger.edu/explore/shakespeares-works/hamlet/read/#line-3.2.296) |
| [The Iliad](../expansion/iliad.md) | 8 | 0 | The refusal of ransom precedes the assembly dispute. | [Book 1 · block 2](https://www.gutenberg.org/cache/epub/2199/pg2199.txt) → [Book 1 · block 7](https://www.gutenberg.org/cache/epub/2199/pg2199.txt) |
| [The Count of Monte Cristo](../expansion/monte-cristo.md) | 11 | 0 | Composition of the denunciation precedes the interrupted feast. | [Chapter 4](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0004) → [Chapter 5](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0005) |
| [Pride and Prejudice](../expansion/pride-prejudice.md) | 9 | 0 | Elizabeth’s visit to the ailing Jane precedes the Collins proposal. | [Chapter 7](https://www.gutenberg.org/files/1342/1342-h/1342-h.htm#CHAPTER_VII) → [Chapter 19](https://www.gutenberg.org/files/1342/1342-h/1342-h.htm#CHAPTER_XIX) |
| [A Tale of Two Cities](../expansion/tale-two-cities.md) | 11 | 0 | The trial use of resemblance precedes the supper. | [Book 2, chapter 3](https://www.gutenberg.org/files/98/98-h/98-h.htm#link2H_4_0011) → [Book 2, chapter 4](https://www.gutenberg.org/files/98/98-h/98-h.htm#link2H_4_0012) |
| [The Tempest](../expansion/tempest.md) | 8 | 1 | The overthrow precedes the staged storm. | [Scene 1.2 · line 154](https://www.folger.edu/explore/shakespeares-works/the-tempest/read/#line-1.2.154) → [Scene 1.1 · line 62](https://www.folger.edu/explore/shakespeares-works/the-tempest/read/#line-1.1.62) |
| [Treasure Island](../expansion/treasure-island.md) | 9 | 1 | Jim must obtain the packet before the chart can be inspected. | [Chapter 4 · block 25](https://www.gutenberg.org/cache/epub/120/pg120.txt) → [Chapter 6 · block 41](https://www.gutenberg.org/cache/epub/120/pg120.txt) |
| [The War of the Worlds](../expansion/war-worlds.md) | 8 | 0 | The brother learns about the landing before leaving London. | [Book.chapter 1.14 · block 1](https://www.gutenberg.org/cache/epub/36/pg36.txt) → [Book.chapter 1.16 · block 4](https://www.gutenberg.org/cache/epub/36/pg36.txt) |

## Running the table

1. Resolve each sheet locally and verify operand strings against their pointers. A stale pointer is a binding failure. Stop that row before comparing values.
2. Follow the proof pointers and scoped source indices. Check that a new edition maps to the same passage. A failed URL check returns an approved replacement only for the recorded scope.
3. Run the passing vector and its mutated counterpart before applying the operator to a candidate. The vectors exercise the comparison. They do not report a date or a position measured in the story.
4. Record pass, fail or unresolved. A coarse timeline bin permits an order within that bin. If the candidate has no finer ordering, mark the strict comparison unresolved. Never use a drawing’s x-coordinate as an event rank.
5. Route review failures to an editor with both records visible. A failing witness test means the conflicting accounts or roles could no longer be retrieved together. It cannot decide which account is true.

## Operators

- **lt** — Two ranks [a,b] satisfy a < b. A common coarse bucket permits different event ranks.
- **gap** — Two reported instants in the stated unit satisfy b - a >= value. Evaluate within the account that supplies the measurement.
- **overlap** — Two closed windows [[a,b],[c,d]] satisfy a <= b and c <= d and max(a,c) <= min(b,d). A death instant requires point intervals.
- **different** — The two resolved entity or realm keys differ.
- **same** — For identity compare the canonical owner IDs. For a site compare the event anchor ID with the gazetteer ID. Require equality.
- **sign** — Compare the sign of position[A] - position[B] with sign. East, north and up are positive.
- **witness** — Require all elements in required to occur in the observed array by deep equality. Preserve the roles, child and source of contested attributions.
- **cycle** — Each triple in required must survive with direction and type intact. Check closure after projecting those triples onto the undirected operand ring. Reject a repeated vertex or missing side.
- **citation** — Candidate url equals approved and proposed equals role for this passage. A different edition or transcription requires its own locator mapping and review.

## Limits

- Coverage is sampled. Unlisted relations are unknown. Daily travel limits require a distance, a defensible elapsed interval and a bound on that mode of travel. The selected passages do not supply all three.
- A reported interval tests a representation of that claim. It cannot synchronize independent calendars. No distance follows from sheet geometry.
- Every proof inherits the edition named in citations. Block, row and line numbering are local to that witness. The citation replacement is for the named passage only.

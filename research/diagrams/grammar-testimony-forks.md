# Who received the message, and which future followed?

The transmission graph traces content, copies and access separately. The fork diagram tracks the conditions under which an outcome is asserted. Together they distinguish a recorded warning from its delivery and from its fulfilment.

## Epistolary and testimony transmission graph

**Which witness could have known a proposition, in what form, and when?**

An epistemic board compares beliefs. This graph instead follows changes in a document, its medium, its custody and the evidence that a recipient actually encountered it. The same claim can travel through many carriers.

Use one lane for a content key, separate rows for material carriers, and labelled terminals for participants. An open arrow denotes sending, a marked endpoint denotes attested receipt or access, and a fork denotes derivation into a new carrier. Keep an explicit gap where receipt is inferred. Follow the three roles of agent, entity and activity in PROV-O.

Allow a reader to follow the proposition, one physical instance or one recipient. In a collision-free margin show the scene establishing the selected step. Switching to access-only mode hides destinations that were merely intended.

### Reading tests

**Dracula**  Mina’s transcript makes the words portable while the emotional force of the recorded voice remains a point of difference. Keep Seward’s recording, Mina’s hearing and the typed copy separate. [Stoker, Dracula XVII](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap17) · [W3C PROV-O](https://www.w3.org/TR/prov-o/)

**2 Kings**  The carrier of David’s letter is also its subject. Sending by Urias establishes carriage, while Joab’s following action can support an inference about receipt. Neither establishes what Urias read. [2 Kings 11](https://ebible.org/engDRA/2SA11.htm#V14)

### Invariants

* Every carrier reference resolves to the local carrier table. The content key may repeat across carriers.
* A transcription creates a different carrier whose parent exists. A recipient named on a dispatch acquires no read edge by default.
* A dependency can transmit an assertion only under the recorded modality. A gap cannot close merely because the same text appears later.

**Acceptance test**  In the Urias case, asking who carried the letter yields Urias. Asking who read the letter returns no directly attested reader in this sample. In Dracula, selecting the written carrier excludes the sound of the voice.

## World and outcome state machine

**Was the consequence witnessed, foreseen, forestalled or left open?**

A phase-space diagram locates a point in a parameter field. A fork diagram requires a prior state, an event, a guard and a target. A transition records the world or account within which the relation holds.

Align shared prefixes once. Label paths “reported”, “predicted”, “enacted”, “averted” or “open”. Write each guard beside its split. Use an unfilled terminal for a forecast and a filled terminal for a narrated result. Loopbacks point to existing state IDs. A changed account can show the same characters without forcing state identity.

Follow the enacted path first. Inspect one forecast at a time and preserve the source of the prediction. Branch filtering recomputes reachable states from the same initial key. Give each alternative a separate return path to its witness.

### Reading tests

**1 Kings**  The oracle answers David in Ceila. David leaves, and Saul declines to depart after learning of it. The condition of remaining in Ceila is an interpretation based on the contrasted passages. [1 Kings 23](https://ebible.org/engDRA/1SA23.htm#V10) · [W3C SCXML](https://www.w3.org/TR/scxml/)

**A Christmas Carol**  A conditional warning, a vision of mourning and a final report take different routes from the same household. The fourth stave also stages a question about whether the future can change. [Dickens, Stave III](https://www.gutenberg.org/files/46/46-h/46-h.htm#link3) · [Dickens, Stave IV](https://www.gutenberg.org/files/46/46-h/46-h.htm#link4) · [Dickens, Stave V](https://www.gutenberg.org/files/46/46-h/46-h.htm#link5)

### Invariants

* The start and both endpoints of every transition must exist. Keep guard, witness and outcome status independent.
* Only enacted edges advance a default historical cursor. A vision can be witnessed as a vision without making its contents a fact of that world.
* Keep a visited set keyed by state and active account. Show cycles without infinite expansion. Contradictory terminal states cannot silently coalesce.

**Acceptance test**  The enacted path ends with Saul’s departure abandoned and with Tiny Tim alive in the respective fixtures. The forecast path remains inspectable even when it diverges from the ending.

## Encoding and scope

The diagrams borrow the distinction between entity and activity from PROV-O and the transition structure from SCXML. They are proposed atlas representations with no standards-conformance claim. A projected branch need not imply a fictional parallel universe. The [structured companion](grammar-testimony-forks.json) includes two [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/json-schema-validation) contracts, example records, locators and checks. Each references its own dossier sources by zero-based index.

* [Stoker, Dracula XVII](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap17) · primary · Mina and Seward, entries for 29 and 30 September
* [2 Kings 11](https://ebible.org/engDRA/2SA11.htm#V14) · primary · Douay-Rheims 1899, 2 Samuel 11:14–18
* [1 Kings 23](https://ebible.org/engDRA/1SA23.htm#V10) · primary · Douay-Rheims 1899, 1 Samuel 23:9–13
* [Dickens, Stave III](https://www.gutenberg.org/files/46/46-h/46-h.htm#link3) · primary · A Christmas Carol, Tiny Tim’s future
* [Dickens, Stave IV](https://www.gutenberg.org/files/46/46-h/46-h.htm#link4) · primary · A Christmas Carol, Cratchit house and churchyard
* [Dickens, Stave V](https://www.gutenberg.org/files/46/46-h/46-h.htm#link5) · primary · A Christmas Carol, concluding report on Tim
* [W3C PROV-O](https://www.w3.org/TR/prov-o/) · primary · Starting Point terms for entities, activities, agents and derivation
* [W3C SCXML](https://www.w3.org/TR/scxml/) · primary · state, transition, event and condition

# Reference data | What a valid shape can still get wrong

Replay the six experimental grammars and the 24 starter dossiers. Each fixture exercises an intended reading and a deliberately damaged alternative.

[Data and checks](reference-oracles.json) · [Baseline ab465250965b46bdc1dae3ad5aad43ef9369c71b](https://github.com/spincyc/mythograph/tree/ab465250965b46bdc1dae3ad5aad43ef9369c71b)

These two suites operate on in-memory copies of the research records. The first checks what a plate projects. The second checks what a starter can assert. Citation identifiers and fixture keys are local to each suite. Run the pair through the [manifest](runner.md) or execute this dossier’s selfCheck from the repository root.

## Six experimental grammars

Six fixtures cover 18 reference datasets. Two independent projections per dataset produce 36 positive comparisons and 36 deliberately failing mutations.

The first suite occupies `/suites/0` in `reference-oracles.json`. Each fixture links its own dossier, with the exact positive locations under `positive[].pointer`. Mutation paths start at the dataset selected by ID.

Apply each replace operation in isolation relative to the original dataset pointer. Verify the before value. Require exactly the named projection to diverge, with the stated rejected value, then repeat the clean projection. A missing key, a rejected schema, a mismatched precondition or an exception is a test failure. All 36 mutations pass the relevant structural schema at this baseline. The standard-library runner replays the semantic comparisons offline. Separate Draft 2020-12 validation passed for all six schemas, 18 originals and 36 mutated copies during preparation.

### What the comparisons measure

The plan tests rebuild directed reachability from the active scene, excluding water, recall and sight from walking. Stemma signs use the stated reading direction. A plus adds text, a minus removes it, an equals sign marks the same editorial key and a question mark leaves the reading undetermined. The baptism display strings are checked against [the local Douay-Rheims transcription](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/data/bible/dra.txt). Isochrones use separate shortest paths for the lower and upper time bounds. The ribbon tests preserve inequality signs and account for people entering or leaving the measured population. Blocking tests check access from one observer to another within a named beat. Ephemeris tests work in local scene, day or second units.

| Grammar and source | Dataset | Positive projection and scope | Expected failure keys |
| --- | --- | --- | --- |
| [plan-section](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/plan-section.json) | `abbey-threshold` | Compute walkability through the mirror from chapel in mapped and opened scenes. A reflection alone grants no walk to the image. | `mirrorJourney` · `reflectionWalk` |
| [plan-section](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/plan-section.json) | `three-tides` | Trace directed water from the northern stair to the niche at peak. A view across the court grants no crossing. | `peakFlood` · `courtCrossing` |
| [plan-section](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/plan-section.json) | `deck-access` | Recompute cargo reach before and after hold access. Separate parcel-triggered recall from walking. | `cargoAccess` · `physicalMemory` |
| [stemma](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/stemma.json) | `frankenstein-editions` | Read from 1818 toward 1831 in locus order. Distinguish additions from unreadable text and keep the revision edge directed. | `revisionSigns` · `descent` |
| [stemma](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/stemma.json) | `hamlet-prints` | Recover Q1 sequence from its ordinals and compare Q2 against F1 in locus order. | `q1Order` · `q2Folio` |
| [stemma](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/stemma.json) | `dra-baptism` | Compare Matthew with Luke on prayer and check the voice excerpts against their own verse, in Matthew, Mark and Luke order. | `prayer` · `voiceCoverage` |
| [isochrone](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/isochrone.json) | `dracula-dispatch` | Compute lower and upper travel bounds in hours over directed rail and wire separately. Unknown durations supply no shortcut. | `galatzRail` · `varnaWire` |
| [isochrone](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/isochrone.json) | `verne-east` | Keep planned elapsed hours on a separate scale from the eastward clock adjustment in minutes. | `budget` · `clockMinutes` |
| [isochrone](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/isochrone.json) | `expanse-rendezvous` | Recompute coordinate travel seconds for the assumed symmetric acceleration and milliseconds for the pulse, each rounded to three decimals. | `shipSeconds` · `signalMilliseconds` |
| [minard](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/minard.json) | `minard-retreat` | Check the difference between the Moscow and Vyazma stocks separately from the loss ceiling. | `decline` · `lossBound` |
| [minard](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/minard.json) | `minard-chain` | Retain the strict upper bound and rounded estimate as alternatives. Preserve the strict lower bound on the ford loss. | `hillReadings` · `fordLoss` |
| [minard](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/minard.json) | `minard-pequod` | A leak of unknown size differs from zero people missing. The swimmers who reboard and those still overboard account for all three. | `leakAndMissing` · `balance` |
| [blocking](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/blocking.json) | `hamlet-blocking` | Preserve hearing, sight and uncertain identification behind the screen. Compare Hamlet’s and the Queen’s access to the apparition. | `behindScreen` · `ghostSight` |
| [blocking](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/blocking.json) | `tempest-blocking` | Keep Caliban’s hearing separate from recognition of Ariel and retain uncertain access to the aside. | `mimicry` · `aside` |
| [blocking](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/blocking.json) | `rashomon-blocking` | Keep the four witness frames distinct. Seeing the bandit from cover does not establish reciprocal sight. | `witnessFrames` · `reciprocity` |
| [ephemeris](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/ephemeris.json) | `dante-sky` | Subtract each horizon offset modulo 360. The four corrected angles agree independently at dawn and at the fire. | `dawn` · `fire` |
| [ephemeris](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/ephemeris.json) | `fellowship-moon` | Compare calendar offsets at the river. Keep the annal and model gate dates distinct on the zero-based day axis. | `riverOffsets` · `gateDays` |
| [ephemeris](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/diagrams-v3/ephemeris.json) | `twins-syzygy` | Calculate the interval between successive collinearities in seconds from the assumed periods. Preserve opposite sand flow on Ash and Ember. | `alignmentInterval` · `sandFlow` |

### Reading a rejection

In `minard-pequod`, replacing a measured zero with an unknown value must disturb only `leakAndMissing`. The swimmer balance must still equal zero. A separate change to the count of people reboarding must disturb only `balance` and leave a residual of one. Both edits remain structurally valid. The two controls let an implementer distinguish a category error from a conservation error.

Direct inspection of the six Wave 17 JSON references and the embedded Douay-Rheims transcription. These tests verify the proposed semantics of the stored examples. They inherit the evidence limits of each dossier, including guide-only and disputed claims. They do not verify the literary sources afresh or exercise live rendering.

## Twenty-four starters

Check 24 positive projections and 24 single-value mutations.

Run the suite’s `selfCheck` from the repository root with Python 3. It reads the second suite of `research/verification-v2/reference-oracles.json`. Each fixture loads one local starter under `research/expansion-v3/`. The target list covers every starter at this baseline and excludes the ranking file.

First, resolve the fixture’s JSON pointers, confirm the selected IDs and check the inherited edition references. Calculate the expected result on the unmodified data. Then replace one field in a private copy, recalculate, and require the specified diagnostic code **and** the expected altered result. Finally, repeat the positive check on the original. A stale pointer, a parsing error or an unrelated exception fails the suite. None counts as a successful negative test.

For example, the cowrie fixture projects assessment, demand, difference and agreement with the intended diversion. The original yields `[200, 250, 50, true]`. Changing the demand to 200 yields `[200, 200, 0, false]` and must produce `things-fall-apart/cowrie-diversion`. These amounts retain the secondary evidence status of the Achebe starter.

### Faults covered

Read each code as the starter ID followed by a slash and the rule. The companion gives exact passage locators, source edition URLs, positive and altered values and the one JSON Patch operation.

| Starter | Changed field | Reason for rejection |
| --- | --- | --- |
| `argonautica` | `/events/46/mode` | The twelve days carrying Argo must remain a portage between drift and sailing. |
| `canterbury-tales` | `/events/2/mode` | The agreement proposes Canterbury as a destination. The draw at the watering place does not record arrival. |
| `crime-and-punishment` | `/plates/1/rows/5/kind` | Count the ten-rouble gift and its return. The reported placement of a hundred is excluded from voluntary transfers. |
| `decameron` | `/events/8/frameSlot` | Friday and Saturday occupy separate frame slots between the second and third storytelling sessions. |
| `eighty-days` | `/events/52/civil` | The believed arrival leads the civil instant by a day. Preserve the club’s three-second window and the later explanation. |
| `gilgamesh` | `/events/32/returned` | Only the dove and swallow return in the grounding sequence. The raven stays away. |
| `gulliver` | `/positions/7/projectable` | A conjectural latitude without longitude cannot be displayed as an observed fix. |
| `heart-of-darkness` | `/plates/1/voices/5/kind` | Keep Marlow’s answer to the Intended separate from his account of Kurtz’s last words. |
| `heike` | `/register/2/received` | The two received regalia must exclude the missing sword. |
| `kafka` | `/events/16/actor` | The petitioner in the chaplain’s story has his own identity. Neither protagonist occupies that role. |
| `king-lear` | `/variants/4/Q/reading` | Retain the distinct quarto and Folio speaker prefixes for the final speech. |
| `les-miserables` | `/events/26/route/2` | Gavroche delivers Marius’s reply to Valjean although it is intended for Cosette. |
| `macbeth` | `/events/49/mode` | The messenger reports an apparent movement after Malcolm’s order. A second prophecy would erase the report. |
| `moonstone` | `/transfers/18/object` | The June experiment records a crystal falling, so it cannot move the diamond to the floor. |
| `oresteia` | `/events/31/outcome` | The admission is followed by acquittal on equal votes. No jury size is supplied. |
| `orlando-furioso` | `/events/37/owner` | Astolpho restores his own reason but carries Orlando’s for the later cure. |
| `popol-vuh` | `/descents/0/entered` | The elder party enters one of the five named houses. Only the later sequence has six trials. |
| `ramayana` | `/events/19/transfer/0` | The jewel travels back via Hanumān after the ring reaches Sītā. Do not return the ring in place of the jewel. |
| `red-chamber` | `/references/1/audibleAtBridalRoom` | The wedding and death overlap in the account. The mourning cannot be heard in the bridal room. |
| `shahnameh` | `/grants/1/place` | Tur receives Turan. Assigning Iran duplicates Iraj’s grant and removes Turan. |
| `sherlock-holmes` | `/disputes/0/inputs/0` | Keep Watson’s denial in The Final Problem and his recognition in The Valley of Fear on separate source rows. |
| `things-fall-apart` | `/events/31/demand` | The single detention has an assessment of 200 and a demand of 250 bags of cowries. The difference is the intended diversion. |
| `thousand-nights` | `/events/4/mode` | Night three resumes the trader’s story. Counting the recap as a fresh release duplicates the event. |
| `wuthering-heights` | `/events/48/subject` | The daughter born before her mother’s death is the later widow. Assigning widowhood to her mother merges two lives. |

### Scope of verification

The directly inspected records are primary evidence of the repository’s contents. Literary claims retain the labels in the source dossiers, including disputed readings and limits on access. The oracle rules are editorial tests of data semantics. Passing them does not verify a finished sheet, the display of a projection or any uninspected edition.

## Evidence limits

Direct inspection of the six Wave 17 JSON references and the embedded Douay-Rheims transcription. These tests verify the proposed semantics of the stored examples. They inherit the evidence limits of each dossier, including guide-only and disputed claims. They do not verify the literary sources afresh or exercise live rendering. Directly inspected JSON records at this baseline. The fixtures verify what an implementation must preserve from those records. They inherit each starter’s textual scope and do not independently collate editions. Projection rules and deliberately incorrect examples are inferred.

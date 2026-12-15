# Trials, Inquisitions & Confessions

Read thirteen passages as separate records of what someone said, where it was heard and what the forum decided. Justine’s confession follows condemnation. Orestes admits the deed and walks free.

[Data and checks](trials.json) · [Baseline 5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b](https://github.com/spincyc/mythograph/tree/5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b)

## Who can decide the case?

Begin with Paul’s appeal. Festus confirms where he must go. Leave the merits open. Next, compare two Paris hearings. In [Dumas, chapter 86](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0086), the reader hears Beauchamp’s account of what the committee heard and how its members voted. Preserve the reporter between the reader and the room. In [chapter 110](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0110), the prosecutor admits the allegations Andrea has made about him. The hearing underway concerns Andrea. Its immediate outcome is adjournment.

### Keep both witnesses on the page

Daniel separates the elders before asking about a tree (Daniel 13:52–58). Align their two answers. The contradiction becomes the basis for the assembly’s response in 13:61–62. Retain both species as statements. Neither belongs on an uncontested location pin.

In [Garnett’s Karamazov](https://www.gutenberg.org/cache/epub/28054/pg28054-images.html), the door matters because the accounts give it different timings. One explanation reaches Ivan privately in XI.8. Grigory’s evidence reaches the court in XII.2. Show both while revealing the jury’s answer in XII.14. Clicking the verdict must leave the earlier disagreement visible. Treat the two events called verdict in the underlying starters as distinct by qualifying each with its work ID.

### Put the decision on the correct side of the statement

Compare Remigio’s admission under threat with [Justine’s prison account](https://www.gutenberg.org/files/84/84-h/84-h.htm#chap08). The [Fifth Day guide](https://www.supersummary.com/the-name-of-the-rose/fifth-day/) and [independent summary](https://www.litcharts.com/lit/the-name-of-the-rose/fifth-day) describe a reversal in Bernard’s hearing. Justine explicitly places her confessor’s pressure after condemnation. Reading backwards from an admission would distort the sequence. Her starter opens the trial. Follow the chapter into the prison conversation for the retraction.

In [The Eumenides](https://www.theoi.com/Text/AeschylusEumenides.html) the act is admitted at 588 and the acquittal announced at 752. Leave the jury size blank. Finish with the prefect in [Journey to the West, chapter 97](https://zh.wikisource.org/wiki/%E8%A5%BF%E9%81%8A%E8%A8%98/%E7%AC%AC097%E5%9B%9E). His account places release before Kou Hong speaks in person. The live timeline compresses this sequence. Label the restored host’s statement as confirmation.

## Reading and verification

Use the following order for the initial projection. Select a row to show the speaker, case, forum, statement and disposition. An empty disposition means that this passage supplies no decision. In the mobile stack, connect each contested card to its opposing witness. Print both accounts together with the entry IDs. The companion carries an explicit counterexample per row and tests nine corrupted records. Disputed labels mark incompatible testimony with directly inspected sources.

| Entry | Passage | Witness or decision | Evidence |
| --- | --- | --- | --- |
| appeal | Douay-Rheims Bible · Acts 25:12 | After consulting the council, Festus tells Paul he will go to Caesar in consequence of his appeal. | Primary |
| peers | The Count of Monte Cristo · 86, The Trial, Beauchamp’s account from Haydée’s written request to the closing vote | Haydée seeks a hearing and documentary evidence is read. Beauchamp reports that the committee answers the president’s question against Morcerf unanimously. | Primary |
| assizes | The Count of Monte Cristo · 110, The Indictment, Andrea identifies his father through the adjournment | Villefort acknowledges Andrea’s accusations against him. The president adjourns Andrea’s case for new inquiries and a different magistrate. | Primary |
| mastic | Douay-Rheims Bible · Daniel 13:54 | The first elder places the supposed encounter under a mastic tree. | Disputed |
| holm | Douay-Rheims Bible · Daniel 13:58 | The second elder answers the corresponding question with a holm tree. | Disputed |
| private | The Brothers Karamazov · XI.8 ¶102 and ¶106, Smerdyakov’s account and Ivan’s objection | Smerdyakov tells Ivan the door was opened to him later. He rejects Grigory’s claim that it already stood open. | Disputed |
| sworn | The Brothers Karamazov · XII.2 ¶5, examination of Grigory and subsequent cross-examination | Grigory maintains his evidence about the open door. The defence probes the reliability of his perception. | Disputed |
| jury | The Brothers Karamazov · XII.14, foreman’s repeated answer and Dmitri’s protest | The jury answers guilty without qualification. Dmitri still repudiates responsibility for his father’s death. | Primary |
| remigio | The Name of the Rose · Fifth Day, Nones, interrogation of Remigio | Under Bernard Gui’s threat of torture, Remigio reverses his denial and falsely accepts responsibility for the abbey murders. | Secondary |
| justine | Frankenstein · Chapter 8, black ballots followed by the prison conversation | The ballots condemn Justine. Later she explains to Elizabeth that her confessor pressed her after condemnation and that she confessed falsely to obtain absolution. | Primary |
| deed | The Oresteia · Eumenides 582–596, especially 588 | Questioned by the Erinyes, Orestes acknowledges killing his mother. He invokes the oracle when asked whose advice he followed. | Primary |
| tie | The Oresteia · Eumenides 734–743 and 752 | Athena states the rule favoring Orestes on equality, then declares an acquittal on equal casts. | Primary |
| kou | Journey to the West · Chapter 97, Kou Hong restored, prefect explains the release before Kou’s reply | The prefect says the pilgrims were released before their host was restored. Kou Hong then clears the four of responsibility and identifies robbers. | Primary |

## Evidence limits

Primary passages checked in the named editions, including chapter 97 in Chinese, the bundled Douay-Rheims and the English translations by Garnett and Smyth. The Name of the Rose uses two chapter guides. No licensed complete Eco text was available for this check. Disputed marks incompatible accounts. The procedural comparison is editorial and makes no external historical or legal claim.

## Destination register

The links below target the full reader, the standalone Bible or a starter record at the stated commit. An embedded Bible card uses bibleRef. The standalone link omits the internal bible/ prefix. A starter has no live hash. Until it ships, open the linked lines or resolve its JSON pointer in an offline checkout. Keep starter cards out of the live sheet dispatcher. Only promote a starter after mapping its event to a registered sheet and replaying the check against that edition.

| Card | Reader | Local record |
|---|---|---|
| [appeal](https://spincyc.github.io/mythograph/bible.html#ACT/25:12) | bible | `data/bible/dra.txt L32520` |
| [peers](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-peers-hearing) | timeline | `data/monte-cristo-timeline/geography.json /events/31` |
| [assizes](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-assizes-confession) | timeline | `data/monte-cristo-timeline/geography.json /events/35` |
| [mastic](https://spincyc.github.io/mythograph/bible.html#DAN/13:54) | bible | `data/bible/dra.txt L22383` |
| [holm](https://spincyc.github.io/mythograph/bible.html#DAN/13:58) | bible | `data/bible/dra.txt L22387` |
| [private](https://github.com/spincyc/mythograph/blob/5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b/research/expansion-v2/brothers-karamazov.json#L1986-L1998) | starter | `research/expansion-v2/brothers-karamazov.json /timeline/events/33` |
| [sworn](https://github.com/spincyc/mythograph/blob/5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b/research/expansion-v2/brothers-karamazov.json#L2038-L2050) | starter | `research/expansion-v2/brothers-karamazov.json /timeline/events/37` |
| [jury](https://github.com/spincyc/mythograph/blob/5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b/research/expansion-v2/brothers-karamazov.json#L2129-L2141) | starter | `research/expansion-v2/brothers-karamazov.json /timeline/events/44` |
| [remigio](https://spincyc.github.io/mythograph/#name-of-the-rose-timeline?event=nr-d5-nones) | timeline | `data/name-of-the-rose-timeline/geography.json /events/28` |
| [justine](https://github.com/spincyc/mythograph/blob/5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b/research/expansion/frankenstein.json#L1961-L1980) | starter | `research/expansion/frankenstein.json /events/17` |
| [deed](https://github.com/spincyc/mythograph/blob/5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b/research/expansion-v3/oresteia.json#L655-L671) | starter | `research/expansion-v3/oresteia.json /events/26` |
| [tie](https://github.com/spincyc/mythograph/blob/5f7f5b422d6cdce1082ad72dd4d48bb8d1ab722b/research/expansion-v3/oresteia.json#L743-L762) | starter | `research/expansion-v3/oresteia.json /events/31` |
| [kou](https://spincyc.github.io/mythograph/#journey-to-the-west-timeline?event=kou) | timeline | `data/journey-to-the-west-timeline/geography.json /events/42` |

Each destination includes a SHA-256 digest of the resolved object or verse, serialized as compact UTF-8 JSON with sorted keys. A changed digest calls for a fresh reading. The test checks the exact pointer or printed locator and rejects a damaged route for every card. Target resolution alone cannot establish an interpretation.

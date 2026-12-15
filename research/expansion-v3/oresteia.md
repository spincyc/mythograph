# Aeschylus · The Oresteia

Follow a signal, two homecomings and a verdict. At Argos the absent heir delivers news of his own death. At Athens he admits the deed for which he walks free.

[Data and checks](oresteia.json) · [Baseline 5d556a796de8977cc9ae2c4f5d88d938cf9afbfa](https://github.com/spincyc/mythograph/tree/5d556a796de8977cc9ae2c4f5d88d938cf9afbfa)

## Reading the three thresholds

Use the verse numbers of Herbert Weir Smyth’s 1926 translation on Theoi. In the data, A, L and E name the plays below. The fourteen reading units are editorial navigation spans. For a line nested in a long speech, find the preceding bracketed marker. Retain the printed numbers even where a translation groups multiple lines.

1. [Agamemnon](https://www.theoi.com/Text/AeschylusAgamemnon.html) opens with a watcher who sees a light. The queen supplies the relay much later in the dialogue (1–39, 281–316). The elders question it before an independent herald arrives (475–537). Let the reader step from the light to testimony to the returning king (782–828). Cassandra predicts his death before she goes inside (1246–1250, 1322–1332). The cry and disclosure at 1343–1371 make a separate event.
2. [The Libation Bearers](https://www.theoi.com/Text/AeschylusLibation.html) begins with the returned Orestes. His sister compares material clues at their father’s grave (1–19, 169–245). At the house he wins a hearing as a stranger by reporting his own death (674–690). Keep the report beside the queen’s earlier account of his safety with Strophius (A 858–886). One person can be the bearer, subject and living refutation of a message.
3. [The Eumenides](https://www.theoi.com/Text/AeschylusEumenides.html) shifts the pursuit from Delphi to Athens (34–94, 232–244). The suppliant describes intervening travel. Preserve the gap in the itinerary. After acquittal his proposed return to Argos remains a promise (752–776). The final procession concerns the Erinyes and their new home (916–926, 1021–end).

## Start with the house

Open the land sheet at the house and link it to the roof and tomb as separate selectable locations. The coordinates reserve a strip for the beacon sequence and a lower group for the Athenian scenes. They express layout only. In the timeline sort by disclosure. For a recalled event, show the speaker at the reporting site and the subject at the remembered site where specified. Keep the account of Aulis incomplete at the chorus’s stopping point (A 183–248). The queen later identifies the sacrificed child as Iphigenia (1412–1425, 1521–1529).

In the genealogy begin with Atreus and Thyestes. Their sons Agamemnon and Aegisthus occupy the next row. Opening the latter’s card reveals the banquet and the exile narrated at A 1583–1611. The account of planning and Clytaemestra’s admission of agency at 1372–1392 can both be read. Separate his account of the family grievance from the queen’s invocation of her daughter. Preserve three independent choruses. The women who question Orestes’ vision at L 1048–1062 do not become the prosecutors heard at E 582–608.

## Three selectable plates

* **The fire’s itinerary** (`oresteia-relay`) begins with the roof as the only observed endpoint. Expanding the queen’s account reveals nine stations, eight transmissions and no speed estimate. Crossing a river or plain adds no watch station.
* **Who came home?** (`oresteia-returns`) aligns the two physical homecomings with stories of absence, a false death, a ghost and an oath. Selecting the ghost at E 88–139 returns to the queen’s existing card. Stage entrances belong to the displayed translation.
* **What was decided?** (`oresteia-hearing`) keeps the admission at E 588 beside the acquittal at 752. The Erinyes’ claim at 605–608 and Apollo’s rebuttal at 657–666 are opposed arguments about kinship. Toggle either without changing the maternal edge. Athena states her preference and the tie rule at 734–743. Only equality is reported at 752. Leave the number of ballots and any earlier split blank.

The JSON supplies input IDs, projection rules and counterexamples. Run its Python `selfCheck` from the repository root. It checks the three projections and rejects seven altered records, including a numbered tally and a premature death entry.

## Evidence limits

Direct readings of all three public-domain Smyth translations in Theoi’s online transcription. References use printed verse markers, including the speech that starts at each marker. Bracketed scene directions belong to this edition. No Greek collation or archaeological reconstruction. Opposed arguments at trial remain attributed claims. No numeric jury size, absolute dates or travel speeds supplied.

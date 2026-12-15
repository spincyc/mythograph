# The Theban Plays | A father’s hands, a brother’s hands

[Data and checks](theban-plays.json) · [Francis Storr, Gutenberg 31](https://www.gutenberg.org/cache/epub/31/pg31.txt) · [Selection](../expansion-v3/ranking.md)

Begin at lines 2902–2922. Oedipus hears his daughters sob before Creon confirms their presence. When he reaches for them he calls his hands a brother’s and a father’s. Select Antigone, light up the father link, then ask the reader to find the second relationship without adding a second Oedipus.

## Reading controls

Line numbers count from the first line of the English file. The edition statements at 51–58, 3041–3048 and 6624–6631 credit Storr and date the translation to 1912. The 65 scenes partition each dramatic body continuously at entrances, exchanges and choral transitions. These are editorial divisions in file order. The index also records the printed arguments and cast lists separately. Hide the arguments in a discovery view since they disclose the endings.

| Play | Body lines | Scenes | Passage anchors | Closing question |
|---|---|---:|---:|---|
| Oedipus the King | 105–3012 | 22 | 34 | Why is Oedipus still asking for things Creon can refuse? |
| Oedipus at Colonus | 3106–6589 | 20 | 33 | Who may know where the blind guide leads? |
| Antigone | 6671–8851 | 23 | 36 | What happens between Creon’s decision and his arrival? |

At 2850–2863 Creon wants to consult the god again. At 4779–4782 Oedipus remembers a refused request. At 5829–5839 he blames Polyneices for driving him out. Keep these separate statements. Leave the elapsed time between plays open.

## Draw the household

Use the 23 cast IDs and 30 typed edges in the data. Oedipus and Antigone share Jocasta as mother. He is also Antigone’s father. Follow the same two paths to Ismene. Both girls are maternal half-sisters of their father. The ancestry graph remains acyclic. The two paths from Jocasta differ in length, so a display that forces every child exactly one row below each parent fails. Use one selectable person with linked appearances.

1. Open the seer’s prediction at 898–907. Delay its confirmation until the testimony at 2432–2454 and the recognition at 2481–2498.
2. Preserve the Corinthian household when the messenger rules out blood relationship to Polybus at 2014–2047. His first account of finding the baby at 2055 is qualified at 2103–2121. The herdsman gave it to him.
3. Compare 2916–2922 with 4282–4301 and 5269–5279. Creon’s identification of Antigone as his sister’s child at 7381 confirms another path. Keep Haemon’s betrothal distinct from marriage (6657).
4. Index *Etocles* at 5768 and *Eteocles* at 6957 under one ID. The brothers’ shared death day at 6767–6769 says nothing about a shared birthday. Polyneices explicitly claims seniority.

## Three plates

**At the three roads** keeps Creon’s account of the survivor at 302–314 beside Jocasta’s account at 1432–1448 and Oedipus’s memory at 1606–1626. The first names multiple attackers and a survivor. Oedipus remembers killing everyone. Give the herdsman a separate infant-transfer column. His identification of the child does not settle every inconsistency in the earlier reports.

**The evidence at the cave** uses the [Wave 17 blocking schema](../diagrams-v3/blocking.json). Keep Eurydice by the palace as she asks for the story at 8597–8608. Open the messenger’s account as an inset. At 8628–8639 the king thinks he knows the voice. At 8640–8651 Haemon is visible and alive beside the dead Antigone. At 8655–8665 both are dead. Cut back to the queen’s exit. Let readers compare the competing interpretations of her silence before the second messenger arrives.

**Three inaccessible bodies** aligns Oedipus’s secret, Polyneices’ exposure and Antigone’s confinement. The first deposit of dust has no identified eyewitness to its making (7055–7078). The guard later sees Antigone perform rites and reports her response to both charges (7282–7309). Preserve Ismene’s rejected offer to share guilt at 7501–7509. Compare the order of the chorus’s recommendations at 8451–8453 with the messenger’s sequence at 8612–8627. The party completes the burial first.

## Geographic limits and replay

Ten ancient controls use the [Pleiades extract](https://atlantides.org/downloads/pleiades/dumps/pleiades-places-latest.csv.gz). Five [GeoNames](https://download.geonames.org/export/dump/cities1000.zip) towns provide modern context. Retain creator credits and [CC BY attribution](https://creativecommons.org/licenses/by/4.0/). Coordinates are longitude first. Distinguish the [deme](https://pleiades.stoa.org/places/579985) from the [hill](https://topostext.org/place/381236XKol). Suppress the exact tomb even in the spoiler view. The secrecy at 6134–6146 and refusal at 6546–6568 are part of the story. The roads from Delphi and Daulis at 1477–1478 likewise yield no precise junction.

Run from the repository root. Set `MYTHOGRAPH_PG_DIR` to a directory containing `31.txt` to replay all 103 passage digests. Include the matching `pleiades-places-latest.csv.gz` there for ancient point checks.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v4/theban-plays.json"))["selfCheck"])'
```

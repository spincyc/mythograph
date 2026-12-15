# Anabasis | Who came back?

[Data and executable controls](anabasis.json) · [Xenophon, Dakyns, Gutenberg 1170](https://www.gutenberg.org/cache/epub/1170/pg1170.txt) · [Selection](../expansion-v3/ranking.md)

Open at Cerasus, V.III, lines 5172–5185. The sick, those above forty, boys and women have taken ship. The rest march. The review counts 8,600 under arms. Which of the passengers entered that count? The narrator leaves the question open. Give readers separate controls for party, mode of travel and population counted.

The index covers seven books and all 51 numbered chapters. The 81 primary passages and eight edition notes use raw lines from one, including the header. Dakyns supplies the English witness. The note at lines 86–88 explains what happened to the Greek typography. No independent manuscript or Greek collation underlies this reconstruction.

## Read two successions together

* At 120–149, the elder son takes the throne and Parysatis protects the younger. At 1211–1226, Cyrus dies. Pause on his attendant’s two reported endings. Move the knowledge of Cyrus’s death to the generals only at sunrise, 1518–1530.
* At 2249–2267, five generals go inside while the captains wait outside. Open the five replacement links at 2760–2764. Follow Proxenus back to the invitation at 2528–2533. His successor Xenophon originally travelled as a guest. Keep the Athenian adviser Socrates separate from the Achaean officer replaced by Xanthicles.
* Retain the exception for Menon at 2473–2486 beside the collective statement at 2315–2318. Keep the vanished Orontas (928–939) separate from the royal bridegroom (1989–1995). The household graph also distinguishes the elder and younger Gongylus in Hellas’s house at 8842–8843. Seuthes’ offer at 7702–7705 establishes no marriage.

## Plate 1 · The measured army

Use [Wave 17 Minard](../diagrams-v3/minard.json) in sequence mode. The 25 series open in separate rows. Preserve arrowheads on bounds and show blank widths wherever the narrative stops counting.

| Passage | Visible mark | Interpretation |
|---|---|---|
| 283–290 | 11,000 heavy and about 2,000 light | Keep the review distinct from a sum of arrival lists. The note at 303–304 questions one name. |
| 409–417, 474–480, 594–600 | 100 lost, more than 2,000 changing command, 700 and 400 joining | Count the two missing companies once, preserving both explanations. Internal transfers leave the combined force unchanged. |
| 1006–1022 | 10,400 plus 2,500 gives 12,900 Greeks | Keep Cyrus’s other troops and the royal army outside the Greek denominator. The royal figures are reports. |
| 1709–1717, 4220–4227 | Two departing groups and about thirty men lost in snow | Deaths, defections and unnumbered losses of enslaved people need separate labels. |
| 5180–5185 | 8,600 under arms | The numerical gap from 12,900 is 4,300. Neither a closed cohort nor a breakdown by cause is available. |
| 6520–6528 | More than 8,600 infantry plus about forty cavalry | Keep the editor’s aggregate beside the components. Any apparent gain from Cerasus is unexplained. |
| 6567–6575, 6831–6843 | Zero and eight survivors in distinct companies. Later at least 500 killed out of 2,000 foragers | For Neon’s party alone, the minimum loss is 25%. At most 1,500 remain alive. |
| 8925–8927 | Gap | Thibron takes over. No final headcount is supplied. |

## Plate 2 · Three distance rulers

Align the manuscript additions printed in notes at 1702–1707, 5471–5479 and 8929–8945. On their own terms the stages add to 215 and the parasangs to 1,155. At the convention of 30 stades per parasang (292–293), 620 yields 18,600. The descent note prints **18,000**. Show the 600-stade difference and preserve the ascent note’s term *furlongs*. The whole apparently ends at Cotyora. Keep the subsequent journey to Pergamus outside that scale.

Use the [Pleiades extract](https://atlantides.org/downloads/pleiades/dumps/pleiades-places-latest.csv.gz) for 20 ancient controls and [GeoNames](https://download.geonames.org/export/dump/cities1000.zip) for 13 nearby town references. Retain creator credits and [CC BY attribution](https://creativecommons.org/licenses/by/4.0/). The JSON lists longitude first. The [eastern](https://pleiades.stoa.org/places/857183) and [western](https://pleiades.stoa.org/places/857185) Kerasous records are alternatives for inspection. Leave the count unpinned. At Theches compare the first sight with the delay in hearing the cry (4658–4688). The coast is reached later at 4843–4851.

## Plate 3 · Promises of pay

Use parallel currency columns. Compare the monthly rise at 569–575 with payment conditional on reaching Babylon at 676–680. Then align Seuthes’ proposal at 7690–7695 and Thibron’s at 8263–8270. The ratios match. The currencies differ. At 8751–8759 the proposed settlement still leaves Xenophon doubting whether the proceeds cover the debt.

## Replay

Set `MYTHOGRAPH_PG_DIR` to the directory containing `1170.txt` for passage replay. Include the matching `pleiades-places-latest.csv.gz` to repeat the ancient point checks. Run from the repository root.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v4/anabasis.json"))["selfCheck"])'
```

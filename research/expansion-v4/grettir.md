# The Saga of Grettir the Strong | The price of one more summer

[Source records and checks](grettir.json) · [Gutenberg 347](https://www.gutenberg.org/cache/epub/347/pg347.txt) · [Wave 19, rank 20](../expansion-v3/ranking.md)

At Bjarg, Asdis sends two sons away with money and predicts she will never see them again (5767–5787). At Reykir, Grettir opens that purse to pay for a crossing (5818–5826). Return to the same household at 6853–6871, where Angle sets Grettir’s head on the floor. Let the reader compare Asdis’s farewell with her reply to him.

## Read before assigning a year

The index preserves all 93 chapter headings and the four internal endnote blocks. Nine editorial sections group 94 narrative passages and one notice of a missing verse at 6208. Count lines inclusively from the very first line of the Gutenberg file. The English file gives no translator’s name. No Old Norse witness has been collated.

| Open | Follow | Keep separate |
|---|---|---|
| The sister pair Aldis and Aesa, 155–159 | Compare Aesa’s children at 571–578 with Aldis’s daughter at 790–794. | The Ofeig Grettir killed at 540–542 and his namesake at 699–701 belong to different generations. |
| Asmund’s first household, 766–776 | Dromund stays with his mother’s people. Asmund marries Asdis at 799. | Dromund shares a father with Grettir and Illugi. Illugi enters the family record at 3198–3201, long after the list at 810–825. |
| Two men called Thorir, 2557–2564 and 3272–3277 | Both have a son called Thorgeir. The house fire concerns the family of Gard, 3366–3368. | The family of Skard has its own feud. Keep two fathers and two sons. |
| Steinvor’s child, 5655–5661 | First attributed to Kjartan, Skeggi is later attributed to Grettir on the strength of his physique. | Neither attribution generates a confirmed son. Keep him separate from Skeggi son of Gamli at 6944–6945. |
| Sturla’s praise at 7586–7593 | Reopen the bound prisoner at 4413–4430 and his release at 4435–4448. | Show the tension between the closing claim about capture and the earlier episode. |

## Three plates

**A week and a summer** switches between narration and the events as reconstructed in court. The text relates Atli’s death in XLV and the decree in XLVI. The hearing at 4286–4294 puts the decree a week earlier. This changes who can represent Atli. Skeggi and Ospak are recognized at 4302–4307. Their two hundreds of silver belong on a separate scale from the reward, two offers of three marks at 4328 and a later three more at 4939–4940. Angle receives none at 6937–6938.

Give the first banishment at 1137–1140 its own three-year row. The longer outlawry has lasted fifteen or sixteen years on arrival at Drangey (5836–5837). Preserve the rival positions on a partial twentieth year and further offences (6288–6298). The reckoning excludes a year, leaving nineteen. Steinn’s ceiling is twenty. Release next summer remains a prospect. The narrative reports Grettir already dead at 6733–6736, before Angle asserts his own claim at 6755–6758.

**After Drangey** tracks two bodies and a separately transported head. Both bodies remain on the island at 6793–6798. The head winters at Vidvik. After the display, Angle takes it away again at 6886–6887. His plan to produce it at the assembly supplies no completed leg. Lines 6943–6955 give Reykir for the bodies and Bjarg church for the head. [Visit North Iceland’s Bjarg tradition](https://www.northiceland.is/en/place/bjarg-i-midfirdi) places the head beneath a rock in a field. Show both accounts without a grave pin.

**The exception in the oath** uses [Wave 17 blocking](../diagrams-v3/blocking.json). Follow the voice from dungeon to street at 7094–7099, then contrast Sigurd’s claim with the concealment at 7220–7229. Mask the carrier’s identity until 7433. The fall, payment and oath at 7383–7417 explain why the beggar matters twice. The discovery arrives after the divorce. Follow the couple to Norway and then to Rome. Chapter XCI announces absolution in its heading. The arrival and confession occur in XCII at 7547–7557.

## Places and replay

The 19 longitude-first controls come from [GeoNames](https://download.geonames.org/export/dump/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use [Drangey in Skagafjörður](https://www.northiceland.is/en/destinations/nature/islands/drangey) to disambiguate the island name. The outbound swim at 6178–6185 and boat journey at 6210–6215 have different modes. Preserve the saga’s sea-mile without converting it to modern nautical miles. Farm markers locate a district and the glacier point represents the feature. Leave the valley in the ice unpinned.

Run from the repository root. For full replay set `MYTHOGRAPH_PG_DIR` to a directory containing `347.txt` and the matching GeoNames extracts `IS.txt` and `cities1000.txt`.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v4/grettir.json"))["selfCheck"])'
```

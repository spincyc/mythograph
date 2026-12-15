# Two ports, two letters and four disputed dates

Baseline `24e3dd9c56429f42f675ae4d0523153d3b307c4e`. The [patch register](novels-audit.json) addresses three Stoker and four Dumas sheets. It gives 34 findings with live paths, JSON pointers, source chapters, proposed changes and cases to reject. Preserve IDs and regenerate every name-based route stop, locator, label and preset that cites an edited event. Resolve chapter references by URL in each file’s own source list.

## Which clock should move?

The most consequential error is a two-day wire delay. [Seward’s 28 October entry](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap25) records the committee’s response in Varna that day. [On the 29th](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap26) he writes on the train. The 30th belongs to the Galatz inquiry. The printed one o’clock concerns reported entry into port. Leave receipt time within the day open. For a documented delay use the [misaddressed Carfax warning](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap11), with its explicit 22 hours. NV-10 through NV-15 repair the timeline, map and testimony.

|Witness|Event or composition|Access or later report|
|---|---|---|
|[Demeter](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap07)|6 July cargo, 11 July Bosphorus, retrospective record dated 18 July|8 August cutting contains a 9 August follow-up. The bottle holds an addendum.|
|[Hospital and cargo](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap08)|12 August Agatha, 17 August Billington|19 August news for Mina, 21 August carrier confirmation. The carrier reply is printed first.|
|[Notebook](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap14)|24 August seal, 23 September reading, 24 September intent to type|Van Helsing receives the typed journal on 25 September and confirms reading by 6 p.m.|
|[Cargo dispersal](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap22)|29 + 6 + 6 + 9 sent|8 of the last 9 found. Keep Walworth and Bermondsey as competing southern labels. A third six would yield 56.|

Take May 1 as ordinal 1 for suggested Stoker coordinates. Treat 1893 as a display convention. The plus-seven-year Note remains relative. Keep each of the three postdates in [chapter 4](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap04) separate from May 19 composition. The current tAlt of 50 picks the middle June date. Label it representative or expose all three values 43, 50 and 60.

## Dumas and the cost of choosing a single date

|Disputed event|Witnesses in Gutenberg 1184|Projection rule|
|---|---|---|
|Detention|[8](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0008) gives March 1 for confinement. [14](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0014) recalls February 28 for arrest.|Keep separate actions. Chapter 5’s yesterday also complicates the inferred February 27 plot.|
|Roman appointment|[35](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0035) gives February 23 before [38](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0038) gives February 21.|Invert calendar positions only.|
|Benedetto|[44](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0044) gives late September, [67](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0067) reports intake on the 20th and [110](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0110) claims birth on September 27, 1817.|One child. A vague interval can overlap an exact day. Keep inferred maternity and paid substitution separate.|
|Anniversary|[30](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0030) and the surrounding 1829 frame, [31](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0031) opens 1838, [105](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0105) says ten years.|1839 is arithmetic only. Move the remark to Rue Meslay.|

Apply `anchorReview.proposed` to `readingOrder` in each sheet’s geography.json for a chapter-monotone projection. The selection anchors composite events at a designated chapter and preserves the existing order within ties. Eleven Dumas ranks change, including chapter 18 before the escape and chapter 27 before Boville. Ch. 73 is an editorial anchor for the entire poisoning cluster. Split its later consequences for finer navigation. Keep the story positions independent.

Check the board against [chapter 61](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0061). Replace `spec.edges[id=e_telegraph_danglars].label` with “500k realized loss · 1M including missed gain”. The values overlap. In [chapter 116](https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0116) the pardon leaves 50,000 francs. Keep restoration of hospital funds separate from charges for food.

## Geographic controls and replay

The 29 [GeoNames](https://download.geonames.org/export/dump/cities15000.zip) control points include Paris on both maps. Longitude increases rightwards. For Stoker use x = 30.04 × (lon + 11.6), y = 43.24 × (56.6 − lat). For Dumas use x = 226.85 + 38.5 × lon, y = 2865 − 54 × lat. These inferred local linear fits put all sampled centres within four drawing units, a diagnostic tolerance. At 111.2 km per latitude degree the scale widths disagree by over 20 drawing units on each sheet. NV-33 and NV-34 specify approximate local replacements. The centres do not verify city offsets, river channels or the fictional castle.

The full public HTML was available for targeted chapter checks. The JSON records exact fragments and source digests. Neither the French serial nor Stoker’s manuscript was collated. Run the read-only baseline checks from the repository root. They cover anchor and pointer resolution, variant membership, geometry, typed ancestry and negative controls. They cannot establish the truth of every sentence.

```sh
python3 -c 'import json; exec(json.load(open("research/audit-v2/novels-audit.json"))["selfCheck"])'
```

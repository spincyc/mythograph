# Green Bone Saga | The two councils and their heirs

Baseline `f210c380ec3b48985408e57bf4a8e2b55d6fe128`. The [live family sheet](../../data/green-bone-genealogy/map.json) already exists. Extend its cards in place and use `green-bone-offices` for the [new projection](green-bone-genealogy.json). The new layer asks which office a person holds at each attested point. It needs its own time axis because the family sheet indexes generations.

|Seat|[Jade City](https://www.fondalee.com/wp-content/uploads/2019/07/List-of-Principal-Characters-in-Jade-City.pdf)|[Jade War](https://www.fondalee.com/wp-content/uploads/2019/07/List-of-Principal-Characters-in-Jade-War.pdf)|[Jade Legacy](https://www.fondalee.com/wp-content/uploads/2022/05/List-of-Principal-Characters-in-Jade-Legacy.pdf)|
|---|---|---|---|
|No Peak Pillar|Lan|Hilo|Hilo|
|No Peak Horn|Hilo|Kehn|Juen Nu|
|No Peak Weather Man|Yun Doru|Shae|Shae|
|Mountain Pillar|Mada|Mada|Mada|
|Mountain Horn|Gont Asch|Nau Suen|Nau Suen|
|Mountain Weather Man|Ree Tura|Ree Tura|Iwe Kalu|
|No Peak Pillarman|Woon Papi|Tar|Tar|

These are authorial cast-list snapshots. Read page 1 for No Peak and page 2 for the Mountain. The novels were unavailable in full. A skipped observation cannot establish uninterrupted tenure. Show a filled square for a current listing, an open square for a recommendation, a triangle for an heir and a cross for death. Include a text label on each. Use an em dash with spoken label “unreported” for gaps. Print primary rows in solid rules and guide-derived transitions in dashed rules with the chapter number.

**A borrowed seat.** [Chapter 32](https://www.supersummary.com/jade-legacy/chapters-30-42-summary/) supports Juen recommending Lott and Hilo approving. In the [chapter 60 dinner and chapters 61–63 aftermath](https://www.supersummary.com/jade-legacy/chapters-51-63-summary/), Niko attends in the Horn’s place. He is the designated heir. Keep Hilo as Pillar through the meeting and give Niko the seat only after Hilo dies. Ato is already Mountain Pillar at the meeting. Preserve Sando’s death and the later loss of Iwe without choosing successors. [Wen’s appointment](https://www.supersummary.com/jade-legacy/summary/) belongs on the Pillarman row.

**Two routes to a household.** The Legacy list confirms Lan’s paternity and Niko’s adoption by Hilo and Wen. [The Lybon chapters](https://www.supersummary.com/jade-war/chapters-14-25-summary/) add Eyni’s claim. Keep one Niko with four typed links. On the other side, Ayt Yu adopted three children, including Eodo and Mada. Eodo is Ato’s father. Mada is his aunt. The Koben surname supplies no additional parents. Preserve the two Woon marriages in different windows. Leave the timing of the earlier marriage’s end unknown.

**Implementation.** Join by stable ID. Render the seven office rows using the JSON origin and pitch with zero-based column and row indices. Activate a holder to open the corresponding household. Keep adoption traversable with a distinct double line and the grandparent gap visible. The new graph supplements the existing data. Its `integration` field records one exact correction for the Maik siblings and inherited claims requiring separate review. The offline self-check rejects generational collapse, converting an aunt to a parent, premature succession and an extra Horn.

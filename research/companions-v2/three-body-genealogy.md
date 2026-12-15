# The office between Luo Ji and Cheng Xin

Baseline `f210c380ec3b48985408e57bf4a8e2b55d6fe128`. The [blueprint](three-body-genealogy.json) proposes 32 nodes, four unions, 38 edges and ten routes across thirteen editorial stages. Follow the surname through the Ye household, an idea to Luo Ji, and a mandate to Cheng Xin. Only the first path contributes to ancestry.

## What the sources support

The [publisher excerpt](https://us.macmillan.com/books/9781250370600/thethreebodyproblem/) of Ken Liu’s English translation, chapter 1, directly identifies Ye Zhetai’s wife Shao Lin, daughter Wenjie and Wenjie’s adviser Ruan Wen. The three full novels were unavailable for direct collation. The [younger sister](https://www.litcharts.com/lit/the-three-body-problem/characters/ye-wenxue) has separately sourced parent edges. The [Red Coast marriage](https://www.litcharts.com/lit/the-three-body-problem/characters/yang-weining) produces Yang Dong. The [prologue of The Dark Forest](https://reactormag.com/excerpts-the-dark-forest-cixin-liu/) gives Ye two premises and two further concepts to pass to Luo. Preserve the teaching connection as an intellectual exchange, with no family or ETO appointment implied.

For the rest of *The Dark Forest* use the [English plot guide](https://www.litcharts.com/lit/the-dark-forest/summary), with chapter boundaries to check against Joel Martinsen’s translation. For *Death’s End*, Ken Liu translation, numbers in the JSON refer to [this guide’s section enumeration](https://louisarge.com/blog/deaths-end-chapters). Match by era and scene before import. The secondary [comparison of three potential holders](https://www.supersummary.com/deaths-end/part-2-summary/) includes Wade as a hypothetical. His candidacy creates no tenure.

|Preset|Scene and expected selection|
|---|---|
|ye-house|Show both generations, Ruan, ETO and the cemetery conversation. Keep the teacher edge between father and son-in-law.|
|first-four|Show Tyler, Rey Diaz, Hines and Luo as peers appointed to one program. No succession within the group.|
|counter|Three [Wallbreakers](https://www.litcharts.com/lit/the-dark-forest/terms/wallbreaker) oppose the other three planners. [Keiko](https://www.litcharts.com/lit/the-dark-forest/characters/keiko-yamasuki) remains one person with marriage and opposition lines.|
|return|After the closure show Luo alone. Keep Zhuang Yan and Xia Xia on their family rail during hibernation.|
|gift|DX3906, Staircase, Wade and AA connect to Cheng by different paths. The star gift precedes identification of the giver.|
|elect → take|Luo holds through election. Replace him when custody passes at the Deterrence Center. Stop the office at the system’s collapse.|
|far|Sections 27 and 35 share the final interval. Show Gravity and Blue Space voting in deep space, with news reaching Australia in section 36. No third Swordholder.|
|compact|The later Halo delegation carries a reserved decision. Draw the invoked review alongside the expired management edge.|
|legacy|The stone records AA and Tianming living together. Keep Cheng and Guan’s journey and the gift of Universe 647 distinct. Neither route proves a marriage.|

## Integration rules

Use `three-body-genealogy` with a 1400 × 960 view. Positions are inferred fallback card centres. The preset route inventory determines visible IDs. In each panel put the focus above the selected actors, ordered by first stage then ID, wrapping after five cards. Reserve a separate horizontal rail for spouses and children. Generate ancestry only from union children and explicit parent edges. Render appointment and custody edges as labelled square-ended lines, opposition as a dashed line, and gifts as hollow arrows. Provide a parallel relation table for kinds the live renderer cannot express. Preserve IDs across panels.

Apply [era, untilExclusive) with null open. For the initial Wallfacers this describes roster membership, including historical entries, without asserting that all remain alive. A cumulative filter retains ended edges with end labels. Keep one live incumbent during stages 6–8. Treat the stage order as a teaching sequence across overlapping stories. The nearest timeline event is a navigation aid. Its date does not propagate to every node in that stage.

Run from the repository root with Python 3.10 or later.

```sh
python3 -c 'import json; exec(json.load(open("research/companions-v2/three-body-genealogy.json"))["selfCheck"])'
```

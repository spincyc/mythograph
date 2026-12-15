# The abbey | Doors, disclosures and the wrong hour for the vat

Wave 15, batch 1 · [24e3dd9c56429f42f675ae4d0523153d3b307c4e](https://github.com/spincyc/mythograph/tree/24e3dd9c56429f42f675ae4d0523153d3b307c4e)

The most consequential corrections affect the order in which the reader can know something. Venantius is found after the choir has resumed for Lauds. William solves the zodiac script a day earlier than the timeline says. Benno, missing from the testimony graph, explicitly describes the handoff that connects the infirmary to Malachi.

The [patch register](abbey-audit.json) supplies zero-based file pointers, dependencies and counterexamples for all three sheets. Retain the current IDs for links. Rebuild the exact-name joins in route files when changing display names.

## Follow the body through two clocks

Keep `nr-d2-matins` as a chapter address. Inside that chapter, [the office changes before the alarm](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=52). Supper comes a little over twelve hours after the discovery. The Note’s Lauds band fits that sequence. Use 05:00–06:00 as editorial guidance. The existing 02:45 marks the middle of Matins. Neither reading dates the death. Even the kitchen as death site belongs to [William’s retrospective account](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=243).

Apply the same separation at the other end. The [end of VI](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=240) explicitly ties entry to Compline. Two successive Night headings follow. Keep their order, detach the Last Page and retain the uncertainty at VI Lauds. A dial reading of 08:40 for the second Night and a 680-minute bar covering a three-day fire and later visit are artifacts of the projection. The 47 rubrics count the seven days alone. The 40 stored events include frame material.

## Test the four towers

The inset’s six polygons have 8, 7, 7, 7, 7 and 8 vertices. The [survey](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=112) yields 28 exterior rooms, 16 facing the interior, eight blind quadrangular rooms and four centers. Count Finis Africae within those four. The mirror room adjoins it. All drawing coordinates remain estimates.

Try the east approach to ANGLIA. At [ACAIA the through-route fails](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=168). The line in `passages.json` at index 31 can stand for a journey summary only. A door graph needs the detour around the other towers. Likewise the hidden ascent Jorge describes and the mirror opening have separate controls. In the pursuit, the [lamp falls in Y of YSPANIA](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=251). End Jorge’s route there. Follow the investigators separately.

## Restore the chain and test the presets

|Scene|What changes in the graph|
|---|---|
|[II Compline](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=84)|The volume is already missing. William retains the sheet and loses his lenses. Adso makes the copy.|
|[III Nones](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=108) and [IV Terce](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=148)|Split the Latin solution from the Greek translation. Retain the variation in the repeated Latin.|
|[V Terce](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=181) and [V Vespers](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=206)|Severinus reports finding a volume. Reading remains unproved. Benno reports hiding it and later giving it to Malachi.|
|[VII Night 1](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=242)|William reads aloud with gloves. Adso hears. William revises his own trumpet theory. Jorge explains its effect on his warning.|

The live firsthand preset dims `carry` along with disputed claims. Keep the underlying discoveries available. Trace the tablet copy independently of the memoir. The latter’s editorial chain is [contested from the opening pages](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=2). The coerced admission and Dolcinite letters also need separate records.

## Reproduction and limits

From the repository root, run the embedded check on the indicated revision.

```sh
python3 -c 'import json; exec(json.load(open("research/audit-v2/abbey-audit.json"))["selfCheck"])'
```

The check resolves patch pointers and tests the original geometry, times, route joins and six broken examples. It does not test a future renderer. Page links use the searchable English transcription with its contents as page 1. The [edition listing](https://www.perlego.com/book/3185823/the-name-of-the-rose-pdf) supplies credits and navigation. No critical Italian comparison or authentication of English variants was attempted. Dialogue verifies an attribution. It cannot establish an unseen murder or a precise time of death.

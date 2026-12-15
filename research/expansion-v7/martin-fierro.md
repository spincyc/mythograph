# Martín Fierro | What did the crossing cost?

[Evidence and Python replay](martin-fierro.json)

At the end of the first poem the voice telling of the crossing cannot say whether the two men survived. Late in the second poem Picardía can say who his father was. Keep both disclosures at their own distance from the border.

## Reading limits

Two Spanish texts by José Hernández, referenced independently by canto and file line. The reconstruction covers selected turns in the singers’ accounts. No modern boundary, measured frontier post or English translation has been certified.

* [**I**](https://www.gutenberg.org/cache/epub/14765/pg14765.txt) · El Gaucho Martín Fierro · 1872 poem. [Catalogue](https://www.gutenberg.org/ebooks/14765) · Public domain in the US per Gutenberg.
* [**V**](https://www.gutenberg.org/cache/epub/15066/pg15066.txt) · La Vuelta de Martín Fierro · 1879 continuation. [Catalogue](https://www.gutenberg.org/ebooks/15066) · Public domain in the US per Gutenberg.

Place labels describe the pampas in the poems. Fierro uses “desierto” for inhabited territory. Do not draw empty land or use his hostile terms for Indigenous people as population labels. The poem’s account of Black and Indigenous people calls for attributed speech and a visible warning about racism and violence. Do not turn the poet, Fierro, Cruz and the closing narrative voice into one speaker.

## Three, two and five

The judge promises relief in six months. When Fierro returns to the ruin of his home he counts three years. In the continuation he looks back and adds two as a fugitive and five among Indigenous communities. He explicitly allows for error. In another passage he estimates that he and Cruz were kept apart for at least about two years. That separation belongs inside their time across the frontier. The identical number must not join it to the fugitive years or create a twelve-year total.

The two men pass the last settlements together. On the journey back Fierro travels with a woman who had been held captive, and they part at an estancia. He finds two of his children among the horses at a race. A belated identification connects the younger singer Picardía to Cruz. The four who go their own ways at the end are the father, the two sons present and Cruz’s son. Their new names and specific destinations remain unavailable.

### Anchor list

Key | Source and location | Evidence | Reading
---|---|---|---
home | I · III · L514–530 | primary | The singer remembers his family and property and anticipates the ruin awaiting him.
roundup | I · III · L540–554 | primary | Fierro is singing when the justice of the peace rounds up men.
term | I · III · L604–610 | primary | The judge promises relief in six months.
post | I · III · L613–640 | primary | Fierro lists what he brings with him and sets off for service.
ruin | I · VI · L1456–1491 | primary | He deserts, reaches his home district after three years and finds the ruined site.
ally | I · IX · L2329–2342 | primary | Cruz takes Fierro’s side against the patrol.
break | I · XIII · L3202–3216 | primary | The singer breaks the guitar.
cross | I · XIII · L3227–3248 | primary | Both cross. The closing voice leaves their fate open.
resume | V · II · L561–567 | primary | The crossing is retold from inside the travelling party.
apart | V · III · L824–842 | primary | Their enforced separation lasts about two years or more in Fierro’s account.
charge | V · VI · L1517–1547 | primary | Cruz asks Fierro to find the son he left behind. Cruz dies.
flight | V · X · L2147–2164 | primary | Fierro offers his horse to the woman.
part | V · X · L2373–2387 | primary | They reach an estancia and part.
reckon | V · XI · L2421–2436 | primary | The singer qualifies his sum of three years in service, two as a fugitive and five beyond the line.
sons | V · XI · L2487–2512 | primary | The two sons present hear his name and approach without recognizing his appearance.
name | V · XX · L4182–4222 | primary | Another voice enters under the name Picardía.
father | V · XXVI · L5061–5083 | primary | Picardía relates learning that Sergeant Cruz was his father.
audience | V · XXXI · L6518–6529 | primary | Fierro addresses his sons and Cruz’s son before their separation.
disperse | V · XXXIII · L6783–6799 | primary | The four separate. An agreement to change names is disclosed, a promise withheld.

**Disputed reading.** Does the separation increase the total time away to twelve years? Count it inside the five years already included in the singer’s sum. Keep his estimate on a relative axis.

## Three proposed plates

1. **Companions at the crossing** (itinerary). Use a schematic route. Split the first homecoming from the return over the frontier. Keep the four final departures open.
2. **Compare intervals** (timeline). Show the unfulfilled six-month promise above the three-year bar. Nest the uncertain separation in the last bar.
3. **A son without a name** (genealogy). Show Cruz’s unnamed son first. Reveal the link to Picardía in XXVI, with an explicit pointer back to VI.

## Replay

From the repository root, run the embedded Python in a trusted checkout.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v7/martin-fierro.json"))["selfCheck"])'
```

The offline control checks the recorded evidence, joins and narrative constraints, then rejects 12 altered inputs. The digest checks for drift after the content tests. A digest failure alone cannot count as a rejected mutation. Gutenberg line ranges count from one including the header and blanks. To check the source bytes and each passage, set MYTHOGRAPH_TEXTS to a directory containing pg14765.txt and pg15066.txt. The file digest uses the original bytes. Passage digests use UTF-8 lines joined by LF with no final separator.

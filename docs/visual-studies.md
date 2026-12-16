# Other ways to read

Choose **Studies** in the library, or open [the gallery](../studies/index.html) from a checkout. The built site also accepts direct links such as `studies.html#names`. All eight essays run offline. Their source links open external editions, interviews and commentaries.

## Findings

I would use the **Malazan seals** wherever the same person survives a change of name or form. Grouping Dancer and Cotillion inside one boundary answers the identity question immediately. An arrow to Sorry preserves the distinction between a host and the person possessing her. The biggest risk is treating every shared name as an identity, so open *Namesakes* before applying that rule elsewhere.

For uncertain accounts, **Dark** and **The Sorcerer’s House** have the most reusable interaction. Keep the evidence in view and change one assumption. Seeing a line open or move tells the reader exactly what depends on that choice. A complete loop or a satisfying pattern can be persuasive even when the evidence is incomplete. The alternate view and the cited scene are essential.

**Psalm 118** makes the strongest use of a circle. The 22 stanzas of eight verses give the shape a textual basis. **Ulysses** uses equal samples for comparison, though it takes a moment to learn what a stroke or dot measures. Both need an accessible way to select a passage without aiming for a tiny mark. Their controls offer a second route through the evidence.

## Eight experiments

| Study | Try this | Limit of the reading |
| --- | --- | --- |
| [01 · Malazan](../studies/names/index.html) | Select the three seals, then switch to *Four souls* and *Namesakes*. | Seven examples illustrate possession, fragments and reused names. The genealogy carries the larger cast. |
| [02 · Dark](../studies/loops/index.html) | Switch from the words to the physical book. Follow Claudia through 1954, 1986 and 1987. | Two missing transfers interrupt the paper trail. The interpretation concerns the text of Tannhaus’s book. |
| [03 · The Sorcerer’s House](../studies/letters/index.html) | Reassign the proposed author of letter 44 and watch the red path. | The first 43 pass through Bax in this reading. The note on 29 qualifies the addressee. The printed signature on 44 remains George’s. |
| [04 · Dune](../studies/water/index.html) | Choose the pool, the rings and the tears at Jamis’s funeral. | The diagram distinguishes a physical transfer, a claim and a gesture. Paths and ring counts are symbolic. |
| [05 · Ulysses](../studies/voices/index.html) | Compare the opening 180 words of six episodes. Filter the marks and locate individual words. | The score counts printed punctuation and word lengths. The rhythm of a performance is open to the reader. |
| [06 · The Green Bone Saga](../studies/jade/index.html) | Choose an engraved stone or one of four passages in *Jade City*. | The selected scenes show powers acting together or in opposition. They establish no universal ranking. |
| [07 · Moby-Dick](../studies/whale/index.html) | Move the glass between five details, then lift it to see the profile. | The engraving takes liberties with scale and perspective. The question is how much Ishmael can know from a part. |
| [08 · Douay-Rheims Psalms](../studies/psalms/index.html) | Filter Psalm 118 by a word, two matches or no matches. Step between verses. | The count covers eight selected English terms and their plurals in this edition. Ten verses have two terms and seven have none. |

## Reproduce the check

The assessment uses source inspection and Chromium rendering at desktop and phone widths. These are design judgments. No reader preference study was conducted. Each essay is an independent HTML document, with its sources in the page. [tools/studies.js](../tools/studies.js) bundles the eight pages for the full build.

```sh
node tools/build.js --vector-only --site .scratch/site
node tools/build.js --vector-only --out .scratch/atlas.html
python3 tests/studies_browser.py --gallery .scratch/site/studies.html --standalone .scratch/atlas.html --shots .scratch/study-checks
```

The library shows a picture of each study, taken from the study itself. After a change to a drawing, take the picture again with `python3 -B tools/capture.py --site .scratch/site names`. Without a name the command renews all of them, and the Bible map.

The test uses Playwright and Chromium. It opens each study, checks horizontal fit, activates a control, returns to the gallery, follows a direct link and checks for page errors and unexpected network loads. The two modes exercise the separate gallery and the nested offline reader.

# The Open Window | The second audience

Saki gives the reader a second chance to watch a story being made. When Framton sees the spaniel coming across the lawn, the dog is one of several details Vera has primed him to recognize. Within a dozen lines of his flight, it has acquired a new job. Vera picks it out of the returning party and makes it explain his departure to the people he has left behind. The reader has heard how little Framton told her. The returning man has only seen somebody run.

For a reader following *An Occurrence at Owl Creek Bridge*, try a second experiment in the timing of a revelation. Stop here at the front gate. The caller has left, yet we still have a witness to hear from. Ask which people in the room can check Vera’s next statement against the earlier conversation. The most useful witness just went out the door. This is an editorial pairing, with no claim of literary influence.

## Witness and scope

[Project Gutenberg 269, Beasts and Super-Beasts](https://www.gutenberg.org/ebooks/269), [David Price’s English transcription](https://www.gutenberg.org/cache/epub/269/pg269.txt) of the 1914 John Lane edition, credits at 11–24. I read the complete story from the title at 1256 to the closing sentence at 1395. All line numbers count raw UTF-8 lines from one, including front matter and blanks. SHA-256 of the complete downloaded file is `058d0cda5a3c8449cbce06e0698048251881be4c6fc8d06fd0bc3a1bb8ec8587`. The [companion dataset](open-window.json) records hashes for the story, each section and each cited span. A later Gutenberg refresh may shift the lines. This reading uses one transcription, without collation against a periodical printing or a page scan.

## Reading index and evidence

The thirteen sections partition all 140 lines, including paragraph breaks. Section labels and divisions are editorial. The observations below are primary evidence for what the narrator describes or someone says. An attributed claim retains its speaker even when the reader has good grounds to doubt it.

| Section | Lines | Evidence and anchors |
|---|---:|---|
| visit | 1256–1267 | The niece is fifteen. The caller privately questions his course of visits. `waiting` |
| letters | 1268–1277 | His sister’s warning about isolation explains the introduction to Mrs Sappleton. `advice`, `letter` |
| inquiry | 1278–1294 | Vera learns how little he knows and when his sister stayed at the rectory. Framton wonders whether his hostess is widowed. `local`, `rectory`, `aunt`, `address` |
| premise | 1295–1307 | Vera places the tragedy after that stay. Framton offers the mild weather as a reason to keep the window open. `date`, `point`, `why` |
| loss | 1308–1325 | Vera gives the day, the three missing people, the bog and the signs by which a return could be recognized. `bog`, `pattern` |
| aunt | 1326–1339 | The hostess enters, names Vera and anticipates mud on her carpets when her husband and brothers return. `name`, `today` |
| attention | 1340–1359 | The hostess looks past him. Framton considers the anniversary and explains his need for rest. `anniversary`, `rest` |
| turn | 1360–1368 | Mrs Sappleton announces the return. Framton looks first at Vera’s expression, then turns. `call`, `look` |
| lawn | 1369–1375 | Three figures, a white coat, a brown spaniel and a young voice emerge in twilight. `figures`, `song` |
| flight | 1376–1380 | The caller takes his hat and stick and flees. A cyclist takes evasive action. `run` |
| arrival | 1381–1388 | The coat bearer enters by the window. The hostess compares the caller’s behaviour to seeing a ghost. `threshold`, `ghost` |
| dogs | 1389–1394 | Vera attributes a fear of dogs to Framton and relates an ordeal in a cemetery by the Ganges. `cemetery` |
| coda | 1395 | The narrator characterizes her talent for invention. `ending` |

## How much of a match?

The sister’s visit was **about four years** earlier, according to Framton. Vera takes the time available and puts her disappearance **exactly three years** earlier. That precision belongs on Vera’s timeline. By 1346–1347 Framton is thinking of the day in the terms she supplied. His adoption of the anniversary gives the reader a way to follow persuasion without presuming access to his thoughts at every moment.

The coat makes an especially good test of the reader’s memory. At 1320 Vera places it over an arm. At 1371 it hangs from shoulders. The positions belong to two different occasions, so either position is possible. Rendering identical silhouettes would erase a difference, while flagging a contradiction would overstate it. The refrain gains an introductory phrase at 1373–1374. Vera named Ronnie when she first described the song. The narrator supplies an audible voice here and leaves the singer unnamed. Draw the connection to Ronnie as a hypothesis. Apply the same caution to the coat bearer’s likely identity as the husband.

Mrs Sappleton’s ordinary expectation conflicts with the loss story. Keep these incompatible accounts in separate testimony rows. Her concern for her carpets acquires a practical answer when the returning man assesses the mud at 1382. Only his crossing of the window is explicitly narrated. Her later comparison to seeing a ghost is a figure of speech. A supernatural return would require the reader to supply an event.

## Three plates

1. **Two performances, two audiences** uses [recursion](../diagrams-v4/recursion.md). Keep the afternoon visit across the bottom. Above it, open and close separate spans for the sister’s advice, Vera’s moor and Vera’s cemetery. Step to the lawn and pin a comparison with the moor. Preserve the current frame while showing both coat positions and the two versions of the refrain. A corresponding detail never opens a passage between worlds. Nesting the cemetery inside the moor would put Framton in the audience for an explanation made after he leaves.
2. **Different thresholds** uses [topology](../diagrams-v4/topology.md). Trace the caller from room to hall door, gravel drive and gate. Trace the coat bearer from lawn through window to room. Give the cyclist a separate road-to-hedge track. The routes show narrated movement, so a missing path means that this witness supplies no such traversal. Keep the remembered rectory and the two tale locations detached. Neither the district nor the alleged cemetery can be placed precisely. The schematic gazetteer carries no map scale, coordinates or guessed road junction.
3. **Who can answer back?** uses [rhetoric](../diagrams-v4/rhetoric.md). Group turns by speaker, connect replies and keep one selectable window exhibit throughout. Select the aunt’s entrance to reveal which claims preceded it. Select the caller’s exit to move the focus to the household. Leave its response to the cemetery story marked **unknown**. The narrator’s closing verdict gives the reader information that nobody in the room is shown receiving.

The reader can move by section, select an anchor or clear a pinned comparison. Provide the same ordered rows and named relations by keyboard and in print. Use solid lines for observed routes and labelled dashed links for inferred identities. Preserve speaker names, clock labels and verdicts without colour. The story gives an October afternoon turning to twilight and an undated alleged night abroad. No calendar year or elapsed travel time is recoverable here.

## Verification

From the repository root, with Python and `jsonschema` available, run the embedded check.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v6/open-window.json"))["selfCheck"])'
```

Set `OPEN_WINDOW_TEXT` to the local raw file for byte and passage verification. The offline run validates the five cue comparisons and all three native plate datasets under Draft 2020-12. Ten negative controls include a gap in the index, an invented route to the grave, a promoted identity and an invented acceptance of the last story.

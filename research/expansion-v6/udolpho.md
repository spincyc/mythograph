# The Mysteries of Udolpho | Two curtains and three doors

[Evidence and tests](udolpho.json) · [Radcliffe, Gutenberg 3268](https://www.gutenberg.org/cache/epub/3268/pg3268.txt) · [Edition record](https://www.gutenberg.org/ebooks/3268)

Emily lifts a black veil and faints. Later she draws a dark curtain, sees a body and faints again. The resemblance invites a costly error. Label both spectacles wax and the reader loses the man who died of his wounds. Label both murder and the map invents a killing in the west chamber.

The December 2022 electronic text supplies four volumes, 57 chapters and 65 selected passages. Count raw file lines from one including the header. The opening dates the household on the Garonne to 1584 (137–154). Local clocks thereafter remain relative. No early print was independently collated.

## Plate 1 · Which side controls the door?

Use the [topology schema](../diagrams-v4/topology.json). Open with the chamber at the end of the corridor (10368–10374). Keep a stable position for each threshold. Switch the observation time with the arrow keys. A solid link records supported access, a bar marks closure and a dotted gap means the text gives no supported walk.

| Moment | Reading | Expected response |
|---|---|---|
| First inspection, 10416–10431 | Both bolts are on the stair side. Emily props a chair against the door. | Show access to the threshold before the chair. Leave the descent incomplete. |
| Before sleep, 10668–10683 | The gust moves the chair. Emily closes the door again. | Show the displaced chair without assigning an intruder. |
| Morning, 10739–10747, 10791–10801 | The stair door is fastened. The corridor door remains locked. | Offer Montoni’s theory about the wind beside Emily’s objection about the rust. |
| Evening, 11253–11262, 11574–11611 | She checks the fastening, then hears movement. Morano enters. | Enable the inward edge only at the later observation. The passage explanation comes afterward at 12219–12230. |
| Du Pont’s account, 20430–20446, 20468–20474, 20503–20510 | His prison connects through a wall passage to the eastern rampart on one guard’s watch. He overhears people through the wall. | Permit the two-step journey in that mode. Hearing the adjoining room gives no evidence of entry. |

The nine reachability probes distinguish a closed door from lack of proof. Keep the other sites in separate components until a passage establishes their connection.

## Plate 2 · When the explanation arrives

Draw five rows of perception, conjecture and revision. Move a vertical reading cursor across them. Rewinding hides later identifications while preserving the original perspective.

* **West chamber.** Annette takes away the light at 10297–10320. At 11031–11050 Emily learns that the object is no picture. Only at 29461–29512 does the narrator identify the wax figure, explain its preservation under a will and reconstruct Emily’s suspicion about Montoni and Laurentini.
* **Portal and turret.** Blood on the stairs and silence (14432–14442) precede a locked chamber, an iron chair and the corpse behind a curtain (15527–15604). The upper door opens on a living aunt at 16288–16304. The man’s identity is explained at 16345–16357. Madame Montoni dies later without signing away her estates (16834–16841).
* **Udolpho.** The figure at 16433–16449 and the lute at 19614–19624 feed different expectations. Follow the mistaken identification at 19961–19989 to Du Pont’s account at 20454–20499.
* **Château-le-Blanc.** Ludovico explains the pirates’ deception (28190–28205, 28255–28271) but cannot account for the music (28273–28284). Laurentini’s walks and music emerge at 29417–29429.
* **Kinship.** Keep the nun Agnes distinct from La Voisin’s daughter (3693–3695, 28817–28828). Laurentini’s maternity claim gives way to the paternal aunt relationship (29441–29452, 29514–29530). The crime involving the Marchioness at 29316–29322 survives that correction.

## Plate 3 · Two journeys and an uncertain release

Use separate rows for Emily and Valancourt. Locate Perpignan after sunset (2649), Thoulouse (5243–5248), Turin (7558–7562), Verona after sunset, Padua and the Brenta embarkation (7667–7674), then Venice (7696–7700). Valancourt’s Paris journey at 13059–13069 resumes an earlier thread. Leave his lane empty at the castle.

Switch from [GeoNames](https://download.geonames.org/export/dump/cities1000.zip) town controls to an ordinal inset at the gates (10051–10058). During escape, Annette joins the party beyond the second door (20066–20090). At 20177–20183 three leave on foot while Ludovico rides and leads another horse. Move Emily and Annette onto horses afterward. Keep the castle unpinned and [credit GeoNames](https://creativecommons.org/licenses/by/4.0/). At the end distinguish Emily’s personal legacy from Madame Bonnac’s castle inheritance (29431–29439, 29903–29909).

Run at the repository root. Set `UDOLPHO_TEXT` to the raw download to verify the digest and chapter markers.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v6/udolpho.json"))["selfCheck"])'
```

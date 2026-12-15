# Terra Ignota · Who can see the world?

Start with [Too Like the Lightning](too-like-the-lightning.md). [Palmer’s FAQ](https://www.adapalmer.com/publication/too-like-the-lightning/faq/) groups the novels in two pairs. Read the second half of Mycroft’s history before widening the field to its reception. Each volume has its own evidence register. The [series ledger](series-guide.json) selects twelve observations and preserves their evidence classes and source locators.

## The opening map

Two arrivals at one home bring different investigations into the same scene. Start with the rooms, the two sheets of paper and the cry that crosses the house. Only then pull back to coastal Chile. Mark the transition to Tōgenkyō as a flight with a duration. Arrival in darkness leaves the local date open.

The hardest mistake to undo is a political map drawn too early. The [series description](https://www.adapalmer.com/series/terra-ignota/) distinguishes the Hives from geographic nations. Draw locations once. Put membership, household and office on separate selectable layers. Keep a visitor’s associations when the map crosses a coast. If turning off the Hive layer moves the visitor, the map has conflated two kinds of place.

## Spoilers from the three later volumes

| Volume | What the reader can order | What remains open |
|---|---|---|
| [Seven Surrenders](seven-surrenders.md) | The interruption is dated 27 March at 06:00 on Sniper’s own schedule. The signature is dated 23 May. | A blank interval precedes recognition of the box. Neither date supplies the moment of waking. |
| [The Will to Battle](the-will-to-battle.md) | Set the interview on 8 April and the second chapter’s composition on 7–8 July. Place a recording and a person in the same room. | Apply the nineteen-hour delay to the recorded inauguration alone. A viewer’s presence does not place that viewer at the original ceremony. |
| [Perhaps the Stars](perhaps-the-stars.md) | Let Ninth Anonymous set the new writing position in Romanova. Compare the 15 September heading with the later span of writing and the much wider range of reported action. | A six-month hope cannot supply a later observed date. A report about a distant site leaves the writer where the dateline places them. |

## A reading to test

In the first book the difference between daytime and darkness makes a remarkably short international journey legible. In the fourth, see how much a writer can report from a small circuit of streets. A map of places named in the chronicle would make both witnesses look mobile. Add a switch between places reached and places reported. The contrast between those maps is an editorial reading. Retain the printed time standards on both.

Run the four companion checks and then this cross-volume check in a trusted checkout. It rejects twelve corruptions of the dated observations, affiliations, source text and authorship.

```sh
python3 -c 'import json; exec(json.load(open("research/terra-ignota/series-guide.json"))["selfCheck"])'
```

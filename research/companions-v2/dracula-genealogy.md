# Who counts as kin in Dracula?

Baseline `7ad61ff5997bfee467fdeedbc5b7487f6b2d0b2d`. The [sheet proposal](dracula-genealogy.json) follows 24 nodes through eight disclosure stages. Its four unions, 34 directed records and seven preset routes use the full English text of Stoker in Project Gutenberg 345. All placement, filtering and route design is inferred. A primary witness can be mistaken.

## Reading routes

|Preset|What to bring into view|What to exclude|
|---|---|---|
|families|[Mina’s wedding](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap09) on August 24, then [the Note](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap27). Select the son to reveal his parents and a separate memorial arc to Morris.|No birth year, reincarnation or named spouses for Seward and Arthur. The Note’s seven years measure elapsed time since the ordeal.|
|suitors|[Three proposals](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap05) overlay four donations to Lucy. [Arthur and Seward](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap10) give on September 7 and 10, [Van Helsing](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap11) on the 13th and [Morris](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap12) on the 18th.|Count completed donations only. Leave quantities null. Lucy dies on September 20 before the planned wedding. The Professor’s joke about multiple spouses creates no union.|
|estate|[Marquand’s report](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap13) distinguishes Arthur’s legacy from the entailed property. Compare Hawkins’s toast in chapter 12.|Do not give Arthur both portions or make Hawkins a biological parent.|
|dracula-claims|[Lucy at the tomb](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap16) anchors the undead state. The maker is inferred from the Whitby encounter and later accounts.|The exposed children have no documented conversion. Neither the castle women’s address to Mina as sister nor their appearance establishes descent.|
|crew|[September 30](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap18) gives six seats including Mina as secretary. Crew of Light is an editorial name for this committee.|Membership does not imply universal access to future meetings, donor status or marriage.|
|interrupted|[Mina’s account](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap21) separates the Count feeding and forcing contact. Link her requested hypnosis and the disappearing mark in chapters 23 and 27.|No completed siring for Mina or Renfield. The invitation is a reported act.|
|river|[The Count](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap03) distinguishes two campaigners. Compare [the Professor’s early identification](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap18) with [his later rereading](https://www.gutenberg.org/files/345/345-h/345-h.htm#chap25).|Keep mutually exclusive identifications as alternatives. The later argument may merely analogize conduct. Never merge these IDs or import a historical pedigree.|

## Build and replay

Use proposed ID `dracula-genealogy` and the existing 1400 × 960 genealogy frame. The coordinates are fallback card centres. In panel mode restrict to the preset’s edge and union IDs, intersect all endpoints with the visible node set, and omit a child branch until the child appears. The eras are cumulative disclosure checkpoints. Historical records stay inspectable after death. Reveal titles and married names through forms on the original ID. A route’s stops are an inventory, never an implied path between adjacent names.

Only `parent` and the union’s explicit children generate ancestry. Map marriages and parents to native structural marks. Draw the other relations as a separately filtered overlay keyed by edge ID. Use numbered inward arrows for donations, hollow dotted arrows for uncertain identity and siring, labelled arcs for proposals and an open square for the committee. Direction runs from actor to subject. Distinguish the two acts in the same attack by text and parallel offsets. For the crew panel place the institution at centre, order the six spokes by membership record order, and keep that schematic distinct from a literal seating plan. If importing into a renderer without these overlay types, show a linked relation table until it supports them. Never substitute a kin edge.

Run from the repository root with Python 3.10 or later.

```sh
python3 -c 'import json; exec(json.load(open("research/companions-v2/dracula-genealogy.json"))["selfCheck"])'
```

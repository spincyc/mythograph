# Middle-earth on two calendars

Spoilers through Bywater, with First Age pedigree variants. The [daily ledger](middle-earth.json) spans 12 Astron 1418 to 3 Blotmath 1419, including both ends. It contains 570 day cells and 114 dated groups. Select a row by `sr`, then join `events[sr]` and all `lunar.reports` with that date. Empty dates carry no claim about location or inactivity. Plot `windows` as uncertain intervals.

## Reading the split narrative

The primary inputs inspected directly are repository records in [the timeline](../../data/middle-earth-timeline/geography.json) and [the genealogy](../../data/middle-earth-genealogy/geography.json). I had no complete licensed Tolkien text for comparison. Dates follow the secondary [3018](https://tolkiengateway.net/wiki/Third_Age_3018) and [3019](https://tolkiengateway.net/wiki/Third_Age_3019) tables, with source overrides per row. Read Appendix B alongside them. Chapter windows are editorial navigation aids. A recollection may appear long after the incident it dates.

- Scrub from 26 to 30 Solmath. Keep Merry and Pippin, the hunters, and the Ring-bearers visible in parallel. On the 29th put Faramir’s later account of the boat beside the encounter with Gollum. Advancing twice must land on 1 Rethe. Gregorian date parsing loses two days.
- On 3 Rethe compare the setting moon in III.7 and III.9. The same night links the Hornburg and the flood at Isengard. Pin 20 Rethe as a [reconstructed travel interval](https://rangeroftherealms.com/meanwhile/) with no precise waypoint.
- On 25 Rethe align the army and the mountain. Start [New Reckoning](https://tolkiengateway.net/wiki/New_Reckoning) at Yestarë. Earlier conversions are retrospective. The Fourth Age epoch shown in `me-new-reckoning` comes two years later. Use [Shire calendar](https://psarando.github.io/shire-reckoning/) order with the five festival days outside the numbered months. These two common years require no leap rule.
- Select the 24 timeline IDs by exact match. Keep each live range on screen when its focus day is selected. For example, 13 March focuses the capture within the longer Cirith Ungol sequence.

## Preserve disagreement

The live Mirror date agrees with the revised 15 February reading. Toggling the [earlier Appendix B](https://shire-reckoning.com/February-14-16) moves that marker to the 14th. Gandalf’s revival has its own source disagreement. Keep the departure fixed on the 16th. The [May departure and June tree](https://tolkiengateway.net/wiki/Possible_inconsistencies_in_the_legendarium) need separate direction and relative-date fields.

Use the model only for orientation. Draw the 31 lunar records as a separate layer, including two perspectives dated 13 January. [Rhodes’s lunar inventory](https://shire-reckoning.com/moon.html) associates possible West Gate illumination with the following morning. A further tension joins the river crescent to the full moon over Ithilien. Retain the reported phase even when the calculated band differs.

For the four First Age questions, render one of 13 scoped readings at a time. Bind `firstAge.liveFocus` only for navigation. Switching Gil-galad from the Fingon tradition to the Orodreth tradition replaces the paternal edge. Keep succession, claimed ancestry and biological descent distinct. Each reading supplies its own witness locator and secondary links.

## Reproduction

From the repository root run `/usr/bin/python3 -c 'import json;exec(json.load(open("research/scenes-v2/middle-earth.json"))["selfCheck"])'`. The offline check reconstructs the dates and phase bands, resolves live IDs, validates pedigree edges, pins editorial data and rejects six mutations. It cannot authenticate an unseen printing.

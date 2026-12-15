# Impossible Architecture & Vertical Worlds

What changes when a reader asks who can cross a threshold? Follow a bearing, a permission, a tide and a pair of measurements across six works. Test what remains impossible after the observer, time and unit are specified.

[Data and checks](impossible.json) · [Baseline 231b1efc6df4ba946885b3853372a84315ce9015](https://github.com/spincyc/mythograph/tree/231b1efc6df4ba946885b3853372a84315ce9015)

## Begin with a failed arrival

A railway journey can end before its advertised destination. A road can draw close to a hill and carry the walker away. Give readers a pencil and both descriptions, and a tempting shortcut appears. They can finish each line where the traveller hoped to go. The first plate makes that extra stroke visible by withholding it.

## What the eye acquires

Senlin gets a bearing when a gap in the market awnings reveals Babel. His guide has an opinion about the cloud above it. The view offers no count of floors. In Kafka, K. can look at Klamm and can follow Barnabas to a household. Each verb has a different object. In Clarke’s courtyard only one observer notices the other. Ask the reader to reverse the arrow and name the evidence that would support the change.

## The artist stays below

Peake gives the carvers a yearly morning in the grounds and the selected works a place in the upper hall. Between them comes a remarkable downward trip. The Earl sends the makers their privileges on vellum from a balcony. Their new liberty concerns the battlements and has its own moon calendar. Follow a work and a carver separately through the day. Rottcodd’s surprise visitor then tests how readily a description of habit becomes an absolute prohibition in a reader’s mind.

## A counted room can still be inaccessible

Eco lets his investigators account for an enclosed room before they enter it. Four heptagons, eight blind squares, twenty-eight rooms facing out and sixteen facing the well exhaust the reconstruction. When the mirror opens, change access and preserve the sum. Beside this put Josef K.’s second visit. He has reached the hearing room. Whether the court is sitting is another question. The offices later affect his body even as institutional business eludes him.

## The observer loses the view

At the statue, Piranesi is both observer and one of the things the water reaches. Read the eastern arrival at floor level. Move attention across to the western source, whose effect registers on the opposite wall. The northern arrival breaks the convenient alignment between a source’s name and its stair. The strongest evidence for the altered state is a temporary loss of sight at the place from which the account is being made.

## When the ruler changes hands

Johnny’s gesture looks reassuringly empirical. The measuring tapes cross familiar surfaces in his room. The first question for a comparison is whose room those surfaces enclose. The reported fractions belong to the Navidson record, carried here through a critic. Converting them to sixteenths earns one narrow result. The second reported discrepancy exceeds the first by one sixteenth of an inch. The numbers alone cannot tell us whether the house grew.

## Repeat the question at the threshold

Offer a final choice of verb. For see, return a bearing beneath an awning. For may enter, specify who holds the scroll and where it admits them. For cross, open the mirror. For measure, ask the reader to name the surfaces. The remaining uncertainty belongs in the caption, where a reader can decide which question is worth asking next.

## Exhibits and reading controls

| Plate | Source passages | Reading test |
|---|---|---|
| `impossible-bearing` | [Senlin Ascends, opening train and Market](https://www.worldswithoutend.com/novel.asp?ID=27918), [Das Schloß I, 18–19](https://de.wikisource.org/wiki/Das_Schlo%C3%9F/Das_erste_Kapitel), II, 57–61 and III, 68–71 | Switch from bearing to arrival. The road remains incomplete. |
| `impossible-admission` | [Titus Groan I, judging and balcony](https://theportalist.com/titus-groan-excerpt-mervyn-peake), [Eco III Nones](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=111), VI After Compline, [Der Prozess III, 84–85 and 108–118](https://de.wikisource.org/wiki/Der_Prozess/3._Kapitel) | Select object, maker and door. Compare recurrence, access and observation. |
| `impossible-water` | [Piranesi, first journal entries](https://bingebooks.com/book/piranesi) | Reveal east, west, north. The middle stair carries the third arrival. |
| `impossible-measure` | [Johnny’s introduction, xviii](https://insight.randomhouse.com/fullpage.do?pContentType=JPG&pName=fullpage&pISBN=9780375420528&pPageID=20), [Belletto p105 reporting the novel’s p32](https://sites.lafayette.edu/belletts/files/2010/07/House-of-Leaves.pdf#page=7) | Hide secondary materials. The two ticks and subtraction disappear. |

### What a number can describe

| Row | Reported quantity | Preserve as unknown |
|---|---|---|
| `works` | Selection cap of three | Count in an unspecified year |
| `deduction` | 56 library rooms by deduction | Measured room dimensions |
| `climb` | 15 m above the pavement at the statue | Maximum flood depth |
| `width-first`, `width-second` | ¼ and 5⁄16 inch of reported excess width, secondary | Growth rate and common calibration |

## Offline implementation

Use the study route `studies.html#impossible`. The [data](impossible.json) contains the proposed gallery entries, page location, matched controls, fallback tables and eight negative tests. Each row belongs in the plain HTML before any enhancement. Keep the gallery hash stable as a plate changes state. Use native control groups and one polite announcement after a choice. Print all states with their source notes, including the secondary qualifier beside the two width readings.

The existing [plan and section examples](../diagrams-v3/plan-section.json) provide the local scene evidence. This essay asks which inferences survive a change of actor or time. The [abbey geometry](../audit-v2/abbey-audit.json), [Kafka events](../expansion-v3/kafka.json) and [two survey records](../expansion-v2/house-of-leaves.json) remain separately addressable. Kafka’s K. and Josef K. occupy different books. Babel here is Josiah Bancroft’s series. Keep the local research links distinct from live atlas destinations.

## Evidence limits

Direct checks of the opening excerpts of Clarke, Bancroft and Peake, the publisher leaf of Danielewski and Kafka’s bending road. Other primary anchors inherit passage checks from the cited Eco and Kafka research ledgers. The Navidson measurements come through Belletto and remain secondary. No complete copyrighted edition, performance or reconstructed building was independently collated for this study.

## Offline gallery handoff · 13

The proposed page is `studies/impossible/index.html`. The JSON gallery object supplies its four-field search row for [STUDY_CATALOG](../../tools/build.js), five-field entry and decorative SVG fragment for [the gallery](../../studies/index.html), and page ID for [the packer](../../tools/studies.js). Keep all lists in the same order. Wrap the fragment in a motif function with the existing 320 × 160 viewBox. Use two-digit padding on the decimal ordinal and derive the range from the entry count. The current literal leading zero would turn ten into 010.

In the packed standalone reader propose `studies.html#impossible`. In the embedded gallery select the matching data-id. Keep local exhibit IDs inside the page because the outer hash is matched in full. Provide a visible back link to `../index.html`. Embed row data locally and escape less-than characters in JSON before HTML insertion. Load no remote assets. An explicit citation click may open the original source.

Add `[data-exhibit="impossible-bearing"]` to the first exhibit’s action. In the [browser matrix](../../tests/studies_browser.py) check that using it changes both the graphic and a textual explanation. Test at 360 and 1280 CSS pixels with networking off. Escape should close an open inner dialog first, then the study, restoring focus to the same gallery card. Extend the [search expectations](../../tests/bible-travels.test.js) for the full sixteen and retain all eight previous routes. This is an integration specification. The gallery has yet to ship this page.

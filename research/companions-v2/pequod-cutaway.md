# Aboard the *Pequod*

[Three-level section and verification program](pequod-cutaway.json) · Baseline `7ad61ff5997bfee467fdeedbc5b7487f6b2d0b2d`

The first boarding supplies a test for the entire cutaway. In [chapter 21](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0021) Ishmael and Queequeg find the cabin locked and the cargo hatches covered. They descend through the open forward scuttle. Select **One open way down** and trace that route. Now switch to [dinner](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0034) and watch officers descend aft in rank order. Two entry points need different states even when they serve the same band of the drawing.

## Reading the section

The proposed `moby-dick-pequod` elevation faces left. D is the exposed deck, B groups the cabin, crew quarters and blubber room, and H shows deep cargo storage. These are three working levels. The novel does not establish three continuous planked decks. It supports descent into each occupied space and a hold beneath the cabin. The positions, partitions and equal heights of the rooms are reconstruction. Negative space between rooms means unknown circulation. The gap over the hold represents multiple cargo openings with unresolved identities.

* [Chapter 96](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0096) locates the try-works between two masts. Approximate masonry dimensions are 10 × 8 × 5 feet. Its base stops at the planking. Show the two pots above it. Leave the hull unscaled. The helmsman’s view of the fire is an optical link.
* Follow the blanket-piece through the [main hatch](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0067), then switch to [stowing the oil](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0098). The diagram bridges omitted handling with dashed lines. Keep the cover of the try-works separate from the hatchways used to lower casks. The six-barrel cask description gives capacity per container only.
* In [chapter 48](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0048) Archy recalls hearing people below. Stubb infers concealment in the after hold. Keep the cabin-to-hold association in the testimony layer. A report cannot unlock a passage.
* The [binnacle circuit](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0099) and [mizzen circuit](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0130) use different turning points. Preserve the two descriptions by chapter. Neither supplies a measured stride length.
* The [stern buoy](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0126) was a cask. The [carpenter’s scene](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0127) shows the coffin being adapted. In the repurpose view label the stern as the former station. The object trace links episodes and a proposed destination. Never draw two coffins.

## Assembly contract

Use the [elevation fields](../../docs/maps.md) in geography, an empty land array and the levels array wrapped once under levels. The map preview uses x, y, width, height in a 1400 × 960 canvas with top-left origin. Keep allLevels enabled because all three bands are reconstructed. Create places keyed by point name with the supplied at pairs. Preserve local IDs as the join table. Populate geography sources in citation order. Paragraphs count nonempty HTML p elements after the chapter heading, including standalone directions and notes. Every ref is zero-based within this dossier.

For each preset draw the structure first. Hide labels in visibleOnly outside their named presets. A hidden label does not assert the structure’s absence. Draw active walk arrows solid and pace with tips at both ends. Only these participate in pedestrian traversal. Use square-ended cargo links, a dotted sightline, a hollow report arc and numbered object links. Dash inferred stretches and give them a text key. Closed edges receive a barred marker. An unlisted edge has unknown availability. Use active IDs afresh on every seek. Keep the selected chapter and point on level changes, showing destination level codes at cropped edges. Material, object and report presets can connect different episodes. They claim no simultaneity.

Show full labels on focus, offsetting alternate deck captions above and below their markers. On narrow screens expose the same ordered links as a list with start, end, channel, status and chapter. In print pair the boarding and dinner views above the two pacing intervals. Preserve evidence labels in monochrome. Render and paper proofing remain open.

The Python selfCheck runs at the repository root. It checks level bounds, source addresses, timeline event IDs, equipment placement and conditional traversal, then rejects five deliberate errors.

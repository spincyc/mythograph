# Mrs Dalloway | A house in Brook Street

Lady Bruton gives the reader two ways to check her address. As Hugh asks for another person’s address, the narrator locates her house in **Brook Street** (3553–3559). After lunch she remembers it is Wednesday there (3681–3683). The live lunch route currently points to Bruton Street. Move the luncheon to a Brook Street search band, retain the existing Brook Street anchor and leave the house number open. Richard parts from Hugh at a Conduit Street corner (3767–3771).

The [inset data](mrs-dalloway.json) cover a Wednesday in mid-June 1923. Read [PG 71865](https://www.gutenberg.org/cache/epub/71865/pg71865.txt) at 148–154, 2355–2356 and 3681–3683 together. Raw lines include the Gutenberg header of the 4 August 2026 revision. The calendar stays at that resolution.

## Four panels

| Panel | Read the scene | Drawing instruction |
| --- | --- | --- |
| Westminster and Mayfair | Clarissa crosses Victoria Street at the chime, pauses at Hatchards and turns back toward Bond Street (130–137, 294–299, 314–320). Richard enters Dean’s Yard approaching home (3848–3853). | Keep the turn. Render the yard as an approach. Dash the gap from St James’s Park to the Piccadilly view. |
| Regent’s Park | Peter follows a woman who crosses Great Portland Street (1775–1780). Rezia hears the singer opposite the Tube. The Smiths continue by Portland Place and are on Harley Street at noon (2665–2672, 2698–2732, 3072–3080). | Separate the two Portland corridors. Let the Broad Walk absorb the uncertain seat. The green centre of the park is a regional label. |
| Bloomsbury | The Smiths lodge off Tottenham Court Road (2885–2886, 4911). Peter hears an ambulance cross it while standing opposite the British Museum (4982–4999). Later his hotel and Bedford Place enter the narrative (5178, 5342–5346). | Hold Peter still at the pillar-box. The sequence invites an inference about the passenger. Leave the passenger unnamed. Treat Bedford Place leading into Russell Square as a view. |
| Strand and Fleet Street | Elizabeth gets off at Chancery Lane, walks briefly toward St Paul’s, turns down the Strand and boards the Westminster bus (4483–4487, 4510–4517, 4546, 4566–4567). | Use the southern junction as an estimate. End the forward walking line short of the cathedral. |

## Calibration and replay

The [Bartholomew plan](https://commons.wikimedia.org/wiki/File:1920s_Bartholomew_Fire_Brigade_Map_of_London,_England_-_Geographicus_-_London-bartholomew.jpg) is undated after 1922. I read its street network directly in the 9,000 × 6,715 scan. Twelve anchors tie a central crop to [GeoNames GB](https://download.geonames.org/export/dump/GB.zip) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). The affine fit has a 40.4 m in-sample root mean square residual. Paper joins, symbol widths and modern reference points limit precision. The 17 map-derived samples and 24 modern controls all carry editorial search radii. A street sample locates a corridor. It cannot identify a fictional business.

[Hatchards](https://www.hatchards.co.uk/shop/piccadilly) supplies a present-day address. The [House of Fraser Archive](https://housefraserarchive.ac.uk/company/?id=c0512) corroborates the Army and Navy premises on Victoria Street. Neither source fixes a 1923 shop entrance. The projected coordinates are local to each panel. Compare the live atlas by its stored pointers before considering any geometry replacement.

The embedded Python `selfCheck` resolves 43 local pointers and rejects ten deliberate changes. For source replay set `MYTHOGRAPH_URBAN_DIR` to a directory containing the unchanged `71865.txt` and decompressed `GB.txt`. This also checks the two file hashes, 97 passage digests and every gazetteer coordinate. The original scan hash and crop offsets support independent visual inspection.

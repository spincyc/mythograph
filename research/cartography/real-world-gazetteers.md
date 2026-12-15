# Distances between witnesses and places

371 geographic references and 64 measured baselines separate addresses, towns, disputed sites and survey stones. Two adjacent mile pairs in the preservation inventory run east on the westward line. [Structured evidence](real-world-gazetteers.json) · [atlas revision](https://github.com/spincyc/mythograph/tree/2b37264714503e9594810ba2f6384fc356373f25).

## Which distance is being measured?

The JSON has three joins. A name in a passage can identify a locality. A catalogue record can locate a building inside it. A drawn stop can represent an entire district. Follow the join back to its source before measuring. The [map audit](map-audit.md) compares the last two. Exact calculations below use the [Vincenty inverse](https://www.movable-type.co.uk/scripts/latlong-vincenty.html). Display distances at the resolution of the least certain endpoint.

## The West Line as a control

The [historical plan](https://www.loc.gov/item/84695758/) and [preservation inventory](https://mdlpp.org/stones/) answer different questions. Of 226 inventory rows, 207 have coordinates. The inventory assigns 1766 or 1767 to 120 positioned rows. Retain later replacement dates. A name like Milestone 0 can belong to a later monument. Calculate adjacent numeric miles only where both positions survive. A diagnostic 10% tolerance flags 22 of 138 such comparisons for direction or length. These flags concern a published dataset, not surveyor accuracy.

| Pair | Inventory result | Decision |
| --- | --- | --- |
| 75 → 76 | 3,247.5 m, east | Compare the [inventory record](https://mdlpp.org/stones/usgs-079/) with [NR-1581, coordinates sheet](https://apps.mht.maryland.gov/Medusa/PDF/NR_PDFs/NR-1581.pdf#page=37). They place 76 about 4.9 km apart. The two nomination positions give 1,491.5 m from 76 to 77. Keep both readings. |
| 107 → 108 | 84,128.2 m, east | [107](https://mdlpp.org/stones/usgs-111/) is an outlier between [106](https://mdlpp.org/stones/usgs-110/) and [108](https://mdlpp.org/stones/usgs-112/). Require a second observation before changing a digit. |
| Stargazer’s Stone → Post Marked West | 24,072.5 m, 179.983° | Use for meridian orientation. Check Tangent Point independently. The atlas presently gives the post and tangent the same y coordinate. |

## Passage register

### Ulysses

**Primary** · Thom’s lists no. 7 as vacant. The fictional address works precisely because directory occupancy and narrated occupation are different assertions. [Thom’s p. 1482, no. 7. Compare Ithaca, Bloom searches for key at his numbered house](https://conor-mccabe.com/wp-content/uploads/2023/01/thoms-1904-street-directory.pdf#page=84) · [Joyce, Ulysses, Project Gutenberg 4300](https://www.gutenberg.org/cache/epub/4300/pg4300.txt)

**Primary** · Use Newcomen Bridge for boarding. Keep Customhouse old dock separate from Custom House and the throwaway separate from its earlier carrier. [Wandering Rocks, Conmee boards tram, paper passes old dock, procession passes Kingsbridge. Eumaeus, approach to Amiens Street terminus](https://www.gutenberg.org/cache/epub/4300/pg4300.txt)

**Inferred** · Amiens Street and Kingsbridge map provisionally to Connolly station building and Heuston train shed. Bloom House is at 78 Eccles, an invalid geocode for 7. No exact modern doorway is assigned. [NIAH 50010119, 50080031, 50070485 and Thom’s p. 1482](https://www.buildingsofireland.ie/niah/NIAHDataDownload/Dublin.zip) · [Thom’s 1904, Dublin Street Directory, p. 1482, Eccles-street, left column](https://conor-mccabe.com/wp-content/uploads/2023/01/thoms-1904-street-directory.pdf#page=84)

Measured control · Heuston Station → Four Courts, 1.36 km at 91.9°.

### Mrs Dalloway

**Primary** · The window is a looking point. The archival card names 187 Piccadilly. Attribute the street number to the card and the encounter to Clarissa. [Opening Westminster movement through Piccadilly, p. 12, shop window. Card 3798_037, reference to Hatchards](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_12) · [Historic England image card 3798_037, Hatchards](https://historicengland.org.uk/images-books/photos/englands-places/card/166138)

**Inferred** · Dean’s Yard is a reproducible walk origin. The Westminster address stays open. Keep the Westminster palace reference distinct from the clock tower and from a sound heard elsewhere. [Westminster opening and Society walk, starting point](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_12) · [Virginia Woolf Society of Great Britain, Westminster walk](https://virginiawoolfsociety.org.uk/resources/a-mrs-dalloway-walk-in-london/)

Measured control · Westminster Abbey → Palace of Westminster, 0.19 km at 87.1°.

### The Cemetery of Forgotten Books

**Primary** · Distinguish Calle Fernando, the bookseller’s address, from the Montsió café. A destination mentioned in conversation needs a separate visit check. [Barceló’s business and invitation to the café](https://www.penguinrandomhouse.com/articles/the-shadow-of-the-wind-excerpt/)

**Secondary** · Index Els Quatre Gats under carrer de Montsió 3. An address match establishes neither continuous opening across the decades nor the Cemetery’s coordinates. [Municipal archive, Descripció, Casa Martí](https://ajuntament.barcelona.cat/arxiumunicipal/arxiucontemporani/ca/difusio/el-contemporani-pams/els-quatre-gats)

**Inferred** · Apply 80 drawing units per kilometre only inside Barcelona. Exclude Madrid, Puigcerdà and Paris from that fit. Leave the Cemetery estimated. [geography.json note, inset column](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json)

Measured control · Plaça de Catalunya → Gran Teatre del Liceu, 0.82 km at 159.4°.

### Between Two Fires

**Primary** · The opening supplies August and a Norman setting. A town-centre pin for the deserted village exceeds this evidence. [Chapter 1, unburied dead](https://us.macmillan.com/books/9781250439208/betweentwofires/)

**Inferred** · Use 1348 as the narrative context. Rouen tests orientation in Normandy. Paris to Avignon measures endpoints. The Avignon heritage reference covers an ensemble and cannot resolve the papal interiors. [Publisher synopsis and atlas between-two-fires.json /routes/0, WHC001 id_no 228](https://www.hachette.co.uk/titles/christopher-buehlman/between-two-fires/9781399638364/) · [Atlas v1 collection, sibling places.json and geography.json for each sheet](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json) · [UNESCO WHC001, property coordinate arrays by id_no. Multipoints kept separate](https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/exports/json)

Measured control · Rouen → Mantes-la-Jolie, 67.51 km at 138.0°.

### Journey to the West

**Primary** · Xuanzang describes a roughly thirty-li northward approach to Nālanda. The novel supplies a return to the Tang capital. Retain separate itineraries and source units. [Beal, Magadha II, paragraph before n. 76. Novel ch. 100](https://www.wisdomlib.org/south-asia/book/buddhist-records-of-the-western-world-xuanzang/d/doc220247.html) · [西遊記, chapter 100, arrival and report](https://zh.wikisource.org/wiki/%E8%A5%BF%E9%81%8A%E8%A8%98/%E7%AC%AC100%E5%9B%9E)

**Secondary** · Use modern Turpan only as a regional proxy. Gaochang is a historical site. A line from Turpan to Samarkand omits intermediate stops and is unsuitable as walking mileage. [UW introduction, northern route via Turfan and Kucha to Samarkand and Bactria](https://depts.washington.edu/silkroad/texts/xuanzang.html)

**Inferred** · Keep Mogao distinct from Dunhuang and Nālanda distinct from the novel’s endpoint. Keep the Tang capital near modern Xi’an at city resolution. Disable the modern scale’s universal li conversion for this historical observation. [WHC001 1502, 440, 139. places.json Spirit Mountain / Vulture Peak](https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/exports/json) · [Atlas v1 collection, sibling places.json and geography.json for each sheet](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json) · [Xuanzang, Beal trans., Buddhist Records, Magadha II, Nālanda saṅghārāma, n. 76](https://www.wisdomlib.org/south-asia/book/buddhist-records-of-the-western-world-xuanzang/d/doc220247.html)

Measured control · Xi’an → Wuwei, 697.74 km at 307.5°.

### Gravity's Rainbow

**Secondary** · Use Stettin / Szczecin and Swinemünde / Świnoujście for name search. London, The Hague, Nordhausen and Peenemünde are locality controls. The Zone is a narrative region. No installation coordinates or movement between cities follow from these matches. [Penguin synopsis, London. GeoNames 3083829 and 3083955. geography.json and places.json, Baltic ports](https://www.penguinrandomhouse.com/books/299800/gravitys-rainbow-classics-deluxe-edition-by-thomas-pynchon/) · [GeoNames cities1000.txt, CC BY 4.0. Modern populated places by geonameid](https://download.geonames.org/export/dump/cities1000.zip) · [Atlas v1 collection, sibling places.json and geography.json for each sheet](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json)

Measured control · London → The Hague, 311.68 km at 76.6°.

### Mason & Dixon

**Primary** · Keep the northward link from Tangent Point to the West Line distinct from the east–west traverse. Surveying and setting dates differ. The nomination records an 18th-century setting and a later resetting for 77. [Survey plan, West Line and lower counties panels. NR-1581 PDF pp. 3–5 and 15](https://www.loc.gov/item/84695758/) · [Maryland Historical Trust, National Register nomination NR-1581, PDF pp. 3–5, 15, 37](https://apps.mht.maryland.gov/Medusa/PDF/NR_PDFs/NR-1581.pdf#page=37)

**Disputed** · Westward order reverses at miles 75→76 and 107→108 in the inventory. Compare nomination 76 and 77 side by side. Reject automatic interpolation, including a one-degree repair at 107. [MDLPP USGS 078–080 and 110–113, NR-1581 PDF p. 37](https://mdlpp.org/data/stones.json) · [Maryland Historical Trust, National Register nomination NR-1581, PDF pp. 3–5, 15, 37](https://apps.mht.maryland.gov/Medusa/PDF/NR_PDFs/NR-1581.pdf#page=37) · [MDLPP, About the data, NAD83(1991) and preservation notes](https://mdlpp.org/stones/)

**Inferred** · Use Cape Town and Jamestown as city controls only. They cannot place the Vroom house, either observatory or a landing. Switch frames before reading the survey scale. [md-01.json /routes/0, ports in the left panel](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json) · [GeoNames cities1000.txt, CC BY 4.0. Modern populated places by geonameid](https://download.geonames.org/export/dump/cities1000.zip)

Measured control · Cape Town → Jamestown, 3134.64 km at 303.5°.

### Blood Meridian

**Primary** · Keep the Rio Grande and Gila boundary description on the earlier layer. The later revision specifies a new southern border. New Orleans supplies a separate river stage in the opening. [1848 treaty art. V, compare 1853 treaty art. I. Blood Meridian I, flatboat passage](https://www.archives.gov/milestone-documents/treaty-of-guadalupe-hidalgo) · [Treaty of 30 December 1853, art. I, Avalon](https://avalon.law.yale.edu/19th_century/mx1853.asp) · [McCarthy, Blood Meridian, ch. I preview as indexed in Wave 1](https://www.everand.com/book/769250292/Blood-Meridian-Or-the-Evening-Redness-in-the-West)

**Secondary** · Paso del Norte maps to Ciudad Juárez for historical name search. An 1849 river crossing must retain bank and date. El Paso, Texas remains a distinct control. [NPS account of the river shift and 1888 renaming](https://www.nps.gov/es-es/cham/learn/historyculture/conflicto.htm)

Measured control · Galveston → Nacogdoches, 255.58 km at 3.0°.

### The Border Trilogy

**Primary** · The opening supplies Grant County, Hidalgo County and a view under the peaks. Do not move the family to a county seat by default. [The Crossing, I, relocation and Animas Peaks](https://prhcomics.com/book/?isbn=9780679760849)

**Inferred** · The Texas and Mexican names belong on different controls. Treat the later border as a second layer. Langtry and the ranch require local attestation beyond the town series. [bt-01.json /routes/0, controls for Texas and Coahuila. Compare treaty art. I](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json) · [Treaty of 30 December 1853, art. I, Avalon](https://avalon.law.yale.edu/19th_century/mx1853.asp) · [Chamizal National Memorial, Un siglo de conflicto, 1864 river change](https://www.nps.gov/es-es/cham/learn/historyculture/conflicto.htm)

Measured control · San Angelo → Ozona, 110.86 km at 221.3°.

### Moby-Dick

**Primary** · Separate the survey of whale distribution from the ship’s track. Carrol Ground lies southerly from St Helena. Preserve that spelling alongside atlas Carroll Ground. Neither the ground’s centre nor a port call follows. [Ch. 44, authorial note on Maury. Ch. 51, four grounds. Ch. 52, encounter off Crozetts](https://www.gutenberg.org/cache/epub/2701/pg2701-images.html#link2HCH0044) · [Maury, preliminary whale distribution chart, 1851, single sheet](https://bpb-us-w2.wpmucdn.com/campuspress.yale.edu/dist/0/4222/files/2023/04/Maury-map-1851.pdf#page=1)

**Inferred** · Only the New Bedford and Nantucket references bound a narrated packet leg here. The Nantucket–Jamestown vector is a comparison across the ocean. Never infer duration from the equatorial scale away from the equator. [geography.json, equator scale. Ch. 13, packet voyage](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json) · [Melville, Moby-Dick, Project Gutenberg 2701, chs. 13, 44, 51–52](https://www.gutenberg.org/cache/epub/2701/pg2701-images.html#link2HCH0044) · [GeoNames cities1000.txt, CC BY 4.0. Modern populated places by geonameid](https://download.geonames.org/export/dump/cities1000.zip)

Measured control · New Bedford → Nantucket, 79.42 km at 119.2°.

### Douay-Rheims

**Primary** · Luke gives sixty furlongs from Jerusalem. Acts places Paul at Ephesus. Chronicles gives Babylon as a destination. None supplies an archaeological property centroid. [LUK 24:13, ACT 19:1, 2CH 36:20](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt)

**Disputed** · Test six Emmaus candidates independently. Keep the reader’s Lystra in Lycia string separate from its Myra key and from Lystra in the inland itinerary. [LUK 24:13 and ae7274b, all six points. ACT 27:5 and data/bible/places.json /ACT/Lystra in Lycia](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt) · [OpenBible.info, Emmaus, six possible identifications](https://www.openbible.info/geo/ancient/ae7274b) · [OpenBible.info, Emmaus GeoJSON, point IDs](https://a.openbible.info/geo/data/ae7274b.geojson) · [Atlas v1 collection, sibling places.json and geography.json for each sheet](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json)

| Candidate | km from Old City reference | Initial azimuth |
| --- | ---: | ---: |
| Qalunya | 6.6 | 285° |
| Artas | 10.7 | 204° |
| Emmaus Nicopolis | 23.9 | 287° |
| Abu Ghosh | 12.2 | 286° |
| Khirbet Khamasa | 14.1 | 236° |
| El Qubeibeh | 11.3 | 308° |

These tests use the same origin. No assumption about a city gate, ancient road, stadium length or manuscript variant enters the calculation. Do not select the nearest candidate automatically.

## Transfer limits

Modern controls support spatial tests. Neither candidate aliases nor measured baselines establish a visit. No parcel fit, historic shoreline reconstruction, complete street concordance or exhaustive textual itinerary is claimed. The municipal controls for Gravity’s Rainbow deliberately stay at city resolution.

The [Dublin survey](https://www.buildingsofireland.ie/niah-data-download/) identifies structures by registration number. The [UK records](https://historicengland.org.uk/listing/the-list/list-entry/1291494) use National Grid references, transformed with [EPSG 1314](https://epsg.io/27700-1314). [UNESCO](https://data.unesco.org/explore/dataset/whc001/) supplies property references. Use the [GeoNames](https://www.geonames.org/) gazetteer under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for town controls. Keep each input ID and change of precision. All publishing decisions require independent review of source terms.

For expansion work, the JSON links UNESCO properties to comparative questions. Compare Troy in two epics or Jerusalem across narrators without merging their story geography. Even the first coordinate in a multi-site property represents just one component.

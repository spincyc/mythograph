# Dracula · Two sixes and a missing ninth

Jonathan goes to Walworth to ask a carter where the boxes went. The answer sends six to Chicksand Street and six to Jamaica Lane in Bermondsey (10619–10630). Walworth then reappears as a destination in the plan (11995–12007 and 12032–12036). The deeds name Bermondsey (12267–12271). Plot the two southern readings with a selector. Keep the Walworth interview visible on either setting.

The arithmetic rules out an extra consignment. Of 50 delivered to Carfax, 29 remain. The two loads of six leave nine for Piccadilly. Only eight are found there. The report of two sixes at 12408–12415 confirms quantities without settling the address.

## Five views

- **Freight**. Split the live Mile End and Bermondsey marker into separate search areas. The 1891 index places Chicksand Street in Whitechapel. Its J section lists Jamaica Road in Bermondsey. Keep the novel’s Lane label unresolved. The same witness is called Jack Smollet in the earlier report and Joseph at interview. Keep both names.
- **Purfleet**. Treat the twenty acres as a description of size. No placement of the wall, pond, asylum or chapel follows. Sussex belongs to an incorrectly addressed telegram (5757–5761).
- **West End**. Compare the recognition near the jeweller with the later search west from the Circus and the watch from Green Park. The Estate guide proposes a possible model at No. 138. The hidden house keeps its fictional number 347. No fit to a modern doorway or sightline is claimed.
- **Hampstead**. Begin at Jack Straw’s Castle. Its listed building replaced the earlier inn. Break the route where Seward loses his bearings. End with the child at the edge of the Heath and a cab near the Spaniards. No assignment of Kingstead to a real cemetery.
- **Whitby**. Show the sightline from West Cliff separately from the steep descent to the pier and bridge crossing. The present bridge postdates the story. The church stairs supply a second approach point. The grounding at Tate Hill and the churchyard seat require different symbols.

## Evidence and replay

Complete English Gutenberg narrative. Modern gazetteers, heritage records and an 1891 street index supply reference points. The requested 1893 setting is an editorial map date. No georeferenced fictional doorways or period cadastral reconstruction. Use primary for literary wording and secondary for external records. Controls and radii are editorial matches in metres, not measurement errors. A listed building is a registration point. No doorway, seat, warehouse, bridge alignment or parcel boundary inferred. All lines one-based inclusive with headers and blanks. SHA-256 over raw input bytes, excerpts as UTF-8 with LF between lines and no trailing LF.

Set MYTHOGRAPH_URBAN_DIR to a directory with 345.txt and GB.txt for raw hashes, scene checksums and GeoNames replay. The default check verifies the projection, all live pointers and ten mutation rejections. The 1893–94 sheet reference identifies a period comparison layer. Its survey geometry has not been digitized here.

- [Stoker, Dracula, Grosset & Dunlap, PG 345, revision 24 September 2025](https://www.gutenberg.org/cache/epub/345/pg345.txt) · SHA-256 96cd16eacdbfebae8fdda5591f66e0cc8ee76be18e0cd1aca02bc00615782d28
- [GeoNames CC BY 4.0, hash of extracted GB.txt, modern WGS84, fields 1, 2, 5, 6 and 8](https://download.geonames.org/export/dump/GB.zip) · SHA-256 177ed0d6ec4b163226d8fd48a1f6027d62dd1fdc077a7206dd92fde07a6640b1
- [Catalogue, OS 25 inch London LXXVII, 1893–94, published 1897, Bermondsey, London and Stepney. Sheet metadata only. No geometry digitized.](https://www.oldmapsonline.org/en/webs/bcd8d8b7-8118-4c03-8133-f05bc4d6a7d7)
- [Bram Stoker Estate London guide, pp. 5–6, stops 5–8. No. 138 proposed. No. 347 outside real numbering.](https://www.bramstokerestate.com/guides/london-printable-walk.pdf#page=5)
- [Literary London Society, London in Dracula, discussion of the 21 boxes, Chicksand Street, Jamaica Lane and Junior Athenaeum hypothesis.](https://www.literarylondon.org/the-literary-london-journal/archive-of-the-literary-london-journal/issue-2-1/london-in-dracula-dracula-in-london/)
- [The Streets of London 1891 · Chicksand Street, Christ Church, Whitechapel](https://census1891.com/streets-c.php)
- [The Streets of London 1891 · Jamaica Road, St James, Bermondsey. No Jamaica Lane in the consulted list.](https://census1891.com/streets-j.php)
- [The Streets of London 1891 · Piccadilly, St James, Westminster](https://census1891.com/streets-p.php)
- [The Streets of London 1891 · Walworth Road, Newington](https://census1891.com/streets-w.php)

## Registration controls

Local equirectangular WGS84. North up, east right. For each panel X = 700 + (lon-lon0)*111320*cos(lat0 radians)/mpp. Y = 480 - (lat-lat0)*111320/mpp. Radius in pixels = radiusM/mpp. Clip uncertainty circles and draw clipped labels in the margin. Historic England NGRs converted EPSG:27700 to EPSG:4326 via pyproj 3.8, rounded to six decimals. Omit metric routes between panels.

| Control | Lat | Lon | Radius m | Interpretation |
|---|---:|---:|---:|---|
| [station](https://www.geonames.org/6953877/) | 54.48468 | -0.61488 | 90 | Railway reference, no platform assigned |
| [abbey](https://www.geonames.org/6941806/) | 54.48836 | -0.60741 | 80 | Ruin precinct |
| [west-light](https://www.geonames.org/11694343/) | 54.49284 | -0.61292 | 70 | Historic lighthouse reference, no modern extension assumed |
| [east-light](https://www.geonames.org/11694344/) | 54.49285 | -0.61184 | 70 | Historic lighthouse reference |
| [arch](https://www.geonames.org/11428715/) | 51.50255 | -0.15089 | 150 | Wellington Arch registers the Hyde Park Corner district, no bus stop pin |
| [green](https://www.geonames.org/7303425/) | 51.50413 | -0.14415 | 410 | Park interior, seat unknown |
| [circus](https://www.geonames.org/6944338/) | 51.5099 | -0.1347 | 95 | Junction reference |
| [street](https://www.geonames.org/6615534/) | 51.50832 | -0.13965 | 180 | Street axis only |
| [village](https://www.geonames.org/2647553/) | 51.55744 | -0.18213 | 700 | Hampstead neighbourhood |
| [common](https://www.geonames.org/6618525/) | 51.56411 | -0.16917 | 900 | Heath area, unknown handoff |
| [king](https://www.geonames.org/2645474/) | 51.5321 | -0.1233 | 850 | Terminal vicinity, passenger station reference only. No goods platform inferred |
| [fen](https://www.geonames.org/2649565/) | 51.51167 | -0.07881 | 130 | Rail approach only. No Underground station deduced |
| [liverpool](https://www.geonames.org/2644208/) | 51.5186 | -0.0813 | 160 | Rail terminus |
| [walworth](https://www.geonames.org/2634821/) | 51.48333 | -0.1 | 1000 | District for workers and inquiry |
| [bermondsey](https://www.geonames.org/2655853/) | 51.49794 | -0.06607 | 1100 | District for Jamaica Lane, no inferred Jamaica Road match |
| [bethnal](https://www.geonames.org/6690989/) | 51.52718 | -0.06109 | 950 | Snelling’s district |
| [purfleet](https://www.geonames.org/2639845/) | 51.4839 | 0.24247 | 1500 | Town vicinity only |
| [purfleet-rail](https://www.geonames.org/6953390/) | 51.481 | 0.237 | 130 | Railway reference, no assertion about goods arrival |
| [crescent](https://www.bramstokerestate.com/resources/self-guided-walks/whitby) | 54.4897641 | -0.6187869 | 140 | Royal Crescent context. No. 6 concerns Stoker, not a room assignment. |
| [overlook](https://www.bramstokerestate.com/resources/self-guided-walks/whitby) | 54.4901 | -0.6154 | 110 | West Cliff observation sector |
| [pier](https://www.bramstokerestate.com/resources/self-guided-walks/whitby) | 54.4891 | -0.6133 | 170 | Pier Road and quayside zone, no market frontage |
| [tate](https://www.bramstokerestate.com/resources/self-guided-walks/whitby) | 54.48899 | -0.61166 | 130 | Tate Hill Sands and pier vicinity. No wreck coordinate. |
| [jeweller](https://www.bramstokerestate.com/resources/self-guided-walks/london) | 51.5047 | -0.1472 | 95 | Historical shop at 115 Piccadilly. Edition spells the name Guiliano. |
| [hotel](https://www.bramstokerestate.com/resources/self-guided-walks/london) | 51.5071 | -0.14225 | 100 | Original Berkeley site, not a later hotel |
| [park-edge](https://www.bramstokerestate.com/resources/self-guided-walks/london) | 51.5056 | -0.1415 | 180 | Green Park approach. No bench or address. |
| [stairs](https://historicengland.org.uk/listing/the-list/list-entry/1316348) | 54.488848 | -0.611246 | 70 | Church Stairs, nineteenth-century fabric in a much older ascent |
| [church](https://historicengland.org.uk/listing/the-list/list-entry/1055865) | 54.488985 | -0.609852 | 85 | St Mary’s church, use Location NGR. Legacy line has easting six metres farther east. No seat pin |
| [bridge](https://www.heritagegateway.org.uk/Gateway/Results_Single.aspx?resourceID=19191&uid=1609ac21-0104-4f03-9d72-d7e95d08c7a5) | 54.486963 | -0.613039 | 90 | Crossing vicinity. The present 1909 bridge replaced the 1834 bridge |
| [jack](https://historicengland.org.uk/listing/the-list/list-entry/1113189) | 51.56278 | -0.180131 | 70 | Jack Straw’s Castle site. The current fabric dates from 1962–64 |
| [spaniards](https://historicengland.org.uk/listing/the-list/list-entry/1064863) | 51.569853 | -0.174106 | 95 | Spaniards Inn vicinity only |
| [walworth-road](https://historicengland.org.uk/listing/the-list/list-entry/1386026) | 51.490891 | -0.097761 | 90 | Walworth Road terrace 140, 142, 150 and 152. Streetscape control only |
| [brick](https://historicengland.org.uk/listing/the-list/list-entry/1240697) | 51.519401 | -0.07207 | 70 | Brick Lane former chapel. Registration only. Omit later synagogue and mosque labels |
| [chicksand](https://postcodebyaddress.co.uk/chicksand-street/409315) | 51.518538926941 | -0.069463846280737 | 250 | Modern street reference only. See 1891 C index. Do not use the suburb of Mile End as a replacement. |

## Primary locators

| Chapter | PG lines | Observation |
|---|---|---|
| II | 967–985 | Carfax stands off a by-road at Purfleet, a walled holding of about twenty acres. |
| VI | 2541–2547 | Station to the Crescent by carriage. Mina describes the Esk. |
| VI | 2551–2563 | Abbey above town with parish church and graveyard between. |
| VI | 2571–2576 | Two piers with lights frame the harbour entrance. |
| VII | 3194–3205 | The schooner grounds below East Cliff at Tate Hill Pier. |
| VIII | 3664–3679 | One o’clock. From the Crescent by North Terrace to West Cliff. Mina spots Lucy across the harbour. |
| VIII | 3682–3689 | Down to the pier, along the fish market, across the bridge and up the steps. |
| VIII | 3904–3922 | Billington directs fifty cases via King’s Cross goods station to the chapel near Purfleet. |
| VIII | 3943–3955 | Carrier confirms delivery in accordance with instructions. |
| XI | 5392–5395 | Van Helsing at the Berkeley. |
| XI | 5757–5761 | A telegram goes to Carfax in Sussex in error. |
| XII | 6365–6369 | Jack Smollet in Great Walworth, Thomas Snelling in Bethnal Green. |
| XIII | 6980–6994 | Bus to Hyde Park Corner, pause in the Row, then Piccadilly and the carriage outside Guiliano’s. |
| XIII | 7020–7031 | After the sighting the Harkers sit in Green Park. |
| XIII | 7177–7180 | The narrator locates the tomb by reference to sunrise over Hampstead Hill. |
| XIII | 7243–7247 | The report names Shooter’s Hill side of Hampstead Heath. |
| XV | 7988–7999 | About ten they leave Jack Straw’s Castle. Seward is uncertain of the route to the churchyard. |
| XV | 8127–8134 | At the Heath’s edge they leave the child and later take a cab near the Spaniards. |
| XV | 8384–8386 | Van Helsing names the churchyard. |
| XVII | 8956–8959 | The journey to Liverpool Street. |
| XVII | 8974–8981 | Underground toward Fenchurch Street, then arrival at the asylum. |
| XIX | 10265–10269 | Only twenty-nine of fifty remain at Carfax. |
| XX | 10619–10630 | Joseph Smollet in Walworth identifies two deliveries of six, Chicksand Street and Jamaica Lane. |
| XX | 10683–10696 | A Walworth lead for Sam Bloxam. |
| XX | 10725–10734 | Two journeys, nine boxes altogether, a white church recalled. |
| XX | 10787–10795 | Harker walks west from Piccadilly Circus past the Junior Constitutional. |
| XX | 10816–10823 | The Berkeley directory sends Harker to Sackville Street. |
| XX | 10860–10863 | Return to Purfleet by rail. |
| XX | 11152–11159 | Sale of 347 Piccadilly to Count de Ville. |
| XXII | 11995–12007 | The Professor names Bermondsey, Morris says Walworth. |
| XXII | 12032–12036 | The proposed division of labour uses Walworth and Mile End. |
| XXII | 12190–12212 | From Fenchurch Street by cab to Arlington Street, then into Green Park to watch. |
| XXII | 12250–12255 | Eight of the expected nine lie in the dining room. |
| XXII | 12267–12271 | Deeds for Piccadilly, Mile End and Bermondsey. |
| XXIII | 12408–12415 | Godalming reports two sites each with six. |
| XXIII | 12424–12434 | Van Helsing reconstructs a southern crossing, Bermondsey before Mile End. |

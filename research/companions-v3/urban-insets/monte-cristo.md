# The Count of Monte Cristo • Two entrances and two islands

Use the [inset controls](monte-cristo.json) to open two local panels from ten existing map labels. The 23 passages use inclusive raw line numbers in [Gutenberg 1184](https://www.gutenberg.org/cache/epub/1184/pg1184.txt). The full English text was available. The historical comparison uses the 1844 directory and later street histories. No title deeds or surveyed parcels were verified.

## Paris, 21 May 1838

Start at No. 27 Rue du Helder (L20944–53, 21284). [Lazare’s 1844 directory](https://fr.wikisource.org/wiki/Dictionnaire_administratif_et_historique_des_rues_de_Paris_et_de_ses_monuments/Helder_%28rue_du%29) gives 27 as the final odd number toward Rue Taitbout. The [Marville street history](https://vergue.com/post/591/Rue-du-Helder.html) records a 43 m loss in 1868. Draw a 130 m search area around modern No. 17. Label 27 only as Albert’s invitation address.

The Count takes six minutes to reach his house (L23009–25). Focus the ascending right side of the avenue, reveal No. 30 at L26440 and link the back entrance on Rue de Ponthieu with one shared property card. Keep the inferred connector dotted. The property’s two avenues of access explain why watching the front door alone would be inconclusive.

Bertuccio’s twenty minutes end at the village. Continue to No. 28 after dark (L23251–71). The [village history](https://www.histoire-auteuil-passy.org/histoire-du-xvie/histoire-generale-du-xvie-arrondissement-de-paris) and [1865 street merger](https://fr.wikipedia.org/wiki/Rue_Jean-de-La-Fontaine_%28Paris%29) justify a corridor. Hide the modern number match until comparison mode. Reopen the same card at chapter 110 when Benedetto identifies his birthplace and the garden burial (L57770–77).

## Marseille and If

Split the live promenade stop into three waypoints (L610–22, 635–39). The [municipal history](https://www.marseille.fr/epresse/documents/thesaurus/documents/34884/DP90anscanebiere.pdf#page=5) dates the consolidated axis to 1927. Keep Julie’s No. 15 on the [Meilhan promenade](https://www.marseille-tourisme.com/decouvrez-marseille/culture-et-patrimoine/allees-de-meilhan-marseille-1er-fr-2799544/) (L14153), away from the modern lower numbering. Separate the prisoner’s sightline toward Mercédès from his boat’s passage to If (L3571–75, 3625–29).

At L9522–34 toggle two possible destinations. From If the [western islet](https://www.geonames.org/2972626/) lies about 3.2 km away, the [southern island](https://www.geonames.org/2972627/) about 7.3 km. Looking southwest toward Planier, the southern candidate falls to the left and the western candidate to the right. The western distance is shorter. Neither the narrative league nor the swimmer’s precise position supplies a fix. Preserve both hypotheses. L9590–94 names Tiboulen and leaves the onward swim a plan.

## Verification and display

Coordinates come from [GeoNames France](https://download.geonames.org/export/dump/FR.zip) and Base Adresse Nationale files for [Paris](https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/adresses-75.csv.gz) and [Bouches-du-Rhône](https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/adresses-13.csv.gz). Display source names in the legend. Reproject the control coordinates on zoom. Existing map pixels serve only as entry points. Stack the island and fortress labels when they collide. Four coarse records share one point and are excluded.

The embedded Python test checks geometry, live joins, narrative timing and ten deliberate mutations. Set `MYTHOGRAPH_URBAN_DIR` to a directory holding `1184.txt` and `FR.txt` for source replay. Add the two unmodified address archives as `paris.gz` and `mars.gz` to replay street positions. The JSON pins all four hashes.

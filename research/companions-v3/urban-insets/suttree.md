# Suttree | The streets under the expressway

At the end of *Suttree*, the reader can still recognize a district that the road crews are erasing. Begin with the rented room in McAnally, then turn on the clearance layer. Leave the street names visible as the blocks fade. Return to the river separately. A dead stranger occupies Suttree’s bed.

[Control ledger and executable checks](suttree.json) · 28 controls · 11 live place links · 8 reading anchors · 4 transitions

## What the street sheets establish

I read the [Knoxville Sanborn volume 1A](https://www.loc.gov/item/sanborn08331_007/) key and sheets [88](https://www.loc.gov/resource/g3964km.g3964km_g08331195001A/?sp=20) and [91](https://www.loc.gov/resource/g3964km.g3964km_g08331195001A/?sp=23), plus the [congested district map](https://www.loc.gov/resource/g3964km.g3964km_g08331195001/?sp=5). The Library of Congress catalogs these as 1951 volumes with a revision span ending in October 1950. The downtown base bears 1917, sheet 88 bears May 1924 and the volume 1A key bears November 1948. Each source in the ledger has its own scan link and byte digest.

On sheet 88, follow University from 24th toward 22nd, then turn toward Leslie and Webster. Houses face both sides of University. The next sheet picks up Citico and continues to Clyde and Western. [Wes Morgan’s boundary description](https://web.utk.edu/~wmorgan/Suttree/mcanally.htm) uses Tellico. Keep both labels in their own witnesses. The evidence does not establish that they denote the same street. Use a district halo and resist closing an invented perimeter.

Each sheet uses a separate Census address tie, its compass and scale bar. The shared Citico crossing falls about 38 m apart in the two estimates. Keep one as a diagnostic only. The 105 m corner allowance covers more than that discrepancy because shared error in the modern ties remains possible. Treat the points as intersection searches. Do not assign a surviving parcel, the rented room or a demolition date to any individual house.

## Read the city in layers

| Selection | Source and range | Drawing rule |
|---|---|---|
| Gay Street Bridge and First Creek | [Morgan’s river view](https://web.utk.edu/~wmorgan/Suttree/suthome.htm), pp. 9–10 and 115 | Henley is the camera position. Show the houseboat as a reach with uncertain mooring. |
| The drinking night | [Sepich, PDF 1](https://www.johnsepich.com/documents/suttree_content_of_divisions.pdf#page=1), pp. 72–86 | Open the [Huddle at 221 Cumberland](https://insideofknoxville.com/2016/05/new-event-space-221-holds-grand-opening-tonight/). The [Texas Avenue identification](https://knoxvillehistoryproject.org/wordpress/wp-content/uploads/2025/02/Mechanicsville-Lonsdale-Driving-Tour.pdf#page=12) for the West Inn is conditional. Follow Grand only at street level. |
| Comer’s | [Fouche Block history](https://insideofknoxville.com/2025/11/ghost-walking-the-streets-of-knoxville-prize-steers-peddlers-pool-halls/), Sepich pp. 234–237 | Trace the view from the upstairs room toward the theatre. An alley entrance, a pool room and a view across Gay are different marks. |
| Rental and clearance | [Sepich, PDF 4](https://www.johnsepich.com/documents/suttree_content_of_divisions.pdf#page=4), pp. 379–385 and [PDF 5](https://www.johnsepich.com/documents/suttree_content_of_divisions.pdf#page=5), pp. 448–467 | Separate recovery, clearance and return to the boat. The live timeline groups the clearance at 464–465. Sepich puts the standalone observation at 464. |

The 1951 layer supplies the opening urban context. Later events belong to the reading sequence. The [local history tour](https://knoxvillehistoryproject.org/wordpress/wp-content/uploads/2025/02/Mechanicsville-Lonsdale-Driving-Tour.pdf#page=8) distinguishes McAnally from Mechanicsville. Keep the latter visible as orientation during the fade. Retain the existing passage 54 for selection transfer only. The itinerary has gaps, and drawing a continuous street walk would conceal them.

## Verification limits

I used Sepich’s public index, historical guides and indexed Morgan extracts. I had no complete licensed copy of the novel. Literary page references follow those sources, with no assumed cross-edition equivalence. The scans establish geography only. Modern [GeoNames](https://download.geonames.org/export/dump/US.zip) points and Census interpolations supply orientation. Their printed precision exceeds the certainty of historical identification.

Run from the repository root. For a streamed hash and coordinate replay, set `MYTHOGRAPH_URBAN_DIR` to the folder containing the extracted GeoNames `US.txt`. The historical image readings remain manual.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/companions-v3/urban-insets/suttree.json"))["selfCheck"])'
```

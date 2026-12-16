# The Douay-Rheims companion

Open **Douay-Rheims Bible** beside the catalogue heading, or search the library for a passage such as *John 3:16*. The complete site has a separate `bible.html` page. The complete single-file atlas embeds that page and opens it on demand. The example atlas, custom collections and builds restricted by map ID or collection omit it.

<!-- guide corpus -->

The reader uses the 73 books of the Catholic canon in the [Douay-Rheims 1899 American Edition](https://ebible.org/engDRA/). Its 1,334 chapters have 35,811 numbered verses. The reader preserves the transcription, including apparent errors such as “captiveof” at Tobias 7:4. Compare the linked chapter when a reading matters. The source supplies verse text, without a critical apparatus or the full notes of a particular printed volume.

The guides contain 5,167 passage sections and 1,815 annotated relationships. The 175 selected comparisons link 796 references across all 73 books.

<!-- /guide -->

## Following a journey

The map opens at Abraham’s departure from Ur. Step forward to move from Genesis 11:31 to 12:4, or choose **Travelers** (the pin icon on a phone) and search by traveler, other name, place or book. A search for *Abram* in the main atlas also opens Abraham’s journey. The current book tab offers its place index and shorter journeys. **All passages** lists the short journeys across the collection.

- Select a numbered stop in **Explorer**, drag the slider or press play. **Follow** brings each stop into close view. Use **Fit** for context. Select the verse reference to read the passage.
- Choose a stage under **Full journey** to isolate part of a longer migration. For example, the 57 stops of [Israel’s journey](https://ebible.org/engDRA/EXO12.htm#V37) span Exodus, Numbers, Deuteronomy and Josue. The route continues across book boundaries.
- A **+** on a marker opens the visits that share it at the current scale. A place can recur and several stops can have the same verse. For example, [Acts 14:20](https://ebible.org/engDRA/ACT14.htm#V20) follows Paul back through Lystra, Iconium and Antioch in Pisidia. Open `bible.html#ACT/14:20/Map/paul/19/stage` to see the twentieth visit within its stage.
- Arrows show the order of visits. The highlighted segment shows the current move and dashes mark later ones. The curves do not establish roads, distances or elapsed time. An unplaced visit or a break in the account interrupts the line. **Map key** explains individual choices and lists the supporting verses.

<!-- guide itineraries -->

Of the 173 itineraries for travelers, groups and objects, 41 cross books. Their 1,709 visits have 1,301 proposed locations. Across 27 itineraries there are 115 named stages. For 15 itineraries the evidence leaves no pair of consecutive, distinct sites to connect. The 425 shorter passage journeys cover some of the same events, with 1,185 of their 1,523 stops located. Place indexes also include references in speeches and letters that give no evidence of a visit.

<!-- /guide -->

### Linking your own verses

1. Open **Link verses**. Select a book, chapter and verse. Read the text, check the proposed site or find another place, then choose **Add verse**. Repeat in any book. Choose **Unplaced** to keep a verse without assigning a location.
2. To include an existing sequence, open **Append a journey or a range**, choose the journey and its first and last stops, then select **Add stops**. The menu includes the current journey and journeys touching the book you selected.
3. Reorder or remove visits and mark a break before any disconnected passage. **View path** opens the result with the same playback controls. Use **Edit path** to revise it.

The reader keeps one personal path in this browser when local storage is available. Otherwise it lasts until the reader closes. A link to the page cannot transfer your personal path to another browser.

## Reading across books

- **Choose book** lists traditional titles alongside the eBible titles. First and Second Kings correspond to 1 and 2 Samuel. Third and Fourth Kings correspond to eBible’s 1 and 2 Kings. A search for *1 Kings* returns both conventions with distinguishing titles. The long alphabetic psalm is 118 in this edition.
- **Timeline** divides each chapter into consecutive sections. Each verse belongs to one section. The headings, summaries and forms are editorial. Memories, speeches, laws and visions retain their positions in the text. A later chapter can return to an earlier event. The coloured band shows the distribution of verses. **Questions of order & interpretation** explains a difficult point for each book.
- **Compare passages across books** opens related verses together. Try Matthew 1:16 and Luke 3:23, or the different accounts of the death of Aaron. These comparisons preserve differences in names, dates and event order. Select the verse reference to read the surrounding chapter.
- **Genealogy** follows one person at a time. The Matthew and Luke comparison reads in the same direction down both columns, reversing Matthew for comparison. The two sequences stand independently. At Matthew 1:16 Joseph and Mary share a card as spouses. Luke 3:23 qualifies the relationship of Joseph to Jesus. Verse-backed links are listed separately from proposed family connections imported from STEP.
- **Relationships** explains selected connections in each book, including rivalries, succession, changes of name and forms of address. **Charts** shows chapter lengths, passage forms and indexed counts. The places total includes proposed stops. Match counts use the name index alone. Select **Text** on a narrow screen to read the whole chapter.
- **Search** looks through every verse, including words outside the name index. Search the entire collection or limit results to the current book. The site can open directly at a passage, for example `bible.html#ACT/27:5/Map` or `bible.html#LUK/3:23/Genealogy/Gospels`. Numeric selection IDs in longer URLs are specific to an index snapshot.

## Why the index and the text differ

[STEPBible.org and Tyndale House, Cambridge](https://github.com/STEPBible/STEPBible-Data/tree/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c/Proper%20Nouns) created the TIPNR proper-name dataset, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The reader adapts names, selected verse references, kinship proposals and site candidates. Its [index](../data/bible/index.json) excludes the source biographies. STEP uses a different translation and a shorter canon. The conversion adjusts several verse divisions, checks spellings in the target verse and adds a [supplemental register](../data/bible/register.json). It omits unsupported matches and anonymous intermediaries. [Spellings](../data/bible/spellings.json) help match existing references. A shared spelling alone is insufficient to combine records.

The machine-assisted index is selective. Titles, homonyms, changes in numbering and references to groups can still produce false matches and omissions. A card with no matched verse may connect a matched relative. Uncited kinship is a proposal from STEP, with a question mark for additional uncertainty recorded by that source. The local register overrides selected matches and family links, including the following readings.

- [Genesis 36](https://ebible.org/engDRA/GEN36.htm) calls different women by names that also occur in Genesis 26 and 28. The register retains the different passages. [Genesis 11](https://ebible.org/engDRA/GEN11.htm) and [Luke 3](https://ebible.org/engDRA/LUK03.htm) differ over Cainan.
- [Acts 7:45](https://ebible.org/engDRA/ACT07.htm#V45) and [Hebrews 4:8](https://ebible.org/engDRA/HEB04.htm#V8) use Jesus for Josue. Compare [Acts 7](https://bible.usccb.org/bible/acts/7) and [Hebrews 4](https://bible.usccb.org/bible/hebrews/4). The Jesus named in Luke 3:29 has a separate card.
- [1 Paralipomenon 3](https://bible.usccb.org/bible/1chronicles/3) and [Jeremias 22](https://ebible.org/engDRA/JER22.htm) inform the identification of Sellum. [Jeremias 27:1](https://bible.usccb.org/bible/jeremiah/27) presents a disputed heading.
- [Acts 27:5](https://ebible.org/engDRA/ACT27.htm#V5) says Lystra in Lycia. The map uses [Myra as a proposal](https://bible.usccb.org/bible/acts/27), distinct from Lystra in Acts 14. The [stop assignments](../data/bible/places.json) distinguish the two Antiochs and the two places called Socoth. A null assignment deliberately withholds a pin.

[OpenBible.info](https://www.openbible.info/geo/) via STEP provides approximate geographical candidates under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The index keeps one proposed point where available, rounds coordinates and limits them to the frame. One point may stand for a region. The [Natural Earth](https://www.naturalearthdata.com/) public-domain 1:10m land, lakes and river files supply simplified physical geography. The [shaded relief](bible-relief.md) uses modern NOAA elevation data. The local equirectangular projection has an approximate scale. Neither ancient frontiers nor a reconstructed shoreline are supplied.

## Maintenance and checks

[canon.json](../data/bible/canon.json) fixes reading order, reference codes, names and eBible URL stems. The raw file orders some books differently. Global verse indices always follow the canon file. [Book guides](../data/bible/books) use chapter and verse strings local to their book. [Comparisons](../data/bible/parallels) use a book code followed by the chapter and verse. The [journey files](../data/bible/travels) use the same references. Each stop gives the reference, display label, place key or `null`, and an explanation. An optional fifth field `"gap"` breaks the line before that visit. Stages specify a one-based first stop, its reference and a title. A map URL uses the journey ID and a zero-based stop index to disambiguate repeated verses. For short passage journeys, a `chapter:verse Label` entry in [places.json](../data/bible/places.json) overrides a book-wide `Label` assignment.

Build and test from the clone root.

```sh
node tools/bible.js
node tools/bible.js GEN MAT LUK
node --test tests/bible*.test.js
node tools/build.js --vector-only --site .scratch/site
node tools/build.js --vector-only --out .scratch/atlas.html
python3 tests/bible_browser.py --site .scratch/site --standalone .scratch/atlas.html
```

The browser checks use Playwright and Chromium. They follow the same journeys in the site and the offline atlas, restore an edited path and check the fit of every published itinerary on the site at 390 and 1,360 pixels. The normal build uses only committed data. To check the exact source or regenerate the derived index, keep the original archives outside the tracked tree.

```sh
mkdir -p .scratch/bible
curl -fsSL https://ebible.org/Scriptures/engDRA_vpl.zip -o .scratch/bible/engDRA_vpl.zip
unzip -p .scratch/bible/engDRA_vpl.zip engDRA_vpl.txt | cmp data/bible/dra.txt -
curl -fsSL 'https://raw.githubusercontent.com/STEPBible/STEPBible-Data/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c/Proper%20Nouns/TIPNR%20-%20Translators%20Individualised%20Proper%20Names%20with%20all%20References%20-%20STEPBible.org%20CC%20BY.txt' -o .scratch/bible/step.txt
python3 tools/bible-index.py .scratch/bible/step.txt
```

The public-domain verse archive used here had SHA-256 `dea96a526c214dedaa1a7520bcfda5e5176be1e543c2dc7d8a5d40699e750bd0`. The reader checks the extracted text against `f2d88fa8f8c5bf4939f6eba25ff406b6c196e8e3b8e9c0f029e57b2082300dc0`. The STEP importer pins the raw source by SHA-256 in addition to the commit above.

For the optional backdrop rebuild, use Python with pyshp 3.2.0 and Shapely 2.2.0. The script verifies the three input hashes before replacing the derived file. Archive URLs may change contents over time.

```sh
for layer in land lakes rivers_lake_centerlines
do
  curl -fsSL "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_${layer}.zip" -o ".scratch/bible/ne_10m_${layer}.zip"
done
python3 tools/bible-terrain.py .scratch/bible
```

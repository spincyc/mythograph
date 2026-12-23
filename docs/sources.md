# The source layer

`sources/<group>/` holds the facts a group of sheets is made from: who, where, when, what, and where the book says so. It holds nothing about drawing. The code in `tools/generators/<group>/` reads these files and adds shapes and positions. It holds no facts.

This is stage 3 of [the algorithm](algorithm.md). Eight groups are written this way. They are listed in [`sources/registry.json`](../sources/registry.json).

```sh
node tools/check-sources.js                  # every group
node tools/check-sources.js --group dracula  # one group
```

## The files

| File | What it holds |
| --- | --- |
| `manifest.json` | Volumes, in reading order and story order, with their chapters and pages. The list of sheets. |
| `citations.json` | The printed form of every citation. |
| `scenes.json` | The spine: each scene, its chapter, its places and its people. |
| `entities.json` | People, powers and groups, with marriages and other ties. |
| `geography.json` | Theatres, places, the ways between them, regions and roads. |
| `itineraries.json` | Who went where. |
| `chronology.json` | Events, spans, eras, tracks, frames and clashes of date. |
| `structures.json` | Objects and their owners, clues, readings, systems and board items. |
| `research.json` | Optional. What scholars, maps and other editions say. |
| `sheets/<sheet-id>.json` | One sheet: its question, the ids it shows and its own wording. |
| `fitness.json` | Why these sheets were chosen. [The algorithm](algorithm.md#4--choose) explains it. |

## The rules

1. **Point by id.** A field that ends in `_id` or `_ids` holds the id of another record. Names are only for reading. If two places share a name, list it in `shared_names`. Looking that name up then throws.
2. **Name a volume by `work_id`.** Its title is written once, in the manifest.
3. **Give evidence.** `refs` lists citation ids. `locator` says the same thing for a reader, such as `Ch. 4, p. 38`. Both must name a chapter the volume has.
4. **Write one scene once.** Events, visits, objects and board items point to it with `scene_id`.
5. **Keep one journey for each volume and traveller.** Its visits count up in `seq`. A sheet picks the journeys, and shows the visits that lie in its theatres.
6. **Leave a plain way plain.** A connection between two visits needs no note, because the visits prove it. Add a note only for something the visits do not say, and then give `refs` and a `locator`. A break always needs a note.
7. **Say how sure it is.** `certainty` is `canonical`, `inferred`, `disputed` or `false-belief`. When one person’s word is the only support, add that person as `witness`.
8. **Say why someone is named at an event.** Leave `role` out for a person who is there. Use `subject` for someone talked about, `teller` for the one who tells it, and `descendant` for a later relative.
9. **Say when there is no place.** A scene has `place_ids`, or a `no_place` with the reason.
10. **Keep change by volume.** What is true of a person only in one volume goes in `volume_states`, with a citation from that volume.
11. **Keep research apart.** It goes in `research.json` with its own source. It never replaces what the book says.
12. **Keep settings in the sheet file.** Short labels, tiers and the wording of a key belong to one sheet, not to the facts. Texts that only one sheet uses are in its `wording`.

A road on a map has a `basis`. `text` means the book uses the name. `real` means the road is real and the book does not name it. `editor` means the label was made for the map.

Nothing here may hold a coordinate, a colour, a path or a size. Real places may have `real_geo`, a latitude and longitude.

## What each record holds

The schemas in [`sources/schema/`](../sources/schema/) are the definition. They are closed: a field they do not list is an error. The one open object is `ext` on a board item, for what a single group needs. This list is made from the schemas. A question mark means the field may be left out.

<!-- records -->
```text
manifest.json: version group subject title author category brief companion? provenance arcs? volumes
    sheets revisions
    # brief: The page of docs/briefs the group is written to, or its name.
    # arcs: Parts of a long series.
arc: id title
volume: work_id title author order story_order arc_id? edition year? isbn? locator_mode short_names?
    units
    # work_id: The only name other files use for this volume.
    # order: Place in reading order.
    # story_order: Place in story time.
    # edition: The edition that page numbers come from.
    # short_names: Names a locator may use for this volume.
unit: unit label also? title cite_id pages? kind?
    # label: How a locator names the unit, such as Ch. 4.
    # also: Other names a locator may use for it.
    # cite_id: The citation that stands for this unit.
    # pages: First and last page.
sheet: sheet_id chart name file archetype?
revision: date summary

citations.json: version sources
    # sources: Citation id to the text a sheet prints.

entities.json: version eras? houses entities unions relationships shared_names?
    # shared_names: Names that belong to more than one record. Looking one up by name throws.
era: id order? label dates note? kind? t0? t1? locator? refs?
house: id name kind era_id? period? world? note locator refs
entity: id name aliases? route_names? epithet? kind house_id? world era_id? era_order? era_span?
    generation? period? dates? role_summary physical_and_visual_motifs? fate? major? note? locator
    refs certainty? witness? forms? volume_states? reveal_work_id?
    # route_names: Names of routes that follow this person.
    # witness: The person whose word is the only support.
    # forms: Names, masks and shapes the same one takes.
    # volume_states: What changes from volume to volume.
    # reveal_work_id: Overrides the volume after which the wording is safe to show.
form: name kind context era_id? era_order? period? certainty witness? refs
state: work_id note epithet? status? refs
union: id partner_ids child_ids? kind label? dates? note locator refs certainty? witness?
    reveal_work_id?
relationship: id from_id to_id kind layer? label note locator refs certainty? witness?
    reveal_work_id?
shared: name ids

geography.json: version theaters places connections regions named_features? named_roads?
    shared_names?
theater: id name climate scale_clues elevation_layers lighting_and_atmosphere
    architectural_and_natural_motifs note locator refs
layer: id name relative_position description rank? time_rate?
place: id name aliases? theater_id also_theater_ids? layer_id? within_id? kind estimated
    visited_in_text major? real_geo? spatial_clues material_and_architectural_description note
    locator refs certainty? witness? reveal_work_id?
    # within_id: The place this one is part of.
    # estimated: True when the text gives no firm position.
connection: id from_id to_id mode? directed break? duration_or_distance? elevation_transition?
    traveler_ids? note? locator? refs? certainty? witness?
    # break: Why the text leaves this leg open.
    # note: Only what the visits do not say. It needs its own refs and locator.
region: id name theater_id place_ids note locator? refs?
feature: id name kind theater_id note locator refs
road: id name kind theater_id basis note locator? refs?
    # basis: text: the book uses the name. real: a real road the book does not name. editor: a label made for the map.
shared: name ids

itineraries.json: version itineraries
itinerary: id work_id traveler_ids lead_id? name aliases? role major? time? note? refs? visits
    # id: The volume, a slash, and a key.
    # lead_id: Whose journey it is when two travel.
visit: id seq work_id? place_id theater_id? scene_id? label locator note refs links? break?
    certainty? witness?
    # work_id: Only where another volume tells this visit.
    # theater_id: Only where a place lies in two theatres.
    # break: True when the way here is not told.

scenes.json: version scenes
scene: id work_id unit order story_order title place_ids? no_place? other_places? entity_ids?
    locator refs reveal_work_id?
    # unit: A unit of that volume.
    # order: Place in the telling.
    # no_place: Why the scene has no place on a map.
    # other_places: Places the text names that are not in geography.json.

chronology.json: version calendar_label? calendar_basis uncertainty_note travel_note? refs
    calendar_seams eras tracks spans events frame_interruptions links loops?
seam: id title description locator refs certainty? witness?
era: id label dates kind t0 t1 summary? note? refs?
track: id label sublabel? kind description?
span: id label t0 t1 kind track_id era_id? work_ids entity_ids? note locator refs
event: id scene_id name reading_order story_order calendar_date t era_id track_id kind work_ids
    people? major? note locator refs certainty? witness? reveal_work_id?
    # t: Position on the story clock.
person: entity_id? label? role?
    # label: For someone who has no record.
    # role: Left out, it means present.
frame: id work_id unit writing_venue voice? summary interrupts_event_id locator refs
link: id from_id to_id kind label note work_ids locator refs certainty? witness?
loops: closed root_event_ids loops
loop: id label kind closed event_ids link_ids note refs

structures.json: version custody_chains epistemic_threads hypotheses systems_and_motifs lenses?
    items links?
chain: id item_name category origin_locator final_state refs transitions
step: from to event scene_id? locator note refs certainty? witness?
holder: id? place_id? label kind?
thread: id title kind planted_locator payoff_locator surface_claim textual_evidence refs certainty?
    witness?
hypothesis: id label group? default locator note refs
system: id name category textual_mechanics material_and_emblem_description note? hypothesis_ids?
    lens_ids? work_ids? locator refs
lens: id label note? refs?
item: id name title? label? text? category scene_id? entity_ids? work_ids? lens_ids? hypothesis_ids?
    only_hypothesis_id? hide_hypothesis_id? highlight_hypothesis_id? custody_chain_ids? thread_ids?
    note locator refs certainty? witness? reveal_work_id? ext?
    # entity_ids: Whose thing it is, or who it is about.
    # ext: The one open object: what only this group needs.
link: id from_id to_id kind name? label? note? lens_ids? hypothesis_ids? only_hypothesis_id?
    focus_item_id? work_ids? locator? refs certainty? witness? reveal_work_id?

research.json: version layer summary? findings
finding: id kind title? note real_geo? refs

sheet.json: version sheet_id group title name subtitle? kicker? author category companion? lead?
    brief reader_question idea? recommended_form note sources scope books? tours? presets? modes?
    default_mode? actors? groupings? annotations? emblems? edge_lenses? node_kinds? all_estimated?
    key_labels? key_entries? headings? region_labels? feature_labels? axis_title? axis_marks?
    time_unit? calendar_title? edition_label? book_order? projections? default_projection?
    scale_label? scale_units? click_action? wording?
    # idea: The one thing the sheet should teach, in a sentence.
scope: calendar_seam_ids? connection_ids? custody_chain_ids? detail_place_ids? entity_ids?
    epistemic_thread_ids? era_ids? estimate_place_ids? event_ids? event_link_ids?
    frame_interruption_ids? house_ids? hypothesis_ids? item_ids? place_ids? region_ids?
    relationship_ids? road_ids? settlement_place_ids? span_ids? system_ids? theater_ids?
    title_place_ids? track_ids? union_ids?
book: id? work_id title? unit? series? limits? file? routes?
route: itinerary_id name? aliases? major? time? note? refs?
tour: id? work_id? name role? kind? major? time? note refs? stops
stop: id? event_id? item_id? entity_id? heading? label? locator? note? refs? links?
preset: id label note? locator? refs? default? mode? projection? domain? fit_axes? lens_id?
    hypothesis_id? focus_id? entity_id? loop_id? band_id? edge_lens? direction? depth? era?
    era_mode? show_forms? readings? entity_ids? union_ids? relationship_ids? house_ids? era_ids?
    track_ids? event_ids? link_ids? item_ids?
mode: id label summary_title summary_text note refs
actor: id entity_id label kind? track_id?
    # id: The key used in addresses.
grouping: id label kind
annotation: id kind title text? note? entity_ids? locator? refs?
emblem: id system_id? name? heading? subheading note? locator? refs?
labelled: id text kind? lens_ids?
named: id label
mark: id? t label major? era_id?
```
<!-- /records -->

After a change to a schema, run `node tools/check-sources.js --write-docs`.

## What is computed

These are never typed in, so they cannot go stale. All are in [`tools/kit/source.js`](../tools/kit/source.js).

| Call | Gives |
| --- | --- |
| `loadSourceGroup(group)` | Every file, with an index for each kind of record in `byId`. |
| `unitCoverage(g)` | For each chapter, which files cite it. |
| `sliceSource(g, { work_ids })` | The part of a group that rests on those volumes. |
| `revealOf(g, record)` | `{ exists, text }`: the volume where a thing first appears, and the volume after which its text gives nothing away. |
| `sheetBooks(g, sheetId)`, `sheetTours(g, sheetId)` | The journeys and tours one sheet draws. |
| `sheetWords(g, sheetId)` | `say(key)` and `road(id)`: a sheet’s captions and road names. |
| `tagSheet(g, sheetId, docs)` | Puts ids, evidence and `reveal` on a finished sheet. [The fields](maps.md#keys-into-sources) are in the map specification. |

A thing exists for a reader from the first volume that cites it. Its text may use anything up to the last volume it cites, so it is safe only after that one. Volumes count in reading order. Where the citations give the wrong answer, set `reveal_work_id`.

## What the checker checks

- Every file fits its schema.
- Every reference leads to a record of the right kind. A new `_id` field that the checker has no rule for stops it.
- Ids are unique, and nothing lies inside itself.
- Every locator names chapters and pages the volume has, and shares a chapter with its `refs`.
- A page needs an edition with printed pages in the manifest. Without them, cite the chapter alone or a paragraph, as in `Ch. 3, ¶37`.
- Every scene, visit, event and frame cites its own volume. At least 95 in 100 chapters of each volume are cited.
- Story order and reading order are real orders.
- Every text a sheet prints stands in the sources, terrain included. So does every name or note typed into a renderer.
- Running the generator again gives the bytes that are in `data/`.
- No file holds a local path, an ebook file name or a hash.

It warns when an event falls outside the life of someone who is there, since that may be a ghost. It prints how many things it looked at. If it looked at none, it fails.

It cannot know whether a note is true. `claims.py` does that, below.

## Where the facts come from

Nobody writes these files from memory. The books and everything close to them are in `$CORPUS`, which is private. A fact passes through three steps on its way here.

1. **Units.** One file for each chapter: `$CORPUS/units/<group>/<work>/<unit>.json`. A reader who saw only that chapter wrote down its people, places, scenes, moves and objects. Every row has `p`, the numbers of its paragraphs. The schema is `$CORPUS/schema/unit.schema.json`.
2. **The registry.** `$CORPUS/registry/<group>/` joins the units. It decides which names are one person and links scenes across chapters. Every row of every unit is kept, merged or set aside with a reason.
3. **These files.** Each record is written fresh, in plain words, with the cited paragraphs open. It keeps the chapter and the page. The paragraph numbers stay behind.

The way back is kept too. `$CORPUS/evidence/<group>.jsonl` gives the paragraphs behind each record, by the path of the record: `chronology/events/pf-abbot-gate`. So an id here should not change without a reason. `python3 $CORPUS/tools/claims.py extract --group <group>` lists every sentence a reader can open beside its paragraphs, for someone else to judge.

Units in the manifest carry the same names as units in `$CORPUS`. That is why the public checker can refuse a chapter that does not exist without seeing the book.

If a fact is missing, read the chapter again and add it to the unit first. Then bring it here.

## Older groups

The first version of this format joined records by name. `tools/migrate-sources.js` turned it into this one. It needs a table of each volume’s units, made from `$CORPUS`, so it cannot run from this repository alone. No group still uses the first version.

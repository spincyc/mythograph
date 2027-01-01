# The source layer

`sources/<group>/` holds the facts a group of sheets is made from: who, where, when, what, and where the book says so. It holds nothing about drawing. The code in `tools/generators/<group>/` reads these files and adds shapes and positions. It holds no facts.

The [source register](../sources/registry.json) lists the groups that have reached stage 3 of [the algorithm](algorithm.md), including those whose records are still in progress.

```sh
node tools/check-sources.js                  # every group
node tools/check-sources.js --group dracula  # one group
node tools/check-sources.js --facts --group dracula --work dracula  # only the facts, and one volume's chapters
```

Use `--facts` while a group has no sheets yet, or while they are being drawn.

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
8. **Say why someone is named at an event.** Leave `role` out for a person who is there. Use `subject` for someone talked about, `teller` for the one who tells it, `descendant` for a later relative, `mentioned` for someone only named, and `voice` for someone who speaks from elsewhere, as by telephone or in a dream. A timeline puts only those who are there on stage. `entity_ids` of the scene holds the same people.
9. **Give a scene its main place.** A scene has `place_ids`, a `no_place` with the reason, or `other_places` for named places outside the gazetteer. If it has more than one place, `place_id` is where it mainly happens. Its event inherits all mapped places for side-by-side reader sync.
10. **Keep change by volume.** What is true of a person only in one volume goes in `volume_states`, with a citation from that volume.
11. **Keep research and textual doubts apart.** Outside research goes in `research.json` with its own source and never replaces what the book says. Textual doubts, riddles, `epistemic_threads`, and `hypotheses` remain strictly archival inside `structures.json` and may not be scoped onto admitted visual sheets (`tier: "speculative"` is disallowed).
12. **Keep settings in the sheet file.** Short labels, tiers (`timeline`, `atlas`, `relations`, `structure`), and the wording of a key belong to one sheet, not to the facts. Texts that only one sheet uses are in its `wording`.
13. **Write relations down, not only in words.** `geography.bearings` has one record for two places: `to_id` lies `bearing` of `from_id`, stands `above` or `below` it (`level`), or is so far from it (`distance` and `unit`). Every plate is held against it. If the book says both ways, both records stay: the one that falls is `disputed` or `false-belief`, and its `note` says why. Sentences such as `spatial_clues` help whoever draws, and bind nobody.
14. **Say what the clock counts.** `clock` of an era says what a step of `t` means: `years`, `days`, `hours`, or `order`. Use `order` only where the book gives neither day nor hour, and split an era where its clock changes. Leave `calendar_date` out when the book gives none. A chapter is no date. A milestone names in `covers` the finer events that it sums up, and stands among them. A span where the clock is only `order` has its `duration` in words.
15. **Say how a sheet is cut.** The view of a map, plan or cutaway has `axes`, and that of a timeline `axis_title` and `axis_marks` with `refs`: see [one ground](briefs/forms.md#one-ground) and [one clock](briefs/forms.md#one-clock).

A road on a map has a `basis`. `text` means the book uses the name. `real` means the road is real and the book does not name it. `editor` means the label was made for the map.

When the primary text of a volume is missing, keep its place in both orders. Give it `locator_mode` of `unavailable` and an empty `units` list. It supplies no citations and contributes nothing to chapter coverage. A check of that volume alone reports the gap.

Nothing here may hold a coordinate, a colour, a path or a size, also not in `ext`. Real places may have `real_geo`, a latitude and longitude.

A heading or legend that is printed on a map and is no name of a place stands in `wording.captions` of its sheet, such as `title-far-shore`. `wording.volumes` says which volume first tells each caption, and `wording.tells` which record it speaks of, so that a click opens the stop, the place or the note: `{ "one-night": "wk-k-disiri-manhood" }`.

### Time between observations

When a measured clock mixes observations and estimates, give each event on it a `time_basis`. The event keeps its own `certainty`. Explain the estimates in `calendar_basis`.

| `time_basis` | What fixes the time |
| --- | --- |
| `told` | The book gives an hour, even an approximate one. Livesey puts the boats at about half past one. |
| `estimated` | A clue such as sunset gives a time once the length of daylight has been estimated. |
| `interpolated` | The scene falls between two such observations. Space successive instants evenly and count two accounts of the same instant once. |

A short interval can be a cue as well. In chapter XXI of *Treasure Island*, one of the attackers is still astride the fence when the fighting ends. Estimate the end of that rush before spacing its incidents. The following hours include the dressing of wounds and the meal. A dashed stroke marks an estimate. Lighter strokes between estimates give the order of the scenes, and their spacing alone cannot tell how long a scene took. Keep these differences visible when the accounts are switched on.

For an observation in a timeline layer, `plate.layers[].event_ids` gives the events in order. The labels in `wording.tide_labels` and `wording.chart_labels` are keyed by event id. When someone recalls a transfer, name the recollection at that point on the ruler. In the inn Bones tells Jim about Flint’s gift in Savannah.

### Stops, legs and milestones

A plate can have every place right and still send somebody through the wrong gate. The pins, the arrows and the light on the map beside a timeline come from the records alone, so these must say it:

- **One stop, one place.** Where a plate marks two places, a visit to both is two visits, however short the chapter. A visit that covers a fortress, a cell and a scaffold shows only the first.
- **The stop is where they stand.** What is only seen from there, told of or dreamed is no stop. Someone who crosses a river or a wall stops at the bridge, the ferry or the gate, not at the river or the wall. If they swim, the stop is the bank they reach.
- **Where is the ship on this leg?** Give a scene aboard a moving vessel both its place on the vessel and the stretch of water, when known. Open it against the section and the chart in turn. A man in the cross-trees over North Inlet must light both. One permanent pin for the vessel would put him back at the anchorage. Check the smaller craft too. The place where Jim finds the coracle belongs on the chart as the hollow below White Rock. Giving the boat itself that position leaves a second mark there when Jim cuts the hawser.
- **Name both ends of a distance.** The three miles that Jim rows after passing the cave end at the mouth of North Inlet. A note that puts those miles inside the inlet moves the schooner far inland. Read the note against the chart and the paragraph, even when both place links work.
- **A heading is evidence of direction.** Three men run towards Mizzenmast Hill. End the continuous line on the plateau where they were last seen. Resume it at the spit where they kneel. Preserve the gap even if a smooth route would be easier to draw.
- **A way that the book names is a bearing.** “Six weeks coasting north” in a connection holds no plate to anything. Write it in `geography.bearings` too.
- **`within_id` is what encloses a place,** never what it is near or on the way to. The reader takes a stop in the house and one in its room for the same place, and the checks do not compare the two.
- **A milestone names the places of what it covers.** Its scene has them all in `place_ids`, the main one in `place_id`.

`check-journeys.js --group G --facts` finds loose ways and dark milestones, and `--sheet` the stops that a plate lacks. It cannot see a stop on the wrong mark: walk the journey with `--walk SHEET`. Where a traveller acts and a stop would be false, as in a dream, a memory or the room where the tale is written down, the journey says so: `"passes": [{ "place_id": "the-nab", "why": "Edgar lies ill at the Grange and only hears of it" }]`. At most one for every four stops, or three.

### Exceptions

Books break rules. A man may be his own ancestor, and an owner may lose a ring that turns up with a stranger. The record then gives the reason in `allow`:

```json
"allow": { "join": "The book never says how the smith got it back." }
```

| Key | On | Allows |
| --- | --- | --- |
| `era` | an event | a year outside its era |
| `place` | a visit | a place that its scene does not have |
| `people` | a visit | a traveller who is not in its scene |
| `join` | a change of owner | a start that is not where the last step ended |
| `parents` | a union or tie | a second set of birth parents, or a child who is his own ancestor |
| `told` | most records | [a place of its own](#where-a-thing-is-told), where the citations give the wrong one |
| `order` | an event or a visit | a step back in time: a clock that runs back, or a visit whose scene happens before the last one |
| `covers` | a milestone | a time outside that of the events it sums up |
| `where` | a milestone | a place of what it covers that its scene leaves out |
| `course` | a connection | a way in its words that is no bearing of the two places |
| `cites` | most records | more than six cited chapters of which the locator names fewer than half |

A reason has at least four words and fits one case. The checker refuses an `allow` that nothing needs, and one reason given to more than three records. The names and figures of the record do not count, so a pasted sentence stays one reason with another name in it. Exceptions are rare: under one rule at most five, or one in ten of the records that could have it. For `join` six in ten may, and for `cites` three in twenty. If you need more, the facts are wrong. The checker prints how many there are.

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
sheet: sheet_id chart name file archetype? tier?
    # tier: Four-tier canonical hierarchy: timeline (Tier 1, always first), atlas (Tier 2), relations (Tier 3), structure (Tier 4), plus transitional legacy canonical; speculative visuals are disallowed.
revision: date summary

citations.json: version sources
    # sources: Citation id to the text a sheet prints.

entities.json: version eras? houses entities unions relationships shared_names?
    # shared_names: Names that belong to more than one record. Looking one up by name throws.
era: id order? label dates note? kind? t0? t1? locator? refs? allow?
house: id name kind era_id? period? world? note locator refs allow?
entity: id name aliases? route_names? epithet? kind house_id? world era_id? era_order? era_span?
    generation? period? dates? role_summary physical_and_visual_motifs? fate? major? note? locator
    refs certainty? witness? forms? volume_states? told? allow?
    # route_names: Names of routes that follow this person.
    # witness: The person whose word is the only support.
    # forms: Names, masks and shapes the same one takes.
    # volume_states: What changes from volume to volume.
form: name kind context era_id? era_order? period? certainty witness? refs told? allow?
state: work_id note epithet? status? refs
union: id partner_ids child_ids? kind label? dates? note locator refs certainty? witness? told?
    allow?
relationship: id from_id to_id kind layer? label note locator refs certainty? witness? told? allow?
shared: name ids

geography.json: version theaters places connections bearings? regions named_features? named_roads?
    shared_names?
theater: id name climate? scale_clues? elevation_layers lighting_and_atmosphere?
    architectural_and_natural_motifs? note locator refs allow?
layer: id name relative_position description rank? time_rate?
place: id name aliases? theater_id also_theater_ids? layer_id? within_id? kind estimated
    visited_in_text major? real_geo? spatial_clues? material_and_architectural_description? note
    locator refs certainty? witness? told? allow?
    # within_id: The place this one is part of.
    # estimated: True when the text gives no firm position.
connection: id from_id to_id mode? directed break? duration_or_distance? elevation_transition?
    traveler_ids? note? locator? refs? certainty? witness? allow?
    # break: Why the text leaves this leg open.
    # note: Only what the visits do not say. It needs its own refs and locator.
bearing: id from_id to_id bearing? level? distance? unit? note? locator refs certainty? witness?
    allow?
    # to_id: Read as: to_id lies BEARING of from_id.
    # level: to_id is above or below from_id.
    # unit: The unit of distance, as the book has it. The two go together.
    # note: Only for a bearing that the book disputes: why this one stands, or falls.
region: id name theater_id place_ids note locator? refs? allow?
feature: id name kind theater_id note locator refs allow?
road: id name kind theater_id basis note locator? refs? allow?
    # basis: text: the book uses the name. real: a real road the book does not name. editor: a label made for the map.
shared: name ids

itineraries.json: version itineraries
itinerary: id work_id traveler_ids lead_id? group_id? group_label? certainty? name aliases? role
    major? time? note? refs? passes? visits
    # id: The volume, a slash, and a key.
    # lead_id: Whose journey it is when two travel.
    # group_id: Faction, company, or character-group entity id for per-character-group maps.
    # group_label: Plain name of the traveling group or faction when grouping routes across characters.
    # passes: Marked places where a traveller acts and the journey has no stop, each with its reason: a dream, a memory, the room where the tale is written down.
visit: id seq work_id? place_id theater_id? scene_id? label locator note refs links? break?
    certainty? witness? allow?
    # work_id: Only where another volume tells this visit.
    # theater_id: Only where a place lies in two theatres.
    # break: True when the way here is not told.

scenes.json: version scenes
scene: id work_id unit order story_order title place_id? place_ids? no_place? other_places?
    entity_ids? locator refs told? allow?
    # unit: A unit of that volume.
    # order: Place in the telling.
    # place_id: Where it mainly happens. Needed when place_ids has more than one.
    # no_place: Why the scene has no place on a map.
    # other_places: Places the text names that are not in geography.json.

chronology.json: version calendar_label? calendar_basis uncertainty_note travel_note? refs
    calendar_seams eras tracks spans events frame_interruptions links loops?
seam: id title description locator refs certainty? witness? allow?
era: id label dates kind t0 t1 summary? note? refs? clock?
    # clock: What a step of t means in this era. order: t only puts things one after another, and the distance between two of them says nothing.
track: id label sublabel? kind description?
span: id label t0 t1 kind track_id era_id? work_ids entity_ids? note locator refs allow? duration?
    # duration: How long it lasts, in the words of the book, or "not told". An era whose clock is order needs it, because the length of the bar says nothing there.
event: id scene_id name reading_order story_order calendar_date? t time_basis? era_id track_id kind
    work_ids people? major? note locator refs certainty? witness? told? allow? covers?
    # calendar_date: The date as the book gives it. Left out when it gives none; a chapter is no date.
    # t: Position on the story clock.
    # time_basis: How the event is timed. A told time follows a stated hour, an estimated time follows a clue such as sunset, and an interpolated time lies at an even step between two such observations.
    # covers: The finer events this one sums up. It stands among them on the clock, not before the first or after the last.
person: entity_id? label? role?
    # label: For someone who has no record.
    # role: present: on stage. subject: what the scene is about, but not there. teller: tells it later. descendant: only a descendant is there. mentioned: only named. voice: speaks from elsewhere, as by telephone. Left out, it means present.
frame: id work_id unit writing_venue voice? summary interrupts_event_id locator refs allow?
link: id from_id to_id kind label note work_ids locator refs allow? certainty? witness?
loops: closed root_event_ids loops
loop: id label kind closed event_ids link_ids note refs

structures.json: version custody_chains epistemic_threads hypotheses systems_and_motifs lenses?
    items links?
chain: id item_name category origin_locator final_state refs transitions
step: from to event scene_id? locator note refs certainty? witness? allow?
holder: id? place_id? label kind?
thread: id title kind planted_locator payoff_locator surface_claim textual_evidence refs certainty?
    witness?
hypothesis: id label group? default locator note refs allow?
system: id name category textual_mechanics material_and_emblem_description? note? hypothesis_ids?
    lens_ids? work_ids? locator refs allow?
lens: id label note? refs?
item: id name title? label? text? category scene_id? entity_ids? work_ids? lens_ids? hypothesis_ids?
    only_hypothesis_id? hide_hypothesis_id? highlight_hypothesis_id? custody_chain_ids? thread_ids?
    note locator refs certainty? witness? told? allow? ext?
    # entity_ids: Whose thing it is, or who it is about.
    # ext: The one open object: what only this group needs.
link: id from_id to_id kind name? label? note? lens_ids? hypothesis_ids? only_hypothesis_id?
    focus_item_id? work_ids? locator? refs certainty? witness? told? allow?

research.json: version layer summary? findings
finding: id kind title? note real_geo? refs

sheet.json: version sheet_id group title name subtitle? kind? former? kicker? author category
    companion? lead? brief reader_question idea? recommended_form tier? axes? plate? canon_only?
    character_groups? note sources scope books? tours? presets? modes? default_mode? actors?
    groupings? annotations? emblems? edge_lenses? node_kinds? all_estimated? key_labels?
    key_entries? headings? region_labels? feature_labels? axis_title? axis_marks? time_unit?
    calendar_title? edition_label? book_order? projections? default_projection? scale_label?
    scale_units? click_action? wording?
    # kind: One word for the tab, such as Family, where the way it is drawn says another.
    # former: The volumes before the sheet was drawn again, in their old order. Old shared links count on it.
    # idea: The one thing the sheet should teach, in a sentence.
    # axes: What the plate means as ground. Every map, plan and cutaway has it.
    # plate: The plan of a museum plate: what it is measured against, its base, its layers, what each depth of zoom adds, and the print. A sheet to standard 4 has it.
    # canon_only: When true (enforced unconditionally on standard-3 sheets), drawing engines filter to canonical facts only and omit hypotheses and epistemic threads.
    # character_groups: Per-character-group route collections shown on or split from the canonical map.
    # axis_title: What the ruler of a timeline measures, printed at rest: years, days of the journey, or the order of the story, not to scale.
scope: calendar_seam_ids? connection_ids? custody_chain_ids? detail_place_ids? entity_ids? era_ids?
    estimate_place_ids? event_ids? event_link_ids? frame_interruption_ids? house_ids? item_ids?
    place_ids? region_ids? relationship_ids? road_ids? settlement_place_ids? span_ids? system_ids?
    theater_ids? title_place_ids? track_ids? union_ids?
wording: volumes? tells?
    # volumes: By work id, the captions that this volume is the first to tell.
    # tells: By caption or printed name, the id of the event, stop, place, person or thing that it speaks of.
book: id? work_id title? unit? series? limits? file? routes?
route: itinerary_id name? aliases? major? time? note? refs?
tour: id? work_id? name role? kind? major? time? note refs? stops
stop: id? event_id? item_id? entity_id? heading? label? locator? note? refs? links?
preset: id label note? locator? refs? default? mode? projection? domain? fit_axes? lens_id?
    focus_id? entity_id? loop_id? band_id? edge_lens? direction? depth? era? era_mode? show_forms?
    readings? entity_ids? union_ids? relationship_ids? house_ids? era_ids? track_ids? event_ids?
    link_ids? item_ids?
mode: id label summary_title summary_text note refs
actor: id entity_id label kind? track_id?
    # id: The key used in addresses.
grouping: id label kind
annotation: id kind title text? note? entity_ids? locator? refs?
emblem: id system_id? name? heading? subheading note? locator? refs?
labelled: id text kind? lens_ids?
named: id label
mark: id? t label major? era_id? refs? locator?
    # refs: Where the book, or an event with these refs, gives this date. A ruler without them is an opinion.
character_group: id label entity_id? itinerary_ids note?
axes: across down says? why? insets?
    # across: The way that runs from left to right on the plate. none: left and right mean no direction, and why says so.
    # down: The way that lies downward: S on a map with north at the top, depth on a section.
    # says: The key in wording.captions of the line that tells the reader so at rest, such as section-line. A section and a plate without direction need it.
    # why: Why the plate has no direction.
inset: place_ids across down why?
    # place_ids: The places that stand in a frame or a corner of their own and are held only against one another.
plate: references base layers sets? depth print
    # references: Real plates of the same kind that hang beside this one when it is drawn and when it is judged.
    # base: The standard background: what is there before anything happens. All plates of one ground, building or clock share it.
    # layers: What a reader can lay over the base, one at a time or together. Nothing here is drawn at rest.
    # sets: Layers that tell something together, opened with one choice.
    # depth: What can be seen from across the room, at arm’s length and under the glass. Each step adds something true.
reference: title maker? year? url take
    # take: What this plate does that ours has to do as well, in words that can be checked by looking.
base: ids? shows basis scale?
    # ids: The files tools/generators/<group>/base/<id>.json it is computed from. Every plate of the atlas tier has one.
    # basis: Which sizes, heights and positions are measured, by whom, and which are estimated and from what.
    # scale: The scale of the drawing, or why it has none.
layer: id label note? itinerary_ids? event_ids? event_link_ids? track_ids? place_ids? entity_ids?
    relationship_ids? item_ids? system_ids?
    # id: The id of the overlay, where the layer is one.
layer_set: id label layer_ids note?
depth: from shows
    # from: The zoom at which it appears; the first is 1.
print: format set_id? engraved_key?
    # format: The paper the plate is composed for. It has to hold on the others too.
    # set_id: The set that is printed over the base. Without it the base hangs alone.
    # engraved_key: The plate explains its marks at every print size. Reserve the margin for the selected layers.
```
<!-- /records -->

After a change to a schema, run `node tools/check-sources.js --write-docs`.

## What is computed

These are never typed in, so they cannot go stale. All are in [`tools/kit/source.js`](../tools/kit/source.js).

| Call | Gives |
| --- | --- |
| `loadSourceGroup(group)` | Every file, with an index for each kind of record in `byId`. |
| `unitCoverage(g)` | For each chapter, which files cite it. |
| `sliceSource(g, { work_ids, canonicalOnly })` | The part of a group resting on those volumes; with `canonicalOnly: true`, strips archival non-visual layers (`epistemic_threads`, `hypotheses`) and non-canonical records (`inferred`, `disputed`, `false-belief`) for canonical visual sheets. |
| `groupItineraries(g, { work_ids, canonicalOnly })` | Groups itineraries by individual character (`byCharacter`) and by character group (`byGroup`, via `group_id` / `group_label`) for Tier 2 dynamic route layering. |
| `toldOf(g, record)` | `{ from, through }`: [where the book tells a record](#where-a-thing-is-told). |
| `sheetBooks(g, sheetId)`, `sheetTours(g, sheetId)` | The journeys and tours one sheet draws. |
| `sheetWords(g, sheetId)` | `say(key)` and `road(id)`: a sheet’s captions and road names. |
| `tagSheet(g, sheetId, docs)` | Puts ids, evidence and `told` on a finished sheet. [The fields](maps.md#keys-into-sources) are in the map specification. |

## Where a thing is told

`told` says where in the book a record is told: `{ "from": "black-sun-rising/ch03", "through": "crown-of-shadows/ch38" }`. It describes the book and hides nothing.

- A position is a volume, `crown-of-shadows`, or a unit of it, `crown-of-shadows/ch38`. The finest one that is known is written. Paragraph numbers stay in the private repository.
- `from` is the first place that tells the thing itself. For a secret identity, a disguise or the answer to a riddle, that is where the book discloses it.
- `through` is the last place the wording rests on. It is left out when it equals `from`.
- Positions follow the reading order: the `order` of the volumes in the manifest, then the order of their `units`. A single book has them too, by chapter.

`toldOf` works it out from `refs`, and nobody types it. The first unit cited is `from` and the last is `through`. A unit of the kind `glossary`, a list of names that may stand in front of a volume, is `from` only when the record cites nothing else. Outside research does not count, so a record without citations to the book has no `told`. A form with citations of its own has its own `told`, and a mask and the face under it can differ.

A record states its own `told` only where the citations give the wrong answer, and says why in `allow.told`. This is for a tie whose first chapter shows only the disguise:

```json
"told": { "from": "crown-of-shadows/ch38" },
"allow": { "told": "Chapter 5 shows the stranger, and only chapter 38 says who it is." }
```

On a finished sheet every person, tie, event, clickable mark and stop carries its `told`, and so do the names and captions of a map ([the fields](maps.md#keys-into-sources)). A caption takes the `from` of its record. Without a record it takes the volume that `wording.volumes` gives, and then it is only a volume. To ask for the state of the story at chapter N, compare N with these positions. Nothing else is needed.

### A reading position, later

The reader once had a control, “I have read up to…”, that hid later volumes. It was taken out, because it cut the pictures and nobody had written down what it should do. The code is at commit `53c4225f`, in `atlas/reader/progress.js`. Nothing in the reader uses `told` now. Whoever specifies such a feature will have to decide:

- **What it does.** Hiding things leaves holes in a picture. Showing the state of the story at a chapter may be better: who is alive, who holds what, how far each journey has come.
- **How fine it is.** The data goes by chapter, so a single novel can have it too.
- **What comes before its chapter.** A name, a disguise, a portrait and a painted part each need an answer. A form has its own `told`. A painted part names a journey or a volume (`belongs`) and has no position of its own.
- **Which sheets hold still.** A cutaway or a board may show one moment, or lose its meaning when parts are missing.
- **What older sheets do.** A sheet without sources knows only the volume, by `books[].title`.

## What the checker checks

- Every file fits its schema.
- Every reference leads to a record of the right kind. A new `_id` field that the checker has no rule for stops it.
- Ids are unique, and nothing lies inside itself.
- Every locator names chapters and pages the volume has, and shares a chapter with its `refs`.
- A page needs an edition with printed pages in the manifest. Without them, cite the chapter alone or a paragraph, as in `Ch. 3, ¶37`.
- Every scene, visit, event and frame cites its own volume. At least 95 in 100 chapters of each volume are cited.
- Story order and reading order are real orders. Volumes are read in the order their scenes are told.
- Time runs one way. On one track, `t` does not go back as the story goes on. The visits of a journey follow the story order of their scenes, and where they have no scenes, mostly the order of their chapters. A journey into the past is one step back and needs one reason.
- A record that cites more than six chapters names at least half of them in its locator. Whoever cites everything can never cite the wrong chapter.
- At most three records share a note, a scene title or an event name, also when only a number differs.
- Two bearings of the same two places do not contradict each other unless one of them is marked as doubtful, and none is given between a place and what lies inside it.
- Nobody is his own ancestor or has two sets of birth parents.
- An event lies in the years of its era. Its people are those of its scene.
- A visit is at a place of its scene, or at one inside or around it (`within_id`), and the traveller is in the scene.
- In a chain of owners, each step starts with whoever the last one ended with.
- `refs` reach as far as the locator does, to the volume at least, so that `told` is right. A record whose locator names a chapter cites a chapter.
- A `told` that a record states itself names places that exist, runs forward, says something the citations do not, and has a reason. The checker prints how many records have a `told` and what kind the others are.
- Every text on a sheet stands in the sources, whatever its key. Only keys that no reader sees are left out, and those are listed in the checker. A renderer may not type a name or a note, in any kind of quotes.
- A generator reads only the sources, never a finished sheet in `data/`. Running it again gives the bytes that are there.
- No file holds a local path, an ebook file name or a hash.

It warns when an event falls outside the life of someone who is there, since that may be a ghost. It prints how many things it looked at. If it looked at none, it fails.

It cannot know whether a note is true. `claims.py` does that, below. Whether the plates agree with the book and with one another is asked by `tools/check-ground.js`, `tools/check-clock.js` and `tools/check-journeys.js`.

## Where the facts come from

Nobody writes these files from memory. The books and everything close to them are in `$CORPUS`, which is private. A fact passes through three steps on its way here.

1. **Units.** One file for each chapter: `$CORPUS/units/<group>/<work>/<unit>.json`. A reader who saw only that chapter wrote down its people, places, scenes, moves and objects. Every row has `p`, the numbers of its paragraphs. The schema is `$CORPUS/schema/unit.schema.json`.
2. **The registry.** `$CORPUS/registry/<group>/` joins the units. It decides which names are one person and links scenes across chapters. Every row of every unit is kept, merged or set aside with a reason.
3. **These files.** Each record is written fresh, in plain words, with the cited paragraphs open. It keeps the chapter and the page. The paragraph numbers stay behind.

The way back is kept too. `$CORPUS/evidence/<group>.jsonl` gives the paragraphs behind each record, by the path of the record: `chronology/events/pf-abbot-gate`. So an id here should not change without a reason. `python3 $CORPUS/tools/claims.py extract --group <group>` lists every sentence a reader can open beside its paragraphs, for someone else to judge.

No row may get lost between steps 2 and 3. `$CORPUS/crosswalk/<group>.jsonl` says for each row of the registry which record here is its home, or why it has none. `python3 $CORPUS/tools/facts.py check --group <group> --work <volume>` fails while a row waits. The same tool stores new records with their evidence, so that many people can add to one file at once: `facts.py apply`. `$CORPUS/docs/facts-brief.md` explains the work.

The order of the volumes is decided in `$CORPUS/series/<group>.json`. The manifest repeats it, and `facts.py check` compares the two. It compares the chapters with the table of contents of the book too.

Units in the manifest carry the same names as units in `$CORPUS`. That is why the public checker can refuse a chapter that does not exist without seeing the book.

If a fact is missing, read the chapter again and add it to the unit first. Then bring it here.

## Sharing research across agents and visual engines

`sources/<group>/` is engine-agnostic and carries zero coordinates, colours, or rendering primitives. Any agent or visual engine can export a self-contained JSON bundle directly from the verified sources:

```sh
node tools/export-research.js --group coldfire --mode canonical --out .scratch/coldfire-canon.json
node tools/export-research.js --group coldfire --mode full --out .scratch/coldfire-full.json
```

- `--mode canonical` emits strictly non-speculative canon-tracking data (`geography`, `entities`, `scenes`, `itineraries`, `routes_by_character`, `routes_by_group`, `chronology`, `custody_chains`, `systems_and_motifs`, `items`) and four-tier canonical sheets (`timeline`, `atlas`, `relations`, `structure`), excluding `epistemic_threads`, `hypotheses`, and non-canonical certainty records.
- `--mode full` adds `archival_research` (`visual_admitted: false`: `epistemic_threads`, `hypotheses`, non-canonical claims, and `research.json`) as a strictly non-visual top-level archive so speculative records never enter visual sheets.

## Older groups

The first version of this format joined records by name. `tools/migrate-sources.js` turned it into this one. It needs a table of each volume’s units, made from `$CORPUS`, so it cannot run from this repository alone. No group still uses the first version.

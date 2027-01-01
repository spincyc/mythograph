const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const S = require("../tools/kit/source");
const { loadSchemas } = require("../tools/kit/schema");
const { checkSources, literals, makeLocatorReader, documentRecords, isValidCitation } = require("../tools/check-sources");

const ROOT = path.resolve(__dirname, "..");
const groups = Object.keys(S.loadRegistry().groups);

// ---- a private copy of one group, with one error planted -------------------------

const G = "coldfire";
const FIRST = "coldfire";
const CLOCK = "coldfire-timeline";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

function copy(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sources-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const entry = S.loadRegistry().groups[G];
  const at = { sourcesDir: path.join(dir, "sources"), dataDir: path.join(dir, "data"), generatorsDir: path.join(dir, "tools/generators") };
  fs.mkdirSync(at.generatorsDir, { recursive: true });
  fs.cpSync(path.join(ROOT, "sources", G), path.join(at.sourcesDir, G), { recursive: true });
  fs.writeFileSync(path.join(at.sourcesDir, "registry.json"), JSON.stringify({ version: 1, groups: { [G]: entry } }));
  for (const id of entry.sheets) fs.cpSync(path.join(ROOT, "data", id), path.join(at.dataDir, id), { recursive: true });
  for (const name of [`${G}.js`, G]) fs.cpSync(path.join(ROOT, "tools/generators", name), path.join(at.generatorsDir, name), { recursive: true });
  // The generators ask for these by relative path.
  for (const name of ["tools/kit", "engine", "atlas"]) fs.symlinkSync(path.join(ROOT, name), path.join(dir, name));
  const edit = (base) => (name, fn) => {
    const file = path.join(base, `${name}.json`);
    const doc = read(file);
    fn(doc);
    fs.writeFileSync(file, JSON.stringify(doc, null, 2) + "\n");
  };
  return { ...at, source: edit(path.join(at.sourcesDir, G)), sheet: edit(at.dataDir), check: (more) => checkSources({ ...at, group: G, generate: false, ...more }) };
}

const journey = (d) => d.itineraries[0].visits;
// A stop in a scene with one place and with company, told by an event, which stays such a stop whatever is corrected in the sources.
const HOME = path.join(ROOT, "sources", G);
const told = read(path.join(HOME, "chronology.json")).events, scenes = new Map(read(path.join(HOME, "scenes.json")).scenes.map((s) => [s.id, s]));
const [STOP, HERE, WHO] = read(path.join(HOME, "itineraries.json")).itineraries.flatMap((it) => it.visits.map((v) => [v, scenes.get(v.scene_id), it.traveler_ids[0]]))
  .find(([v, s, who]) => s?.place_ids?.length === 1 && s.place_ids[0] === v.place_id && !v.allow && !s.allow && s.entity_ids.length > 2 && s.entity_ids.includes(who) && told.some((e) => e.scene_id === s.id));
const ELSEWHERE = "mercia", OTHER = told.map((e) => scenes.get(e.scene_id)).find((s) => s && s.work_id !== HERE.work_id);
const stop = (d) => d.itineraries.flatMap((it) => it.visits).find((v) => v.id === STOP.id);
// A thing that goes from one named hand to the next.
const CHAIN = read(path.join(HOME, "structures.json")).custody_chains.find((one) => one.transitions.length > 2 && one.transitions.every((s) => s.from.id && s.to.id) && one.transitions[1].to.id === one.transitions[2].from.id);
const STRANGER = read(path.join(HOME, "entities.json")).entities.find((e) => !JSON.stringify(CHAIN).includes(e.id));
const typed = (c, code) => fs.appendFileSync(path.join(c.generatorsDir, G, "timeline.js"), `\n${code}\n`);
const turned = (list, key) => { const first = list[0][key]; list.forEach((r, i) => (r[key] = i + 1 < list.length ? list[i + 1][key] : first)); };
const crowned = (d) => d.unions.find((u) => u.child_ids?.length);

// What the review planted, and the words the checker must answer with.
/** Adds bearings between two places that do not lie inside each other. */
const bearings = (c, make) => c.source("geography", (d) => {
  const [a, b] = d.places.filter((p) => !p.within_id && p.refs && p.locator);
  d.bearings = make({ id: "brg-new", from_id: a.id, to_id: b.id, locator: a.locator, refs: a.refs }, b.id);
});

const testPlate = (layer, set) => ({
  references: ["Inlet", "Bay"].map(title => ({ title, url: "https://example.org/" + title, take: "Spacing of soundings." })),
  base: { shows: ["The harbour"], basis: "Measured from the survey." },
  layers: [{ id: "here", label: "Landing" }],
  sets: [{ id: "route", label: "Approach", layer_ids: [layer] }],
  depth: [{ from: 1, shows: "Coast" }, { from: 2, shows: "Soundings" }, { from: 4, shows: "Tides" }],
  print: { format: "A1", set_id: set },
});

test("a visit caption belongs to an itinerary used on this sheet", (t) => {
  const c = copy(t);
  const itineraries = read(path.join(HOME, "itineraries.json")).itineraries;
  let here, away;
  c.source(`sheets/${FIRST}`, (d) => {
    const routes = new Set(d.books.flatMap(b => b.routes.map(r => r.itinerary_id)));
    const visit = included => itineraries.find(it => routes.has(it.id) === included && it.visits.length).visits[0].id;
    here = visit(true);
    away = visit(false);
    d.wording ||= {};
    for (const key of ["labels", "visits"]) d.wording[key] = { [here]: "Arrival", [away]: "Departure" };
  });
  const errors = c.check().errors.join("\n");
  for (const key of ["labels", "visits"]) {
    assert.ok(errors.includes(`wording.${key} words ${away}, which is no record`), errors);
    assert.ok(!errors.includes(`wording.${key} words ${here},`), errors);
  }
});

const PLANTED = [
  ["a set pointing outside its plate", (c) => c.source(`sheets/${FIRST}`, (d) => {
    d.plate = testPlate("elsewhere", "route");
  }), /"elsewhere", which is not in plate_layers/],
  ["a print pointing outside its plate", (c) => c.source(`sheets/${FIRST}`, (d) => {
    d.plate = testPlate("here", "missing");
  }), /"missing", which is not in plate_sets/],
  ["a citation that does not exist", (c) => c.source("entities", (d) => (d.entities[0].refs = ["nope"])), /"nope", which is not in citations/],
  ["a sheet shows an unknown place", (c) => c.source(`sheets/${FIRST}`, (d) => d.scope.place_ids.push("nope")), /"nope", which is not in places/],
  ["a coordinate on a place", (c) => c.source("geography", (d) => (d.places[0].x = 12)), /forbidden visual key "x"/],
  ["a colour in a field", (c) => c.source("geography", (d) => (d.places[0].tone = "#aa3322")), /hex color/],
  ["a visit to no place", (c) => c.source("itineraries", (d) => (journey(d)[0].place_id = "atlantis")), /unknown places "atlantis"/],
  ["a visit that names its place", (c) => c.source("itineraries", (d) => (journey(d)[0].place = "Atlantis")), /place is not a field/],
  ["a way from no place", (c) => c.source("geography", (d) => (d.connections[0].from_id = "atlantis")), /unknown places "atlantis"/],
  ["a place in no theatre", (c) => c.source("geography", (d) => (d.places[0].theater_id = "nowhere")), /"nowhere", which is not in theaters/],
  ["a place inside itself", (c) => c.source("geography", (d) => (d.places[0].within_id = d.places[0].id)), /leads back to/],
  ["two places inside each other", (c) => c.source("geography", (d) => ([d.places[0].within_id, d.places[1].within_id] = [d.places[1].id, d.places[0].id])), /leads back to/],
  ["a region with an unknown place", (c) => c.source("geography", (d) => d.regions[0].place_ids.push("nope")), /"nope", which is not in places/],
  ["a journey by nobody", (c) => c.source("itineraries", (d) => (d.itineraries[0].traveler_ids = ["nobody"])), /"nobody", which is not in entities/],
  ["a person of no house", (c) => c.source("entities", (d) => (d.entities[0].house_id = "nohouse")), /"nohouse", which is not in houses/],
  ["a tie to nobody", (c) => c.source("entities", (d) => (d.relationships[0].to_id = "nobody")), /"nobody", which is not in entities/],
  ["a marriage to nobody", (c) => c.source("entities", (d) => (d.unions[0].partner_ids[0] = "nobody")), /"nobody", which is not in entities/],
  ["an event on no track", (c) => c.source("chronology", (d) => (d.events[0].track_id = "notrack")), /"notrack", which is not in tracks/],
  ["an event in no era", (c) => c.source("chronology", (d) => (d.events[0].era_id = "noera")), /"noera", which is not in eras/],
  ["an event of an unknown kind", (c) => c.source("chronology", (d) => (d.events[0].kind = "picnic")), /an event cannot be "picnic"/],
  ["an event with a stranger", (c) => c.source("chronology", (d) => (d.events[0].people = [{ entity_id: "nobody" }])), /"nobody", which is not in entities/],
  ["an event of another book", (c) => c.source("chronology", (d) => (d.events[0].work_ids = ["war-and-peace"])), /unknown volumes "war-and-peace"/],
  ["an event named by title", (c) => c.source("chronology", (d) => (d.events[0].books = ["War and Peace"])), /books is not a field/],
  ["a link to no event", (c) => c.source("chronology", (d) => (d.links[0].to_id = "noevent")), /"noevent", which is not in events/],
  ["a frame in a unit that is not there", (c) => c.source("chronology", (d) => (d.frame_interruptions[0].unit = "u999")), /do not cite its unit u999/],
  ["a frame that interrupts nothing", (c) => c.source("chronology", (d) => (d.frame_interruptions[0].interrupts_event_id = "noevent")), /"noevent", which is not in events/],
  ["a link to no item", (c) => c.source("structures", (d) => (d.links[0].to_id = "noitem")), /"noitem", which is not in items/],
  ["an item under no reading", (c) => c.source("structures", (d) => (d.items[0].hypothesis_ids = ["nohyp"])), /"nohyp", which is not in hypotheses/],
  ["an owner without a record", (c) => c.source("structures", (d) => (d.custody_chains[0].transitions[0].from = { id: "nobody", label: "Nobody" })), /"nobody", which is not in entities/],
  ["an owner who is only a name", (c) => c.source("structures", (d) => (d.custody_chains[0].transitions[0].from = { label: "Somebody" })), /fits none of/],
  ["a link to no sheet", (c) => c.source("itineraries", (d) => (journey(d)[0].links = [{ label: "x", hash: "#nosheet?event=nope" }])), /leads to no sheet/],
  ["a link to a missing event", (c) => c.source("itineraries", (d) => (journey(d)[0].links = [{ label: "x", hash: `#${CLOCK}?event=nope` }])), /leads to no event/],
  ["two visits with one id", (c) => c.source("itineraries", (d) => { journey(d)[1].id = journey(d)[0].id; journey(d)[1].place_id = journey(d)[0].place_id; }), /is used twice/],
  ["two ways with one id", (c) => c.source("geography", (d) => (d.connections[1].id = d.connections[0].id)), /is used twice/],
  ["two ties with one id", (c) => c.source("entities", (d) => (d.relationships[1].id = d.relationships[0].id)), /is used twice/],
  ["two places with one name", (c) => c.source("geography", (d) => (d.places[1].name = d.places[0].name)), /rename one or list it in shared_names/],
  ["a chapter that is not in the book", (c) => c.source("itineraries", (d) => (journey(d)[0].locator = "Ch. 999, pp. 9000–9001")), /Ch\. 999 is not in/],
  ["a page of another chapter", (c) => { c.source("manifest", (d) => d.volumes.forEach((v) => (v.units[0].pages = [1, 9]))); c.source("itineraries", (d) => (journey(d)[0].locator = "Ch. 1, p. 200")); }, /page 200 is not in Ch\. 1/],
  ["a page of an edition without printed pages", (c) => c.source("itineraries", (d) => (journey(d)[0].locator = "Ch. 1, p. 20")), /page 20 cannot be checked/],
  ["a visit that cites another book", (c) => c.source("itineraries", (d) => (journey(d)[0].refs = [d.itineraries.at(-1).visits.at(-1).refs[0]])), /name different units|cites nothing in/],
  ["one story order for every scene", (c) => { for (const [file, list] of [["scenes", "scenes"], ["chronology", "events"]]) c.source(file, (d) => d[list].forEach((e) => (e.story_order = 1))); }, /share story_order 1/],
  ["an event out of step with its scene", (c) => c.source("chronology", (d) => (d.events[0].story_order += 50)), /differs from its scene/],
  ["coverage typed in", (c) => c.source("citations", (d) => (d.unit_coverage = { u1: { covered: true } })), /unit_coverage is not a field/],
  ["chapters nobody cites", (c) => { const extra = Array.from({ length: 9 }, (_, i) => `extra-${i}`); c.source("citations", (d) => { const [first] = Object.values(d.sources); extra.forEach((id) => (d.sources[id] = `${first} ${id}`)); }); c.source("manifest", (d) => extra.forEach((id) => d.volumes[0].units.push({ unit: id, label: `Extra ${id}`, title: "Extra", cite_id: id }))); }, /records cite 24 of 33 units/],
  ["all units but one gone", (c) => c.source("manifest", (d) => (d.volumes[0].units = d.volumes[0].units.slice(0, 1))), /is not in/],
  ["a volume without units", (c) => c.source("manifest", (d) => (d.volumes[0].units = [])), /is not in/],
  ["unlisted coordinates", (c) => c.source("geography", (d) => Object.assign(d.places[0], { cx: 12, coords: [12, 30] })), /cx is not a field/],
  ["unlisted colours", (c) => c.source("geography", (d) => Object.assign(d.places[0], { ink: "rebeccapurple", tone: "oklch(60% .1 30)" })), /ink is not a field/],
  ["a polyline", (c) => c.source("geography", (d) => (d.places[0].outline = "120,40 180,60 220,95")), /outline is not a field/],
  ["a misspelled field", (c) => c.source("entities", (d) => (d.relationships[0].locater = "Ch. 1")), /locater is not a field/],
  ["a tie without evidence", (c) => c.source("entities", (d) => { for (const key of ["refs", "locator", "note"]) delete d.relationships[0][key]; }), /lacks/],
  ["a note on a way without evidence", (c) => c.source("geography", (d) => { const way = d.connections.find((w) => w.note); delete way.refs; delete way.locator; }), /a note needs a locator and refs/],
  ["a way nobody takes and nobody explains", (c) => c.source("geography", (d) => d.connections.push({ id: "new", from_id: d.places[0].id, to_id: d.places.at(-1).id, directed: false })), /no journey takes this way/],
  ["one empty sentence for many ways", (c) => c.source("geography", (d) => { const name = new Map(d.places.map((p) => [p.id, p.name])); d.connections.slice(0, 5).forEach((w) => Object.assign(w, { note: `A road from ${name.get(w.from_id)} to ${name.get(w.to_id)}.`, locator: "NB Ch. 1", refs: ["nb-ch01"] })); }), /leave the note out/],
  ["a scene without a place or a reason", (c) => c.source("scenes", (d) => { const s = d.scenes.find((one) => one.place_ids); delete s.place_ids; }), /names no place/],
  ["a local path", (c) => c.source("entities", (d) => (d.entities[0].note = "Read from /home/someone/books.")), /a local path/],
  ["an ebook file name", (c) => c.source("entities", (d) => (d.entities[0].note = "Read from night-born.epub.")), /an ebook file name/],
  ["new words hidden in a measured drawing", (c) => c.sheet(`${FIRST}/geography`, (d) => {
    d.engraving = [{ role: "leader", d: "M10 20L60 75" }, { text: "80 ft" }, { text: "A lighthouse called Friday" }];
  }), /prints "A lighthouse called Friday"/],
  ["a sheet that prints a new fact", (c) => c.sheet(`${CLOCK}/geography`, (d) => Object.assign(d.events[0], { note: "A fact found nowhere in sources.", name: "Invented event name" })), /prints "Invented event name"/],
  ["a new place on a map", (c) => c.sheet(`${FIRST}/places`, (d) => (d.settlements.Atlantis = { at: [1, 1] })), /draws "Atlantis"/],
  ["a new place the sheet file allows", (c) => { c.sheet(`${FIRST}/places`, (d) => (d.settlements.Atlantis = { at: [1, 1] })); c.source(`sheets/${FIRST}`, (d) => (d.scope.place_names = ["Atlantis"])); }, /place_names is not a field/],
  ["a new road on the terrain", (c) => c.sheet(`${FIRST}/land`, (d) => (d.roads[0].name = "Highway of Atlantis")), /prints "Highway of Atlantis"/],
  ["a fact typed into a renderer", (c) => fs.appendFileSync(path.join(c.generatorsDir, G, "timeline.js"), '\nconst NOTE = { name: "Duel at Dawn", note: "The hero dies at dawn beside the northern gate." };\n'), /types "Duel at Dawn"/],
  ["a renderer that never loads sources", (c) => fs.writeFileSync(path.join(c.generatorsDir, G, "extra.js"), "module.exports = { places: {} };\n"), /extra\.js: never loads sources/],
  ["a son who is his father's father", (c) => c.source("entities", (d) => { const u = crowned(d); d.relationships.push({ ...d.relationships[0], id: "new", from_id: u.child_ids[0], to_id: u.partner_ids[0], kind: "biological" }); }), /is both ancestor and descendant of/],
  ["a second set of birth parents", (c) => c.source("entities", (d) => { const u = crowned(d); d.unions.push({ ...u, id: "new", partner_ids: d.unions.find((one) => one !== u).partner_ids }); }), /is already the child of/],
  ["a third birth parent", (c) => c.source("entities", (d) => { const u = crowned(d); const [from] = d.entities.map((e) => e.id).filter((id) => ![...u.partner_ids, ...u.child_ids].includes(id)); d.relationships.push({ ...d.relationships[0], id: "new", from_id: from, to_id: u.child_ids[0], kind: "biological" }); }), /already has the birth parents/],
  ["an event outside its era", (c) => c.source("chronology", (d) => (d.events[0].t += 5000)), /outside its era/],
  ["an event given another era", (c) => c.source("chronology", (d) => (d.events[0].era_id = d.eras.at(-1).id)), /outside its era/],
  ["a visit at a place its scene does not have", (c) => c.source("itineraries", (d) => (stop(d).place_id = ELSEWHERE)), new RegExp(`is at ${ELSEWHERE}, but the scene ${HERE.id} is at`)],
  ["a visit given another scene", (c) => c.source("itineraries", (d) => (stop(d).scene_id = OTHER.id)), new RegExp(`cites no unit of its scene ${OTHER.id}`)],
  ["a traveller missing from the scene", (c) => { c.source("scenes", (d) => { const s = d.scenes.find((one) => one.id === HERE.id); s.entity_ids = s.entity_ids.filter((id) => id !== WHO); }); c.source("chronology", (d) => { for (const e of d.events) if (e.scene_id === HERE.id) e.people = e.people.filter((p) => p.entity_id !== WHO); }); }, new RegExp(`${WHO} is not in the scene ${HERE.id}`)],
  ["the places of all scenes moved on by one", (c) => c.source("scenes", (d) => { const own = d.scenes.filter((s) => s.place_ids); turned(own, "place_ids"); own.forEach((s) => (s.place_id = s.place_ids[0])); }), /but the scene \S+ is at/],
  ["the people of all scenes moved on by one", (c) => c.source("scenes", (d) => turned(d.scenes.filter((s) => s.entity_ids), "entity_ids")), /is present, but not in the scene/],
  ["someone only mentioned who stands in the scene", (c) => c.source("chronology", (d) => (d.events[0].people[0].role = "mentioned")), /is only mentioned, but the scene/],
  ["a person of the scene the event leaves out", (c) => c.source("chronology", (d) => d.events[0].people.shift()), /leaves out/],
  ["a scene of two places without a main one", (c) => c.source("scenes", (d) => delete d.scenes.find((s) => s.place_ids?.length > 1).place_id), /does not say which is the main one/],
  ["a main place the scene does not have", (c) => c.source("scenes", (d) => (d.scenes.find((s) => s.place_ids?.length === 1).place_id = "mercia")), /its main place mercia is not in place_ids/],
  ["custody told backwards", (c) => c.source("structures", (d) => d.custody_chains.forEach((chain) => chain.transitions.reverse())), /starts with .* but step \d ended with/],
  ["a holder nobody passed the thing to", (c) => c.source("structures", (d) => (d.custody_chains.find((one) => one.id === CHAIN.id).transitions[2].from = { id: STRANGER.id, label: STRANGER.name })), /step 3 starts with "[^"]+", but step 2 ended with "[^"]+"/],
  ["the reading order turned round", (c) => c.source("manifest", (d) => { const n = d.volumes.length + 1; d.volumes.forEach((v) => (v.order = n - v.order)); }), /is read before .* but its scenes are told after/],
  ["evidence from a volume after the record is shown", (c) => c.source("entities", (d) => { const r = d.relationships.find((one) => one.id === "rel-25"); r.refs = r.refs.slice(0, 1); }), /names Crown of Shadows, and refs do not reach it/],
  ["a record told in a chapter that is not there", (c) => c.source("entities", (d) => Object.assign(d.relationships[0], { told: { from: "crown-of-shadows/ch999" }, allow: { told: "The mask falls only at the river, late in the book." } })), /told\.from is "crown-of-shadows\/ch999", which is no volume or unit/],
  ["a record told from its end to its beginning", (c) => c.source("entities", (d) => Object.assign(d.relationships[0], { told: { from: "crown-of-shadows/ch38", through: "black-sun-rising" }, allow: { told: "The mask falls only at the river, late in the book." } })), /told runs from crown-of-shadows\/ch38 back to black-sun-rising/],
  ["a record that states where it is told and not why", (c) => c.source("entities", (d) => (d.relationships[0].told = { from: "crown-of-shadows/ch38" })), /states where it is told, and its citations say .*allow\.told/],
  ["a record that states what its citations say", (c) => c.source("entities", (d) => { const r = d.relationships.find((one) => one.refs.length === 1); r.told = S.toldOf(S.loadSourceGroup(G), r); r.allow = { told: "The mask falls only at the river, late in the book." }; }), /told says no more than the citations do/],
  ["a record of the book that cites only research", (c) => { c.source("citations", (d) => (d.sources.talk = "A. Reader, “A talk”, Some Journal 3 (2001), 4–9")); c.source("structures", (d) => (d.items.find((one) => one.locator).refs = ["talk"])); }, /names a part of the book, and refs do not cite it, so nothing says where it is told/],
  ["an exception nobody needs", (c) => c.source("chronology", (d) => (d.events[0].allow = { era: "The year is counted from another start here." })), /allow\.era excuses nothing/],
  ["an exception that says nothing", (c) => c.source("chronology", (d) => Object.assign(d.events[0], { t: 9999, allow: { era: "It is so." } })), /is no reason/],
  ["one reason pasted onto many records", (c) => c.source("chronology", (d) => d.events.slice(0, 5).forEach((e) => Object.assign(e, { t: 9999, allow: { era: "The year is counted from another start here." } }))), /5 records give the one reason/],
  ["one reason with each record's own name in it", (c) => c.source("chronology", (d) => d.events.forEach((e) => { e.era_id = d.eras.find((era) => e.t < era.t0 || e.t > era.t1).id; e.allow = { era: `${e.name} lies outside its era on purpose.` }; })), /records give the one reason/],
  ["a different reason for every event", (c) => c.source("chronology", (d) => { const words = "red blue green black white grey brown pink gold rose".split(" "); d.events.forEach((e, i) => { e.era_id = d.eras.find((era) => e.t < era.t0 || e.t > era.t1).id; e.allow = { era: `The ${words[i % 8]} clock of ${words[(i >> 3) % 8]} sand of ${words[i >> 6]} runs otherwise here.` }; }); }), /events break the rule era with a reason, and \d+ may/],
  ["people who cite every chapter", (c) => c.source("entities", (d) => { const all = read(path.join(c.sourcesDir, G, "manifest.json")).volumes.flatMap((v) => v.units.map((u) => u.cite_id)); d.entities.forEach((e) => (e.refs = [...new Set([...e.refs, ...all])])); }), /cites 170 units, and its locator .* names \d+ of them/],
  ["every journey told from its end", (c) => c.source("itineraries", (d) => d.itineraries.forEach((it) => { it.visits.reverse(); it.visits.forEach((v, i) => (v.seq = i + 1)); })), /is after \S+, but its scene \S+ happens before/],
  ["a journey without scenes told from its end", (c) => c.source("itineraries", (d) => { const it = d.itineraries.reduce((a, b) => (b.visits.length > a.visits.length ? b : a)); it.visits.reverse(); it.visits.forEach((v, i) => { v.seq = i + 1; delete v.scene_id; }); }), /as most of this journey does/],
  ["the clock turned round inside each era", (c) => c.source("chronology", (d) => { for (const era of d.eras) { const own = d.events.filter((e) => e.era_id === era.id), t = own.map((e) => e.t).reverse(); own.forEach((e, i) => (e.t = t[i])); } }), /but the story has it after/],
  ["the story turned round", (c) => { const n = read(path.join(c.sourcesDir, G, "scenes.json")).scenes.length + 1; for (const [file, list] of [["scenes", "scenes"], ["chronology", "events"]]) c.source(file, (d) => d[list].forEach((s) => (s.story_order = n - s.story_order))); }, /but the story has it after/],
  ["scenes that are only counted", (c) => c.source("scenes", (d) => d.scenes.forEach((s, i) => (s.title = `Scene ${i + 1}`))), /records share the title "Scene 1"/],
  ["one note for every visit", (c) => c.source("itineraries", (d) => d.itineraries.forEach((it) => it.visits.forEach((v) => (v.note = "He is here.")))), /records share the note "He is here\."/],
  ["a position hidden in ext", (c) => c.source("structures", (d) => ((d.items ||= []).push({ id: "new", name: "New", category: "x", ext: { pos: "120,40" } }))), /ext\.pos contains a position/],
  ["a colour hidden in ext", (c) => c.source("structures", (d) => ((d.items ||= []).push({ id: "new", name: "New", category: "x", ext: { hue: "rebeccapurple" } }))), /ext\.hue contains a colour/],
  ["a false author on a sheet", (c) => c.sheet(`${FIRST}/map`, (d) => (d.author = "Jane Nobody")), /prints "Jane Nobody"/],
  ["an invented name on a sheet", (c) => c.sheet(`${CLOCK}/geography`, (d) => (d.events[0].name = "The Lord of Nowhere")), /prints "The Lord of Nowhere"/],
  ["a fact under a key nobody has met", (c) => c.sheet(`${CLOCK}/geography`, (d) => (d.events[0].rumour = "He never died at all.")), /prints "He never died at all\."/],
  ["a country nobody named on a map", (c) => c.sheet(`${FIRST}/places`, (d) => (d.titles.LEMURIA = { at: [1, 1], kind: "polity" })), /draws "LEMURIA", which is no place or region/],
  ["a fact in single quotes", (c) => typed(c, "const NOTE = { name: 'Duel at Dawn' };"), /types "Duel at Dawn"/],
  ["a fact in a template", (c) => typed(c, "const NOTE = (who) => ({ text: `${who} dies at dawn beside the northern gate` });"), /types " dies at dawn beside the northern gate"/],
  ["a renderer that loads a finished sheet", (c) => typed(c, `const old = () => require("../../../data/${CLOCK}/geography.json");`), /a finished sheet; facts come from sources/],
  ["two bearings that say the opposite", (c) => bearings(c, (one, two) => [{ ...one, bearing: "S" }, { ...one, id: "again", from_id: two, to_id: one.from_id, bearing: "SE" }]), /again: says the opposite of brg-new/],
  ["a bearing that falls and does not say why", (c) => bearings(c, (one) => [{ ...one, bearing: "S", certainty: "disputed" }]), /is disputed and has no note/],
  ["a distance in no measure", (c) => bearings(c, (one) => [{ ...one, distance: 12 }]), /a distance and its unit go together/],
  ["a bearing to nowhere", (c) => bearings(c, (one) => [{ ...one, bearing: "S", to_id: "atlantis" }]), /"atlantis", which is not in places/],
  ["a milestone that covers no event", (c) => c.source("chronology", (d) => (d.events[0].covers = ["nope"])), /"nope", which is not in events/],
  ["a missing sheet", (c) => fs.rmSync(path.join(c.dataDir, CLOCK), { recursive: true }), /the sheet is missing/],
];

for (const [name, plant, answer] of PLANTED) {
  test(`check-sources catches ${name}`, (t) => {
    const c = copy(t);
    plant(c);
    const report = c.check();
    assert.equal(report.ok, false);
    assert.match(report.errors.join("\n"), answer);
  });
}

test("the untouched copy passes, and its generator writes the same bytes", (t) => {
  const c = copy(t);
  const report = c.check({ generate: true });
  assert.deepEqual(report.errors, []);
  for (const [what, n] of Object.entries(report.results[0].counts)) assert.ok(n > 0, `${what} is ${n}`);
});

test("a sheet edited by hand, even with words from sources, differs from its generator", (t) => {
  const c = copy(t);
  c.sheet(`${CLOCK}/geography`, (d) => ([d.events[0].note, d.events[1].note] = [d.events[1].note, d.events[0].note]));
  assert.deepEqual(c.check().errors, []);
  assert.match(c.check({ generate: true }).errors.join("\n"), /geography\.json: differs from what the generator writes/);
});

test("a generator that reads its own last output fails", (t) => {
  for (const read of [`require("node:fs").readFileSync(require("node:path").join(process.env.HERE, "map.json"))`, `require(process.env.HERE + "/map.json")`]) {
    const c = copy(t);
    process.env.HERE = path.join(c.dataDir, CLOCK);
    t.after(() => delete process.env.HERE);
    typed(c, read + ";");
    assert.match(c.check({ generate: true }).errors.join("\n"), /the generator reads .*map\.json, a finished sheet/);
  }
});

test("an honest exception with a reason passes, and a room stands for its house", (t) => {
  const c = copy(t);
  c.source("chronology", (d) => Object.assign(d.events[0], { t: -9999, allow: { era: "The ship counts its own years, and nobody on Erna shares them." } }));
  c.source("geography", (d) => d.places.push({ ...d.places.find((p) => p.id === HERE.place_id), id: "room-of-the-stop", name: "The Room of the Stop", aliases: [], within_id: HERE.place_id }));
  c.source("itineraries", (d) => (stop(d).place_id = "room-of-the-stop"));
  assert.deepEqual(c.check().errors.filter((e) => /allow|outside its era/.test(e) || e.includes(HERE.id)), []);
});

test("a step back in time, a full citation list and a few such reasons are honest when they are explained", (t) => {
  const c = copy(t);
  const all = read(path.join(c.sourcesDir, G, "manifest.json")).volumes[0].units.map((u) => u.cite_id).slice(0, 12);
  c.source("entities", (d) => { const e = d.entities.find((one) => one.id === "damien-vryce"); e.refs = [...new Set([...e.refs, ...all])]; e.locator = "Black Sun Rising, Ch. 1"; });
  const cites = () => c.check().errors.filter((e) => /damien-vryce: cites/.test(e)).length;
  const before = cites();
  c.source("entities", (d) => (d.entities.find((one) => one.id === "damien-vryce").allow = { cites: "He is on nearly every page of the first volume." }));
  assert.deepEqual([before, cites()], [1, 0]);
  const registry = S.loadRegistry().groups;
  assert.ok(Object.values(registry).length > 0);
  for (const [group, entry] of Object.entries(registry)) {
    assert.deepEqual(checkSources({ group, generate: false, facts: entry.status === "pending" }).errors.filter((e) => /\ballow\b|break the rule|share the/.test(e)), [], group);
  }
});

test("a missing book keeps its number and supplies no chapters", (t) => {
  const c = copy(t);
  c.source("manifest", (d) => {
    const n = d.volumes.length + 1;
    d.volumes.push({ work_id: "absent", title: "Absent", author: "A. Author", edition: "First", order: n, story_order: n, locator_mode: "unavailable", units: [] });
  });
  assert.deepEqual(c.check({ facts: true }).errors, []);
  assert.match(c.check({ facts: true, work: "absent" }).errors.join("\n"), /this volume is unavailable/);
  c.source("manifest", (d) => (d.volumes.at(-1).locator_mode = "chapter"));
  assert.match(c.check({ facts: true }).errors.join("\n"), /absent: records cite 0 of 0 units/);
  c.source("manifest", (d) => (d.volumes[0].locator_mode = "unavailable"));
  assert.match(c.check({ facts: true }).errors.join("\n"), /an unavailable volume cannot list units/);
  c.source("manifest", (d) => d.volumes.forEach((v) => (v.locator_mode = "unavailable")));
  assert.match(c.check({ facts: true }).errors.join("\n"), /no available volume/);
});

test("before there are sheets the facts are checked alone, and one volume at a time", (t) => {
  const c = copy(t);
  fs.rmSync(c.dataDir, { recursive: true });
  fs.rmSync(c.generatorsDir, { recursive: true });
  assert.deepEqual(c.check({ facts: true }).errors, []);
  c.source("manifest", (d) => { const v = d.volumes.find((one) => one.work_id === "dominion"); for (let i = 0; i < 40; i++) v.units.push({ ...v.units[0], unit: `extra-${i}`, label: `Extra ${i}`, cite_id: `extra-${i}` }); });
  c.source("citations", (d) => { for (let i = 0; i < 40; i++) d.sources[`extra-${i}`] = `${Object.values(d.sources)[0]} ${i}`; });
  assert.match(c.check({ facts: true }).errors.join("\n"), /dominion: records cite \d+ of \d+ units/);
  assert.deepEqual(c.check({ facts: true, work: "crown-of-shadows" }).errors, []);
  assert.match(c.check({ facts: true, work: "nowhere" }).errors.join("\n"), /has no volume nowhere/);
});

test("the strings of a renderer are read whatever their quotes, and code is not", () => {
  const said = (code) => literals(code).map((one) => one.text).filter(Boolean);
  assert.deepEqual(said(`a("one", 'two "x"', \`three \${b("four")} five\`); // "no"\n/* 'no' */`), ["one", 'two "x"', "three ", "four", " five"]);
  assert.deepEqual(said(`x.replace(/["'\`]/g, "six"); y = a / b; z = "se\\u0076en";`), ["six", "seven"]);
  assert.deepEqual(literals("fail(`bad ${x} here`)").map((one) => one.calls.at(-1)), ["fail", "fail"]);
  assert.equal(literals("({ note: 'dies' })").find((one) => one.text).key, "note");
});

test("a check that looked at nothing fails", (t) => {
  const c = copy(t);
  fs.writeFileSync(path.join(c.sourcesDir, "registry.json"), JSON.stringify({ version: 1, groups: {} }));
  assert.match(checkSources({ sourcesDir: c.sourcesDir, generate: false }).errors.join(), /no group was checked/);
});

test("an event in a year its people did not live warns", (t) => {
  const c = copy(t);
  c.source("entities", (d) => (d.entities.find((e) => e.id === "damien-vryce").dates = "1200–1250"));
  c.source("chronology", (d) => { const e = d.events.find((one) => one.people?.some((p) => p.entity_id === "damien-vryce" && !p.role)); e.calendar_date = "Year 1900 A.S."; });
  assert.match(c.check().warnings.join("\n"), /lived 1200–1250; is the role right/);
});

// ---- the schemas -----------------------------------------------------------------

test("course, where and covers each take an explanation in the closed source schema", () => {
  const validate = loadSchemas(path.join(ROOT, "sources/schema"));
  for (const [file, rows, name] of [["geography", "connections", "course"], ["chronology", "events", "where"], ["chronology", "events", "covers"]]) {
    const source = read(path.join(HOME, file + ".json"));
    const row = source[rows][0];
    row.allow = { [name]: "The chapter records the turn after the crossing." };
    assert.deepEqual(validate(file, source), []);
    row.allow[name] = "";
    assert.ok(validate(file, source).length);
    row.allow = { [name + "s"]: "A misspelling" };
    assert.ok(validate(file, source).length);
  }
});

test("every object in the schemas is closed, except ext", () => {
  const dir = path.join(ROOT, "sources/schema");
  const open = [];
  const visit = (node, at) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "object" && node.additionalProperties === undefined) open.push(at);
    for (const [key, value] of Object.entries(node)) visit(value, `${at}/${key}`);
  };
  for (const file of fs.readdirSync(dir)) visit(read(path.join(dir, file)), file);
  assert.deepEqual(open, ["structures.schema.json/$defs/item/properties/ext"]);
});

test("the schema checker reports each problem with its path and refuses unknown keywords", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "schema-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const put = (name, schema) => fs.writeFileSync(path.join(dir, `${name}.schema.json`), JSON.stringify(schema));
  put("base", { $defs: { id: { type: "string", pattern: "^[a-z]+$" } } });
  put("list", {
    type: "object", required: ["items"], additionalProperties: false,
    properties: { items: { type: "array", minItems: 1, uniqueItems: true, items: { $ref: "base.schema.json#/$defs/id" } }, n: { type: "integer", minimum: 1 }, kind: { enum: ["a", "b"] }, one: { anyOf: [{ required: ["x"] }, { required: ["y"] }] } },
  });
  put("odd", { type: "object", patternProperties: {} });
  const validate = loadSchemas(dir);
  assert.deepEqual(validate("list", { items: ["a", "b"], n: 2, kind: "a", one: { y: 1 } }), []);
  assert.deepEqual(validate("list", { items: ["a", "A", "a"], n: 0.5, kind: "c", extra: 1, one: {} }).length, 7);
  assert.match(validate("list", {})[0], /^\$ lacks items$/);
  assert.match(validate("list", { items: ["ok", "NO"] })[0], /^\$\.items\[1\] "NO" does not match/);
  assert.throws(() => validate("odd", {}), /does not know the keyword patternProperties/);
});

test("docs/sources.md lists the records as the schemas have them", () => {
  const text = fs.readFileSync(path.join(ROOT, "docs/sources.md"), "utf8");
  assert.equal(documentRecords(text), text, "run node tools/check-sources.js --write-docs");
  assert.match(text, /^scene: id work_id unit/m);
});

// ---- the loader ------------------------------------------------------------------

const tiny = () => ({
  group: "tiny",
  manifest: { volumes: [
    { work_id: "one", title: "First Book", order: 1, story_order: 2, short_names: ["B1"], units: [{ unit: "c1", label: "Ch. 1", title: "Chapter 1", cite_id: "one-1", pages: [1, 9] }, { unit: "c2", label: "Ch. 2", title: "Chapter 2", cite_id: "one-2", pages: [11, 20] }] },
    { work_id: "two", title: "Second Book", order: 2, story_order: 1, short_names: ["B2"], units: [{ unit: "c1", label: "Ch. 1", title: "Chapter 1", cite_id: "two-1" }, { unit: "end", label: "Epilogue", title: "Epilogue", cite_id: "two-end" }] },
  ] },
});
const indexed = (g) => ({ ...g, byId: { volumes: new Map(g.manifest.volumes.map((v) => [v.work_id, v])) }, unitOf: new Map(g.manifest.volumes.flatMap((v) => v.units.map((u) => [u.cite_id, { ...u, work_id: v.work_id, position: v.order * 1000 + v.units.indexOf(u) }]))) });

test("told: from the first part of the book that a record cites to the last, in reading order", () => {
  const g = indexed(tiny());
  assert.deepEqual(S.toldOf(g, { refs: ["two-end", "one-2", "two-1"] }), { from: "one/c2", through: "two/end" });
  assert.deepEqual(S.toldOf(g, { refs: ["one-1"] }), { from: "one/c1" }, "through is left out when it equals from");
  assert.equal(S.toldOf(g, { refs: ["elsewhere"], work_ids: ["one"], locator: "Ch. 1" }), null, "research tells nothing");
  assert.equal(S.toldOf(g, {}), null);
  // A disguise is told where it falls, and the record says so itself.
  assert.deepEqual(S.toldOf(g, { refs: ["one-1", "two-end"], told: { from: "two/end" } }), { from: "two/end" });
  // A list of names in front of the story tells nothing yet, unless nobody else does.
  Object.assign(g.unitOf.get("one-1"), { kind: "glossary" });
  assert.deepEqual(S.toldOf(g, { refs: ["one-1", "two-1"] }), { from: "two/c1" });
  assert.deepEqual(S.toldOf(g, { refs: ["one-1"] }), { from: "one/c1" });
  // One volume is told by chapter too.
  g.manifest.volumes.pop();
  assert.deepEqual(S.toldOf(g, { refs: ["one-2"] }), { from: "one/c2" });
});

test("a caption is told where its record begins, or else in the volume given for it", () => {
  const g = S.loadSourceGroup(G), sheet = g.sheets[FIRST], [place] = sheet.scope.place_ids.map((id) => g.byId.places.get(id));
  const texts = [place.name, "Words of the plate", "A title nobody dated"], own = { ...sheet, sheet_id: "x", scope: { place_ids: [place.id] }, tours: [], wording: { captions: { plate: texts[1] }, volumes: { "crown-of-shadows": ["plate"] } } };
  const places = { settlements: {}, titles: Object.fromEntries(texts.map((t) => [t, [1, 1, 0, 9]])) };
  S.tagSheet({ ...g, sheets: { x: own } }, "x", { geography: { chart: "land", sources: [] }, places });
  assert.deepEqual(places.told, { [place.name]: S.toldOf(g, place).from, [texts[1]]: "crown-of-shadows" });
  assert.deepEqual(places.about[place.name].told, S.toldOf(g, place));
  // A caption can be told by a record too, and then that has the word.
  const event = g.chronology.events.find((e) => S.toldOf(g, e).from.startsWith("dominion/"));
  Object.assign(own.wording, { tells: { plate: event.id } });
  S.tagSheet({ ...g, sheets: { x: own } }, "x", { geography: { chart: "land", sources: [] }, places });
  assert.equal(places.told[texts[1]], S.toldOf(g, event).from);
});

test("locators are read against the units and pages of their volume", () => {
  const look = makeLocatorReader(tiny());
  const units = (text, works = []) => [...look(text, works).units];
  assert.deepEqual(units("Ch. 1–2, pp. 5–12", ["one"]), ["one-1", "one-2"]);
  assert.deepEqual(units("B1 Ch. 2; B2 Ch. 1, Epilogue", ["one"]), ["one-2", "two-1", "two-end"]);
  assert.deepEqual(look("Ch. 1, p. 10", ["one"]).problems, [], "a blank page after a chapter belongs to it");
  assert.match(look("Ch. 1, p. 12", ["one"]).problems[0], /page 12 is not in Ch\. 1/);
  assert.match(look("Ch. 3", ["one"]).problems[0], /Ch\. 3 is not in one/);
  assert.match(look("Epilogue", ["one"]).problems[0], /Epilogue is not in one/);
  assert.match(look("Ch. 2–1", ["one"]).problems[0], /backwards/);
});

test("numbered sections and chapters within books resolve in their own volume", () => {
  const g = tiny();
  g.manifest.volumes[0].units[0].label = "Book I, Chapter 1";
  g.manifest.volumes[0].units[1].label = "Book II, Chapter 1";
  g.manifest.volumes[1].units[0].label = "Section 1";
  const read = makeLocatorReader(g);
  for (const [label, id] of [["B1 Book I, Chapter 1", "one-1"], ["B1 Book II, Ch. 1", "one-2"], ["B2 Section 1", "two-1"]]) {
    const result = read(label, []);
    assert.deepEqual(result.problems, []);
    assert.deepEqual([...result.units], [id]);
  }
  assert.match(read("B1 Book II, Chapter 2", []).problems[0], /Ch\. 2 is not in one/);
  assert.match(read("B2 Section 2", []).problems[0], /Section 2 is not in two/);
});

test("a name two places share throws unless it is declared, and then only ids work", (t) => {
  const c = copy(t);
  let ids;
  c.source("geography", (d) => { d.places[1].name = d.places[0].name; ids = [d.places[0].id, d.places[1].id]; });
  const load = () => S.loadSourceGroup(G, { sourcesDir: c.sourcesDir });
  assert.throws(load, /rename one or list it in shared_names/);
  let name;
  c.source("geography", (d) => { name = d.places[0].name; d.shared_names = [{ name, ids }]; });
  assert.throws(() => load().placeByName.get(name), /is shared by .*; use an id/);
});

test("events show those on stage, name the others' roles, and begin with the main place", () => {
  const g = S.loadSourceGroup(G);
  const drawn = read(path.join(ROOT, "data", CLOCK, "geography.json")).events, shown = drawn.find((one) => one.roles);
  const e = g.byId.events.get(shown.id), away = e.people.filter((p) => p.role);
  assert.equal(e.place_ids[0], g.byId.scenes.get(e.scene_id).place_id);
  for (const { entity_id } of away) assert.ok(!S.eventActors(g, CLOCK, e).includes(entity_id), "whom they only speak of is not on stage");
  assert.deepEqual(shown.roles, Object.fromEntries(away.map((p) => [p.entity_id, p.role])));
  assert.deepEqual(shown.place_ids, e.place_ids);
});

test("sliceSource keeps one volume and what rests on it", () => {
  const g = S.loadSourceGroup(G);
  const part = S.sliceSource(g, { work_ids: ["dominion"] });
  assert.deepEqual(part.manifest.volumes.map((v) => v.work_id), ["dominion"]);
  assert.ok(part.scenes.scenes.length > 0 && part.scenes.scenes.every((s) => s.work_id === "dominion"));
  assert.ok(part.entities.entities.length > 0 && part.entities.entities.length < g.entities.entities.length);
  assert.throws(() => S.sliceSource(g, { work_ids: ["nope"] }), /unknown work_id/);
});

test("a wrong caption or road id throws", () => {
  const g = S.loadSourceGroup("war-worlds");
  const { say, road } = S.sheetWords(g, "war-worlds");
  assert.equal(road("road-great-northern-railway"), "Great Northern Railway");
  assert.throws(() => say("nope"), /has no "nope"/);
  assert.throws(() => road("nope"), /unknown road/);
});

test("citations resolve in order and an unknown one throws", () => {
  const g = { group: "tiny", citations: { sources: { a: "A. Author, Book (Press, 2001), Ch. 1", b: "A. Author, Book (Press, 2001), Ch. 2" } } };
  const index = S.buildSourceIndex(g, []);
  assert.deepEqual(index.refs(["b", "a", "b"]), [0, 1]);
  assert.deepEqual(index.list, [g.citations.sources.b, g.citations.sources.a]);
  assert.throws(() => index.refs(["nope"]), /Unknown citation/);
  assert.throws(() => S.resolveCitations(g, ["nope"]), /Unknown citation/);
  assert.equal(isValidCitation(g.citations.sources.a), true);
  assert.equal(isValidCitation("Ch. 1"), false);
});

test("the guard finds visual keys, SVG paths and colours, and lets real places through", () => {
  const found = (value) => S.findVisualViolations(value).length;
  assert.equal(found({ places: [{ id: "a", real_geo: { lat: 51.5, lon: -0.1, basis: "London" } }] }), 0);
  const scaleFault = (scale) => found({ plate: { base: { scale } } });
  assert.equal(scaleFault("English miles, from the printed chart."), 0);
  for (const scale of [1, "1.3", [2, 3], "#ffeecc", "M 10 20 L 30 40 Z"]) assert.ok(scaleFault(scale));
  assert.ok(found({ scale: "English miles" }));
  assert.ok(found({ at: [1, 2] }));
  assert.ok(found({ note: "M 10 20 L 30 40 Z" }));
  assert.ok(found({ note: "#ffcc00" }));
  assert.ok(found({ real_geo: { lat: 120, lon: 0, basis: "x" } }));
  assert.throws(() => S.validateNonVisualTree({ x: 1 }), /Non-visual source violation/);
});

// ---- what the readers get ----------------------------------------------------------

test("sheets carry the ids and evidence of their records", () => {
  for (const group of groups) {
    const g = S.loadSourceGroup(group);
    const positions = new Set(g.manifest.volumes.flatMap((v) => [v.work_id, ...v.units.map((u) => `${v.work_id}/${u.unit}`)]));
    const known = new Set([g.geography, g.chronology, g.entities, g.itineraries, g.structures].flatMap((part) => [...JSON.stringify(part).matchAll(/"id":"([^"]+)"/g)].map((m) => m[1])));
    for (const id of Object.keys(g.sheets)) {
      const geography = read(path.join(ROOT, "data", id, "geography.json"));
      for (const node of geography.nodes || []) assert.equal(node.entity_id, node.id, `${id} ${node.id}`);
      for (const line of [...(geography.unions || []), ...(geography.edges || [])]) {
        assert.ok(line.locator && line.refs.length, `${id}: ${line.note} has no evidence`);
        for (const n of line.refs) assert.ok(geography.sources[n], `${id}: citation ${n}`);
      }
      for (const e of geography.events || []) for (const place of e.place_ids || []) assert.ok(g.byId.places.has(place), `${id} ${e.id} ${place}`);
      const places = read(path.join(ROOT, "data", id, "places.json")), books = read(path.join(ROOT, "data", id, "map.json")).books.map((file) => read(path.join(ROOT, "data", id, file)));
      const cited = [...["nodes", "unions", "edges", "events"].flatMap((kind) => geography[kind] || []), ...(geography.chart === "diagram" ? geography.spec.filter((m) => m.id && m.refs) : []), ...books.flatMap((b) => b.routes.flatMap((r) => r.visits || []))];
      // Whatever cites the book says where in it, by chapter, also when there is only one volume.
      for (const r of cited) assert.match(r.told?.from || "", /\//, `${id}: ${r.id || r.note} is told nowhere`);
      for (const at of [...cited.flatMap((r) => [r.told.from, r.told.through]), ...Object.values(places.about || {}).flatMap((a) => [a.told?.from, a.told?.through]), ...Object.values(places.told || {})].filter(Boolean)) assert.ok(positions.has(at), `${id}: ${at} is no part of the book`);
      assert.doesNotMatch(JSON.stringify([geography.nodes, geography.edges, geography.events, places]), /"reveal(?:_from)?":/, id);
      const names = places.ids || {};
      // A room of a cutaway may be known by what happens in it, or by who is there.
      for (const place of Object.values(names)) assert.ok(known.has(place), `${id} ${place}`);
    }
  }
});

test("the engine still reads every tagged sheet", () => {
  const { compile } = require("../tools/data");
  const ids = groups.flatMap((group) => S.loadRegistry().groups[group].sheets);
  const { worlds } = compile({ ids });
  assert.deepEqual(worlds.map((w) => w.id).sort(), [...ids].sort());
});

// ---- the way here from version 1 -----------------------------------------------------

test("the migration joins names to ids, and stops at a name two places share or a field it does not know", () => {
  const { migrate } = require("../tools/migrate-sources");
  const place = (id, name) => ({ id, name, theater: "land", kind: "town", estimated: false, visited_in_text: true, note: "A town.", locator: "Ch. 1", refs: ["c1"] });
  const person = (id, name) => ({ id, name, kind: "person", note: "A person.", locator: "Ch. 1", refs: ["c1"] });
  const v1 = () => ({
    manifest: { version: 1, group: "tiny", subject: "memory", title: "Tiny", author: "A. Author", volumes: [{ work_id: "one", title: "One", unit_count: 1 }], sheets: [{ sheet_id: "tiny", chart: "map", name: "Tiny", file: "tiny/map.json" }] },
    citations: { version: 1, sources: { c1: "A. Author, One (Press, 2001), Ch. 1" } },
    entities: { version: 1, houses: [], entities: [person("ann", "Ann"), person("bob", "Bob")], unions: [], relationships: [{ id: "r1", from: "ann", to: "bob", kind: "bond", label: "friends", note: "They are friends.", locator: "Ch. 1", refs: ["c1"] }] },
    geography: { version: 1, theaters: [], places: [place("a", "Ayton"), place("b", "Beeton")], connections: [{ id: "w1", from: "Ayton", to: "Beeton", directed: false }], regions: [] },
    itineraries: { version: 1, books: [] },
    chronology: { version: 1, refs: ["c1"], calendar_basis: "None.", uncertainty_note: "None.", eras: [], tracks: [], spans: [], events: [], links: [] },
    structures: { version: 1, custody_chains: [], epistemic_threads: [], hypotheses: [], systems_and_motifs: [] },
    sheets: { tiny: { version: 1, sheet_id: "tiny", group: "tiny", title: "Tiny", name: "Tiny", scope: {} } },
  });
  const units = { volumes: [{ work_id: "one", author: "A. Author", order: 1, story_order: 1, units: [{ unit: "ch01", label: "Ch. 1", title: "Chapter 1", cite_id: "c1" }] }] };
  const out = migrate(v1(), units);
  assert.deepEqual([out.geography.connections[0].from_id, out.geography.connections[0].to_id], ["a", "b"]);
  assert.deepEqual([out.entities.relationships[0].from_id, out.entities.relationships[0].to_id], ["ann", "bob"]);
  assert.equal(out.manifest.volumes[0].units[0].cite_id, "c1");
  const twins = v1();
  twins.geography.places.push(place("a-two", "Ayton"));
  assert.throws(() => migrate(twins, units), /Ayton/);
  const odd = v1();
  odd.geography.places[0].surprise = 1;
  assert.throws(() => migrate(odd, units), /surprise/);
});

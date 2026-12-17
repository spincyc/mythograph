const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { lintCanon } = require("../tools/lint-canon");
const [life, journey, kin, time] = require("./companion")(
  "mabinogion", "mabinogion", "mabinogion-journey", "mabinogion-kin", "mabinogion-timeline",
);

test("Gwri is Pryderi, one son with two foster fathers", () => {
  const { nodes, edges, unions } = kin.geography;
  const child = nodes.find(n => n.id === "pryderi");
  assert.deepEqual(child.forms.map(f => f.name), ["Gwri Wallt Euryn", "Pryderi"]);
  assert.equal(nodes.filter(n => /Gwri/.test(n.name)).length, 0);
  assert.deepEqual(unions.filter(u => u.children?.includes(child.id)).map(u => u.partners), [["pwyll", "rhiannon"]]);
  assert.deepEqual(edges.filter(e => e.to === child.id && e.kind === "foster").map(e => e.from), ["teirnyon", "pendaran"]);
  checkRoute(loadReader(), kin, "#mabinogion-kin?node=pryderi", child.id);
});

test("Opening the door at Gwales restores loss without moving the company", () => {
  function hits(dynamicView) {
    const g = life.geography, geom = diagram.prepare(g, dynamicView);
    diagram.buildScene({}, g, geom, life, { dynamicView });
    return geom.hitById;
  }
  const before = hits({}), after = hits({focusId:"door"});
  assert.deepEqual([...after.keys()].filter(k => !before.has(k)), ["recall"]);
  assert.match(after.get("recall").note, /Grief returns.*Gwales/);
  for (const id of ["door", "loss", "seven"]) {
    const box = ({x,y,w,h}) => [x,y,w,h];
    assert.deepEqual(box(before.get(id)), box(after.get(id)));
  }
  const [head, friends] = journey.books[0].routes;
  assert.deepEqual(head.stops, ["Ireland", "Aber Alaw", "Harlech", "Gwales", "White Mount"]);
  assert.deepEqual(friends.stops, ["London", "Narberth", "Oxford", "Narberth", "Hereford"]);
  assert.deepEqual(journey.passages.filter(p => p.break).map(p => p.to), ["Oxford", "Narberth", "Hereford"]);
  const reader = loadReader(), address = "#mabinogion-journey?visit=head%2Fgwales";
  const visit = reader.findVisit(journey, reader.parseHashRoute(address).params.visit);
  assert.equal(visit.route, head);
  assert.equal(visit.index, 3);
  checkRoute(reader, life, head.visits[visit.index].links[0].hash, "door");
});

test("The narrator counts the years at Gwales and the fourth branch outlasts Pryderi", () => {
  const { events, links, chronology } = time.geography;
  const at = id => events.find(e => e.id === id);
  assert.match(at("penance").note, /part of a year/);
  assert.match(at("gwales").note, /narrator counts eighty years/);
  assert.match(chronology.uncertainty, /Neither passage fixes Pryderi’s age/);
  assert.ok(at("bowl").t < at("mother").t && at("mother").t < at("release").t);
  assert.equal(events.filter(e => e.track === "child").at(-1).id, "combat");
  assert.ok(at("combat").t < at("llew").t && at("llew").t < at("bird").t);
  assert.ok([...events,...links].every(e => e.locator && e.refs.includes(0) && e.books[0] === life.title));
  checkRoute(loadReader(), time, "#mabinogion-timeline?event=gwales", "gwales");
});

test("All four readings fit the library and the journeys open their cited passages", () => {
  const worlds = [life, journey, kin, time];
  for (const w of worlds) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
  assert.deepEqual(lintCanon({worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]}}), []);
});

test("Gwern receives the crown before the four calls at the Irish feast", () => {
  const { nodes, unions, edges } = kin.geography;
  assert.deepEqual(nodes.find(n => n.id === "gwynn").aliases, ["Gwynn Gohoyw", "Gwynn Gloyw"]);
  assert.deepEqual(unions.find(u => u.partners.includes("eurosswydd")).children, ["nissyen", "evnissyen"]);
  const feast = kin.books[0].routes.find(r => r.visits[0].id === "king/branwen");
  assert.deepEqual(feast.stops.slice(-5), ["Gwern", "Bendigeid Vran", "Manawyddan", "Nissyen", "Evnissyen"]);
  assert.deepEqual(edges.filter(e => e.to === "llew").map(e => [e.from, e.kind]),
    [["arianrod", "parent"], ["gwydion", "foster"]]);
});

test("The three Mochdrevs flank Mochnant and the herd stops before the men do", () => {
  const drive = journey.books[0].routes.find(r => r.visits[0].id === "pigs/bards");
  assert.deepEqual(drive.stops, ["Rhuddlan Teivi", "Mochdrev · I", "Mochdrev · II", "Mochnant",
    "Mochdrev · III", "Creuwyryon", "Caer Dathyl"]);
  assert.match(drive.visits.at(-2).note, /herd stays behind/);
  for (const r of journey.books[0].routes) {
    assert.deepEqual(r.visits.map(v => v.place), r.stops);
    assert.ok(r.visits.every(v => /Guest · (Pwyll|Branwen|Manawyddan|Math) · \d{4}–\d{4}/.test(v.locator)));
  }
});

test("The chronicle keeps both accounts of the covenant and continues to Llew’s rule of Gwynedd", () => {
  const { events, links } = time.geography;
  assert.match(events.find(e => e.id === "covenant").note, /doubles/);
  assert.match(events.find(e => e.id === "illusion").note, /gifts and sales/);
  assert.ok(links.some(l => l.from === "illusion" && l.to === "combat" && l.kind === "causal"));
  assert.deepEqual(events.slice(-5).map(e => e.id), ["eagle", "songs", "bird", "slab", "gwynedd"]);
  assert.deepEqual(time.books[0].routes[0].stops, events.map(e => e.name));
  const resumed = life.geography.spec.find(m => m.id === "speech");
  assert.match(resumed.locator, /7511–7522, 7602–7616/);
  assert.ok(resumed.refs.some(i => life.geography.sources[i].includes("covenant")));
});

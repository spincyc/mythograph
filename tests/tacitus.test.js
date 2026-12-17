const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const [board, italy, time, march, kin] = require("./companion")(
  "tacitus", "tacitus", "tacitus-land", "tacitus-timeline", "tacitus-itinerary", "tacitus-kin",
);
const mark = id => board.geography.spec.find(m => m.id === id);
const event = id => time.geography.events.find(e => e.id === id);

test("Libo disputes the hand, while his accusers get his estate after death", () => {
  for (const key of ["claim", "denial"]) {
    assert.equal(mark(key).shape, "ring");
    assert.equal(mark(key).locator, "II.30");
  }
  assert.match(mark("sale").note, /torture/);
  assert.match(mark("denial").note, /no finding/);
  assert.match(mark("estate").note, /Trio, Catus, Fonteius Agrippa and Caius Vibius/);
  assert.match(mark("estate").note, /no individual shares/);
  assert.match(mark("festival").note, /13 September/);
  assert.equal(event("paper").certainty, "disputed");
  assert.ok(event("paper").t < event("posthumous").t && event("posthumous").t < event("rewards").t);
  assert.match(event("rewards").note, /accusers share his property/);
  checkRoute(loadReader(), time, "#tacitus-timeline?event=rewards", "rewards");
});

test("Trio’s disclosure leads to the consuls and his later accusation stops at Spain", () => {
  const g = board.geography, dynamicView = { focusId: "trio" };
  const geometry = diagram.prepare(g, dynamicView);
  diagram.buildScene({}, g, geometry, board, { dynamicView });
  const selected = geometry.hitById.get("trio");
  for (const id of ["junius", "consuls", "spain"]) assert.ok(selected.relatedIds.includes(id));
  for (const id of ["poison", "flaccus"]) assert.ok(!selected.relatedIds.includes(id));
  assert.equal(mark("trio-spain").onFocus, "trio");
  assert.equal(mark("catus-flaccus").to, "flaccus");
  assert.equal(mark("flaccus-emperor").to, "emperor");
  assert.match(mark("poison").note, /Servaeus, Veranius and Vitellius/);
  checkRoute(loadReader(), board, "#tacitus?item=trio", "trio");
});

test("Only the prisoner’s transfer joins two Italian sites", () => {
  const [guard, notices] = italy.books[0].routes;
  assert.deepEqual(guard.stops, ["Baiae", "Rome", "Imperial chamber"]);
  assert.deepEqual(italy.passages.filter(p => !p.break).map(p => [p.from, p.to]), [["Baiae", "Rome"]]);
  assert.ok(italy.passages.filter(p => p.break).every(p => !p.via && p.directed));
  assert.match(italy.books[0].limits, /CC BY 3\.0/);
  assert.equal(italy.geography.sources.filter(url => url.includes("pleiades.stoa.org")).length, 5);
  const reader = loadReader();
  assert.equal(reader.findVisit(italy, "asiaticus/hearing").route, guard);
  const hearing = notices.visits.find(v => v.id === "libo/hearing");
  checkRoute(reader, board, hearing.links[0].hash, "estate");
  checkRoute(reader, march, notices.visits.find(v => v.place === "Bovillae").links[0].hash, "meeting");
});

test("Three forces meet together at the Amisia and separate on different evidence", () => {
  const { samples, legs } = march.geography.spec;
  const stop = id => samples.find(s => s.id === id);
  for (const key of ["foot", "mounts", "meeting"]) {
    const { stationId, position, locator } = stop(key);
    assert.deepEqual([stationId, position, locator], ["amisia", 4, "I.60"]);
  }
  for (const key of ["coast", "hurry"]) assert.ok(legs.find(l => l.to === key).dashed);
  assert.equal(stop("rumour").kind, "report");
  assert.notEqual(stop("rumour").panelId, stop("dispersal").panelId);
  assert.ok(samples.every(s => s.unit === "step" && s.end == null));
  assert.ok([...samples,...legs].every(s => s.refs.length && s.locator));
});

test("The breaks survive and Domitius becomes Nero without acquiring a second identity", () => {
  assert.deepEqual(time.geography.scale.segments.filter(s => s.breakAfter)
    .map(s => time.geography.events.filter(e => e.segment === s.id).at(-1).locator), ["V.5", "VI.51"]);
  assert.equal(time.geography.events.at(-1).locator, "XVI.35");
  assert.ok([...time.geography.events,...time.geography.links]
    .every(e => e.refs.length && e.locator && e.books[0] === "Tacitus, Annals"));
  const { edges, nodes } = kin.geography;
  assert.deepEqual(edges.filter(e => e.to === "nero").map(e => [e.from, e.kind]),
    [["julia", "parent"], ["claudius", "adoptive"]]);
  assert.ok(nodes.find(n => n.id === "nero").aliases.includes("Domitius"));
  assert.ok(!nodes.some(n => n.name === "Domitius"));
  assert.ok(!edges.some(e => e.from === "caius" && e.to === "claudius"));
  checkRoute(loadReader(), kin, "#tacitus-kin?node=nero", "nero");
  for (const world of [board, italy, time, march, kin]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world), world.id);
  }
});

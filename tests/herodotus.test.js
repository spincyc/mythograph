const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { lintCanon } = require("../tools/lint-canon");
const [map, timeline, itinerary] = require("./companion")(
  "herodotus", "herodotus", "herodotus-timeline", "herodotus-itinerary",
);
const [accounts, inquiry, king] = map.books[0].routes;
const { events, links } = timeline.geography;
const event = key => events.find(e => e.id === key);

test("Nitetis changes generations when the request moves from son to father", () => {
  const [persian, egyptian, verdict] = accounts.visits;
  assert.deepEqual(accounts.visits.map(v => v.label), ["Cambyses asks","Cyrus asks","The verdict"]);
  assert.match(persian.note, /Apries as her father/);
  assert.match(egyptian.note, /Nitetis, daughter of Apries, bears Cambyses/);
  assert.match(verdict.note, /rejects.*Cassandane/);
  const { settlements, titles } = map.places;
  const row = visit => settlements[visit.place][1];
  assert.ok(row(egyptian) < row(persian));
  assert.equal(row(persian) - row(egyptian), titles["Cambyses asks"][1] - titles["Cyrus asks"][1]);
  assert.ok(accounts.stops.every(name => settlements[name][0] > map.geography.panels.x[0]));
  const reader = loadReader();
  const hash = "#herodotus?visit=request%2Ffather";
  assert.equal(reader.formatHashRoute(map.id, { visit:egyptian.id }), hash);
  assert.equal(reader.findVisit(map, reader.parseHashRoute(hash).params.visit).index, 1);
  checkRoute(reader, timeline, egyptian.links[0].hash, "mother");
});

test("The inquiry interrupts one march and the verdict recalls II.1", () => {
  assert.ok(event("march").t < event("sight").t && event("sight").t < event("resume").t);
  assert.ok(links.some(l => l.from === "march" && l.to === "resume"));
  assert.ok(links.some(l => l.from === "suitor" && l.to === "father" && l.kind === "divergence"));
  for (const id of ["heir","verdict"]) assert.match(event(id).note, /Cassandane/);
  assert.equal(event("mother").certainty, "disputed");
  assert.equal(event("substitute").certainty, "disputed");
  assert.ok([...events,...links].every(e => e.books[0] === "Histories" && e.locator && e.refs.includes(0)));
});

test("The Egyptian inquiry and the rival accounts never become continuous journeys", () => {
  assert.equal(inquiry.stops.at(-1), "Elephantine");
  assert.deepEqual(king.stops, ["Memphis","Saïs","Thebes","Memphis"]);
  assert.deepEqual(map.passages.filter(p => p.via).map(p => [p.from, p.to]),
    [["Memphis","Saïs"],["Thebes","Memphis"]]);
  assert.equal(map.passages.filter(p => p.break && p.directed && !p.via && !p.mode).length, 6);
  assert.ok(map.geography.sources.includes("https://creativecommons.org/licenses/by/3.0/"));
});

test("Only one force returns to Memphis and the sandstorm is a report", () => {
  const { samples, legs } = itinerary.geography.spec;
  assert.ok(samples.every(s => s.unit === "step" && !s.end && s.kind !== "dwell"));
  const detached = samples.filter(s => s.travelerId === "detachment");
  assert.deepEqual(detached.map(s => s.stationId), ["thebes","oasis","vanishing"]);
  assert.equal(detached.at(-1).kind, "report");
  assert.equal(detached.at(-1).evidence, "disputed");
  assert.ok([...samples,...legs].every(s => s.locator && s.refs.includes(0)));
  assert.equal(samples.filter(s => s.travelerId === "king").at(-1).stationId, "memphis");
  checkRoute(loadReader(), itinerary, "#herodotus-itinerary?item=wind", "wind");
});

test("Herodotus cross-links resolve and all three thumbnails fit", () => {
  const worlds = [map,timeline,itinerary];
  assert.deepEqual(lintCanon({ worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]} }), []);
  for (const w of worlds) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
});

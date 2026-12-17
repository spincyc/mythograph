const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { lintCanon } = require("../tools/lint-canon");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "gallic-war", "gallic-war", "gallic-war-timeline", "gallic-war-itinerary",
);
const [boii, caesar] = map.books[0].routes;
const { events, links } = timeline.geography;
const event = id => events.find(e => e.id === id);
const { samples } = itinerary.geography.spec;
const sample = id => samples.find(s => s.id === id);

test("The Boii have a departure count and an uncounted settlement", () => {
  const counts = [263000,36000,14000,23000,32000];
  const titles = map.places.titles;
  for (const n of [...counts, counts.reduce((a,b) => a+b), 110000]) assert.ok(titles[n.toLocaleString("en-US")]);
  assert.ok(titles["About 92,000 could fight"][0] < titles["110,000"][0]);
  const [list, grant] = boii.visits;
  assert.equal(list.label,"32,000 at departure");
  assert.match(list.locator,/I\.29 · L1271–1287/);
  assert.match(grant.note,/land, then later equal rights/);
  assert.match(grant.note,/no number of settlers/);
  assert.ok(event("grant").t < event("rights").t && event("rights").t < event("list").t);
  assert.match(event("census").note,/cannot give a death toll/);
  const reader = loadReader();
  const hash = "#gallic-war?visit=boii%2Flist";
  assert.equal(reader.formatHashRoute(map.id,{visit:list.id}),hash);
  assert.equal(reader.findVisit(map,reader.parseHashRoute(hash).params.visit).route,boii);
});

test("The Boii stay in the margin and only the Arvernian Gergovia gets a tentative site", () => {
  const [margin] = map.geography.panels.x;
  assert.ok(boii.stops.every(name => map.places.settlements[name][0] > margin));
  const steps = map.passages.filter(p => boii.stops.includes(p.from));
  assert.equal(steps.length,2);
  assert.ok(steps.every(p => p.break && !p.via && !p.mode));
  assert.deepEqual(Object.keys(map.places.estimates),["Gergovia?"]);
  assert.ok(map.places.estimates["Gergovia?"][0] < margin);
  assert.match(caesar.visits.find(v => v.place === "Gergovia?").note,/Arverni/);
  assert.ok(links.some(l => l.from === "grant" && l.to === "town"));
  assert.match(event("town").note,/tributaries of the Aedui/);
  assert.match(event("corn").locator,/VII\.17/);
  assert.ok(events.every(e => e.books.length === 1 && e.books[0] === "The Gallic War"));
  assert.ok([...events,...links].every(e => e.locator && e.refs.includes(0)));
  const reader = loadReader();
  const [chronicle,march] = boii.visits[2].links;
  checkRoute(reader,timeline,chronicle.hash,"town");
  checkRoute(reader,itinerary,march.hash,"threat");
});

test("Vercingetorix reaches the Boii and Caesar reaches the other town", () => {
  assert.deepEqual(samples.filter(s => s.stationId === "boii").map(s => [s.travelerId,s.kind]),
    [["vercingetorix","arrival"],["vercingetorix","departure"]]);
  assert.equal(sample("hill").stationId,"mountain");
  assert.equal(sample("hill").travelerId,"caesar");
  assert.equal(sample("height").kind,"stop");
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.id,s.unit,s.end-s.position]),[["delay","day",2]]);
  assert.equal(sample("hill").unit,"step");
  assert.equal(sample("rest").kind,"stop");
  assert.ok(samples.every(s => s.locator && s.refs.includes(0)));
});

test("All Gallic War links resolve and the three library images fit", () => {
  const worlds = [map,timeline,itinerary];
  assert.deepEqual(lintCanon({worlds,chapters:{},comparisons:{atlases:[]},tours:{tours:[]}}),[]);
  for (const world of worlds) assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world),world.id);
});

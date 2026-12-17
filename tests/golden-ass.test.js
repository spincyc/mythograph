const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { prepare } = require("../atlas/render/timeline-layout");
const { bounds } = require("../atlas/journeys");
const [coast, timeline, journey] = require("./companion")(
  "golden-ass", "golden-ass", "golden-ass-timeline", "golden-ass-itinerary",
);
const { visits } = coast.books[0].routes[0];
const { events, links } = timeline.geography;
const { samples } = journey.geography.spec;

test("Only the escape from Corinth crosses the map at scale", () => {
  const [start, end] = ["Corinth","Cenchris"].map(name => coast.places.settlements[name]);
  assert.ok(start[0] < end[0] && start[1] < end[1]);
  // A crop around only the stops would lose the priest holding out the garland.
  assert.deepEqual(bounds(coast, coast.books[0].routes), [0,0,1400,960]);
  const legs = coast.passages.filter(p => !p.break);
  assert.deepEqual(legs.map(p => [p.from,p.to,p.mode]), [["Corinth","Cenchris","land"]]);
  assert.equal(coast.passages.filter(p => p.break && !p.mode && !p.via).length, 4);
  assert.deepEqual(visits.filter(v => coast.places.settlements[v.place].at(-1) === "illustrated").map(v => v.place),
    ["The stable","The garden","The river","The procession"]);
  const beach = visits.find(v => v.place === "Cenchris");
  assert.match(beach.note, /Carthaginians.*Saronic.*Kenchreai/);
  assert.ok(beach.refs.some(i => coast.books[0].sources[i].includes("apuleius10")));
});

test("The Corinthian streams and heights end at the edge of the map, above the rose frieze", () => {
  const { coast: shore, rivers, ridges, hills } = coast.land;
  const [edge] = coast.geography.panels.y;
  assert.equal(shore.length, 1);
  assert.ok(shore[0].length > 4);
  assert.ok(hills.length && ridges.length);
  for (const trace of [...shore, ...rivers, ...ridges, ...hills]) {
    assert.ok(trace.every(([, y]) => y <= edge));
  }
  const [corinth, cityY] = coast.places.settlements.Corinth;
  const [port, portY] = coast.places.settlements.Cenchris;
  // The Raizani and Potamia run north on either side of the town.
  assert.equal(rivers.length, 2);
  for (const channel of rivers) assert.ok(channel[0][1] > channel.at(-1)[1]);
  assert.ok(rivers.some(line => line.every(([x]) => x < corinth)));
  assert.ok(rivers.some(line => line.every(([x]) => x > corinth && x < port)
    && shore[0].some(([x,y]) => x === line.at(-1)[0] && y === line.at(-1)[1])));
  // Acrocorinth rises just south of Corinth. The Oneian ridge lies inland of the port.
  assert.ok(ridges.some(line => line.some(([x,y]) => Math.abs(x-corinth) < 15 && y > cityY && y < portY)));
  assert.ok(ridges.some(line => line.every(([x,y]) => x > corinth && x < port && y > portY)));
  assert.deepEqual(visits.find(v => v.place === "The river").refs, [0]);
});

test("Lucius refuses garden roses and keeps his hooves through the offer", () => {
  const reader = loadReader();
  const stop = id => visits[reader.findVisit(coast, "lucius/"+id).index];
  assert.match(stop("garden").note, /kill him.*witchcraft/);
  assert.match(stop("river").note, /poisonous.*goes to eat/);
  assert.match(stop("roses").note, /make way.*still has hooves/);
  checkRoute(reader,timeline,stop("garden").links[0].hash,"hay");
  checkRoute(reader,timeline,stop("roses").links[0].hash,"bite");
  checkRoute(reader,timeline,"#golden-ass-timeline?preset=eating","eating");
  const { eventById } = prepare(timeline.geography,{projection:"story"});
  const order = ["garden","hay","laurel","danger","promise","crowd","offer","bite","toes","marvel"];
  const x = order.map(id => eventById.get(id).at[0]);
  assert.ok(x.every((n,i) => !i || n > x[i-1]));
  assert.deepEqual(links.filter(l => l.to === "toes").map(l => l.from), ["bite"]);
});

test("Only the three days of feeding before the sale form a measured stay", () => {
  const gate = visits.find(v => v.id === "lucius/gate");
  checkRoute(loadReader(),journey,gate.links[0].hash,"supper");
  const bars = samples.filter(s => s.end !== undefined);
  assert.deepEqual(bars.map(s => [s.id,s.unit,s.end-s.position]), [["stable","day",3]]);
  assert.match(bars[0].locator,/VIII\.36 · L4913–4921/);
  assert.equal(samples.find(s => s.id === "supper").kind, "sighting");
  assert.equal(samples.find(s => s.id === "wolves").kind, "departure");
  assert.match(samples.find(s => s.id === "parlour").note, /planned/);
});

test("Apuleius’s scenes retain Adlington’s locators and numbered sources", () => {
  for (const item of [...events,...links,...samples,...visits]) {
    assert.match(item.locator,/^[IVX]+\.\d+(?:–\d+)? · L\d+–\d+/);
    assert.equal(item.refs[0],0);
    if (!item.place || item.stationId) assert.deepEqual(item.books,["The Golden Ass"]);
  }
  for (const view of [coast,timeline,journey]) {
    assert.equal(view.books[0].sources[0],"https://www.gutenberg.org/cache/epub/1666/pg1666.txt");
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});

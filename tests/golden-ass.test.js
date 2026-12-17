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
  const [edge] = coast.geography.panels.y;
  const scaled = p => [p.from,p.to].some(k => coast.places.settlements[k][1] < edge);
  const legs = coast.passages.filter(p => !p.break && scaled(p));
  assert.ok(legs.every(p => p.via.every(([,y]) => y < edge)));
  assert.deepEqual(legs.map(p => [p.from,p.to,p.mode]), [["Corinth","Cenchris","land"]]);
  const gaps = coast.passages.filter(p => p.break);
  assert.ok(gaps.every(p => !p.mode && !p.via));
  assert.deepEqual(gaps.map(p => [p.from,p.to]),[
    ["The stable","The garden"], ["The garden","The river"], ["The river","Corinth"],
    ["Cenchris","The procession"], ["Parlour","Games"], ["His family","Rome"],
  ]);
  assert.deepEqual(visits.filter(v => coast.places.settlements[v.place].at(-1) === "illustrated").map(v => v.place),
    ["The stable","The garden","The river","The procession"]);
  const beach = visits.find(v => v.place === "Cenchris");
  assert.match(beach.note, /Carthaginians.*Saronic.*Kenchreai/);
  assert.ok(beach.refs.some(i => coast.books[0].sources[i].includes("apuleius10")));
});

test("The illustrated rows keep the four reported journeys apart from Lucius", () => {
  const strips = coast.books[0].routes.slice(1);
  const [edge] = coast.geography.panels.y;
  const row = r => coast.places.settlements[r.stops[0]][1];
  const routes = strips.map(r => r.visits[0].id.split("/")[0]);
  assert.deepEqual(routes, ["guest","loot","bride","flight","syria","show","service",
    "aristomenus","raids","psyches","charites"]);
  const rows = new Set();
  for (const r of strips) {
    assert.ok(row(r) > edge && !rows.has(row(r)));
    rows.add(row(r));
    assert.equal(r.stops.length,6);
    for (const [i,name] of r.stops.entries()) {
      const [x,y,...style] = coast.places.settlements[name];
      assert.equal(y,row(r));
      assert.equal(style.at(-1),"illustrated");
      if (i===0) continue;
      const prev = r.stops[i-1];
      assert.ok(x > coast.places.settlements[prev][0]);
      const pair = coast.passages.filter(p => p.from===prev && p.to===name);
      assert.equal(pair.length,1);
      assert.ok(pair[0].break || pair[0].via.every(([,v])=>v===y));
    }
  }
  const direct = strips.slice(0,7).flatMap(r=>r.stops);
  assert.equal(direct.at(-1),"Old palace");
  assert.ok(!["Thebes","Platea","Tenarus","Their tomb"].some(k => direct.includes(k)));
  assert.deepEqual(strips[8].stops.slice(0,3), ["Thebes","High window","Platea"]);
  assert.deepEqual(strips[9].stops.slice(-2), ["Tenarus","Heaven"]);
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
  for (const item of [...events,...links,...samples,...coast.books[0].routes.flatMap(r=>r.visits)]) {
    assert.match(item.locator,/^[IVX]+\.\d+(?:–\d+)? · L\d+–\d+/);
    assert.equal(item.refs[0],0);
    if (!item.place || item.stationId) assert.deepEqual(item.books,["The Golden Ass"]);
  }
  for (const view of [coast,timeline,journey]) {
    assert.equal(view.books[0].sources[0],"https://www.gutenberg.org/cache/epub/1666/pg1666.txt");
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});

test("All eleven sections lead beyond the public change to Roman service", () => {
  const byId = new Map(events.map(e=>[e.id,e]));
  const order = ["ride","wax","skins","hooves","den","nightmare","serpent","lamp","tenarus",
    "sleep","wedding","fork","reprieve","hemus","homecoming","hunt","alarm","cup","baker",
    "shadow","arms","hole","table","premium","convict","arena","flight","bite","vessel",
    "fast","secret","stoles","rome","asinius","third","office"];
  const chapters = new Set(events.map(e=>e.locator.split(".")[0]));
  assert.deepEqual([...chapters],["I","II","III","IV","V","VI","VII","VIII","IX","X","XI"]);
  for (const [i,id] of order.entries()) if (i) assert.ok(byId.get(id).t > byId.get(order[i-1]).t, id);
  for (const link of links) assert.ok(byId.get(link.from).t < byId.get(link.to).t,link.label);
  for (const id of ["sponge","watch","lamp","hunt","child"]) assert.match(byId.get(id).date,/^Tale · /);
  assert.match(byId.get("office").locator,/L7178–7194/);
  assert.equal(samples.at(-1).place,"Rome");
  assert.match(samples.at(-1).note,/fast/);
});

test("Every comparison opens and every Latin reference names its own book", () => {
  const reader = loadReader();
  const calls = coast.books[0].routes.flatMap(r => r.visits);
  for (const v of calls) for (const {hash} of v.links) {
    checkRoute(reader,hash.includes("?item=") ? journey : timeline,hash);
  }
  for (const [view,rows] of [[coast,calls],[timeline,events],[journey,samples]]) {
    const {sources} = view.books[0];
    assert.deepEqual(view.geography.sources,sources);
    for (const v of rows) {
      const match = v.locator.match(/Latin (\d+)\./);
      if (match) assert.ok(v.refs.some(i => sources[i].endsWith("apuleius"+match[1]+".shtml")),v.id);
    }
  }
});

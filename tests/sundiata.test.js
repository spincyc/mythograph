const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [births, land, time, stays] = require("./companion")(
  "sundiata", "sundiata", "sundiata-land", "sundiata-timeline", "sundiata-itinerary"
);

test("Tumu Maniya’s message overtakes the first birth announcement", () => {
  const spec = births.geography.spec;
  const mark = id => spec.find(m => m.id === id);
  checkRoute(loadReader(), births, "#sundiata?item=son-jara", "son-jara");
  assert.ok(mark("son-jara").box[1] > mark("berete").box[1]);
  assert.ok(mark("first-news").box[1] < mark("late-news").box[1]);
  assert.deepEqual(spec.filter(m => m.mark === "link").map(m => [m.from,m.to]), [
    ["berete","late-news"], ["son-jara","first-news"],
  ]);
  assert.match(mark("son-jara").note, /second.*first.*waits to eat/);
  assert.match(mark("tumu-maniya").note, /bracketed prose/);
  for (const id of ["first-news","late-news","recognition"]) {
    assert.match(mark(id).locator, /Johnson.*p\. 155.*editorial bridge/);
    assert.deepEqual(mark(id).refs, [0]);
  }
  assert.match(mark("recognition").note, /only after that decision/);
});

test("The bard comes before the victory in Berkeley and after it in Sisòkò", () => {
  checkRoute(loadReader(), time, "#sundiata-timeline?event=carried", "carried");
  const { events, links, annotations } = time.geography;
  const event = id => events.find(e => e.id === id);
  assert.ok(event("camp").t < event("song").t && event("song").t < event("krina").t);
  assert.equal(event("krina").t, event("change").t);
  assert.ok(event("secret").t < event("change").t && event("change").t < event("carried").t);
  assert.match(event("renamed").note, /Doka.*Bala Faseke/);
  assert.match(event("carried").note, /Mansa Saman.*Doka/);
  assert.ok(annotations.some(a => /Radio Mali.*resumes.*Garan/.test(a.text)));
  assert.ok(!events.some(e => /Radio Mali/.test(e.note)));
  for (const l of links) assert.deepEqual(event(l.from).refs, event(l.to).refs);
  for (const e of [...events, ...links]) {
    assert.ok(e.locator && e.refs.length);
    assert.deepEqual(e.books, ["The Epic of Sundiata"]);
  }
});

test("Berkeley’s two visits to Tabon keep the promise to Fran apart from the game", () => {
  const reader = loadReader();
  const hash = "#sundiata-land?visit=return%2Ftabon";
  const { worldId, params } = reader.parseHashRoute(hash);
  assert.equal(worldId, land.id);
  const { route, index } = reader.findVisit(land, params.visit);
  const [out] = land.books[0].routes;
  assert.deepEqual(out.stops.slice(2,5), ["Djedeba", "Tabon", "Ghana"]);
  assert.deepEqual(route.stops.slice(index-1,index+2), ["Mema", "Tabon", "Boure"]);
  assert.match(route.visits[index].note, /Fran Kamara/);
  checkRoute(reader, time, route.visits[index].links[0].hash, "tabon");
  assert.equal(land.geography.allEstimated, true);
  assert.deepEqual(land.passages.filter(p => p.break).map(p => [p.from,p.to]), [
    ["Boure","Sibi"], ["Sibi","Krina"], ["Mount Koulikoro","Sosso"],
  ]);
  for (const r of land.books[0].routes) for (const v of r.visits) {
    assert.ok(v.locator.startsWith("Berkeley ORIAS") && v.refs.length);
  }
});

test("Only the two Niger crossings lie between the banks, even after rendering", () => {
  const map = require("../atlas/cartography");
  const { sharedAssets } = require("../engine/assets");
  const { geom } = map.plate({ ...land, assets: sharedAssets() }, "parchment");
  const pins = land.places.settlements;
  for (const banks of [land.land.coast, geom.coastPolys]) {
    const bank = ([x,y]) => banks.findIndex(ring => map.contains(ring, x, y));
    assert.deepEqual(Object.keys(pins).filter(name => bank(pins[name]) === -1).sort(),
      ["Home crossing","Outward crossing"]);
    assert.notEqual(bank(pins.Niani), bank(pins.Djedeba));
    assert.equal(bank(pins.Djedeba), bank(pins["Ka-ba"]));
  }
  const { rivers, ridges, hills } = land.land;
  for (const name of ["Outward crossing","Home crossing"]) {
    const [x,y] = pins[name];
    assert.ok(rivers[0].some(([u,v]) => u === x && v === y), name);
  }
  const near = (lines, [x,y]) => lines.filter(l => l.some(([u,v]) => Math.hypot(u-x,v-y) < 100));
  assert.equal(near(ridges,pins.Tabon).length, 2);
  assert.ok(near(ridges,pins["Mount Koulikoro"]).length);
  assert.equal(near(hills,pins.Boure).length, 2);
  assert.match(land.books[0].limits, /Only the inset uses Natural Earth/);
  assert.deepEqual(land.books[0].sources, ["https://orias.berkeley.edu/sundiata-plot-summary"]);
  assert.equal(land.geography.sources.filter(url => url.includes("naturalearthdata.com")).length, 2);
});

test("Niane’s two timed intervals exclude Tabon’s rest and the years to promotion", () => {
  checkRoute(loadReader(), stays, "#sundiata-itinerary?item=fran", "fran");
  const { samples, legs } = stays.geography.spec;
  const at = id => samples.find(s => s.id === id);
  assert.deepEqual(samples.filter(s => s.kind === "dwell").map(s => [s.place,s.end-s.position,s.unit]), [
    ["Djedeba",2,"month"], ["Wagadou",1,"year"],
  ]);
  assert.match(at("games").note, /nearly three moons/);
  assert.match(at("wori").note, /Mansa Konkon/);
  assert.match(at("fran").note, /Fran Kamara/);
  for (const s of [...samples, ...legs]) assert.ok(s.locator && s.refs.length);
});

test("Sundiata’s four thumbnails fit their publication limits", () => {
  for (const world of [births,land,time,stays]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world), world.id);
  }
});

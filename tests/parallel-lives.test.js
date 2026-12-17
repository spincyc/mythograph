const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { readingIndex, source } = require("../research/expansion-v5/parallel-lives.json");
const [pair, kin, land] = require("./companion")(
  "parallel-lives", "parallel-lives", "parallel-lives-kin", "parallel-lives-land",
);
const marks = Object.fromEntries(pair.geography.spec.filter(m=>m.id).map(m=>[m.id,m]));

test("Plutarch names the pair before the first Life and Phocion comes straight after the second", () => {
  assert.match(marks.preface.note,/Alexander and Caesar/);
  assert.match(marks.preface.locator,/L41641/);
  assert.match(marks.poison.note,/Six years.*Hagnothemis.*reject/);
  assert.match(marks.after.note,/phantom.*Brutus/);
  assert.match(marks.gap.note,/Phocion, a new Life/);
  assert.equal(marks.gap.line,"dashed");
  assert.equal(marks["line-46840"].name,"Life of Phocion");
  assert.equal(marks["line-44558"].locator,"Clough · L44558–46839");
  assert.deepEqual(marks.echo.refs,[0,1]);
  assert.match(marks.echo.note,/Pelling.*Oliver questions/);
  const reader = loadReader();
  for (const id of ["gap","echo","line-46840"]) checkRoute(reader,pair,"#parallel-lives?item="+id,id);
});

test("The entire Clough sequence keeps the reversed founders and the one comparison of four Lives", () => {
  const spines = Object.values(marks).filter(m=>m.id.startsWith("line-"));
  assert.equal(spines.length,68);
  assert.equal(spines.filter(m=>m.name.startsWith("Comparison")).length,18);
  assert.deepEqual(spines.map(m=>m.locator),readingIndex.map(row=>"Clough · L"+row.lines.join("–")));
  assert.match(marks["line-2296"].note,/Theseus, Romulus.*Romulus with Theseus/);
  assert.match(marks["line-53897"].note,/Agis, Cleomenes, Tiberius Gracchus, Caius Gracchus/);
  for (const line of [50438,51128,52408,53240]) assert.match(marks["line-"+line].note,/53897/);
});

test("Changing Demetrius’s father leaves the recipient of the urn in place", () => {
  const [common,other] = kin.books[0].routes;
  assert.notEqual(common.stops[0],other.stops[0]);
  assert.deepEqual(common.stops.slice(1),["Demetrius","Antigonus the son"]);
  assert.deepEqual(common.stops.slice(1),other.stops.slice(1));
  const to = id => kin.geography.edges.filter(e=>e.to===id);
  assert.deepEqual(to("demetrius").filter(e=>e.certainty==="disputed").map(e=>e.from),["elder","brother"]);
  assert.deepEqual(to("son").map(e=>e.from),["demetrius"]);
  assert.deepEqual(to("nero").map(e=>[e.from,e.kind]),[["agrippina","parent"],["claudius","adoptive"]]);
  assert.ok(kin.geography.edges.concat(kin.geography.unions).every(e=>/L\d+–\d+/.test(e.note)));
  checkRoute(loadReader(),kin,"#parallel-lives-kin?node=demetrius","demetrius");
});

test("Three memories of Chaeronea stay separate from the single grain delivery", () => {
  const [theseus,scenes,grain] = land.books[0].routes;
  assert.deepEqual(theseus.stops,["Troezen","Epidaurus","Isthmus","Crommyon","Eleusis","Athens"]);
  assert.deepEqual(grain.stops,["Chaeronea","Anticyra"]);
  assert.deepEqual(land.passages.filter(p=>p.break).map(p=>[p.from,p.to]),[
    ["Alexander’s oak","The funeral speech"],["The funeral speech","The second load"],
  ]);
  assert.ok(land.passages.every(p=>p.directed && (p.break ? !p.via && !p.mode : p.via && p.mode==="land")));
  assert.equal(scenes.visits[2].id,"memory/corn");
  assert.match(scenes.visits[2].note,/second load.*divide the grain/);
  const reader = loadReader();
  const { worldId, params } = reader.parseHashRoute("#parallel-lives-land?visit=memory%2Fcorn");
  assert.equal(worldId,land.id);
  assert.equal(reader.findVisit(land,params.visit).index,2);
  for (const route of land.books[0].routes) for (const v of route.visits) {
    assert.ok(v.refs.includes(0) && v.locator && v.note);
    for (const l of v.links) checkRoute(reader,pair,l.hash,l.hash.split("=")[1]);
  }
});

test("The Cephisus runs near Chaeronea while Alexander’s oak belongs to the illustrations", () => {
  const { coast, rivers, ridges, hills } = land.land;
  const [edge] = land.geography.panels.x;
  const [x,y] = land.places.settlements.Chaeronea;
  const [oak] = land.books[0].routes[1].visits;
  assert.equal(land.places.titles.Cephisus[4],"river");
  assert.ok(rivers.some(r => r.some(([u,v]) => Math.hypot(u-x,v-y) < 20)));
  assert.match(land.books[0].limits,/modern Cephisus/);
  assert.match(oak.note,/oak near the Cephisus/);
  assert.ok(oak.refs.some(i => land.geography.sources[i].includes("/places/540700/")));
  assert.ok(land.places.settlements[oak.place][0] > edge);
  for (const features of [coast,rivers,ridges,hills]) {
    assert.ok(features.length && features.flat().every(([u]) => u <= edge));
  }
});

test("Every view gives Clough’s text, coverage and a library-sized preview", () => {
  for (const w of [pair,kin,land]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
    assert.equal(w.geography.sources[0],source.url);
    assert.deepEqual(w.books[0].sources,w.geography.sources);
    assert.ok(w.books[0].limits);
    assert.equal(w.books[0].title,"Parallel Lives");
  }
  assert.match(land.books[0].limits,/CC BY 3\.0/);
});

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { contains } = require("../atlas/render/base");
const { lintCanon } = require("../tools/lint-canon");
const [sea, time, kin, lid] = require("./companion")(
  "kalevala", "kalevala", "kalevala-timeline", "kalevala-kin", "kalevala-lid",
);
const byId = rows => Object.fromEntries(rows.filter(r=>r.id).map(r=>[r.id,r]));
const events = byId(time.geography.events);
const marks = byId(lid.geography.spec);
const routes = sea.books[0].routes;
const visits = byId(routes.flatMap(r=>r.visits));

test("Pohya’s river meets the northern shore while the smith’s cataract stays unplaced", () => {
  const { coast, rivers, ridges, hills } = sea.land;
  const at = name => sea.places.settlements[name].slice(0, 2);
  const north = coast.find(p => contains(p, ...at("Pohya")));
  const south = coast.find(p => contains(p, ...at("The singer’s fir")));
  assert.ok(north && south && north !== south);
  assert.equal(rivers.length, 1);
  const [mouthX, mouthY] = rivers[0].at(-1);
  assert.ok(rivers[0].slice(0, -1).every(p => contains(north, ...p)));
  assert.ok(north.some(([x, y]) => x === mouthX && y === mouthY));
  assert.ok(ridges.length && ridges.flat().every(p => contains(north, ...p)));
  assert.ok(hills.some(line => line.every(p => contains(south, ...p))));
  assert.match(sea.geography.note, /river mouth in XLIX.*cataract in XXXIX.*unplaced/);
  assert.ok(!coast.some(p => contains(p, ...at("Wainola"))), "the western farewell starts afloat");
});

test("The lid sinks, floats ashore in pieces and goes north with Louhi", () => {
  const arms = lid.geography.spec.filter(m=>m.from==="lid");
  assert.deepEqual(arms.map(m=>m.to), ["deep","drift","north"]);
  assert.equal(new Set(arms.map(m=>m.weight)).size, 1);
  assert.ok(arms.every(m=>m.arrow==="none"));
  assert.match(marks.deep.note,/drops the coloured lid/);
  assert.match(marks.drift.note,/pieces of the lid/);
  assert.match(marks.north.note,/lid to Pohya.*handle at sea/);
  assert.match(marks.lid.note,/No passage specifies how much/);
  assert.equal(visits["louhi/north"].links[0].hash,"#kalevala-lid?item=north");
  assert.equal(marks.north.locator,"Rune XLIII · L22220–22228");
  assert.deepEqual(sea.passages.filter(p=>p.from==="Alue waters").map(p=>p.to),["Wainola shore","Pohya"]);
  assert.equal(sea.passages.find(p=>p.to==="Pohya").mode,undefined);
  assert.equal(visits["drift/shore"].links[0].hash,"#kalevala-lid?item=drift");
  assert.match(marks.shore.note,/harvest is still a hope/);
});

test("The narrator and smith differ on the second root and the singer only forecasts a return", () => {
  assert.match(events.lock.note,/seabed/);
  assert.match(events.project.note,/waterfall/);
  assert.ok(events.open.t<events.lift.t && events.lift.t<events.break.t);
  assert.match(events.lift.note,/ploughs/);
  assert.deepEqual(time.geography.links.filter(l=>l.from==="break").map(l=>l.to),["drift","north"]);
  assert.ok(events.recover.t<events.future.t && events.future.t<events.sail.t);
  assert.match(events.future.note,/will need him/);
  assert.deepEqual(routes.at(-1).stops,["Wainola","Far horizon"]);
  assert.equal(visits["singer/home"].links[0].hash,"#kalevala-lid?item=future");
});

test("The first bargain gives the daughter a choice and makes no marriage", () => {
  const {nodes,edges,unions}=kin.geography;
  assert.equal(unions.length,0);
  assert.deepEqual(edges.filter(e=>e.kind==="parent").map(e=>[e.from,e.to]),[["ilmatar","singer"],["louhi","daughter"]]);
  assert.ok(edges.some(e=>e.from==="daughter" && e.to==="smith" && e.kind==="bond"));
  assert.match(byId(nodes).daughter.note,/freedom.*harvest/);
  assert.match(byId(nodes).smith.note,/refuses/);
});

test("Kalevala’s named scenes and links point into Crawford’s edition", () => {
  const worlds = [sea,time,kin,lid];
  assert.deepEqual(lintCanon({worlds,chapters:{},comparisons:{atlases:[]},tours:{tours:[]}}),[]);
  for (const entry of [...Object.values(visits),...Object.values(events),...time.geography.links,
    ...kin.geography.nodes,...kin.geography.vignettes,...Object.values(marks)]) {
    assert.deepEqual(entry.refs,[0]);
    assert.match(entry.locator,/Rune [IVXL]+ · L\d+–\d+/);
  }
  for (const entry of [...Object.values(events),...time.geography.links,...Object.values(marks)])
    assert.deepEqual(entry.books,["Kalevala"]);
});

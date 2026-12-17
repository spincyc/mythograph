const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const [board, land] = require("./companion")("chickamauga", "chickamauga", "chickamauga-land");
const [walk] = land.books[0].routes;
const mark = id => board.geography.spec.find(m => m.id === id);

test("Chickamauga gives the reader an explanation before the boy waves", () => {
  const deaths = mark("drowned"), cap = mark("wave");
  assert.match(deaths.locator, /902–909/);
  assert.match(deaths.note, /909.*reader alone/);
  assert.match(cap.locator, /904–913/);
  assert.match(cap.note, /911.*Nobody has explained/);
  assert.equal(cap.box[0], deaths.box[0]);
  assert.ok(cap.box[1] < deaths.box[1]);
  assert.match(mark("observer").note, /imagined older observer/);
  assert.match(mark("deaf").note, /leaves her unnamed/);
  assert.deepEqual(mark("ride").refs,[0,1]);
});

test("Chickamauga puts the fighting back in the sleep interval", () => {
  const {from,to} = mark("earlier");
  assert.equal(from,"battle");
  assert.equal(to,"sounds");
  assert.match(mark(to).locator,/776–783/);
  assert.match(mark(from).locator,/881–892/);
  const [gap] = land.passages.filter(p => p.break);
  assert.equal(gap.from,"Rabbit path");
  assert.equal(gap.to,"Two rocks");
  assert.match(gap.break,/more than an hour/);
  assert.equal(gap.via,undefined);
});

test("Chickamauga returns to one brook and links both readings from the second visit", () => {
  const reader = loadReader();
  const hash = "#chickamauga-land?visit=boy%2Freturn";
  const { worldId,params } = reader.parseHashRoute(hash);
  assert.equal(worldId, land.id);
  assert.equal(reader.formatHashRoute(worldId, params), hash);
  const {route,index} = reader.findVisit(land,params.visit);
  assert.equal(route,walk);
  assert.equal(index,7);
  const visit = route.visits[index];
  assert.deepEqual(route.visits.filter(v => v.place === visit.place).map(v => v.id), ["boy/out","boy/return"]);
  assert.match(visit.locator,/894–913/);
  assert.equal(land.geography.allEstimated,true);
  assert.ok(land.land.rivers[0].some(([x,y]) => {
    const [bx,by] = land.places.settlements[visit.place];
    return x === bx && y === by;
  }));
  assert.deepEqual(visit.links.map(l => l.hash),["#chickamauga?item=drowned","#chickamauga?item=wave"]);
  for (const v of route.visits) for (const {hash} of v.links) checkRoute(reader, board, hash, hash.split("=")[1]);
});

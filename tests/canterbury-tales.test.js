const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [board, road, timeline] = require("./companion")(
  "canterbury-tales", "canterbury-tales", "canterbury-tales-road", "canterbury-tales-timeline",
);
const mark = id => board.geography.spec.find(m => m.id === id);
const { events, links } = timeline.geography;
const event = id => events.find(e => e.id === id);

test("The Miller takes the Monk’s turn, then the Reeve answers the Miller", () => {
  assert.equal(mark("invite").to, "monk");
  assert.equal(mark("answer").to, "knight");
  assert.equal(mark("payback").from, "reeve");
  assert.match(mark("miller").note, /speaking or leaving/);
  const changes = links.filter(l => ["invite","override","miller"].includes(l.from));
  assert.deepEqual(changes.map(l => [l.from,l.to]), [
    ["invite","override"], ["override","miller"], ["miller","reeve"],
  ]);
  assert.ok(event("invite").t < event("miller").t && event("miller").t < event("monk").t);
  checkRoute(loadReader(), board, "#canterbury-tales?item=miller", "miller");
});

test("Hengwrt drops the exchange while the Shipman keeps the tale", () => {
  const readings = ["seld", "cp", "harley", "hengwrt"];
  assert.deepEqual(readings.map(id => mark(id).title), ["Shipman","Squire","Summoner","No exchange"]);
  for (const id of readings) assert.equal(mark("tale-"+id).to, "shipman");
  assert.ok(!mark("voice-hengwrt"));
  assert.match(mark("hengwrt").note, /omit all of B 1163–1190/);
  assert.equal(event("priest").certainty, "disputed");
  assert.equal(event("link").certainty, "disputed");
  assert.equal(event("shipman").locator, "B 1191–1199");
  checkRoute(loadReader(), board, "#canterbury-tales?item=hengwrt", "hengwrt");
  checkRoute(loadReader(), timeline, "#canterbury-tales-timeline?event=link", "link");
});

test("Both reading orders preserve 24 openings by 23 voices and the final join", () => {
  const openings = events.filter(e => ["verse","prose"].includes(e.track));
  const [fragments, skeat] = timeline.books[0].routes.map(r => r.stops);
  assert.equal(openings.length, 24);
  assert.equal(new Set(openings.map(e => e.note.split(" · ")[0])).size, 23);
  assert.deepEqual(fragments, openings.map(e => e.name));
  assert.equal(fragments[5], "Wife of Bath");
  assert.deepEqual(skeat, [
    ...fragments.slice(0,5), ...fragments.slice(14,20), ...fragments.slice(12,14),
    ...fragments.slice(5,12), ...fragments.slice(20),
  ]);
  assert.deepEqual(skeat.slice(-2), ["Manciple","Parson"]);
  assert.match(event("thopas").note, /^Chaucer the pilgrim · verse/);
  assert.match(event("melibee").note, /^Chaucer the pilgrim · prose/);
  assert.ok(links.some(l => l.from === "stop" && l.to === "melibee"));
  assert.equal(event("break").track, "copy");
  assert.equal(event("gap").track, "copy");
  assert.equal(event("stop").track, "host");
  assert.equal(event("enough").track, "voices");
  assert.match(event("shadow").note, /18 April.*28.*13/);
  assert.match(event("late").note, /unnamed village.*four.*ten/);
});

test("Only the pilgrims’ first ride has a continuous line, and Canterbury stays ahead", () => {
  const reader = loadReader();
  const { route, index } = reader.findVisit(road, "pilgrims/quarrel");
  assert.equal(route.stops[index], "Sittingbourne");
  assert.match(route.visits[index].note, /Before he reaches/);
  assert.deepEqual(route.stops, [
    "Southwark · Tabard","St Thomas’s watering","Deptford","Greenwich","Sittingbourne",
    "Rochester","Boughton under Blean",
  ]);
  const frame = road.passages.filter(p => route.stops.includes(p.from) || route.stops.includes(p.to));
  assert.deepEqual(frame.filter(p => !p.break).map(p => [p.from,p.to]), [
    ["Southwark · Tabard","St Thomas’s watering"],
  ]);
  assert.equal(frame.length, route.stops.length-1);
  const [left,top,width,height] = road.places.regions["The first ride"];
  const first = frame[0];
  const points = [road.places.estimates[first.from], ...first.via, road.places.estimates[first.to]];
  for (const [x,y] of points) assert.ok(left < x && x < left+width && top < y && y < top+height);
  assert.ok(points.every(([x],i) => !i || points[i-1][0] < x));
  assert.match(road.passages.find(p => p.from === "Deptford").break, /same speech/);
  assert.ok(!route.stops.includes("Canterbury"));
  assert.ok(road.places.titles.Canterbury);
  assert.match(route.visits.at(-1).note, /less than five miles since the end of Cecilia/);
  for (const visit of route.visits) for (const link of visit.links)
    checkRoute(reader, timeline, link.hash, link.hash.split("=")[1]);
});

test("Chaucer’s scenes retain Skeat’s locators and each view fits its thumbnail", () => {
  for (const row of [...events, ...links, ...board.geography.spec.filter(m => m.id)]) {
    assert.deepEqual(row.books, ["The Canterbury Tales"]);
    assert.ok(row.locator && row.refs.includes(0));
  }
  for (const world of [board,road,timeline])
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
});

test("The closing scene of every tale can be reached in fragment order", () => {
  const openings = events.filter(e => ["verse","prose"].includes(e.track));
  const inside = events.filter(e => e.track === "inside");
  assert.deepEqual(inside.map(e => e.id), openings.map(e => e.id+"-end"));
  assert.deepEqual(timeline.books[0].routes[2].stops, inside.map(e => e.name));
  assert.equal(new Set(inside.map(e => e.note)).size, 24);
  assert.match(event("canon-yeoman-end").locator, /1088–1093/);
  assert.match(event("parson-end").locator, /102–103/);
  assert.equal(event("parson-end").t+1, event("leave").t);
  for (const [edge, from, to] of [
    ["substitute","thopas","melibee"], ["decline","tragedies","priest"],
    ["join","manciple","company"], ["summons","company","meditation"], ["close","meditation","leave"],
  ]) assert.deepEqual([mark(edge).from, mark(edge).to], [from, to]);
});

test("Nine tales and the closing scenes stay separate from the mapped ride", () => {
  const reader = loadReader();
  const routes = road.books[0].routes;
  const strips = routes.slice(1);
  assert.equal(strips.length, 10);
  const scenes = strips.flatMap(r => r.visits);
  assert.equal(new Set(scenes.map(v => v.id)).size, scenes.length);
  assert.equal(new Set(scenes.map(v => v.note)).size, scenes.length);
  for (const strip of strips) {
    assert.ok(strip.stops.length >= 6);
    assert.deepEqual(strip.stops, strip.visits.map(v => v.place));
    assert.ok(!strip.stops.includes("Canterbury"));
  }
  for (const v of scenes) {
    assert.ok(road.places.estimates[v.place]);
    assert.match(v.locator, /^[A-I] \d/);
    assert.ok(v.refs.includes(0) && v.links.length);
    for (const link of v.links) checkRoute(reader, timeline, link.hash, link.hash.split("=")[1]);
  }
  assert.deepEqual(road.passages.map(p => [p.from,p.to]),
    routes.flatMap(r => r.stops.slice(1).map((to,i) => [r.stops[i],to])));
  assert.deepEqual(road.passages.filter(p => p.mode==="sea").map(p => p.from), ["Rome","Syria","Beach"]);
  assert.ok(road.passages.filter(p => strips.at(-1).stops.includes(p.from)).every(p => p.break));
  assert.ok(road.land.coast.every(poly => new Set(poly.map(point => String(point))).size > 4));
});

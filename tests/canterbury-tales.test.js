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

test("Only the first ride has a continuous line, and Canterbury stays ahead", () => {
  const reader = loadReader();
  const { route, index } = reader.findVisit(road, "pilgrims/quarrel");
  assert.equal(route.stops[index], "Sittingbourne");
  assert.match(route.visits[index].note, /Before he reaches/);
  assert.deepEqual(road.passages.filter(p => !p.break).map(p => [p.from,p.to]), [
    ["Southwark · Tabard","St Thomas’s watering"],
  ]);
  assert.equal(road.passages.length, route.stops.length-1);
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

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plate } = require("../atlas/cartography");
const { contains } = require("../atlas/render/base");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, time, kin, claim] = require("./companion")(
  "the-last-light-of-the-sun", "the-last-light-of-the-sun", "the-last-light-of-the-sun-timeline",
  "the-last-light-of-the-sun-kin", "the-last-light-of-the-sun-claim",
);
const indexed = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const events = indexed(time.geography.events), marks = indexed(claim.geography.spec);
const [pursuit, ride, detour] = map.books[0].routes;

test("The sword strikes first, the axe kills first, and only the Cyngael joins the Ride", () => {
  assert.match(marks.blow.title, /^1 · The raider$/);
  assert.match(marks.axe.title, /^2 · The Cyngael$/);
  assert.match(marks.death.title, /^1 · The Cyngael$/);
  assert.match(marks.later.title, /^2 · The raider$/);
  assert.equal(marks["death-soul"].to, "soul");
  assert.match(marks.soul.note, /no moons/);
  for (const style of Object.keys(claim.styles)) {
    const focus = focusId => indexed(plate({ ...claim, assets: { font: "" } }, style, { dynamicView: { focusId } }).geom.hits);
    const raider = focus("blow");
    assert.ok(raider.blow.relatedIds.includes("later"));
    assert.ok(!raider.blow.relatedIds.includes("death") && !raider.blow.relatedIds.includes("soul"));
    assert.equal(raider["soul-brother"], undefined);
    const rider = focus("brother").brother;
    assert.ok(rider.relatedIds.includes("soul") && rider.relatedIds.includes("mare"));
    assert.match(rider.note, /His brother/);
  }
});

test("The farm ridge and the slope at Alun’s fork belong to separate sketches", () => {
  const { hills } = map.land;
  const [divider] = map.geography.panels.x;
  const { Ridge: [rx, ry], Fence, "The fork": [fx, fy] } = map.places.settlements;
  const farm = hills.filter(line => line.every(([x]) => x < divider));
  const trail = hills.filter(line => line.every(([x]) => x > divider));
  assert.equal(farm.length + trail.length, hills.length);
  assert.ok(farm.length >= 3 && farm.flat().every(([, y]) => y > Fence[1]));
  assert.ok(farm.flat().some(([x, y]) => x === rx && y === ry));
  assert.ok(trail.some(line => line[0][0] < fx && line.at(-1)[0] > fx));
  assert.ok(trail.flat().every(([, y]) => y < fy));
});

test("The pool separates Alun’s shortcut from the southern detour", () => {
  const { coast, lakes, rivers } = map.land;
  const [divider] = map.geography.panels.x;
  assert.deepEqual(coast, []);
  assert.deepEqual(rivers, []);
  assert.equal(lakes.length, 1);
  assert.ok(lakes[0].every(([x]) => x > divider));
  const inPool = name => contains(lakes[0], ...map.places.settlements[name].slice(0, 2));
  assert.ok(inPool("Shallows") && inPool("The Ride"));
  assert.ok(!inPool("Wood") && !detour.stops.some(inPool));
});

test("The horse stays in the shallows and the two changes of scene have no invented legs", () => {
  assert.deepEqual(pursuit.stops.slice(-3), ["The fork", "Wood", "Shallows"]);
  assert.deepEqual(detour.stops, ["The bend", "South bank"]);
  assert.deepEqual(ride.stops, ["Farmyard", "Southward turn", "The Ride"]);
  const cuts = map.passages.filter(p => p.break);
  assert.deepEqual(cuts.map(p => p.to), ["Fence", "The leap", "The Ride"]);
  assert.ok(cuts.every(p => p.directed && !p.via && !p.mode));
  const halt = pursuit.visits.at(-1);
  assert.equal(halt.id, "alun/halt");
  assert.deepEqual(halt.links.map(l => l.hash), [
    "#the-last-light-of-the-sun-timeline?event=music", "#the-last-light-of-the-sun-claim?item=brother",
  ]);
  for (const route of map.books[0].routes) for (const visit of route.visits) {
    for (const { hash } of visit.links || []) {
      const [id, key, value] = hash.slice(1).split(/[?=]/);
      assert.equal(id, key === "event" ? time.id : claim.id);
      assert.ok((key === "event" ? events : marks)[value].note);
    }
  }
});

test("The explanation follows the first death, and hearing precedes sight and recognition", () => {
  assert.deepEqual(time.geography.scale.segments.filter(s => s.breakAfter).map(s => s.id), ["beech", "yard"]);
  assert.match(time.geography.chronology.uncertainty, /no measure of the interval/);
  assert.equal(events.sword.narrativeRole, "recap");
  assert.equal(events.axe.narrativeRole, "recap");
  const order = ["first", "descent", "sword", "axe", "claim", "rise", "halt", "music", "light", "hammer", "brother", "cry"];
  for (const [i, name] of order.slice(1).entries()) assert.ok(events[order[i]].t < events[name].t, name);
  for (const e of [...time.geography.events, ...time.geography.links]) assert.deepEqual(e.books, [map.title]);
});

test("Owyn’s sons and Bern’s parents remain separate, and later meetings come from the review", () => {
  const { nodes, edges, unions, sources } = kin.geography;
  assert.deepEqual(unions, []);
  assert.deepEqual(edges.filter(e => e.kind === "parent").map(e => [e.from, e.to]), [
    ["owyn", "alun"], ["owyn", "dai"], ["thorkell", "bern"], ["frigga", "bern"],
  ]);
  assert.ok(edges.some(e => e.from === "alun" && e.to === "dai" && e.kind === "kin"));
  const family = indexed(nodes);
  assert.deepEqual(family.dai.refs, [0, 1]);
  assert.match(sources[1], /revlastlight/);
  assert.deepEqual(family.bern.refs, [2]);
  assert.match(sources[2], /challengingdestiny/);
  assert.match(family.bern.note, /twice on opposing sides/);
});

test("Every stop, event, link and picture has its source in the reading or the two reviews", () => {
  for (const sheet of [map, time, kin, claim]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(sheet)) < plateLimit(sheet));
    assert.deepEqual(sheet.books[0].sources, sheet.geography.sources);
    assert.equal(sheet.geography.sources[0], "https://brightweavings.com/hslastlight/");
    assert.match(sheet.books[0].limits, /separate passages/);
    const { nodes = [], vignettes = [], events = [], links = [], spec = [] } = sheet.geography;
    const visits = sheet.books[0].routes.flatMap(r => r.visits || []);
    for (const item of [...nodes, ...vignettes, ...events, ...links, ...spec.filter(m => m.id), ...visits]) {
      assert.ok(item.note && item.locator && item.refs.length);
      for (const ref of item.refs) assert.ok(sheet.geography.sources[ref]);
    }
  }
});

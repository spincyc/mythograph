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
  const [edge] = map.geography.panels.x;
  const [divider, top] = map.places.regions["The pool"];
  const details = hills.filter(line => line.every(([x, y]) => x > edge && y > top));
  const { Ridge: [rx, ry], Fence, "The fork": [fx, fy] } = map.places.settlements;
  const farm = details.filter(line => line.every(([x]) => x < divider));
  const trail = details.filter(line => line.every(([x]) => x > divider));
  assert.equal(farm.length + trail.length, details.length);
  assert.equal(details.length, 4);
  assert.ok(hills.length > details.length && hills.filter(line => !details.includes(line)).every(line =>
    line.every(([x]) => x < edge)));
  assert.ok(farm.length >= 3 && farm.flat().every(([, y]) => y > Fence[1]));
  assert.ok(farm.flat().some(([x, y]) => x === rx && y === ry));
  assert.ok(trail.some(line => line[0][0] < fx && line.at(-1)[0] > fx));
  assert.ok(trail.flat().every(([, y]) => y < fy));
});

test("The pool separates Alun’s shortcut from the southern detour", () => {
  const { coast, lakes, rivers } = map.land;
  const [edge] = map.geography.panels.x;
  const [divider, top] = map.places.regions["The pool"];
  assert.equal(coast.length, 4);
  assert.ok(coast.every(c => new Set(c.map(p => p.join(","))).size > 4));
  assert.equal(rivers.length, 5);
  assert.ok([...coast, ...rivers].every(line => line.every(([x, y]) => x < edge || y < top)));
  assert.equal(lakes.length, 2);
  assert.ok(lakes[0].every(([x, y]) => x > divider && y > top));
  assert.ok(lakes[1].every(([x]) => x < edge));
  assert.ok(!contains(lakes[1], ...map.places.settlements.Shallows.slice(0, 2)));
  const inPool = name => contains(lakes[0], ...map.places.settlements[name].slice(0, 2));
  assert.ok(inPool("Shallows") && inPool("The Ride"));
  assert.ok(!inPool("Wood") && !detour.stops.some(inPool));
});

test("The horse stays in the shallows and the two changes of scene have no invented legs", () => {
  assert.deepEqual(pursuit.stops.slice(-3), ["The fork", "Wood", "Shallows"]);
  assert.deepEqual(detour.stops, ["Ridge", "The bend", "South bank"]);
  assert.deepEqual(ride.stops, ["Farmyard", "Southward turn", "The Ride"]);
  const cuts = map.passages.filter(p => p.break);
  assert.deepEqual(cuts.map(p => p.to), ["Fence", "The leap", "The Ride", "Jormsvik", "The bend"]);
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

test("Owyn’s heirs, Frigga’s two husbands and the distinction between a marriage and a promise", () => {
  const { nodes, edges, unions, sources } = kin.geography;
  assert.deepEqual(unions.map(u => [u.partners, u.children || []]), [
    [["aeldred", "elswith"], ["kendra", "gareth", "athelbert", "judit"]],
    [["judit", "prince"], []], [["brynn", "enid"], ["rhiannon"]],
    [["thorkell", "frigga"], ["bern", "siv", "athira"]],
    [["frigga", "halldr"], []], [["athira", "husband"], []],
  ]);
  assert.ok(edges.some(e => e.from === "alun" && e.to === "kendra" && e.kind === "bond"));
  assert.deepEqual(unions.flatMap(u => (u.children || []).includes("bern") ? u.partners : []), ["thorkell", "frigga"]);
  assert.deepEqual(edges.filter(e => e.kind === "parent").map(e => [e.from, e.to]), [
    ["owyn", "alun"], ["owyn", "dai"], ["ludh", "gryffeth"], ["gademar", "aeldred"], ["ingemar", "hakon"],
  ]);
  assert.ok(edges.some(e => e.from === "alun" && e.to === "dai" && e.kind === "kin"));
  const family = indexed(nodes);
  assert.deepEqual(family.dai.refs, [7, 0, 1, 3, 19]);
  assert.match(sources[1], /revlastlight/);
  assert.deepEqual(family.bern.refs, [18, 2, 3, 9, 13, 20]);
  assert.match(sources[2], /challengingdestiny/);
  assert.match(family.bern.note, /twice on opposing sides/);
});

test("The novel restores what the reading skips, then returns Dai’s choice to him", () => {
  const [reading] = time.books[0].routes;
  assert.equal(reading.stops.length, 20);
  for (const name of ["rescue", "hostage", "mikkel", "shield"]) assert.ok(!reading.stops.includes(events[name].name));
  const order = ["market", "descent", "rescue", "hostage", "sword", "crest", "mikkel", "shield", "chase",
    "cry", "guard", "warning", "ahead", "message", "word", "price", "gesture", "free", "meaning", "gold", "door", "dawnwest"];
  for (const [i, name] of order.slice(1).entries()) assert.ok(events[order[i]].t < events[name].t, name);
  assert.deepEqual([...new Set(time.geography.events.map(e => e.date))], Array.from({ length: 17 }, (_, i) => "Ch. " + (i + 1)));
  assert.match(marks.release.locator, /Chapter 16/);
  assert.match(marks.silver.note, /free the kneeling souls/);
  const paths = Object.fromEntries(map.books[0].routes.map(r => [r.visits[0].id.split("/")[0], r.stops]));
  assert.deepEqual(paths.release, ["Wood", "South bank", "The ash", "Mossy stone", "Grass verge"]);
  assert.deepEqual(paths.home.slice(-4), ["Rocky shore", "The pines", "Field stone", "Women’s settlement"]);
  assert.ok(paths.woodland.includes("Dark lake") && !paths.woodland.includes("Shallows"));
  assert.ok(paths.silver.includes("Royal sanctuary"));
  for (const route of map.books[0].routes) for (const [i, to] of route.stops.slice(1).entries()) {
    const from = route.stops[i];
    assert.ok(map.passages.some(p => (p.from === from && p.to === to) ||
      (!p.directed && p.to === from && p.from === to)), from + " to " + to);
  }
});

test("Every stop, event, link and picture has a locator and its sources", () => {
  for (const sheet of [map, time, kin, claim]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(sheet)) < plateLimit(sheet));
    assert.deepEqual(sheet.books[0].sources, sheet.geography.sources);
    assert.equal(sheet.geography.sources[0], "https://brightweavings.com/hslastlight/");
    assert.match(sheet.books[0].limits, /separate passages/);
    assert.match(sheet.books[0].limits, /unofficial transcription/);
    assert.ok(sheet.geography.sources.some(s => /Chapter 16 ·/.test(s)));
    const { nodes = [], vignettes = [], events = [], links = [], spec = [] } = sheet.geography;
    const visits = sheet.books[0].routes.flatMap(r => r.visits || []);
    for (const item of [...nodes, ...vignettes, ...events, ...links, ...spec.filter(m => m.id), ...visits]) {
      assert.ok(item.note && item.locator && item.refs.length);
      for (const ref of item.refs) assert.ok(sheet.geography.sources[ref]);
    }
  }
});

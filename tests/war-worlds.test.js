const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { facts, sheet, event, stops, printed } = require("./painted")("war-worlds", { title: "The War of the Worlds", count: 5 });

const day = (id) => Math.floor(event(id).t);
const inOrder = (...ids) => ids.slice(1).forEach((id, i) => assert.ok(event(ids[i]).t < event(id).t, `${ids[i]} comes before ${id}`));

test("seven cylinders fall in the order of the book, one night after another", () => {
  const falls = ["ev-cyl1-impact", "ev-cyl2-impact", "ev-cyl3-tripods", "ev-cyl4-bushey", "ev-cyl6-wimbledon", "ev-cyl5-sheen", "ev-cyl7-primrose"];
  inOrder(...falls);
  assert.equal(stops("war-worlds", "Seven stars").length, 7);
  // The fifth and the sixth come down in the same night.
  assert.equal(day("ev-cyl5-sheen"), day("ev-cyl6-wimbledon"));
  const tl = sheet("war-worlds-timeline"), g = tl.geography;
  assert.equal(g.chart, "timeline");
  assert.equal(g.standard, 3);
  assert.equal(tl.tier, "timeline");
  assert.ok(!g.horizon && !(g.structures || []).length, "no painted-poster horizon or structures");
  assert.equal(g.events.length, 86);
  assert.equal(g.events.filter((e) => e.place_ids?.length).length, 80);
  assert.equal(Object.keys(g.placeParents || {}).length, 88);
  assert.deepEqual(g.dynamic.projections, ["story", "reading-2d", "theaters", "characters"]);
  const evIds = new Set(g.events.map((e) => e.id));
  for (const id of falls) assert.ok(evIds.has(id), id);
});

test("the two brothers live through the same days in different places", () => {
  inOrder("ev-london-sunday", "ev-halliford-smoke", "ev-london-alarm", "ev-balloon-monday", "ev-barnet-crossing", "ev-steamer", "ev-thunder-child");
  // The first book reaches the ship on Wednesday before the second goes back to Monday at Sheen.
  assert.ok(event("ev-cyl5-sheen").reading_order > event("ev-thunder-child").reading_order);
  inOrder("ev-cyl5-sheen", "ev-thunder-child");
  // The steamer is bound for Ostend, and the book does not tell of the landing.
  assert.equal(facts.byId.places.get("ostend").note.includes("does not tell"), true);
  assert.equal(stops("war-worlds", "The ink").at(-1).place, "Halliford");
});

test("one Martian dies in the river and two at sea", () => {
  inOrder("ev-shepperton-kill", "ev-thunder-child");
  const tc = sheet("war-worlds-thunder-child");
  assert.equal(tc.geography.horizon, 960);
  assert.equal(tc.geography.overlays.length, 2);
  const words = printed("war-worlds-thunder-child");
  for (const name of ["Shepperton", "Weybridge", "HMS Thunder Child"]) assert.ok(words.includes(name), name);
  const tour = stops("war-worlds-thunder-child", "Sunday on the river, Wednesday at sea");
  assert.ok(tour.some((v) => /head|cylinder|falls/i.test(`${v.label} ${v.note}`)));
});

test("he is fifteen days in the house, and the curate dies on the ninth", () => {
  assert.equal(day("ev-sheen-escape") - day("ev-cyl5-sheen"), 15);
  assert.equal(day("ev-curate-death") - day("ev-cyl5-sheen"), 9);
  inOrder("ev-cyl5-sheen", "ev-sheen-watch", "ev-sheen-tunnel", "ev-curate-death", "ev-coal-cellar", "ev-sheen-escape", "ev-putney-hill", "ev-dead-london", "ev-cry-stops", "ev-primrose-hill", "ev-reunion", "ev-epilogue");
  assert.equal(facts.chronology.events.at(-1).id, "ev-epilogue");
});

test("a stop on the map leads directly to the corresponding event on the Tier 1 timeline", () => {
  const time = sheet("war-worlds-timeline"), evIds = new Set(time.geography.events.map((e) => e.id));
  const links = sheet("war-worlds").books.flatMap((b) => b.routes.flatMap((r) => r.visits.flatMap((v) => v.links)));
  assert.ok(links.length >= 6);
  for (const { hash } of links) {
    const [, id, eventId] = /^#([a-z-]+)\?event=(.+)$/.exec(hash);
    assert.equal(id, "war-worlds-timeline");
    assert.ok(evIds.has(decodeURIComponent(eventId)), hash);
  }
  checkRoute(loadReader(), time, links[0].hash, decodeURIComponent(links[0].hash.split("=")[1]));
});

test("war-worlds reference map exposes members-backed character_groups and toggleable defaultOff overlays", () => {
  const m = sheet("war-worlds");
  assert.equal(m.geography.chart || "land", "land");
  assert.equal(m.geography.standard, 3);
  const overlays = m.geography.overlays || [];
  assert.equal(overlays.length, 3);
  assert.deepEqual(overlays.map((o) => o.id), ["martian-cylinders", "black-smoke-advance", "red-weed-spread"]);
  assert.ok(overlays.every((o) => o.defaultOn === false), "all overlays stay off at rest");
  const groups = m.books[0].routes.filter((r) => r.members?.length);
  assert.equal(groups.length, 3);
  assert.deepEqual(groups.map((g) => g.name), ["Narrator & Curate", "Narrator & Artilleryman", "Brother & Elphinstone Party"]);
  assert.deepEqual(groups[0].members, ["Narrator", "The Curate"]);
  assert.deepEqual(groups[2].members, ["Narrator’s Brother", "Mrs. & Miss Elphinstone"]);
});

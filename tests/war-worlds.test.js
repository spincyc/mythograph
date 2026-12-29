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
  const names = printed("war-worlds-timeline");
  for (const place of ["Horsell Common", "Pyrford", "Bushey Park", "Sheen", "Wimbledon", "Primrose Hill"]) assert.ok(names.includes(place), place);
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
  const words = printed("war-worlds-thunder-child");
  for (const caption of ["It runs on without a head", "The first, cut down", "The second, at sea"]) assert.ok(words.includes(caption), caption);
});

test("he is fifteen days in the house, and the curate dies on the ninth", () => {
  assert.equal(day("ev-sheen-escape") - day("ev-cyl5-sheen"), 15);
  assert.equal(day("ev-curate-death") - day("ev-cyl5-sheen"), 9);
  inOrder("ev-cyl5-sheen", "ev-sheen-watch", "ev-sheen-tunnel", "ev-curate-death", "ev-coal-cellar", "ev-sheen-escape", "ev-putney-hill", "ev-dead-london", "ev-cry-stops", "ev-primrose-hill", "ev-reunion", "ev-epilogue");
  assert.equal(facts.chronology.events.at(-1).id, "ev-epilogue");
});

test("a stop on the balloon view leads on to the same hour under the moon", () => {
  const time = sheet("war-worlds-timeline"), here = new Set(time.books.flatMap((b) => b.routes.flatMap((r) => r.visits.map((v) => v.id))));
  const links = sheet("war-worlds").books.flatMap((b) => b.routes.flatMap((r) => r.visits.flatMap((v) => v.links)));
  assert.ok(links.length >= 6);
  for (const { hash } of links) {
    const [, id, visit] = /^#([a-z-]+)\?visit=(.+)$/.exec(hash);
    assert.equal(id, "war-worlds-timeline");
    assert.ok(here.has(decodeURIComponent(visit)), hash);
  }
  checkRoute(loadReader(), time, links[0].hash, decodeURIComponent(links[0].hash.split("=")[1]));
});
